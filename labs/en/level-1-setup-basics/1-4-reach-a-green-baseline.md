---
id: lab-1-4
title: "Lab 1.4 - Read the report and reach a green baseline"
description: "Read the first MegaLinter report with your agent, fix what can not wait, accept the rest as debt that can not grow, and merge a green pull request."
level: 1
lab: 4
lang: en
depends_on:
  variables: [DISABLE_LINTERS, DISABLE, DISABLE_ERRORS_LINTERS, PYTHON_BANDIT_ARGUMENTS]
  runner_options: [--native]
  skills: [megalinter-check, megalinter-fix]
  linters: [PYTHON_RUFF, PYTHON_FLAKE8, PYTHON_BLACK, PYTHON_BANDIT, PYTHON_MYPY, TYPESCRIPT_ES, COPYPASTE_JSCPD, BASH_SHELLCHECK, BASH_SHFMT, DOCKERFILE_HADOLINT, REPOSITORY_CHECKOV, MARKDOWN_MARKDOWNLINT, SPELL_CSPELL, SPELL_LYCHEE, JSON_JSONLINT, YAML_YAMLLINT, SQL_SQLFLUFF]
  reporters: [GitHubComment, Console]
  ci: [gitHubActions]
  docs: [config-linters, config-variables, config-activation]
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

The first MegaLinter run on a hackathon project is red, and that is the point. You do not have to fix
everything before you merge the setup: this lab fixes what can not wait, justifies the false positives,
and accepts the rest as debt that can not grow. Level 2 pays that debt back.

## The situation

Your pull request from Lab 1.3 shows a long list of linters in error. Maya's rule is simple: "Fix what
is dangerous today. Write the rest down, and never let it grow." A setup that waits for a perfect
codebase never gets merged, and one that switches the checks off hides problems forever.

## Before you start

- Lab 1.3 is done: the setup pull request exists and its MegaLinter check is red

## Steps

### 1. Read the report

Goal: know what MegaLinter found before anything is changed.

#### Do

1. Send **(1)**:

    ```text title="Ask your agent"
    Sort the MegaLinter findings of my setup pull request: real problems, or false
    positives for this project?
    ```

#### Why

The `megalinter-check` skill reads the CI results instead of guessing, and a sub-agent keeps the long logs
out of your conversation when your agent supports it. Sorting first makes the agent reason about the
findings before touching anything.

#### You should now see

A grouped summary, read from CI by a watcher sub-agent **(2)**: Python (ruff, bandit, mypy...), TypeScript
(eslint), shell, Dockerfile, Markdown, spelling, JSON, YAML, SQL. Most findings are real **(3)**. A few are
not, such as `assert` in tests **(4)**.

![Claude Code watches the CI job, then sorts the findings: a table of real problems, then a table of false positives](../../_assets/annotated/agent/1-4-report.png)

### 2. Fix what can not wait

Goal: the dangerous problems fixed today.

#### Do

1. Send **(1)**:

    ```text title="Ask your agent"
    Fix the dangerous findings now: security problems and real bugs. Leave the rest
    for later.
    ```

2. Read the diff the agent shows you. Ask for an explanation of any change you do not understand.

#### Why

Some findings can not wait: the query in `db.py` is an SQL injection (bandit), `scoring.py` adds a string
to a number (mypy), the deploy script breaks on a path with a space (shellcheck), and a broken JSON or
YAML file stops the app (jsonlint, yamllint). The rest, such as an unused variable or a spelling
mistake, is real but not urgent. Running the native check after the fixes gives you an answer in
seconds, before CI.

<details markdown="1"><summary>Under the hood: what the agent ran</summary>

```text title="What the agent ran"
npx mega-linter-runner@beta --native
```

Only the linters of `NATIVE_LINTERS` run, on your machine, without Docker.

</details>

#### You should now see

A diff touching `api/` and `scripts/` at least **(2)**, a native run with fewer errors **(3)**, and a
summary of each fix **(4)**. Agents often fix a few easy findings on the way: that is fine.

![Claude Code edits the files, runs the native check, then lists what it fixed](../../_assets/annotated/agent/1-4-fix.png)

### 3. Justify what is not real

Goal: false positives handled in the configuration, each with a reason.

#### Do

1. Send **(1)**:

    ```text title="Ask your agent"
    Handle the false positives in the configuration, each with a reason.
    ```

2. The `megalinter-fix` skill asks you before it disables anything. Answer:
    - `assert` in tests (bandit B101): **configure bandit for the tests folder**. It is how pytest works
    - pinning every apt package version (hadolint DL3008): **justify it** (often more cost than value for a
      demo image), or ask the agent to pin the versions

#### Why

A false positive handled in the configuration, with its reason, is a correct setup: the next person
reads why. A bare `# nosec` or a linter removed from the list is a hole nobody will find. The badge
audit checks that every disable has a reason.

#### You should now see

`.mega-linter.yml` (or a linter configuration file, such as `.bandit.yml` **(2)**) holds the settings, each
with a comment. The tests still contain their `assert`s. A finding that turns out to be real is fixed
instead **(3)**.

The keys to read:

- **`assert_used.skips: ["*/tests/*"]`** in `.bandit.yml`: bandit no longer reports `assert` (B101) in the
  tests folders. Every other bandit check still runs there, and B101 still runs on the application code.
  MegaLinter finds `.bandit.yml` by its name at the root of the repository
- **`ignored: [DL3008]`** in `.hadolint.yaml`, if the agent justifies a hadolint finding instead of fixing
  it: hadolint no longer asks to pin the versions of `apt-get` packages, in every Dockerfile

