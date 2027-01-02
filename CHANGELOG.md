# Changelog

## Unreleased

- **Labs 1.3, 2.11, 3.2 and 3.8** say what to answer when the agent offers a MegaLinter badge for the README, a new
  question of the setup skill
- **Lab 2.1**: the teammate's pull request brings back the packages it needs in `api/requirements.txt`, when your agent
  removed them in Level 1 because nothing used them yet. Before, its tests failed
- **Lab 2.2** says in its prompt to leave the scanners of the whole repository in CI: some agents added secret scanners
  to your machine, and the check failed
- **Lab 1.3** says that your agent may open the setup pull request before its questions: the instructions of Patchwork ask
  for a pull request for each change
- **Lab 2.2** now pushes its commit: its check reads GitHub, and it passed on the list of linters of Level 1
- **Lab 2.4** asks for the heading of the README in its message about the debt: markdownlint does not block the run, so
  some agents left it, and the check failed
- **Lab 3.3** says in its prompt to fix every finding: after the "do not fix" of Lab 3.2, some agents accepted them as debt
- **Lab 3.4** asks the agent to merge the change that turns your plugin on: some agents stopped before, and CI had nothing to show
- **Lab 3.6**: the check no longer takes another flavor whose name starts the same for yours
- **Badges** are round, with the ox, the alpaca, MegaLinter by OX Security and a color that fills up with the level.
  They say that they are not a certification. Badges already earned change too
- **Labs 1.3 to 3.9** say to tell your agent when you merged its pull request, so that it goes on from an up to date `main`
- **Lab 1.3** has you choose the linters to leave out before you read their findings, and gives the reason of each one
- **Lab 2.4** keeps the debt and the exceptions on the teammates' branch: some agents opened other pull requests for
  them. It also gives prompts to answer every question of the agent at once
- **Lab 2.7** says when to skip step 2: with the fixes already on, an agent could loosen the workflow
- **Lab 2.10**: the check accepts the `LLM_ADVISOR_ENABLED` that the installer writes, and finds the suggestions that
  a later run replaced in the comment
- **Lab 2.11**: the check no longer takes a pull request of a later lab for an upgrade of MegaLinter
- **Lab 3.4** explains why cspell can fail when you add your plugin
- **Lab 3.5**: the packages of the mypy pre-command go to its own environment, without the path of its `pip`
- **Lab 3.7** gives the addresses that Grafana Cloud needs for the logs and the metrics
- **Lab 3.8** says what to do when only the code scanning check is red
- Links to pages of MegaLinter that do not exist in the released version go to the beta documentation
- **Lab 2.8** uses the new `--always-approve-repo` of native mode, so that the hooks do not ask for your approval
  again after each lab, and says when to prefer `--approve-repo`. The last lab of Level 3 says how to remove it
- **Lab 3.1**: once the repository is always approved, your machine applies the shared configuration too
- **Lab 3.6** uses the `beta` image of your flavor: `latest` only comes from a released MegaLinter
- The checks accept one comment giving the reason of several disabled linters, as the prompt of Lab 1.3 does
- **Lab 3.4** has two notes of the hackathon to find: an agent could remove the only one while it fixed the secrets of Lab 2.5
- The checks no longer read the committed MegaLinter sub-agents, whose text quotes a suppression
- **Lab 1.6**: the check wants the pull request of the feature merged. It passed with the two pull requests of the
  previous labs only
- **Lab 1.4** commits the files that MegaLinter fixed too: some agents left them aside. New pictures
- **Lab 2.2** undoes what the first native run rewrote: the vendored code is excluded in the next lab only
- **Labs 2.4 and 2.5** ask for the pre-commands of pylint and ty only: in CI, pyright finds the packages by itself
- **Lab 2.7** says what to do when the checks of a MegaLinter fix commit wait for an approval
- **Lab 2.8** has new pictures, with the warning of `--always-approve-repo`
- **Lab 2.9** asks for the single merged SARIF report: with one report per linter, the pull request was green, then `main` failed
- **Lab 2.11** has a new picture, with the prompt that keeps MegaLinter on the beta
- **Lab 2.13** runs only the Go linters natively: some agents added osv-scanner too, which breaks the check of Lab 2.2
  - MegaLinter can install a recent Go for golangci-lint
- **Lab 3.3** says what to do when a fix commit of MegaLinter leaves the pull request blocked
- **Lab 3.4** asks for a plugin that receives every file: before, the linter often checked no file and stayed green. New pictures
- **Lab 3.6** has a new picture, with the beta image of the flavor
- **Lab 3.8** says how to find the failing linters of the legacy service without Docker
- **Lab 3.9** says to approve the legacy clone too, for its hooks, and to remove both approvals at the end
- **Lab 3.3** asks for the pull request of the ruleset file, which some agents never opened
- **Lab 2.11** keeps MegaLinter on the beta: some agents pinned a released version so that Dependabot could update it
- **Lab 2.8** keeps the README and the script in one pull request, and no longer advises to leave `ty` to CI: its pre-command works on your machine once the repository is approved
- **Lab 2.4** says why `ty` can still miss the API's libraries on your machine
- **Lab 1.4** asks for the fixes in the setup pull request: some agents opened a second one
- Labs 2.2 and 2.13 say that `--native-setup` replaces the list of native linters, and Lab 3.5 what a
  post-command can read
- **The course is reorganized around your agentic delivery process**, and most labs have a new number:
    - **Level 1, Embed MegaLinter in your delivery**: CI, native mode, and instructions that make every agent
      check its own work
    - **Level 2, Tune the setup**: also holds the AI fix suggestions, the upgrades and the troubleshooting
    - **Level 3, Advanced usages**: several repositories, plugins, custom flavor, Grafana
    - The entries below this one, from the walks made before, use the previous numbers
    - The announced times follow the shorter runs: about 1 h 35, 4 h 55 and 5 h 20
