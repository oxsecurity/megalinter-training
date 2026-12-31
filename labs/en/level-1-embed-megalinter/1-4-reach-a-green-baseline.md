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
  - annotated/agent/1-4-report-fp
  - annotated/agent/1-4-fix-native
  - annotated/agent/1-4-fix
  - annotated/agent/1-4-justify
  - annotated/agent/1-4-justify-config
  - annotated/agent/1-4-debt-question
  - annotated/agent/1-4-debt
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

Your pull request from Lab 1.3 has green tests and a long list of linters in error. Maya's rule is simple: "Fix what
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

The findings read from CI by a watcher sub-agent **(2)**, sorted with the reason of each: most are real
problems to fix in the code **(3)**: the SQL injection, the text joined to a number, the vulnerable
dependencies, the deploy script...

![Claude Code gets the CI results from a watcher sub-agent, then lists the real problems in a table](../../_assets/annotated/agent/1-4-report.png)

A few are false positives to handle in the configuration **(4)**, such as `assert` in the tests, or the
words of the project that cspell does not know. The agent may also point at problems no linter reported.

![The second part of the agent's answer: the likely false positives, each with the narrowest fix](../../_assets/annotated/agent/1-4-report-fp.png)

### 2. Fix what can not wait

Goal: the dangerous problems fixed today.

#### Do

1. Send **(1)**:

    ```text title="Ask your agent"
    Fix the dangerous findings now, in the same pull request: security problems and
    real bugs. Leave the rest for later, and check your fixes with MegaLinter on my
    machine.
    ```

2. Read the diff the agent shows you. Ask for an explanation of any change you do not understand.

#### Why

Some findings can not wait: the query in `db.py` is an SQL injection (bandit), `scoring.py` joins a text
and a number (mypy: that function crashes when it is called, and no test calls it), the deploy script
breaks on a path with a space (shellcheck), and `settings.yml` defines `timeout` twice, so one of the two
values is silently ignored (yamllint). The rest, such as an unused variable or a spelling
mistake, is real but not urgent. Running the native check after the fixes gives you an answer in
seconds, before CI.

<details markdown="1"><summary>Under the hood: what the agent ran</summary>

```text title="What the agent ran"
npx mega-linter-runner@beta --native
```

Only the linters of `NATIVE_LINTERS` run, on your machine, without Docker.

</details>

#### You should now see

Files changed in `api/`, `scripts/`, `config/` and `web/`: open one, such as `db.py`, whose query now takes
`repo` as a parameter **(2)**. When the agent has pushed the fixes, the **Files changed** tab of the pull
request shows every diff. The agent checked them natively, in seconds **(3)**:

![Claude Code pushed its fixes to the same pull request: the tests pass, and a native MegaLinter run no longer reports shellcheck, ty and yamllint](../../_assets/annotated/agent/1-4-fix-native.png)

Then it sums up each fix **(4)**. Agents often fix a few easy findings on the way: that is fine.

![VS Code shows the fixed query of db.py beside Claude Code's list of fixes](../../_assets/annotated/agent/1-4-fix.png)

### 3. Justify what is not real

Goal: false positives handled in the configuration, each with a reason.

#### Do

1. Send **(1)**:

    ```text title="Ask your agent"
    Handle the false positives in the configuration, each with a reason.
    ```

2. If the `megalinter-fix` skill asks you how to handle one, answer:
    - `assert` in tests (bandit B101): **configure bandit for the tests folder**. It is how pytest works
    - pinning every apt package version (hadolint DL3008): **justify it** (often more cost than value for a
      demo image), or ask the agent to pin the versions
    - disabling a whole linter (`DISABLE_LINTERS`), for example `standard` against your ESLint style:
      **no**. Step 4 explains why

#### Why

A false positive handled in the configuration, with its reason, is a correct setup: the next person
reads why. A bare `# nosec` or a linter removed from the list is a hole nobody will find. The badge
audit checks that every disable has a reason.

#### You should now see

A linter configuration file for each exception, such as `.bandit.yml` **(2)**, or `.mega-linter.yml`, each
with a comment. The agent lists every exception with its reason **(3)**. The tests still contain their
`assert`s.

![VS Code shows .bandit.yml beside Claude Code's table of exceptions: eslint, bandit, yamllint, pyright, cspell](../../_assets/annotated/agent/1-4-justify.png)

The keys to read:

- **`assert_used.skips`** **(2)** in `.bandit.yml`, such as `["*/test_*.py"]` or `["*/tests/*.py"]`: bandit
  no longer reports `assert` (B101) in the test files. Every other bandit check still runs there, and B101
  still runs on the application code. MegaLinter finds `.bandit.yml` by its name at the root of the
  repository. Your agent may instead end each test `assert` with `# nosec B101`, its reason in a comment
  on the line above: bandit then skips that line only, which is fine too
- **`# yamllint disable-line rule:truthy`** **(4)** on or above `on:` in the workflow: the installer of the beta
  writes it for you, otherwise your agent adds it with its reason. yamllint reads `on` as the boolean `true`,
  and GitHub Actions requires this key. The comment turns off one rule, on one line only
- **`ignored: [DL3008]`** in `.hadolint.yaml`, if the agent justifies a hadolint finding instead of fixing
  it: hadolint no longer asks to pin the versions of `apt-get` packages, in every Dockerfile

![The yamllint comment and its reason added above on: in the workflow, in VS Code's diff view](../../_assets/annotated/agent/1-4-justify-config.png)

### 4. Accept the rest as debt

Goal: the remaining findings written down, and unable to grow.

#### Do

1. Send **(1)**:

    ```text title="Ask your agent"
    Make MegaLinter pass without fixing everything today: accept the remaining errors
    as debt that can not grow.
    ```

2. The agent asks before it writes anything **(2)**, one tab per decision:

    ![Claude Code asks two questions: which error counts to use, and whether you accept the debt policy, which leaves every security linter out](../../_assets/annotated/agent/1-4-debt-question.png)

    Answer with these rules:
    - **Accept**: `<LINTER_KEY>_DISABLE_ERRORS_IF_LESS_THAN` for each linter still in error, set to its current
      number of errors plus one, with a comment
    - **Accept, rarely**: `DISABLE_ERRORS_LINTERS` for a linter whose count changes without any change of
      your code, such as `SPELL_LYCHEE` (a website can go down any day), with a comment
    - **Refuse**: another linter in `DISABLE_LINTERS` or `DISABLE`. They hide the linter: its findings disappear from the
      report, and nobody pays that debt back
    - **Refuse**: any debt on a security linter (bandit, checkov, zizmor, the secret and dependency
      scanners). A security finding is fixed today, never accepted: the badge audit refuses it
    - **Push, and use the counts of CI**: only CI runs every linter, so it gives the exact counts
    - **A finding that makes no sense here**, such as Trivy asking for a `HEALTHCHECK` in an image that runs
      one command and stops: accept an exception for this rule only, with its reason

#### Why

`PYTHON_RUFF_DISABLE_ERRORS_IF_LESS_THAN: 3` means: ruff still runs and reports every finding, but fewer
than 3 errors do not fail the check. With 2 errors today, the check is green, and a third error fails
it: the debt is visible, and it can not grow. `DISABLE_ERRORS_LINTERS` lets a linter report without ever
failing, which is why it is for the rare linter whose count you do not control. Level 2 lowers these
thresholds lab after lab, and removes them.

<details markdown="1"><summary>Under the hood: what the agent added</summary>

```yaml title="Config"
# Accepted lint debt: today's errors pass, one more fails. Lower each threshold as errors are fixed
COPYPASTE_JSCPD_DISABLE_ERRORS_IF_LESS_THAN: 2 # 1 clone today: web/src/drafts.ts copies web/src/api.ts
PYTHON_FLAKE8_DISABLE_ERRORS_IF_LESS_THAN: 3 # 2 errors today
PYTHON_RUFF_DISABLE_ERRORS_IF_LESS_THAN: 2 # 1 error today: == None in api/patchwork/app.py
SPELL_CSPELL_DISABLE_ERRORS_IF_LESS_THAN: 3 # 2 typos in README.md
TYPESCRIPT_ES_DISABLE_ERRORS_IF_LESS_THAN: 2 # 1 error today: unused refreshSeconds
# lychee checks external websites: its count changes without any code change
DISABLE_ERRORS_LINTERS:
  - SPELL_LYCHEE
```

The linters and numbers depend on what is left in your repository.

</details>

#### You should now see

`.mega-linter.yml` with one threshold per linter still in error, each with a comment, and no new
linter in `DISABLE_LINTERS`. The agent commits, pushes (it may ask you first: say yes), and sums up the accepted debt
**(9)**: no threshold on a security linter.

![VS Code shows the thresholds in .mega-linter.yml beside Claude Code's summary of the accepted debt](../../_assets/annotated/agent/1-4-debt.png)

The keys to read:

- **`TYPESCRIPT_ES_DISABLE_ERRORS_IF_LESS_THAN: 2`** **(3)**: eslint's current error does not fail the
  run, a 2nd does. Every threshold has this form, `<LINTER_KEY>_DISABLE_ERRORS_IF_LESS_THAN`, set to the
  current count plus one
- **`PYTHON_FLAKE8_...: 3`** **(4)**, **`PYTHON_RUFF_...: 2`** **(5)** and **`SPELL_CSPELL_...: 3`** **(6)**:
  the same, for flake8, ruff and cspell, with their own counts
- **jscpd** **(7)**: its count is its number of clones, so it gets the same threshold,
  `COPYPASTE_JSCPD_DISABLE_ERRORS_IF_LESS_THAN: 2` for 1 clone. If your agent raised the `threshold`
  percentage of `.jscpd.json` instead, ask it to put that back to 0 and use the MegaLinter
  threshold: a raised percentage lets the duplication grow without anyone seeing it
- **`DISABLE_ERRORS_LINTERS: [SPELL_LYCHEE]`** **(8)**: lychee runs and reports its broken links, but never
  fails the run, whatever their number

The linters and numbers depend on what is left in your repository.

### 5. Merge a green pull request

Goal: MegaLinter green in CI, and the setup on `main`.

#### Do

1. Send **(1)**:

    ```text title="Ask your agent"
    Commit everything, the files MegaLinter fixed included, push, and tell me when the
    MegaLinter check of my pull request is green.
    ```

    The agent pushes what is left and watches CI **(2)**, fixes what is still red, and tells you when it is
    green **(3)**:

    ![Claude Code watches the run of its push, fixes the last cspell errors, then reports MegaLinter green with the errors still accepted](../../_assets/annotated/agent/1-4-green.png)

    If MegaLinter fixed files during a CI run, it pushes them as a commit "[MegaLinter] Apply linters
    fixes". On a commit pushed by a workflow, GitHub runs no check, or leaves the
    checks waiting for an approval that you do not need to give: the agent then pushes an empty commit:
    the checks run again on the fixed code.

2. When the check is green **(4)**, open the pull request on GitHub and click **Merge pull request** **(5)**.

    ![The merge box of a pull request: All checks have passed, and the green Merge pull request button](../../_assets/annotated/web/pr-mergebox-green.png)

3. Your agent does not see what you do on GitHub. Tell it:

    ```text title="Ask your agent"
    I merged the pull request: go back to an up to date main.
    ```

#### Why

CI runs every linter, not only the native ones: spell checking, link checking and the scanners only run
there. A green native run is not a green CI, which is why the agent watches the pull request. A linter
that fails only in CI is handled the same way: fix it if it is dangerous, otherwise accept its errors
with a threshold.

#### You should now see

The pull request merged **(6)**, with a green **MegaLinter** check, and the MegaLinter comment saying
**Success with warnings** **(7)**. A linter with accepted debt still shows its errors, with its threshold in
**Max errors** and a ☑️ instead of a ❌ **(8)**. A ⚠️ linter reports without blocking: lychee from
`DISABLE_ERRORS_LINTERS`, and the formatters such as markdownlint, whose errors MegaLinter does not block by
default (`FORMATTERS_DISABLE_ERRORS`). Level 2 pays all of it back.

![The setup pull request, marked Merged](../../_assets/annotated/web/pr-setup-merged.png)

![The MegaLinter comment on the pull request: Success with warnings, and jscpd with 1 error for a maximum of 2](../../_assets/annotated/web/pr-setup-success.png)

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
- **zizmor reports `unpinned-uses` in the MegaLinter workflow**: only with a workflow written by an older
  installer. Ask your agent to pin every action to a
  commit SHA, with the version in a comment. `oxsecurity/megalinter` pinned to the commit of its `beta`
  tag still runs the `megalinter:beta` image: the course keeps following the beta
- **A linter fails on a download, such as an error `503`**: a website did not answer. It is not a
  finding: ask your agent to run the failed job again
- **The pull request has no check after a "[MegaLinter] Apply linters fixes" commit**: GitHub does not run
  workflows on a commit pushed by a workflow. Ask your agent to push an empty commit, or re-run the
  workflow from the Actions tab
- **CI is red again after the thresholds**: normal, it can take two or three pushes. CI counts errors that
  your machine does not, and the agent adjusts the last linters from its report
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
