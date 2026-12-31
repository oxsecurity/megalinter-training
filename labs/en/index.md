---
title: "Embed MegaLinter in your agentic delivery"
description: "A free hands-on course: make MegaLinter v11 part of the way coding agents deliver your code, in CI and natively, in three levels with a badge each."
lang: en
---

# Embed MegaLinter in your agentic delivery

Coding agents write more code than anyone can review line by line. In this free, hands-on course, you make
[MegaLinter](https://megalinter.io/) part of the way a team delivers with agents, on an existing repository:

1. **The agent writes** the change, on a branch
2. **MegaLinter checks it on the machine**, in seconds, and the agent fixes what it finds
3. **MegaLinter checks everything in CI**, and writes the result in the pull request
4. **You review and merge**: `main` only accepts green

Your coding agent does the typing: you decide, it acts, and you check what it did.

!!! info "Fictional story and code"

    The company is real. The hackathon, the team, Patchwork and its code are fictional, and some
    problems in the code are deliberate: the course teaches you to set MegaLinter up to find them.

## The story

You have just joined **OX Security**, the company that publishes MegaLinter, whose mission is a world
where software secures itself. Last month, an internal 48-hour hackathon produced **Patchwork**: a
prototype that gathers the open pull requests of every repository in one place and suggests who should
review each of them. It won, and its team keeps building it with coding agents. Now it has to become
maintainable, and Maya, who led the hackathon team, gives you your first mission: make MegaLinter part of
how Patchwork is delivered.

In Level 2, the rest of the team pushes the parts they never merged. In Level 3, Kwame's team keeps the
Patchwork command-line client in its own repository, and the platform team asks you to bring an old
service in without blocking anyone.

## The levels

<!-- levels-table -->

- **Level 1** is for every repository: the setup, in CI and on the machine
- **Level 2** makes that setup fast, precise and easy to live with
- **Level 3** shows the advanced features. A repository rarely needs them all: you try each one, to know when
  to use it

## How it works

- **You fork this course on GitHub.** Your agent turns the fork into the Patchwork repository: that is
  where you work, in public, and what the badge audit reads
- **Every action is a prompt to your coding agent**, or a click in GitHub, except the installation of the
  tools (Lab 1.1) and one approval (Lab 2.8). You read what the
  agent proposes, accept or correct it, and check the result. Commands appear only in folded "Under the
  hood" blocks, to show what the agent ran
- **Any of five agents works**: Claude Code, Codex, GitHub Copilot, Gemini CLI or Cursor. The prompts are
  plain language: write them in your own language if you prefer. Claude Code is the reference of the examples
- **MegaLinter v11.** The course teaches v11, its native mode and its agent skills. Until v11 is released,
  the labs use its beta
- **Each lab ends with a check** your agent runs, and each level with a badge you claim through a GitHub
  issue. A badge records that your repositories are in the state the level asks for. It is not a
  certification

## What you need

- A free GitHub account
- One coding agent, with an account. Some have a free tier
- Node.js, Git, the GitHub CLI and `uv`: [Lab 1.1](level-1-embed-megalinter/1-1-install-your-tools.md) installs them
- About 1 h 35 for Level 1, 4 h 55 for Level 2, 5 h 20 for Level 3, at your own pace

[Start with Lab 1.1](level-1-embed-megalinter/1-1-install-your-tools.md){ .md-button .md-button--primary }
