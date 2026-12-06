---
id: lab-3-4
title: "Lab 3.4 - Votre propre règle sous forme de plugin MegaLinter"
description: "Écrivez un plugin MegaLinter qui repère les raccourcis du hackathon, partagez-le, puis corrigez ce qu'il trouve."
level: 3
lab: 4
lang: fr
depends_on:
  variables: [PLUGINS]
  runner_options: []
  skills: [megalinter-setup, megalinter-fix]
  linters: []
  reporters: []
  ci: [gitHubActions]
  docs: [plugins]
  hooks: []
source_rev: d0315008c3b0
---

# Lab 3.4 - Votre propre règle sous forme de plugin MegaLinter

Certaines règles n'appartiennent qu'à votre équipe. Un plugin MegaLinter ajoute votre propre linter,
décrit dans le même format que les linters intégrés, et chaque dépôt qui le liste le lance.

## La situation

Le hackathon a laissé des commentaires `HACKATHON-TODO` là où l'équipe a pris des raccourcis. Maya
n'en veut plus jamais aucun sur `main`, dans aucun dépôt : une règle d'équipe, appliquée comme
n'importe quelle autre.

## Avant de commencer

- Le Lab 3.1 est terminé : le dépôt de configuration existe

## Étapes

### 1. Écrivez le plugin

Objectif : un descripteur de plugin dans le dépôt de configuration.

#### À faire

1. Envoyez :

    ```text title="Demandez à votre agent"
    En suivant https://megalinter.io/latest/plugins/ et chaque exigence de cette page,
    écrivez dans megalinter-training-config un plugin mega-linter-plugin-hackathon dont le
    linter signale chaque ligne HACKATHON-TODO avec grep. Poussez-le.
    ```

#### Pourquoi

Un plugin est un descripteur, le format YAML de chaque linter intégré à MegaLinter. Son URL doit
contenir `mega-linter-plugin-<name>/` et son fichier doit se terminer par `.megalinter-descriptor.yml`.
Utiliser un outil déjà présent dans l'image évite toute étape d'installation.

#### Vous devriez maintenant voir

`mega-linter-plugin-hackathon/hackathon.megalinter-descriptor.yml` (ou un nom similaire) dans le
dépôt de configuration.

### 2. Utilisez-le dans chaque dépôt

Objectif : le plugin tourne sur Patchwork.

#### À faire

1. Envoyez :

    ```text title="Demandez à votre agent"
    Ajoutez le plugin à PLUGINS dans le mega-linter-base.yml partagé, puis ouvrez une pull
    request sur Patchwork et montrez-moi ce qu'il signale.
    ```

#### Pourquoi

Lister le plugin dans la configuration partagée l'active d'un coup pour chaque dépôt qui l'étend.

#### Vous devriez maintenant voir

Une vérification MegaLinter rouge sur la pull request, avec votre linter qui signale les lignes
`HACKATHON-TODO`.

### 3. Corrigez ce qu'il a trouvé

Objectif : plus aucun raccourci du hackathon.

#### À faire

1. Envoyez :

    ```text title="Demandez à votre agent"
    Résolvez chaque HACKATHON-TODO sur cette branche, pour de vrai ou en issue suivie de
    mon fork, et mettez la pull request au vert.
    ```

2. Mergez-la.

#### Vous devriez maintenant voir

La pull request mergée, au vert, et plus aucun `HACKATHON-TODO` sur `main`.

## En cas de problème

- **« Plugin descriptor not found » ou une erreur d'URL** : l'URL doit être l'URL raw
  (`raw.githubusercontent.com`), et contenir `mega-linter-plugin-`
- **Le linter passe alors qu'il devrait échouer** : `grep` renvoie 0 quand il trouve quelque chose.
  Demandez à votre agent d'inverser le code de sortie, ou d'utiliser `awk` avec une sortie explicite

## Vérifiez votre travail

```text title="Demandez à votre agent"
Vérifiez mon travail sur le Lab 3.4 avec la CLI du cours :
npx -y github:oxsecurity/megalinter-training check --lab 3.4
```

## Pour aller plus loin

- [Plugins](https://megalinter.io/latest/plugins/) et le catalogue des plugins
- [Schéma des descripteurs](https://megalinter.io/latest/descriptor-schema/)
