---
id: lab-2-13
title: "Lab 2.13 - Capstone: a teammate adds a new language"
description: "A teammate adds a Go service. Make MegaLinter ready for it and merge it green, without hiding a problem."
level: 2
lab: 13
lang: en
depends_on:
  variables: [NATIVE_LINTERS, DISABLE_LINTERS]
  runner_options: [--native-setup]
  skills: [megalinter-check, megalinter-fix, megalinter-setup#native-mode]
  linters: [GO_GOLANGCI_LINT, GO_REVIVE]
  reporters: [GitHubComment]
  ci: [gitHubActions]
  docs: [config-linters]
  hooks: []
screenshots:
  - annotated/web/pr-go-errors
  - annotated/agent/2-13-fixes
  - annotated/web/pr-go-green
  - annotated/agent/2-13-claim
  - annotated/web/claim-form-2
---

# Lab 2.13 - Capstone: a teammate adds a new language

Ravi from the platform team adds a Go notifier to Patchwork: the first Go code in the repository. This
capstone uses everything from Level 2 on your own: read the report, fix, configure, decide what runs
locally, and merge green.

## The situation

"The platform team needs the digest to run on our smallest container, so I wrote it in Go. First Go
code in this repository: is MegaLinter ready for it?" asks Ravi in his pull request.

## Before you start

- Labs 2.1 to 2.12 are done

## Steps

### 1. Receive Ravi's pull request

Goal: the Go pull request open in your fork.

#### Do

1. Send:

    ```text title="Ask your agent"
    Open Ravi's pull request:
    npx -y github:oxsecurity/megalinter-training teammate 2.13
    ```

#### You should now see

A pull request "Add the daily digest notifier (Go)" with a MegaLinter check running. Its comment **(1)**
shows what Ravi brings: golangci-lint **(2)** and revive **(3)** report the Go code, and osv-scanner **(4)**
the vulnerabilities of the Go version his `go.mod` asks for.

![The first MegaLinter comment of Ravi's pull request: golangci-lint, revive and osv-scanner in error](../../_assets/annotated/web/pr-go-errors.png)

### 2. Make it green, your way

Goal: the Go service merged with a green check, no problem hidden.

#### Do

1. Work with your agent on the pull request's branch. You decide the prompts this time. What has to
   be true at the end:
    - every Go finding of golangci-lint and revive is fixed, or justified with a reason
    - Go linters are not disabled
    - the Go linters that are fast enough run on your machine (`NATIVE_LINTERS`), so the hook of
      Lab 2.8 covers Go too
    - no Go finding is accepted as debt: no threshold for a Go linter
    - the debt of Lab 1.4 is paid back: no `_DISABLE_ERRORS_IF_LESS_THAN` left, and the findings it
      accepted are fixed (the hadolint and jscpd findings of Level 1 are good candidates to finish now).
      Only `SPELL_LYCHEE` may stay in `DISABLE_ERRORS_LINTERS`, with its reason: its count changes without
      any change of your code
    - the MegaLinter check is green and the pull request is merged

#### Why

A new language is where setups rot: the easy way is to disable its linters "for now", or to accept its
findings as debt on the first day. Every habit of this level applies: read the report, sort the findings,
fix what is real, configure what does not fit, keep the local check fast, and leave less debt than you
found.

#### You should now see

For example, with this prompt:

```text title="Ask your agent"
Make Ravi's pull request green, then merge it. Fix or justify every Go finding,
keep the Go linters active, run only the fast Go ones natively, and leave no threshold.
```

The agent fixes each finding and tells how, one by one **(5)**: the fix of golangci-lint's finding also
repairs a bug it did not name, a body that was never sent. It adds `GO_REVIVE` to `NATIVE_LINTERS` **(6)**,
and explains why golangci-lint stays in CI on this machine **(7)**. It can also let MegaLinter install a recent
Go for itself, and run both Go linters natively.

![VS Code shows NATIVE_LINTERS with GO_REVIVE added, beside the agent's list of the Go fixes](../../_assets/annotated/agent/2-13-fixes.png)

Ravi's pull request merged, with a green **MegaLinter** check **(8)**: both Go linters active **(9)**.

![The green MegaLinter comment of Ravi's pull request, golangci-lint and revive included](../../_assets/annotated/web/pr-go-green.png)

The keys to read:

- **`GO_REVIVE`** added to `NATIVE_LINTERS`: Go is checked on your machine too. **`GO_GOLANGCI_LINT`**
  joins it when your machine has a Go at least as recent as the one golangci-lint is built with, or when
  MegaLinter installs one in `~/.megalinter/runtimes`
- **`.golangci.yml`**, if the agent configures golangci-lint: each rule it turns off, with a comment
- no **`_DISABLE_ERRORS_IF_LESS_THAN`** left, for Go or any other linter: the first error of every linter
  but lychee fails the run again, except the formatters, which report what they can not fix as warnings

## You finished Level 2

You tuned what runs where, excluded what is not yours, configured instead of disabling, handled
secrets and vulnerable dependencies, let MegaLinter fix formatting, checked each commit, sent reports
where people look, added AI suggestions, automated the updates and repaired a broken setup. And the debt
you accepted in Level 1 is paid back.

This setup is complete for one repository. Level 3 shows what MegaLinter offers beyond it.

## If it goes wrong

- **`NATIVE_LINTERS` holds only the Go linters**: `--native-setup` replaces the whole list, and its log names
  the linters it removed. Ask your agent to put them back
- **revive asks for a comment on an exported name**: write one that starts with the name, as Go
  documentation does. Make the name unexported only if no other package uses it
- **golangci-lint fails on your machine and passes in CI**: it loads the packages with your Go, which is
  older than `go.mod` asks for. Install a recent Go, let MegaLinter install one for itself
  (`NATIVE_INSTALL_RUNTIMES=auto`), or keep golangci-lint in CI only
- **The check of Lab 2.2 fails again**: your agent added osv-scanner to `NATIVE_LINTERS`, because it reports
  the Go version too. It scans the whole repository: ask your agent to leave it to CI
- **A finding about an unchecked error looks pointless**: decide whether the error can really be
  ignored, then handle it explicitly in the code, which is the Go way

## Check your work

```text title="Ask your agent"
Check my work on Level 2:
npx -y github:oxsecurity/megalinter-training check --level 2
```

When every lab passes, claim your **MegaLinter Setup Expert** badge **(11)**:

```text title="Ask your agent"
Give me the link to claim my Level 2 badge:
npx -y github:oxsecurity/megalinter-training claim --level 2
```

The agent gives you the link of the claim form **(12)**:

![Claude Code runs the claim command, which prints the link of the claim form for Level 2](../../_assets/annotated/agent/2-13-claim.png)

Open the link, pick **Level 2** **(13)** in the list (a Level 2 claim also checks Level 1), add your LinkedIn
profile URL **(14)** if you want the badge on it, tick the box under **About the badge** **(15)**, and click
**Create** **(16)**. The audit answers in the issue within a few minutes.

![The badge claim form on GitHub with Level 2 picked: the level list, your fork, the LinkedIn URL, the About the badge box and Create](../../_assets/annotated/web/claim-form-2.png)

## Go deeper

- [golangci-lint in MegaLinter](https://megalinter.io/latest/descriptors/go_golangci_lint/)
- [revive in MegaLinter](https://megalinter.io/latest/descriptors/go_revive/)
