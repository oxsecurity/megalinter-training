---
id: lab-3-12
title: "Lab 3.12 - Gardez MegaLinter à jour"
description: "Laissez Dependabot ou Renovate proposer les mises à jour de MegaLinter, et mettez à niveau avec votre agent."
level: 3
lab: 12
lang: fr
depends_on:
  variables: [MEGALINTER_VERSION]
  runner_options: [--upgrade]
  skills: [megalinter-setup]
  linters: []
  reporters: []
  ci: [gitHubActions]
  docs: [install-version]
  hooks: [megalinter-native-incremental]
screenshots:
  - annotated/agent/3-12-dep
  - annotated/agent/3-12-up
source_rev: "63cc44b41059"
---

# Lab 3.12 - Gardez MegaLinter à jour

Les linters s'améliorent chaque semaine : nouvelles règles, moins de faux positifs, correctifs de
sécurité. Une configuration qui ne bouge jamais prend du retard sans bruit. Ce lab fait arriver les
mises à jour sous forme de pull requests, et montre comment l'agent met à niveau une configuration
quand une version majeure sort.

## La situation

Ravi a découvert que `reviewer-stats` utilisait un MegaLinter vieux de deux ans. Maya veut que chaque
dépôt reçoive les mises à jour de MegaLinter sans que personne ait besoin d'y penser.

## Avant de commencer

- Le Lab 3.11 est terminé

## Étapes

### 1. Activez les mises à jour automatiques

Objectif : une pull request chaque fois que MegaLinter (et les autres actions) sort une nouvelle version.

#### À faire

1. Envoyez :

    ```text title="Demandez à votre agent"
    Faites proposer par Dependabot des mises à jour hebdomadaires des GitHub Actions de
    Patchwork, MegaLinter compris, dans une pull request.
    ```

2. Mergez-la.

#### Pourquoi

Dependabot et Renovate lisent les workflows et proposent une pull request par nouvelle version. Votre
check MegaLinter s'exécute sur cette pull request : vous voyez si la nouvelle version trouve quelque
chose de nouveau avant de merger. Dependabot ne met pas à jour le `rev` des hooks pre-commit : Renovate
le fait, ou la mise à niveau de l'étape 2.

#### Vous devriez maintenant voir

`.github/dependabot.yml` sur `main` (ou une configuration Renovate si vous la préférez) **(1)**. L'agent
peut ajouter que MegaLinter lui-même n'est que partiellement couvert : votre flavor du Lab 3.6 n'a pas de
tags de version que Dependabot pourrait suivre **(2)**. Sur un fork, vérifiez que les mises à jour de
version de Dependabot sont activées **(3)** :

![VS Code montre .github/dependabot.yml avec sa fréquence hebdomadaire et son délai d'attente, à côté des remarques de l'agent sur la flavor personnalisée et sur les forks](../../_assets/annotated/agent/3-12-dep.png)

### 2. Mettez à niveau avec l'agent

Objectif : une pull request de mise à niveau, faite par le skill.

#### À faire

1. Envoyez :

    ```text title="Demandez à votre agent"
    Mettez MegaLinter à niveau sur Patchwork, dans une pull request dont le titre nomme
    MegaLinter.
    ```

2. Le skill `megalinter-setup` s'exécute en mode upgrade, et peut vous demander :
    - **Comment les skills MegaLinter ont été installés** : **en plugin**, au Lab 1.1, sauf si vous les
      avez commités au Lab 3.11
    - **Une de vos personnalisations entre en conflit avec le nouveau modèle** : gardez la vôtre
    - **Créer une pull request ou lancer MegaLinter en local** : **Créer une pull request**

3. Mergez-la quand elle est au vert. Si l'agent ne trouve rien à mettre à niveau, demandez-lui plutôt de
   lancer le builder de votre dépôt de flavor : depuis le Lab 3.6, c'est ainsi qu'un MegaLinter plus
   récent arrive dans Patchwork

#### Pourquoi

Une version majeure peut changer les modèles, les valeurs par défaut et les noms de variables. Le mode
mise à niveau lance l'outil de mise à niveau officiel, réapplique vos personnalisations, et rafraîchit
les skills et les sous-agents, ce qu'une simple montée de version ne fait pas.

#### Vous devriez maintenant voir

Une pull request mergée qui met MegaLinter à niveau. Si rien n'avait besoin d'être mis à niveau, l'agent le
dit après votre prompt **(4)**, avec ce qu'il a vérifié **(5)**, et n'ouvre pas de pull request : c'est
aussi un résultat correct. Patchwork utilise l'image de votre flavor, qui ne change que quand elle est
reconstruite : l'agent dit comment **(6)**.

![La réponse de l'agent à la mise à niveau : rien à mettre à niveau dans Patchwork, ce qu'il a vérifié, et la commande qui reconstruit l'image de la flavor](../../_assets/annotated/agent/3-12-up.png)

## En cas de problème

- **Dependabot ne propose rien pour MegaLinter** : Dependabot suit les tags de version, et `@beta` est
  une branche mobile qu'il ne met jamais à jour. Une fois la v11 sortie, épinglez `v11` et Dependabot
  suivra ses mises à jour

## Vérifiez votre travail

```text title="Demandez à votre agent"
Vérifiez mon travail sur le Lab 3.12 avec la CLI du cours :
npx -y github:oxsecurity/megalinter-training check --lab 3.12
```

## Pour aller plus loin

- [Choisir une version de MegaLinter](https://megalinter.io/latest/install-version/)
