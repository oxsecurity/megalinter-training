---
id: lab-2-6
title: "Lab 2.6 - Let MegaLinter fix for you"
description: "Turn on APPLY_FIXES so MegaLinter commits the formatting fixes to your pull requests."
level: 2
lab: 6
lang: en
depends_on:
  variables: [APPLY_FIXES, APPLY_FIXES_EVENT, APPLY_FIXES_MODE]
  runner_options: [--fix]
  skills: [megalinter-setup]
  linters: [PYTHON_BLACK, BASH_SHFMT]
  reporters: []
  ci: [gitHubActions]
  docs: [config-apply-fixes]
  hooks: []
---

# Lab 2.6 - Let MegaLinter fix for you

Formatting is a job for a machine. With `APPLY_FIXES`, MegaLinter runs the formatters in fix mode and
commits the result to the pull request, so nobody spends a review on indentation.

## The situation

Tomás lines up his Python by hand, Aiko writes it on long lines. Every review turns into a style discussion.
Maya wants the formatters to decide, in CI, for everyone.

## Before you start

- Lab 2.5 is done: the teammates' work is on `main`, green

## Steps

### 1. Check how fixes are configured

Goal: know whether, when and how MegaLinter applies fixes.

#### Do

1. Send:

    ```text title="Ask your agent"
    In our MegaLinter setup, is APPLY_FIXES on? Explain APPLY_FIXES, APPLY_FIXES_EVENT and
    APPLY_FIXES_MODE as they are set in the workflow, and whether the checkout step allows
    MegaLinter to push.
    ```

#### Why

The installer of Lab 1.3 may already have turned fixes on (its `--fix` option). Three settings decide
the behavior: which linters fix (`all` or a list), on which event (`pull_request`, `push` or `all`), and
how (`commit` pushes to the branch, `pull_request` opens a separate one). Pushing needs
`persist-credentials: true` on the checkout step.

#### You should now see

An answer naming the three values. If `APPLY_FIXES` is `none`, go on with step 2; otherwise skip to
step 3.

### 2. Turn fixes on

Goal: formatting fixes committed on pull requests.

#### Do

1. Send:

    ```text title="Ask your agent"
    Use the megalinter-setup skill to turn on APPLY_FIXES for all linters, on pull
    requests, in commit mode, including the checkout setting it needs. Open a pull
    request with the change and watch it until it is green, then I will merge it.
    ```

2. Merge the pull request when it is green.

#### Why

`commit` mode keeps the fix in the same pull request: the author sees it and pulls it before going on.

#### You should now see

`APPLY_FIXES: all` and `APPLY_FIXES_MODE: commit` in the workflow, merged on `main`.

### 3. Watch MegaLinter fix a pull request

Goal: a fix commit made by MegaLinter, merged.

#### Do

1. Send:

    ```text title="Ask your agent"
    On a new branch, add a small Python helper in api/patchwork/format.py that formats a
    pull request title, written with inconsistent spacing, single quotes and one very
    long line, on purpose. Do not run the formatters locally. Push it, open a pull request, and tell
    me when MegaLinter has pushed a commit to it.
    ```

2. Open the pull request: a commit from MegaLinter appears, with the fixes.
3. GitHub does not start workflows on a commit pushed by a workflow. Ask your agent to pull the branch
   and push an empty commit, so MegaLinter checks the fixed code:

    ```text title="Ask your agent"
    Pull the fix commit MegaLinter pushed, then push an empty commit to start the checks
    again, and watch them until they are green.
    ```

4. Merge the pull request.

#### Why

The commit MegaLinter pushes uses the workflow's own token, and GitHub never lets that token start
another workflow: it prevents loops. One more commit from you starts the check on the fixed code.

#### You should now see

In the merged pull request, a commit "[MegaLinter] Apply linters fixes" followed by your empty commit,
and a green check.

## If it goes wrong

- **MegaLinter reports fixes but pushes nothing**: the checkout step still has
  `persist-credentials: false`, or the workflow lacks `contents: write`
- **The bot commit and your next push conflict**: pull before you push, the bot changed the files

## Check your work

```text title="Ask your agent"
Check my work on Lab 2.6 with the course CLI:
npx -y github:oxsecurity/megalinter-training check --lab 2.6
```

## Go deeper

- [Apply fixes](https://megalinter.io/latest/config-apply-fixes/)
