# MegaLinter training

A free, hands-on course: set [MegaLinter](https://megalinter.io) up on a real repository with your
coding agent, natively on your machine and in CI, then tune it and roll it out across a platform.

**[Start the course](https://oxsecurity.github.io/megalinter-training/)** · in English,
[français](https://oxsecurity.github.io/megalinter-training/fr/) and
[español](https://oxsecurity.github.io/megalinter-training/es/)

| Level             | Labs | Time         | Badge                        |
|:------------------|-----:|:-------------|:-----------------------------|
| 1. Setup basics   |    5 | about 1 h    | MegaLinter Setup Basics      |
| 2. Tune the setup |   10 | about 4 h    | MegaLinter Setup Expert      |
| 3. Platform setup |   13 | about 8 h 30 | MegaLinter Platform Engineer |

Works with Claude Code, Codex, GitHub Copilot, Gemini CLI and Cursor. Free accounts are enough:
GitHub, and Grafana Cloud and Google AI Studio for Level 3.

> The story is set at OX Security, the company that publishes MegaLinter. The hackathon, the team,
> Patchwork and its code are fictional, and the problems in the practice code are deliberate.

## How it works

1. Fork this repository, then follow [Lab 1.2](https://oxsecurity.github.io/megalinter-training/level-1-setup-basics/1-2-fork-and-meet-patchwork/):
   your agent turns the fork into the Patchwork repository and keeps the course on a `course` branch
2. Every step is a prompt for your agent, or a click in GitHub
3. Each lab ends with a check, and each level with a badge you claim through an issue. A badge records
   the state of your repositories: it is not a certification

## Contributing

Corrections are welcome: open a [Lab error](https://github.com/oxsecurity/megalinter-training/issues/new?template=lab-error.yml)
issue or a pull request. English is the reference (`labs/en/`), see [TRANSLATION.md](TRANSLATION.md)
for the other languages and [AGENTS.md](AGENTS.md) for how the repository is organized.

## License

[MIT](LICENSE). MegaLinter is a project of [OX Security](https://www.ox.security/?ref=megalinter-training).
