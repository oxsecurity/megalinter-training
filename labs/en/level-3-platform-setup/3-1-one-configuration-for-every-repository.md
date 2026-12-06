---
id: lab-3-1
title: "Lab 3.1 - One configuration for every repository"
description: "Move the shared settings to a configuration repository and extend it with EXTENDS."
level: 3
lab: 1
lang: en
depends_on:
  variables: [EXTENDS, CONFIG_PROPERTIES_TO_APPEND]
  runner_options: []
  skills: [megalinter-setup]
  linters: []
  reporters: []
  ci: [gitHubActions]
  docs: [config-variables, config-file]
  hooks: []
---

# Lab 3.1 - One configuration for every repository

Patchwork is about to have siblings: a command-line client and a legacy service. Copying the same
settings into each repository means fixing every copy forever. This lab puts the shared settings in one place.

## The situation

Maya made you the owner of code quality for every Patchwork repository. The platform team's rule is
"one source of truth": the exclusions, the reporters and the team's decisions live in a configuration
repository, and each project only says what is specific to it.

## Before you start

- Level 2 is done

## Steps

### 1. Create the configuration repository

Goal: a public `megalinter-training-config` repository holding the shared settings.

#### Do

1. Send:

    ```text title="Ask your agent"
    Create a public GitHub repository named megalinter-training-config under my account.
    Look at our .mega-linter.yml and move into a file mega-linter-base.yml of that
    repository the settings every Patchwork repository should share: reporters, apply
    fixes, the comments and reasons of our decisions, and the exclusions of generated and
    vendored folders. Keep in Patchwork what only applies to Patchwork. Push it to main.
    ```

#### Why

MegaLinter reads `EXTENDS` first, then the local file: local values win, and a list such as
`DISABLE_LINTERS` is replaced, not merged, unless it is named in `CONFIG_PROPERTIES_TO_APPEND`.
Only extend from repositories your organization owns: the extended file is merged into every run.

#### You should now see

`https://github.com/<you>/megalinter-training-config` with `mega-linter-base.yml`.

### 2. Extend it from Patchwork

Goal: Patchwork reads the shared settings.

#### Do

1. Send:

    ```text title="Ask your agent"
    On a new branch of Patchwork, make .mega-linter.yml extend the raw URL of
    mega-linter-base.yml in megalinter-training-config, and remove the settings that are
    now shared. Run a native check to confirm nothing changed in the results, then open a
    pull request and watch it until it is green.
    ```

2. Merge it.

<details markdown="1"><summary>Under the hood: what the agent wrote</summary>

```yaml title="Config"
EXTENDS: https://raw.githubusercontent.com/<you>/megalinter-training-config/main/mega-linter-base.yml
```

</details>

#### You should now see

A shorter `.mega-linter.yml` starting with `EXTENDS`, merged with a green check.

## If it goes wrong

- **The results change after the move**: a list was split between the two files and the local one now
  replaces the shared one. Ask your agent about `CONFIG_PROPERTIES_TO_APPEND`
- **MegaLinter can not read the URL**: the configuration repository is private. It must be public, or
  the run needs a token that can read it

## Check your work

```text title="Ask your agent"
Check my work on Lab 3.1 with the course CLI:
npx -y github:oxsecurity/megalinter-training check --lab 3.1
```

## Go deeper

- [EXTENDS and CONFIG_PROPERTIES_TO_APPEND](https://megalinter.io/latest/config-variables/)
