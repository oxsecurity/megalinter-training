---
id: lab-3-12
title: "Lab 3.12 - Keep MegaLinter up to date"
description: "Let Dependabot or Renovate propose MegaLinter updates, and upgrade with your agent."
level: 3
lab: 12
lang: en
depends_on:
  variables: [MEGALINTER_VERSION]
  runner_options: [--upgrade]
  skills: [megalinter-setup]
  linters: []
  reporters: []
  ci: [gitHubActions]
  docs: [install-version]
  hooks: [megalinter-native-incremental]
screenshots:
  - annotated/agent/3-12-dep
  - annotated/agent/3-12-up
---

# Lab 3.12 - Keep MegaLinter up to date

Linters improve every week: new rules, fewer false positives, security fixes. A setup that never moves
falls behind quietly. This lab makes updates arrive as pull requests, and shows how the agent upgrades
a setup when a major version lands.

## The situation

Ravi found that `reviewer-stats` ran a MegaLinter two years old. Maya wants every repository to get
MegaLinter updates without anyone remembering to.

## Before you start

- Lab 3.11 is done

## Steps

### 1. Turn on automatic updates

Goal: a pull request each time MegaLinter (and the other actions) has a new version.

#### Do

1. Send:

    ```text title="Ask your agent"
    Have Dependabot propose weekly updates of Patchwork's GitHub Actions, MegaLinter
    included, in a pull request.
    ```

2. Merge it.

#### Why

Dependabot and Renovate read the workflows and propose a pull request per new version. Your MegaLinter
check runs on that pull request, so you see whether the new version finds something new before
merging. Dependabot does not update the `rev` of pre-commit hooks: Renovate does, or the upgrade of
step 2.

#### You should now see

`.github/dependabot.yml` on `main` (or a Renovate configuration if you prefer it) **(1)**. The agent may
add that MegaLinter itself is only partly covered: your flavor of Lab 3.6 has no version tags for
Dependabot to follow **(2)**. On a fork, check that Dependabot version updates are enabled **(3)**:

![VS Code shows .github/dependabot.yml with its weekly schedule and cooldown, beside the agent's notes on the custom flavor and on forks](../../_assets/annotated/agent/3-12-dep.png)

### 2. Upgrade with the agent

Goal: an upgrade pull request, made by the skill.

#### Do

1. Send:

    ```text title="Ask your agent"
    Upgrade MegaLinter on Patchwork, in a pull request whose title names MegaLinter.
    ```

2. The `megalinter-setup` skill runs in upgrade mode, and may ask you:
    - **How the MegaLinter skills were installed**: **as a plugin**, in Lab 1.1, unless you committed
      them in Lab 3.11
    - **A customization of yours conflicts with the new template**: keep yours
    - **Create a pull request or run MegaLinter locally**: **Create a pull request**

3. Merge it when it is green. If the agent finds nothing to upgrade, ask it instead to run the builder
   of your flavor repository: since Lab 3.6, that is how a newer MegaLinter reaches Patchwork

#### Why

A major version can change templates, defaults and variable names. Upgrade mode runs the official
upgrader, re-applies your customizations, and refreshes the skills and sub-agents, which a version bump
alone does not do.

#### You should now see

A merged pull request upgrading MegaLinter. If nothing needed upgrading, the agent says so after your
prompt **(4)**, with what it checked **(5)**, and opens no pull request: that is a correct outcome too.
Patchwork runs your flavor's image, which changes only when it is rebuilt: the agent tells how **(6)**.

![The agent's answer to the upgrade: nothing to upgrade in Patchwork, what it checked, and the command that rebuilds the flavor image](../../_assets/annotated/agent/3-12-up.png)

## If it goes wrong

- **Dependabot proposes nothing for MegaLinter**: Dependabot follows version tags, and `@beta` is a
  moving branch it never updates. Once v11 is released, pin `v11` and Dependabot follows its updates

## Check your work

```text title="Ask your agent"
Check my work on Lab 3.12 with the course CLI:
npx -y github:oxsecurity/megalinter-training check --lab 3.12
```

## Go deeper

- [Choose a MegaLinter version](https://megalinter.io/latest/install-version/)
