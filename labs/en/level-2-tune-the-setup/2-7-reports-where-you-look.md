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

Your `main` is green, so the list shows only the findings that do not block: the debt still accepted by a
threshold, and the linters of `DISABLE_ERRORS_LINTERS`. That is the point: the debt is visible to the
security team too, with its file, line and rule, and each finding you fix in a later lab closes its alert.

#### You should now see

The code scanning page with **MegaLinter** among the tools, under **Tool**.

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

At least the console, the GitHub comment (one comment, updated on each run; the installer's workflow
runs on `push` and on `pull_request`, and when both runs finish together, each may post its own), the
file reports in `megalinter-reports/`, and SARIF.

## If it goes wrong

- **"Resource not accessible by integration" on upload**: the job lacks `security-events: write`
- **"No more than 25 items are allowed"** on upload: GitHub accepts at most 25 SARIF runs in one upload,
  and MegaLinter versions before the fix of
  [#9784](https://github.com/oxsecurity/megalinter/pull/9784) wrote one run per linter. Use the beta
  image, which writes a single **MegaLinter** run
- **"Code scanning is not enabled"**: your fork is private. The course needs it public

## Check your work

```text title="Ask your agent"
Check my work on Lab 2.7:
npx -y github:oxsecurity/megalinter-training check --lab 2.7
```

## Go deeper

- [Reporters](https://megalinter.io/latest/reporters/)
- [Uploading a SARIF file to GitHub](https://docs.github.com/en/code-security/code-scanning/integrating-with-code-scanning/uploading-a-sarif-file-to-github)
