---
id: lab-2-5
title: "Lab 2.5 - Secrets and vulnerable dependencies"
description: "Remove the hackathon secret, bump the vulnerable pins and justify the ignores that remain, with your agent."
level: 2
lab: 5
lang: en
depends_on:
  variables: [REPOSITORY_TRIVY_ARGUMENTS]
  runner_options: []
  skills: [megalinter-fix, megalinter-check]
  linters: [REPOSITORY_BETTERLEAKS, REPOSITORY_SECRETLINT, REPOSITORY_TRIVY, REPOSITORY_OSV_SCANNER, REPOSITORY_GRYPE]
  reporters: []
  ci: [gitHubActions]
  docs: [config-variables-security]
  hooks: []
---

# Lab 2.5 - Secrets and vulnerable dependencies

The teammates' pull request holds an API key in the code, a password in a webhook URL, and packages
with known vulnerabilities. This lab removes the secrets, upgrades the packages, and merges the pull
request green.

## The situation

Aiko pasted the code host key in `github_client.py` "just for the demo". Tomás put the webhook password
in its URL. And `PyYAML 5.3`, `Jinja2 2.10`, `lodash 4.17.15` and `axios 0.21.1` were the versions in an
old tutorial. His branch also brought back the `requests` version of the hackathon and dropped the
`certifi` and `idna` pins you added in Level 1. Five scanners found all this: betterleaks, secretlint,
trivy, osv-scanner and grype.

## Before you start

- Lab 2.4 is done, and your clone is on the teammates' branch

## Steps

### 1. Remove the secrets

Goal: no secret left in the code.

#### Do

1. Send:

    ```text title="Ask your agent"
    Remove the secrets MegaLinter found on this branch: read them from environment
    variables, documented in the README.
    ```

#### Why

A secret in a repository is leaked as soon as it is pushed: removing it from the code stops the leak,
it does not undo it. In real life you would also **revoke the key** and create a new one, because the
old commits still hold it. This one is fake, made for the course, so there is nothing to revoke.

There is no threshold to lower in this lab, and none to add: a secret or a known vulnerability is never
accepted as debt. Lab 1.4 fixed its security findings the same day, for the same reason.

#### You should now see

`os.environ` in `github_client.py`, no password in `notifications.yml`, and two variables documented.

### 2. Upgrade the vulnerable packages

Goal: no dependency with a known vulnerability.

#### Do

1. Send:

    ```text title="Ask your agent"
    Upgrade the vulnerable dependencies MegaLinter found, and check the API still works.
    ```

#### Why

Upgrading is the fix. An ignore entry is for the rare case where no fixed version exists or the
vulnerable code is provably unreachable, and then it needs a reason and ideally an expiry date.

#### You should now see

`PyYAML`, `Jinja2`, `requests`, `lodash` and `axios` at fixed versions, `certifi` and `idna` pinned again,
and `web/package-lock.json` updated.

### 3. Merge the teammates' pull request

Goal: the whole hackathon on `main`, green.

#### Do

1. Send:

    ```text title="Ask your agent"
    Push, and tell me when MegaLinter is green on my teammates' pull request.
    ```

2. Merge the pull request on GitHub.

#### Why

This is the moment Tomás asked for: his code on `main`, without lowering the bar set in Level 1. The
ruleset of Lab 1.5 would have refused anything else. If something is still red, the agent handles it the
way Labs 2.3 and 2.4 did: exclude, fix, or configure with a reason, never a higher threshold.

#### You should now see

Tomás's pull request merged, with a green **MegaLinter** check.

## If it goes wrong

- **A vulnerability has no fixed version yet**: ask your agent to ignore that one identifier in the
  scanner's ignore file, with a comment giving the reason and a date to look again
- **GitHub push protection blocks a push**: it found a real secret pattern. Remove the secret from the
  commit before pushing; the course key is designed never to trigger it

## Check your work

```text title="Ask your agent"
Check my work on Lab 2.5:
npx -y github:oxsecurity/megalinter-training check --lab 2.5
```

## Go deeper

- [Security variables](https://megalinter.io/latest/config-variables-security/)
- [Removing sensitive data from a repository](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository)
