---
id: lab-2-4
title: "Lab 2.4 - Configure linters instead of disabling them"
description: "Fix the real problems, configure the rules that do not fit, and give a reason for every disable that remains."
level: 2
lab: 4
lang: en
depends_on:
  variables: [TERRAFORM_TFLINT_UNSECURED_ENV_VARIABLES, DISABLE_LINTERS, DISABLE_ERRORS_LINTERS, LINTER_RULES_PATH]
  runner_options: [--native]
  skills: [megalinter-fix, megalinter-check]
  linters: [PYTHON_BANDIT, TERRAFORM_TFLINT, REPOSITORY_CHECKOV, KUBERNETES_KUBECONFORM, ACTION_ACTIONLINT, ACTION_ZIZMOR, SPELL_CSPELL, MARKDOWN_MARKDOWNLINT]
  reporters: []
  ci: [gitHubActions]
  docs: [config-linters, config-activation]
  hooks: []
---

# Lab 2.4 - Configure linters instead of disabling them

The teammates' code has real problems in Python, Terraform, Kubernetes and a workflow, and a few
findings that are wrong for this project. This lab handles each one the right way, and gives every
exception a reason.

## The situation

Under pressure, the fastest fix is `DISABLE_LINTERS`. Maya has seen that before: six months later
nobody knew why bandit was off, and a real injection shipped. Her rule from Level 1 still holds.

## Before you start

- Lab 2.3 is done, and your clone is on the teammates' branch

## Steps

### 1. Fix the real problems

Goal: the code problems fixed, in every language.

#### Do

1. Send:

    ```text title="Ask your agent"
    Use the megalinter-fix skill on this branch to fix the real problems: the request
    without timeout, md5 and yaml.load in the cache, the unused Terraform variable, the
    public S3 bucket, the privileged container and the replicas type in Kubernetes, the
    unquoted variable and the template injection in the release-notes workflow, and the
    Markdown list. Explain each fix in one line. Run the native check, then commit.
    ```

#### Why

Each of these is a real risk or a real bug: an HTTP call that can hang forever, a YAML loader that runs
code, a bucket anyone can read, a container with root on the node, a workflow input pasted into a shell.
The fix-guide of each linter, loaded by the skill, says how to fix rather than silence.

#### You should now see

A commit touching `api/patchwork/`, `infra/`, `kubernetes/`, `.github/workflows/release-notes.yml` and `docs/`.

### 2. Configure what does not fit

Goal: false positives handled by configuration, with a reason.

#### Do

1. Send:

    ```text title="Ask your agent"
    Two findings are false positives for this project. The team's names in
    config/team.yml are not spelling mistakes: add them to the cspell dictionary of the
    project. random.choice in github_client.py picks a backup reviewer, it is not used
    for security: justify it where bandit reports it. Every suppression or setting must
    say why, in a comment. Commit.
    ```

#### Why

A dictionary entry is a configuration: it teaches cspell your vocabulary for every file. A justified
inline suppression is local and visible to the reader of that line. Both are correct; a
`DISABLE_LINTERS: [SPELL_CSPELL]` would be wrong, because cspell found real mistakes in Level 1.

#### You should now see

`.cspell.json` lists the names, and the line of `random.choice` carries a `# nosec B311` followed by a
reason.

### 3. Review every exception

Goal: no disable without a reason, anywhere.

#### Do

1. Send:

    ```text title="Ask your agent"
    List every exception in this repository: DISABLE, DISABLE_LINTERS and
    DISABLE_ERRORS_LINTERS entries in .mega-linter.yml, and every inline suppression in
    the code (noqa, nosec, eslint-disable, shellcheck disable, checkov skip...). For each,
    show the reason. Add a reason where one is missing, or remove the exception if the
    problem can be fixed.
    ```

#### Why

Exceptions pile up quietly. A review where each one must say why is the cheapest way to keep a setup
honest, and it is what the badge audit checks.

#### You should now see

A short list where every exception has a reason.

## If it goes wrong

- **kubeconform and checkov still report the deployment**: ask the agent to run both on the file again; a
  Kubernetes fix often needs the `securityContext` and the resource limits together
- **zizmor still reports the workflow**: the input must go through an environment variable, not be
  pasted with `${{ }}` inside `run:`
- **tflint fails with `Failed to install a plugin` and `401 Bad credentials`**: MegaLinter hides
  `GITHUB_TOKEN` from linters, so `tflint --init` sends a placeholder instead of the token. Ask your agent
  to add `TERRAFORM_TFLINT_UNSECURED_ENV_VARIABLES: [GITHUB_TOKEN]` to `.mega-linter.yml`

## Check your work

```text title="Ask your agent"
Check my work on Lab 2.4 with the course CLI:
npx -y github:oxsecurity/megalinter-training check --lab 2.4
```

## Go deeper

- [Configure linters](https://megalinter.io/latest/config-linters/)
- [Activation and deactivation](https://megalinter.io/latest/config-activation/)
