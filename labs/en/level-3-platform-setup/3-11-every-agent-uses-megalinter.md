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
    Write an AGENTS.md at the root of Patchwork for every coding agent: how to run the
    MegaLinter native check before committing, that CI runs more linters, that a disable
    always needs a reason, and to use the MegaLinter skills to check and fix. Keep it
    short. If our agent reads another file by default (CLAUDE.md, GEMINI.md,
    .github/copilot-instructions.md), make that file point to AGENTS.md.
    ```

#### Why

`AGENTS.md` is read by most coding agents. A few read their own file first: a one-line pointer avoids
keeping two texts in sync.

#### You should now see

`AGENTS.md` with the rules of your setup, and pointers where your agent needs them.

### 2. Share the skills with the repository

Goal: every agent can load the MegaLinter skills, even without the plugin.

#### Do

1. Send:

    ```text title="Ask your agent"
    Read https://megalinter.io/latest/install-agent-skills/ and make the MegaLinter skills
    available to every agent working on this repository: commit them in the project, or
    enable the plugin for the project where the agent supports it. Then open a pull
    request with this and AGENTS.md, and watch it until it is green.
    ```

2. Merge it.

#### Why

A skill committed in the repository travels with it: a teammate who clones Patchwork gets the skills of
the version the team agreed on. Claude Code can also enable a plugin for a project in its committed
`.claude/settings.json`.

#### You should now see

The skills in the repository (for example `.agents/skills/megalinter-check/SKILL.md`), or the plugin
enabled in `.claude/settings.json`, and the pull request merged.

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
