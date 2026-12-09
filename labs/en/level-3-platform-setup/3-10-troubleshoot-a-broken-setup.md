---
id: lab-3-10
title: "Lab 3.10 - Troubleshoot a broken setup"
description: "A teammate's pull request breaks the MegaLinter setup. Find out why with your agent and repair it."
level: 3
lab: 10
lang: en
depends_on:
  variables: [EXTENDS, PYTHON_RUFF_CONFIG_FILE]
  runner_options: []
  skills: [megalinter-check, megalinter-setup]
  linters: [PYTHON_RUFF]
  reporters: []
  ci: [gitHubActions]
  docs: [config-file, config-linters]
  hooks: []
screenshots:
  - annotated/agent/3-10-why
  - annotated/agent/3-10-fix
---

# Lab 3.10 - Troubleshoot a broken setup

Setups break: a typo in a URL, a configuration file that was never committed. The skill is to read the
failure, find the cause, and repair it without throwing the teammate's intent away.

## The situation

Kwame opens a pull request on Patchwork: "I tuned our MegaLinter setup to make the CI faster, copying
what we do on the CLI. Should be safe." MegaLinter fails before linting anything.

## Before you start

- Lab 3.1 is done: Patchwork extends the shared configuration

## Steps

### 1. Receive Kwame's pull request

Goal: the broken pull request open in your fork.

#### Do

1. Send:

    ```text title="Ask your agent"
    Open Kwame's pull request for Lab 3.10 with the course CLI:
    npx -y github:oxsecurity/megalinter-training teammate 3.10
    ```

#### You should now see

A pull request "Make MegaLinter faster on the CI" whose MegaLinter check fails.

### 2. Diagnose

Goal: the causes, named, before any change.

#### Do

1. Send:

    ```text title="Ask your agent"
    Why does MegaLinter fail on Kwame's pull request? Name every cause and what Kwame
    probably meant. Change nothing yet.
    ```

#### Why

The log of a broken setup names the problem, but not always where it comes from. Asking what Kwame
meant keeps his intent: the fix may be to complete his change rather than revert it.

#### You should now see

Two problems. `EXTENDS` points to a file that does not exist in the configuration repository: MegaLinter
stops before any linter runs. `PYTHON_RUFF_CONFIG_FILE` names a configuration file that was never
committed: it fails silently, ruff runs with its own default rules. The agent names
the missing URL **(1)**, the missing file **(2)**, and may add what the broken `EXTENDS` also drops:
everything the shared configuration provides **(3)**.

![The agent's diagnosis of Kwame's pull request: the EXTENDS URL returns 404, the ruff configuration file does not exist, and the shared settings the change drops](../../_assets/annotated/agent/3-10-why.png)

### 3. Repair and merge

Goal: Kwame's pull request green, or replaced by a working one.

#### Do

1. Decide with your agent: restore the shared configuration URL, and either add the ruff configuration
   Kwame meant to share or drop that line. Send your decision with the prompt **(4)**, for example
   `Restore the shared configuration URL, and drop the PYTHON_RUFF_CONFIG_FILE line.` on the line before:

    ```text title="Ask your agent"
    Repair Kwame's branch as we decided, and get it green.
    ```

2. Merge it. When the repair brings back `main`'s file exactly, the pull request has no change left:
   GitHub still merges it, and its green run is what the check reads.

#### You should now see

Kwame's pull request merged, green, and `main` still extending the shared configuration. The agent tells
what it restored and that the checks pass **(5)**. When the repair undoes both changes, the pull request
changes nothing: your agent may offer to close it with a note to Kwame instead, which is fine too:

![The agent's report after repairing Kwame's branch: EXTENDS back to the shared configuration, the ruff line gone, both MegaLinter checks green](../../_assets/annotated/agent/3-10-fix.png)

## If it goes wrong

- **The agent says the pull request can not be merged because it has no change left**: merge it
  anyway, GitHub accepts it and the lab needs a green merged repair
- **The agent reverts the whole change**: that works, but ask what Kwame wanted first. A good review
  keeps the useful part
- **MegaLinter still fails after the repair**: the configuration is read from `main` of the
  configuration repository. Check the URL loads in your browser

## Check your work

```text title="Ask your agent"
Check my work on Lab 3.10 with the course CLI:
npx -y github:oxsecurity/megalinter-training check --lab 3.10
```

## Go deeper

- [Configuration file](https://megalinter.io/latest/config-file/)
- [Configure linters](https://megalinter.io/latest/config-linters/)
