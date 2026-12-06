---
id: lab-2-1
title: "Lab 2.1 - The rest of the hackathon lands"
description: "A teammate opens a large pull request. Read what MegaLinter says about it, and plan the work with your agent."
level: 2
lab: 1
lang: en
depends_on:
  variables: []
  runner_options: []
  skills: [megalinter-check]
  linters: []
  reporters: [GitHubComment]
  ci: [gitHubActions]
  docs: [reporters]
  hooks: []
screenshots:
  - annotated/agent/2-1-teammate
  - annotated/web/pr-teammate
  - annotated/agent/2-1-sort
  - annotated/agent/2-1-sort-security
  - annotated/web/pr-teammate-error
  - annotated/agent/2-1-plan
---

# Lab 2.1 - The rest of the hackathon lands

Level 1 covered the core of Patchwork. The rest of the team now pushes everything they built and never
merged. Your setup meets code it was not tuned for, which is when a MegaLinter setup really starts.

## The situation

Tomás opens a pull request with the work of Aiko and himself: the code host client, a cache,
Terraform and Kubernetes files, the notifications, a built bundle, a vendored chart library and a
release-notes workflow. "It works on my laptop. Can your MegaLinter setup take it from here?"

In this level, you take over that pull request: Labs 2.2 to 2.5 happen on its branch, and it merges
green at the end of Lab 2.5. Along the way, you also pay back the debt you accepted in Lab 1.4: each lab
says which threshold it lowers. A new finding never raises one.

## Before you start

- Level 1 is done: `main` is protected and green

## Steps

### 1. Receive the pull request

Goal: Tomás's pull request open in your fork.

#### Do

1. Send **(1)**:

    ```text title="Ask your agent"
    Open my teammates' pull request:
    npx -y github:oxsecurity/megalinter-training teammate 2.1
    ```

    The agent runs the command and gives you the link of the pull request **(2)**:

    ![Claude Code runs the teammate command, which pushes Tomás's branch and opens pull request 4](../../_assets/annotated/agent/2-1-teammate.png)

#### Why

The course plays your teammates: the command pushes their branch to your fork and opens the pull
request, exactly as a colleague would. Your clone is not touched. GitHub shows the pull request as
opened by your account, since the course uses your login: the commit inside is Tomás's. Their branch
starts from your current `main`: a file you changed in Level 1, such as a dependency pin, keeps your change.

#### You should now see

A pull request "The rest of the hackathon: client, cache, infra, notifications" **(3)** in your fork, with
Tomás's message, and a MegaLinter check starting.

![The teammate pull request on GitHub, open from the hackathon/the-rest-of-patchwork branch](../../_assets/annotated/web/pr-teammate.png)

### 2. Read the verdict

Goal: understand what MegaLinter says about code you did not write.

#### Do

1. Wait for the MegaLinter check to finish, then send **(4)**:

    ```text title="Ask your agent"
    Sort the MegaLinter findings of my teammates' pull request into four groups: files
    not to lint, settings that do not fit, real problems, and security. Change nothing.
    ```

    A watcher sub-agent reads the CI logs, then the agent sorts every finding: the files not to lint
    **(5)**, the settings that do not fit **(6)**:

    ![Claude Code sorts the findings: the built bundle and the vendored library not to lint, then the settings that do not fit](../../_assets/annotated/agent/2-1-sort.png)

    then the real problems **(7)** and the security findings **(8)**:

    ![The real problems of the pull request, then the security group: two committed secrets, the workflow, unsafe YAML loading and vulnerable packages](../../_assets/annotated/agent/2-1-sort-security.png)

2. Open the pull request on GitHub and read the MegaLinter comment yourself: **MegaLinter analysis: Error**
   **(9)**, and a row per linter with its errors **(10)**.

    ![The MegaLinter comment of the teammate pull request: a red verdict, and the errors of each linter, from actionlint to the repository scanners](../../_assets/annotated/web/pr-teammate-error.png)

#### Why

Most of a first report on new code falls into those four groups, and each needs a different answer:
exclude, configure, fix, or handle as a security issue. Sorting first stops the agent from "fixing" a
minified bundle or disabling a linter that found a real secret.

#### You should now see

Four groups, read from the CI run by the `megalinter-check` skill: the built bundle and the vendored
library (exclude); spelling of the team's names and a few rules (configure); Python, Terraform,
Kubernetes and workflow problems (fix); two secrets and vulnerable packages (security). The pull request
runs MegaLinter twice, once for the push and once for the pull request: both find the same errors.

### 3. Plan the work

Goal: a plan that maps to the next labs.

#### Do

1. Send **(11)**:

    ```text title="Ask your agent"
    Check out my teammates' branch, and plan the work in three lines: what runs on my
    machine, exclusions, fixes and configuration, then security. Change nothing yet.
    ```

#### Why

The order matters. Exclusions first remove the noise, so the rest of the report shows what matters. The
security problems come last because they need decisions beyond the code.

#### You should now see

Your clone on the `hackathon/the-rest-of-patchwork` branch **(12)**, shown in the VS Code status bar **(13)**,
and a three-line plan **(14)**. The new folders of the branch (`infra`, `kubernetes`, `docs`) appear in the
Explorer.

![VS Code on the teammates' branch, with the new folders in the Explorer, beside the agent's three-line plan](../../_assets/annotated/agent/2-1-plan.png)

## If it goes wrong

- **The command says the pull request is already open or merged**: nothing to do. If you closed it
  without merging, the command opens it again, from your current `main`
- **The MegaLinter check does not start on the pull request**: Actions is off in your fork, see Lab 1.2
- **TFLint fails with `401 Bad credentials`** and lints nothing: your MegaLinter image sends it the
  hidden `GITHUB_TOKEN`, fixed in recent beta images. Do not unsecure the token for it: the next run of a
  recent image downloads the TFLint plugins without one

## Check your work

```text title="Ask your agent"
Check my work on Lab 2.1:
npx -y github:oxsecurity/megalinter-training check --lab 2.1
```

## Go deeper

- [Reporters](https://megalinter.io/latest/reporters/): where MegaLinter writes its results
