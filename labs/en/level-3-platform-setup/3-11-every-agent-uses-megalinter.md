---
id: lab-3-11
title: "Lab 3.11 - Every agent on the team uses MegaLinter"
description: "Commit the MegaLinter skills and the agent instructions, so every teammate's agent checks its own work."
level: 3
lab: 11
lang: en
depends_on:
  variables: []
  runner_options: []
  skills: [megalinter, megalinter-check, megalinter-fix, megalinter-setup]
  linters: []
  reporters: []
  ci: []
  docs: [install-agent-skills, agent-plugins, agentic-engineering]
  hooks: []
screenshots:
  - annotated/agent/3-11-agents
  - annotated/agent/3-11-skills
---

# Lab 3.11 - Every agent on the team uses MegaLinter

You installed the MegaLinter plugin on your own machine. Your teammates use other agents, and some never
installed anything. This lab puts what every agent needs in the repository itself.

## The situation

Aiko uses Codex, Tomás uses Copilot, Ravi uses Cursor. Their agents write code that fails MegaLinter in
CI, because nothing tells them to check first. Maya: "Make the repository teach the agents."

## Before you start

- Labs 3.1 to 3.10 are done

## Steps

### 1. Write the agent instructions

Goal: a file every agent reads, telling it to use MegaLinter.

#### Do

1. Send:

    ```text title="Ask your agent"
    Write a short AGENTS.md telling every coding agent to check its work on Patchwork with
    MegaLinter before committing, and never to disable a rule without a reason. Make our
    agent's own instructions file point to it.
    ```

#### Why

`AGENTS.md` is read by most coding agents. A few read their own file first: a one-line pointer avoids
keeping two texts in sync.

#### You should now see

`AGENTS.md` with the rules of your setup: check with MegaLinter before committing **(1)**, never
disable a rule without a reason **(2)**. The agent sums them up **(3)**, and creates or completes its
own instructions file as a pointer **(4)**:

![VS Code shows AGENTS.md with its two rules, beside the agent's summary and the CLAUDE.md pointer it created](../../_assets/annotated/agent/3-11-agents.png)

### 2. Share the skills with the repository

Goal: every agent can load the MegaLinter skills, even without the plugin.

#### Do

1. Send:

    ```text title="Ask your agent"
    Make the MegaLinter skills available to every agent working on Patchwork
    (https://megalinter.io/latest/install-agent-skills/), and get a pull request with this
    and AGENTS.md green.
    ```

2. Merge it.

#### Why

A skill committed in the repository travels with it: a teammate who clones Patchwork gets the skills of
the version the team agreed on. Claude Code can also enable a plugin for a project in its committed
`.claude/settings.json`.

#### You should now see

The skills in the repository (for example `.agents/skills/megalinter-check/SKILL.md`), or the plugin
enabled in `.claude/settings.json`, and the pull request merged. The first run may fail on the copied
skills: the agent then excludes them with a reason in `.mega-linter.yml` **(5)**, tells why **(6)**, and
points out the exceptions a reviewer should look at, as `AGENTS.md` asks **(7)**:

![VS Code shows the exclusion of the committed skills in .mega-linter.yml, beside the agent's explanation of the first failed run and of each exception](../../_assets/annotated/agent/3-11-skills.png)

## If it goes wrong

- **MegaLinter lints the committed skills**: they are Markdown and follow the MegaLinter rules; if a
  linter disagrees with them, exclude the skills folder with a reason
- **Two copies of the skills**: plugin and committed skills together load the skills twice. Keep one

## Check your work

```text title="Ask your agent"
Check my work on Lab 3.11 with the course CLI:
npx -y github:oxsecurity/megalinter-training check --lab 3.11
```

## Go deeper

- [MegaLinter for coding agents](https://megalinter.io/beta/agentic-engineering/)
- [Install the skills](https://megalinter.io/latest/install-agent-skills/)
