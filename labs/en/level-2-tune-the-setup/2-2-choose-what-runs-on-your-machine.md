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
screenshots:
  - annotated/agent/2-2-proposal
  - annotated/agent/2-2-proposal-ci
  - annotated/agent/2-2-config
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

1. Send **(1)**:

    ```text title="Ask your agent"
    Which linters should MegaLinter run on my machine, now that this branch brings new file
    types?
    ```

2. The `megalinter-setup` skill runs the native prerun, then proposes, each linter with its reason, the
   linters to add to your machine **(2)**, then what happens to the ones already listed **(3)**: a linter
   that measured too slow on your last run leaves the list:

    ![Claude Code proposes to add KUBERNETES_KUBECONFORM and TERRAFORM_TERRAFORM_FMT to NATIVE_LINTERS, and keeps the linters already listed](../../_assets/annotated/agent/2-2-proposal.png)

    and the linters left to CI **(4)**:

    ![The linters left to CI: cspell, lychee, v8r and the type checkers are slow, TFLint, jscpd and the repository scanners read the whole repository](../../_assets/annotated/agent/2-2-proposal-ci.png)

    It asks whether to go ahead: go to step 2 before answering.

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

New candidates for the new file types, such as `KUBERNETES_KUBECONFORM` and `TERRAFORM_TERRAFORM_FMT`,
maybe a linter to remove because it measured too slow on your last run, and in the CI list
`TERRAFORM_TFLINT`, `REPOSITORY_TRIVY`, `REPOSITORY_CHECKOV`, `SPELL_CSPELL` and `COPYPASTE_JSCPD`. The skill
may also suggest excluding the built and vendored code: that is the next lab.

### 2. Apply it

Goal: `NATIVE_LINTERS` updated, the new linters installed.

#### Do

1. Accept the proposal, and keep the exclusions for Lab 2.3:

    ```text title="Ask your agent"
    Apply the linter list. Leave the exclusions for later.
    ```

    Every scanner that reads the whole repository stays in CI. If the skill offers pre-commit hooks,
    answer **No hooks**: you add them in Lab 2.8.

    It writes `NATIVE_LINTERS`, installs the new linters and runs a native check. In
    `.mega-linter.yml`, `KUBERNETES_KUBECONFORM` **(5)** and `TERRAFORM_TERRAFORM_FMT` **(6)** join the list.
    The agent reports what the first native run found **(7)**. The run also applies the fixes of the
    formatters (`APPLY_FIXES: all`) to the teammates' files, and leaves them uncommitted for you to review
    **(8)**:

    ![VS Code shows the diff of .mega-linter.yml: two linters added to NATIVE_LINTERS, beside the report of the first native run](../../_assets/annotated/agent/2-2-config.png)

    Your agent may stop before this first run, because the formatters would rewrite the built and
    vendored files of the branch: that is fine too, the first native run comes in Lab 2.3, once they are
    excluded.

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

A commit changing `NATIVE_LINTERS`, and, when the agent ran it, a native run that lists the linters it
skipped ("not listed in NATIVE_LINTERS").

**`NATIVE_LINTERS`** gains the keys of the new fast linters, such as `KUBERNETES_KUBECONFORM` or
`TERRAFORM_TERRAFORM_FMT`: from now on, native runs use them too. The linters left to CI, such as
`TERRAFORM_TFLINT` or `REPOSITORY_TRIVY`, are not in the list: they still run in CI, on every pull request.

## If it goes wrong

- **A linter fails to install natively**: ask your agent to run the doctor (`--doctor`). If the tool is
  not available for your platform, leave it to CI: that is a valid outcome
- **The native run takes more than a minute**: a slow linter slipped into the list. Ask which linter
  took the longest, and move it to CI
- **On Windows, `git status` lists many files as modified after a native run**, with no change in
  `git diff`: a formatter wrote LF line endings in a checkout that uses CRLF (`core.autocrlf`). The content
  is the same, so nothing goes into a commit. Ask your agent to restore those files if they bother you

## Check your work

The check reads the teammates' branch until it is merged.

```text title="Ask your agent"
Check my work on Lab 2.2:
npx -y github:oxsecurity/megalinter-training check --lab 2.2
```

## Go deeper

- [Which linters to run natively](https://megalinter.io/beta/install-native/#which-linters-to-run-natively)
- [Differences between native mode and Docker](https://megalinter.io/beta/install-native/#differences-with-docker)
