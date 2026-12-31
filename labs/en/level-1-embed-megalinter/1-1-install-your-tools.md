---
id: lab-1-1
title: "Lab 1.1 - Install your agent and the MegaLinter plugin"
description: "Install a coding agent, Node.js, uv, Git and the GitHub CLI, then add the MegaLinter plugin to your agent."
level: 1
lab: 1
lang: en
depends_on:
  variables: []
  runner_options: []
  skills: [megalinter-setup, megalinter-check, megalinter-fix]
  linters: []
  reporters: []
  ci: []
  docs: [agent-plugins, install-native, coding-agents]
  hooks: []
screenshots:
  - annotated/agent/1-1-tools
  - annotated/agent/1-1-agent
  - annotated/agent/1-1-skills
  - annotated/agent/1-1-check
---

# Lab 1.1 - Install your agent and the MegaLinter plugin

Everything you do in this course goes through a coding agent. This lab installs it, the few tools it
needs, and the MegaLinter plugin that teaches it how to set MegaLinter up. Except for one approval in
Lab 2.8, it is the only lab where you type commands yourself.

## The situation

It is your first morning at OX Security. Maya sends you the link to Patchwork and one sentence: "Get
MegaLinter on it, your agent knows how." Before that, your laptop needs the tools.

## Before you start

- A GitHub account. Create one for free at [github.com/signup](https://github.com/signup) if needed
- A terminal: Terminal on macOS, any shell on Linux, **Git Bash** on Windows (installed in step 1)

## Steps

### 1. Install Node.js, Git, the GitHub CLI and uv

Goal: have the four tools MegaLinter and the course rely on.

#### Do

1. Install them with your package manager:

    === "Windows"

        ```bash title="Run in a terminal"
        winget install --id OpenJS.NodeJS.LTS -e
        winget install --id Git.Git -e
        winget install --id GitHub.cli -e
        winget install --id astral-sh.uv -e
        ```

        Close the terminal, then open **Git Bash** from the Start menu for the rest of the course.

    === "macOS"

        ```bash title="Run in a terminal"
        brew install node git gh uv
        ```

    === "Linux"

        Install Git from your distribution, and Node.js 24 LTS (24.11 or later) from
        [nodejs.org](https://nodejs.org/), as distributions often ship an older one. Then:

        ```bash title="Run in a terminal"
        curl -LsSf https://astral.sh/uv/install.sh | sh
        ```

        and the GitHub CLI from [cli.github.com](https://cli.github.com/).

2. Sign in to GitHub with the GitHub CLI:

    ```bash title="Run in a terminal"
    gh auth login --web --scopes repo,workflow
    ```

#### Why

`mega-linter-runner` runs on Node.js. Native mode, which runs linters on your machine without Docker,
uses `uv` to install the Python ones. The agent uses Git and the GitHub CLI to push, open pull requests
and read CI results, exactly as you would.

#### You should now see

`node --version` **(1)**, `git --version` **(2)**, `uv --version` **(3)** and `gh auth status` **(4)** each answer
without an error.

![A terminal: node, git and uv print their versions, and gh auth status says Logged in to github.com](../../_assets/annotated/agent/1-1-tools.png)

### 2. Install a coding agent

Goal: have one coding agent working in your terminal or editor.

#### Do

1. Pick one. Any of them works for the whole course:

    === "Claude Code"

        ```bash title="Run in a terminal"
        npm install -g @anthropic-ai/claude-code
        claude
        ```

    === "Codex"

        ```bash title="Run in a terminal"
        npm install -g @openai/codex
        codex
        ```

    === "GitHub Copilot"

        ```bash title="Run in a terminal"
        npm install -g @github/copilot
        copilot
        ```

    === "Gemini CLI"

        ```bash title="Run in a terminal"
        npm install -g @google/gemini-cli
        gemini
        ```

    === "Cursor"

        Download Cursor from [cursor.com](https://cursor.com/) and open its agent panel.

2. Sign in when the agent asks, then quit it.

#### Why

The course is about setting MegaLinter up **with** an agent: you decide what you want, the agent runs
the installer, edits the configuration and fixes the code, and you check its work. Claude Code is the
reference of the examples; the prompts are plain language and work in the other four.

#### You should now see

Your agent starts and answers a "hello" **(1)** in your terminal or editor.

![A terminal: claude --version prints its version, and claude answers Hello](../../_assets/annotated/agent/1-1-agent.png)

### 3. Add the MegaLinter plugin to your agent

Goal: give your agent the MegaLinter skills: setup, check and fix.

#### Do

1. Install the plugin:

    === "Claude Code"

        Inside Claude Code, type:

        ```text title="Type in Claude Code"
        /plugin marketplace add oxsecurity/megalinter
        /plugin install megalinter@megalinter
        ```

    === "Codex"

        ```bash title="Run in a terminal"
        codex plugin marketplace add oxsecurity/megalinter
        ```

        Then open `/plugins` in Codex and install **MegaLinter**.

    === "GitHub Copilot"

        ```bash title="Run in a terminal"
        copilot plugin marketplace add oxsecurity/megalinter
        copilot plugin install megalinter@megalinter
        ```

    === "Gemini CLI"

        ```bash title="Run in a terminal"
        gemini extensions install https://github.com/oxsecurity/megalinter
        ```

    === "Cursor"

        Open **Customize**, then **Plugins**, add `https://github.com/oxsecurity/megalinter` as a plugin
        source, and install **MegaLinter**.

2. Restart your agent.

#### Why

The plugin installs four skills: `megalinter` (the entry point), `megalinter-setup`, `megalinter-check`
and `megalinter-fix`. A skill is a set of instructions your agent loads when a task matches it: with
them, "set MegaLinter up" means running the official installer with the right options, not improvising.
Claude Code, Cursor and GitHub Copilot also get three sub-agents that keep long CI logs out of the conversation.

#### You should now see

Ask your agent "Which MegaLinter skills do you have?" **(1)**. It lists the four skills, from the entry point
`megalinter` to `megalinter-fix` **(2)**, and the sub-agents the skills start **(3)**.

![Claude Code lists the four MegaLinter skills, each with what it does, then the three sub-agents](../../_assets/annotated/agent/1-1-skills.png)

## If it goes wrong

- **`winget` is not found**: update "App Installer" from the Microsoft Store, or install each tool from
  its website
- **`gh auth login` fails behind a company proxy**: use `gh auth login --with-token` with a token
  created at [github.com/settings/tokens](https://github.com/settings/tokens), with the scopes `repo`,
  `workflow`, `read:org` and `gist`
- **The agent does not list the skills**: restart it. With Claude Code, `/plugin` shows whether
  `megalinter@megalinter` is enabled

## Check your work

From now on, your agent runs the course checks. Ask it:

```text title="Ask your agent"
Check my work on Lab 1.1 with the course CLI:
npx -y github:oxsecurity/megalinter-training check --lab 1.1
```

The agent runs the check and reads its result **(1)**:

![Claude Code runs the course check: Lab 1.1 passes, the four tools are installed](../../_assets/annotated/agent/1-1-check.png)

## Go deeper

- [MegaLinter for coding agents](https://megalinter.io/beta/agentic-engineering/)
- [Install the agent plugin](https://megalinter.io/latest/agent-plugins/) for every agent
- [Native mode](https://megalinter.io/beta/install-native/), which you set up in Lab 1.3
