import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { parseClaim } from "../badges/parse-claim.mjs";
import { updateRecord } from "../badges/award.mjs";
import { buildManifest } from "../build/universe.mjs";
import { assertQuiet, assertSeeds } from "../build/seeds.mjs";
import { LAB_WORDS, formatLab, formatPage, paintPills, reflowPrompts } from "../build/lab-blocks.mjs";
import { learnByDoing, showcase } from "../build/doc-links.mjs";
import { annotatedName, pillFromBox } from "../build/annotate.mjs";
import { leaks, markdown, readSessions } from "../build/render-transcript.mjs";
import { badgeSvg } from "../badges/badge-svg.mjs";
import { linkedinUrl } from "../build/site.mjs";
import { compare } from "../i18n/check-structure.mjs";
import { asList, isExcluded, isV11OrLater, megalinterActionRef, parseConfig, unjustifiedDisables, unjustifiedSuppressions } from "../lib/megalinter-config.mjs";
import { PILL_PALETTE, pillCss } from "../lib/pills.mjs";
import { ROOT, allLabs, parseArgs, readUniverse, splitFrontMatter } from "../lib/util.mjs";
import { pullOfBranch } from "../lib/github.mjs";
import { writeState } from "../lib/start-state.mjs";
import { breakConfig, mergeLayerFile, mergeRequirements, teammateFiles } from "../training/teammate.mjs";
import { claimUrl } from "../training/claim.mjs";
import { checkLab } from "../verify/check-lab-template.mjs";
import { checkPills } from "../verify/check-pills.mjs";
import { Evidence } from "../verify/evidence.mjs";
import { AUTO_FIX_COMMIT, debtEntries, INSTALLED_SKILLS, labsOfLevel, rules } from "../verify/rules.mjs";

const universe = readUniverse();
const body = (fields) =>
  Object.entries(fields)
    .map(([label, value]) => `### ${label}\n\n${value}\n`)
    .join("\n");

test("the manifest builds without error and indexes every lab", () => {
  const { manifest, errors } = buildManifest(universe);
  assert.deepEqual(errors, []);
  assert.equal(manifest.labs.length, 28);
  assert.ok(manifest.reverseIndex.variables.NATIVE_LINTERS.includes("lab-1-3"));
  assert.ok(manifest.seeds.every((seed) => seed.labs.length === 1));
});

test("every lab has an audit rule", () => {
  for (const level of universe.levels) {
    for (const number of labsOfLevel(universe, level.level)) {
      assert.equal(typeof rules[number], "function", `rule ${number}`);
    }
  }
});

test("a claim is refused for another person's fork, the course itself and a bad LinkedIn URL", () => {
  const base = { Level: "Level 1 - MegaLinter Setup Basics", "Your fork": "https://github.com/ada/megalinter-training" };
  assert.equal(parseClaim({ body: body(base), author: "ada", courseRepo: universe.course.repo }).ok, true);
  assert.equal(parseClaim({ body: body(base), author: "eve", courseRepo: universe.course.repo }).ok, false);
  const course = { ...base, "Your fork": "https://github.com/oxsecurity/megalinter-training" };
  assert.equal(parseClaim({ body: body(course), author: "oxsecurity", courseRepo: universe.course.repo }).ok, false);
  const linkedin = { ...base, "LinkedIn profile URL (optional)": "https://evil.example/in/ada" };
  assert.equal(parseClaim({ body: body(linkedin), author: "ada", courseRepo: universe.course.repo }).ok, false);
  const good = { ...base, "LinkedIn profile URL (optional)": "https://www.linkedin.com/in/ada-l" };
  assert.equal(parseClaim({ body: body(good), author: "ada", courseRepo: universe.course.repo }).claim.linkedin, "https://www.linkedin.com/in/ada-l");
});

test("a Level 3 claim needs only the fork: the CLI repository is found under the same account", () => {
  const level3 = { Level: "Level 3 - MegaLinter Platform Engineer", "Your fork": "https://github.com/ada/megalinter-training" };
  const parsed = parseClaim({ body: body(level3), author: "ada", courseRepo: universe.course.repo });
  assert.equal(parsed.ok, true);
  assert.equal(parsed.claim.level, 3);
  assert.deepEqual(Object.keys(parsed.claim).sort(), ["fork", "level", "linkedin", "login"]);
});

test("a level 2 record holds levels 1 and 2 and keeps an earlier award", () => {
  const claim = { login: "ada", level: 2, linkedin: null };
  const report = {
    results: [
      { lab: "1.1", ok: true },
      { lab: "2.1", ok: true },
    ],
  };
  const previous = { login: "ada", levels: { 1: { date: "2026-01-01" } } };
  const record = updateRecord(previous, { claim, report, issueUrl: "u", date: "2026-12-05", universe });
  assert.equal(record.levels[1].date, "2026-01-01");
  assert.equal(record.levels[2].badge, "MegaLinter Setup Expert");
  assert.equal(record.issuer, "OX Security");
});

test("the LinkedIn link names the badge and OX Security", () => {
  const url = new URL(linkedinUrl(universe, { login: "ada" }, 1, { date: "2026-12-05" }));
  assert.equal(url.searchParams.get("name"), "MegaLinter Setup Basics");
  assert.equal(url.searchParams.get("organizationName"), "OX Security");
  assert.equal(url.searchParams.get("issueMonth"), "12");
});

test("a disable needs a reason of two words or more", () => {
  assert.ok(unjustifiedDisables("DISABLE_LINTERS:\n  - PYTHON_BANDIT\n").length > 0);
  assert.equal(unjustifiedDisables("# bandit duplicates ruff S rules\nDISABLE_LINTERS:\n  - PYTHON_BANDIT\n").length, 0);
  assert.equal(unjustifiedDisables("DISABLE_LINTERS: [PYTHON_BANDIT] # covered by ruff\n").length, 0);
  assert.ok(unjustifiedDisables("DISABLE_LINTERS:\n- PYTHON_BANDIT\n").length > 0);
});

test("one comment covers the disabled linters that directly follow it", () => {
  const list = "DISABLE_LINTERS:\n  # These fail when a website does\n  - TERRAFORM_TFLINT\n  - JSON_V8R\n  - YAML_V8R\n";
  assert.deepEqual(unjustifiedDisables(list), []);
  // Not the ones before it, nor after a blank line
  assert.deepEqual(unjustifiedDisables("DISABLE_LINTERS:\n  - PYTHON_BANDIT\n  # Fails when a website does\n  - JSON_V8R\n"), ["DISABLE_LINTERS: PYTHON_BANDIT"]);
  assert.deepEqual(unjustifiedDisables(`${list}\n  - PYTHON_BANDIT\n`), ["DISABLE_LINTERS: PYTHON_BANDIT"]);
});