- **Patchwork now starts with a delivery process**: tests in GitHub Actions, and an `AGENTS.md` that Claude Code
  and Gemini CLI find through `CLAUDE.md` and `GEMINI.md`
- **Shorter CI runs, and no random failure**: Lab 1.3 leaves out grype, which downloads its database on each run
  (nearly 2 minutes), and TFLint, kubeconform and v8r, which fail when the website they download from does
- **`AGENTS.md` of Patchwork** asks agents to start each change from an up to date `main`
- On Windows, Patchwork is checked out with LF line endings: the native linters report what CI reports
- Lab 3.1 explains why native runs and hooks ignore the shared configuration on your machine, and how to
  trust the repository (`--trust-repo-commands`); Lab 3.13 pictures how the agent checks each merge
- The Lab 2.4 check skips the agent skills committed in Lab 3.11: their documentation examples carry
  suppression comments, which failed the Level 3 check of every learner who committed them
- The Lab 3.12 check no longer takes a MegaLinter pull request of an earlier lab for the upgrade: with
  nothing to upgrade, the Dependabot or Renovate configuration is enough, as the lab says
- Lab 3.6 explains a `permission_denied: write_package` push when the package outlived a deleted flavor
  repository; Lab 3.9 accepts paying back any linter tied at the fewest errors; Lab 3.10 says the missing
  ruff configuration fails silently, retakes `3-10-why`, and its check accepts closing Kwame's emptied pull
  request
- Lab 3.2 no longer expects exclusions in the shared file; Lab 3.3 asks for the request fields of the
  ruleset in a merged pull request, and accepts any ruleset name
- Help says what to do when the agent's permission mode refuses to merge; Lab 2.9 explains pylint's
  `import-error` on a pull request that changes only a test
- Second Sonnet walk of Levels 1 to 3: Lab 1.1 names the four skills, Lab 1.3 prepares the auto-fix
  question, Lab 1.4 accepts an inline `# nosec` and refuses a disabled linter; Lab 2.2 accepts an agent that
  waits for Lab 2.3 before its first native run, Lab 2.4 gives a true reason for the image tag skips, Lab 2.5
  says which warnings may stay, Lab 2.6 says formatters report warnings by default, Lab 2.7 helps when
  tflint hits the GitHub rate limit or code scanning refuses a result without a location, Lab 2.9 accepts
  the shorter `github.ref` expression
- The Lab 2.4 check asks for the Level 1 findings whose threshold is gone, such as the README heading that
  markdownlint, a formatter, only reports as a warning: Lab 2.4 tells it, instead of the Level 2 check
- The Lab 2.4 check accepts one reason comment above a block of lines carrying the same suppression
- The Lab 1.4 check accepts `deploy.sh` made safe by `set -e`: shellcheck no longer reports its `cd`, so
  the seeded line may stay
- **Every lab has pictures of a real walk**, retaken with Claude Sonnet in VS Code: the agent panel beside
  the changed file, numbered pills cited in the text. Level 3, which had none, now has them too
- Level 1 prompts ask the agent to check its fixes with MegaLinter on your machine; Lab 2.2 and Lab 2.3
  prompts name MegaLinter and the setup skill, so the agent uses them
- Level 3 prompts work in a fresh agent session: Lab 3.4 names the plugin, Lab 3.6 says where Patchwork is,
  Lab 3.10 sends your decision with the repair prompt, Lab 3.13 starts with a plan
- New **If it goes wrong** entries from the walk: a MegaLinter fix commit that leaves a pull request
  without checks, a pre-command with `venv` and `cwd: workspace`, a plugin that lints no file, a fix
  pushed to an already merged branch, a repaired pull request with no change left
- Lab 3.12: finding nothing to upgrade is a correct outcome; since Lab 3.6 a newer MegaLinter reaches
  Patchwork when the flavor image is rebuilt
- Checks fixed: Lab 3.3 (a duplicate key fixed by keeping the later value), Lab 3.5 (a linter's own
  pre-command), Labs 2.9 and 3.9 (no more endless check on a long workflow), Lab 3.13 (the shared
  `SPELL_LYCHEE` exception is not legacy debt)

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
- The **teammate** command applies a teammate's branch on top of your current `main`: the dependency pins
  you fixed in Level 1 stay fixed. A teammate's pull request you closed without merging is opened again
- The Lab 2.8 check accepts the local pre-commit hooks the setup skill writes until v11 ships the hooks,
  and the Lab 2.6 check finds the auto-fix commit once the check skill pushed it again with its robot prefix
- Lab 1.4 refuses debt on a security linter (bandit, checkov, zizmor, the secret and dependency scanners),
  and the Lab 2.10 check makes sure the debt of Level 1 is paid back: no threshold left, only lychee may
  stay in `DISABLE_ERRORS_LINTERS`

## 2026-12-05

- A **Work in progress** banner above the header of every page, in each language, until the course is released
- First release: 28 labs in 3 levels, in English, French and Spanish, with a badge per level
- Teaches MegaLinter v11 (its beta until v11 is released) with Claude Code, Codex, GitHub Copilot,
  Gemini CLI or Cursor
- The course site has the OX Security look of megalinter.io, and each element of a lab its own format:
  the "Ask your agent" prompts are cards with a copy button, the steps a numbered timeline, and the
  "Before you start" lists and "You should now see" results can be ticked
