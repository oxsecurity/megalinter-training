---
title: "Help"
description: "What to do when a lab does not go as written: the usual causes, how to start over, and where to ask."
lang: en
---

# Help

## The usual causes

- **Nothing runs in your fork**: GitHub turns Actions off in new forks. Open the **Actions** tab of your
  fork and click **I understand my workflows, go ahead and enable them**
- **Your agent does something different from the lab**: agents vary from run to run. Tell it what you
  expected, in your own words, and point it to the step. The labs describe outcomes, not exact output
- **Your agent asks a question the lab did not prepare you for**: answer with the goal of the step in
  mind. If you are not sure, say so on the lab page (comments at the bottom): it helps the next learner
- **A check fails although the work looks done**: read the message, it names what was looked for and
  where. Most checks read the `main` branch: merge first
- **A free service limit**: the Google AI Studio key has a quota per minute and per day. Wait, then retry
- **Your agent can not merge**: its permission mode may refuse `gh pr merge` as a risky action (Claude
  Code's auto mode does). Click **Merge pull request** on GitHub yourself, then tell the agent

## Start over

- **One lab**: ask your agent to revert the commits of that lab on a branch, and do it again
- **Everything**: delete your fork on GitHub (**Settings**, **Danger Zone**) and its folder on your
  machine, fork again, and restart at
  [Lab 1.2](level-1-embed-megalinter/1-2-fork-and-meet-patchwork.md). Badges already earned stay yours

## Ask

- Comment at the bottom of the lab page: comments are GitHub Discussions of the course repository
- Report a mistake in a lab with the **Lab error** issue form of
  [oxsecurity/megalinter-training](https://github.com/oxsecurity/megalinter-training/issues/new/choose)
- A problem with MegaLinter itself goes to
  [oxsecurity/megalinter](https://github.com/oxsecurity/megalinter/issues)

## The course command

Your agent runs the course command for you. What it does:

| Command                    | What it does                                                                  |
|:---------------------------|:------------------------------------------------------------------------------|
| `init`                     | Turns your fork into the Patchwork repository (Lab 1.2)                       |
| `check --lab N.M`          | Checks one lab, from your public repositories                                 |
| `check --level N`          | Checks every lab of a level                                                   |
| `status`                   | Shows how far you are                                                         |
| `teammate N.M`             | Opens the pull request of a teammate (Labs 2.1, 2.12, 2.13)                   |
| `scaffold cli` or `legacy` | Writes a Level 3 project into a new folder                                    |
| `claim --level N`          | Gives the link of the badge claim form                                        |

Each one is run as `npx -y github:oxsecurity/megalinter-training <command>`.
