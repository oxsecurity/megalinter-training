---
id: lab-2-2
title: "Lab 2.2 - Choose what runs on your machine"
description: "Keep the fast linters on your machine, leave the slow scanners to CI, and find what slows a run down."
level: 2
lab: 2
lang: en
depends_on:
  variables: [NATIVE_LINTERS, MEGALINTER_FLAVOR, NATIVE_RESULTS_CACHE, LINTER_TIMEOUT_SECONDS]
  runner_options: [--native, --prerun, --native-setup, --install-linters]
  skills: [megalinter-setup#native-mode]
  linters: [TYPESCRIPT_ES, REPOSITORY_TRIVY, REPOSITORY_OSV_SCANNER, REPOSITORY_CHECKOV, SPELL_LYCHEE, COPYPASTE_JSCPD, KUBERNETES_KUBESCAPE]
  reporters: []
  ci: []
  docs: [install-native]
  hooks: []
screenshots:
  - annotated/agent/2-2-proposal
  - annotated/agent/2-2-config
---

# Lab 2.2 - Choose what runs on your machine

New file types arrived: Terraform, Kubernetes, a workflow, JavaScript. Some of their linters belong on
your machine, some do not. This lab tunes `NATIVE_LINTERS` so a local check stays a matter of seconds.

## The situation

Since Level 1, every agent runs the native check before it says it is done, several times for one change.
Aiko's agent now waits for it more than it writes. The check must stay a matter of seconds, and everyone
must understand that CI still runs more.

## Before you start

- Lab 2.1 is done, and your clone is on the teammates' branch

## Steps

### 1. Ask for a new proposal

Goal: see which linters suit your machine now.

#### Do

1. Send **(1)**:

    ```text title="Ask your agent"
    This branch brings new file types. Run the native prerun of MegaLinter again, and
    propose which linters to add to my machine.
    ```

2. The native prerun runs, then the agent says which new files your list already covers **(2)**, which linters
   to add to your machine **(3)**, and which ones to leave to CI, with the reason **(4)**:

    ![Claude Code proposes to add TERRAFORM_TERRAFORM_FMT to the native list, and leaves the slow linters and the repository scanners to CI](../../_assets/annotated/agent/2-2-proposal.png)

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

A new candidate for the new file types, `TERRAFORM_TERRAFORM_FMT`, maybe a linter to
remove because it measured too slow on your last run, and in the CI list `REPOSITORY_TRIVY`,
`REPOSITORY_CHECKOV`, `SPELL_CSPELL` and `COPYPASTE_JSCPD`. The skill may also suggest excluding the built
and vendored code: that is the next lab.

### 2. Apply it

Goal: `NATIVE_LINTERS` updated, the new linters installed.

#### Do

1. Accept the proposal, and keep the exclusions for Lab 2.3:

    ```text title="Ask your agent"
    Apply the linter list, without the scanners that read the whole repository: they stay
    in CI. Leave the exclusions for later.
    ```

    Some agents propose a secret scanner too: on your machine, it would read the whole repository on each
    run. If the skill offers git hooks,
    answer **No hooks**: you add them in Lab 2.8.

    `TERRAFORM_TERRAFORM_FMT` joins `NATIVE_LINTERS` in `.mega-linter.yml` **(5)**. The agent may offer a
    first native run **(6)**: answer **no**. The formatters (`APPLY_FIXES: all`) would rewrite the built and
    vendored files of the branch. This run comes in Lab 2.3, once they are excluded:

    ![Claude Code adds TERRAFORM_TERRAFORM_FMT to NATIVE_LINTERS, then offers a first native run](../../_assets/annotated/agent/2-2-config.png)

    If your agent already ran it, the next message undoes what it rewrote.

2. Send:

    ```text title="Ask your agent"
    Undo any file that MegaLinter rewrote, then commit the change of .mega-linter.yml
    on this branch and push it.
    ```

#### Why

`NATIVE_LINTERS` is an opt-in list: nothing runs natively unless it is listed. `all` would install and
trust every linter of the flavor, which is slow and a security decision nobody should make by default.

No threshold moves in this lab: `NATIVE_LINTERS` decides where a linter runs, not which errors it
accepts. The thresholds of Lab 1.4 apply to native runs as they do in CI.

<details markdown="1"><summary>Under the hood: what the agent ran</summary>

```text title="What the agent ran"
npx mega-linter-runner@beta --native-setup TERRAFORM_TERRAFORM_FMT ... --json
```

The keys are added to the list. `--native-setup-replace` replaces the list instead: the log then names
the linters that left it.

</details>

#### You should now see

A commit changing `NATIVE_LINTERS`, and, when the agent ran it, a native run that lists the linters it
skipped ("not listed in NATIVE_LINTERS").

**`NATIVE_LINTERS`** gains the key of the new fast linter, `TERRAFORM_TERRAFORM_FMT`: from now on,
native runs use it too. The linters left to CI, such as `REPOSITORY_CHECKOV` or `REPOSITORY_TRIVY`, are not
in the list: they still run in CI, on every pull request.

### 3. Find what slows a run down

Goal: know which linters cost time, and what to do about each.

#### Do

1. Send:

    ```text title="Ask your agent"
    Which linters are the slowest, on my machine and in CI? Tell me what would make
    each one faster. Change nothing.
    ```

#### Why

One slow linter sets the pace of the whole run, since MegaLinter runs them in parallel. Four answers exist,
from the best to the last resort:

- **Leave it to CI**: take it out of `NATIVE_LINTERS`
- **Lint less**: exclude what is not yours (Lab 2.3), and lint only the changed files on pull requests
  (Lab 2.6)
- **Let the cache work**: a native run does not lint again the unchanged files that had no problem. The
  first run after a change of configuration is slower, the next ones are not
- **Stop it**: `LINTER_TIMEOUT_SECONDS` stops any linter after 5 minutes by default, and reports it as an
  error

#### You should now see

The slowest linters of both runs with their time, read from the reports, and an answer for each.

## If it goes wrong

- **A linter fails to install natively**: ask your agent to run the doctor (`--doctor`). If the tool is
  not available for your platform, leave it to CI: that is a valid outcome
- **The native run takes more than a minute**: a slow linter slipped into the list. Ask which linter
  took the longest, and move it to CI
- **On Windows, `git status` lists many files as modified after a native run**, with no change in
  `git diff`: a formatter wrote LF line endings in a checkout that uses CRLF (`core.autocrlf`). The content
  is the same, so nothing goes into a commit. Ask your agent to restore those files if they bother you

## Check your work

The check reads the teammates' branch on GitHub until it is merged: push your commit first.

```text title="Ask your agent"
Check my work on Lab 2.2:
npx -y github:oxsecurity/megalinter-training check --lab 2.2
```

## Go deeper

- [Which linters to run natively](https://megalinter.io/beta/install-native/#which-linters-to-run-natively)
- [Differences between native mode and Docker](https://megalinter.io/beta/install-native/#differences-with-docker)