test("accepted debt needs a reason, one comment covers a block of thresholds", () => {
  assert.deepEqual(unjustifiedDisables("PYTHON_RUFF_DISABLE_ERRORS_IF_LESS_THAN: 3\n"), ["PYTHON_RUFF_DISABLE_ERRORS_IF_LESS_THAN: 3"]);
  const block = "# Accepted debt of Lab 1.4, paid back in Level 2\nPYTHON_RUFF_DISABLE_ERRORS_IF_LESS_THAN: 3\nTYPESCRIPT_ES_DISABLE_ERRORS_IF_LESS_THAN: 2\n";
  assert.equal(unjustifiedDisables(block).length, 0);
  // A threshold of 1 accepts no error: nothing to justify
  assert.equal(unjustifiedDisables("PYTHON_RUFF_DISABLE_ERRORS_IF_LESS_THAN: 1\n").length, 0);
  assert.ok(unjustifiedDisables("DISABLE_ERRORS_LINTERS:\n  - SPELL_LYCHEE\n").length > 0);
});

test("an inline suppression needs a reason", () => {
  assert.equal(unjustifiedSuppressions("a.py", "x = random.choice(r)  # nosec B311\n").length, 1);
  assert.equal(unjustifiedSuppressions("a.py", "x = random.choice(r)  # nosec B311 picks a backup reviewer, not security\n").length, 0);
  assert.equal(unjustifiedSuppressions("a.ts", "// the fixture keeps any on purpose\n// eslint-disable-next-line\nconst a: any = 1;\n").length, 0);
  assert.equal(unjustifiedSuppressions("a.py", "import os  # noqa: F401 kept for the plugins\n").length, 0);
  assert.equal(unjustifiedSuppressions("a.py", "import os  # noqa: F401\n").length, 1);
  assert.equal(unjustifiedSuppressions("d.yaml", '    checkov.io/skip1: "CKV_K8S_43=the demo runs the newest build on purpose"\n').length, 0);
  assert.equal(unjustifiedSuppressions("d.yaml", "    checkov.io/skip1: CKV_K8S_43\n").length, 1);
  assert.equal(unjustifiedSuppressions("a.md", "<!-- markdownlint-disable-next-line MD013 the table row stays long -->\n").length, 0);
  // One reason comment above a block of the same suppression covers the block, not a different one
  const block = "    # assert is how pytest checks results\n    assert a  # nosec B101\n    assert b  # nosec B101\n";
  assert.equal(unjustifiedSuppressions("t.py", block).length, 0);
  assert.equal(unjustifiedSuppressions("t.py", `${block}    x = random.choice(r)  # nosec B311\n`).length, 1);
});

test("exclusions follow MegaLinter: directory names at any level, Python regexes", () => {
  assert.equal(isExcluded({ ADDITIONAL_EXCLUDED_DIRECTORIES: ["dist"] }, "web/dist/patchwork.min.js"), true);
  assert.equal(isExcluded({ ADDITIONAL_EXCLUDED_DIRECTORIES: ["dist"] }, "web/src/main.ts"), false);
  assert.equal(isExcluded({ FILTER_REGEX_EXCLUDE: "(web/dist/|web/vendor/)" }, "web/vendor/sparkline.js"), true);
  assert.equal(isExcluded({ FILTER_REGEX_EXCLUDE: "(?i)WEB/DIST/" }, "web/dist/a.js"), true);
  assert.deepEqual(asList("A,B"), ["A", "B"]);
});

test("the MegaLinter version of a workflow", () => {
  assert.equal(megalinterActionRef("      - uses: oxsecurity/megalinter@beta\n"), "beta");
  assert.equal(isV11OrLater("beta"), true);
  assert.equal(isV11OrLater("v11.0.1"), true);
  assert.equal(isV11OrLater("v9"), false);
});

