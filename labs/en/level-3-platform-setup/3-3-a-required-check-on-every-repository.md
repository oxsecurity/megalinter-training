---
id: lab-3-3
title: "Lab 3.3 - A required check on every repository"
description: "Let your agent require the MegaLinter check with a ruleset, then land the CLI fixes through a green pull request."
level: 3
lab: 3
lang: en
depends_on:
  variables: []
  runner_options: []
  skills: [megalinter-check, megalinter-fix]
  linters: [JAVASCRIPT_ES, JAVASCRIPT_STANDARD, MARKDOWN_MARKDOWNLINT, YAML_YAMLLINT]
  reporters: [GitHubComment]
  ci: [gitHubActions]
  docs: [install-github, reporters]
  hooks: []
---

# Lab 3.3 - A required check on every repository

In Lab 1.5 you clicked a ruleset together for one repository. A platform has many, and the rule must
be the same on each: this lab has your agent write it through the GitHub API, then lands the CLI fixes
behind it.

## The situation

Kwame wants the CLI to keep the bar of Patchwork without anyone policing it: "If MegaLinter is red,
nobody merges, not even me." The platform team wants the same rule on every repository, written once
and applied the same way.

## Before you start

- Lab 3.2 is done: the pull request of the setup is open and its MegaLinter check is red

## Steps

### 1. Require the MegaLinter check, as code

Goal: `main` of `megalinter-training-cli` requires the MegaLinter check, through a ruleset.

#### Do

1. Send:

    ```text title="Ask your agent"
    In megalinter-training-cli, create with the GitHub CLI an active branch ruleset named
    main, targeting the default branch, that requires the MegaLinter status check, like
    the one of my Patchwork fork. Save the ruleset JSON in my megalinter-training-config
    repository as rulesets/main.json, so any new repository gets the same rule. Show me
    the rules that now apply to main in both repositories.
    ```

#### Why

A ruleset is JSON: what you clicked in Lab 1.5 can be written once, kept with the shared configuration,
and applied to each repository with one API call. In a GitHub organization, one organization ruleset
can even target every repository at once. The check is found by its name, `MegaLinter`, the name of
the job of the workflow the installer wrote.

<details markdown="1"><summary>Under the hood: what the agent ran</summary>

```json title="Config"
{
  "name": "main",
  "target": "branch",
  "enforcement": "active",
  "conditions": { "ref_name": { "include": ["~DEFAULT_BRANCH"], "exclude": [] } },
  "rules": [
    {
      "type": "required_status_checks",
      "parameters": {
        "strict_required_status_checks_policy": false,
        "required_status_checks": [{ "context": "MegaLinter" }]
      }
    }
  ]
}
```

```text title="What the agent ran"
gh api --method POST repos/<you>/megalinter-training-cli/rulesets --input rulesets/main.json
gh api repos/<you>/megalinter-training-cli/rules/branches/main
```

</details>

#### You should now see

In `megalinter-training-cli`, **Settings**, **Rulesets** lists `main` as Active, and the
merge box of the setup pull request shows the **MegaLinter** check as **Required**.

### 2. Fix the findings

Goal: a green MegaLinter check on the pull request.

#### Do

1. Send:

    ```text title="Ask your agent"
    In megalinter-training-cli, use the megalinter-check skill on the pull request of the
    setup, then the megalinter-fix skill to fix the findings on its branch: no disabled
    linter, every exception justified. Push and watch the MegaLinter check until it is green.
    ```

#### Why

The CLI's findings are the usual ones: an unused variable, an undefined name, formatting, a duplicate
YAML key, Markdown. The workflow of the installer gives MegaLinter the right to comment pull requests
with the job's own token, so its summary lands in the pull request with no secret to create.

#### You should now see

A green **MegaLinter** check, and a MegaLinter comment on the pull request.

### 3. Merge

Goal: the CLI on the shared setup, behind the required check.

#### Do

1. Merge the pull request.

#### You should now see

The pull request merged, with a green **MegaLinter** check marked **Required**.

## If it goes wrong

- **The ruleset is created but the merge button stays green on a red check**: the required check name
  does not match the job name. Ask your agent to compare the ruleset with the check names of the pull
  request
- **The API answers 403 or 404**: the GitHub CLI token lacks the `repo` scope, or the repository is
  not yours. Ask your agent to refresh the GitHub CLI sign-in with the `repo` scope
- **No MegaLinter comment on the pull request**: the workflow lost its `pull-requests: write`
  permission. Ask your agent to compare it with the installer's workflow

## Check your work

```text title="Ask your agent"
Check my work on Lab 3.3 with the course CLI:
npx -y github:oxsecurity/megalinter-training check --lab 3.3
```

## Go deeper

- [About rulesets](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets)
- [Reporters](https://megalinter.io/latest/reporters/), including the GitHub comment reporter
