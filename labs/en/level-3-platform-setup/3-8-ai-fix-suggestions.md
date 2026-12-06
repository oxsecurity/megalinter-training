---
id: lab-3-8
title: "Lab 3.8 - AI fix suggestions in pull request comments"
description: "Turn on the LLM advisor with a free Google AI Studio key and read its suggestions in a pull request."
level: 3
lab: 8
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

# Lab 3.8 - AI fix suggestions in pull request comments

Not every teammate works with a coding agent. The LLM advisor adds a fix suggestion for each error
directly in the MegaLinter comment of the pull request, so anyone reading it knows what to change.

## The situation

Contributors from other teams open pull requests on Patchwork from the GitHub web editor. They see a
red check and a list of errors, and do not know where to start. Maya wants suggestions next to the
errors.

## Before you start

- Lab 3.7 is done
- A Google account, to create a free key at [Google AI Studio](https://aistudio.google.com/apikey)

## Steps

### 1. Create the key and store it

Goal: a model key in your fork's secrets.

#### Do

1. Create an API key in Google AI Studio and copy it.
2. In your fork, add the repository secret `GOOGLE_API_KEY` with the key.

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
    Following https://megalinter.io/latest/llm-advisor/, turn on the LLM advisor on
    Patchwork with a fast Gemini model and our GOOGLE_API_KEY secret. Merge nothing yet.
    ```

#### Why

`LLM_ADVISOR_ENABLED`, `LLM_PROVIDER` and `LLM_MODEL_NAME` are enough. `LLM_ADVISOR_LEVEL` decides
whether warnings get suggestions too; the default, errors only, keeps the calls few.

#### You should now see

The three settings in `.mega-linter.yml` or the workflow, and the secret passed to the step.

### 3. See a suggestion

Goal: a pull request comment with AI suggestions.

#### Do

1. Send:

    ```text title="Ask your agent"
    On that branch, add a deliberate unused variable to the API and open a pull request.
    Tell me when the MegaLinter comment is posted.
    ```

2. Read the comment: below the errors, a section **AI-Powered Fix Suggestions**.
3. Ask your agent to remove the deliberate error, wait for green, and merge.

#### You should now see

The comment with suggestions on the pull request, then the pull request merged green.

## If it goes wrong

- **No AI section in the comment**: check the job log for the advisor; a wrong model name or a quota
  error is printed there
- **429 errors**: the free quota is per minute. Re-run the job later

## Check your work

```text title="Ask your agent"
Check my work on Lab 3.8 with the course CLI:
npx -y github:oxsecurity/megalinter-training check --lab 3.8
```

## Go deeper

- [LLM advisor](https://megalinter.io/latest/llm-advisor/) and [LLM providers](https://megalinter.io/latest/llm-providers/)
