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

1. Send:

    ```text title="Ask your agent"
    Use the megalinter-setup skill to add the MegaLinter native pre-commit hooks to this
    repository: lint the committed files on each commit, and run the full native check
    on push. Install pre-commit with uv, install the hooks in my clone, and install the
    native linters they need. Open a pull request with the configuration.
    ```

#### Why

`megalinter-native-incremental` lints the files of the commit with the linters of `NATIVE_LINTERS`,
applies their fixes, and blocks the commit on an error. `megalinter-native-full` also runs the linters
that scan the whole repository, on push. Both need no Docker. Each teammate runs `pre-commit install`
once in their clone.

<details markdown="1"><summary>Under the hood: what the agent ran</summary>

```text title="What the agent ran"
uv tool install pre-commit
pre-commit install --hook-type pre-commit --hook-type pre-push
npx mega-linter-runner@beta --install-linters
```

```yaml title="Config"
repos:
  - repo: https://github.com/oxsecurity/megalinter
    rev: main # until v11 is released, then the v11 tag
    hooks:
      - id: megalinter-native-incremental
        stages: [pre-commit]
      - id: megalinter-native-full
        stages: [pre-push]
```

</details>

#### You should now see

A pull request adding `.pre-commit-config.yaml`, and `pre-commit` installed in your clone.

### 2. Watch the hook refuse a bad commit

Goal: see the hook work, once, for real.

#### Do

1. Send:

    ```text title="Ask your agent"
    On the branch of the pull request, add a shell script scripts/hello.sh that prints
    its first argument without quotes (echo $1), and try to commit it. Show me what the hook says, then fix the
    script and commit again.
    ```

#### Why

A hook you have never seen fail is a hook you do not trust. This one runs shellcheck on the new script
and refuses the commit, in seconds, before anything reaches CI.

#### You should now see

A first commit refused with a shellcheck finding, then a second commit accepted.

### 3. Merge

Goal: the hooks configuration on `main`.

#### Do

1. Ask your agent to push, watch the pull request until it is green, then merge it.

#### You should now see

`.pre-commit-config.yaml` on `main`.

## If it goes wrong

- **The hook says a linter is not installed**: hooks can not ask questions, so the linters are installed
  beforehand. Ask your agent to run `--install-linters` again
- **`rev: main` worries you**: it is right while v11 is in beta. Once v11 is released, pin the `v11`
  tag. Lab 3.12 automates that kind of update

## Check your work

```text title="Ask your agent"
Check my work on Lab 2.8 with the course CLI:
npx -y github:oxsecurity/megalinter-training check --lab 2.8
```

## Go deeper

- [Native mode pre-commit hooks](https://megalinter.io/beta/install-native/#pre-commit-hook)
- [pre-commit](https://pre-commit.com/)
