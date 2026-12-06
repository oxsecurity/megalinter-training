import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { parseClaim } from "../badges/parse-claim.mjs";
import { updateRecord } from "../badges/award.mjs";
import { buildManifest } from "../build/universe.mjs";
import { assertSeeds } from "../build/seeds.mjs";
import { LAB_WORDS, formatLab, formatPage, paintPills, reflowPrompts } from "../build/lab-blocks.mjs";
import { learnByDoing, showcase } from "../build/doc-links.mjs";
import { annotatedName, pillFromBox } from "../build/annotate.mjs";
import { leaks, markdown, readSessions } from "../build/render-transcript.mjs";
import { linkedinUrl } from "../build/site.mjs";
import { compare } from "../i18n/check-structure.mjs";
import { asList, isExcluded, isV11OrLater, megalinterActionRef, unjustifiedDisables, unjustifiedSuppressions } from "../lib/megalinter-config.mjs";
import { PILL_PALETTE, pillCss } from "../lib/pills.mjs";
import { ROOT, allLabs, parseArgs, readUniverse, splitFrontMatter } from "../lib/util.mjs";
import { breakConfig } from "../training/teammate.mjs";
import { claimUrl } from "../training/claim.mjs";
import { checkLab } from "../verify/check-lab-template.mjs";
import { checkPills } from "../verify/check-pills.mjs";
import { Evidence } from "../verify/evidence.mjs";
import { labsOfLevel, rules } from "../verify/rules.mjs";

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
  assert.equal(unjustifiedSuppressions("a.md", "<!-- markdownlint-disable-next-line MD013 the table row stays long -->\n").length, 0);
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
  assert.match(broken, /^EXTENDS: https:\/\/raw\.githubusercontent\.com\/ada\/megalinter-training-config\/main\/mega-linter-fast\.yml$/m);
  assert.doesNotMatch(broken, /example\.com/);
  assert.match(broken, /PYTHON_RUFF_CONFIG_FILE: \.ruff-ci\.toml/);
  const flat = breakConfig("EXTENDS:\n- https://example.com/a.yml\nPYTHON_RUFF_CONFIG_FILE: ruff.toml\n", "ada");
  assert.doesNotMatch(flat, /example\.com|: ruff\.toml/);
  assert.match(flat, /PYTHON_RUFF_CONFIG_FILE: \.ruff-ci\.toml/);
});

test("Lab 3.12 passes on a merged MegaLinter upgrade of the workflow", async () => {
  const ev = {
    tree: async () => [".github/dependabot.yml"],
    file: async () => "updates:\n  - package-ecosystem: github-actions\n",
    mergedPulls: async () => [{ number: 7, title: "Upgrade MegaLinter to v11", merged_at: "2026-12-01T10:00:00Z" }],
    pullFiles: async () => [".github/workflows/mega-linter.yml"],
  };
  assert.equal((await rules["3.12"](ev)).ok, true);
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
  assert.match(showcase(universe), /\| \*\*3\. Platform setup\*\* \| +13 \|/);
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
