---
title: "Set MegaLinter up with your coding agent"
description: "A free hands-on course: set MegaLinter v11 up with a coding agent, natively and in CI, in three levels with a badge each."
lang: en
---

# Set MegaLinter up with your coding agent

A free, hands-on course. You set [MegaLinter](https://megalinter.io/) up on a real repository, then tune
it, then roll it out across a platform. Your coding agent does the typing: you decide, it acts, and
you check what it did.

!!! info "Fictional story and code"

    The company is real. The hackathon, the team, Patchwork and its code are fictional, and some
    problems in the code are deliberate: the course teaches you to set MegaLinter up to find them.

## The story

You have just joined **OX Security**, the company that publishes MegaLinter, whose mission is a world
where software secures itself. Last month, an internal 48-hour hackathon produced **Patchwork**: a
prototype that gathers the open pull requests of every repository in one place and suggests who should
review each of them. It won. Now it has to become maintainable, and Maya, who led the hackathon team,
gives you your first mission: set MegaLinter up on it.

In Level 2, the rest of the team pushes the parts they never merged. In Level 3, Kwame's team keeps the
Patchwork command-line client in its own repository, and the platform team asks you to bring an old
service in without blocking anyone.

## The levels

<!-- levels-table -->

## How it works

- **You fork this course on GitHub.** Your agent turns the fork into the Patchwork repository: that is
  where you work, in public, and what the badge audit reads
- **Every action is a prompt to your coding agent**, or a click in GitHub. You read what the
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
- Node.js, Git, the GitHub CLI and `uv`: [Lab 1.1](level-1-setup-basics/1-1-install-your-tools.md) installs them
- About 1 hour for Level 1, 4 hours for Level 2, 8 hours 30 for Level 3, at your own pace

[Start with Lab 1.1](level-1-setup-basics/1-1-install-your-tools.md){ .md-button .md-button--primary }
