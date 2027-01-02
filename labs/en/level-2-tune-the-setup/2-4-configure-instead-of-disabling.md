---
id: lab-2-4
title: "Lab 2.4 - Configure linters instead of disabling them"
description: "Fix the real problems, configure the rules that do not fit, and give a reason for every disable that remains."
level: 2
lab: 4
lang: en
depends_on:
  variables: [PYTHON_PYLINT_PRE_COMMANDS, PYTHON_TY_PRE_COMMANDS, DISABLE_LINTERS, DISABLE_ERRORS_LINTERS, LINTER_RULES_PATH]
  runner_options: [--native]
  skills: [megalinter-fix, megalinter-check]
  linters: [PYTHON_BANDIT, PYTHON_PYLINT, PYTHON_RUFF, PYTHON_FLAKE8, TYPESCRIPT_ES, REPOSITORY_CHECKOV, ACTION_ACTIONLINT, ACTION_ZIZMOR, SPELL_CSPELL, MARKDOWN_MARKDOWNLINT, REPOSITORY_TRIVY]
  reporters: []
  ci: [gitHubActions]
  docs: [config-linters, config-activation]
  hooks: []
screenshots:
  - annotated/agent/2-4-fixes
  - annotated/agent/2-4-question
  - annotated/agent/2-4-config
  - annotated/agent/2-4-exceptions
  - annotated/agent/2-4-trivy
  - annotated/web/pr-teammate-fixed
---

# Lab 2.4 - Configure linters instead of disabling them

The teammates' code has real problems in Python, Terraform, Kubernetes and a workflow, and a few
findings that are wrong for this project. This lab handles each one the right way, gives every
exception a reason, and pays back most of the debt you accepted in Lab 1.4.

## The situation

Under pressure, the fastest fix is `DISABLE_LINTERS`. Maya has seen that before: six months later
nobody knew why bandit was off, and a real injection shipped. Her rule from Level 1 still holds.

## Before you start

- Lab 2.3 is done, and your clone is on the teammates' branch

## Steps

### 1. Fix the real problems

Goal: the code problems fixed, in every language.

#### Do

1. Send **(1)**:

    ```text title="Ask your agent"
    Fix the MegaLinter errors of this branch. Leave the secrets and the vulnerable
    dependencies for later.
    ```

2. The `megalinter-fix` skill fixes what is clearly real, then asks you about the rest: go to step 2
   before answering.

#### Why

Each of these is a real risk or a real bug: an HTTP call without a timeout that can hang forever, an MD5
cache key and a YAML loader that runs code (bandit), a bucket anyone can read and a container with root on
the node (checkov), a workflow input pasted into a shell (actionlint, zizmor). The fix guide of each linter,
loaded by the skill, says how to fix rather than silence. The secrets and the dependencies wait for Lab 2.5:
they need decisions beyond the code.

One finding never reaches the error list: the Markdown list of `docs/hackathon.md`. `APPLY_FIXES` fixed it
during the run, so the report counts it in the **Fixed** column, and your native run fixes it in your
clone.

#### You should now see

The agent's report, and the changes not yet committed: the workflow **(2)**, the Kubernetes deployment
**(3)**, the Terraform bucket **(4)** and the Python code **(5)**, here the timeout of the GitHub request
**(6)**:

