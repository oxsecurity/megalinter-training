---
title: "Badges"
description: "One badge per level, awarded by an automatic audit of your public repositories."
lang: en
---

# Badges

Each level has a badge. You claim it with a GitHub issue; a workflow audits your public repositories and
answers in the issue within a few minutes.

| Level | Badge                        |
|:------|:-----------------------------|
| 1     | MegaLinter Setup Basics      |
| 2     | MegaLinter Setup Expert      |
| 3     | MegaLinter Platform Engineer |

## What a badge means

A badge records that your repositories were in the state the level asks for when the audit ran: a fork
with Patchwork, MegaLinter in CI and natively, green pull requests, justified exceptions, and so on.
It is **not a certification**: it proves a setup, not a person's skill.

The audit checks outcomes, never how you got there. Rebasing, squashing, editing on the web or using
another agent all pass.

## How to claim

1. Run the level check with your agent until every lab passes:

    ```text title="Ask your agent"
    Check my work on Level 1 with the course CLI:
    npx -y github:oxsecurity/megalinter-training check --level 1
    ```

2. Ask your agent for the claim link (`claim --level 1`), open it, **pick the level in the list**, and
   submit. Add your LinkedIn profile URL to get an "Add to LinkedIn" link.
3. The audit comments the issue. When it passes, your badge page is published and the issue is closed.
   When it does not, the comment names the lab to go back to: fix it, then edit the issue to run the
   audit again.

## Badge holders

<!-- badge-holders -->
