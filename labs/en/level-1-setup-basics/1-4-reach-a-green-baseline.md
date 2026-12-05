---
id: lab-1-4
title: "Lab 1.4 - Read the report and reach a green baseline"
description: "Read the first MegaLinter report with your agent, fix what is real, justify what is not, and merge a green pull request."
level: 1
lab: 4
lang: en
depends_on:
  variables: [DISABLE_LINTERS, DISABLE, PYTHON_BANDIT_ARGUMENTS]
  runner_options: [--native]
  skills: [megalinter-check, megalinter-fix]
  linters: [PYTHON_RUFF, PYTHON_FLAKE8, PYTHON_BLACK, PYTHON_BANDIT, PYTHON_MYPY, TYPESCRIPT_ES, COPYPASTE_JSCPD, BASH_SHELLCHECK, BASH_SHFMT, DOCKERFILE_HADOLINT, REPOSITORY_CHECKOV, MARKDOWN_MARKDOWNLINT, SPELL_CSPELL, SPELL_LYCHEE, JSON_JSONLINT, YAML_YAMLLINT, SQL_SQLFLUFF]
  reporters: [GitHubComment, Console]
  ci: [gitHubActions]
  docs: [config-linters, config-variables]
  hooks: []
screenshots:
  - annotated/agent/1-4-report
  - annotated/agent/1-4-fix
  - annotated/agent/1-4-justify
  - annotated/agent/1-4-green
  - annotated/web/pr-mergebox-green
  - annotated/web/pr-setup-merged
  - annotated/web/pr-setup-success
---

# Lab 1.4 - Read the report and reach a green baseline

The first MegaLinter run on a hackathon project is red, and that is the point. This lab turns it green
the right way: real problems fixed, false positives justified, nothing hidden.

## The situation

Your pull request from Lab 1.3 shows a long list of linters in error. Maya's rule is simple: "Green
because the code is right, not because we switched the checks off." A green check that hides problems
is worse than a red one, because nobody looks at it again.

## Before you start

- Lab 1.3 is done: the `setup-megalinter` pull request exists and its MegaLinter check is red

## Steps

### 1. Read the report

Goal: know what MegaLinter found before anything is changed.

#### Do

1. Send **(1)**:

    ```text title="Ask your agent"
    Use the megalinter-check skill on my setup-megalinter pull request. Group the errors
    by linter, and for each linter tell me whether the findings look like real problems
    or like false positives for this project.
    ```

#### Why

`megalinter-check` reads the CI results instead of guessing, and a sub-agent keeps the long logs out of
your conversation when your agent supports it. Asking for "real or false positive" first makes the
agent reason about the findings before touching anything.

#### You should now see

A grouped summary, read from CI by a watcher sub-agent **(2)**: Python (ruff, bandit, mypy...), TypeScript
(eslint), shell, Dockerfile, Markdown, spelling, JSON, YAML, SQL. Most findings are real **(3)**. A few are
not, such as `assert` in tests **(4)**.

![Claude Code watches the CI job, then sorts the findings: a table of real problems, then a table of false positives](../../_assets/annotated/agent/1-4-report.png)

### 2. Fix what is real

Goal: the real problems fixed in the code.

#### Do

1. Send **(1)**:

    ```text title="Ask your agent"
    Use the megalinter-fix skill to fix the real problems on the setup-megalinter branch:
    the unused imports, the SQL query built with string formatting, the type error in the
    scoring, the shell quoting, the Dockerfile, the broken JSON and YAML, the SQL keyword
    case, the spelling mistakes, the dead link and the duplicated TypeScript code. Run the
    native check after the fixes. Do not disable any linter and do not add inline
    suppressions in this step.
    ```

2. Read the diff the agent shows you. Ask for an explanation of any change you do not understand.

#### Why

These are bugs, not style: the query in `db.py` is an SQL injection, `scoring.py` adds a string to a
number, the deploy script breaks on a path with a space. Running the native check after the fixes gives
you an answer in seconds, before CI.

<details markdown="1"><summary>Under the hood: what the agent ran</summary>

```text title="What the agent ran"
npx mega-linter-runner@beta --native
```

Only the linters of `NATIVE_LINTERS` run, on your machine, without Docker.

</details>

#### You should now see

A diff touching `api/`, `web/src/`, `scripts/`, `config/`, `db/`, `README.md` and `api/Dockerfile` **(2)**,
a native run with far fewer errors **(3)**, and a summary of each fix **(4)**.

