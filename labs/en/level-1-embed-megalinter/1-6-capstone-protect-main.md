---
id: lab-1-6
title: "Lab 1.6 - Capstone: protect main and ship a feature green"
description: "Require the MegaLinter and Tests checks on main, then watch an agent ship a small feature that it checked by itself."
level: 1
lab: 6
lang: en
depends_on:
  variables: []
  runner_options: [--native]
  skills: [megalinter-check, megalinter-fix]
  linters: []
  reporters: [GitHubComment]
  ci: [gitHubActions]
  docs: [install-github]
  hooks: []
screenshots:
  - annotated/web/rulesets
  - annotated/web/ruleset-new
  - annotated/web/ruleset-checks
  - annotated/agent/1-6-feature-native
  - annotated/agent/1-6-feature
  - annotated/web/pr-feature-comment
  - annotated/web/pr-feature-merged
  - annotated/web/pr-mergebox-red
  - annotated/agent/1-6-claim
  - annotated/web/claim-form
---

# Lab 1.6 - Capstone: protect main and ship a feature green

A check nobody is required to pass is a suggestion. This lab makes MegaLinter a gate on `main`, then
runs the whole process with a real change: you ask for a feature, and the agent checks it with MegaLinter
without being told.

## The situation

Maya asks for a small feature: the API should accept the number of reviewers to suggest, instead of
always three. Before writing it, you make sure no change reaches `main` without MegaLinter.

## Before you start

- Lab 1.5 is done: `AGENTS.md` tells agents to check their work with MegaLinter, and `main` is green

## Steps

### 1. Require the checks on main

Goal: GitHub refuses to merge a pull request whose tests or MegaLinter check failed.

#### Do

1. In your fork, open **Settings** **(1)**, then **Rulesets** **(2)** in the sidebar (under **Rules** on some
   accounts), and click **New ruleset** **(3)**, then **New branch ruleset** **(4)**.

    ![The Rulesets settings of the fork, with the New ruleset menu open on New branch ruleset](../../_assets/annotated/web/rulesets.png)

2. Name it `main` **(5)**, set **Enforcement status** to **Active** **(6)**, and under **Target branches** click
   **Add target** **(7)** and pick **Include default branch**.

    ![The new branch ruleset form: the name main, the enforcement status Active, and the Default branch as target](../../_assets/annotated/web/ruleset-new.png)

3. Tick **Require status checks to pass** **(8)**, click **Add checks** **(9)**, type `MegaLinter` and select
   it **(10)**. Do the same with `Tests`.

    ![Require status checks to pass ticked, and the Add checks list showing MegaLinter for the search MegaLinter](../../_assets/annotated/web/ruleset-checks.png)

4. Click **Create**. GitHub may ask you to confirm your access first, with your password, a code or your phone.

#### Why

A ruleset is how a team says "this check is the gate". It works the same for you, your teammates and
their agents. A check is found by its name, which is the name of its job in the workflow.

#### You should now see

**Settings**, **Rulesets** lists `main` as Active.

### 2. Ship the feature with your agent

Goal: a feature the agent checks by itself, up to a green pull request.

#### Do

1. Start a **new session** of your agent in the clone: it reads `AGENTS.md` when a session starts.
2. Send **(1)**. The request does not mention MegaLinter:

    ```text title="Ask your agent"
    Let the Patchwork API accept an optional number of reviewers to suggest (default 3),
    with a test. Ship it in a pull request.
    ```

    The agent writes the change and its test, then runs MegaLinter on your machine **(2)**, because
    `AGENTS.md` asks for it:

    ![Claude Code says that the tests pass and MegaLinter is next, runs it natively, then checks whether the errors come from its files](../../_assets/annotated/agent/1-6-feature-native.png)

    It opens the pull request and reports what it checked **(3)**, then what is left of the accepted debt
    **(4)**. If it did not wait for CI, ask it to tell you when the checks are green:

    ![VS Code shows the new count parameter of scoring.py beside Claude Code's report: the change, its test, the errors it fixed, and the accepted debt left](../../_assets/annotated/agent/1-6-feature.png)

#### Why

You asked for a feature, not for a check: the repository asked for it. Every agent of the team now does the
same, whatever its brand and whoever writes the prompt.

#### You should now see

A pull request with the change and its test, and in the session of your agent, a MegaLinter run before the
pull request.

### 3. Review and merge

Goal: decide from the pull request alone, as a reviewer does.

#### Do

1. Open the pull request, and read the MegaLinter comment: the verdict **(5)**, then the linters with an
   accepted debt **(6)**.

    ![The MegaLinter comment of the feature pull request: Success with warnings, and a linter under its maximum of errors](../../_assets/annotated/web/pr-feature-comment.png)

2. When both checks are green, merge the pull request, and tell your agent: I merged it, go back to an up to
   date main.

#### Why

This is the process you will use every day: the agent writes, the native check answers in seconds, CI
confirms with every linter, the comment tells the reviewer, and the ruleset makes sure nothing skips the
last step. The debt of Lab 1.4 can not grow either: one more error in a linter with a threshold fails the
check.

#### You should now see

The pull request merged **(7)** with green **Tests** and **MegaLinter** checks. On a red check, the ruleset
marks the **MegaLinter** check **Required** **(8)** and the **Merge pull request** button stays grey **(9)**.

![The feature pull request, marked Merged](../../_assets/annotated/web/pr-feature-merged.png)

![The merge box of a pull request with a failing MegaLinter check marked Required, and a grey Merge pull request button](../../_assets/annotated/web/pr-mergebox-red.png)

## You finished Level 1

MegaLinter is part of the way Patchwork is delivered. Agents check their work on the machine, every pull
request shows the result to the team, and `main` only accepts green. Nothing is hidden: the rest is written
down as debt that can not grow. Level 2 pays that debt back, and tunes the setup.

## If it goes wrong

- **The agent did not run MegaLinter before the pull request**: check that you started a new session, and
  that `AGENTS.md` is merged on the branch you work from. Then ask "did you follow AGENTS.md?"
- **`MegaLinter` or `Tests` does not appear in Add checks**: GitHub only proposes checks that ran in the last days.
  Push any commit to a pull request to make it run, then try again
- **The Merge pull request button is green although MegaLinter failed**: the ruleset is not Active, or targets
  another branch

## Check your work

```text title="Ask your agent"
Check my work on Level 1:
npx -y github:oxsecurity/megalinter-training check --level 1
```

When every lab passes, claim your **MegaLinter Setup Basics** badge **(1)**:

```text title="Ask your agent"
Give me the link to claim my Level 1 badge:
npx -y github:oxsecurity/megalinter-training claim --level 1
```

The agent gives you the link of the claim form **(2)**:

![Claude Code runs the claim command, which prints the link of the claim form](../../_assets/annotated/agent/1-6-claim.png)

Open the link, pick **Level 1** **(3)** in the list, add your LinkedIn profile URL **(4)** if you want the badge
on it, tick the box under **About the badge** **(5)**, and click **Create** **(6)**. The audit answers in the
issue within a few minutes.

![The badge claim form on GitHub: the level list, your fork, the LinkedIn URL, the About the badge box and Create](../../_assets/annotated/web/claim-form.png)

## Go deeper

- [About rulesets](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets)
