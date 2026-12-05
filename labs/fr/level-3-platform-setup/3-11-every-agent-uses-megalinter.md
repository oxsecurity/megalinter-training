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
source_rev: 8c83b6f3cd70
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
    Écrivez un AGENTS.md à la racine de Patchwork pour tous les agents de code : comment lancer la
    vérification native de MegaLinter avant de commiter, que la CI exécute davantage de linters, qu'une
    désactivation demande toujours une raison, et qu'il faut utiliser les skills MegaLinter pour vérifier
    et corriger. Faites court. Si notre agent lit un autre fichier par défaut (CLAUDE.md, GEMINI.md,
    .github/copilot-instructions.md), faites pointer ce fichier vers AGENTS.md.
    ```

#### Pourquoi

`AGENTS.md` est lu par la plupart des agents de code. Quelques-uns lisent d'abord leur propre fichier :
un renvoi d'une ligne évite de garder deux textes synchronisés.

#### Vous devriez maintenant voir

`AGENTS.md` avec les règles de votre configuration, et des renvois là où votre agent en a besoin.

### 2. Partagez les skills avec le dépôt

Objectif : chaque agent peut charger les skills MegaLinter, même sans le plugin.

#### À faire

1. Envoyez :

    ```text title="Demandez à votre agent"
    Lisez https://megalinter.io/latest/install-agent-skills/ et rendez les skills MegaLinter
    disponibles pour tous les agents qui travaillent sur ce dépôt : commitez-les dans le projet, ou
    activez le plugin pour le projet quand l'agent le permet. Puis ouvrez une pull request avec cela
    et AGENTS.md, et surveillez-la jusqu'à ce qu'elle soit au vert.
    ```

2. Mergez-la.

#### Pourquoi

Un skill commité dans le dépôt voyage avec lui : un coéquipier qui clone Patchwork obtient les skills de
la version choisie par l'équipe. Claude Code peut aussi activer un plugin pour un projet dans son
`.claude/settings.json` commité.

#### Vous devriez maintenant voir

Les skills dans le dépôt (par exemple `.agents/skills/megalinter-check/SKILL.md`), ou le plugin activé
dans `.claude/settings.json`, et la pull request mergée.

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
