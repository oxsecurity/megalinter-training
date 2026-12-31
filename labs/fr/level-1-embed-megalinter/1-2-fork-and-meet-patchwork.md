---
id: lab-1-2
title: "Lab 1.2 - Forkez la formation et découvrez Patchwork"
description: "Forkez le cours, laissez votre agent transformer le fork en dépôt Patchwork, et voyez ce que le hackathon a laissé derrière lui."
level: 1
lab: 2
lang: fr
depends_on:
  variables: []
  runner_options: []
  skills: []
  linters: []
  reporters: []
  ci: [gitHubActions]
  docs: []
  hooks: []
screenshots:
  - annotated/web/fork-create
  - annotated/web/fork-home
  - annotated/web/fork-actions-banner
  - annotated/web/fork-actions
  - annotated/agent/1-2-init
  - annotated/web/fork-after-init
  - annotated/agent/1-2-tour
  - annotated/agent/1-2-check
source_rev: "68a51e2b052f"
---

# Lab 1.2 - Forkez la formation et découvrez Patchwork

Votre travail se fait dans votre propre copie publique de ce cours. Ce lab la crée, et votre agent la
transforme en dépôt Patchwork : l'application, ses tests en CI et ses instructions pour les agents de
code, encore sans MegaLinter.

## La situation

Le code du hackathon n'a jamais été fait pour durer. L'équipe de Maya y travaille déjà avec des agents de
code : un agent écrit la modification, une pull request lance les tests, quelqu'un merge. Les tests
passent, et les 48 heures sans sommeil se voient encore partout dans le code. Vous commencez avec une
copie qui est à vous.

## Avant de commencer

- Le Lab 1.1 est terminé : votre agent, la CLI GitHub et le plugin MegaLinter sont installés

## Étapes

### 1. Forkez le cours

Objectif : obtenir votre propre copie du cours sur GitHub.

#### À faire

