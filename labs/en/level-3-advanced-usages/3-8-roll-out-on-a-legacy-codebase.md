---
id: lab-3-8
title: "Lab 3.8 - Roll out on a legacy codebase without blocking the team"
description: "Bring MegaLinter to an old service: new errors block, old ones shrink pull request after pull request."
level: 3
lab: 8
lang: en
depends_on:
  variables: [VALIDATE_ALL_CODEBASE, DISABLE_ERRORS_LINTERS, EXTENDS]
  runner_options: [--install]
  skills: [megalinter-setup, megalinter-check, megalinter-fix]
  linters: []
  reporters: []
  ci: [gitHubActions]
  docs: [install-github, config-variables]
  hooks: []
screenshots:
  - annotated/agent/3-8-setup
  - annotated/web/legacy-debt
  - annotated/agent/3-8-pay
---

# Lab 3.8 - Roll out on a legacy codebase without blocking the team

A first MegaLinter run on old code finds hundreds of errors. Turning it on as a blocking check stops the
team for weeks; turning it on as a warning changes nothing. This lab does neither: the linters that are
already clean block at once, and the others are paid back one at a time.

!!! info "When you need this"

    When MegaLinter arrives on old code that a team changes every day, and the green baseline of Lab 1.4 is out
    of reach.

## The situation

Ravi's platform team owns `reviewer-stats`, a service older than Patchwork that computes how long pull
requests wait for a review. Patchwork reads its numbers. Ravi: "Bring it in, but my team ships every
day. Nothing may block us for weeks."

## Before you start

- Lab 3.1 is done: the shared configuration exists

## Steps

### 1. Create the repository

Goal: `megalinter-training-legacy` on GitHub with the reviewer-stats code.

#### Do

1. Send:

    ```text title="Ask your agent"
    Next to my Patchwork clone, scaffold the legacy project with the course CLI
    (npx -y github:oxsecurity/megalinter-training scaffold legacy megalinter-training-legacy)
    and publish it as a public GitHub repository.
    ```

#### You should now see

`https://github.com/<you>/megalinter-training-legacy` with `stats/`, `scripts/`, `reports/` and `docs/`.

### 2. Set it up in rollout mode

Goal: MegaLinter on, nothing blocking yet, new code held to the standard.

#### Do

1. Send:

    ```text title="Ask your agent"
    Set MegaLinter up on megalinter-training-legacy with the beta version, extending our
    shared mega-linter-base.yml, as a progressive rollout: pull requests lint their changes,
    main lints everything, and the linters failing today go to DISABLE_ERRORS_LINTERS as
    "legacy debt, remove when fixed".
    ```

2. The `megalinter-setup` skill may ask you, or decide from your prompt:
    - **Which failing linters go to the debt**: **all of them**, the security linters too. They keep
      reporting, and they are the first to pay back
    - **Where MegaLinter runs**: **CI only**. The native hooks come with the capstone, Lab 3.9
    - **MegaLinter badge in the README**: **No badge**, as in Lab 1.3
    - **Create a pull request or run MegaLinter locally**: **Create a pull request**
    - **How to find the failing linters**, if it can not run MegaLinter with Docker: **from a CI run of the whole
      repository, with a temporary commit** that it reverts afterwards

3. Merge it when it is green.

#### Why

Two settings work together. `VALIDATE_ALL_CODEBASE` false on pull requests means a change is checked
on the files it touches: a new error in a touched file is reported. `DISABLE_ERRORS_LINTERS` keeps the
linters running and reporting, but their errors do not fail the run. The list is the debt, written
down; each entry removed is debt paid.

In Lab 1.4, no security finding was accepted as debt: Patchwork had few, and you fixed them. A legacy
service can have too many to fix before its first run. Here they stay visible, and you pay them back first.

#### You should now see

A merged pull request; `DISABLE_ERRORS_LINTERS` lists the linters in debt **(1)**, under their comment.
The agent warns that security linters are among them **(2)**: they keep reporting, and they are the
first to pay back.

![VS Code shows DISABLE_ERRORS_LINTERS of the legacy service, beside the agent's warning about the security linters in the list](../../_assets/annotated/agent/3-8-setup.png)

The MegaLinter comment shows a success with warnings **(3)**: the linters in debt report their errors
as warnings, not errors **(4)**.

![The MegaLinter comment of the legacy setup pull request: success with warnings, betterleaks, checkov, devskim, trivy and cspell reporting errors without failing](../../_assets/annotated/web/legacy-debt.png)

### 3. Pay back one linter

Goal: the list one entry shorter.

#### Do

1. Send:

    ```text title="Ask your agent"
    I merged it. In a new pull request on megalinter-training-legacy, fix the linter of
    DISABLE_ERRORS_LINTERS with the fewest errors, take it off the list, and get it green.
    ```

2. Merge it.

#### Why

That is the rollout rhythm: one linter at a time, a pull request each, small enough to review. The list
shrinks, and a removed linter can never regress, because it blocks again.

#### You should now see

The second pull request merged, and `DISABLE_ERRORS_LINTERS` one entry shorter. After your prompt
**(5)**, the agent fixes the files of that linter, here shellcheck and its scripts **(6)** (yours can be
another linter), tells what it changed **(7)**, and the one behavior that changes with it **(8)**:

![VS Code shows scripts/nightly.sh after the shellcheck fixes, beside the agent's list of the changes and the behavior to be aware of](../../_assets/annotated/agent/3-8-pay.png)

## If it goes wrong

- **The agent pushes the fix to the branch of the setup pull request, already merged**: no pull request
  carries it. Ask for a new pull request from `main`
- **The last commit, "[MegaLinter] Apply linters fixes", waits for an approval or has no check**: as in Lab
  2.7, ask your agent to pull it and push an empty commit
- **The two runs are green, and the MegaLinter check of GitHub code scanning is red**: it reports the errors of the
  files that the setup added, even from a linter in debt. Ask your agent to fix these ones, often words missing
  in `.cspell.json`
- **The diff mode lints nothing**: the checkout must fetch the history (`fetch-depth: 0`)
- **The agent wants to fix everything at once**: refuse; a 300-line diff across a whole service is the
  review nobody does well

## Check your work

```text title="Ask your agent"
Check my work on Lab 3.8 with the course CLI:
npx -y github:oxsecurity/megalinter-training check --lab 3.8
```

## Go deeper

- [DISABLE_ERRORS_LINTERS and the other common variables](https://megalinter.io/latest/config-variables/)
