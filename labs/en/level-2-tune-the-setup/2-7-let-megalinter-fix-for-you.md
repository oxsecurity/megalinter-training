---
id: lab-2-7
title: "Lab 2.7 - Let MegaLinter fix for you"
description: "Turn on APPLY_FIXES so MegaLinter commits the formatting fixes to your pull requests."
level: 2
lab: 7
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
screenshots:
  - annotated/agent/2-7-check
  - annotated/web/pr-fix-commits
  - annotated/agent/2-7-none
---

# Lab 2.7 - Let MegaLinter fix for you

Formatting is a job for a machine. With `APPLY_FIXES`, MegaLinter runs the formatters in fix mode and
commits the result to the pull request, so nobody spends a review on indentation.

## The situation

Tomás lines up his Python by hand, Aiko writes it on long lines. Every review turns into a style discussion.
Maya wants the formatters to decide, in CI, for everyone.

## Before you start

- Lab 2.6 is done

## Steps

### 1. Check how fixes are configured

Goal: know whether, when and how MegaLinter applies fixes.

#### Do

1. Send **(1)**:

    ```text title="Ask your agent"
    Does our MegaLinter setup apply fixes, and can it push them to a pull request?
    ```

#### Why

The installer of Lab 1.3 may already have turned fixes on (its `--fix` option). Three settings decide
the behavior: which linters fix (`all` or a list), on which event (`pull_request`, `push` or `all`), and
how (`commit` pushes to the branch, `pull_request` opens a separate one). Pushing needs
`persist-credentials: true` on the checkout step.

#### You should now see

An answer naming the three values **(2)**, and saying that the fix commit does not start the checks again
**(3)**. The workflow lets the job push: `contents: write` **(4)** and `persist-credentials: true` **(5)**. With the installer's `--fix` of
Lab 1.3, they are usually already `all`, `pull_request` and `commit`: skip to step 3. If `APPLY_FIXES` is
`none`, go on with step 2.

![VS Code shows the MegaLinter workflow with its permissions and checkout step, beside the agent's answer on the fix settings](../../_assets/annotated/agent/2-7-check.png)

### 2. Turn fixes on

Goal: formatting fixes committed on pull requests.

#### Do

Skip this step when the answer of step 1 says that the fixes are already on: with nothing to turn on, an agent
can loosen the workflow, so that it commits fixes while errors remain.

1. Send:

    ```text title="Ask your agent"
    Make MegaLinter commit its fixes to pull requests. Open a pull request with the
    change, and tell me when it is green.
    ```

2. Merge the pull request when it is green, and tell your agent: I merged it, go back to an up to date main.

#### Why

`commit` mode keeps the fix in the same pull request: the author sees it and pulls it before going on.

#### You should now see

`APPLY_FIXES: all` and `APPLY_FIXES_MODE: commit` in the workflow, merged on `main`.

The keys of the workflow:

- **`APPLY_FIXES: all`**: every linter that can fix its findings fixes them during the CI run
- **`APPLY_FIXES_EVENT: pull_request`**: fixes are applied on pull requests, never on a push to `main`
- **`APPLY_FIXES_MODE: commit`**: MegaLinter commits the fixes to the branch of the pull request
- **`persist-credentials: true`** on the checkout step: keeps the token in the clone, so MegaLinter can
  push that commit
- **`contents: write`** in the job's `permissions`: lets that token push to the repository

### 3. Watch MegaLinter fix a pull request

Goal: a fix commit made by MegaLinter, merged.

#### Do

1. Send:

    ```text title="Ask your agent"
    On a new branch, add a badly formatted Python helper in api/patchwork/format.py, on
    purpose. Do not check it on my machine: I want to see CI fix it. Open a pull
    request and watch it until it is green.
    ```

2. Open the pull request, tab **Commits**: after your commit **(6)**, MegaLinter pushes a commit
   "[MegaLinter] Apply linters fixes" with the fixes **(7)**. No check runs on it. The agent, watching with
   the `megalinter-check` skill, pulls it and pushes an empty commit **(8)**, so the checks run on the
   fixed code.

    ![The commits of the pull request: the badly formatted helper, MegaLinter's two fix commits without checks, and the empty commits with their passing checks](../../_assets/annotated/web/pr-fix-commits.png)

3. Merge the pull request when it is green, and tell your agent: I merged it, go back to an up to date main.

#### Why

The prompt suspends the rule of `AGENTS.md`: with it, your agent would format the file before CI sees it.

The commit MegaLinter pushes uses the workflow's own token, and GitHub never lets that token start
another workflow: it prevents loops. A push under your name starts the checks: the skill pushes an empty
commit, and never rewrites the commit MegaLinter made.

#### You should now see

In the merged pull request, a commit "[MegaLinter] Apply linters fixes" committed by megalinter-bot, and
a green check on the commit after it.

### 4. Drop the thresholds of the formatters

Goal: no threshold left on a linter that fixes its own findings.

#### Do

1. Send:

    ```text title="Ask your agent"
    Remove the MegaLinter thresholds of the linters that fix their own findings, in a
    pull request.
    ```

2. If the agent opened a pull request, merge it when it is green, and tell your agent: I merged it, go back
   to an up to date main.

#### Why

With `APPLY_FIXES`, a formatter fixes what it finds before counting: black, shfmt, prettier or
markdownlint have nothing left to accept as debt. What a formatter can not fix, MegaLinter reports as a
warning by default (`FORMATTERS_DISABLE_ERRORS: true`): a threshold on it changes nothing today, and only
hides the day you make the formatters blocking.

#### You should now see

A pull request that removes the `_DISABLE_ERRORS_IF_LESS_THAN` lines of the formatters, or an answer
saying none is left **(9)**: Lab 2.4 removed them all **(10)**.

![Claude Code answers that no threshold is left, all removed by the fixes of Lab 2.4](../../_assets/annotated/agent/2-7-none.png)

**`MARKDOWN_MARKDOWNLINT_DISABLE_ERRORS_IF_LESS_THAN`** removed, for example: markdownlint fixes what it
can before it counts, and reports the rest as warnings. **`FORMATTERS_DISABLE_ERRORS: false`** makes the
formatters block, like the other linters.

## If it goes wrong

- **The first run fails and MegaLinter pushes no fix commit**: the workflow commits the fixes only when the
  run passes. Here flake8 and ruff found a variable named `l`, which no formatter fixes: once the agent
  renamed it, the next run passed and pushed the fixes
- **The agent reports the fix commit without checks, or checks waiting for an approval (`action_required`), and
  stops**: do not approve them. Ask it to pull the commit and push an
  empty commit. MegaLinter may push a second fix commit, when a formatter changes what another one fixed:
  same answer
- **MegaLinter reports fixes but pushes nothing**: the checkout step still has
  `persist-credentials: false`, or the workflow lacks `contents: write`
- **The bot commit and your next push conflict**: pull before you push, the bot changed the files
- **No check ran on the fix commit, and the agent says nothing**: push an empty commit yourself
  (`git commit --allow-empty`), or run the workflow again from the **Actions** tab

## Check your work

```text title="Ask your agent"
Check my work on Lab 2.7:
npx -y github:oxsecurity/megalinter-training check --lab 2.7
```

## Go deeper

- [Apply fixes](https://megalinter.io/latest/config-apply-fixes/)
