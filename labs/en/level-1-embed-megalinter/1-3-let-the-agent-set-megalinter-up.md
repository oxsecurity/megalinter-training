---
id: lab-1-3
title: "Lab 1.3 - Let your agent set MegaLinter up"
description: "Ask your agent to set MegaLinter up in CI and on your machine, with the megalinter-setup skill."
level: 1
lab: 3
lang: en
depends_on:
  variables: [MEGALINTER_FLAVOR, MEGALINTER_VERSION, NATIVE_LINTERS, APPLY_FIXES, VALIDATE_ALL_CODEBASE, DISABLE_LINTERS]
  runner_options: [--install, --native-setup, --native, --prerun]
  skills: [megalinter-setup, megalinter-setup#native-mode]
  linters: []
  reporters: [GitHubComment]
  ci: [gitHubActions]
  docs: [install-github, install-native, install-assisted, flavors]
  hooks: []
screenshots:
  - annotated/agent/1-3-setup
  - annotated/agent/1-3-workflow-triggers
  - annotated/agent/1-3-workflow-step
  - annotated/agent/1-3-native
  - annotated/agent/1-3-lychee
  - annotated/agent/1-3-native-config
  - annotated/agent/1-3-walkthrough
  - annotated/agent/1-3-pr
  - annotated/agent/1-3-pr-report
  - annotated/web/pr-setup-error
  - annotated/agent/1-3-check
---

# Lab 1.3 - Let your agent set MegaLinter up

This is the heart of the course. One prompt, and your agent installs MegaLinter in GitHub Actions,
picks the linters that can run on your machine, and runs them for the first time. Your job is to make
the decisions and check the result.

## The situation

Patchwork is delivered in three steps: an agent writes the change, the pull request runs the tests,
someone merges. MegaLinter joins this process twice:

- **on the machine where the agent works** (native mode): it answers in seconds, before the pull request
- **on the pull request** (CI): it checks everything, and writes the result where the team reviews

Maya's instructions were short on purpose: she wants to see how you work with your agent. You decide
where MegaLinter runs, which version, and what the agent may commit.

## Before you start

- Lab 1.2 is done: your clone's `main` holds Patchwork
- Your agent is open in that clone

## Steps

### 1. Ask for the setup

Goal: MegaLinter in CI and on your machine, from one request.

#### Do

1. Send this to your agent **(1)**:

    ```text title="Ask your agent"
    Set MegaLinter up on this repository, in CI and natively on my machine, with the
    beta version: I am learning v11.
    ```

2. The `megalinter-setup` skill **(2)** analyzes the repository, then runs the installer **(3)**. It may
   ask you questions. Answer:
    - **Where MegaLinter runs**: **CI and native (recommended)**
    - **Which linters run natively**: go to step 2 before answering
    - **Git hooks**: **No hooks**. You set them up in Lab 2.8
    - **What to commit first**, before the first run on your machine: **nothing yet**
    - **MegaLinter badge in the README**: **No badge**. It shows nothing until you merge the setup, in Lab 1.4
    - **What to do with the errors of the first run**: **leave it red**. Lab 1.4 deals with them
    - **How to see MegaLinter in action**, its last question: **not yet**. You read the files in step 3,
      then open the pull request in step 4

    It picks the flavor from what it found: for a repository mixing this many languages, `all`. It never
    pushes to `main`.

    `AGENTS.md` tells agents to open a pull request for each change: yours may already open the one of the setup
    here, before its questions. Answer them all the same, and step 4 then adds the rest to this pull request.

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

Open `.mega-linter.yml` beside the agent. Its keys:

- **`MEGALINTER_FLAVOR: all`** **(5)**: the MegaLinter image that local runs and coding agents use; `all` holds
  every linter
- **`MEGALINTER_VERSION: beta`** **(6)**: the MegaLinter version of local runs, here the beta of v11
- **`APPLY_FIXES: all`** **(7)**: every linter that can fix its findings (formatters, ruff, eslint...) fixes them
  during the run; `none` only reports
- **`SHOW_ELAPSED_TIME: true`** **(8)**: the report shows how long each linter took

![VS Code: the new files in the Explorer, .mega-linter.yml open with its keys, and Claude Code loading the megalinter-setup skill and running the installer with the beta release](../../_assets/annotated/agent/1-3-setup.png)

The keys of `.github/workflows/mega-linter.yml`:

- **`on: push` and `pull_request`** **(9)**: MegaLinter runs on every push, and on every pull request to `main`
- **`APPLY_FIXES_EVENT: pull_request`** **(10)**: in CI, fixes are applied on pull requests only
- **`APPLY_FIXES_MODE: commit`** **(11)**: those fixes are committed to the branch of the pull request; with
  `pull_request`, they would come in a separate pull request
- **`concurrency` with `cancel-in-progress: true`** **(12)**: a new push cancels the run of the commit it
  replaces

![The workflow in VS Code: the push and pull_request triggers, APPLY_FIXES_EVENT, APPLY_FIXES_MODE and concurrency](../../_assets/annotated/agent/1-3-workflow-triggers.png)

- **`VALIDATE_ALL_CODEBASE: true`** **(13)**, in the MegaLinter step: every run lints the whole repository,
  not only the changed files. Lab 2.6 changes it

![The MegaLinter step of the workflow in VS Code: uses oxsecurity/megalinter@beta, and VALIDATE_ALL_CODEBASE: true](../../_assets/annotated/agent/1-3-workflow-step.png)

`.cspell.json` holds the words cspell accepts and the paths it skips, `.jscpd.json` the copy-paste
threshold of jscpd and the paths it skips.

### 2. Decide what runs on your machine

Goal: a short list of fast linters in `NATIVE_LINTERS`.

#### Do

1. The agent shows the linters proposed for your machine and the ones left to CI, each with a reason
   **(1)**, and asks about git hooks **(2)**. Read both lists.

    ![Claude Code asks two questions: the linters proposed to run natively and the ones left to CI, then the hooks](../../_assets/annotated/agent/1-3-native.png)
2. Accept the proposal. If you want to understand one reason, ask **(3)**:

    ```text title="Ask your agent"
    Why is SPELL_LYCHEE left to CI and not run on my machine?
    ```

    The agent answers from the analysis of your repository **(4)**:

    ![Claude Code explains that lychee checks links over the network, so it is slow and stays in CI](../../_assets/annotated/agent/1-3-lychee.png)

3. Once the setup is done, leave out the linters that would slow your runs
   down, or make them fail at random:

    ```text title="Ask your agent"
    Leave these linters out of MegaLinter, with the reason in a comment:
    - REPOSITORY_GRYPE: slow, Trivy and OSV-Scanner find the same vulnerabilities
    - TERRAFORM_TFLINT, KUBERNETES_KUBECONFORM, JSON_V8R and YAML_V8R: they fail when a
      website does
    ```

#### Why

Native mode runs linters on your machine without Docker, in seconds. It does not replace CI: CI keeps
running every linter, `NATIVE_LINTERS` only says which ones run locally. Slow linters and the scanners
that read the whole repository stay in CI, where nobody waits for them. You will tune this list in
Lab 2.2.

Grype downloads its whole vulnerability database on each CI run: more than a minute of waiting, for
vulnerabilities that Trivy and OSV-Scanner report too. TFLint downloads its plugins from GitHub, which limits
anonymous downloads, kubeconform and v8r their schemas from a website: a check that fails for no reason
teaches a team to ignore it. Checkov and Trivy still check the Terraform and Kubernetes files, which arrive in
Level 2. Choosing your tools before you read their findings is part of a setup. Turning a linter off because it
found something is not: Lab 1.4 refuses it.

#### You should now see

`.mega-linter.yml` contains a `NATIVE_LINTERS` list **(5)**, and the agent reports a first native run,
with errors: that is expected, Lab 1.4 deals with them.

![The NATIVE_LINTERS list at the end of .mega-linter.yml in VS Code](../../_assets/annotated/agent/1-3-native-config.png)

**`NATIVE_LINTERS`** lists linter keys, such as `PYTHON_RUFF` or `BASH_SHELLCHECK`: the linters that
`mega-linter-runner --native` runs on your machine, without Docker. CI ignores this list and keeps running
every active linter. A linter key is always `<DESCRIPTOR>_<LINTER>`, the name the report shows, and the
prefix of every variable about that linter.

**`DISABLE_LINTERS`** lists the five linters you left out, with their reasons.

A few files may also be modified already (`git status` lists them): `APPLY_FIXES: all` lets the
formatters and ruff fix what they can during that first run, such as an unused import or a trailing comma.
Keep these changes: they are real fixes, and Lab 1.4 commits them with the others.

### 3. Read what was written

Goal: know your setup, line by line.

#### Do

1. Ask **(1)**:

    ```text title="Ask your agent"
    Walk me through the files you created. Which MegaLinter version will CI use?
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
    Open a pull request with the setup files, without changing them. Tell me when
    the MegaLinter check has finished. Do not fix the lint errors yet, and leave
    my other changes uncommitted.
    ```

    The agent commits on a new branch **(2)** and opens the pull request **(3)**. A watcher sub-agent
    follows the check, so the long CI logs stay out of your conversation. The files the first native run
    fixed stay uncommitted in your clone: Lab 1.4 commits them with the other fixes.

    If the agent asks whether to turn CI auto-fix off first, keep the files unchanged: MegaLinter commits
    its fixes to a pull request only when its run passes, and this one fails.

    ![Claude Code commits on a new branch, opens the pull request, then hands the CI watch to the megalinter-watcher sub-agent](../../_assets/annotated/agent/1-3-pr.png)

    When the check ends, the agent reports it **(4)**: MegaLinter does not pass, with each linter
    in error, its count, and what it found:

    ![Claude Code reports that the MegaLinter check failed, with a table of the linters in error and what each found](../../_assets/annotated/agent/1-3-pr-report.png)

#### Why

The pull request is where the team sees MegaLinter for the first time. Do not merge it yet: it will be
red, and Lab 1.4 turns it green.

#### You should now see

The checks of the pull request: **Tests**, green, and **MegaLinter**, which ends in failure. MegaLinter runs
twice, once for the push and once for the pull request.

### 5. Read the MegaLinter comment

Goal: read the result where your team reads it.

#### Do

1. Open the pull request on GitHub, and scroll to the comment **MegaLinter analysis** **(5)**.
2. Find a linter that blocks **(6)**, and one that only warns **(7)**.
3. Click a number of errors **(8)**: it opens the CI run, whose log holds what the linter found.

#### Why

Reviewers do not open CI logs. MegaLinter writes its result as a comment on every pull request, and
updates the same comment at each run: whoever wrote the change, a person or an agent, everybody reads the
same report. Your agent reads these results too, in Lab 1.4.

#### You should now see

The title gives the verdict **(5)**: **Error**, so this pull request can not be merged as it is. Each line
is a linter:

- **❌** **(6)**: it found errors, and it blocks the pull request
- **⚠️** **(7)**: it found something, but does not block
- **✅**: nothing found
- **Errors** **(8)**: how many it found. **Max errors** is empty until you accept a debt, in Lab 1.4
- **Fixed**: files MegaLinter corrected by itself

![The MegaLinter comment on the pull request: MegaLinter analysis Error, and a table of linters with their errors](../../_assets/annotated/web/pr-setup-error.png)

## If it goes wrong

- **The agent sets MegaLinter up in CI only**: tell it "set up native mode too". It adds `NATIVE_LINTERS` to
  the configuration it just wrote
- **The agent installs the latest release instead of the beta**: tell it "use MEGALINTER_VERSION beta
  and `oxsecurity/megalinter@beta`, the course teaches v11"
- **The native setup fails on a missing runtime**: ask your agent to run the MegaLinter doctor
  (`--doctor`) and to follow what it says, or to leave that linter to CI
- **uv fails with `invalid peer certificate: UnknownIssuer`**: your company network inspects TLS, and
  uv does not trust its certificate. Add `UV_NATIVE_TLS=true` to your environment variables (uv then uses
  your system's certificates), restart your agent, and ask it to run the native setup again
- **The MegaLinter check does not start**: Actions is off in your fork. See step 2 of Lab 1.2
- **There is no MegaLinter comment**: wait for the end of the check, then reload the page. If it is still
  missing, ask your agent whether the workflow has the `pull-requests: write` permission

## Check your work

The check reads your `main` branch: merge first in Lab 1.4, or run it now to see what is missing.

```text title="Ask your agent"
Check my work on Lab 1.3:
npx -y github:oxsecurity/megalinter-training check --lab 1.3
```

Run before the merge, the check says what is missing **(1)**:

![Claude Code runs the course check: Lab 1.3 does not pass yet, the setup is not merged on main](../../_assets/annotated/agent/1-3-check.png)

## Go deeper

- [Install in GitHub Actions](https://megalinter.io/latest/install-github/)
- [Native mode](https://megalinter.io/beta/install-native/) and [which linters to run natively](https://megalinter.io/beta/install-native/#which-linters-to-run-natively)
- [Flavors](https://megalinter.io/latest/flavors/): smaller images for fewer languages
