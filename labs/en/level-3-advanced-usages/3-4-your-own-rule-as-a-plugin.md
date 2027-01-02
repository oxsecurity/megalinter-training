---
id: lab-3-4
title: "Lab 3.4 - Your own rule as a MegaLinter plugin"
description: "Write a MegaLinter plugin that catches the hackathon shortcuts, share it, then fix what it finds."
level: 3
lab: 4
lang: en
depends_on:
  variables: [PLUGINS]
  runner_options: []
  skills: [megalinter-setup, megalinter-fix]
  linters: []
  reporters: []
  ci: [gitHubActions]
  docs: [plugins]
  hooks: []
screenshots:
  - annotated/agent/3-4-plugin
  - annotated/agent/3-4-reports
---

# Lab 3.4 - Your own rule as a MegaLinter plugin

Some rules belong to your team alone. A MegaLinter plugin adds a linter of your own, described in the
same format as the built-in ones, and every repository that lists it runs it.

!!! info "When you need this"

    When your team has a rule that no existing linter knows. Look first at the rules you can configure in the
    linters MegaLinter already has.

## The situation

The hackathon left `HACKATHON-TODO` notes where the team cut corners. Maya wants none of them on
`main` ever again, in any repository: a team rule, enforced like any other.

## Before you start

- Lab 3.1 is done: the configuration repository exists

## Steps

### 1. Write the plugin

Goal: a plugin descriptor in the configuration repository.

#### Do

1. Send:

    ```text title="Ask your agent"
    Following https://megalinter.io/beta/plugins/ and every requirement of that page,
    write in megalinter-training-config a plugin mega-linter-plugin-hackathon whose linter
    reports each HACKATHON-TODO line with grep, in every file (file_extensions: ["*"]).
    Merge it through a pull request.
    ```

2. If your agent asks to test the plugin with Docker and you do not have it, answer **skip it**: step 2 runs the
   plugin in CI.

#### Why

A plugin is a descriptor, the YAML format of every built-in MegaLinter linter. Its URL must contain
`mega-linter-plugin-<name>/` and its file must end with `.megalinter-descriptor.yml`. Using a tool that
is already in the image avoids any install step.

#### You should now see

`mega-linter-plugin-hackathon/hackathon.megalinter-descriptor.yml` (or a similar name) in the
configuration repository. The plugin has its own `descriptor_id` **(1)**, and the agent wraps `grep` so
that a match fails the linter **(2)**. It explains why **(3)**:

![VS Code shows the plugin descriptor, its descriptor_id and the wrapper around grep, beside the agent's explanation of the inverted exit code](../../_assets/annotated/agent/3-4-plugin.png)

### 2. Use it in every repository

Goal: the plugin runs on Patchwork.

#### Do

1. Send:

    ```text title="Ask your agent"
    List the mega-linter-plugin-hackathon plugin of megalinter-training-config in PLUGINS of
    the shared mega-linter-base.yml, through a pull request that you merge. Then re-run the
    last MegaLinter run of Patchwork's main and show me what the plugin reports.
    ```

#### Why

Listing the plugin in the shared configuration activates it for every repository that extends it, at
once. MegaLinter reads the shared file at the start of each run, so re-running the last run of `main`
is enough to see the plugin, with no change in Patchwork. On `main`, MegaLinter lints the whole
repository; a pull request would only lint the files it changes (Lab 2.6).

#### You should now see

The re-run of `main` red, because of your linter. It reports the `HACKATHON-TODO` lines of
`docs/hackathon.md` **(4)** **(5)**, real findings that step 3 resolves **(6)**:

![VS Code shows docs/hackathon.md beside the agent's report: the plugin linted every file and found two HACKATHON-TODO lines, which are real findings](../../_assets/annotated/agent/3-4-reports.png)

### 3. Fix what it found

Goal: no hackathon shortcut left.

#### Do

1. Send:

    ```text title="Ask your agent"
    Resolve every HACKATHON-TODO of Patchwork, for real or as a tracked issue of my fork, in a
    pull request, and get it green.
    ```

2. Merge it.

#### You should now see

The pull request merged, green, and no `HACKATHON-TODO` left on `main`.

## If it goes wrong

- **The agent leaves the plugin on a branch**: MegaLinter reads it from `main`. Ask your agent to merge it
- **cspell fails too, on files it did not check before**: it checks every file that the other linters check, and
  your plugin takes them all. Add the real words to `.cspell.json`, in the pull request of step 3
- **The linter lints 0 files** (`has no file to lint` in the log): `lint_all_files: true` keeps a linter
  active, it does not give it files. Ask your agent for `file_extensions: ["*"]` in the descriptor
- **Issues are disabled on your fork**: GitHub turns them off on forks. Turn them on in **Settings**,
  **General**, **Features**, **Issues**, or resolve each shortcut for real
- **`[Plugins] Unable to load remote plugin`**: the URL must be the raw one
  (`raw.githubusercontent.com`), and contain `mega-linter-plugin-`
- **The linter passes when it should fail**: `grep` returns 0 when it finds something. Ask your agent to
  invert the exit code, or to use `awk` with an explicit exit

## Check your work

```text title="Ask your agent"
Check my work on Lab 3.4 with the course CLI:
npx -y github:oxsecurity/megalinter-training check --lab 3.4
```

## Go deeper

- [Plugins](https://megalinter.io/beta/plugins/) and the plugins catalog
- [Descriptor schema](https://megalinter.io/latest/descriptor-schema/)
