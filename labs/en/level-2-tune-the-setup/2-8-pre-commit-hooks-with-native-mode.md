---
id: lab-2-8
title: "Lab 2.8 - Pre-commit hooks with native mode"
description: "Run MegaLinter natively on every commit with the pre-commit hooks, without Docker."
level: 2
lab: 8
lang: en
depends_on:
  variables: [NATIVE_LINTERS]
  runner_options: [--install-linters, --native]
  skills: [megalinter-setup#native-mode]
  linters: []
  reporters: []
  ci: []
  docs: [install-native]
  hooks: [megalinter-native-incremental, megalinter-native-full]
screenshots:
  - annotated/agent/2-8-hooks
  - annotated/agent/2-8-refused
  - annotated/web/pr-hooks-green
---

# Lab 2.8 - Pre-commit hooks with native mode

The fastest feedback is the one you get before the commit exists. Native mode makes MegaLinter fast
enough to run on each commit, through the pre-commit framework.

## The situation

Aiko pushed three commits in a row to fix the formatting MegaLinter reported in CI. Each round trip
took minutes. Maya asks for the check to happen at commit time, on everyone's machine.

## Before you start

- Lab 2.7 is done
- Python's `pre-commit` will be installed by your agent with `uv`

## Steps

### 1. Add the hooks

Goal: a committed `.pre-commit-config.yaml` with the native MegaLinter hooks.

#### Do

1. Send **(1)**:

    ```text title="Ask your agent"
    Add MegaLinter pre-commit hooks to this repository, on commit and on push, in a pull request.
    ```

2. The `megalinter-setup` skill installs `pre-commit` with `uv` when it is missing, then the hooks in your
   clone. Without "on commit and on push" in your prompt, it asks when the hooks run: answer
   **On commit and push**.

#### Why

`megalinter-native-incremental` lints the files of the commit with the linters of `NATIVE_LINTERS`,
applies their fixes, and blocks the commit on an error. `megalinter-native-full` runs on push: it lints the
files of the push, and also runs the linters that scan the whole repository, such as the secret scanners.
Both need no Docker. Each teammate runs `pre-commit install` once in their clone.

Until a MegaLinter release ships these hooks (v11), the skill writes them as local hooks calling
`mega-linter-runner@beta`, never `rev: main`, a reference that moves under you.

<details markdown="1"><summary>Under the hood: what the agent ran</summary>

```text title="What the agent ran"
uv tool install pre-commit
pre-commit validate-config
pre-commit install --hook-type pre-commit --hook-type pre-push
```

```yaml title="Config"
repos:
  - repo: local
    hooks:
      - id: megalinter-native-incremental
        name: MegaLinter native (files of the commit)
        entry: npx --yes mega-linter-runner@beta --native --fix --env CLEAR_REPORT_FOLDER=true --env LOG_LEVEL=warning --filesonly
        language: system
        require_serial: true
        stages:
          - pre-commit
      - id: megalinter-native-full
        name: MegaLinter native
        entry: npx --yes mega-linter-runner@beta --native --fix --env CLEAR_REPORT_FOLDER=true --env LOG_LEVEL=warning
        language: system
        require_serial: true
        stages:
          - pre-push
```

</details>

#### You should now see

A pull request adding `.pre-commit-config.yaml` (and `megalinter-reports/` in `.gitignore`), and the
hooks installed in your clone. The agent sums them up **(7)** and gives the command each teammate runs once
**(8)**.

The keys to read:

- **`repo: local`** **(2)**: the hooks run commands of your machine, written in this file, instead of
  hooks downloaded from a repository at a `rev`
- **`entry: npx --yes mega-linter-runner@beta --native --fix ...`** **(3)**: the command each hook runs.
  `--native` runs the linters of `NATIVE_LINTERS` without Docker, `--fix` applies their fixes
- **`--filesonly`**, at the end of the first `entry`: skips the linters that scan the whole repository, so
  a commit is checked in seconds. pre-commit passes the files of the commit to the command
- **`require_serial: true`** **(4)**: pre-commit runs MegaLinter once with every file, instead of several
  runs in parallel
- **`stages: [pre-commit]`** **(5)** and **`stages: [pre-push]`** **(6)**: when each hook runs, on
  `git commit` or on `git push`

![VS Code shows .pre-commit-config.yaml with its two hooks, beside the agent's summary of when each runs](../../_assets/annotated/agent/2-8-hooks.png)

### 2. Watch the hook refuse a bad commit

Goal: see the hook work, once, for real.

#### Do

1. Send **(1)**:

    ```text title="Ask your agent"
    Add a script scripts/hello.sh that runs echo $1, and commit it. Show me what the
    hook says, then fix it and commit again.
    ```

#### Why

A hook you have never seen fail is a hook you do not trust. This one runs shellcheck on the new script
and refuses the commit, in seconds, before anything reaches CI.

The hook sees only the files of the commit. A new error in a linter that still has a threshold from Lab
1.4 may stay under it there, and CI, which counts the whole repository, refuses it: one more reason to
have paid the debt back.

#### You should now see

A first commit refused with a shellcheck finding **(2)**: the hook blocked the commit **(3)**. The agent
quotes the argument **(4)**, and the second commit passes the hook **(5)**.

![VS Code shows scripts/hello.sh with the quoted argument, beside the shellcheck finding that refused the first commit](../../_assets/annotated/agent/2-8-refused.png)

### 3. Merge

Goal: the hooks configuration on `main`.

#### Do

1. Send:

    ```text title="Ask your agent"
    Push, watch the pull request until it is green, then merge it.
    ```

    The push hook runs first, then the CI of the pull request. The hooks run the linters of
    `NATIVE_LINTERS` only: CI may still find something, such as cspell on the word `filesonly`, and the
    agent fixes it before merging.

#### You should now see

The MegaLinter comment of the pull request **(9)**, then `.pre-commit-config.yaml` on `main`.

![The MegaLinter comment of the hooks pull request](../../_assets/annotated/web/pr-hooks-green.png)

## If it goes wrong

- **The hook says a linter is not installed**: hooks can not ask questions, so the linters are installed
  beforehand. Ask your agent to run `--install-linters` again
- **A linter fails on your machine and passes in CI**, such as ty that can not find `requests`, or ESLint
  that can not load the packages `eslint.config.js` requires: the Docker image has them, your machine
  does not. Ask your agent to keep that linter in CI only, out of `NATIVE_LINTERS`. Commands of
  `PRE_COMMANDS` do not help: native mode skips the commands of the repository unless you trust it
- **cspell blocks the pull request on `filesonly`**: the word is an option of `mega-linter-runner`. The
  agent adds it to the words of `.cspell.json`
- **The agent writes `rev: main`**: refuse, it is a moving reference. Until v11 is released, the hooks
  are local hooks calling `mega-linter-runner@beta`; after it, they pin a release tag. Lab 3.12 automates
  that kind of update

## Check your work

```text title="Ask your agent"
Check my work on Lab 2.8:
npx -y github:oxsecurity/megalinter-training check --lab 2.8
```

## Go deeper

- [Native mode pre-commit hooks](https://megalinter.io/beta/install-native/#pre-commit-hook)
- [pre-commit](https://pre-commit.com/)
