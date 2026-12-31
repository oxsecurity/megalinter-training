---
id: lab-2-10
title: "Lab 2.10 - AI fix suggestions in pull request comments"
description: "Turn on the LLM advisor with a free Google AI Studio key and read its suggestions in a pull request."
level: 2
lab: 10
lang: en
depends_on:
  variables: [LLM_ADVISOR_ENABLED, LLM_PROVIDER, LLM_MODEL_NAME, LLM_ADVISOR_LEVEL, GOOGLE_API_KEY]
  runner_options: []
  skills: [megalinter-setup]
  linters: []
  reporters: [GitHubComment]
  ci: [gitHubActions]
  docs: [llm-advisor, llm-providers]
  hooks: []
---

# Lab 2.10 - AI fix suggestions in pull request comments

Not every contributor works with a coding agent. The LLM advisor adds a fix suggestion for each error
directly in the MegaLinter comment of the pull request, so anyone reading it knows what to change.

## The situation

Contributors from other teams open pull requests on Patchwork from the GitHub web editor. They see a
red check and a list of errors, and do not know where to start. Maya wants suggestions next to the
errors.

## Before you start

- Lab 2.9 is done
- A Google account, to create a free key at [Google AI Studio](https://aistudio.google.com/apikey)

## Steps

### 1. Create the key and store it

Goal: a model key in your fork's secrets.

#### Do

1. Create an API key in Google AI Studio and copy it.
2. In your fork, open **Settings**, **Secrets and variables**, **Actions**, then **New repository secret**:
   name `GOOGLE_API_KEY`, value the key.

#### Why

The free tier of Google AI Studio is enough for a few pull requests a day. The key stays in GitHub
secrets. The advisor skips pull requests opened by bots, to save calls.

#### You should now see

`GOOGLE_API_KEY` in the repository secrets.

### 2. Turn the advisor on

Goal: AI suggestions in the MegaLinter pull request comment.

#### Do

1. Send:

    ```text title="Ask your agent"
    Following https://megalinter.io/beta/llm-advisor/, turn on the LLM advisor on
    Patchwork with a fast Gemini model and our GOOGLE_API_KEY secret. Merge nothing yet.
    ```

#### Why

`LLM_ADVISOR_ENABLED`, `LLM_PROVIDER` and `LLM_MODEL_NAME` are enough. `LLM_ADVISOR_LEVEL` decides
whether warnings get suggestions too; the default, errors only, keeps the calls few.

#### You should now see

`LLM_PROVIDER: google` and `LLM_MODEL_NAME` in `.mega-linter.yml` or the workflow, and `GOOGLE_API_KEY` passed
to the MegaLinter step from the secret. The workflow already holds `LLM_ADVISOR_ENABLED`, as an expression that
skips the pull requests of the bots: keep it, it wins over `.mega-linter.yml`.

### 3. See a suggestion

Goal: a pull request comment with AI suggestions.

#### Do

1. Send:

    ```text title="Ask your agent"
    On that branch, add a deliberate unused variable to a function of the API. Skip the
    git hooks and the check on my machine, this once: I want CI to find it. Open a pull
    request, and tell me when the MegaLinter comment is posted.
    ```

2. Read the comment: under **Detailed Issues**, unfold a linter in error. Below its log comes
   **AI-Powered Fix Suggestions**. Read it now: the next run replaces the text of the comment.
3. Ask your agent to remove the deliberate error, wait for green, and merge. Then tell it to go back to an
   up to date `main`.

#### You should now see

The comment with suggestions on the pull request, then the pull request merged green.

## If it goes wrong

- **No AI section in the comment**: check the job log for the advisor; a wrong model name or a quota
  error is printed there
- **The job log says nothing about the advisor**: without a key, it turns itself off. Ask your agent to check that
  the workflow passes `GOOGLE_API_KEY` to the MegaLinter step
- **429 errors**: the free quota is per minute and per day. Re-run the job later

## Check your work

```text title="Ask your agent"
Check my work on Lab 2.10 with the course CLI:
npx -y github:oxsecurity/megalinter-training check --lab 2.10
```

## Go deeper

- [LLM advisor](https://megalinter.io/beta/llm-advisor/) and [LLM providers](https://megalinter.io/beta/llm-providers/)
