---
id: lab-3-1
title: "Lab 3.1 - Une seule configuration pour tous les dépôts"
description: "Déplacez les réglages partagés dans un dépôt de configuration et étendez-le avec EXTENDS."
level: 3
lab: 1
lang: fr
depends_on:
  variables: [EXTENDS, CONFIG_PROPERTIES_TO_APPEND]
  runner_options: []
  skills: [megalinter-setup]
  linters: []
  reporters: []
  ci: [gitHubActions]
  docs: [config-variables, config-file]
  hooks: []
source_rev: 3c740acab0e7
---

# Lab 3.1 - Une seule configuration pour tous les dépôts

Patchwork va bientôt avoir des petits frères : un client en ligne de commande et un service legacy.
Copier les mêmes réglages dans chaque dépôt, c'est corriger chaque copie pour toujours. Ce lab met les
réglages partagés au même endroit.

## La situation

Maya vous a confié la qualité du code de tous les dépôts Patchwork. La règle de l'équipe plateforme est
« une seule source de vérité » : les exclusions, les reporters et les décisions de l'équipe vivent dans
un dépôt de configuration, et chaque projet ne dit que ce qui lui est propre.

## Avant de commencer

- Le Niveau 2 est terminé

## Étapes

### 1. Créez le dépôt de configuration

Objectif : un dépôt public `megalinter-training-config` qui contient les réglages partagés.

#### À faire

1. Envoyez :

    ```text title="Demandez à votre agent"
    Créez un dépôt GitHub public nommé megalinter-training-config sous mon compte.
    Regardez notre .mega-linter.yml et déplacez dans un fichier mega-linter-base.yml de ce
    dépôt les réglages que tous les dépôts Patchwork doivent partager : reporters, application
    des corrections, commentaires et raisons de nos décisions, et exclusions des dossiers
    générés et vendorisés. Gardez dans Patchwork ce qui ne concerne que Patchwork. Poussez-le sur main.
    ```

#### Pourquoi

MegaLinter lit d'abord `EXTENDS`, puis le fichier local : les valeurs locales l'emportent, et une liste
comme `DISABLE_LINTERS` est remplacée, pas fusionnée, sauf si elle est nommée dans
`CONFIG_PROPERTIES_TO_APPEND`. N'étendez que des dépôts qui appartiennent à votre organisation : le
fichier étendu est fusionné dans chaque exécution.

#### Vous devriez maintenant voir

`https://github.com/<you>/megalinter-training-config` avec `mega-linter-base.yml`.

### 2. Étendez-le depuis Patchwork

Objectif : Patchwork lit les réglages partagés.

#### À faire

1. Envoyez :

    ```text title="Demandez à votre agent"
    Sur une nouvelle branche de Patchwork, faites étendre à .mega-linter.yml l'URL raw de
    mega-linter-base.yml dans megalinter-training-config, et retirez les réglages qui sont
    maintenant partagés. Lancez une vérification native pour confirmer que les résultats
    n'ont pas changé, puis ouvrez une pull request et surveillez-la jusqu'à ce qu'elle soit au vert.
    ```

2. Mergez-la.

<details markdown="1"><summary>Sous le capot : ce que l'agent a écrit</summary>

```yaml title="Config"
EXTENDS: https://raw.githubusercontent.com/<you>/megalinter-training-config/main/mega-linter-base.yml
```

</details>

#### Vous devriez maintenant voir

Un `.mega-linter.yml` plus court qui commence par `EXTENDS`, mergé avec une vérification au vert.

## En cas de problème

- **Les résultats changent après le déplacement** : une liste a été répartie entre les deux fichiers et
  la liste locale remplace maintenant la liste partagée. Interrogez votre agent sur
  `CONFIG_PROPERTIES_TO_APPEND`
- **MegaLinter ne peut pas lire l'URL** : le dépôt de configuration est privé. Il doit être public, ou
  l'exécution a besoin d'un token capable de le lire

## Vérifiez votre travail

```text title="Demandez à votre agent"
Vérifiez mon travail sur le Lab 3.1 avec la CLI du cours :
npx -y github:oxsecurity/megalinter-training check --lab 3.1
```

## Pour aller plus loin

- [EXTENDS et CONFIG_PROPERTIES_TO_APPEND](https://megalinter.io/latest/config-variables/)
