// One rule per lab. A rule asserts an OUTCOME in public repositories, never how the learner got there:
// rebasing, squashing, editing on the web or using another agent all pass.
import YAML from "yaml";
import { isWalk } from "../lib/util.mjs";
import { asList, isExcluded, isV11OrLater, megalinterActionRef, unjustifiedDisables, unjustifiedSuppressions } from "../lib/megalinter-config.mjs";

const pass = (message, time) => ({ ok: true, message, time });
const miss = (message, details = []) => ({ ok: false, message, details });
const skip = (message) => ({ ok: true, skipped: true, message });

const SLOW_OR_WHOLE_REPOSITORY = [
  "REPOSITORY_TRIVY",
  "REPOSITORY_GRYPE",
  "REPOSITORY_OSV_SCANNER",
  "REPOSITORY_CHECKOV",
  "SPELL_LYCHEE",
  "COPYPASTE_JSCPD",
  "KUBERNETES_KUBESCAPE",
];
// The commit MegaLinter pushes with APPLY_FIXES_MODE: commit, also once the megalinter-check skill re-pushed
// it from the learner's clone with a prefix ("🤖 [MegaLinter] Apply linters fixes"), whoever its author is
export const AUTO_FIX_COMMIT = /^[^\w[]*\[MegaLinter\]\s*Apply linters/iu;
// MegaLinter skills and sub-agents at the root of a repository (.agents/skills/, .claude/agents/...), as Lab 1.5 commits
// them: third-party copies whose documentation shows suppression comments as examples, not your code
export const INSTALLED_SKILLS = /^\.[\w-]+\/(skills\/|agents\/megalinter-)/;
const TEXT_FILE = /\.(py|ts|js|mjs|cjs|go|sh|ya?ml|json|md|tf|sql|toml|cfg|ini)$|(^|\/)(Dockerfile|\.[\w-]+rc)$/;

function seedsFor(ev, lab) {
  return ev.universe.seededIssues.filter((seed) => seed.lab === lab);
}

// fix seeds: the seeded snippet is gone, the file is still there, or the file matches the seed's fixedWhen
// (a fix the linter accepts while the line stays: shellcheck drops SC2164 under set -e). justify seeds: the code was kept.
// debt: linter keys whose errors are accepted (Lab 1.4), their fix seeds may stay
async function seedOutcomes(ev, lab, repo = "patchwork", refs = ["main"], debt = new Set()) {
  const problems = [];
  for (const seed of seedsFor(ev, lab)) {
    if (!seed.marker && !seed.keep) {
      continue;
    }
    if (seed.kind === "fix" && [...debt].some((key) => covers(key, seed.linter))) {
      continue;
    }
    const text = await readFirst(ev, repo, seed.file, refs);
    if (text === null) {
      problems.push(`${seed.file} was removed: fix it instead of deleting it (${seed.linter})`);
    } else if (seed.marker && text.replace(/\r\n/g, "\n").includes(seed.marker) && !(seed.fixedWhen && new RegExp(seed.fixedWhen, "m").test(text))) {
      problems.push(`${seed.file} still holds the problem ${seed.linter} reports (${seed.rule || "formatting"})`);
    } else if (seed.keep && !text.includes(seed.keep)) {
      problems.push(`${seed.file}: "${seed.keep}" was removed. It was a false positive to justify, not code to delete (${seed.linter} ${seed.rule || ""})`);
    }
  }
  return problems;
}

// Security findings are fixed the same day, never accepted as debt: secrets, vulnerable dependencies,
// infrastructure and workflow security, insecure code
const SECURITY_LINTERS = [
  "PYTHON_BANDIT",
  "REPOSITORY_BETTERLEAKS",
  "REPOSITORY_GITLEAKS",
  "REPOSITORY_KINGFISHER",
  "REPOSITORY_SECRETLINT",
  "REPOSITORY_TRUFFLEHOG",
  "REPOSITORY_TRIVY",
  "REPOSITORY_GRYPE",
  "REPOSITORY_OSV_SCANNER",
  "REPOSITORY_CHECKOV",
  "REPOSITORY_KICS",
  "REPOSITORY_DEVSKIM",
  "REPOSITORY_SEMGREP",
  "KUBERNETES_KUBESCAPE",
  "ACTION_ZIZMOR",
];
// Lab 1.4 keeps one kind of linter in DISABLE_ERRORS_LINTERS for good: one whose count changes without
// any change of the code. Level 2 pays back every other debt
const DEBT_KEPT_AFTER_LEVEL_2 = ["SPELL_LYCHEE"];

// The errors a configuration accepts, as MegaLinter reads it (megalinter/Linter.py): a linter's
// <LINTER_KEY>_DISABLE_ERRORS_IF_LESS_THAN above 1, DISABLE_ERRORS_LINTERS, <LINTER_KEY or DESCRIPTOR>_DISABLE_ERRORS: true,
// and DISABLE_ERRORS: true for every linter ("*")
export function debtEntries(config) {
  const entries = asList(config?.DISABLE_ERRORS_LINTERS).map((key) => ({ key, setting: `DISABLE_ERRORS_LINTERS: ${key}` }));
  if (/^true$/i.test(String(config?.DISABLE_ERRORS))) {
    entries.push({ key: "*", setting: "DISABLE_ERRORS: true" });
  }
  for (const [name, value] of Object.entries(config || {})) {
    // A threshold exists for linters only (DESCRIPTOR_LINTER), not for a whole descriptor
    const threshold = name.match(/^([A-Z0-9]+_[A-Z0-9_]+)_DISABLE_ERRORS_IF_LESS_THAN$/);
    if (threshold && Number(value) > 1) {
      entries.push({ key: threshold[1], setting: `${name}: ${value}` });
    }
    const disabled = name.match(/^([A-Z0-9_]+)_DISABLE_ERRORS$/);
    if (disabled && /^true$/i.test(String(value))) {
      entries.push({ key: disabled[1], setting: `${name}: true` });
    }
  }
  return entries;
}

const covers = (key, linter) => key === "*" || linter === key || linter.startsWith(`${key}_`);

// The seeded linters MegaLinter runs as formatters (is_formatter in their descriptor): their errors do not
// block unless FORMATTERS_DISABLE_ERRORS is false, so a green Lab 1.4 can keep them (⚠️ in the report)
const FORMATTER_LINTERS = ["MARKDOWN_MARKDOWNLINT", "BASH_SHFMT", "PYTHON_BLACK"];

// Lab 1.4: the linters whose remaining errors are accepted as debt that can not grow, or do not block at
// all: their fix seeds may stay. The end of Level 2 pays them back
function acceptedDebt(config) {
  const keys = debtEntries(config)
    .map((entry) => entry.key)
    .filter((key) => !SECURITY_LINTERS.some((linter) => covers(key, linter)));
  if (!/^false$/i.test(String(config?.FORMATTERS_DISABLE_ERRORS))) {
    keys.push(...FORMATTER_LINTERS);
  }
  return new Set(keys);
}

async function readFirst(ev, repo, filePath, refs) {
  for (const ref of refs) {
    const text = await ev.file(repo, filePath, ref);
    if (text !== null) {
      return text;
    }
  }
  return null;
}

async function configAt(ev, repo, refs) {
  for (const ref of refs) {
    const config = await ev.config(repo, ref);
    if (config) {
      return config;
    }
  }
  return null;
}

async function suppressionsWithoutReason(ev, repo, ref) {
  const findings = [];
  const files = (await ev.tree(repo, ref)).filter(
    (file) => TEXT_FILE.test(file) && !file.startsWith("megalinter-reports/") && !INSTALLED_SKILLS.test(file),
  );
  for (const file of files.slice(0, 250)) {
    const text = await ev.file(repo, file, ref);
    if (text) {
      findings.push(...unjustifiedSuppressions(file, text));
    }
  }
  return findings;
}

async function workflowEnv(ev, repo = "patchwork", ref = "main") {
  const workflow = await ev.megalinterWorkflow(repo, ref);
  return workflow ? workflow.text : "";
}

// The value of the VALIDATE_ALL_CODEBASE key of a workflow, with its indented continuation lines.
// Line by line, so a long workflow can not make a regular expression backtrack for minutes, and a
// commented example of the template is never taken for the setting
function validateAllCodebase(workflowText) {
  const lines = workflowText.split(/\r?\n/);
  const index = lines.findIndex((line) => /^\s*VALIDATE_ALL_CODEBASE\s*:/.test(line));
  if (index === -1) {
    return null;
  }
  const indent = lines[index].search(/\S/);
  const value = [lines[index].replace(/^\s*VALIDATE_ALL_CODEBASE\s*:/, "")];
  for (const line of lines.slice(index + 1)) {
    if (line.trim() !== "" && line.search(/\S/) <= indent) {
      break;
    }
    value.push(line);
  }
  return value.join("\n");
}

function setting(config, workflowText, name) {
  if (config && config[name] !== undefined) {
    return config[name];
  }
  const match = workflowText.match(new RegExp(`^\\s*${name}\\s*:\\s*(.+)$`, "m"));
  return match
    ? match[1]
        .replace(/#.*$/, "")
        .trim()
        .replace(/^["']|["']$/g, "")
    : undefined;
}

// The git hooks live in .git/hooks, never in the repository: what a team can share is how to install them
async function hooksGuide(ev, repo) {
  for (const file of ["README.md", "CONTRIBUTING.md", "AGENTS.md"]) {
    if (/--install-hooks/.test((await ev.file(repo, file, "main")) || "")) {
      return file;
    }
  }
  return null;
}

export const rules = {
  "1.1": async (ev, options = {}) => {
    if (!options.local) {
      return skip("Lab 1.1 is checked on your machine by the course CLI, not by the audit");
    }
    const missing = [];
    for (const [tool, args] of [
      ["node", ["--version"]],
      ["git", ["--version"]],
      ["gh", ["--version"]],
      ["uv", ["--version"]],
    ]) {
      if (!options.hasTool(tool, args)) {
        missing.push(tool);
      }
    }
    return missing.length ? miss(`Not found on this machine: ${missing.join(", ")}`) : pass("Node.js, Git, the GitHub CLI and uv are installed");
  },

  "1.2": async (ev) => {
    const repo = await ev.repo("patchwork");
    if (!repo) {
      return miss(`No repository ${ev.login}/megalinter-training: fork ${ev.universe.course.repo} first`);
    }
    if (!isWalk() && (!repo.fork || repo.parent?.full_name !== ev.universe.course.repo)) {
      return miss(`${ev.login}/megalinter-training must be a fork of ${ev.universe.course.repo}`);
    }
    if (repo.default_branch !== "main") {
      return miss(`The default branch is ${repo.default_branch}: the course init sets it to main`);
    }
    if (!(await ev.gh.branch(ev.login, "megalinter-training", "course"))) {
      return miss("No course branch: let your agent run the course init");
    }
    const tree = await ev.tree("patchwork", "main");
    if (!tree.includes("api/patchwork/app.py") || tree.includes("training-universe.json")) {
      return miss("main does not hold the Patchwork app alone: let your agent run the course init");
    }
    const missing = ["AGENTS.md", "CLAUDE.md", "GEMINI.md", ".github/workflows/tests.yml"].filter((file) => !tree.includes(file));
    if (missing.length > 0) {
      return miss(`main lost files of the Patchwork delivery process: ${missing.join(", ")}`);
    }
    return pass("Your fork holds Patchwork on main and the course on the course branch", repo.created_at);
  },

  "1.3": async (ev) => {
    const config = await ev.config("patchwork", "main");
    if (!config) {
      return miss("No .mega-linter.yml on main: merge the setup your agent made");
    }
    const native = asList(config.config?.NATIVE_LINTERS);
    if (native.length === 0) {
      return miss("NATIVE_LINTERS is empty: the setup did not configure native mode");
    }
    const workflow = await ev.megalinterWorkflow("patchwork", "main");
    if (!workflow) {
      return miss("No GitHub Actions workflow runs MegaLinter on main");
    }
    const ref = megalinterActionRef(workflow.text);
    if (ref && !isV11OrLater(ref)) {
      return miss(`${workflow.path} uses MegaLinter ${ref}: the course teaches v11 (use ${ev.universe.course.megalinterRef} until v11 is released)`);
    }
    return pass(`MegaLinter runs in CI (${workflow.path}) and ${native.length} linters run natively`);
  },

  "1.4": async (ev) => {
    const green = await ev.greenMergedPulls();
    if (green.length === 0) {
      return miss("No merged pull request with a green MegaLinter check yet");
    }
    const config = await ev.config("patchwork", "main");
    const problems = [...(await seedOutcomes(ev, "1.4", "patchwork", ["main"], acceptedDebt(config?.config)))];
    for (const entry of debtEntries(config?.config).filter((item) => SECURITY_LINTERS.some((linter) => covers(item.key, linter)))) {
      problems.push(`.mega-linter.yml: ${entry.setting} accepts security findings: fix them today, never accept them as debt`);
    }
    problems.push(...unjustifiedDisables(config?.text).map((item) => `.mega-linter.yml: ${item} has no reason in a comment`));
    if (problems.length) {
      return miss("The baseline is green, but not by fixing what was dangerous or accepting the rest as debt", problems);
    }
    return pass(`Green baseline merged in pull request #${green[green.length - 1].number}`, green[green.length - 1].merged_at);
  },

  "1.5": async (ev) => {
    const tree = await ev.tree("patchwork", "main");
    const instructions = tree.filter((file) => /^(AGENTS|CLAUDE|GEMINI)\.md$|^\.github\/copilot-instructions\.md$|^\.cursor\/rules\//.test(file));
    let mentions = false;
    for (const file of instructions) {
      mentions = mentions || /megalinter/i.test((await ev.file("patchwork", file, "main")) || "");
    }
    if (!mentions) {
      return miss("No agent instructions (AGENTS.md, CLAUDE.md...) tell agents to use MegaLinter");
    }
    const skills = tree.some((file) => /(^|\/)skills\/megalinter-check\/SKILL\.md$/.test(file));
    const settings = (await ev.file("patchwork", ".claude/settings.json", "main")) || "";
    if (!skills && !/megalinter@megalinter/.test(settings)) {
      return miss("The MegaLinter skills are not committed (skills folder) nor enabled for the project (.claude/settings.json)");
    }
    return pass("Every agent working on Patchwork finds the MegaLinter skills and instructions");
  },

  "1.6": async (ev) => {
    const required = await ev.requiredChecks("patchwork", "main");
    if (!required.some((context) => /mega-?linter/i.test(context))) {
      return miss("main does not require the MegaLinter check: add a branch rule (ruleset) that requires it");
    }
    // Newest first. The setup of Lab 1.4 is the oldest, and Lab 1.5 changes no code: the feature changes the API
    const green = await ev.greenMergedPulls();
    for (const pull of green.slice(0, -1).reverse()) {
      if ((await ev.pullFiles("patchwork", pull.number)).some((file) => file.startsWith("api/"))) {
        return pass("main requires MegaLinter, and features land green", pull.merged_at);
      }
    }
    return miss("Merge the pull request of the feature, with a green MegaLinter check, through the protected main");
  },

  "2.1": async (ev) => {
    const pull = await ev.teammatePull("2.1");
    if (!pull) {
      return miss("The teammates' pull request is not open yet: let your agent run the course teammate command for Lab 2.1");
    }
    if ((await ev.megalinterStatus("patchwork", pull.head.sha)) === "none" && !pull.merged_at) {
      return miss(`MegaLinter has not run on pull request #${pull.number} yet`);
    }
    return pass(`MegaLinter checked the teammates' pull request #${pull.number}`, pull.created_at);
  },

  "2.2": async (ev) => {
    const config = await configAt(ev, "patchwork", await ev.refsFor("2.1"));
    const native = asList(config?.config?.NATIVE_LINTERS);
    if (native.length === 0) {
      return miss("NATIVE_LINTERS is empty");
    }
    if (native.map((key) => key.toLowerCase()).includes("all")) {
      return miss("NATIVE_LINTERS is all: list the linters you want on your machine instead");
    }
    const slow = native.filter((key) => SLOW_OR_WHOLE_REPOSITORY.includes(key));
    if (slow.length) {
      return miss("These scan the whole repository or are slow: leave them to CI", slow);
    }
    return pass(`${native.length} fast linters run on your machine, the scanners run in CI`);
  },

  "2.3": async (ev) => {
    const refs = await ev.refsFor("2.1");
    const config = (await configAt(ev, "patchwork", refs))?.config;
    if (!config) {
      return miss("No .mega-linter.yml found");
    }
    const notExcluded = ["web/dist/patchwork.min.js", "web/vendor/sparkline.js"].filter((file) => !isExcluded(config, file));
    const hidden = ["web/src/main.ts", "api/patchwork/app.py", "infra/terraform/main.tf"].filter((file) => isExcluded(config, file));
    if (notExcluded.length) {
      return miss("Still linted, although nobody maintains them here", notExcluded);
    }
    if (hidden.length) {
      return miss("Your own code is excluded too: make the exclusion narrower", hidden);
    }
    for (const file of ["web/dist/patchwork.min.js", "web/vendor/sparkline.js"]) {
      if ((await readFirst(ev, "patchwork", file, refs)) === null) {
        return miss(`${file} was deleted: the lab keeps it and excludes it`);
      }
    }
    return pass("The bundle and the vendored library are excluded, your code is not");
  },

  "2.4": async (ev) => {
    const refs = await ev.refsFor("2.1");
    const problems = await seedOutcomes(ev, "2.4", "patchwork", refs);
    const config = await configAt(ev, "patchwork", refs);
    problems.push(...unjustifiedDisables(config?.text).map((item) => `.mega-linter.yml: ${item} has no reason in a comment`));
    problems.push(...(await suppressionsWithoutReason(ev, "patchwork", refs[refs.length - 1])).map((item) => `${item} has no reason`));
    // Step 3 pays back the debt of Lab 1.4: a finding whose threshold is gone must be fixed, even when its
    // linter is a formatter that only reports it as a warning (markdownlint's README heading)
    const kept = new Set(debtEntries(config?.config).map((entry) => entry.key));
    problems.push(...(await seedOutcomes(ev, "1.4", "patchwork", refs, kept)));
    return problems.length ? miss("Some problems are hidden instead of fixed or justified", problems) : pass("Every finding is fixed, configured or justified");
  },

  "2.5": async (ev) => {
    const refs = await ev.refsFor("2.1");
    const problems = await seedOutcomes(ev, "2.5", "patchwork", refs);
    for (const ignoreFile of [".trivyignore", ".grype.yaml", "osv-scanner.toml", ".gitleaksignore", ".betterleaksignore", ".secretlintignore"]) {
      const text = await readFirst(ev, "patchwork", ignoreFile, refs);
      if (!text) {
        continue;
      }
      const lines = text.replace(/\r\n/g, "\n").split("\n");
      lines.forEach((line, index) => {
        const entry = line.trim();
        if (!entry || entry.startsWith("#") || /^[[\]{}]|^\w+\s*=|^ignore:/.test(entry)) {
          return;
        }
        const commented =
          entry.includes("#") || (lines[index - 1] || "").trim().startsWith("#") || /reason\s*[=:]/i.test(lines.slice(index, index + 4).join("\n"));
        if (!commented) {
          problems.push(`${ignoreFile}:${index + 1} ignores ${entry} without a reason`);
        }
      });
    }
    return problems.length
      ? miss("Secrets or vulnerable dependencies remain", problems)
      : pass("No secret in the code, no vulnerable pin, every ignore has a reason");
  },

  "2.6": async (ev) => {
    const workflow = await workflowEnv(ev);
    const validate = validateAllCodebase(workflow);
    if (!validate || !/github\.(event_name|ref)/.test(validate)) {
      return miss("VALIDATE_ALL_CODEBASE does not depend on the event: lint the changed files on pull requests, everything on main");
    }
    if (!/cancel-in-progress:\s*true/.test(workflow)) {
      return miss("Outdated runs are not cancelled (concurrency with cancel-in-progress: true)");
    }
    return pass("Pull requests lint their changes, main lints everything, outdated runs stop");
  },

  "2.7": async (ev) => {
    const config = (await ev.config("patchwork", "main"))?.config;
    const workflow = await workflowEnv(ev);
    const applyFixes = setting(config, workflow, "APPLY_FIXES");
    if (!applyFixes || String(applyFixes).toLowerCase() === "none") {
      return miss("APPLY_FIXES is not set: MegaLinter does not apply fixes");
    }
    for (const pull of await ev.pulls()) {
      const commits = await ev.pullCommits("patchwork", pull.number);
      const botCommit = commits.find(
        (commit) => AUTO_FIX_COMMIT.test(commit.commit.message) || /^(megalinter-bot|github-actions\[bot\])$/.test(commit.author?.login || ""),
      );
      if (botCommit) {
        return pass(`MegaLinter committed fixes to pull request #${pull.number}`, botCommit.commit.author?.date);
      }
    }
    return miss("No pull request received a fix commit from MegaLinter yet");
  },

  "2.8": async (ev) => {
    const text = await ev.file("patchwork", ".pre-commit-config.yaml", "main");
    if (!text) {
      const guide = await hooksGuide(ev, "patchwork");
      return guide
        ? pass(`${guide} tells the team how to install the MegaLinter git hooks`)
        : miss("Neither the README tells how to install the MegaLinter git hooks (--install-hooks), nor .pre-commit-config.yaml declares them");
    }
    let data;
    try {
      data = YAML.parse(text);
    } catch {
      return miss(".pre-commit-config.yaml is not valid YAML");
    }
    // Two forms: the hooks of a MegaLinter release (repo + rev), or, until a release ships them, local
    // hooks running mega-linter-runner --native, as the megalinter-setup skill writes them
    const hooks = (Array.isArray(data?.repos) ? data.repos : []).flatMap((repo) => (repo?.hooks || []).map((hook) => ({ repo, hook })));
    const native = hooks.filter(({ hook }) => /^megalinter-native-/.test(String(hook?.id || "")));
    if (native.length === 0) {
      const ids = hooks.map(({ hook }) => hook?.id).filter(Boolean);
      return miss("Use the native hooks (megalinter-native-incremental, megalinter-native-full), they need no Docker", ids);
    }
    const problems = [];
    const forms = new Set();
    for (const { repo, hook } of native) {
      if (repo.repo === "local") {
        const command = [hook.entry, ...(Array.isArray(hook.args) ? hook.args : [])].join(" ");
        if (!/mega-linter-runner/.test(command) || !/(^|\s)--native(\s|$)/.test(command)) {
          problems.push(`${hook.id}: a local hook must run mega-linter-runner --native (entry: ${hook.entry || "none"})`);
        }
        forms.add("run mega-linter-runner --native as local hooks");
      } else if (/^https:\/\/github\.com\/oxsecurity\/megalinter(\.git)?\/?$/.test(String(repo.repo || ""))) {
        if (!repo.rev) {
          problems.push(`${hook.id}: the hook has no rev, pin a MegaLinter release`);
        } else if (/^(main|master|HEAD|beta|latest)$/.test(String(repo.rev))) {
          problems.push(`${hook.id}: rev ${repo.rev} moves under you, pin a MegaLinter release tag`);
        }
        forms.add(`are pinned at ${repo.rev}`);
      } else {
        problems.push(`${hook.id} comes from ${repo.repo}, not from https://github.com/oxsecurity/megalinter or a local hook`);
      }
    }
    const ids = [...new Set(native.map(({ hook }) => hook.id))].join(", ");
    return problems.length ? miss("The MegaLinter native hooks are not set up right", problems) : pass(`Native hooks ${ids} ${[...forms].join(", ")}`);
  },

  "2.9": async (ev) => {
    const config = (await ev.config("patchwork", "main"))?.config;
    const workflow = await workflowEnv(ev);
    if (String(setting(config, workflow, "SARIF_REPORTER")).toLowerCase() !== "true") {
      return miss("SARIF_REPORTER is not true");
    }
    if (!/github\/codeql-action\/upload-sarif/.test(workflow)) {
      return miss("The MegaLinter workflow does not upload the SARIF report (github/codeql-action/upload-sarif)");
    }
    if (!/security-events:\s*write/.test(workflow)) {
      return miss("The workflow needs the security-events: write permission to upload SARIF");
    }
    const run = await ev.latestMainRun();
    return run?.conclusion === "success"
      ? pass("SARIF reaches the Security tab on main", run.updated_at)
      : miss("The last MegaLinter run on main did not succeed yet");
  },

  "2.10": async (ev) => {
    const config = (await ev.config("patchwork", "main"))?.config;
    const workflow = await workflowEnv(ev);
    // The installer's workflow sets an expression that skips the pull requests of the bots: MegaLinter reads
    // it before the configuration file, so it counts as on
    const enabled = /^\s*LLM_ADVISOR_ENABLED\s*:\s*(["']?true["']?\s*(#.*)?$|[>|]-?\s*$|\$\{\{)/im.test(workflow);
    if (!enabled && String(setting(config, workflow, "LLM_ADVISOR_ENABLED")).toLowerCase() !== "true") {
      return miss("LLM_ADVISOR_ENABLED is not true");
    }
    if (!/_API_KEY\s*:\s*\$\{\{\s*secrets\./.test(workflow)) {
      return miss("The workflow does not pass the model key from a repository secret");
    }
    const comment = await ev.commentWith(/AI-Powered Fix Suggestions/i);
    return comment ? pass("The LLM advisor commented a pull request", comment.created_at) : miss("No pull request comment with AI-Powered Fix Suggestions yet");
  },

  "2.11": async (ev) => {
    const tree = await ev.tree("patchwork", "main");
    const dependabot = tree.includes(".github/dependabot.yml") ? await ev.file("patchwork", ".github/dependabot.yml", "main") : "";
    const renovate = tree.find((file) => /^(\.github\/)?renovate\.json5?$|^\.renovaterc(\.json)?$/.test(file));
    if (!/package-ecosystem:\s*["']?github-actions/.test(dependabot || "") && !renovate) {
      return miss("Neither Dependabot (github-actions) nor Renovate is configured");
    }
    // Step 2 may find nothing to upgrade, which the lab accepts: an upgrade is cited only when it was merged
    // after the update configuration and before Kwame's pull request of Lab 2.12, so a MegaLinter pull request
    // of another lab is never taken for one
    const commits = await ev.fileCommits("patchwork", dependabot ? ".github/dependabot.yml" : renovate);
    const configuredAt = commits.at(-1)?.commit?.committer?.date || "";
    const nextLabAt = (await ev.teammatePull("2.12"))?.created_at || "9999";
    // Any language: a merged pull request naming MegaLinter that changes its workflow or configuration
    for (const pull of (await ev.mergedPulls()).filter((p) => /mega-?linter/i.test(p.title) && p.merged_at > configuredAt && p.merged_at < nextLabAt)) {
      const files = await ev.pullFiles("patchwork", pull.number);
      if (files.some((file) => /^\.github\/workflows\/|(^|\/)\.mega-linter\.ya?ml$|\.pre-commit-config\.yaml$/.test(file))) {
        return pass(`MegaLinter updates arrive as pull requests, and #${pull.number} upgraded it`, pull.merged_at);
      }
    }
    return pass(`MegaLinter updates arrive as pull requests (${dependabot ? "Dependabot" : "Renovate"})`, configuredAt || undefined);
  },

  "2.12": async (ev) => {
    const pull = await ev.teammatePull("2.12");
    if (!pull) {
      return miss("Kwame's pull request is not open yet: let your agent run the course teammate command for Lab 2.12");
    }
    const config = await ev.config("patchwork", "main");
    if (!config?.config) {
      return miss("The configuration on main is not valid YAML");
    }
    const problems = [...config.broken];
    for (const [key, value] of Object.entries(config.config)) {
      if (/_CONFIG_FILE$/.test(key) && value && value !== "LINTER_DEFAULT" && !/^https?:/.test(value)) {
        const folder = config.config.LINTER_RULES_PATH || ".github/linters";
        if ((await ev.file("patchwork", value, "main")) === null && (await ev.file("patchwork", `${folder}/${value}`, "main")) === null) {
          problems.push(`${key} points to ${value}, which does not exist`);
        }
      }
    }
    if (problems.length) {
      return miss("The setup is still broken on main", problems);
    }
    const green = await ev.greenMergedPulls("patchwork", (item) => new Date(item.merged_at) >= new Date(pull.created_at));
    if (green.length) {
      return pass("The setup is repaired, and main is green again", green[0].merged_at);
    }
    // A repair that undoes both of Kwame's changes leaves an empty pull request: closing it is fine too
    if (pull.state === "closed" && !pull.merged_at) {
      const run = await ev.latestMainRun("patchwork");
      if (run?.conclusion === "success") {
        return pass("Kwame's broken change was closed, and main is green", pull.closed_at);
      }
    }
    return miss("Merge the repair through a green pull request");
  },

  "2.13": async (ev) => {
    const pull = await ev.teammatePull("2.13");
    if (!pull) {
      return miss("The notifier pull request is not open yet: let your agent run the course teammate command for Lab 2.13");
    }
    if (!pull.merged_at) {
      return miss(`Pull request #${pull.number} is not merged yet`);
    }
    if ((await ev.megalinterStatus("patchwork", pull.head.sha)) !== "success") {
      return miss(`Pull request #${pull.number} was merged without a green MegaLinter check`);
    }
    const config = await ev.config("patchwork", "main");
    const disabled = [...asList(config?.config?.DISABLE_LINTERS), ...asList(config?.config?.DISABLE)];
    const hiddenGo = disabled.filter((key) => key === "GO" || key.startsWith("GO_"));
    const problems = [...(await seedOutcomes(ev, "2.13")), ...hiddenGo.map((key) => `${key} is disabled: Go is linted, not hidden`)];
    // The end of Level 2: the debt of Lab 1.4 is paid back, its findings fixed
    const debt = debtEntries(config?.config);
    for (const entry of debt.filter((item) => !DEBT_KEPT_AFTER_LEVEL_2.includes(item.key))) {
      problems.push(`.mega-linter.yml: ${entry.setting} is debt left: fix those errors, then remove it`);
    }
    const kept = new Set(debt.map((entry) => entry.key).filter((key) => DEBT_KEPT_AFTER_LEVEL_2.includes(key)));
    problems.push(...(await seedOutcomes(ev, "1.4", "patchwork", ["main"], kept)));
    return problems.length
      ? miss("The Go service landed, but the setup is not clean yet", problems)
      : pass(`The Go notifier landed green in #${pull.number}, and the debt of Level 1 is paid back`, pull.merged_at);
  },

  "3.1": async (ev) => {
    const configRepo = await ev.repo("config");
    if (!configRepo || configRepo.private) {
      return miss(`No public repository ${ev.login}/${ev.repoName("config")}`);
    }
    const config = await ev.config("patchwork", "main");
    const expected = `raw.githubusercontent.com/${ev.login}/${ev.repoName("config")}/`.toLowerCase();
    if (!config?.extendsUrls.some((url) => url.toLowerCase().includes(expected))) {
      return miss(`.mega-linter.yml of Patchwork does not EXTENDS a file of ${ev.repoName("config")}`);
    }
    if (config.broken.length) {
      return miss("EXTENDS points to a file that can not be read", config.broken);
    }
    const green = await ev.greenMergedPulls("patchwork", (pull) => new Date(pull.merged_at) > new Date(configRepo.created_at));
    return green.length
      ? pass("Patchwork extends the shared configuration, and is green with it", green[0].merged_at)
      : miss("Merge the switch to the shared configuration through a green pull request");
  },

  "3.2": async (ev) => {
    const cli = await ev.repo("cli");
    if (!cli || cli.private) {
      return miss(`No public repository ${ev.login}/${ev.repoName("cli")}: create it with the course scaffold and push it`);
    }
    // The setup is read on the default branch once merged, on the pull request of the setup before
    const pulls = await ev.pulls("cli");
    const refs = [cli.default_branch, ...pulls.filter((pull) => pull.state === "open").map((pull) => pull.head.sha)];
    const expected = `raw.githubusercontent.com/${ev.login}/${ev.repoName("config")}/`.toLowerCase();
    let setupRef = null;
    let extendsShared = false;
    for (const ref of refs) {
      if (!(await ev.megalinterWorkflow("cli", ref))) {
        continue;
      }
      setupRef = setupRef || ref;
      const config = await ev.config("cli", ref);
      if (config?.extendsUrls.some((url) => url.toLowerCase().includes(expected)) && config.broken.length === 0) {
        extendsShared = true;
        break;
      }
    }
    if (!setupRef) {
      return miss(`No GitHub Actions workflow runs MegaLinter in ${ev.repoName("cli")}, on main or on an open pull request`);
    }
    if (!extendsShared) {
      return miss(`.mega-linter.yml of ${ev.repoName("cli")} does not EXTENDS a readable file of ${ev.repoName("config")}`);
    }
    let ran = Boolean(await ev.latestMainRun("cli"));
    for (const pull of pulls) {
      if (ran) {
        break;
      }
      ran = (await ev.megalinterStatus("cli", pull.head.sha)) !== "none";
    }
    return ran
      ? pass(`MegaLinter runs in GitHub Actions for ${ev.repoName("cli")}, on the shared configuration`, cli.created_at)
      : miss(`MegaLinter has not run in ${ev.repoName("cli")} yet: push the setup and open its pull request`);
  },

  "3.3": async (ev) => {
    const cli = await ev.repo("cli");
    if (!cli) {
      return miss(`No repository ${ev.login}/${ev.repoName("cli")}: do Lab 3.2 first`);
    }
    const required = await ev.requiredChecks("cli", cli.default_branch);
    if (!required.some((context) => /mega-?linter/i.test(context))) {
      return miss(`${cli.default_branch} of ${ev.repoName("cli")} does not require the MegaLinter check: add a ruleset that requires it`);
    }
    const green = await ev.greenMergedPulls("cli");
    if (green.length === 0) {
      return miss(`No pull request of ${ev.repoName("cli")} was merged with a green MegaLinter check`);
    }
    const problems = await seedOutcomes(ev, "3.3", "cli", [cli.default_branch]);
    return problems.length
      ? miss("The pull request is green, but the CLI findings are not fixed", problems)
      : pass(`Pull request #${green[0].number} landed green on ${ev.repoName("cli")}, behind the required MegaLinter check`, green[0].merged_at);
  },

  "3.4": async (ev) => {
    const tree = await ev.tree("config", (await ev.repo("config"))?.default_branch || "main");
    const descriptors = tree.filter((file) => /(^|\/)mega-linter-plugin-[^/]+\/[^/]+\.megalinter-descriptor\.yml$/.test(file));
    if (descriptors.length === 0) {
      return miss(`No mega-linter-plugin-<name>/<name>.megalinter-descriptor.yml in ${ev.repoName("config")}`);
    }
    const config = (await ev.config("patchwork", "main"))?.config;
    const plugins = asList(config?.PLUGINS);
    if (!plugins.some((url) => descriptors.some((file) => url.endsWith(file)))) {
      return miss("PLUGINS does not list your plugin descriptor (directly or through EXTENDS)");
    }
    const leftovers = [];
    for (const file of (await ev.tree("patchwork", "main")).filter((path) => TEXT_FILE.test(path))) {
      if (((await ev.file("patchwork", file, "main")) || "").includes("HACKATHON-TODO")) {
        leftovers.push(file);
      }
    }
    return leftovers.length ? miss("Your plugin still has findings to fix", leftovers) : pass("Your plugin runs on Patchwork, and nothing is left to fix");
  },

  "3.5": async (ev) => {
    const config = (await ev.config("patchwork", "main"))?.config || {};
    // PRE_COMMANDS for the whole run, or <LINTER_KEY>_PRE_COMMANDS for one linter (PYTHON_MYPY_PRE_COMMANDS)
    const commands = (suffix) =>
      Object.entries(config)
        .filter(([key, value]) => (key === suffix || key.endsWith(`_${suffix}`)) && Array.isArray(value))
        .flatMap(([, value]) => value);
    if (commands("PRE_COMMANDS").length === 0 || commands("POST_COMMANDS").length === 0) {
      return miss("Both PRE_COMMANDS and POST_COMMANDS must be set, for the run or for a linter (in Patchwork or in the shared configuration)");
    }
    const run = await ev.latestMainRun();
    return run?.conclusion === "success"
      ? pass("Pre and post commands run around the linters, and main is green", run.updated_at)
      : miss("The last MegaLinter run on main is not green");
  },

  "3.6": async (ev) => {
    const flavorRepo = await ev.repo("flavor");
    if (!flavorRepo) {
      return miss(`No repository ${ev.login}/${ev.repoName("flavor")}`);
    }
    if (!(await ev.file("flavor", "megalinter-custom-flavor.yml", flavorRepo.default_branch))) {
      return miss("The flavor repository has no megalinter-custom-flavor.yml");
    }
    const image = `${ev.login}/${ev.repoName("flavor")}/megalinter-custom-flavor`.toLowerCase();
    let tags = [];
    try {
      const token = await (await fetch(`https://ghcr.io/token?scope=repository:${image}:pull`)).json();
      const response = await fetch(`https://ghcr.io/v2/${image}/tags/list`, { headers: { Authorization: `Bearer ${token.token}` } });
      tags = response.ok ? (await response.json()).tags || [] : [];
    } catch {
      tags = [];
    }
    if (tags.length === 0) {
      return miss(`ghcr.io/${image} is not published, or not public`);
    }
    const workflow = await workflowEnv(ev);
    // The whole name: a repository whose name only starts with it is another flavor
    const repo = `${ev.login}/${ev.repoName("flavor")}`.toLowerCase().replace(/[.]/g, "\\.");
    return new RegExp(`${repo}(?![\\w.-])`).test(workflow.toLowerCase())
      ? pass(`Patchwork runs your flavor ghcr.io/${image}`)
      : miss("The Patchwork workflow does not use your custom flavor");
  },

  "3.7": async (ev) => {
    const config = (await ev.config("patchwork", "main"))?.config;
    const workflow = await workflowEnv(ev);
    if (String(setting(config, workflow, "API_REPORTER")).toLowerCase() !== "true") {
      return miss("API_REPORTER is not true");
    }
    const provider = String(setting(config, workflow, "API_REPORTER_PROVIDER") || "grafana");
    if (!/grafana/i.test(provider)) {
      return miss(`API_REPORTER_PROVIDER is ${provider}: this lab uses Grafana Cloud`);
    }
    const missing = ["API_REPORTER_URL", "API_REPORTER_METRICS_URL"].filter((name) => !new RegExp(`${name}\\s*:\\s*\\$\\{\\{\\s*secrets\\.`).test(workflow));
    return missing.length ? miss("The workflow must pass these from repository secrets", missing) : pass("Every MegaLinter run is sent to Grafana Cloud");
  },

  "3.8": async (ev) => {
    const legacy = await ev.repo("legacy");
    if (!legacy) {
      return miss(`No repository ${ev.login}/${ev.repoName("legacy")}`);
    }
    const workflow = await workflowEnv(ev, "legacy");
    const validate = validateAllCodebase(workflow);
    if (!validate || !/github\.(event_name|ref)|^\s*["']?false/.test(validate)) {
      return miss("reviewer-stats pull requests must lint only their changes (VALIDATE_ALL_CODEBASE)");
    }
    const counts = [];
    for (const commit of await ev.commitsTouching("legacy", ".mega-linter.yml")) {
      const text = await ev.file("legacy", ".mega-linter.yml", commit.sha);
      const config = text ? YAML.parse(text) : null;
      counts.push(asList(config?.DISABLE_ERRORS_LINTERS).length);
    }
    const chronological = counts.reverse();
    const shrank = chronological.some((count, index) => index > 0 && count < Math.max(...chronological.slice(0, index)));
    if (!shrank) {
      return miss("DISABLE_ERRORS_LINTERS never got shorter: fix one linter, remove it from the list, merge, repeat");
    }
    const green = await ev.greenMergedPulls("legacy");
    return green.length >= 2
      ? pass("The legacy service blocks new errors, and the old ones shrink", green[0].merged_at)
      : miss("Merge at least two green pull requests on reviewer-stats");
  },

  "3.9": async (ev) => {
    const legacy = await ev.repo("legacy");
    if (!legacy) {
      return miss(`No repository ${ev.login}/${ev.repoName("legacy")}`);
    }
    const config = await ev.config("legacy", "main");
    const problems = [];
    if (!config?.extendsUrls.some((url) => url.toLowerCase().includes(`/${ev.login}/${ev.repoName("config")}/`.toLowerCase()))) {
      problems.push("reviewer-stats does not EXTENDS the shared configuration");
    }
    // The shared configuration of Lab 3.1 keeps SPELL_LYCHEE, as Lab 2.13 does: not legacy debt
    const debt = asList(config?.config?.DISABLE_ERRORS_LINTERS).filter((key) => !DEBT_KEPT_AFTER_LEVEL_2.includes(key));
    if (debt.length) {
      problems.push(`DISABLE_ERRORS_LINTERS still lists ${debt.join(", ")}`);
    }
    problems.push(...unjustifiedDisables(config?.text).map((item) => `${item} has no reason`));
    const workflow = await workflowEnv(ev, "legacy");
    if (!workflow.toLowerCase().includes(`${ev.login}/${ev.repoName("flavor")}`.toLowerCase())) {
      problems.push("The reviewer-stats workflow does not use your custom flavor");
    }
    const hooks = (await ev.file("legacy", ".pre-commit-config.yaml", "main")) || "";
    if (!/megalinter-native-/.test(hooks) && !(await hooksGuide(ev, "legacy"))) {
      problems.push("The README of reviewer-stats does not tell how to install the MegaLinter git hooks (--install-hooks)");
    }
    const runs = await ev.once("legacyruns", () => ev.gh.workflowRuns(ev.login, ev.repoName("legacy"), "&branch=main&event=push"));
    const run = runs.find((item) => /mega-?linter/i.test(item.name));
    if (run?.conclusion !== "success") {
      problems.push("The last MegaLinter run on the main branch of reviewer-stats is not green");
    }
    return problems.length
      ? miss("reviewer-stats is not on the full platform setup yet", problems)
      : pass("reviewer-stats runs on the shared configuration, your flavor and the hooks, with no error left", run.updated_at);
  },
};

export function labsOfLevel(universe, level) {
  return universe.levels.find((item) => item.level === Number(level)).labs.map((lab) => `${level}.${lab.lab}`);
}
