---
id: lab-3-9
title: "Lab 3.9 - Capstone: the legacy service on the full platform setup"
description: "Put reviewer-stats on the shared configuration, the custom flavor and the hooks, with no error left."
level: 3
lab: 9
lang: en
depends_on:
  variables: [EXTENDS, DISABLE_ERRORS_LINTERS, NATIVE_LINTERS]
  runner_options: [--native-setup, --install-hooks, --approve-repo, --revoke-repo]
  skills: [megalinter-setup, megalinter-check, megalinter-fix]
  linters: [PYTHON_RUFF, PYTHON_BANDIT, BASH_SHELLCHECK, DOCKERFILE_HADOLINT, SQL_SQLFLUFF, MARKDOWN_MARKDOWNLINT, SPELL_CSPELL]
  reporters: []
  ci: [gitHubActions]
  docs: [custom-flavors, install-native]
  hooks: []
screenshots:
  - annotated/agent/3-9-plan
  - annotated/agent/3-9-done
---

# Lab 3.9 - Capstone: the legacy service on the full platform setup

The last lab brings everything together on the service that needed it most. You decide the prompts:
the outcome is what counts.

!!! info "When you need this"

    When a repository has to use everything at once. Few do: this lab checks that you can combine the pieces.

## The situation

Ravi's team got used to MegaLinter on `reviewer-stats` during the rollout. Now he wants it to be like
Patchwork: the shared rules, the fast image, the hooks, and no debt left.

## Before you start

- Labs 3.1 to 3.8 are done

## Steps

### 1. Finish the rollout

Goal: `reviewer-stats` on the full platform setup.

#### Do

1. Work with your agent on `megalinter-training-legacy`, one pull request at a time. What has to be true
   at the end:
    - its `.mega-linter.yml` extends the shared configuration
    - its workflow runs your custom flavor (add the linters it needs to the flavor if some are missing)
    - its `README.md` tells the team how to install the MegaLinter git hooks, and they run in your clone,
      which you approve in a terminal as in Lab 2.8
    - `DISABLE_ERRORS_LINTERS` is empty: every legacy error is fixed, or justified with a reason. Only
      `SPELL_LYCHEE`, kept non-blocking by the shared configuration, may stay
    - the last MegaLinter run on its `main` branch is green: since Lab 3.8, pushes to `main` lint the
      whole repository
2. Give your agent these five points and ask for a plan first. It proposes one pull request per kind
   of fix, with the errors each one removes **(1)**, how it checks each merge **(2)**, and the decisions it
   needs from you before it starts, such as an error to justify or a container user. Answer them, then let it
   work through the pull requests: you may let it merge each one once it is green

![The agent's plan for the legacy service: one pull request per kind of fix with the errors it removes, and the notes on how each merge is checked](../../_assets/annotated/agent/3-9-plan.png)

#### Why

This is the platform engineer's job: one rule set, one image, fast local feedback and CI as the gate,
on old code as well as new. The previous labs gave you every piece; this one asks you to assemble them
without step-by-step prompts.

#### You should now see

All five points true, and green. The agent checks each one on `main` **(3)**, lists the exceptions it
added with their reasons **(4)**, and what linting could not prove, for you to check **(5)**:

![The agent's final report: the five points true on main, the exceptions it added with their reasons, and what it could not verify](../../_assets/annotated/agent/3-9-done.png)

## You finished the course

You made MegaLinter part of the way your team delivers with coding agents, tuned it, then went further:
shared configuration, required checks everywhere, your own rule, your own image, observability and a legacy
rollout. In your own repositories, start with Level 1, tune with Level 2, and take from Level 3 only what
you need.

Your machine still trusts the practice repositories: open a terminal in your Patchwork clone, then in your
`megalinter-training-legacy` clone, and run the approval command of Lab 2.8 with `--revoke-repo` in each.

## If it goes wrong

- **The flavor lacks a linter reviewer-stats needs**: add it to `megalinter-custom-flavor.yml`, wait for
  the build, then run the legacy workflow again
- **A check of GitHub code scanning is red**: the agent added the upload to the Security tab, which reports
  the whole debt at once. It is not one of the five points: ask it to leave the upload out
- **A fix in the legacy code changes its behavior**: `reviewer-stats` has no tests. Ask your agent to add
  a test before a risky fix

## Check your work

```text title="Ask your agent"
Check my work on Level 3 with the course CLI:
npx -y github:oxsecurity/megalinter-training check --level 3
```

Then claim your **MegaLinter Platform Engineer** badge:

```text title="Ask your agent"
Give me the link to claim my Level 3 badge:
npx -y github:oxsecurity/megalinter-training claim --level 3
```

## Go deeper

- [MegaLinter documentation](https://megalinter.io/latest/)
- Star [oxsecurity/megalinter](https://github.com/oxsecurity/megalinter) if the course helped you
