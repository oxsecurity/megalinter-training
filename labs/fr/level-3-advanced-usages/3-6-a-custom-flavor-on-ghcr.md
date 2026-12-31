---
id: lab-3-6
title: "Lab 3.6 - Une flavor personnalisée sur ghcr.io"
description: "Construisez votre propre image MegaLinter avec uniquement les linters dont Patchwork a besoin, et utilisez-la en CI."
level: 3
lab: 6
lang: fr
depends_on:
  variables: [MEGALINTER_FLAVOR]
  runner_options: [--custom-flavor-setup, --custom-flavor-linters]
  skills: [megalinter-setup]
  linters: []
  reporters: []
  ci: [gitHubActions]
  docs: [custom-flavors, flavors]
  hooks: []
screenshots:
  - annotated/agent/3-6-flavor
  - annotated/web/flavor-package
  - annotated/agent/3-6-use
source_rev: "f3cc3cd0b55d"
---

# Lab 3.6 - Une flavor personnalisée sur ghcr.io

L'image MegaLinter complète contient tous les linters de tous les langages. Une flavor personnalisée est
votre propre image avec uniquement les linters que vous utilisez : plus légère à télécharger, plus
rapide à démarrer, construite et publiée par un workflow.

!!! info "Quand vous en avez besoin"

    Quand le téléchargement de l'image représente une grande partie de votre temps de CI, et qu'aucune
    flavor officielle ne convient. Vous avez alors une image à reconstruire et à mettre à jour.

## La situation

Le Lab 2.6 a montré qu'aucune flavor officielle ne couvre le mélange de langages de Patchwork. L'équipe
plateforme demande une image construite pour les dépôts Patchwork, publiée sur le registre de
conteneurs de GitHub.

## Avant de commencer

- Le Lab 3.5 est terminé
- Le build de l'image prend environ 5 minutes : lancez-le d'abord, continuez la lecture pendant qu'il tourne

## Étapes

### 1. Créez le dépôt de la flavor

Objectif : `megalinter-custom-flavor-patchwork` avec la définition de la flavor et son workflow de build.

#### À faire

1. Envoyez :

    ```text title="Demandez à votre agent"
    Créez une flavor personnalisée de MegaLinter pour Patchwork, dans un nouveau dépôt à
    côté de mon clone de Patchwork.
    ```

2. Le skill `megalinter-setup` cherche une flavor que vous possédez déjà, puis vous demande :
    - **Propriétaire et nom du dépôt** : votre compte, `megalinter-custom-flavor-patchwork`
    - **Linters à embarquer**, s'il ne les prend pas dans les suggestions de MegaLinter : les linters
      actifs lors de la dernière exécution de MegaLinter sur Patchwork, plus les linters Go
    - **Où est Patchwork**, s'il cherche un dossier nommé `patchwork` : le dépôt que vous avez ouvert,
      votre fork `megalinter-training`
3. Quand l'agent a généré les fichiers, laissez-le commiter, pousser et lancer le build de l'image.
   Patchwork utilise MegaLinter beta : c'est le build de l'image beta qu'il faut lancer

#### Pourquoi

L'installation de flavor personnalisée écrit `megalinter-custom-flavor.yml` (la liste des linters), un
workflow GitHub Actions qui construit l'image et la publie sur ghcr.io, et une action que vous pouvez
appeler depuis d'autres dépôts.

<details markdown="1"><summary>Sous le capot : ce que l'agent a lancé</summary>

```text title="Ce que l'agent a lancé"
gh repo create megalinter-custom-flavor-patchwork --public --clone
cd megalinter-custom-flavor-patchwork
npx mega-linter-runner@beta --custom-flavor-setup --no-prompt --custom-flavor-linters PYTHON_RUFF,PYTHON_BANDIT,...
```

</details>

#### Vous devriez maintenant voir

Le dépôt avec `megalinter-custom-flavor.yml`, et une exécution de workflow qui construit l'image dans
son onglet Actions. La flavor contient les linters de la dernière exécution de Patchwork, Go compris
**(1)**. L'agent liste ce qu'il a généré : la liste des linters **(2)** et le workflow qui construit
l'image **(3)**. Votre plugin reste hors de l'image, `PLUGINS` le charge toujours **(4)** :

