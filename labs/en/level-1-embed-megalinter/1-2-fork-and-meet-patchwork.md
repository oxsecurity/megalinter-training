---
id: lab-1-2
title: "Lab 1.2 - Fork the training and meet Patchwork"
description: "Fork the course, let your agent turn the fork into the Patchwork repository, and see what the hackathon left behind."
level: 1
lab: 2
lang: en
depends_on:
  variables: []
  runner_options: []
  skills: []
  linters: []
  reporters: []
  ci: [gitHubActions]
  docs: []
  hooks: []
screenshots:
  - annotated/web/fork-create
  - annotated/web/fork-home
  - annotated/web/fork-actions-banner
  - annotated/web/fork-actions
  - annotated/agent/1-2-init
  - annotated/web/fork-after-init
  - annotated/agent/1-2-tour
  - annotated/agent/1-2-check
---

# Lab 1.2 - Fork the training and meet Patchwork

Your work happens in your own public copy of this course. This lab creates it, and your agent turns it
into the Patchwork repository: the app, its tests in CI and its instructions for coding agents, with no
MegaLinter yet.

## The situation

The hackathon code was never meant to last. Maya's team already works on it with coding agents: an agent
writes the change, a pull request runs the tests, someone merges. The tests pass, and 48 sleepless hours
still show everywhere in the code. You start with a copy that is yours.

## Before you start

- Lab 1.1 is done: your agent, the GitHub CLI and the MegaLinter plugin are installed

## Steps

### 1. Fork the course

Goal: get your own copy of the course on GitHub.

#### Do

1. Open [github.com/oxsecurity/megalinter-training/fork](https://github.com/oxsecurity/megalinter-training/fork).
2. Set the owner to your own account **(1)**, keep the name `megalinter-training` **(2)**, then click
   **Create fork** **(3)**.

    ![The Create a new fork page of GitHub: the owner list, the repository name and the Create fork button](../../_assets/annotated/web/fork-create.png)

#### Why

The fork is public, under your account: that is where the badge audit looks, and where GitHub Actions
runs for free. Keep its name: the course commands and the audit expect it.

#### You should now see

`https://github.com/<your-login>/megalinter-training` **(4)**, with "forked from oxsecurity/megalinter-training"
**(5)** under its name.

![The page of the fork on GitHub: its name, and forked from oxsecurity/megalinter-training under it](../../_assets/annotated/web/fork-home.png)

### 2. Turn Actions on in your fork

Goal: let workflows run in your fork.

#### Do

1. In your fork, open the **Actions** tab **(1)**.
2. Click **I understand my workflows, go ahead and enable them** **(2)**.

    ![The Actions tab of a new fork: workflows are not run, and the button I understand my workflows, go ahead and enable them](../../_assets/annotated/web/fork-actions-banner.png)

#### Why

GitHub turns Actions off in every new fork until its owner says otherwise, and no command can do it for
you. MegaLinter runs in GitHub Actions from Lab 1.3 on.

#### You should now see

The Actions tab lists the course workflows **(3)** instead of the warning.

![The Actions tab of the fork, with the course workflows listed in the sidebar](../../_assets/annotated/web/fork-actions.png)

### 3. Let your agent turn the fork into Patchwork

Goal: a `main` branch that holds Patchwork alone, and the course moved aside.

#### Do

1. Open your agent in the folder where you keep your projects.
2. Send it this **(1)**:

    ```text title="Ask your agent"
    Clone my fork of megalinter-training (it is under my GitHub account), go into it,
    and run the course init: npx -y github:oxsecurity/megalinter-training init
    ```

    The agent finds your fork, clones it **(2)** and runs `init` **(3)**. If Actions is still off, `init`
    says so and waits for the button of step 2:

    ![Claude Code in VS Code clones the fork, runs init in the clone, then sums up the main and course branches](../../_assets/annotated/agent/1-2-init.png)

3. If the agent asks to run `git`, `gh` or `npx` commands, accept: that is what it needs.

#### Why

The course files would get in the way: MegaLinter would lint them, and your setup would mix with the
course. `init` renames your fork's `main` to `course`, creates a new `main` from the Patchwork start
state, and makes it the default branch. You never need the `course` branch again.

<details markdown="1"><summary>Under the hood: what the agent ran</summary>

```text title="What the agent ran"
gh repo clone <your-login>/megalinter-training
cd megalinter-training
npx -y github:oxsecurity/megalinter-training init
```

`init` renames `main` to `course` through the GitHub API, writes the Patchwork files as your new `main`,
pushes it, sets it as the default branch, and checks it out in your clone.

</details>

#### You should now see

Your fork's page shows the Patchwork README, with folders `api`, `web`, `scripts`, `config` and `db` **(5)**.
The branch menu **(4)** lists `main` and `course`.

![The fork after init: the main branch holds the folders api, config, db, scripts and web](../../_assets/annotated/web/fork-after-init.png)

### 4. Meet Patchwork

Goal: know the code, and how a change reaches `main` today.

#### Do

1. Ask your agent for a tour **(1)**:

    ```text title="Ask your agent"
    Give me a short tour of this repository: what it contains, and how a change gets
    to main.
    ```

#### Why

Patchwork mixes Python, TypeScript, shell, a Dockerfile, SQL, YAML, JSON and Markdown: a single linter
would miss most of it, which is exactly the case MegaLinter covers.

It also has the delivery process you will add MegaLinter to:

- **`.github/workflows/tests.yml`** runs the tests on every pull request
- **`AGENTS.md`** tells coding agents how to work here: on a branch, with a test, through a pull request
- **`CLAUDE.md`** and **`GEMINI.md`** send Claude Code and Gemini CLI to `AGENTS.md`, as each looks for its
  own file. The rules are written once

#### You should now see

A summary naming at least Python, TypeScript and shell **(2)**, then the way to `main`: a branch, a pull
request, the tests **(3)**. Nothing checks the quality or the security of the code.

![Claude Code describes the folders and languages of Patchwork, then how a change gets to main](../../_assets/annotated/agent/1-2-tour.png)

## If it goes wrong

- **`init` waits for Actions**: you skipped step 2. Click the button in the Actions tab of your fork;
  `init` notices within 15 seconds
- **"is not a fork of oxsecurity/megalinter-training"**: you created a new repository instead of a fork.
  Delete it and fork again from the link of step 1
- **You already had a fork from an earlier attempt**: `init` says it is already done and only updates
  your clone. To start over, delete the fork on GitHub and fork again

## Check your work

```text title="Ask your agent"
Check my work on Lab 1.2 with the course CLI:
npx -y github:oxsecurity/megalinter-training check --lab 1.2
```

The check confirms your fork holds Patchwork on `main` **(1)**:

![Claude Code runs the course check: Lab 1.2 passes](../../_assets/annotated/agent/1-2-check.png)

## Go deeper

- [Fork a repository](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/working-with-forks/fork-a-repo) in the GitHub documentation
