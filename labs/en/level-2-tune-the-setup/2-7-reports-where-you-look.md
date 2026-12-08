---
id: lab-2-7
title: "Lab 2.7 - Reports where you look"
description: "Send MegaLinter results to the GitHub Security tab with SARIF, and to your pull requests as a comment."
level: 2
lab: 7
lang: en
depends_on:
  variables: [SARIF_REPORTER, GITHUB_COMMENT_REPORTER]
  runner_options: []
  skills: [megalinter-setup]
  linters: []
  reporters: [Sarif, GitHubComment]
  ci: [gitHubActions]
  docs: [reporters]
  hooks: []
screenshots:
  - annotated/web/pr-sarif-files
  - annotated/web/code-scanning
  - annotated/agent/2-7-reporters
---

# Lab 2.7 - Reports where you look

A report nobody opens changes nothing. MegaLinter already comments your pull requests; this lab also
sends every finding to the GitHub **Security** tab, where the security team looks every morning.

## The situation

The security team at OX Security reads code scanning alerts in the GitHub Security tab, not CI logs.
Maya asks that Patchwork's findings show up there, next to the other tools.

## Before you start

- Lab 2.6 is done

## Steps

### 1. Turn the SARIF report on and upload it

Goal: MegaLinter results in the Security tab.

#### Do

1. Send:

    ```text title="Ask your agent"
    Send MegaLinter's findings to the GitHub Security tab. Open a pull request, and tell
    me when it is green.
    ```

2. Merge it.

#### Why

SARIF is the standard format of static analysis results. With `SARIF_REPORTER: true`, MegaLinter
gathers every linter's findings in `megalinter-reports/megalinter-report.sarif`;
`github/codeql-action/upload-sarif` sends it to code scanning. Code scanning is free for public
repositories, like your fork.

<details markdown="1"><summary>Under the hood: what the agent added</summary>

```yaml title="Config"
permissions:
  security-events: write
# ...
      - name: Upload MegaLinter scan results to GitHub Security tab
        if: success() || failure()
        uses: github/codeql-action/upload-sarif@v4
        with:
          sarif_file: megalinter-reports/megalinter-report.sarif
```

</details>

#### You should now see

The workflow sets `SARIF_REPORTER: true` (or `.mega-linter.yml` does) and has an upload step. In the
**Files changed** tab of the pull request:

![The files changed by the pull request: the security-events permission and the upload step in the workflow, SARIF_REPORTER in .mega-linter.yml](../../_assets/annotated/web/pr-sarif-files.png)

The keys to read:

- **`SARIF_REPORTER: true`** **(3)**: MegaLinter writes `megalinter-reports/megalinter-report.sarif`, every
  finding of every linter in SARIF, the format GitHub code scanning reads
- **`github/codeql-action/upload-sarif`** **(2)**: the step that sends that file to the Security tab, with
  `if: success() || failure()` so that a red run sends its findings too
- **`security-events: write`** **(1)** in the job's `permissions`: lets the step send them

### 2. Read the Security tab

Goal: see what reached it.

#### Do

1. In your fork, open **Security**, then **Code scanning**.

#### Why

Your `main` is green, so the list shows only the findings that do not block: the linters of
`DISABLE_ERRORS_LINTERS` and the warnings. That is the point: the debt is visible to the
security team too, with its file, line and rule, and each finding you fix in a later lab closes its alert.

#### You should now see

The code scanning page lists the findings MegaLinter sent from `main`:

![The code scanning alerts of main, all detected by MegaLinter: a broken link, YAML warnings and infrastructure checks](../../_assets/annotated/web/code-scanning.png)

The keys to read:

- **Tool** **(4)**: one tool, **MegaLinter**. Every linter's findings arrive in a single upload, and the rule
  of each alert starts with the linter key (`SPELL_LYCHEE/broken-link`, `REPOSITORY_CHECKOV/CKV_AWS_18`)
