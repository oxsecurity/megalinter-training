---
id: lab-3-11
title: "Lab 3.11 - Chaque agent de l'équipe utilise MegaLinter"
description: "Commitez les skills MegaLinter et les instructions pour les agents, pour que l'agent de chaque coéquipier vérifie son propre travail."
level: 3
lab: 11
lang: fr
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
source_rev: "1db0050fecba"
---

# Lab 3.11 - Chaque agent de l'équipe utilise MegaLinter

Vous avez installé le plugin MegaLinter sur votre propre machine. Vos coéquipiers utilisent d'autres
agents, et certains n'ont jamais rien installé. Ce lab place dans le dépôt lui-même ce dont chaque agent
a besoin.

## La situation

Aiko utilise Codex, Tomás utilise Copilot, Ravi utilise Cursor. Leurs agents écrivent du code qui fait
échouer MegaLinter en CI, parce que rien ne leur dit de vérifier avant. Maya : « Fais en sorte que le
dépôt instruise les agents. »

## Avant de commencer

- Les Labs 3.1 à 3.10 sont terminés

## Étapes

### 1. Écrivez les instructions pour les agents

Objectif : un fichier que chaque agent lit, qui lui dit d'utiliser MegaLinter.

#### À faire

1. Envoyez :

    ```text title="Demandez à votre agent"
    Écrivez un court AGENTS.md qui demande à tout agent de code de vérifier son travail sur
    Patchwork avec MegaLinter avant de commiter, et de ne jamais désactiver une règle sans
    raison. Faites pointer vers lui le fichier d'instructions propre à notre agent.
    ```

#### Pourquoi

`AGENTS.md` est lu par la plupart des agents de code. Quelques-uns lisent d'abord leur propre fichier :
un renvoi d'une ligne évite de garder deux textes synchronisés.

#### Vous devriez maintenant voir

`AGENTS.md` avec les règles de votre configuration : vérifier avec MegaLinter avant de commiter **(1)**,
ne jamais désactiver une règle sans raison **(2)**. L'agent les résume **(3)**, et crée ou complète son
propre fichier d'instructions pour y renvoyer **(4)** :

![VS Code montre AGENTS.md et ses deux règles, à côté du résumé de l'agent et du renvoi CLAUDE.md qu'il a créé](../../_assets/annotated/agent/3-11-agents.png)

### 2. Partagez les skills avec le dépôt

Objectif : chaque agent peut charger les skills MegaLinter, même sans le plugin.

#### À faire

1. Envoyez :

    ```text title="Demandez à votre agent"
    Rendez les skills MegaLinter disponibles pour tous les agents qui travaillent sur
    Patchwork (https://megalinter.io/latest/install-agent-skills/), et mettez au vert une
    pull request avec cela et AGENTS.md.
    ```

2. Mergez-la.

#### Pourquoi

Un skill commité dans le dépôt voyage avec lui : un coéquipier qui clone Patchwork obtient les skills de
la version choisie par l'équipe. Claude Code peut aussi activer un plugin pour un projet dans son
`.claude/settings.json` commité.

#### Vous devriez maintenant voir

Les skills dans le dépôt (par exemple `.agents/skills/megalinter-check/SKILL.md`), ou le plugin activé
dans `.claude/settings.json`, et la pull request mergée. La première exécution peut échouer sur les skills
copiés : l'agent les exclut alors avec une raison dans `.mega-linter.yml` **(5)**, dit pourquoi **(6)**,
et signale les exceptions qu'un relecteur doit regarder, comme le demande `AGENTS.md` **(7)** :

![VS Code montre l'exclusion des skills commités dans .mega-linter.yml, à côté de l'explication de l'agent sur la première exécution en échec et sur chaque exception](../../_assets/annotated/agent/3-11-skills.png)

## En cas de problème

- **MegaLinter linte les skills commités** : ce sont des fichiers Markdown qui respectent les règles de
  MegaLinter ; si un linter n'est pas d'accord, excluez le dossier des skills avec une raison
- **Deux copies des skills** : le plugin et les skills commités ensemble chargent les skills deux fois.
  Gardez-en un seul

## Vérifiez votre travail

```text title="Demandez à votre agent"
Vérifiez mon travail sur le Lab 3.11 avec la CLI du cours :
npx -y github:oxsecurity/megalinter-training check --lab 3.11
```

## Pour aller plus loin

- [MegaLinter pour les agents de code](https://megalinter.io/beta/agentic-engineering/)
- [Installer les skills](https://megalinter.io/latest/install-agent-skills/)
