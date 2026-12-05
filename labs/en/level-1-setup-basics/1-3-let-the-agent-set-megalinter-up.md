---
id: lab-1-3
title: "Lab 1.3 - Let your agent set MegaLinter up"
description: "Ask your agent to set MegaLinter up in CI and on your machine, with the megalinter-setup skill."
level: 1
lab: 3
lang: en
depends_on:
  variables: [MEGALINTER_FLAVOR, MEGALINTER_VERSION, NATIVE_LINTERS, APPLY_FIXES, VALIDATE_ALL_CODEBASE]
  runner_options: [--install, --native-setup, --native, --prerun]
  skills: [megalinter-setup, megalinter-setup#native-mode]
  linters: []
  reporters: []
  ci: [gitHubActions]
  docs: [install-github, install-native, install-assisted, flavors]
  hooks: []
screenshots:
  - annotated/agent/1-3-setup
  - annotated/agent/1-3-native
  - annotated/agent/1-3-lychee
  - annotated/agent/1-3-walkthrough
  - annotated/agent/1-3-pr
  - annotated/web/pr-setup-error
  - annotated/agent/1-3-check
---

# Lab 1.3 - Let your agent set MegaLinter up

This is the heart of the course. One prompt, and your agent installs MegaLinter in GitHub Actions,
picks the linters that can run on your machine, and runs them for the first time. Your job is to make
the decisions and check the result.

## The situation

Maya's instructions were short on purpose: she wants to see how you work with your agent. You decide
three things: where MegaLinter runs, which version, and what the agent may commit.

## Before you start

- Lab 1.2 is done: your clone's `main` holds Patchwork
- Your agent is open in that clone

## Steps

### 1. Ask for the setup

Goal: MegaLinter in CI and on your machine, from one request.

#### Do

1. Send this to your agent **(1)**:

    ```text title="Ask your agent"
    Use the megalinter-setup skill to set MegaLinter up on this repository, both in CI
    (GitHub Actions) and natively on my machine. Use the beta version of MegaLinter,
    because I am learning v11. Work on a new branch called setup-megalinter, and do
    not push anything yet.
    ```

2. The skill **(2)** analyzes the repository, then runs the installer **(3)**. It may ask you questions:
    - **Where MegaLinter runs**: CI and native
    - **Flavor**: accept what it proposes. For a repository mixing this many languages it is usually
      `all` or `cupcake`
    - **Which linters run natively**: go to step 2 before answering
    - **Pre-commit hooks**: answer "no hooks for now". You set them up in Lab 2.8

#### Why

The skill does not improvise a workflow: it runs `mega-linter-runner --install`, the official
installer, with options chosen from what it found in the repository. That gives you a CI workflow and a
`.mega-linter.yml` that follow the MegaLinter templates, which matters every time you upgrade.

<details markdown="1"><summary>Under the hood: what the agent ran</summary>

```text title="What the agent ran"
npx mega-linter-runner --install --no-prompt --flavor all --setup-ci gitHubActions \
  --setup-default-branch main --release beta --fix
npx mega-linter-runner@beta --native --prerun
```

`--install` writes `.github/workflows/mega-linter.yml` and `.mega-linter.yml`, and `--release beta`
makes both use the beta. `--prerun` analyzes the repository without running a linter, and proposes
which linters suit your machine.

</details>

#### You should now see

New files in your clone **(4)**: `.github/workflows/mega-linter.yml`, `.mega-linter.yml`, and usually
`.cspell.json` and `.jscpd.json`.

![Claude Code loads the megalinter-setup skill, runs the installer with the beta release, then lists the files it created](../../_assets/annotated/agent/1-3-setup.png)

### 2. Decide what runs on your machine

Goal: a short list of fast linters in `NATIVE_LINTERS`.

#### Do

1. The agent shows the linters proposed for your machine and the ones left to CI, each with a reason
   **(1)**, and asks about pre-commit hooks **(2)**. Read both lists.

    ![Claude Code shows a table: the linters proposed to run natively, the ones left to CI and why, then the hook choices](../../_assets/annotated/agent/1-3-native.png)
2. Accept the proposal. If you want to understand one reason, ask **(3)**:

    ```text title="Ask your agent"
    Why is SPELL_LYCHEE left to CI and not run on my machine?
    ```

    The agent answers from the analysis of your repository **(4)**:

    ![Claude Code explains that lychee checks links over the network, so it is slow and stays in CI](../../_assets/annotated/agent/1-3-lychee.png)

#### Why

Native mode runs linters on your machine without Docker, in seconds. It does not replace CI: CI keeps
running every linter, `NATIVE_LINTERS` only says which ones run locally. Slow linters and the scanners
that read the whole repository stay in CI, where nobody waits for them. You will tune this list in
Lab 2.2.

#### You should now see

`.mega-linter.yml` contains a `NATIVE_LINTERS` list, and the agent reports a first native run, with
errors: that is expected, Lab 1.4 deals with them.

A few files are also already modified (`git status` lists them): `APPLY_FIXES: all` lets the formatters
and ruff fix what they can during that first run, such as an unused import or a trailing comma. Keep
these changes: they are real fixes, and Lab 1.4 commits them with the others.

### 3. Read what was written

Goal: know your setup, line by line.

#### Do

1. Ask **(1)**:

    ```text title="Ask your agent"
    Walk me through .mega-linter.yml and the GitHub Actions workflow you created:
    what each setting does, and which MegaLinter version and flavor the CI will use.
    ```

#### Why

You will own this setup. The two lines that matter most are the version (`beta` in the workflow and in
`MEGALINTER_VERSION`) and the flavor, which decides which linters exist in the CI image.

#### You should now see

The workflow uses `oxsecurity/megalinter@beta` (or a flavor such as
`oxsecurity/megalinter/flavors/cupcake@beta`) **(2)**, and `.mega-linter.yml` sets `MEGALINTER_VERSION: beta`
**(3)**.

![Claude Code reads both files, then explains the version and flavor CI uses and each setting of .mega-linter.yml](../../_assets/annotated/agent/1-3-walkthrough.png)

### 4. Open the pull request

Goal: the setup on GitHub, with MegaLinter running on it.

#### Do

1. Send **(1)**:

    ```text title="Ask your agent"
    Commit the setup on the setup-megalinter branch, push it and open a pull request
    to main. Then tell me when the MegaLinter check has finished, without fixing anything.
    ```

    The agent commits **(2)**, opens the pull request **(3)**, waits for the check and reports it
    **(4)**:

    ![Claude Code commits, pushes, opens pull request 1, then reports that both MegaLinter runs failed](../../_assets/annotated/agent/1-3-pr.png)

#### Why

The pull request is where the team sees MegaLinter for the first time. Do not merge it yet: it will be
red, and Lab 1.4 turns it green.

#### You should now see

A pull request in your fork, with a **MegaLinter** check that ends in failure, and a comment from
MegaLinter **(5)** listing the linters that found errors **(6)**.

![The MegaLinter comment on the pull request: MegaLinter analysis Error, and a table of linters with their errors](../../_assets/annotated/web/pr-setup-error.png)

## If it goes wrong

- **The agent installs the latest release instead of the beta**: tell it "use MEGALINTER_VERSION beta
  and `oxsecurity/megalinter@beta`, the course teaches v11"
- **The native setup fails on a missing runtime**: ask your agent to run the MegaLinter doctor
  (`--doctor`) and to follow what it says, or to leave that linter to CI
- **uv fails with `invalid peer certificate: UnknownIssuer`**: your company network inspects TLS, and
  uv does not trust its certificate. Add `UV_NATIVE_TLS=true` to your environment variables (uv then uses
  your system's certificates), restart your agent, and ask it to run the native setup again
- **The MegaLinter check does not start**: Actions is off in your fork. See step 2 of Lab 1.2

## Check your work

The check reads your `main` branch: merge first in Lab 1.4, or run it now to see what is missing.

```text title="Ask your agent"
Check my work on Lab 1.3 with the course CLI:
npx -y github:oxsecurity/megalinter-training check --lab 1.3
```

Run before the merge, the check says what is missing **(1)**:

![Claude Code runs the course check: Lab 1.3 does not pass yet, the setup is not merged on main](../../_assets/annotated/agent/1-3-check.png)

## Go deeper

- [Install in GitHub Actions](https://megalinter.io/latest/install-github/)
- [Native mode](https://megalinter.io/beta/install-native/) and [which linters to run natively](https://megalinter.io/beta/install-native/#which-linters-to-run-natively)
- [Flavors](https://megalinter.io/latest/flavors/): smaller images for fewer languages
