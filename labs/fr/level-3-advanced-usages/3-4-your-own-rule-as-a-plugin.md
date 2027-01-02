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
screenshots:
  - annotated/agent/3-4-plugin
  - annotated/agent/3-4-reports
source_rev: "14f1342f1244"
---

# Lab 3.4 - Votre propre règle sous forme de plugin MegaLinter

Certaines règles n'appartiennent qu'à votre équipe. Un plugin MegaLinter ajoute votre propre linter,
décrit dans le même format que les linters intégrés, et chaque dépôt qui le liste le lance.

!!! info "Quand vous en avez besoin"

    Quand votre équipe a une règle qu'aucun linter existant ne connaît. Regardez d'abord les règles que
    vous pouvez configurer dans les linters que MegaLinter contient déjà.

## La situation

Le hackathon a laissé des notes `HACKATHON-TODO` là où l'équipe a pris des raccourcis. Maya
n'en veut plus jamais aucune sur `main`, dans aucun dépôt : une règle d'équipe, appliquée comme
n'importe quelle autre.

## Avant de commencer

- Le Lab 3.1 est terminé : le dépôt de configuration existe

## Étapes

### 1. Écrivez le plugin

Objectif : un descripteur de plugin dans le dépôt de configuration.

#### À faire

1. Envoyez :

    ```text title="Demandez à votre agent"
    En suivant https://megalinter.io/beta/plugins/ et chaque exigence de cette page,
    écrivez dans megalinter-training-config un plugin mega-linter-plugin-hackathon dont le
    linter signale chaque ligne HACKATHON-TODO avec grep, dans tous les fichiers
    (file_extensions: ["*"]). Mergez-le via une pull request.
    ```

2. Si votre agent demande à tester le plugin avec Docker et que vous ne l'avez pas, répondez **on s'en passe** :
   l'étape 2 lance le plugin en CI.

#### Pourquoi

Un plugin est un descripteur, le format YAML de chaque linter intégré à MegaLinter. Son URL doit
contenir `mega-linter-plugin-<name>/` et son fichier doit se terminer par `.megalinter-descriptor.yml`.
Utiliser un outil déjà présent dans l'image évite toute étape d'installation.

#### Vous devriez maintenant voir

`mega-linter-plugin-hackathon/hackathon.megalinter-descriptor.yml` (ou un nom similaire) dans le
dépôt de configuration. Le plugin a son propre `descriptor_id` **(1)**, et l'agent enveloppe `grep`
pour qu'une correspondance fasse échouer le linter **(2)**. Il explique pourquoi **(3)** :

![VS Code montre le descripteur du plugin, son descriptor_id et l'enveloppe autour de grep, à côté de l'explication de l'agent sur le code de sortie inversé](../../_assets/annotated/agent/3-4-plugin.png)

### 2. Utilisez-le dans chaque dépôt

Objectif : le plugin tourne sur Patchwork.

#### À faire

1. Envoyez :

    ```text title="Demandez à votre agent"
    Ajoutez le plugin mega-linter-plugin-hackathon de megalinter-training-config à PLUGINS
    dans le mega-linter-base.yml partagé, par une pull request que vous mergez. Relancez
    ensuite le dernier run MegaLinter du main de Patchwork et montrez-moi ce que le plugin
    signale.
    ```

#### Pourquoi

Lister le plugin dans la configuration partagée l'active d'un coup pour chaque dépôt qui l'étend.
MegaLinter lit le fichier partagé au début de chaque run : relancer le dernier run de `main` suffit pour
voir le plugin, sans rien changer dans Patchwork. Sur `main`, MegaLinter analyse tout le dépôt ; une pull
request n'analyserait que les fichiers qu'elle modifie (Lab 2.6).

#### Vous devriez maintenant voir

Le run relancé de `main` en rouge, à cause de votre linter. Il signale les lignes `HACKATHON-TODO` de
`docs/hackathon.md` **(4)** **(5)**, de vrais problèmes que l'étape 3 résout **(6)** :

![VS Code montre docs/hackathon.md à côté du rapport de l'agent : le plugin a analysé tous les fichiers et trouvé deux lignes HACKATHON-TODO, qui sont de vrais problèmes](../../_assets/annotated/agent/3-4-reports.png)

### 3. Corrigez ce qu'il a trouvé

Objectif : plus aucun raccourci du hackathon.

#### À faire

1. Envoyez :

    ```text title="Demandez à votre agent"
    Résolvez chaque HACKATHON-TODO de Patchwork, pour de vrai ou en issue suivie de mon fork,
    dans une pull request, et mettez-la au vert.
    ```

2. Mergez-la.

#### Vous devriez maintenant voir

La pull request mergée, au vert, et plus aucun `HACKATHON-TODO` sur `main`.

## En cas de problème

- **L'agent laisse le plugin sur une branche** : MegaLinter le lit depuis `main`. Demandez à votre agent de
  le merger
- **cspell échoue aussi, sur des fichiers qu'il ne vérifiait pas avant** : il vérifie chaque fichier que les autres
  linters vérifient, et votre plugin les prend tous. Ajoutez les vrais mots à `.cspell.json`, dans la pull
  request de l'étape 3
- **Le linter analyse 0 fichier** (`has no file to lint` dans le log) : `lint_all_files: true` garde un
  linter actif, il ne lui donne pas de fichiers. Demandez à votre agent `file_extensions: ["*"]` dans le
  descripteur
- **Les issues sont désactivées sur votre fork** : GitHub les coupe sur les forks. Activez-les dans
  **Settings**, **General**, **Features**, **Issues**, ou résolvez chaque raccourci pour de vrai
- **`[Plugins] Unable to load remote plugin`** : l'URL doit être l'URL raw
  (`raw.githubusercontent.com`), et contenir `mega-linter-plugin-`
- **Le linter passe alors qu'il devrait échouer** : `grep` renvoie 0 quand il trouve quelque chose.
  Demandez à votre agent d'inverser le code de sortie, ou d'utiliser `awk` avec une sortie explicite

## Vérifiez votre travail

```text title="Demandez à votre agent"
Vérifiez mon travail sur le Lab 3.4 avec la CLI du cours :
npx -y github:oxsecurity/megalinter-training check --lab 3.4
```

## Pour aller plus loin

- [Plugins](https://megalinter.io/beta/plugins/) et le catalogue des plugins
- [Schéma des descripteurs](https://megalinter.io/latest/descriptor-schema/)
