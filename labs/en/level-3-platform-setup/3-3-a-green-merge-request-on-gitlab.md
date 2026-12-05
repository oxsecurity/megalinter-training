---
id: lab-3-3
title: "Lab 3.3 - A green merge request on GitLab"
description: "Fix the CLI findings through a merge request, with MegaLinter results in the merge request."
level: 3
lab: 3
lang: en
depends_on:
  variables: [GITLAB_ACCESS_TOKEN_MEGALINTER, GITLAB_COMMENT_REPORTER]
  runner_options: []
  skills: [megalinter-check, megalinter-fix]
  linters: [JAVASCRIPT_ES, JAVASCRIPT_STANDARD, MARKDOWN_MARKDOWNLINT, YAML_YAMLLINT]
  reporters: [GitlabComment]
  ci: [gitLabCI]
  docs: [install-gitlab, reporters]
  hooks: []
---

# Lab 3.3 - A green merge request on GitLab

The skills that watch a GitHub pull request watch a GitLab merge request just as well. This lab fixes
the CLI findings and lets MegaLinter comment the merge request, as it does on GitHub.

## The situation

Kwame reviews in GitLab and wants the MegaLinter results in the merge request, not in a job log.

## Before you start

- Lab 3.2 is done: the merge request of the setup is open and its pipeline is red

## Steps

### 1. Let MegaLinter comment merge requests

Goal: a token MegaLinter can use to comment.

#### Do

1. In GitLab, open your project, **Settings**, **Access tokens**, and create a token named `megalinter`
   with the **Developer** role and the **api** scope.
2. Copy it, then open **Settings**, **CI/CD**, **Variables**, and add a variable
   `GITLAB_ACCESS_TOKEN_MEGALINTER` with the token as value, **Masked** and not **Protected**.

#### Why

The GitLab comment reporter needs a token with the `api` scope to post on the merge request. A masked
variable never appears in job logs. Not protected, because merge request branches are not protected.

#### You should now see

`GITLAB_ACCESS_TOKEN_MEGALINTER` in the variables list, with its value hidden.

### 2. Fix the findings

Goal: a green pipeline on the merge request.

#### Do

1. Send:

    ```text title="Ask your agent"
    In megalinter-training-cli, use the megalinter-check skill on the merge request, then
    the megalinter-fix skill to fix the findings on its branch: no disabled linter, every
    exception justified. Push and watch the pipeline until it is green.
    ```

#### Why

`megalinter-check` reads GitLab pipelines as well as GitHub Actions. The CLI's findings are the usual
ones: an unused variable, an undefined name, formatting, a duplicate YAML key, Markdown.

#### You should now see

A green pipeline, and a MegaLinter comment on the merge request.

### 3. Merge

Goal: the CLI on the shared setup, on GitLab.

#### Do

1. Merge the merge request in GitLab.

#### You should now see

The merge request merged, with a successful pipeline.

## If it goes wrong

- **No comment on the merge request**: the variable is protected, or the token lacks the `api` scope
- **You ran out of compute minutes**: wait for the monthly reset, or run the check with your agent
  natively and push only once it is green

## Check your work

```text title="Ask your agent"
Check my work on Lab 3.3 with the course CLI:
npx -y github:oxsecurity/megalinter-training check --lab 3.3 --gitlab https://gitlab.com/<you>/megalinter-training-cli
```

## Go deeper

- [Reporters](https://megalinter.io/latest/reporters/), including the GitLab comment reporter
