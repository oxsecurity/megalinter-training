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
source_rev: 9bfd79c12287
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
    Utilisez le skill megalinter-setup pour ajouter à ce dépôt les hooks pre-commit natifs
    de MegaLinter : analyser les fichiers commités à chaque commit, et lancer la
    vérification native complète au push. Installez pre-commit avec uv, installez les hooks
    dans mon clone, et installez les linters natifs dont ils ont besoin. Ouvrez une pull
    request avec la configuration.
    ```

#### Pourquoi

`megalinter-native-incremental` analyse les fichiers du commit avec les linters de `NATIVE_LINTERS`,
applique leurs corrections, et bloque le commit en cas d'erreur. `megalinter-native-full` lance aussi,
au push, les linters qui analysent tout le dépôt. Aucun des deux n'a besoin de Docker. Chaque coéquipier
lance `pre-commit install` une fois dans son clone.

<details markdown="1"><summary>Sous le capot : ce que l'agent a lancé</summary>

```text title="Ce que l'agent a lancé"
uv tool install pre-commit
pre-commit install --hook-type pre-commit --hook-type pre-push
npx mega-linter-runner@beta --install-linters
```

```yaml title="Config"
repos:
  - repo: https://github.com/oxsecurity/megalinter
    rev: main # until v11 is released, then the v11 tag
    hooks:
      - id: megalinter-native-incremental
        stages: [pre-commit]
      - id: megalinter-native-full
        stages: [pre-push]
```

</details>

#### Vous devriez maintenant voir

Une pull request qui ajoute `.pre-commit-config.yaml`, et `pre-commit` installé dans votre clone.

### 2. Regardez le hook refuser un mauvais commit

Objectif : voir le hook fonctionner, une fois, pour de vrai.

#### À faire

1. Envoyez :

    ```text title="Demandez à votre agent"
    Sur la branche de la pull request, ajoutez un script shell scripts/hello.sh qui affiche
    son premier argument sans guillemets (echo $1), et essayez de le commiter. Montrez-moi ce que
    dit le hook, puis corrigez le script et commitez à nouveau.
    ```

#### Pourquoi

Un hook que vous n'avez jamais vu échouer est un hook auquel vous ne faites pas confiance. Celui-ci
lance shellcheck sur le nouveau script et refuse le commit, en quelques secondes, avant que quoi que ce
soit n'arrive en CI.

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
- **`rev: main` vous inquiète** : c'est correct tant que la v11 est en beta. Une fois la v11 publiée,
  épinglez le tag `v11`. Le Lab 3.12 automatise ce genre de mise à jour

## Vérifiez votre travail

```text title="Demandez à votre agent"
Vérifiez mon travail sur le Lab 2.8 avec la CLI du cours :
npx -y github:oxsecurity/megalinter-training check --lab 2.8
```

## Pour aller plus loin

- [Les hooks pre-commit du mode natif](https://megalinter.io/beta/install-native/#pre-commit-hook)
- [pre-commit](https://pre-commit.com/)