- **The broken link** **(5)**: an **Error**, yet `main` is green. lychee is in `DISABLE_ERRORS_LINTERS`: it
  reports without blocking, and the Security tab keeps the finding in sight
- **Detected by MegaLinter** **(6)**, with the file and the line of the finding
- **The infrastructure checks** **(7)**: checkov warnings on `infra/terraform/main.tf`, which do not block
  either. Open one to read the rule, its help and the line. The checks you skipped with a reason in Lab 2.4
  are listed too: the SARIF marks them suppressed, with your reason, and code scanning still lists them

### 3. Read the pull request comment settings

Goal: know what the pull request comment shows and when.

#### Do

1. Send:

    ```text title="Ask your agent"
    Which MegaLinter reporters are active here, and what does each one write?
    ```

#### Why

Each reporter serves a reader: the console the person reading the job log, the comment the reviewer, the
files the tools that run after MegaLinter, SARIF the security team. Knowing them tells you where to look.

#### You should now see

The agent lists the reporters that ran in the last CI run, and what each one writes:

![The agent's answer: a table of the active reporters, beside .mega-linter.yml open on SARIF_REPORTER](../../_assets/annotated/agent/2-7-reporters.png)

The keys to read:

- **Your question** **(8)**
- **Console** **(9)**: the results of each linter and the summary table, in the job log
- **SARIF** **(10)**: one file per linter, merged into `megalinter-reports/megalinter-report.sarif`, the file
  the workflow uploads to the Security tab. It is on because of **`SARIF_REPORTER: true`** **(12)**
- **GitHub comment** **(11)**: the results table on the pull request, one comment updated on each run. The
  installer's workflow runs on `push` and on `pull_request`: when both runs finish together, each may post
  its own

The answer also names the file reports of `megalinter-reports/` (text logs, the Markdown summary shown as
the job summary, the IDE configuration).

## If it goes wrong

- **"Resource not accessible by integration" on upload**: the job lacks `security-events: write`
- **"No more than 25 items are allowed"** on upload: GitHub accepts at most 25 SARIF runs in one upload,
  and MegaLinter versions before the fix of
  [#9784](https://github.com/oxsecurity/megalinter/pull/9784) wrote one run per linter. Use the beta
  image, which writes a single **MegaLinter** run
- **No zizmor alert in the Security tab**, and `[Sarif] ERROR: there is no SARIF output file found` for
  ACTION_ZIZMOR in the log: with `APPLY_FIXES`, `zizmor --fix` prints a message inside its SARIF, and
  MegaLinter dropped it. Fixed by [#9786](https://github.com/oxsecurity/megalinter/pull/9786): use the beta
  image once it is merged. The other linters' findings are not affected
- **"Code scanning is not enabled"**: your fork is private. The course needs it public
- **tflint fails with `403 API rate limit exceeded`** while it downloads its plugins: MegaLinter does not
  give it your token, and GitHub limits anonymous downloads per runner address. Click **Re-run failed
  jobs** a few minutes later, or let tflint use the token with
  `TERRAFORM_TFLINT_UNSECURED_ENV_VARIABLES: [GITHUB_TOKEN]` in `.mega-linter.yml`
- **The upload says `locationFromSarifResult: expected at least one location`**: a linter failed without
  findings (tflint above, for example), and MegaLinter reported the failure without a file, which code
  scanning refuses for the whole report. Fixed by
  [#9791](https://github.com/oxsecurity/megalinter/pull/9791): use the beta image once it is merged, or
  re-run the job once the linter passes

## Check your work

```text title="Ask your agent"
Check my work on Lab 2.7:
npx -y github:oxsecurity/megalinter-training check --lab 2.7
```

## Go deeper

- [Reporters](https://megalinter.io/latest/reporters/)
- [Uploading a SARIF file to GitHub](https://docs.github.com/en/code-security/code-scanning/integrating-with-code-scanning/uploading-a-sarif-file-to-github)