![Claude Code edits the files, runs the native check, then lists what it fixed](../../_assets/annotated/agent/1-4-fix.png)

### 3. Justify what is not real

Goal: false positives handled in the configuration, each with a reason.

#### Do

1. Send **(1)**:

    ```text title="Ask your agent"
    For the findings that are false positives for this project, configure the linter
    instead of changing the code: bandit should accept assert in the tests folder, and
    decide with me about the hadolint findings you consider noise. Every
    setting or inline suppression you add must have a comment saying why.
    ```

2. Decide with your agent. Two cases to think about:
    - `assert` in tests (bandit B101) is how pytest works: configure bandit for the tests, keep the asserts
    - pinning every apt package version (hadolint DL3008) is often more cost than value for a demo image:
      you may justify it, or pin the versions

#### Why

A false positive handled in the configuration, with its reason, is a correct setup: the next person
reads why. A bare `# nosec` or a linter removed from the list is a hole nobody will find. The badge
audit checks that every disable has a reason.

#### You should now see

`.mega-linter.yml` (or a linter configuration file, such as `.bandit.yml` **(2)**) holds the settings, each
with a comment. The tests still contain their `assert`s. A finding that turns out to be real is fixed
instead **(3)**.

![Claude Code configures bandit for the tests folder with a comment, and finds the hadolint findings were real and already fixed](../../_assets/annotated/agent/1-4-justify.png)

### 4. Merge a green pull request

Goal: MegaLinter green in CI, and the setup on `main`.

#### Do

1. Send **(1)**:

    ```text title="Ask your agent"
    Commit and push to the setup-megalinter branch, then use the megalinter-check skill
    to watch the CI. If MegaLinter is still red, fix the remaining errors the same way,
    real problems first. Tell me when it is green.
    ```

    The agent pushes, watches CI, fixes what is still red **(2)**, and tells you when it is green **(3)**:

    ![Claude Code pushes, finds 10 linters still red, fixes them, and reports MegaLinter green](../../_assets/annotated/agent/1-4-green.png)

2. When the check is green **(4)**, open the pull request on GitHub and click **Merge pull request** **(5)**.

    ![The merge box of a pull request: All checks have passed, and the green Merge pull request button](../../_assets/annotated/web/pr-mergebox-green.png)

#### Why

CI runs every linter, not only the native ones: spell checking, link checking and the scanners only run
there. A green native run is not a green CI, which is why the agent watches the pull request.

#### You should now see

The pull request merged **(6)**, with a green **MegaLinter** check, and the MegaLinter comment saying no error
was found **(7)**.

![The Set up MegaLinter pull request, marked Merged](../../_assets/annotated/web/pr-setup-merged.png)

![The MegaLinter comment on the pull request: MegaLinter analysis Success, every linter at 0 errors](../../_assets/annotated/web/pr-setup-success.png)

## If it goes wrong

- **The agent disables a linter to get green**: refuse. Ask it which finding it could not fix, and
  decide together whether it is real
- **SPELL_LYCHEE fails on a link that works in your browser**: some sites block robots. Ask your agent
  to exclude that one URL in a `lychee.toml`, with a comment
- **zizmor fails with `401 Unauthorized`**: it needs the workflow token for its online audits. Ask your
  agent to add `GITHUB_TOKEN` to `ACTION_ZIZMOR_UNSECURED_ENV_VARIABLES` in `.mega-linter.yml`, with a
  comment
- **zizmor reports `unpinned-uses` in the MegaLinter workflow**: pin the other actions to a commit SHA,
  but keep `oxsecurity/megalinter@beta`: the course follows the beta, and a SHA would freeze it. Allow
  that one tag in a `zizmor.yml` (`unpinned-uses` policy `"oxsecurity/*": ref-pin`), with a comment
- **CI fails on a linter that passed natively**: normal, CI runs more linters. Read the comment on the
  pull request

## Check your work

```text title="Ask your agent"
Check my work on Labs 1.3 and 1.4 with the course CLI:
npx -y github:oxsecurity/megalinter-training check --lab 1.3
npx -y github:oxsecurity/megalinter-training check --lab 1.4
```

## Go deeper

- [Configure linters](https://megalinter.io/latest/config-linters/): arguments, configuration files, rules paths
- [All configuration variables](https://megalinter.io/latest/config-variables/)
