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
source_rev: 393baba924b2
---

# Lab 3.6 - Une flavor personnalisée sur ghcr.io

L'image MegaLinter complète contient tous les linters de tous les langages. Une flavor personnalisée est
votre propre image avec uniquement les linters que vous utilisez : plus légère à télécharger, plus
rapide à démarrer, construite et publiée par un workflow.

## La situation

Le Lab 2.9 a montré qu'aucune flavor officielle ne couvre le mélange de langages de Patchwork. L'équipe
plateforme demande une image construite pour les dépôts Patchwork, publiée sur le registre de
conteneurs de GitHub.

## Avant de commencer

- Le Lab 3.5 est terminé
- Le build de l'image prend 15 à 25 minutes : lancez-le d'abord, continuez la lecture pendant qu'il tourne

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

#### Pourquoi

L'installation de flavor personnalisée écrit `megalinter-custom-flavor.yml` (la liste des linters), un
workflow GitHub Actions qui construit l'image et la publie sur ghcr.io, et une action que vous pouvez
appeler depuis d'autres dépôts.

<details markdown="1"><summary>Sous le capot : ce que l'agent a lancé</summary>

```text title="Ce que l'agent a lancé"
gh repo create megalinter-custom-flavor-patchwork --public --clone
cd megalinter-custom-flavor-patchwork
npx mega-linter-runner@beta --custom-flavor-setup --custom-flavor-linters PYTHON_RUFF,PYTHON_BANDIT,...
```

</details>

#### Vous devriez maintenant voir

Le dépôt avec `megalinter-custom-flavor.yml`, et une exécution de workflow qui construit l'image dans
son onglet Actions.

### 2. Publiez l'image

Objectif : une image publique sur ghcr.io.

#### À faire

1. Quand le build est terminé, ouvrez votre profil GitHub, **Packages**, puis le package
   `megalinter-custom-flavor-patchwork/megalinter-custom-flavor`.
2. Ouvrez **Package settings**, et sous **Danger Zone** cliquez sur **Change visibility**, puis **Public**.

#### Pourquoi

Un nouveau package sur ghcr.io est privé. Le workflow de Patchwork pourrait le lire avec un token, mais
une image publique est plus simple pour un fork open source, et c'est ce que vérifie l'audit du cours.

#### Vous devriez maintenant voir

La page du package affiche **Public**.

### 3. Utilisez-la dans Patchwork

Objectif : la CI de Patchwork lance votre flavor.

#### À faire

1. Envoyez :

    ```text title="Demandez à votre agent"
    Faites utiliser ma flavor personnalisée par la CI de Patchwork, et mettez la pull
    request au vert.
    ```

2. Mergez-la, puis comparez la durée du job MegaLinter avec celle d'une exécution plus ancienne.

#### Vous devriez maintenant voir

Le workflow utilise `<you>/megalinter-custom-flavor-patchwork`, l'exécution est au vert, et elle démarre
plus vite.

## En cas de problème

- **Le build échoue sur les permissions** : le dépôt de la flavor a besoin de **Settings**, **Actions**,
  **General**, **Workflow permissions** réglé sur **Read and write**, ou du token décrit dans la page
  des flavors personnalisées
- **Un linter manque dans les nouvelles exécutions** : il n'était pas dans la liste. Ajoutez-le à
  `megalinter-custom-flavor.yml` et reconstruisez l'image

## Vérifiez votre travail

```text title="Demandez à votre agent"
Vérifiez mon travail sur le Lab 3.6 avec la CLI du cours :
npx -y github:oxsecurity/megalinter-training check --lab 3.6
```

## Pour aller plus loin

- [Flavors personnalisées](https://megalinter.io/latest/custom-flavors/)
