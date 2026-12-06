# Changelog

## Unreleased

- Level 3 runs entirely on GitHub: no GitLab account is needed any more. The Patchwork command-line
  client is a second repository of your GitHub account, `megalinter-training-cli`
- Lab 3.2 is now **A second repository on the shared configuration** (new page address), and Lab 3.3
  **A required check on every repository**: your agent writes the ruleset that makes the MegaLinter
  check required, through the GitHub API
- The Level 3 check, the claim command and the claim form no longer ask for a GitLab project URL
- Levels 1 and 2 prompts are short, natural requests: the labs say what to answer when the MegaLinter
  skills ask a question
- Lab 1.4 reaches a green baseline without fixing everything: what can not wait is fixed, the rest is
  accepted as debt that can not grow, with per-linter `<LINTER_KEY>_DISABLE_ERRORS_IF_LESS_THAN`
  thresholds. Level 2 pays that debt back, one lab at a time
- Lab 2.6 follows the MegaLinter skills: the auto-fix commit is pushed again with a robot prefix to start
  the checks. Lab 2.8 sets the pre-commit hooks up as the setup skill does until v11 ships them
- The practice code of Level 2 no longer triggers findings no lab plans (v8r, flake8, mypy)

## 2026-12-05

- A **Work in progress** banner above the header of every page, in each language, until the course is released
- First release: 28 labs in 3 levels, in English, French and Spanish, with a badge per level
- Teaches MegaLinter v11 (its beta until v11 is released) with Claude Code, Codex, GitHub Copilot,
  Gemini CLI or Cursor
- The course site has the OX Security look of megalinter.io, and each element of a lab its own format:
  the "Ask your agent" prompts are cards with a copy button, the steps a numbered timeline, and the
  "Before you start" lists and "You should now see" results can be ticked
