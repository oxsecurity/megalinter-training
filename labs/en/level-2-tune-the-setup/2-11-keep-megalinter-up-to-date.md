---
id: lab-2-11
title: "Lab 2.11 - Keep MegaLinter up to date"
description: "Let Dependabot or Renovate propose MegaLinter updates, and upgrade with your agent."
level: 2
lab: 11
lang: en
depends_on:
  variables: [MEGALINTER_VERSION]
  runner_options: [--upgrade]
  skills: [megalinter-setup]
  linters: []
  reporters: []
  ci: [gitHubActions]
  docs: [install-version]
  hooks: []
screenshots:
  - annotated/agent/2-11-dep
  - annotated/agent/2-11-up
---

# Lab 2.11 - Keep MegaLinter up to date

Linters improve every week: new rules, fewer false positives, security fixes. A setup that never moves
falls behind quietly. This lab makes updates arrive as pull requests, and shows how the agent upgrades
a setup when a major version lands.

## The situation

Kwame's team found a MegaLinter two years old in one of its repositories: it missed the rules everybody
else had. Maya wants Patchwork to get its updates without anyone remembering to.

## Before you start

- Lab 2.10 is done

## Steps

### 1. Turn on automatic updates

Goal: a pull request each time an action of the workflows has a new version.

#### Do

1. Send:

    ```text title="Ask your agent"
    Have Dependabot propose weekly updates of Patchwork's GitHub Actions, in a pull
    request. Keep MegaLinter on the beta, and tell me if Dependabot updates it.
    ```

2. Merge it, and tell your agent: I merged it, go back to an up to date main.

#### Why

Dependabot and Renovate read the workflows and propose a pull request per new version. Your MegaLinter
check runs on that pull request, so you see whether the new version finds something new before
merging. The update reaches CI only: the git hooks of your machine keep the version they were installed
with, until the upgrade of step 2.

#### You should now see

`.github/dependabot.yml` on `main` (or a Renovate configuration if you prefer it) **(1)**. The agent
tells you that MegaLinter itself is not covered while the course uses the beta: `beta` is not a version that
Dependabot can follow **(2)**:

![VS Code shows .github/dependabot.yml with its weekly schedule, beside the agent's note on the beta](../../_assets/annotated/agent/2-11-dep.png)

On a fork, Dependabot may be off: check it in **Insights > Dependency graph > Dependabot**.

### 2. Upgrade with the agent

Goal: an upgrade pull request, made by the skill.

#### Do

1. Send:

    ```text title="Ask your agent"
    Upgrade MegaLinter on Patchwork, in a pull request whose title names MegaLinter.
    ```

2. The `megalinter-setup` skill runs in upgrade mode, and may ask you:
    - **How the MegaLinter skills were installed**: **committed in the repository**, in Lab 1.5
    - **A customization of yours conflicts with the new template**: keep yours
    - **MegaLinter badge in the README**: **No badge**, as in Lab 1.3. The skill may ask even when there is
      nothing to upgrade
    - **Create a pull request or run MegaLinter locally**: **Create a pull request**

3. Merge it when it is green. If the agent finds nothing to upgrade, there is nothing to merge.
   After the merge, tell your agent to go back to an up to date `main`

#### Why

A major version can change templates, defaults and variable names. Upgrade mode runs the official
upgrader, re-applies your customizations, and refreshes the skills and the git hooks, which a version bump
alone does not do.

#### You should now see

A merged pull request upgrading MegaLinter. If nothing needed upgrading, the agent says so after your
prompt **(3)**, with what it checked **(4)**, and opens no pull request: that is a correct outcome too.
Patchwork uses the beta, which moves by itself: each CI run downloads the latest one **(5)**.

![The agent's answer to the upgrade: nothing to upgrade in Patchwork, what it checked, and why the beta moves by itself](../../_assets/annotated/agent/2-11-up.png)

## If it goes wrong

- **Dependabot proposes nothing for MegaLinter**: Dependabot follows version tags, and `@beta` is a
  moving branch it never updates. Once v11 is released, pin `v11` and Dependabot follows its updates
- **The agent replaces the beta with a released version**, so that Dependabot can update it: refuse. The course
  needs the beta until v11 is released

## Check your work

```text title="Ask your agent"
Check my work on Lab 2.11 with the course CLI:
npx -y github:oxsecurity/megalinter-training check --lab 2.11
```

## Go deeper

- [Choose a MegaLinter version](https://megalinter.io/latest/install-version/)
