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
  linters: [REPOSITORY_BETTERLEAKS, REPOSITORY_SECRETLINT, REPOSITORY_TRIVY, REPOSITORY_OSV_SCANNER]
  reporters: []
  ci: [gitHubActions]
  docs: [config-variables-security]
  hooks: []
screenshots:
  - annotated/agent/2-5-secrets
  - annotated/agent/2-5-deps
  - annotated/web/pr-teammate-green
  - annotated/web/pr-teammate-mergebox
---

# Lab 2.5 - Secrets and vulnerable dependencies

The teammates' pull request holds an API key in the code, a password in a webhook URL, and packages
with known vulnerabilities. This lab removes the secrets, upgrades the packages, and merges the pull
request green.

## The situation

Aiko pasted the code host key in `github_client.py` "just for the demo". Tomás put the webhook password
in its URL. And `PyYAML 5.3`, `Jinja2 2.10`, `lodash 4.17.15` and `axios 0.21.1` were the versions in an
old tutorial. Four scanners found all this: betterleaks, secretlint, trivy and osv-scanner.

## Before you start

- Lab 2.4 is done, and your clone is on the teammates' branch

## Steps

### 1. Remove the secrets

Goal: no secret left in the code.

#### Do

1. Send **(1)**:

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

The key of `github_client.py` gone **(2)**, read from `os.environ` instead **(3)**, no password in
`notifications.yml`, and the two variables documented in the README **(4)**. The agent reminds you that the
old commits still hold the secrets **(5)**: in real life, revoke them.

![VS Code shows the diff of github_client.py, the hard-coded key replaced by an environment variable, beside the agent's table of the two secrets](../../_assets/annotated/agent/2-5-secrets.png)

### 2. Upgrade the vulnerable packages

Goal: no dependency with a known vulnerability.

#### Do

1. Send **(6)**:

    ```text title="Ask your agent"
    Upgrade the vulnerable dependencies MegaLinter found, and check the API still works.
    ```

#### Why

Upgrading is the fix. An ignore entry is for the rare case where no fixed version exists or the
vulnerable code is provably unreachable, and then it needs a reason and ideally an expiry date.

#### You should now see

`PyYAML`, `Jinja2`, `lodash` and `axios` at fixed versions **(7)** **(8)**, the pins you fixed in Level 1
kept, and `web/package-lock.json` updated. The agent shows how it checked that the API still works **(9)**:

![VS Code shows the diff of requirements.txt with PyYAML and Jinja2 upgraded, beside the agent's table of the upgrades and its checks](../../_assets/annotated/agent/2-5-deps.png)

### 3. Merge the teammates' pull request

Goal: the whole hackathon on `main`, green.

#### Do

1. Send:

    ```text title="Ask your agent"
    Push, and tell me when MegaLinter is green on the pull request of this branch.
    ```

2. If something is still red, usually from the linters that only run in CI, send:

    ```text title="Ask your agent"
    Fix what is still red, as in Lab 2.4: a fix first, otherwise a configuration or an
    exception with its reason. The packages pylint and ty miss are installed in CI
    only, with the PRE_COMMANDS of each linter: these two linters stay in CI.
    Push, and watch the pull request until it is green.
    ```

3. When the agent says MegaLinter is green **(10)**, open the pull request on GitHub: all checks have
   passed **(11)**. Click **Merge pull request** **(12)**, then **Confirm merge**, and tell your agent to go back to an up
   to date `main`.

    ![The MegaLinter comment of the teammate pull request: Success with warnings](../../_assets/annotated/web/pr-teammate-green.png)

    ![The merge box of the teammate pull request: all checks have passed, and the Merge pull request button](../../_assets/annotated/web/pr-teammate-mergebox.png)

#### Why

This is the moment Tomás asked for: his code on `main`, without lowering the bar set in Level 1. The
ruleset of Lab 1.6 would have refused anything else. What is still red is handled the way
Labs 2.3 and 2.4 did: exclude, fix, or configure with a reason, never a higher threshold.

#### You should now see

Tomás's pull request merged, with a green **MegaLinter** check. Only warnings are left, and they do not
block. lychee's broken link in the README stays: Lab 1.4 accepted it for good, a website can break without
any change of your code. Others, such as bash-exec on scripts that are not executable, are quick fixes for
later.

## If it goes wrong

- **GitHub can not merge: the MegaLinter check is missing on the last commit**, a `[MegaLinter] Apply
  linters fixes` commit pushed by CI after the green run. GitHub waits for an approval before it runs the
  workflows of that commit. Ask the agent to pull it and push an empty commit: your push runs the check
- **A vulnerability has no fixed version yet**: ask your agent to ignore that one identifier in the
  scanner's ignore file, with a comment giving the reason and a date to look again
- **The local run does not find the vulnerabilities**: the vulnerability database of a native scanner can
  be old. The agent reads the findings of the last CI run instead, and the next CI run confirms the
  upgrade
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
