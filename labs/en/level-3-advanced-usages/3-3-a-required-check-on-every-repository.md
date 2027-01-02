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
screenshots:
  - annotated/web/cli-required
  - annotated/web/cli-required-green
---

# Lab 3.3 - A required check on every repository

In Lab 1.6 you created a ruleset by hand for one repository. A platform has many, and the rule must
be the same on each: this lab has your agent write it through the GitHub API, then lands the CLI fixes
behind it.

!!! info "When you need this"

    When the same required check must exist on many repositories. For one or two, the clicks of Lab 1.6 are
    enough.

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
    Require the MegaLinter check on main of megalinter-training-cli with a ruleset created
    through the GitHub API. Save the JSON of the request as rulesets/main.json in
    megalinter-training-config, through a pull request that you merge.
    ```

2. The file keeps the request fields only. The answer of the API also holds the `id`, dates and links of the
   ruleset, which mean nothing in another repository: if your agent saved them, or did not merge the file,
   send:

    ```text title="Ask your agent"
    Keep only the fields of the request in rulesets/main.json, and merge it through a
    pull request.
    ```

#### Why

A ruleset is JSON: what you clicked in Lab 1.6 can be written once, kept with the shared configuration,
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

In `megalinter-training-cli`, **Settings**, **Rulesets** lists the ruleset (`main`, or the name your
agent gave it) as Active, and the merge box of the setup pull request shows each **MegaLinter** check as
**Required** **(1)**: two, or three when the workflow also sends its findings to the Security tab. The merge button stays grey **(2)** while they fail:

![The merge box of the CLI's setup pull request: three failing MegaLinter checks, each marked Required, and a grey merge button](../../_assets/annotated/web/cli-required.png)

### 2. Fix the findings

Goal: a green MegaLinter check on the pull request.

#### Do

1. Send:

    ```text title="Ask your agent"
    Make the setup pull request of megalinter-training-cli green: fix every finding, with no
    threshold and no disabled rule.
    ```

2. The `megalinter-check` skill reads the failed check, then `megalinter-fix` fixes the findings. If they
   ask you, answer:
    - **Disable a linter or a rule**: **no**, fix it. An exception is fine only with its reason in a comment
    - **Push the fixes**: **yes**

#### Why

The CLI's findings are the usual ones: an unused variable, an undefined name, formatting, a duplicate
YAML key, Markdown. The workflow of the installer gives MegaLinter the right to comment pull requests
with the job's own token, so its summary lands in the pull request with no secret to create.

#### You should now see

A green **MegaLinter** check, and a MegaLinter comment on the pull request. The merge box says so
**(3)**, the checks are still **Required** **(4)**, and the merge button is green **(5)**:

![The merge box of the CLI's setup pull request: all checks have passed, each MegaLinter check marked Required, and a green merge button](../../_assets/annotated/web/cli-required-green.png)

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
- **The pull request stays blocked after a commit of MegaLinter**: the checks of its fix commit wait for an
  approval (`action_required`), as in Lab 2.7. Ask your agent to pull the commit and push an empty commit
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
