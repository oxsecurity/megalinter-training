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

1. Send:

    ```text title="Ask your agent"
    Make MegaLinter lint only the changed files on pull requests, and everything on
    main. Open a pull request.
    ```

2. Merge it when green.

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

The pull request's MegaLinter run lists only the linters concerned by its files, and takes less time.

**`VALIDATE_ALL_CODEBASE: ${{ github.event_name == 'push' && github.ref == 'refs/heads/main' }}`**: the
expression is `true` on a push to `main`, which lints the whole repository, and `false` everywhere else,
which lints only the files that differ from `main`.

### 2. Consider a smaller image

Goal: know whether a flavor would be faster.

#### Do

1. Send:

    ```text title="Ask your agent"
    Is there a smaller MegaLinter image for the linters we use? Change nothing.
    ```

#### Why

MegaLinter prints a flavor suggestion when a smaller image covers all your active linters. Patchwork
uses many languages, so no official flavor fits: the log suggests a **custom flavor** instead, with the
command that creates it. Lab 3.6 builds one.

#### You should now see

An answer saying no official flavor fits, and pointing to the custom flavor suggestion of the log.

## If it goes wrong

- **The diff run lints nothing**: the checkout fetched one commit only. `fetch-depth: 0` is needed

## Check your work

```text title="Ask your agent"
Check my work on Lab 2.9:
npx -y github:oxsecurity/megalinter-training check --lab 2.9
```

## Go deeper

- [Flavors](https://megalinter.io/latest/flavors/)
- [VALIDATE_ALL_CODEBASE and the other common variables](https://megalinter.io/latest/config-variables/)