test("Kwame's change breaks EXTENDS and points to a missing ruff configuration", () => {
  const broken = breakConfig("EXTENDS:\n  - https://example.com/a.yml\nAPPLY_FIXES: all\n", "ada");
  assert.match(broken, /^EXTENDS: https:\/\/raw\.githubusercontent\.com\/ada\/megalinter-training\/main\/\.github\/mega-linter-fast\.yml$/m);
  assert.doesNotMatch(broken, /example\.com/);
  assert.match(broken, /PYTHON_RUFF_CONFIG_FILE: \.ruff-ci\.toml/);
  const flat = breakConfig("EXTENDS:\n- https://example.com/a.yml\nPYTHON_RUFF_CONFIG_FILE: ruff.toml\n", "ada");
  assert.doesNotMatch(flat, /example\.com|: ruff\.toml/);
  assert.match(flat, /PYTHON_RUFF_CONFIG_FILE: \.ruff-ci\.toml/);
  // The part of his change to keep, never written twice: a duplicate key is invalid YAML
  assert.equal(breakConfig("LINTER_TIMEOUT_SECONDS: 600\n", "ada").match(/^LINTER_TIMEOUT_SECONDS: 180$/gm).length, 1);
  assert.doesNotMatch(breakConfig("LINTER_TIMEOUT_SECONDS: 600\n", "ada"), /600/);
  // The file of the installer starts with comments and "---": EXTENDS above it would be another document
  assert.match(breakConfig("# MegaLinter\n---\nAPPLY_FIXES: all\n", "ada"), /^# MegaLinter\n---\nEXTENDS: /);
  assert.match(breakConfig("APPLY_FIXES: all\n", "ada"), /^EXTENDS: /);
});

test("Lab 3.4 finds notes of the hackathon that no earlier lab removes", () => {
  const notes = fs.readFileSync(path.join(ROOT, "scripts/start-states/patchwork/level-2/files/docs/hackathon.md"), "utf8");
  assert.equal(notes.match(/HACKATHON-TODO/g).length, 2);
});

test("the suppression audit skips the agent skills committed in Lab 1.5, not the code", () => {
  for (const file of [".agents/skills/megalinter-fix/linters/python_ruff.md", ".claude/skills/megalinter-check/SKILL.md", ".github/skills/x/SKILL.md", ".claude/agents/megalinter-fixer.md"]) {
    assert.match(file, INSTALLED_SKILLS);
  }
  for (const file of ["api/patchwork/skills/scoring.py", "skills/notes.md", "docs/.agents/skills/a.md", ".claude/agents/reviewer.md"]) {
    assert.doesNotMatch(file, INSTALLED_SKILLS);
  }
});

test("Lab 2.10 accepts the installer's expression, and finds the suggestions in the history of an edited comment", async () => {
  const step = (enabled) => `jobs:\n  megalinter:\n    steps:\n      - uses: oxsecurity/megalinter@beta\n        env:\n${enabled}          GOOGLE_API_KEY: \${{ secrets.GOOGLE_API_KEY }}\n`;
  const installer = "          LLM_ADVISOR_ENABLED: >-\n            ${{\n              github.event_name != 'pull_request'\n            }}\n";
  const edited = { node_id: "IC_1", body: "All green", created_at: "2026-12-01T10:00:00Z", updated_at: "2026-12-01T11:00:00Z" };
  const run = (workflow, comments, versions) =>
    rules["2.10"](
      Object.assign(new Evidence({ login: "ada", universe, gh: { commentVersions: async () => versions } }), {
        config: async () => ({ config: {} }),
        megalinterWorkflow: async () => ({ text: workflow }),
        issueComments: async () => comments,
      }),
    );
  const history = ["All green", "<summary>AI-Powered Fix Suggestions</summary>"];
  assert.equal((await run(step(installer), [edited], history)).ok, true);
  assert.equal((await run(step("          LLM_ADVISOR_ENABLED: true\n"), [{ ...edited, body: history[1] }], [])).ok, true);
  assert.equal((await run(step(installer), [edited], ["All green"])).ok, false);
  assert.equal((await run(step("          # LLM_ADVISOR_ENABLED: true\n"), [edited], history)).ok, false);
  assert.equal((await run(step("          LLM_ADVISOR_ENABLED: false\n"), [edited], history)).ok, false);
});

test("Lab 2.11 passes on a merged MegaLinter upgrade of the workflow", async () => {
  const ev = {
    tree: async () => [".github/dependabot.yml"],
    file: async () => "updates:\n  - package-ecosystem: github-actions\n",
    fileCommits: async () => [{ commit: { committer: { date: "2026-11-30T10:00:00Z" } } }],
    mergedPulls: async () => [{ number: 7, title: "Upgrade MegaLinter to v11", merged_at: "2026-12-01T10:00:00Z" }],
    teammatePull: async () => null,
    pullFiles: async () => [".github/workflows/mega-linter.yml"],
  };
  const result = await rules["2.11"](ev);
  assert.equal(result.ok, true);
  assert.match(result.message, /#7 upgraded it/);
  const later = await rules["2.11"]({ ...ev, teammatePull: async () => ({ created_at: "2026-11-30T18:00:00Z" }) });
  assert.equal(later.ok, true);
  assert.doesNotMatch(later.message, /#7/, "a pull request merged after Lab 2.12 started is not the upgrade");
});

test("Lab 2.11 passes with nothing to upgrade, and never cites a MegaLinter pull request of an earlier lab", async () => {
  const ev = {
    tree: async () => [".github/dependabot.yml"],
    file: async () => "updates:\n  - package-ecosystem: github-actions\n",
    fileCommits: async () => [{ commit: { committer: { date: "2026-12-08T08:40:00Z" } } }],
    mergedPulls: async () => [{ number: 13, title: "Run MegaLinter with the Patchwork custom flavor", merged_at: "2026-12-08T06:41:52Z" }],
    teammatePull: async () => null,
    pullFiles: async () => [".github/workflows/mega-linter.yml"],
  };
  const result = await rules["2.11"](ev);
  assert.equal(result.ok, true);
  assert.doesNotMatch(result.message, /#13/);
  assert.equal((await rules["2.11"]({ ...ev, tree: async () => [] })).ok, false);
});

test("command line options keep an = inside their value", () => {
  assert.equal(parseArgs(["--fork=https://github.com/a/b?x=y"]).fork, "https://github.com/a/b?x=y");
});

test("the claim link opens the form with the fork prefilled", () => {
  const url = new URL(claimUrl(universe, { login: "ada", level: 2 }));
  assert.equal(url.searchParams.get("template"), "claim-level.yml");
  assert.equal(url.searchParams.get("fork"), "https://github.com/ada/megalinter-training");
  assert.deepEqual([...url.searchParams.keys()].sort(), ["fork", "template", "title"]);
});

test("the course has no GitLab path left: every repository is on GitHub", () => {
  assert.ok(universe.repos.every((repo) => repo.host === "github"));
  assert.equal(fs.existsSync(path.join(ROOT, "scripts", "lib", "gitlab.mjs")), false);
  const form = fs.readFileSync(path.join(ROOT, ".github", "ISSUE_TEMPLATE", "claim-level.yml"), "utf8");
  assert.doesNotMatch(form, /gitlab/i);
});

// A public GitHub, answering like the REST API: repositories, files per ref, pulls, checks, rules
function fakeGitHub({ repos = {}, files = {}, pulls = {}, checks = {}, rules = {}, runs = {} }) {
  const key = (name, ref, file) => `${name}@${ref}:${file}`;
  return {
    repo: async (owner, name) => repos[name] || null,
    file: async (owner, name, file, ref) => files[key(name, ref, file)] ?? null,
    tree: async (owner, name, ref) =>
      Object.keys(files)
        .filter((item) => item.startsWith(`${name}@${ref}:`))
        .map((item) => item.slice(`${name}@${ref}:`.length)),
    pulls: async (owner, name) => pulls[name] || [],
    checkRuns: async (owner, name, sha) => checks[sha] || [],
    workflowRuns: async (owner, name) => runs[name] || [],
    branch: async () => null,
    request: async (apiPath) => {
      const match = /^\/repos\/[^/]+\/([^/]+)\/rules\/branches\/(.+)$/.exec(apiPath);
      return match ? rules[`${match[1]}:${decodeURIComponent(match[2])}`] || [] : null;
    },
  };
}

const CLI = universe.repos.find((repo) => repo.id === "cli").name;
const CONFIG = universe.repos.find((repo) => repo.id === "config").name;
const SHARED = `https://raw.githubusercontent.com/ada/${CONFIG}/main/mega-linter-base.yml`;
const WORKFLOW = "jobs:\n  megalinter:\n    name: MegaLinter\n    steps:\n      - uses: oxsecurity/megalinter/flavors/javascript@beta\n";
const evidenceFor = (gh) => new Evidence({ login: "ada", gh, universe, fetchText: async (url) => (url === SHARED ? "APPLY_FIXES: all\n" : null) });
const cliRepo = { name: CLI, private: false, default_branch: "main", created_at: "2026-12-01T10:00:00Z" };

test("Lab 3.2 reads the setup on the open pull request of the CLI repository, extending the shared file", async () => {
  const setup = {
    [`${CLI}@abc:.github/workflows/mega-linter.yml`]: WORKFLOW,
    [`${CLI}@abc:.mega-linter.yml`]: `EXTENDS: ${SHARED}\n`,
  };
  const pull = { number: 1, state: "open", head: { sha: "abc", ref: "megalinter" }, merged_at: null };
  const failed = { abc: [{ name: "MegaLinter", status: "completed", conclusion: "failure" }] };
  const ok = await rules["3.2"](evidenceFor(fakeGitHub({ repos: { [CLI]: cliRepo }, files: setup, pulls: { [CLI]: [pull] }, checks: failed })));
  assert.equal(ok.ok, true, ok.message);

  const local = { ...setup, [`${CLI}@abc:.mega-linter.yml`]: "APPLY_FIXES: all\n" };
  const noExtends = await rules["3.2"](evidenceFor(fakeGitHub({ repos: { [CLI]: cliRepo }, files: local, pulls: { [CLI]: [pull] }, checks: failed })));
  assert.equal(noExtends.ok, false);
  assert.match(noExtends.message, /EXTENDS/);

  const notRun = await rules["3.2"](evidenceFor(fakeGitHub({ repos: { [CLI]: cliRepo }, files: setup, pulls: { [CLI]: [pull] } })));
  assert.equal(notRun.ok, false);

  const privateRepo = await rules["3.2"](evidenceFor(fakeGitHub({ repos: { [CLI]: { ...cliRepo, private: true } } })));
  assert.equal(privateRepo.ok, false);
});

test("Lab 3.3 needs the MegaLinter check required by a rule, a green merged pull request and the CLI findings fixed", async () => {
  const merged = { number: 2, state: "closed", head: { sha: "def", ref: "megalinter" }, merged_at: "2026-12-02T10:00:00Z" };
  const green = { def: [{ name: "MegaLinter", status: "completed", conclusion: "success" }] };
  const required = { [`${CLI}:main`]: [{ type: "required_status_checks", parameters: { required_status_checks: [{ context: "MegaLinter" }] } }] };
  const fixed = Object.fromEntries(universe.seededIssues.filter((seed) => seed.lab === "3.3").map((seed) => [`${CLI}@main:${seed.file}`, "// fixed\n"]));
  const world = { repos: { [CLI]: cliRepo }, files: fixed, pulls: { [CLI]: [merged] }, checks: green, rules: required };
  const ok = await rules["3.3"](evidenceFor(fakeGitHub(world)));
  assert.equal(ok.ok, true, ok.message);
  assert.equal(ok.time, merged.merged_at);

  const unprotected = await rules["3.3"](evidenceFor(fakeGitHub({ ...world, rules: {} })));
  assert.equal(unprotected.ok, false);
  assert.match(unprotected.message, /require/);

  const red = await rules["3.3"](evidenceFor(fakeGitHub({ ...world, checks: { def: [{ name: "MegaLinter", status: "completed", conclusion: "failure" }] } })));
  assert.equal(red.ok, false);

  const seed = universe.seededIssues.find((item) => item.lab === "3.3" && item.marker);
  const unfixed = await rules["3.3"](evidenceFor(fakeGitHub({ ...world, files: { ...fixed, [`${CLI}@main:${seed.file}`]: `${seed.marker}\n` } })));
  assert.equal(unfixed.ok, false);
  assert.match(unfixed.details.join("\n"), new RegExp(seed.file.replace(/[.]/g, "\\.")));
});

test("the lab template check finds a missing part", () => {
  const lab = allLabs(universe)[3];
  // A Windows checkout (core.autocrlf) has CRLF line ends: the replacements below match LF
  const text = fs.readFileSync(path.join(ROOT, "labs", "en", lab.file), "utf8").replace(/\r\n/g, "\n");
  assert.deepEqual(checkLab(lab, text, universe.course.cli), []);
  assert.ok(checkLab(lab, text.replace("#### You should now see", "#### Result"), universe.course.cli).length > 0);
  assert.ok(
    checkLab(lab, text.replace(/```text title="Ask your agent"\n(\s*)/, '```text title="Run"\n$1npx mega-linter-runner\n$1'), universe.course.cli).length > 0,
  );
});

test("the structure check sees a missing heading in a translation", () => {
  const source = "---\nid: x\n---\n# T\n\n## A\n\n- one\n";
  assert.deepEqual(compare(source, "---\nid: x\n---\n# T\n\n## B\n\n- un\n"), []);
  assert.ok(compare(source, "---\nid: x\n---\n# T\n\n- un\n").length > 0);
});

test("a seed fires only on its file and rule", () => {
  const report = {
    linters: [
      { name: "PYTHON_RUFF", is_active: true, findings: [{ rule: "F401", file: "api/patchwork/app.py", line: 2 }] },
      { name: "PYTHON_FLAKE8", is_active: true, findings: [{ rule: "E501", file: "api/patchwork/app.py", line: 9 }] },
    ],
  };
  const results = assertSeeds(universe, "patchwork-1", report);
  assert.equal(results.find((r) => r.seed.id === "p1-ruff-unused-import").ok, true);
  assert.equal(results.find((r) => r.seed.id === "p1-flake8-unused-import").ok, false);
});

test("a seed matches a rule id without its prefix, and findings that name its file", () => {
  const report = {
    linters: [
      {
        name: "BASH_SHELLCHECK",
        is_active: true,
        findings: [
          { rule: "2086", file: "scripts/deploy.sh", line: 5, message: "Double quote to prevent globbing and word splitting." },
          { rule: "2164", file: "scripts/other.sh", line: 4, message: "Use 'cd ... || exit'" },
        ],
      },
      {
        name: "COPYPASTE_JSCPD",
        is_active: true,
        findings: [{ rule: "jscpd/duplicate-code", file: "web/src/api.ts", line: 9, message: "Duplicated code block, duplicated at [web/src/drafts.ts:5](0)" }],
      },
      { name: "PYTHON_BLACK", is_active: true, findings: [{ rule: "black", message: "would reformat api/patchwork/db.py\n1 file would be reformatted" }] },
      { name: "PYTHON_FLAKE8", is_active: true, findings: [{ rule: "F401", file: "api/other.py", message: "api/patchwork/app.py imports os" }] },
    ],
  };
  const results = assertSeeds(universe, "patchwork-1", report);
  const ok = (id) => results.find((r) => r.seed.id === id).ok;
  assert.equal(ok("p1-shellcheck-quote"), true);
  assert.equal(ok("p1-shellcheck-cd"), false);
  assert.equal(ok("p1-jscpd-duplicate"), true);
  assert.equal(ok("p1-black-format"), true);
  assert.equal(ok("p1-flake8-unused-import"), false);
});

test("the documentation blocks list the levels and the labs of a page", () => {
  assert.match(showcase(universe), /\| \*\*3\. Advanced usages\*\* +\| +9 \|/);
  assert.match(learnByDoing(universe, "install-native"), /Lab 1\.3/);
  assert.equal(learnByDoing(universe, "no-such-page"), null);
});

test("the site formats every lab of every locale into its blocks", () => {
  for (const locale of universe.course.locales) {
    assert.ok(LAB_WORDS[locale], `LAB_WORDS has no ${locale}`);
    for (const lab of allLabs(universe)) {
      const file = path.join(ROOT, "labs", locale, lab.file);
      if (!fs.existsSync(file)) continue;
      const { body } = splitFrontMatter(fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n"));
      const html = formatLab(body, locale, { file });
      for (const block of ["lab-situation", "lab-before", "lab-step", "blk-do", "blk-see", "lab-troubleshoot", "lab-check", "lab-deeper", "step-goal"]) {
        assert.ok(html.includes(block), `${locale} ${lab.file}: no ${block}`);
      }
      assert.ok(html.includes(".ml-code-prompt"), `${locale} ${lab.file}: no prompt card`);
      assert.equal((html.match(/<div/g) || []).length, (html.match(/<\/div>/g) || []).length, `${locale} ${lab.file}: unbalanced blocks`);
    }
  }
});

test("a lab missing a section of the template fails the site build", () => {
  const lab = ["# Lab", "", "## Steps", "", "### 1. One", "", "#### Do", "", "1. Go", ""].join("\n");
  assert.throws(() => formatLab(lab, "en", { file: "x.md" }), /The situation/);
  assert.throws(() => formatLab(lab, "de"), /LAB_WORDS/);
});

test("prompts become cards whose prose wraps, commands keep their lines", () => {
  const source = [
    "1. Send:",
    "",
    '    ```text title="Ask your agent"',
    "    Fix the problems,",
    "    then commit. Check with:",
    "    npx -y github:x check --lab 1.1",
    "    ```",
    "",
  ];
  const page = formatPage(source.join("\n"), "en").split("\n");
  assert.equal(page[2], '    ``` { .text .ml-code .ml-code-prompt title="Ask your agent" }');
  assert.equal(page[3], "    Fix the problems, then commit. Check with:");
  assert.equal(page[4], "    npx -y github:x check --lab 1.1");
  const plain = ["```text", "a", "b", "```"].join("\n");
  assert.equal(reflowPrompts(plain), plain);
  assert.ok(formatPage(['```bash title="Run in a terminal"', "node -v", "```"].join("\n"), "en").includes(".ml-code-terminal"));
});

test("a bold (N) is painted as the pill N of the screenshots", () => {
  assert.equal(paintPills("Click **(2)**"), 'Click <span class="pill-ref pill-ref-2">2</span>');
  assert.equal(paintPills("Click **Save (3)**"), 'Click **Save** <span class="pill-ref pill-ref-3">3</span>');
  assert.equal(paintPills("Step (2) of **Lab 1.2**"), "Step (2) of **Lab 1.2**");
  assert.equal(PILL_PALETTE.length, 10);
  assert.ok(pillCss().includes(".pill-ref-1 { background-color: #e5322d; }"));
});

test("every lab cites exactly the pills of its screenshots, in every locale", () => {
  const { problems, checked } = checkPills();
  assert.deepEqual(problems, []);
  assert.ok(checked > 0);
});

test("a pill is placed in percent of the captured area", () => {
  const area = { x: 100, y: 50, width: 1000, height: 500 };
  assert.deepEqual(pillFromBox(3, { x: 200, y: 100, width: 100, height: 50 }, area), { n: 3, x: 10, y: 10, w: 10, h: 10 });
  assert.equal(annotatedName("web/fork.png#owner"), "web/fork--owner.png");
  assert.equal(annotatedName("web/fork.png"), "web/fork.png");
});

test("an agent session excerpt never shows a local path, an e-mail or an attribution", () => {
  for (const [name, session] of Object.entries(readSessions())) assert.deepEqual(leaks(name, session), []);
  assert.equal(leaks("x", { blocks: [{ type: "output", text: "C:\\Users\\someone\\repo" }] }).length, 1);
  assert.equal(leaks("x", { blocks: [{ type: "answer", text: "write to jane.doe@company.io" }] }).length, 1);
  assert.match(markdown("| a | b |\n|---|---|\n| `x` | **y** |"), /<table/);
});

// The learner's Patchwork, as the rules read it: each seed of the labs fixed, except the ones listed
function seededFiles(labs, left = () => false) {
  const files = {};
  for (const seed of universe.seededIssues.filter((item) => labs.includes(item.lab))) {
    files[seed.file] = files[seed.file] || "# fixed\n";
    if (seed.keep) {
      files[seed.file] += `${seed.keep}\n`;
    }
    if (seed.marker && left(seed)) {
      files[seed.file] += `${seed.marker}\n`;
    }
  }
  return files;
}

function patchworkEvidence({ configText = "", files = {}, pulls = [], commits = {}, workflow = "", status = "success" }) {
  return {
    universe,
    login: "ada",
    file: async (repo, filePath) => files[filePath] ?? null,
    config: async () => (configText ? { config: parseConfig(configText), text: configText, extendsUrls: [], broken: [] } : null),
    megalinterWorkflow: async () => (workflow ? { path: ".github/workflows/mega-linter.yml", text: workflow } : null),
    pulls: async () => pulls,
    pullCommits: async (repo, number) => commits[number] || [],
    greenMergedPulls: async () => pulls.filter((pull) => pull.merged_at),
    megalinterStatus: async () => status,
    teammatePull: async (lab) => pullOfBranch(pulls, universe.teammates[lab].branch),
  };
}

const DEBT =
  "# Accepted debt of Lab 1.4, paid back in Level 2\nPYTHON_RUFF_DISABLE_ERRORS_IF_LESS_THAN: 3\nPYTHON_FLAKE8_DISABLE_ERRORS_IF_LESS_THAN: 2\nTYPESCRIPT_ES_DISABLE_ERRORS_IF_LESS_THAN: 3\n";
const LYCHEE = "# lychee depends on websites we do not control: it reports, it does not block\nDISABLE_ERRORS_LINTERS:\n  - SPELL_LYCHEE\n";
const setupMerged = { number: 2, state: "closed", merged_at: "2026-12-01T10:00:00Z", head: { sha: "s", ref: "megalinter" } };

test("Lab 1.4 keeps the findings of formatters, non-blocking unless FORMATTERS_DISABLE_ERRORS is false", async () => {
  const markdown = (seed) => seed.linter === "MARKDOWN_MARKDOWNLINT";
  const ok = await rules["1.4"](patchworkEvidence({ configText: LYCHEE, files: seededFiles(["1.4"], markdown), pulls: [setupMerged] }));
  assert.equal(ok.ok, true, JSON.stringify(ok.details));
  const blocking = await rules["1.4"](
    patchworkEvidence({ configText: `FORMATTERS_DISABLE_ERRORS: false
${LYCHEE}`, files: seededFiles(["1.4"], markdown), pulls: [setupMerged] }),
  );
  assert.equal(blocking.ok, false);
  assert.match(blocking.details.join("\n"), /README\.md/);
});

test("Lab 1.4 accepts thresholds and lychee as debt, their fix seeds left in the code", async () => {
  const inDebt = (seed) => ["PYTHON_RUFF", "PYTHON_FLAKE8", "TYPESCRIPT_ES", "SPELL_LYCHEE"].includes(seed.linter);
  const ok = await rules["1.4"](patchworkEvidence({ configText: DEBT + LYCHEE, files: seededFiles(["1.4"], inDebt), pulls: [setupMerged] }));
  assert.equal(ok.ok, true, JSON.stringify(ok.details));
  const noDebt = await rules["1.4"](patchworkEvidence({ configText: "APPLY_FIXES: all\n", files: seededFiles(["1.4"], inDebt), pulls: [setupMerged] }));
  assert.equal(noDebt.ok, false);
  assert.match(noDebt.details.join("\n"), /api\/patchwork\/app\.py/);
  // DISABLE_ERRORS of a descriptor covers its linters
  const descriptor = await rules["1.4"](
    patchworkEvidence({
      configText: `# TypeScript debt of Lab 1.4, paid back in Level 2\nTYPESCRIPT_DISABLE_ERRORS: true\n${LYCHEE}`,
      files: seededFiles(["1.4"], (seed) => ["TYPESCRIPT_ES", "SPELL_LYCHEE"].includes(seed.linter)),
      pulls: [setupMerged],
    }),
  );
  assert.equal(descriptor.ok, true, JSON.stringify(descriptor.details));
});

test("Lab 1.4 accepts a fix the linter accepts while the seeded line stays (set -e for SC2164)", async () => {
  const cd = universe.seededIssues.find((seed) => seed.rule === "SC2164");
  const files = seededFiles(["1.4"], (seed) => seed === cd);
  const left = await rules["1.4"](patchworkEvidence({ configText: LYCHEE, files, pulls: [setupMerged] }));
  assert.equal(left.ok, false);
  assert.match(left.details.join("\n"), /SC2164/);
  files[cd.file] = `#!/usr/bin/env bash\nset -euo pipefail\n${files[cd.file]}`;
  const errexit = await rules["1.4"](patchworkEvidence({ configText: LYCHEE, files, pulls: [setupMerged] }));
  assert.equal(errexit.ok, true, JSON.stringify(errexit.details));
});

test("Lab 1.4 never accepts a security linter as debt", async () => {
  for (const security of [
    "# bandit debt of Lab 1.4, paid back later\nPYTHON_BANDIT_DISABLE_ERRORS_IF_LESS_THAN: 2\n",
    "# scanners report only, for now\nDISABLE_ERRORS_LINTERS:\n  - REPOSITORY_TRIVY\n",
    "REPOSITORY_BETTERLEAKS_DISABLE_ERRORS: true # the key is a fake one\n",
    "# all scanners report only, for now\nREPOSITORY_DISABLE_ERRORS: true\n",
    "# Python reports only, for now\nPYTHON_DISABLE_ERRORS: true\n",
    "# nothing blocks, for now\nDISABLE_ERRORS: true\n",
  ]) {
    const result = await rules["1.4"](patchworkEvidence({ configText: security, files: seededFiles(["1.4"]), pulls: [setupMerged] }));
    assert.equal(result.ok, false, security);
    assert.match(result.details.join("\n"), /security findings/);
  }
  // The bandit fix seed is checked even when bandit is wrongly in debt
  const left = await rules["1.4"](
    patchworkEvidence({
      configText: "# bandit debt\nPYTHON_BANDIT_DISABLE_ERRORS_IF_LESS_THAN: 2\n",
      files: seededFiles(["1.4"], (seed) => seed.linter === "PYTHON_BANDIT"),
      pulls: [setupMerged],
    }),
  );
  assert.match(left.details.join("\n"), /db\.py still holds/);
});

test("Lab 1.6 still passes with the debt of Lab 1.4 in the configuration", async () => {
  const ev = {
    requiredChecks: async () => ["MegaLinter"],
    greenMergedPulls: async () => [{ ...setupMerged, number: 3 }, setupMerged],
    pullFiles: async () => ["api/patchwork/app.py"],
    config: async () => ({ config: parseConfig(DEBT + LYCHEE), text: DEBT + LYCHEE }),
  };
  assert.equal((await rules["1.6"](ev)).ok, true);
});

test("Lab 1.6 wants the feature merged, not only the setup and the skills", async () => {
  const files = { 2: ["api/patchwork/db.py", ".mega-linter.yml"], 3: ["AGENTS.md", ".agents/skills/megalinter-check/SKILL.md"], 4: ["api/patchwork/app.py"] };
  const pull = (number) => ({ ...setupMerged, number, merged_at: `2026-12-0${number}T10:00:00Z` });
  const check = (...numbers) =>
    rules["1.6"]({
      requiredChecks: async () => ["MegaLinter", "Tests"],
      greenMergedPulls: async () => numbers.map(pull),
      pullFiles: async (repo, number) => files[number],
    });
  assert.equal((await check(3, 2)).ok, false);
  assert.equal((await check(2)).ok, false);
  assert.equal((await check(4, 3, 2)).ok, true);
});

test("the debt of a configuration: thresholds above 1, DISABLE_ERRORS_LINTERS, <KEY>_DISABLE_ERRORS", () => {
  // A threshold of 1 accepts no error, and a descriptor has no threshold in MegaLinter
  const config = parseConfig(
    `${DEBT}PYTHON_BLACK_DISABLE_ERRORS_IF_LESS_THAN: 1\nPYTHON_DISABLE_ERRORS_IF_LESS_THAN: 9\nBASH_SHFMT_DISABLE_ERRORS: true\n${LYCHEE}`,
  );
  assert.deepEqual(
    debtEntries(config)
      .map((entry) => entry.key)
      .sort(),
    ["BASH_SHFMT", "PYTHON_FLAKE8", "PYTHON_RUFF", "SPELL_LYCHEE", "TYPESCRIPT_ES"],
  );
});

const notifier = { number: 9, state: "closed", merged_at: "2026-12-06T10:00:00Z", head: { sha: "go", ref: universe.teammates["2.13"].branch } };
const level2Done = (configText, left) =>
  patchworkEvidence({ configText, files: { ...seededFiles(["1.4"], left), ...seededFiles(["2.13"]) }, pulls: [notifier, setupMerged] });

test("Lab 2.13 needs the debt of Lab 1.4 paid back, lychee alone may stay", async () => {
  const clean = await rules["2.13"](level2Done(`APPLY_FIXES: all\n${LYCHEE}`, (seed) => seed.linter === "SPELL_LYCHEE"));
  assert.equal(clean.ok, true, JSON.stringify(clean.details));
  assert.equal((await rules["2.13"](level2Done("APPLY_FIXES: all\n"))).ok, true);

  const thresholds = await rules["2.13"](level2Done(DEBT + LYCHEE));
  assert.equal(thresholds.ok, false);
  assert.match(thresholds.details.join("\n"), /PYTHON_RUFF_DISABLE_ERRORS_IF_LESS_THAN: 3 is debt left/);
  assert.match(thresholds.details.join("\n"), /TYPESCRIPT_ES_DISABLE_ERRORS_IF_LESS_THAN: 3/);

  const go = await rules["2.13"](level2Done("# Go debt\nGO_REVIVE_DISABLE_ERRORS_IF_LESS_THAN: 4\n"));
  assert.match(go.details.join("\n"), /GO_REVIVE_DISABLE_ERRORS_IF_LESS_THAN/);

  const otherLinter = await rules["2.13"](level2Done("# reports only\nDISABLE_ERRORS_LINTERS:\n  - DOCKERFILE_HADOLINT\n"));
  assert.match(otherLinter.details.join("\n"), /DISABLE_ERRORS_LINTERS: DOCKERFILE_HADOLINT is debt left/);

  // No threshold left, but a Level 1 finding still in the code
  const unfixed = await rules["2.13"](level2Done("APPLY_FIXES: all\n", (seed) => seed.id === "p1-hadolint-latest"));
  assert.equal(unfixed.ok, false);
  assert.match(unfixed.details.join("\n"), /api\/Dockerfile still holds/);
});

test("Lab 2.7 finds the fix commit, re-pushed with the 🤖 prefix under the learner's name", async () => {
  const pull = { number: 4, state: "open", head: { sha: "f", ref: "format" } };
  const commit = (message, login) => ({ commit: { message, author: { date: "2026-12-06T10:00:00Z" } }, author: { login } });
  const run = (message, login = "ada") =>
    rules["2.7"](
      patchworkEvidence({ configText: "APPLY_FIXES: all\n", pulls: [pull], commits: { 4: [commit("Add a helper", "ada"), commit(message, login)] } }),
    );
  assert.equal((await run("🤖 [MegaLinter] Apply linters fixes")).ok, true);
  assert.equal((await run("[MegaLinter] Apply linters fixes")).ok, true);
  assert.equal((await run("Fix formatting")).ok, false);
  assert.equal((await run("Fix formatting", "megalinter-bot")).ok, true);
  assert.match("🤖 [MegaLinter] Apply linters automatic fixes", AUTO_FIX_COMMIT);
  assert.doesNotMatch("Revert [MegaLinter] Apply linters fixes", AUTO_FIX_COMMIT);
});

const SKILL_LOCAL_HOOKS = `repos:
  - repo: local
    hooks:
      - id: megalinter-native-incremental
        name: MegaLinter native (files of the commit)
        entry: npx --yes mega-linter-runner@beta --native --fix --env CLEAR_REPORT_FOLDER=true --env LOG_LEVEL=warning --filesonly
        language: system
        require_serial: true
        stages:
          - pre-commit
      - id: megalinter-native-full
        name: MegaLinter native
        entry: npx --yes mega-linter-runner@beta --native --fix --env CLEAR_REPORT_FOLDER=true --env LOG_LEVEL=warning
        language: system
        require_serial: true
        stages:
          - pre-push
`;
const RELEASE_HOOKS = `repos:
  - repo: https://github.com/oxsecurity/megalinter
    rev: v11.0.0
    hooks:
      - id: megalinter-native-incremental
        stages:
          - pre-commit
`;

test("Lab 2.8 accepts the local hooks of the setup skill and the hooks of a release", async () => {
  const check = (text) => rules["2.8"](patchworkEvidence({ files: { ".pre-commit-config.yaml": text } }));
  const local = await check(SKILL_LOCAL_HOOKS);
  assert.equal(local.ok, true, JSON.stringify(local.details));
  assert.match(local.message, /megalinter-native-incremental, megalinter-native-full/);
  assert.equal((await check(RELEASE_HOOKS)).ok, true);
  // The other hooks of the file do not matter
  assert.equal(
    (
      await check(
        `${SKILL_LOCAL_HOOKS}  - repo: https://github.com/pre-commit/pre-commit-hooks\n    rev: v5.0.0\n    hooks:\n      - id: trailing-whitespace\n`,
      )
    ).ok,
    true,
  );

  assert.equal((await check(RELEASE_HOOKS.replace("v11.0.0", "main"))).ok, false);
  assert.equal((await check(RELEASE_HOOKS.replace("    rev: v11.0.0\n", ""))).ok, false);
  assert.equal((await check(SKILL_LOCAL_HOOKS.replaceAll(" --native ", " "))).ok, false);
  assert.equal((await check(SKILL_LOCAL_HOOKS.replaceAll("megalinter-native-", "lint-"))).ok, false);
  assert.equal((await check(RELEASE_HOOKS.replace("oxsecurity/megalinter", "someone/megalinter-fork"))).ok, false);
  assert.equal((await rules["2.8"](patchworkEvidence({}))).ok, false);
  // The hooks of MegaLinter itself leave nothing in the repository: the README tells how to install them
  const guide = "# Patchwork\n\nRun `npx mega-linter-runner@beta --install-hooks pre-commit pre-push` once.\n";
  assert.equal((await rules["2.8"](patchworkEvidence({ files: { "README.md": guide } }))).ok, true);
});

test("a teammate's pull request closed without merging is gone, an open or merged one counts", () => {
  const branch = "hackathon/the-rest-of-patchwork";
  const closed = { number: 5, state: "closed", merged_at: null, head: { ref: branch } };
  const reopened = { number: 8, state: "open", merged_at: null, head: { ref: branch } };
  const merged = { number: 6, state: "closed", merged_at: "2026-12-06T10:00:00Z", head: { ref: branch } };
  assert.equal(pullOfBranch([closed], branch), null);
  assert.equal(pullOfBranch([reopened, closed], branch).number, 8);
  assert.equal(pullOfBranch([closed, merged], branch).number, 6);
  assert.equal(pullOfBranch([{ ...reopened, head: { ref: "other" } }], branch), null);
});

test("a teammate's requirements keep the pins the learner changed", () => {
  const base = "requests==2.32.4\n";
  const learner = "requests==2.32.5\ncertifi==2025.8.3\nidna==3.10\n";
  const teammate = "requests==2.32.4\nPyYAML==5.3\nJinja2==2.10\n";
  assert.equal(mergeRequirements(base, learner, teammate), "requests==2.32.5\ncertifi==2025.8.3\nidna==3.10\nPyYAML==5.3\nJinja2==2.10\n");
  // A pin the learner left as it was takes the teammate's version; one the learner already has stays
  assert.equal(
    mergeRequirements("requests==2.31.0\nflask==3.0\n", "flask==3.0\nrequests==2.31.0\npyyaml==6.0.2\n", "requests==2.32.4\nflask==3.0\nPyYAML==5.3\n"),
    "flask==3.0\nrequests==2.32.4\npyyaml==6.0.2\n",
  );
  // A package the learner removed, unused in Level 1, comes back: the teammate's code imports it
  assert.equal(mergeRequirements(base, "# No dependency\n", teammate), "# No dependency\nrequests==2.32.4\nPyYAML==5.3\nJinja2==2.10\n");
  assert.equal(mergeRequirements(base, "", teammate), teammate);
});

test("a teammate's layer is applied as a patch on the learner's main", async () => {
  const level1 = universe.startStates.find((state) => state.id === "patchwork-1");
  assert.ok(level1.layers.includes("patchwork/level-1"));
  const learnerMain = {
    "api/requirements.txt": "requests==2.32.5\ncertifi==2025.8.3\nidna==3.10\n",
    "web/package.json": fs
      .readFileSync(path.join(ROOT, "scripts/start-states/patchwork/level-1/files/web/package.json"), "utf8")
      .replace(/\r\n/g, "\n")
      .replace('"typescript": "5.9.3"', '"typescript": "6.0.2"'),
  };
  const files = await teammateFiles(universe, "patchwork/level-2", async (filePath) => learnerMain[filePath] ?? null);
  assert.equal(files["api/requirements.txt"], "requests==2.32.5\ncertifi==2025.8.3\nidna==3.10\nPyYAML==5.3\nJinja2==2.10\n");
  const web = JSON.parse(files["web/package.json"]);
  assert.equal(web.devDependencies.typescript, "6.0.2");
  assert.deepEqual(web.dependencies, { axios: "0.21.1", lodash: "4.17.15" });
  assert.equal(web.version, "0.2.0");
  // The files the layer adds are written as they are, the seeds with them
  for (const seed of universe.seededIssues.filter((item) => item.lab === "2.5" || item.lab === "2.4")) {
    if (seed.marker) {
      assert.ok((files[seed.file] || "").replace(/\r\n/g, "\n").includes(seed.marker), `${seed.id} in ${seed.file}`);
    }
  }
  // Nothing outside the layer is touched
  assert.ok(Object.keys(files).every((file) => fs.existsSync(path.join(ROOT, "scripts/start-states/patchwork/level-2/files", file))));
});

test("a file the learner did not touch takes the teammate's version, one the teammate did not change keeps the learner's", () => {
  assert.equal(mergeLayerFile("a.txt", "one\n", "one\n", "two\n"), "two\n");
  assert.equal(mergeLayerFile("a.txt", "one\n", "mine\n", "one\n"), null);
  assert.equal(mergeLayerFile("a.txt", null, null, "new\n"), "new\n");
  assert.equal(mergeLayerFile("a.txt", "a\nb\nc\nd\ne\n", "A\nb\nc\nd\ne\n", "a\nb\nc\nd\nE\n"), "A\nb\nc\nd\nE\n");
});

test("the Patchwork start state is a repository that already delivers through pull requests", () => {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), "start-state-"));
  try {
    writeState(universe, "patchwork-1", out);
    const git = (args) => execFileSync("git", args, { cwd: out, encoding: "utf8" });
    const files = git(["ls-files", "--stage"]).trim().split("\n");
    const names = files.map((line) => line.split("\t")[1]);
    for (const file of [".gitignore", ".gitattributes", ".github/workflows/tests.yml", "AGENTS.md", "CLAUDE.md", "GEMINI.md"]) {
      assert.ok(names.includes(file), file);
    }
    assert.ok(!names.some((name) => name.endsWith("_gitignore")));
    for (const line of files.filter((item) => item.endsWith(".sh"))) assert.match(line, /^100755 /);
    assert.doesNotMatch(git(["show", "HEAD:AGENTS.md"]), /\r|megalinter/i);
    for (const pointer of ["CLAUDE.md", "GEMINI.md"]) assert.match(git(["show", `HEAD:${pointer}`]), /^@AGENTS\.md$/m);
    assert.ok(names.some((name) => name === "api/tests/test_scoring.py"));
  } finally {
    fs.rmSync(out, { recursive: true, force: true });
  }
});

test("the seeds check refuses a finding in the files of the delivery process", () => {
  const finding = (file) => ({ linters: [{ name: "YAML_YAMLLINT", findings: [{ file, rule: "truthy", line: 4 }] }] });
  assert.equal(assertQuiet(universe, "patchwork-1", finding(".github/workflows/tests.yml")).length, 1);
  assert.equal(assertQuiet(universe, "patchwork-1", finding("./AGENTS.md")).length, 1);
  assert.equal(assertQuiet(universe, "patchwork-1", finding("config/settings.yml")).length, 0);
});

test("Lab 1.2 needs a fork holding Patchwork and its delivery process", async () => {
  const FORK = `ada/${universe.repos.find((repo) => repo.id === "patchwork").name}`;
  const fork = { fork: true, default_branch: "main", parent: { full_name: universe.course.repo }, created_at: "2026-12-27T10:00:00Z" };
  const ev = (tree, repo = fork) => ({
    login: "ada",
    universe,
    repo: async () => repo,
    tree: async () => tree,
    gh: { branch: async (owner, name) => `${owner}/${name}` === FORK && { name: "course" } },
  });
  const tree = ["api/patchwork/app.py", "AGENTS.md", "CLAUDE.md", "GEMINI.md", ".github/workflows/tests.yml"];
  assert.equal((await rules["1.2"](ev(tree))).ok, true);
  const partial = await rules["1.2"](ev(tree.slice(0, 2)));
  assert.equal(partial.ok, false);
  assert.match(partial.message, /CLAUDE\.md, GEMINI\.md/);
  assert.equal((await rules["1.2"](ev(tree, { ...fork, fork: false }))).ok, false);
});

test("Lab 3.6 wants the flavor itself in the workflow, not another one whose name starts the same", async (t) => {
  t.mock.method(globalThis, "fetch", async () => ({ ok: true, json: async () => ({ token: "t", tags: ["beta"] }) }));
  const check = (uses) =>
    rules["3.6"]({
      login: "Ada",
      repoName: () => "megalinter-custom-flavor-patchwork",
      repo: async () => ({ default_branch: "main" }),
      file: async () => "label: patchwork",
      megalinterWorkflow: async () => ({ text: `uses: ${uses}\n` }),
    });
  assert.equal((await check("docker://ghcr.io/ada/megalinter-custom-flavor-patchwork/megalinter-custom-flavor:beta")).ok, true);
  assert.equal((await check("ada/megalinter-custom-flavor-patchwork@main")).ok, true);
  assert.equal((await check("docker://ghcr.io/ada/megalinter-custom-flavor-patchwork-2/megalinter-custom-flavor:beta")).ok, false);
});

test("one successful MegaLinter run on a commit is enough: the other run can be running, or have failed on the network", async () => {
  const statusOf = (...runs) =>
    evidenceFor({
      checkRuns: async () => runs.map(([status, conclusion]) => ({ name: "MegaLinter", status, conclusion })),
    }).megalinterStatus("patchwork", "abc");
  assert.equal(await statusOf(), "none");
  assert.equal(await statusOf(["completed", "success"], ["in_progress", null]), "success");
  assert.equal(await statusOf(["completed", "success"], ["completed", "failure"]), "success");
  assert.equal(await statusOf(["completed", "failure"], ["in_progress", null]), "running");
  assert.equal(await statusOf(["completed", "failure"], ["completed", "cancelled"]), "failure");
});

test("each level has a self-contained round badge that shows its number and name", () => {
  for (const level of readUniverse().levels) {
    const svg = badgeSvg(level.level, level.badge, "OX Security");
    assert.match(svg, /viewBox="0 0 400 400"/);
    assert.match(svg, new RegExp(`>${level.level}</text>`));
    assert.ok(svg.includes(`>${level.badge.replace(/^MegaLinter /, "")}</text>`));
    assert.ok(svg.includes(">Badge, not a certification</text>"));
    assert.doesNotMatch(svg, /(href="|url\()(?!data:|#)/);
  }
});
