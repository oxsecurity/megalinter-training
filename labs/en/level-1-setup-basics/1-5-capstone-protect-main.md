---
id: lab-1-5
title: "Lab 1.5 - Capstone: protect main and ship a feature green"
description: "Require the MegaLinter check on main, then ship a small feature through a green pull request."
level: 1
lab: 5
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
  - annotated/agent/1-5-feature-native
  - annotated/agent/1-5-feature
  - annotated/web/pr-feature-merged
  - annotated/web/pr-mergebox-red
  - annotated/agent/1-5-claim
  - annotated/web/claim-form
---

# Lab 1.5 - Capstone: protect main and ship a feature green

A check nobody is required to pass is a suggestion. This lab makes MegaLinter a gate on `main`, then
proves it works with a real change, from request to merge.

## The situation

Maya asks for a small feature: the API should accept the number of reviewers to suggest, instead of
always three. Before writing it, you make sure no change reaches `main` without MegaLinter.

## Before you start

- Lab 1.4 is done: `main` has the MegaLinter setup and is green

## Steps

### 1. Require the MegaLinter check on main

Goal: GitHub refuses to merge a pull request whose MegaLinter check failed.

#### Do

1. In your fork, open **Settings** **(1)**, then **Rulesets** **(2)** in the sidebar (under **Rules** on some
   accounts), and click **New ruleset** **(3)**, then **New branch ruleset** **(4)**.

    ![The Rulesets settings of the fork, with the New ruleset menu open on New branch ruleset](../../_assets/annotated/web/rulesets.png)

2. Name it `main` **(5)**, set **Enforcement status** to **Active** **(6)**, and under **Target branches** click
   **Add target** **(7)** and pick **Include default branch**.

    ![The new branch ruleset form: the name main, the enforcement status Active, and the Default branch as target](../../_assets/annotated/web/ruleset-new.png)

3. Tick **Require status checks to pass** **(8)**, click **Add checks** **(9)**, type `MegaLinter` and select
   it **(10)**.

    ![Require status checks to pass ticked, and the Add checks list showing MegaLinter for the search MegaLinter](../../_assets/annotated/web/ruleset-checks.png)

4. Click **Create**.

#### Why

A ruleset is how a team says "this check is the gate". It works the same for you, your teammates and
their agents. The check is found by its name, `MegaLinter`, which is the name of the job in your
workflow.

#### You should now see

**Settings**, **Rulesets** lists `main` as Active.

### 2. Ship the feature with your agent

Goal: a feature merged through a green pull request.

#### Do

1. Send **(1)**:

    ```text title="Ask your agent"
    Let the Patchwork API accept an optional number of reviewers to suggest (default 3),
    with a test. Check it with MegaLinter on my machine, ship it in a pull request, and
    tell me when MegaLinter is green.
    ```

    The agent writes the change and its test, then runs the native check through a runner sub-agent
    **(2)**:

    ![Claude Code writes the change and its tests, then runs MegaLinter natively through a runner sub-agent](../../_assets/annotated/agent/1-5-feature-native.png)

    It opens the pull request, and a watcher sub-agent follows CI until the agent reports it green **(3)**,
    with the accepted debt unchanged **(4)**:

    ![VS Code shows the new count parameter of scoring.py beside Claude Code's report: MegaLinter green on the pull request, the debt unchanged](../../_assets/annotated/agent/1-5-feature.png)

2. When the check is green, merge the pull request.

#### Why

This is the loop you will use every day: the agent writes, the native check answers in seconds, CI
confirms with every linter, the ruleset makes sure nothing skips the last step. The debt you accepted in
Lab 1.4 can not grow either: one more error in a linter with a threshold fails the check.

#### You should now see

The pull request merged **(5)** with a green **MegaLinter** check. On a red check, the ruleset marks the
**MegaLinter** check **Required** **(6)** and the **Merge pull request** button stays grey **(7)**.

![The feature pull request, marked Merged](../../_assets/annotated/web/pr-feature-merged.png)

![The merge box of a pull request with a failing MegaLinter check marked Required, and a grey Merge pull request button](../../_assets/annotated/web/pr-mergebox-red.png)

## You finished Level 1

You set MegaLinter up in CI and natively with your agent, reached a green baseline without hiding
anything, accepted the rest as debt that can not grow, and made MegaLinter the gate of `main`. Level 2
pays that debt back.

## If it goes wrong

- **`MegaLinter` does not appear in Add checks**: GitHub only proposes checks that ran in the last days.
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

![Claude Code runs the claim command, which prints the link of the claim form](../../_assets/annotated/agent/1-5-claim.png)

Open the link, pick **Level 1** **(3)** in the list, add your LinkedIn profile URL **(4)** if you want the badge
on it, tick the box under **About the badge** **(5)**, and click **Create** **(6)**. The audit answers in the
issue within a few minutes.

![The badge claim form on GitHub: the level list, your fork, the LinkedIn URL, the About the badge box and Create](../../_assets/annotated/web/claim-form.png)

## Go deeper

- [About rulesets](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets)
