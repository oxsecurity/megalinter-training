---
id: lab-3-1
title: "Lab 3.1 - Une seule configuration pour tous les dépôts"
description: "Déplacez les réglages partagés dans un dépôt de configuration et étendez-le avec EXTENDS."
level: 3
lab: 1
lang: fr
depends_on:
  variables: [EXTENDS, CONFIG_PROPERTIES_TO_APPEND, NATIVE_TRUST_REPO_COMMANDS]
  runner_options: [--trust-repo-commands]
  skills: [megalinter-setup]
  linters: []
  reporters: []
  ci: [gitHubActions]
  docs: [config-variables, config-file]
  hooks: []
screenshots:
  - annotated/agent/3-1-extends
source_rev: "6af76db0629e"
---

# Lab 3.1 - Une seule configuration pour tous les dépôts

Patchwork va bientôt avoir des petits frères : un client en ligne de commande et un service legacy.
Copier les mêmes réglages dans chaque dépôt, c'est corriger chaque copie pour toujours. Ce lab met les
réglages partagés au même endroit.

!!! info "Quand vous en avez besoin"

    Quand plusieurs dépôts doivent suivre les mêmes règles. Avec un seul dépôt, gardez tout dans son
    `.mega-linter.yml`.

## La situation

Maya vous a confié la qualité du code de tous les dépôts Patchwork. La règle de l'équipe plateforme est
« une seule source de vérité » : les reporters, les linters écartés et les décisions de l'équipe
vivent dans un dépôt de configuration, et chaque projet ne dit que ce qui lui est propre.

## Avant de commencer

- Le Niveau 2 est terminé. Le Niveau 3 montre des fonctionnalités optionnelles, que peu de dépôts utilisent
  toutes ensemble : vous faites chaque lab pour savoir ce que chacune apporte, puis vous choisissez pour vos
  propres dépôts

## Étapes

### 1. Créez le dépôt de configuration

Objectif : un dépôt public `megalinter-training-config` qui contient les réglages partagés.

#### À faire

1. Envoyez :

    ```text title="Demandez à votre agent"
    Créez un dépôt GitHub public megalinter-training-config, et déplacez dans son
    mega-linter-base.yml les réglages de notre .mega-linter.yml que tous les dépôts de
    Patchwork doivent partager.
    ```

2. Si votre agent demande quoi partager : les reporters, `APPLY_FIXES`, les linters écartés et
   `SPELL_LYCHEE` gardé non bloquant, avec les commentaires qui en donnent les raisons. Ce qui ne concerne
   que Patchwork y reste : les dossiers à exclure, les pré-commandes et `NATIVE_LINTERS`.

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
    Faites étendre à Patchwork le mega-linter-base.yml partagé au lieu de le répéter, et
    mettez la pull request au vert.
    ```

    Votre agent a peut-être déjà fait la première moitié à l'étape 1 : il ne vérifie alors que la pull
    request.

2. Mergez-la.

<details markdown="1"><summary>Sous le capot : ce que l'agent a écrit</summary>

```yaml title="Config"
EXTENDS: https://raw.githubusercontent.com/<you>/megalinter-training-config/main/mega-linter-base.yml
```

</details>

#### Vous devriez maintenant voir

La pull request mergée avec une vérification au vert.

Dans Patchwork, `.mega-linter.yml` commence maintenant par `EXTENDS` **(1)**, et les réglages partagés en
ont disparu **(2)**. L'agent liste ce qui est parti dans le dépôt de configuration **(3)** et ce qui reste
dans Patchwork **(4)** :

![VS Code montre le diff de .mega-linter.yml, EXTENDS ajouté et les réglages partagés retirés, à côté des listes de l'agent : ce qui part et ce qui reste](../../_assets/annotated/agent/3-1-extends.png)

## En cas de problème

- **Les résultats changent après le déplacement** : une liste a été répartie entre les deux fichiers et
  la liste locale remplace maintenant la liste partagée. Interrogez votre agent sur
  `CONFIG_PROPERTIES_TO_APPEND`
- **MegaLinter ne peut pas lire l'URL** : le dépôt de configuration est privé. Il doit être public, ou
  l'exécution a besoin d'un token capable de le lire
- **La CI échoue avec `Unable to retrieve EXTENDS config file` et une erreur 5xx** : GitHub a été en panne
  un moment. Relancez le job en échec
- **Votre machine n'applique pas les règles partagées** : une exécution native se termine par `Repository
  settings ignored in native mode: remote EXTENDS`. Sur votre machine, MegaLinter ignore une configuration
  distante tant que vous ne faites pas confiance au dépôt. `--always-approve-repo` (Lab 2.8) le fait une fois
  pour toutes, pour les exécutions natives et les hooks. Ou ajoutez `--trust-repo-commands` à une commande
  native, pour cette exécution seulement. La CI l'applique toujours

## Vérifiez votre travail

```text title="Demandez à votre agent"
Vérifiez mon travail sur le Lab 3.1 avec la CLI du cours :
npx -y github:oxsecurity/megalinter-training check --lab 3.1
```

## Pour aller plus loin

- [EXTENDS et CONFIG_PROPERTIES_TO_APPEND](https://megalinter.io/latest/config-variables/)
