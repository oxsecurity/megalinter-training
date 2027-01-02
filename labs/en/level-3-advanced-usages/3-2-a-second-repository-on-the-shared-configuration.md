---
id: lab-3-2
title: "Lab 3.2 - A second repository on the shared configuration"
description: "Bring the Patchwork command-line client into its own repository and let your agent set MegaLinter up there, on the shared configuration."
level: 3
lab: 2
lang: en
depends_on:
  variables: [EXTENDS, MEGALINTER_VERSION]
  runner_options: [--install, --setup-ci, --flavor]
  skills: [megalinter-setup]
  linters: []
  reporters: []
  ci: [gitHubActions]
  docs: [install-github, flavors, config-variables]
  hooks: []
screenshots:
  - annotated/agent/3-2-setup
  - annotated/agent/3-2-where
---

# Lab 3.2 - A second repository on the shared configuration

A platform is many repositories, owned by different teams. This lab brings the second one, the
Patchwork command-line client, onto the shared configuration of Lab 3.1: same rules, one file to
maintain, and only what is specific to the CLI in its own repository.

!!! info "When you need this"

    When a second repository joins the ones MegaLinter already checks, and nobody wants two standards.

## The situation

Kwame's team, in another office, keeps the Patchwork command-line client in its own repository and
reviews its own pull requests. "Same rules as Patchwork, please, we do not want two standards. But our
code is JavaScript only: no need to pull every linter on each run."

## Before you start

- Lab 3.1 is done: `megalinter-training-config` holds `mega-linter-base.yml`

## Steps

### 1. Create the repository

Goal: `megalinter-training-cli` on GitHub, with the CLI code.

#### Do

1. Send:

    ```text title="Ask your agent"
    Next to my Patchwork clone, scaffold the CLI project with the course CLI
    (npx -y github:oxsecurity/megalinter-training scaffold cli megalinter-training-cli)
    and publish it as a public GitHub repository.
    ```

<details markdown="1"><summary>Under the hood: what the agent ran</summary>

```text title="What the agent ran"
npx -y github:oxsecurity/megalinter-training scaffold cli megalinter-training-cli
gh repo create megalinter-training-cli --public --source megalinter-training-cli --push
```

</details>

#### You should now see

`https://github.com/<you>/megalinter-training-cli`, public, with `bin/`, `lib/` and the README.

### 2. Set MegaLinter up on the shared configuration

Goal: a GitHub Actions workflow running MegaLinter on the CLI, extending the shared configuration.

#### Do

1. Send **(1)**:

    ```text title="Ask your agent"
    Set MegaLinter up on megalinter-training-cli with the beta version, extending our
    shared mega-linter-base.yml. Do not fix the findings yet.
    ```

2. The `megalinter-setup` skill analyzes the project, then asks you:
    - **Where MegaLinter runs**: **CI only**. Kwame's team wants no native linters on this project
    - **MegaLinter badge in the README**: **No badge**, as in Lab 1.3
    - **Create a pull request or run MegaLinter locally**: **Create a pull request**

    The agent may decide where MegaLinter runs from your prompt, and ask about the pull request in a
    sentence at the end of its answer: answer it the same way, `Yes, open the pull request.`

#### Why

The skill picks the flavor from the languages of the project, runs the installer, then replaces the
shared settings of the starting `.mega-linter.yml` with `EXTENDS`. You only gave what it can not guess:
the version, and the file to extend. MegaLinter reads the shared file over HTTPS at the start of each
run, so a change in `megalinter-training-config` reaches every repository at its next run, with no pull
request in each of them. A flavor is a smaller MegaLinter image holding the linters of a few languages:
the `javascript` flavor starts faster than the full image and still runs the YAML and Markdown linters.

<details markdown="1"><summary>Under the hood: what the agent ran and wrote</summary>

```text title="What the agent ran"
npx mega-linter-runner@beta --install --no-prompt --flavor javascript --setup-ci gitHubActions \
  --setup-default-branch main --release beta
gh pr create --fill
```

```yaml title="Config"
EXTENDS: https://raw.githubusercontent.com/<you>/megalinter-training-config/main/mega-linter-base.yml
```

</details>

#### You should now see

The agent tells what it wrote in `.mega-linter.yml` **(2)**, on top of the shared file, and in the
workflow **(3)**, then offers to open the pull request **(4)**:

![Claude Code answers the setup prompt: what it wrote in .mega-linter.yml and in the workflow, then offers to open the pull request](../../_assets/annotated/agent/3-2-setup.png)

A pull request whose **MegaLinter** check failed: the CLI has findings, which Lab 3.3 fixes.

### 3. See where each setting comes from

Goal: you know which settings the CLI gets from the shared file, and which are its own.

#### Do

1. Send:

    ```text title="Ask your agent"
    Which MegaLinter settings of megalinter-training-cli come from mega-linter-base.yml,
    and which are its own? Change nothing.
    ```

#### Why

`EXTENDS` is read first, then the local file: a local value replaces the shared one, and a list is
replaced, not merged, unless it is named in `CONFIG_PROPERTIES_TO_APPEND`. Knowing which file holds a
setting tells you where to change it: in the shared file for every repository, locally for one.

#### You should now see

A short answer: the reporters and the other shared settings come from the shared file, the flavor and the CLI's own
choices from its `.mega-linter.yml`. With the CLI's file open beside it, `EXTENDS` **(5)**, the agent
lists what is inherited **(6)**, what both files set **(7)**, and what is the CLI's own **(8)**:

![VS Code shows the CLI's .mega-linter.yml starting with EXTENDS, beside the agent's lists of inherited, repeated and own settings](../../_assets/annotated/agent/3-2-where.png)

## If it goes wrong

- **The MegaLinter check does not start**: the workflow is on the branch of the pull request only if it
  was committed there. Ask your agent to check that `.github/workflows/mega-linter.yml` is in the pull
  request
- **The agent picks a flavor that lacks a linter you need**: ask it to compare the flavor with the
  languages of the project
- **MegaLinter can not read the shared file**: the `EXTENDS` URL must be the raw URL of a public
  repository, starting with `https://raw.githubusercontent.com/`

## Check your work

```text title="Ask your agent"
Check my work on Lab 3.2 with the course CLI:
npx -y github:oxsecurity/megalinter-training check --lab 3.2
```

## Go deeper

- [Install in GitHub Actions](https://megalinter.io/latest/install-github/)
- [Flavors](https://megalinter.io/latest/flavors/)
- [EXTENDS and CONFIG_PROPERTIES_TO_APPEND](https://megalinter.io/latest/config-variables/)