![Claude Code configures bandit for the tests folder with a comment, and finds the hadolint findings were real and already fixed](../../_assets/annotated/agent/1-4-justify.png)

### 4. Accept the rest as debt

Goal: the remaining findings written down, and unable to grow.

#### Do

1. Send:

    ```text title="Ask your agent"
    Make MegaLinter pass without fixing everything today: accept the remaining errors
    as debt that can not grow.
    ```

2. Check what the agent proposes:
    - **Accept**: `<LINTER_KEY>_DISABLE_ERRORS_IF_LESS_THAN` for each linter still in error, set to its current
      number of errors plus one, with a comment
    - **Accept, rarely**: `DISABLE_ERRORS_LINTERS` for a linter whose count changes without any change of
      your code, such as `SPELL_LYCHEE` (a website can go down any day), with a comment
    - **Refuse**: `DISABLE_LINTERS` or `DISABLE`. They hide the linter: its findings disappear from the
      report, and nobody pays that debt back
    - **Refuse**: any debt on a security linter (bandit, checkov, zizmor, the secret and dependency
      scanners). A security finding is fixed today, never accepted: the badge audit refuses it

#### Why

`PYTHON_RUFF_DISABLE_ERRORS_IF_LESS_THAN: 3` means: ruff still runs and reports every finding, but fewer
than 3 errors do not fail the check. With 2 errors today, the check is green, and a third error fails
it: the debt is visible, and it can not grow. `DISABLE_ERRORS_LINTERS` lets a linter report without ever
failing, which is why it is for the rare linter whose count you do not control. Level 2 lowers these
thresholds lab after lab, and removes them.

<details markdown="1"><summary>Under the hood: what the agent added</summary>

```yaml title="Config"
# Accepted debt of Lab 1.4: today's errors pass, one more fails. Level 2 pays it back
PYTHON_RUFF_DISABLE_ERRORS_IF_LESS_THAN: 3
TYPESCRIPT_ES_DISABLE_ERRORS_IF_LESS_THAN: 3
MARKDOWN_MARKDOWNLINT_DISABLE_ERRORS_IF_LESS_THAN: 3
# lychee depends on websites we do not control: it reports, it does not block
DISABLE_ERRORS_LINTERS:
  - SPELL_LYCHEE
```

The linters and numbers depend on what is left in your repository.

</details>

#### You should now see

`.mega-linter.yml` with one threshold per linter still in error, each with a comment, and no linter in
`DISABLE_LINTERS`.

The keys to read:

- **`PYTHON_RUFF_DISABLE_ERRORS_IF_LESS_THAN: 3`**: ruff's 2 current errors do not fail the run, a 3rd
  does. Every threshold has this form, `<LINTER_KEY>_DISABLE_ERRORS_IF_LESS_THAN`, set to the current count
  plus one
- **`TYPESCRIPT_ES_DISABLE_ERRORS_IF_LESS_THAN`** and **`MARKDOWN_MARKDOWNLINT_DISABLE_ERRORS_IF_LESS_THAN`**:
  the same, for eslint and markdownlint, with their own counts
- **`DISABLE_ERRORS_LINTERS: [SPELL_LYCHEE]`**: lychee runs and reports its broken links, but never fails
  the run, whatever their number

### 5. Merge a green pull request

Goal: MegaLinter green in CI, and the setup on `main`.

#### Do

1. Send **(1)**:

    ```text title="Ask your agent"
    Commit, push, and tell me when the MegaLinter check of my pull request is green.
    ```

    The agent pushes, watches CI, fixes what is still red **(2)**, and tells you when it is green **(3)**:

    ![Claude Code pushes, finds 10 linters still red, fixes them, and reports MegaLinter green](../../_assets/annotated/agent/1-4-green.png)

2. When the check is green **(4)**, open the pull request on GitHub and click **Merge pull request** **(5)**.

    ![The merge box of a pull request: All checks have passed, and the green Merge pull request button](../../_assets/annotated/web/pr-mergebox-green.png)

#### Why

CI runs every linter, not only the native ones: spell checking, link checking and the scanners only run
there. A green native run is not a green CI, which is why the agent watches the pull request. A linter
that fails only in CI is handled the same way: fix it if it is dangerous, otherwise accept its errors
with a threshold.

#### You should now see

The pull request merged **(6)**, with a green **MegaLinter** check, and the MegaLinter comment saying
**Success** **(7)**. A linter with accepted debt still shows its errors, marked as not blocking.

![The Set up MegaLinter pull request, marked Merged](../../_assets/annotated/web/pr-setup-merged.png)

![The MegaLinter comment on the pull request: MegaLinter analysis Success, every linter at 0 errors](../../_assets/annotated/web/pr-setup-success.png)

## If it goes wrong

- **The agent disables a linter to get green**: refuse. A threshold keeps the linter running and
  reporting; `DISABLE_LINTERS` hides it
- **The agent wants to fix everything first**: that is allowed, but not needed. Say "accept the rest as
  debt, we pay it back in Level 2"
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
Check my work on Labs 1.3 and 1.4:
npx -y github:oxsecurity/megalinter-training check --lab 1.3
npx -y github:oxsecurity/megalinter-training check --lab 1.4
```

## Go deeper

- [Configure linters](https://megalinter.io/latest/config-linters/): arguments, configuration files, rules paths
- [Activation and deactivation](https://megalinter.io/latest/config-activation/): `DISABLE_ERRORS_LINTERS`
- [ruff in MegaLinter](https://megalinter.io/latest/descriptors/python_ruff/): each linter page lists its `_DISABLE_ERRORS_IF_LESS_THAN`
- [All configuration variables](https://megalinter.io/latest/config-variables/)
