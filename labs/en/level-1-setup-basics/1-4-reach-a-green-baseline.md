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
  linters: [PYTHON_RUFF, PYTHON_FLAKE8, PYTHON_PYLINT, PYTHON_BLACK, PYTHON_BANDIT, PYTHON_MYPY, TYPESCRIPT_ES, TYPESCRIPT_PRETTIER, COPYPASTE_JSCPD, BASH_SHELLCHECK, BASH_SHFMT, DOCKERFILE_HADOLINT, REPOSITORY_CHECKOV, MARKDOWN_MARKDOWNLINT, SPELL_CSPELL, SPELL_LYCHEE, JSON_JSONLINT, YAML_YAMLLINT, SQL_SQLFLUFF]
  reporters: [GitHubComment, Console]
  ci: [gitHubActions]
  docs: [config-linters, config-variables]
  hooks: []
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

1. Send:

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

A grouped summary: Python (ruff, bandit, mypy...), TypeScript (eslint, prettier), shell, Dockerfile,
Markdown, spelling, JSON, YAML, SQL. Most findings are real. A few are not, such as `assert` in tests.

### 2. Fix what is real

Goal: the real problems fixed in the code.

#### Do

1. Send:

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

A diff touching `api/`, `web/src/`, `scripts/`, `config/`, `db/`, `README.md` and `api/Dockerfile`, and a
native run with far fewer errors.

### 3. Justify what is not real

Goal: false positives handled in the configuration, each with a reason.

#### Do

1. Send:

    ```text title="Ask your agent"
    For the findings that are false positives for this project, configure the linter
    instead of changing the code: bandit should accept assert in the tests folder, and
    decide with me about the hadolint and checkov findings you consider noise. Every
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

`.mega-linter.yml` (or a linter configuration file) holds the settings, each with a comment. The tests
still contain their `assert`s.

### 4. Merge a green pull request

Goal: MegaLinter green in CI, and the setup on `main`.

#### Do

1. Send:

    ```text title="Ask your agent"
    Commit and push to the setup-megalinter branch, then use the megalinter-check skill
    to watch the CI. If MegaLinter is still red, fix the remaining errors the same way,
    real problems first. Tell me when it is green.
    ```

2. When the check is green, open the pull request on GitHub and click **Merge pull request**.

#### Why

CI runs every linter, not only the native ones: spell checking, link checking and the scanners only run
there. A green native run is not a green CI, which is why the agent watches the pull request.

#### You should now see

The pull request merged, with a green **MegaLinter** check, and the MegaLinter comment saying no error
was found.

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
