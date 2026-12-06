---
id: lab-2-8
title: "Lab 2.8 - Des hooks pre-commit avec le mode natif"
description: "Lancez MegaLinter en natif à chaque commit avec les hooks pre-commit, sans Docker."
level: 2
lab: 8
lang: fr
depends_on:
  variables: [NATIVE_LINTERS]
  runner_options: [--install-linters, --native]
  skills: [megalinter-setup#native-mode]
  linters: []
  reporters: []
  ci: []
  docs: [install-native]
  hooks: [megalinter-native-incremental, megalinter-native-full]
source_rev: 3a3355e17344
---

# Lab 2.8 - Des hooks pre-commit avec le mode natif

Le retour le plus rapide est celui que vous obtenez avant même que le commit existe. Le mode natif rend
MegaLinter assez rapide pour tourner à chaque commit, via le framework pre-commit.

## La situation

Aiko a poussé trois commits d'affilée pour corriger le formatage signalé par MegaLinter en CI. Chaque
aller-retour a pris plusieurs minutes. Maya demande que la vérification ait lieu au moment du commit,
sur la machine de chacun.

## Avant de commencer

- Le Lab 2.7 est terminé
- Votre agent installera `pre-commit` (l'outil Python) avec `uv`

## Étapes

### 1. Ajoutez les hooks

Objectif : un fichier `.pre-commit-config.yaml` commité, avec les hooks MegaLinter natifs.

#### À faire

1. Envoyez :

    ```text title="Demandez à votre agent"
    Ajoutez des hooks pre-commit MegaLinter à ce dépôt, dans une pull request.
    ```

2. Le skill `megalinter-setup` demande quand les hooks tournent. Répondez **Au commit et au push** : les
   fichiers de chaque commit sont analysés au commit, et la vérification native complète tourne au push.
   Il installe `pre-commit` avec `uv` s'il manque, puis les hooks dans votre clone.

#### Pourquoi

`megalinter-native-incremental` analyse les fichiers du commit avec les linters de `NATIVE_LINTERS`,
applique leurs corrections, et bloque le commit en cas d'erreur. `megalinter-native-full` lance la
vérification native sur tout le dépôt, au push. Aucun des deux n'a besoin de Docker. Chaque coéquipier
lance `pre-commit install` une fois dans son clone.

Tant qu'aucune release de MegaLinter ne fournit ces hooks (v11), le skill les écrit comme des hooks locaux
qui appellent `mega-linter-runner@beta`, jamais `rev: main`, une référence qui bouge sous vos pieds.

<details markdown="1"><summary>Sous le capot : ce que l'agent a lancé</summary>

```text title="Ce que l'agent a lancé"
uv tool install pre-commit
pre-commit validate-config
pre-commit install --hook-type pre-commit --hook-type pre-push
```

```yaml title="Config"
repos:
  - repo: local
    hooks:
      - id: megalinter-native-incremental
        name: MegaLinter native (files of the commit)
        entry: npx --yes mega-linter-runner@beta --native --fix --env CLEAR_REPORT_FOLDER=true --env LOG_LEVEL=warning --filesonly
        language: system
        require_serial: true
        stages:
          - pre-commit
      - id: megalinter-native-full
        name: MegaLinter native
        entry: npx --yes mega-linter-runner@beta --native --fix --env CLEAR_REPORT_FOLDER=true --env LOG_LEVEL=warning
        language: system
        require_serial: true
        stages:
          - pre-push
```

</details>

#### Vous devriez maintenant voir

Une pull request qui ajoute `.pre-commit-config.yaml` (et `megalinter-reports/` dans `.gitignore`), et les
hooks installés dans votre clone.

Les clés à lire :

- **`repo: local`** : les hooks lancent des commandes de votre machine, écrites dans ce fichier, au lieu
  de hooks téléchargés depuis un dépôt à une `rev`
- **`entry: npx --yes mega-linter-runner@beta --native --fix ...`** : la commande que lance chaque hook.
  `--native` exécute les linters de `NATIVE_LINTERS` sans Docker, `--fix` applique leurs corrections
- **`--filesonly`**, dans le premier hook seulement : ignore les linters qui analysent tout le dépôt, pour
  qu'un commit soit vérifié en quelques secondes. pre-commit passe les fichiers du commit à la commande
- **`stages: [pre-commit]`** et **`stages: [pre-push]`** : le moment où chaque hook tourne, sur
  `git commit` ou sur `git push`
- **`require_serial: true`** : pre-commit lance MegaLinter une seule fois avec tous les fichiers, au lieu
  de plusieurs exécutions en parallèle

### 2. Regardez le hook refuser un mauvais commit

Objectif : voir le hook fonctionner, une fois, pour de vrai.

#### À faire

1. Envoyez :

    ```text title="Demandez à votre agent"
    Ajoutez un script scripts/hello.sh qui lance echo $1, et commitez-le. Montrez-moi ce que
    dit le hook, puis corrigez-le et commitez à nouveau.
    ```

#### Pourquoi

Un hook que vous n'avez jamais vu échouer est un hook auquel vous ne faites pas confiance. Celui-ci
lance shellcheck sur le nouveau script et refuse le commit, en quelques secondes, avant que quoi que ce
soit n'arrive en CI.

Le hook ne voit que les fichiers du commit. Une nouvelle erreur dans un linter qui a encore un seuil du
Lab 1.4 peut y rester sous ce seuil, et la CI, qui compte sur tout le dépôt, la refuse : une raison de
plus d'avoir remboursé la dette.

#### Vous devriez maintenant voir

Un premier commit refusé avec un résultat de shellcheck, puis un second commit accepté.

### 3. Mergez

Objectif : la configuration des hooks sur `main`.

#### À faire

1. Demandez à votre agent de pousser, de surveiller la pull request jusqu'à ce qu'elle soit au vert,
   puis de la merger.

#### Vous devriez maintenant voir

`.pre-commit-config.yaml` sur `main`.

## En cas de problème

- **Le hook dit qu'un linter n'est pas installé** : un hook ne peut pas poser de questions, les linters
  sont donc installés à l'avance. Demandez à votre agent de relancer `--install-linters`
- **L'agent écrit `rev: main`** : refusez, c'est une référence qui bouge. Jusqu'à la publication de la
  v11, les hooks sont des hooks locaux qui appellent `mega-linter-runner@beta` ; ensuite, ils épinglent un
  tag de release. Le Lab 3.12 automatise ce genre de mise à jour

## Vérifiez votre travail

```text title="Demandez à votre agent"
Vérifiez mon travail sur le Lab 2.8 :
npx -y github:oxsecurity/megalinter-training check --lab 2.8
```

## Pour aller plus loin

- [Les hooks pre-commit du mode natif](https://megalinter.io/beta/install-native/#pre-commit-hook)
- [pre-commit](https://pre-commit.com/)
