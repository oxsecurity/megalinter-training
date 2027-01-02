---
id: lab-2-11
title: "Lab 2.11 - Gardez MegaLinter à jour"
description: "Laissez Dependabot ou Renovate proposer les mises à jour de MegaLinter, et mettez à niveau avec votre agent."
level: 2
lab: 11
lang: fr
depends_on:
  variables: [MEGALINTER_VERSION]
  runner_options: [--upgrade]
  skills: [megalinter-setup]
  linters: []
  reporters: []
  ci: [gitHubActions]
  docs: [install-version]
  hooks: []
screenshots:
  - annotated/agent/2-11-dep
  - annotated/agent/2-11-up
source_rev: "c59c32610ebe"
---

# Lab 2.11 - Gardez MegaLinter à jour

Les linters s'améliorent chaque semaine : nouvelles règles, moins de faux positifs, correctifs de
sécurité. Une configuration qui ne bouge jamais prend du retard sans bruit. Ce lab fait arriver les
mises à jour sous forme de pull requests, et montre comment l'agent met à niveau une configuration
quand une version majeure sort.

## La situation

L'équipe de Kwame a trouvé un MegaLinter vieux de deux ans dans l'un de ses dépôts : il lui manquait les
règles que tous les autres avaient. Maya veut que Patchwork reçoive ses mises à jour sans que personne ait
besoin d'y penser.

## Avant de commencer

- Le Lab 2.10 est terminé

## Étapes

### 1. Activez les mises à jour automatiques

Objectif : une pull request chaque fois qu'une action des workflows sort une nouvelle version.

#### À faire

1. Envoyez :

    ```text title="Demandez à votre agent"
    Faites proposer par Dependabot des mises à jour hebdomadaires des GitHub Actions de
    Patchwork, dans une pull request. Gardez MegaLinter en beta, et dites-moi si
    Dependabot le met à jour.
    ```

2. Mergez-la, et dites à votre agent : je l'ai mergée, revenez sur un main à jour.

#### Pourquoi

Dependabot et Renovate lisent les workflows et proposent une pull request par nouvelle version. Votre
check MegaLinter s'exécute sur cette pull request : vous voyez si la nouvelle version trouve quelque
chose de nouveau avant de merger. La mise à jour n'atteint que la CI : les hooks git de votre machine
gardent la version avec laquelle ils ont été installés, jusqu'à la mise à niveau de l'étape 2.

#### Vous devriez maintenant voir

`.github/dependabot.yml` sur `main` (ou une configuration Renovate si vous la préférez) **(1)**. L'agent
vous dit que MegaLinter lui-même n'est pas couvert tant que le cours utilise la beta : `beta` n'est pas une
version que Dependabot peut suivre **(2)** :

![VS Code montre .github/dependabot.yml avec sa fréquence hebdomadaire, à côté de la remarque de l'agent sur la beta](../../_assets/annotated/agent/2-11-dep.png)

Sur un fork, Dependabot peut être désactivé : vérifiez-le dans
**Insights > Dependency graph > Dependabot**.

### 2. Mettez à niveau avec l'agent

Objectif : une pull request de mise à niveau, faite par le skill.

#### À faire

1. Envoyez :

    ```text title="Demandez à votre agent"
    Mettez MegaLinter à niveau sur Patchwork, dans une pull request dont le titre nomme
    MegaLinter.
    ```

2. Le skill `megalinter-setup` s'exécute en mode upgrade, et peut vous demander :
    - **Comment les skills MegaLinter ont été installés** : **commités dans le dépôt**, au Lab 1.5
    - **Une de vos personnalisations entre en conflit avec le nouveau modèle** : gardez la vôtre
    - **Badge MegaLinter dans le README** : **Pas de badge**, comme au Lab 1.3. Le skill peut poser la question
      même s'il n'y a rien à mettre à niveau
    - **Créer une pull request ou lancer MegaLinter en local** : **Créer une pull request**

3. Mergez-la quand elle est au vert. Si l'agent ne trouve rien à mettre à niveau, il n'y a rien à
   merger. Après le merge, dites à votre agent de revenir sur un `main` à jour

#### Pourquoi

Une version majeure peut changer les modèles, les valeurs par défaut et les noms de variables. Le mode
mise à niveau lance l'outil de mise à niveau officiel, réapplique vos personnalisations, et rafraîchit
les skills et les hooks git, ce qu'une simple montée de version ne fait pas.

#### Vous devriez maintenant voir

Une pull request mergée qui met MegaLinter à niveau. Si rien n'avait besoin d'être mis à niveau, l'agent le
dit après votre prompt **(3)**, avec ce qu'il a vérifié **(4)**, et n'ouvre pas de pull request : c'est
aussi un résultat correct. Patchwork utilise la beta, qui avance toute seule : chaque exécution de la CI
télécharge la dernière **(5)**.

![La réponse de l'agent à la mise à niveau : rien à mettre à niveau dans Patchwork, ce qu'il a vérifié, et pourquoi la beta avance toute seule](../../_assets/annotated/agent/2-11-up.png)

## En cas de problème

- **Dependabot ne propose rien pour MegaLinter** : Dependabot suit les tags de version, et `@beta` est
  une branche mobile qu'il ne met jamais à jour. Une fois la v11 sortie, épinglez `v11` et Dependabot
  suivra ses mises à jour
- **L'agent remplace la beta par une version publiée**, pour que Dependabot puisse la mettre à jour : refusez.
  Le cours a besoin de la beta jusqu'à la sortie de la v11

## Vérifiez votre travail

```text title="Demandez à votre agent"
Vérifiez mon travail sur le Lab 2.11 avec la CLI du cours :
npx -y github:oxsecurity/megalinter-training check --lab 2.11
```

## Pour aller plus loin

- [Choisir une version de MegaLinter](https://megalinter.io/latest/install-version/)