![VS Code montre megalinter-custom-flavor.yml avec les linters Go, à côté de la liste des fichiers générés par l'agent et de sa remarque sur le plugin](../../_assets/annotated/agent/3-6-flavor.png)

### 2. Publiez l'image

Objectif : une image publique sur ghcr.io.

#### À faire

1. Quand le build est terminé, ouvrez votre profil GitHub, **Packages**, puis le package
   `megalinter-custom-flavor-patchwork/megalinter-custom-flavor`.
2. Si le package affiche **Private**, ouvrez **Package settings**, et sous **Danger Zone** cliquez sur
   **Change visibility**, puis **Public**.

#### Pourquoi

Un package publié depuis un dépôt public est en général déjà public ; publié autrement, il est privé. Le
workflow de Patchwork pourrait lire une image privée avec un token, mais une image publique est plus
simple pour un fork open source, et c'est ce que vérifie l'audit du cours.

#### Vous devriez maintenant voir

La page du package affiche **Public** **(5)**, et la commande qui télécharge votre image **(6)** :

![La page du package de la flavor personnalisée sur GitHub : Public, et la commande docker pull de l'image beta](../../_assets/annotated/web/flavor-package.png)

### 3. Utilisez-la dans Patchwork

Objectif : la CI de Patchwork lance votre flavor.

#### À faire

1. Envoyez :

    ```text title="Demandez à votre agent"
    Faites utiliser ma flavor personnalisée par la CI de Patchwork, et mettez la pull
    request au vert.
    ```

2. Mergez-la, puis comparez la durée du job MegaLinter avec celle d'une exécution plus ancienne.

#### Pourquoi

Votre image a été construite à partir de la beta de MegaLinter : elle n'a que le tag `beta`, et le workflow
doit le nommer. Le tag `latest` d'une flavor vient toujours de la dernière version publiée de MegaLinter : il
est publié quand vous créez une release du dépôt de la flavor pour cette version. Dans vos propres dépôts,
c'est celui à utiliser, avec l'action du dépôt de la flavor plutôt que son image.

<details markdown="1"><summary>Sous le capot : ce que l'agent a écrit</summary>

```yaml title="Workflow"
uses: docker://ghcr.io/<you>/megalinter-custom-flavor-patchwork/megalinter-custom-flavor:beta
```

</details>

#### Vous devriez maintenant voir

Le workflow utilise l'image `beta` de `<you>/megalinter-custom-flavor-patchwork` **(7)**, l'exécution est au
vert, et elle démarre plus vite. La première exécution peut échouer sur un problème du changement lui-même,
comme cspell qui ne connaît pas votre login dans la ligne `uses:` : l'agent donne la cause et la correction
**(8)**, et ce qu'il faut savoir sur le tag de l'image **(9)** :

![VS Code montre l'étape MegaLinter du workflow qui utilise la flavor personnalisée, à côté de la cause, de la correction et des remarques de l'agent](../../_assets/annotated/agent/3-6-use.png)

## En cas de problème

- **L'agent s'arrête pendant qu'il attend son observateur du job de CI** : demandez-lui de continuer, de
  lire pourquoi les checks échouent et de corriger
- **La commande de l'agent qui crée le dépôt public est refusée** par une vérification de permission :
  approuvez-la dans un message, en commandes séparées (`gh repo create`, puis le générateur)
- **Le build échoue sur les permissions** : demandez à votre agent de vérifier que le job de
  `megalinter-custom-flavor-builder.yml` a toujours `packages: write`
- **`invalid reference format: repository name must be lowercase`** : écrivez votre login en minuscules dans la
  ligne `uses:`, même s'il a des majuscules sur GitHub
- **L'envoi de l'image indique `permission_denied: write_package`** : le paquet existe déjà, venu d'un
  dépôt de flavor supprimé ou renommé. Les paquets survivent à leur dépôt. Dans votre profil, ouvrez
  **Packages**, le paquet, **Package settings**, puis **Manage Actions access** : ajoutez votre nouveau
  dépôt avec le rôle **Write**, et relancez le build. Ou supprimez le paquet à cet endroit
- **Le job MegaLinter ne trouve pas l'image, `latest` not found** : le workflow appelle le dépôt de la flavor
  (`uses: <you>/megalinter-custom-flavor-patchwork@main`), dont l'action a besoin d'une image `latest`.
  Demandez à votre agent d'utiliser plutôt l'image `beta`
- **Un linter manque dans les nouvelles exécutions** : il n'était pas dans la liste. Ajoutez-le à
  `megalinter-custom-flavor.yml` et reconstruisez l'image

## Vérifiez votre travail

```text title="Demandez à votre agent"
Vérifiez mon travail sur le Lab 3.6 avec la CLI du cours :
npx -y github:oxsecurity/megalinter-training check --lab 3.6
```

## Pour aller plus loin

- [Flavors personnalisées](https://megalinter.io/beta/custom-flavors/)
