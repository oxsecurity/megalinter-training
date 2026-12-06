---
id: lab-2-2
title: "Lab 2.2 - Choose what runs on your machine"
description: "Keep the fast linters on your machine and leave the slow scanners to CI, with NATIVE_LINTERS."
level: 2
lab: 2
lang: en
depends_on:
  variables: [NATIVE_LINTERS, MEGALINTER_FLAVOR]
  runner_options: [--native, --prerun, --native-setup, --install-linters]
  skills: [megalinter-setup#native-mode]
  linters: [TYPESCRIPT_ES, REPOSITORY_TRIVY, REPOSITORY_GRYPE, REPOSITORY_OSV_SCANNER, REPOSITORY_CHECKOV, SPELL_LYCHEE, COPYPASTE_JSCPD, KUBERNETES_KUBESCAPE, TERRAFORM_TFLINT, KUBERNETES_KUBECONFORM]
  reporters: []
  ci: []
  docs: [install-native]
  hooks: []
---

# Lab 2.2 - Choose what runs on your machine

New file types arrived: Terraform, Kubernetes, a workflow, JavaScript. Some of their linters belong on
your machine, some do not. This lab tunes `NATIVE_LINTERS` so a local check stays a matter of seconds.

## The situation

Your native check took a few seconds in Level 1. Aiko asks whether she can run it before each push.
She can, if it stays fast, and if everyone understands that CI still runs more.

## Before you start

- Lab 2.1 is done, and your clone is on the teammates' branch

## Steps

### 1. Ask for a new proposal

Goal: see which linters suit your machine now.

#### Do

1. Send:

    ```text title="Ask your agent"
    Which linters should run on my machine, now that this branch brings new file types?
    ```

2. The `megalinter-setup` skill runs the native prerun, then shows three lists, each linter with its
   reason: proposed for your machine, left to CI, and not in the CI flavor. It asks you to confirm: go to
   step 2 before answering.

#### Why

The prerun analyzes the repository and the timings of your last run without running anything. A linter
is left to CI when it scans the whole repository (secrets, vulnerabilities, copy-paste), when it is
slow, when it is not available on your platform, or when CI does not run it.

<details markdown="1"><summary>Under the hood: what the agent ran</summary>

```text title="What the agent ran"
npx mega-linter-runner@beta --native --prerun
```

It writes `megalinter-reports/prerun-report.json`, whose `NATIVE_LINTERS` suggestion lists every
active linter with `recommended`, `reason`, `in_flavor` and `measured_seconds`.

</details>

#### You should now see

New candidates such as `TERRAFORM_TFLINT`, `KUBERNETES_KUBECONFORM` or `ACTION_ACTIONLINT`, and in the CI
list `REPOSITORY_TRIVY`, `REPOSITORY_CHECKOV`, `SPELL_LYCHEE`, `COPYPASTE_JSCPD`. The third list is often
empty: it names the linters your CI image does not contain.

### 2. Apply it

Goal: `NATIVE_LINTERS` updated, the new linters installed.

#### Do

1. Answer the skill:
    - **The lists**: **accept the proposal**. Every scanner that reads the whole repository stays in CI
    - **Pre-commit hooks**, if it offers them: **No hooks**. You add them in Lab 2.8

    It writes `NATIVE_LINTERS`, installs the new linters and runs a native check.
2. Send:

    ```text title="Ask your agent"
    Commit the change on this branch.
    ```

#### Why

`NATIVE_LINTERS` is an opt-in list: nothing runs natively unless it is listed. `all` would install and
trust every linter of the flavor, which is slow and a security decision nobody should make by default.

No threshold moves in this lab: `NATIVE_LINTERS` decides where a linter runs, not which errors it
accepts. The thresholds of Lab 1.4 apply to native runs as they do in CI.

<details markdown="1"><summary>Under the hood: what the agent ran</summary>

```text title="What the agent ran"
npx mega-linter-runner@beta --native-setup TERRAFORM_TFLINT KUBERNETES_KUBECONFORM ... --json
```

</details>

#### You should now see

A commit changing `NATIVE_LINTERS`, and a native run that lists the linters it skipped
("not listed in NATIVE_LINTERS").

**`NATIVE_LINTERS`** gains the keys of the new fast linters, such as `TERRAFORM_TFLINT` or
`KUBERNETES_KUBECONFORM`: from now on, native runs use them too. The linters left to CI, such as
`REPOSITORY_TRIVY`, are not in the list: they still run in CI, on every pull request.

## If it goes wrong

- **A linter fails to install natively**: ask your agent to run the doctor (`--doctor`). If the tool is
  not available for your platform, leave it to CI: that is a valid outcome
- **The native run takes more than a minute**: a slow linter slipped into the list. Ask which linter
  took the longest, and move it to CI

## Check your work

The check reads the teammates' branch until it is merged.

```text title="Ask your agent"
Check my work on Lab 2.2:
npx -y github:oxsecurity/megalinter-training check --lab 2.2
```

## Go deeper

- [Which linters to run natively](https://megalinter.io/beta/install-native/#which-linters-to-run-natively)
- [Differences between native mode and Docker](https://megalinter.io/beta/install-native/#differences-with-docker)
