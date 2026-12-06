---
id: lab-3-9
title: "Lab 3.9 - Roll out on a legacy codebase without blocking the team"
description: "Bring MegaLinter to an old service: new errors block, old ones shrink pull request after pull request."
level: 3
lab: 9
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
---

# Lab 3.9 - Roll out on a legacy codebase without blocking the team

A first MegaLinter run on old code finds hundreds of errors. Turning it on as a blocking check stops the
team for weeks; turning it on as a warning changes nothing. This lab does neither: the linters that are
already clean block at once, and the others are paid back one at a time.

## The situation

Ravi's platform team owns `reviewer-stats`, a service older than Patchwork that computes how long pull
requests wait for a review. Patchwork reads its numbers. Ravi: "Bring it in, but my team ships every
day. Nothing may block us for weeks."

## Before you start

- Labs 3.1 and 3.6 are done: the shared configuration and your flavor exist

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

2. The `megalinter-setup` skill asks you:
    - **Where MegaLinter runs**: **CI only**. The native hooks come with the capstone, Lab 3.13
    - **Create a pull request or run MegaLinter locally**: **Create a pull request**

3. Merge it when it is green.

#### Why

Two settings work together. `VALIDATE_ALL_CODEBASE` false on pull requests means a change is checked
on the files it touches: a new error in a touched file is reported. `DISABLE_ERRORS_LINTERS` keeps the
linters running and reporting, but their errors do not fail the run. The list is the debt, written
down; each entry removed is debt paid.

#### You should now see

A merged pull request; `DISABLE_ERRORS_LINTERS` lists the linters in debt; the MegaLinter comment shows
them as warnings, not errors.

### 3. Pay back one linter

Goal: the list one entry shorter.

#### Do

1. Send:

    ```text title="Ask your agent"
    On megalinter-training-legacy, fix the linter of DISABLE_ERRORS_LINTERS with the fewest
    errors, take it off the list, and get the pull request green.
    ```

2. Merge it.

#### Why

That is the rollout rhythm: one linter at a time, a pull request each, small enough to review. The list
shrinks, and a removed linter can never regress, because it blocks again.

#### You should now see

The second pull request merged, and `DISABLE_ERRORS_LINTERS` one entry shorter.

## If it goes wrong

- **The diff mode lints nothing**: the checkout must fetch the history (`fetch-depth: 0`)
- **The agent wants to fix everything at once**: refuse; a 300-line diff across a whole service is the
  review nobody does well

## Check your work

```text title="Ask your agent"
Check my work on Lab 3.9 with the course CLI:
npx -y github:oxsecurity/megalinter-training check --lab 3.9
```

## Go deeper

- [DISABLE_ERRORS_LINTERS and the other common variables](https://megalinter.io/latest/config-variables/)