![VS Code shows the diff of github_client.py with the new timeout, beside the agent's report of the fixes per language](../../_assets/annotated/agent/2-4-fixes.png)

Here the agent also swapped `random.choice` for `secrets.choice`: that only silences bandit. Step 2 puts
it back with its reason.

### 2. Answer what is not a plain fix

Goal: false positives handled by configuration, each with a reason.

#### Do

1. The skill asks you before it disables or skips anything, or lists what needs your decision **(7)**. For the
   demo infrastructure, answer:
    - the public bucket of `infra/terraform/main.tf`: **make it private and harden it** **(8)**, and skip
      the checks that need a second region, with a reason
    - the image tag and digest of `kubernetes/deployment.yaml`: **skip them with a reason**, the demo
      cluster runs the newest hackathon build on purpose, until Patchwork has a release pipeline
    - the probes of the deployment: **skip them with a reason**, the API runs a one-shot command with no
      server to probe

    To answer all of them at once:

    ```text title="Ask your agent"
    Make the bucket private and harden it. Skip with a reason: the checks that need a
    second region, the image tag and digest (the demo runs the newest build on purpose),
    and the probes (the API is a one-shot command, there is no server).
    ```

    ![Claude Code lists what needs your decision: the pylint imports, the checkov findings left on the bucket, the values it guessed for the deployment](../../_assets/annotated/agent/2-4-question.png)

2. The skill settles the other cases by itself, or asks you about them. The right answers:
    - the team's names in `config/team.yml` (cspell): **add them to the project dictionary**
    - `random.choice` in `github_client.py` (bandit B311): **justify it inline**. It picks a backup reviewer,
      it is not security
    - `import-error` on `yaml` and `requests` (pylint, ty): **install them with
      `PYTHON_PYLINT_PRE_COMMANDS` and `PYTHON_TY_PRE_COMMANDS`**, with a comment: MegaLinter does not install the API's dependencies. Refuse a `PRE_COMMANDS` alone: it runs
      before every run, whatever the linters. If your agent wrote one:

    ```text title="Ask your agent"
    Use PYTHON_PYLINT_PRE_COMMANDS and PYTHON_TY_PRE_COMMANDS instead of PRE_COMMANDS.
    ```

#### Why

A dictionary entry is a configuration: it teaches cspell your vocabulary for every file. A justified
inline suppression is local and visible to the reader of that line. Both are correct; a
`DISABLE_LINTERS: [SPELL_CSPELL]` would be wrong, because cspell found real mistakes in Level 1.

#### You should now see

`.mega-linter.yml` drops the thresholds of Lab 1.4 **(9)** (step 3) and installs the libraries of the API
for pylint, with a comment that says why **(10)** and the command **(11)**. The agent explains it **(12)**:

![VS Code shows the diff of .mega-linter.yml: the thresholds removed and the pylint pre-command added, beside the agent's report](../../_assets/annotated/agent/2-4-config.png)

`.cspell.json` lists the names, the line of `random.choice` carries a `# nosec B311` followed by a reason,
and every checkov skip says why.

The keys to read:

- **`"words": [...]`** in `.cspell.json`: cspell accepts these words in every file of the repository
- **`# nosec B311`** at the end of the line, followed by its reason: bandit skips check B311 on that line
  only
- **`PYTHON_PYLINT_PRE_COMMANDS`**: a command MegaLinter runs before pylint. In the MegaLinter image,
  pylint has its own virtual environment: the command installs `requests` and `PyYAML` there, with the
  `pip` of that environment (`/venvs/pylint/bin/pip`) or with `venv: pylint`, so pylint can read the
  modules the API imports. It runs only when pylint does, so in CI: pylint is not in `NATIVE_LINTERS`
- **`# checkov:skip=<ID>:<reason>`** in the resource: checkov skips that check on that resource only,
  and prints the reason in its report. In a Kubernetes manifest, it is an annotation:
  `checkov.io/skip1: <ID>=<reason>`

### 3. Pay back the debt of Level 1

Goal: the thresholds of Lab 1.4 gone.

#### Do

1. Look at `.mega-linter.yml`: step 1 fixed the errors the thresholds accepted too, so the agent removed
   the `_DISABLE_ERRORS_IF_LESS_THAN` lines. Look at the README too: markdownlint is a formatter, so
   a heading it can not fix is only a warning, and the run stays green. If a threshold or the
   `### What is inside` heading is left, send:

    ```text title="Ask your agent"
    On this branch too, pay back the MegaLinter debt we accepted in Level 1: fix those
    errors, then remove the thresholds. Fix the markdownlint warnings of README.md too.
    ```

#### Why

The same skill, the same rules: the unused import and the `== None` of `app.py` (ruff, flake8), the `any`
and the unused variable of `main.ts` (eslint), the heading of the README (markdownlint), the spelling
mistakes (cspell). Each threshold removed is a linter that blocks again on its first error. A threshold
you can not remove yet goes down to the new count plus one.

Never raise a threshold for new code: Tomás's findings are fixed or justified, never added to the debt.

#### You should now see

No `_DISABLE_ERRORS_IF_LESS_THAN` line left in `.mega-linter.yml`. Only `DISABLE_ERRORS_LINTERS:
[SPELL_LYCHEE]` stays, with its reason: lychee checks websites, whose state changes without any change of
your code.

The keys to read:

- **`PYTHON_RUFF_DISABLE_ERRORS_IF_LESS_THAN`** removed: one ruff error fails the run again. Each line
  removed is debt paid
- **`TYPESCRIPT_ES_DISABLE_ERRORS_IF_LESS_THAN: 2`**, for example, if one is left: eslint's last error does
  not fail the run, a second one does. A threshold only goes down

### 4. Review every exception

Goal: no disable without a reason, anywhere.

#### Do

1. Send **(13)**:

    ```text title="Ask your agent"
    List every exception on this branch with its reason: disabled linters and rules,
    thresholds, and inline suppressions. Fix the ones without a reason, here too.
    ```

#### Why

Exceptions pile up quietly. A review where each one must say why is the cheapest way to keep a setup
honest, and it is what the badge audit checks.

#### You should now see

A short list where every exception has a reason **(14)**: `DISABLE`, `DISABLE_LINTERS`,
`DISABLE_ERRORS_LINTERS`, the thresholds, and the inline suppressions (`noqa`, `nosec`, `eslint-disable`,
`checkov:skip`...). The ones without a reason get one **(15)**:

![Claude Code lists the exceptions of the repository in a table, each with its reason, and records the missing reason of an ignored path](../../_assets/annotated/agent/2-4-exceptions.png)

### 5. Commit and watch the pull request

Goal: the fixes on Tomás's pull request, and the CI run that confirms them.

#### Do

1. Send:

    ```text title="Ask your agent"
    Commit and push.
    ```

2. The agent watches the MegaLinter job of the pull request. CI runs every linter, including the ones
   your machine does not run: when one reports something new, the agent fixes it or asks you **(16)**.
   Checkov, for example, finds more to harden on the bucket once it is private: answer as in step 2,
   with a reason for every skip **(17)**. Trivy may ask about its own checks too: answer the same way

    ![Claude Code reports what the CI run found beyond the native run, pylint, cspell and devskim, then asks how to handle five more checkov findings](../../_assets/annotated/agent/2-4-trivy.png)

#### Why

Your native run covers the linters of `NATIVE_LINTERS` only. CI is the full check: a fix often lets a
linter see further (checkov finds more to harden once the bucket is private), and a second scanner can
report what the first one reported.

#### You should now see

A MegaLinter comment where the workflow **(18)** and the infrastructure **(19)** linters pass. Only the
secrets **(21)** and the vulnerable dependencies **(20)** still fail: they are Lab 2.5. DevSkim fails too, on
the `TODO` comment next to the hard-coded key, which goes with the key. A few findings of the linters that
only run in CI, such as pylint or checkov, may be left: the agent fixes them in Lab 2.5, before the merge.

![The MegaLinter comment after the fixes: actionlint and checkov pass, the secret and dependency scanners still fail](../../_assets/annotated/web/pr-teammate-fixed.png)

## If it goes wrong

- **The check says `docs/hackathon.md` still holds the MD030 problem**: the agent discarded the fix of your
  native run with the line-ending changes of other files. Ask it to keep the fixes MegaLinter made
- **The agent works on a new branch, or opens another pull request**: ask it to bring its commits to the
  teammates' branch, and to close the other pull request. Labs 2.2 to 2.5 all happen on that branch
- **`ty` still reports `yaml` and `requests` on your machine**: a native run ignores the
  `PRE_COMMANDS` until you approve the repository, in Lab 2.8. CI runs them
- **The agent swaps `random.choice` for `secrets.choice`**: it only silences the linter, and the check of
  this lab says so. Ask for `# nosec B311` with its reason
- **cspell reports dozens of words in a configuration file the agent copied**, such as a whole
  `.pylintrc`: ask for a short file with only the settings you need
- **checkov still reports the deployment**: ask the agent to run it on the file again; a
  Kubernetes fix often needs the `securityContext` and the resource limits together
- **zizmor still reports the workflow**: the input must go through an environment variable, not be
  pasted with `${{ }}` inside `run:`
- **The agent raises a threshold to make the branch green**: refuse. New findings are fixed or justified,
  the thresholds only go down

## Check your work

```text title="Ask your agent"
Check my work on Lab 2.4:
npx -y github:oxsecurity/megalinter-training check --lab 2.4
```

## Go deeper

- [Configure linters](https://megalinter.io/latest/config-linters/)
- [Activation and deactivation](https://megalinter.io/latest/config-activation/)
