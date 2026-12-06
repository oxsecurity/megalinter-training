---
id: lab-3-5
title: "Lab 3.5 - Pre and post commands"
description: "Prepare the workspace before the linters run and act after they ran, with PRE_COMMANDS and POST_COMMANDS."
level: 3
lab: 5
lang: en
depends_on:
  variables: [PRE_COMMANDS, POST_COMMANDS]
  runner_options: []
  skills: [megalinter-setup]
  linters: [PYTHON_MYPY]
  reporters: []
  ci: [gitHubActions]
  docs: [config-precommands, config-postcommands]
  hooks: []
---

# Lab 3.5 - Pre and post commands

Some linters need the project prepared first: dependencies installed, a file generated. Some teams want
something done after the linters ran. `PRE_COMMANDS` and `POST_COMMANDS` run commands around the
linters, inside the MegaLinter run.

## The situation

mypy checks Patchwork's API, but it can not see the types of `requests` and `PyYAML` because they are
not installed where it runs, so it skips what it can not resolve. Maya also wants every run to leave a
one-line summary in the job log.

## Before you start

- Lab 3.4 is done

## Steps

### 1. Install the API dependencies before the linters

Goal: mypy sees the real types of the dependencies.

#### Do

1. Send:

    ```text title="Ask your agent"
    Following https://megalinter.io/latest/config-precommands/, make mypy see the types of
    the API dependencies (api/requirements.txt, and the stubs of requests and PyYAML) with
    a PRE_COMMANDS entry. Explain where it runs.
    ```

#### Why

A pre-command runs in the MegaLinter container before any linter. Its `venv` option runs it inside the
virtual environment of a given Python linter, so the packages are visible to that linter only. Use it
for what the linters need, never for a full build.

#### You should now see

A `PRE_COMMANDS` entry with its `command`, and an explanation of `venv` and `continue_if_failed`.

### 2. Add a post-command

Goal: something useful after the linters ran.

#### Do

1. Send:

    ```text title="Ask your agent"
    Add a POST_COMMANDS entry printing a one-line summary of the run, and get both changes
    green in a pull request.
    ```

2. Merge it.

#### Why

Post-commands run after the linters, before the reporters finish: a good place for a notification, a
summary, or cleaning up what a pre-command created.

#### You should now see

In the MegaLinter job log, the pre-command before the linters and your summary at the end, and the
pull request merged green.

## If it goes wrong

- **The pre-command fails and MegaLinter stops**: `continue_if_failed: false` makes it stop on purpose.
  Read the command's output in the log
- **mypy now reports new errors**: it sees more types, so it finds more. Fix them: they are real

## Check your work

```text title="Ask your agent"
Check my work on Lab 3.5 with the course CLI:
npx -y github:oxsecurity/megalinter-training check --lab 3.5
```

## Go deeper

- [Pre-commands](https://megalinter.io/latest/config-precommands/) and [post-commands](https://megalinter.io/latest/config-postcommands/)
