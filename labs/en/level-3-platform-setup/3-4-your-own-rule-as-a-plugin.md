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
---

# Lab 3.4 - Your own rule as a MegaLinter plugin

Some rules belong to your team alone. A MegaLinter plugin adds a linter of your own, described in the
same format as the built-in ones, and every repository that lists it runs it.

## The situation

The hackathon left `HACKATHON-TODO` comments where the team cut corners. Maya wants none of them on
`main` ever again, in any repository: a team rule, enforced like any other.

## Before you start

- Lab 3.1 is done: the configuration repository exists

## Steps

### 1. Write the plugin

Goal: a plugin descriptor in the configuration repository.

#### Do

1. Send:

    ```text title="Ask your agent"
    Following https://megalinter.io/latest/plugins/ and every requirement of that page,
    write in megalinter-training-config a plugin mega-linter-plugin-hackathon whose linter
    reports each HACKATHON-TODO line with grep. Push it.
    ```

#### Why

A plugin is a descriptor, the YAML format of every built-in MegaLinter linter. Its URL must contain
`mega-linter-plugin-<name>/` and its file must end with `.megalinter-descriptor.yml`. Using a tool that
is already in the image avoids any install step.

#### You should now see

`mega-linter-plugin-hackathon/hackathon.megalinter-descriptor.yml` (or a similar name) in the
configuration repository.

### 2. Use it in every repository

Goal: the plugin runs on Patchwork.

#### Do

1. Send:

    ```text title="Ask your agent"
    List the plugin in PLUGINS of the shared mega-linter-base.yml, then open a Patchwork
    pull request and show me what it reports.
    ```

#### Why

Listing the plugin in the shared configuration activates it for every repository that extends it, at
once.

#### You should now see

A red MegaLinter check on the pull request, with your linter reporting the `HACKATHON-TODO` lines.

### 3. Fix what it found

Goal: no hackathon shortcut left.

#### Do

1. Send:

    ```text title="Ask your agent"
    Resolve every HACKATHON-TODO on that branch, for real or as a tracked issue of my fork,
    and get the pull request green.
    ```

2. Merge it.

#### You should now see

The pull request merged, green, and no `HACKATHON-TODO` left on `main`.

## If it goes wrong

- **"Plugin descriptor not found" or a URL error**: the URL must be the raw one
  (`raw.githubusercontent.com`), and contain `mega-linter-plugin-`
- **The linter passes when it should fail**: `grep` returns 0 when it finds something. Ask your agent to
  invert the exit code, or to use `awk` with an explicit exit

## Check your work

```text title="Ask your agent"
Check my work on Lab 3.4 with the course CLI:
npx -y github:oxsecurity/megalinter-training check --lab 3.4
```

## Go deeper

- [Plugins](https://megalinter.io/latest/plugins/) and the plugins catalog
- [Descriptor schema](https://megalinter.io/latest/descriptor-schema/)