1. Ouvrez [github.com/oxsecurity/megalinter-training/fork](https://github.com/oxsecurity/megalinter-training/fork).
2. Choisissez votre propre compte comme propriétaire **(1)**, gardez le nom `megalinter-training` **(2)**, puis
   cliquez sur **Create fork** **(3)**.

    ![La page Create a new fork de GitHub : la liste des propriétaires, le nom du dépôt et le bouton Create fork](../../_assets/annotated/web/fork-create.png)

#### Pourquoi

Le fork est public, sous votre compte : c'est là que regarde l'audit des badges, et là que GitHub Actions
tourne gratuitement. Gardez son nom : les commandes du cours et l'audit en ont besoin.

#### Vous devriez maintenant voir

`https://github.com/<your-login>/megalinter-training` **(4)**, avec « forked from oxsecurity/megalinter-training »
**(5)** sous son nom.

![La page du fork sur GitHub : son nom, et forked from oxsecurity/megalinter-training en dessous](../../_assets/annotated/web/fork-home.png)

### 2. Activez Actions dans votre fork

Objectif : permettre aux workflows de s'exécuter dans votre fork.

#### À faire

1. Dans votre fork, ouvrez l'onglet **Actions** **(1)**.
2. Cliquez sur **I understand my workflows, go ahead and enable them** **(2)**.

    ![L'onglet Actions d'un nouveau fork : les workflows ne s'exécutent pas, et le bouton I understand my workflows, go ahead and enable them](../../_assets/annotated/web/fork-actions-banner.png)

#### Pourquoi

GitHub désactive Actions dans chaque nouveau fork jusqu'à ce que son propriétaire en décide autrement, et
aucune commande ne peut le faire à votre place. MegaLinter tourne dans GitHub Actions à partir du Lab 1.3.

#### Vous devriez maintenant voir

L'onglet Actions liste les workflows du cours **(3)** au lieu de l'avertissement.

![L'onglet Actions du fork, avec les workflows du cours dans la barre latérale](../../_assets/annotated/web/fork-actions.png)

### 3. Laissez votre agent transformer le fork en Patchwork

Objectif : une branche `main` qui contient Patchwork seul, et le cours mis de côté.

#### À faire

1. Ouvrez votre agent dans le dossier où vous rangez vos projets.
2. Envoyez-lui ceci **(1)** :

    ```text title="Demandez à votre agent"
    Clonez mon fork de megalinter-training (il est sous mon compte GitHub), placez-vous
    dedans, et lancez l'init du cours : npx -y github:oxsecurity/megalinter-training init
    ```

    L'agent trouve votre fork, le clone **(2)** et lance `init` **(3)**. Si Actions est encore désactivé,
    `init` le dit et attend le bouton de l'étape 2 :

    ![Claude Code dans VS Code clone le fork, lance init dans le clone, puis résume les branches main et course](../../_assets/annotated/agent/1-2-init.png)

3. Si l'agent demande à lancer des commandes `git`, `gh` ou `npx`, acceptez : c'est ce dont il a besoin.

#### Pourquoi

Les fichiers du cours gêneraient : MegaLinter les analyserait, et votre configuration se mélangerait au
cours. `init` renomme la branche `main` de votre fork en `course`, crée une nouvelle `main` à partir de
l'état de départ de Patchwork, et en fait la branche par défaut. Vous n'aurez plus jamais besoin de la
branche `course`.

<details markdown="1"><summary>Sous le capot : ce que l'agent a lancé</summary>

```text title="Ce que l'agent a lancé"
gh repo clone <your-login>/megalinter-training
cd megalinter-training
npx -y github:oxsecurity/megalinter-training init
```

`init` renomme `main` en `course` via l'API GitHub, écrit les fichiers de Patchwork comme nouvelle `main`,
la pousse, la définit comme branche par défaut, et l'extrait dans votre clone.

</details>

#### Vous devriez maintenant voir

La page de votre fork affiche le README de Patchwork, avec les dossiers `api`, `web`, `scripts`, `config`
et `db` **(5)**. Le menu des branches **(4)** liste `main` et `course`.

![Le fork après init : la branche main contient les dossiers api, config, db, scripts et web](../../_assets/annotated/web/fork-after-init.png)

### 4. Découvrez Patchwork

Objectif : connaître le code, et comment une modification arrive sur `main` aujourd'hui.

#### À faire

1. Demandez une visite guidée à votre agent **(1)** :

    ```text title="Demandez à votre agent"
    Faites-moi une courte visite de ce dépôt : ce qu'il contient, et comment une
    modification arrive sur main.
    ```

#### Pourquoi

Patchwork mélange Python, TypeScript, shell, un Dockerfile, SQL, YAML, JSON et Markdown : un seul linter
en raterait la plus grande partie, et c'est exactement le cas que couvre MegaLinter.

Il a aussi le processus de livraison auquel vous allez ajouter MegaLinter :

- **`.github/workflows/tests.yml`** lance les tests sur chaque pull request
- **`AGENTS.md`** dit aux agents de code comment travailler ici : sur une branche, avec un test, via une
  pull request
- **`CLAUDE.md`** et **`GEMINI.md`** renvoient Claude Code et Gemini CLI vers `AGENTS.md`, car chacun
  cherche son propre fichier. Les règles sont écrites une seule fois

#### Vous devriez maintenant voir

Un résumé qui cite au moins Python, TypeScript et shell **(2)**, puis le chemin vers `main` : une branche,
une pull request, les tests **(3)**. Rien ne vérifie la qualité ni la sécurité du code.

![Claude Code décrit les dossiers et les langages de Patchwork, puis comment une modification arrive sur main](../../_assets/annotated/agent/1-2-tour.png)

## En cas de problème

- **`init` attend Actions** : vous avez sauté l'étape 2. Cliquez sur le bouton dans l'onglet Actions de
  votre fork ; `init` s'en aperçoit en moins de 15 secondes
- **« is not a fork of oxsecurity/megalinter-training »** : vous avez créé un nouveau dépôt au lieu d'un
  fork. Supprimez-le et forkez à nouveau depuis le lien de l'étape 1
- **Vous aviez déjà un fork d'une tentative précédente** : `init` indique que c'est déjà fait et met
  seulement à jour votre clone. Pour recommencer, supprimez le fork sur GitHub et forkez à nouveau

## Vérifiez votre travail

```text title="Demandez à votre agent"
Vérifiez mon travail sur le Lab 1.2 avec la CLI du cours :
npx -y github:oxsecurity/megalinter-training check --lab 1.2
```

La vérification confirme que votre fork contient Patchwork sur `main` **(1)** :

![Claude Code lance la vérification du cours : le Lab 1.2 passe](../../_assets/annotated/agent/1-2-check.png)

## Pour aller plus loin

- [Forker un dépôt](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/working-with-forks/fork-a-repo) dans la documentation GitHub
