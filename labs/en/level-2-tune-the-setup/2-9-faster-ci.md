---
id: lab-2-9
title: "Lab 2.9 - Faster CI"
description: "Lint only the changed files on pull requests, the whole repository on main, and cancel outdated runs."
level: 2
lab: 9
lang: en
depends_on:
  variables: [VALIDATE_ALL_CODEBASE, MEGALINTER_FLAVOR]
  runner_options: []
  skills: [megalinter-setup]
  linters: []
  reporters: []
  ci: [gitHubActions]
  docs: [config-variables, flavors]
  hooks: []
screenshots:
  - annotated/agent/2-9-diff
  - annotated/web/pr-diff-green
  - annotated/agent/2-9-flavor
---

# Lab 2.9 - Faster CI

MegaLinter lints the whole repository on every run by default. That is right on `main`. On a pull
request, the changed files are what matters, and a run of a commit you already replaced is wasted.

## The situation

Patchwork's MegaLinter job now takes several minutes, because the image is large and every file is
linted on every push. The team pushes often. Maya asks for faster feedback without weakening `main`.

## Before you start

- Lab 2.8 is done

## Steps

### 1. Lint the changes on pull requests, everything on main

Goal: `VALIDATE_ALL_CODEBASE` depends on the event.

#### Do

1. Send **(1)**:

    ```text title="Ask your agent"
    Make MegaLinter lint only the changed files on pull requests, and everything on
    main. Open a pull request.
    ```

2. Then send:

    ```text title="Ask your agent"
    Watch the pull request until it is green, then merge it.
    ```

#### Why

`VALIDATE_ALL_CODEBASE: false` lints the files of the diff, which needs the full git history
(`fetch-depth: 0` on checkout). Linting everything on `main` catches what a diff can not see, such as a
new rule in an updated linter. A `concurrency` group with `cancel-in-progress` stops the run of a commit
you replaced: the installer of Lab 1.3 already wrote it, so the agent only checks it is there.

Thresholds count the errors of the files that were linted. On a pull request, that is the diff: a pull
request adding an error to a linter that still has debt can pass, and `main`, which lints everything,
turns red after the merge. That is why Lab 2.10 removes the last thresholds.

<details markdown="1"><summary>Under the hood: what the agent changed</summary>

```yaml title="Config"
concurrency:
  group: ${{ github.ref }}-${{ github.workflow }}
  cancel-in-progress: true
# ...
          VALIDATE_ALL_CODEBASE: >-
            ${{
              github.event_name == 'push' &&
              github.ref == 'refs/heads/main'
            }}
```

</details>

#### You should now see

In the workflow, the agent keeps `fetch-depth: 0` **(2)** and writes the new value of `VALIDATE_ALL_CODEBASE` **(3)**. The
agent says what it was **(4)** and what it does now **(5)**: a pull request no longer reports the errors of
files it does not touch, the run on `main` does.

**`VALIDATE_ALL_CODEBASE: ${{ github.event_name == 'push' && github.ref == 'refs/heads/main' }}`**: the
expression is `true` on a push to `main`, which lints the whole repository, and `false` everywhere else,
which lints only the files that differ from `main`. Your agent may write the shorter
`${{ github.ref == 'refs/heads/main' }}`: a pull request runs on its own ref, so it gives the same result.

![VS Code shows the MegaLinter workflow with fetch-depth 0 and the new VALIDATE_ALL_CODEBASE expression, beside the agent's explanation](../../_assets/annotated/agent/2-9-diff.png)

The pull request's MegaLinter comment **(6)** lists only the linters concerned by its files: actionlint
lints the one workflow file changed **(7)**. The linters that scan the whole repository, such as the
security scanners, still run.

![The MegaLinter comment of the pull request: actionlint on one file, the repository scanners, and the YAML linters](../../_assets/annotated/web/pr-diff-green.png)

### 2. Consider a smaller image

Goal: know whether a flavor would be faster.

#### Do

1. Send:

    ```text title="Ask your agent"
    Is there a smaller MegaLinter image for the linters we use? Change nothing.
    ```

2. The agent may answer from what it remembers of the flavors, and offer to read the log of the last CI
   run, where MegaLinter writes its own suggestion. Accept **(8)**:

    ```text title="Ask your agent"
    Yes, read what MegaLinter recommends.
    ```

#### Why

MegaLinter prints a flavor suggestion when a smaller image covers all your active linters. Patchwork
uses many languages, so no official flavor fits: the log suggests a **custom flavor** instead, with the
command that creates it. Lab 3.6 builds one.

#### You should now see

The workflow runs the full image **(9)**. The agent answers that no official flavor fits **(10)**, and
points to the custom flavor suggestion of the log, with its command **(11)** and its cost: a repository
building your own image **(12)**.

![VS Code shows the MegaLinter step of the workflow, beside the agent's answer about flavors](../../_assets/annotated/agent/2-9-flavor.png)

## If it goes wrong

- **The diff run lints nothing**: the checkout fetched one commit only. `fetch-depth: 0` is needed
- **pylint reports `import-error` on a pull request that changes only a test**: given that one file,
  pylint does not find the `patchwork` package beside it. `PYTHON_PYLINT_ARGUMENTS: --source-roots=api`
  tells it where the code lives

## Check your work

```text title="Ask your agent"
Check my work on Lab 2.9:
npx -y github:oxsecurity/megalinter-training check --lab 2.9
```

## Go deeper

- [Flavors](https://megalinter.io/latest/flavors/)
- [VALIDATE_ALL_CODEBASE and the other common variables](https://megalinter.io/latest/config-variables/)
