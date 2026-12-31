---
id: lab-2-12
title: "Lab 2.12 - Troubleshoot a broken setup"
description: "A teammate's pull request breaks the MegaLinter setup. Find out why with your agent and repair it."
level: 2
lab: 12
lang: en
depends_on:
  variables: [EXTENDS, PYTHON_RUFF_CONFIG_FILE, LINTER_TIMEOUT_SECONDS]
  runner_options: []
  skills: [megalinter-check, megalinter-setup]
  linters: [PYTHON_RUFF]
  reporters: []
  ci: [gitHubActions]
  docs: [config-file, config-linters]
  hooks: []
screenshots:
  - annotated/agent/2-12-why
  - annotated/agent/2-12-fix
---

# Lab 2.12 - Troubleshoot a broken setup

Setups break: a typo in a URL, a configuration file that was never committed. The skill is to read the
failure, find the cause, and repair it without throwing the teammate's intent away.

## The situation

Kwame, whose team works on another Patchwork repository, opens a pull request: "I tuned our MegaLinter
setup to make the CI faster, copying what we do on our side. Should be safe." MegaLinter fails before
linting anything.

## Before you start

- Lab 2.11 is done, and `main` is green

## Steps

### 1. Receive Kwame's pull request

Goal: the broken pull request open in your fork.

#### Do

1. Send:

    ```text title="Ask your agent"
    Open Kwame's pull request for Lab 2.12 with the course CLI:
    npx -y github:oxsecurity/megalinter-training teammate 2.12
    ```

#### You should now see

A pull request "Make MegaLinter faster on the CI" whose MegaLinter check fails.

### 2. Diagnose

Goal: the causes, named, before any change.

#### Do

1. Send:

    ```text title="Ask your agent"
    Why does MegaLinter fail on Kwame's pull request? Check each setting in the
    documentation, and say what Kwame probably meant. Change nothing yet.
    ```

#### Why

The log of a broken setup names the problem, but not always where it comes from. Asking what Kwame
meant keeps his intent: the fix may be to complete his change rather than revert it.

#### You should now see

Two problems, and a change worth keeping:

- **`EXTENDS`** **(1)** loads a configuration from a URL, and nothing is there: MegaLinter stops before any
  linter runs
- **`PYTHON_RUFF_CONFIG_FILE`** **(2)** names a file that was never committed. This one does not fail the run:
  ruff uses its own default rules, and only a warning in the log says so. You do not see it yet, as `EXTENDS`
  stops MegaLinter first
- **`LINTER_TIMEOUT_SECONDS: 180`** **(3)** is valid. It makes no linter faster, but none can hold CI for more
  than three minutes: this is the useful part of the change

![The agent's diagnosis of Kwame's pull request: the EXTENDS URL returns 404, the ruff configuration file does not exist, and the timeout is valid](../../_assets/annotated/agent/2-12-why.png)

### 3. Repair and merge

Goal: Kwame's pull request green, or replaced by a working one.

#### Do

1. Decide what to keep, then send your decision **(4)**. For example:

    ```text title="Ask your agent"
    On Kwame's branch, keep the timeout, and drop the two settings that point to files
    that do not exist. Get it green.
    ```

2. Merge it, and tell your agent: I merged it, go back to an up to date main.

#### Why

`EXTENDS` is a good idea at the wrong time: one configuration shared by several repositories. Kwame wrote
the link before the file. You build it for real in Lab 3.1.

#### You should now see

Kwame's pull request merged, green, with his timeout. The agent tells what it removed and what it
kept **(5)**. If you decide to keep nothing, closing the pull request with a note to Kwame is fine too:

![The agent's report after repairing Kwame's branch: the two broken settings gone, the timeout kept](../../_assets/annotated/agent/2-12-fix.png)

## If it goes wrong

- **The agent reverts the whole change**: that works, but ask what Kwame wanted first. A good review
  keeps the useful part
- **The agent creates the missing files instead**: ask what they would contain. A file nobody asked for,
  written to make an error disappear, is one more thing to maintain

## Check your work

```text title="Ask your agent"
Check my work on Lab 2.12 with the course CLI:
npx -y github:oxsecurity/megalinter-training check --lab 2.12
```

## Go deeper

- [Configuration file](https://megalinter.io/latest/config-file/)
- [Configure linters](https://megalinter.io/latest/config-linters/)
