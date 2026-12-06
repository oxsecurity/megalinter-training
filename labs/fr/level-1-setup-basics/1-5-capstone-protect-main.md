---
id: lab-1-5
title: "Lab 1.5 - Défi final : protégez main et livrez une fonctionnalité au vert"
description: "Rendez la vérification MegaLinter obligatoire sur main, puis livrez une petite fonctionnalité via une pull request au vert."
level: 1
lab: 5
lang: fr
depends_on:
  variables: []
  runner_options: [--native]
  skills: [megalinter-check, megalinter-fix]
  linters: []
  reporters: [GitHubComment]
  ci: [gitHubActions]
  docs: [install-github]
  hooks: []
screenshots:
  - annotated/web/rulesets
  - annotated/web/ruleset-new
  - annotated/web/ruleset-checks
  - annotated/agent/1-5-feature-native
  - annotated/agent/1-5-feature
  - annotated/web/pr-feature-merged
  - annotated/web/pr-mergebox-red
  - annotated/agent/1-5-claim
  - annotated/web/claim-form
source_rev: "1e0cb78b286a"
---

# Lab 1.5 - Défi final : protégez main et livrez une fonctionnalité au vert

Une vérification que personne n'est obligé de passer n'est qu'une suggestion. Ce lab fait de MegaLinter
un passage obligé vers `main`, puis prouve que cela fonctionne avec une vraie modification, de la demande
au merge.

## La situation

Maya demande une petite fonctionnalité : l'API doit accepter le nombre de relecteurs à suggérer, au lieu
de toujours trois. Avant de l'écrire, vous vous assurez qu'aucune modification n'arrive sur `main` sans
MegaLinter.

## Avant de commencer

- Le Lab 1.4 est terminé : `main` contient la configuration MegaLinter et est au vert

## Étapes

### 1. Rendez la vérification MegaLinter obligatoire sur main

Objectif : GitHub refuse de merger une pull request dont la vérification MegaLinter a échoué.

#### À faire

1. Dans votre fork, ouvrez **Settings** **(1)**, puis **Rulesets** **(2)** dans la barre latérale (sous
   **Rules** sur certains comptes), et cliquez sur **New ruleset** **(3)**, puis **New branch ruleset** **(4)**.

    ![Les paramètres Rulesets du fork, avec le menu New ruleset ouvert sur New branch ruleset](../../_assets/annotated/web/rulesets.png)

2. Nommez-le `main` **(5)**, réglez **Enforcement status** sur **Active** **(6)**, et sous **Target branches**
   cliquez sur **Add target** **(7)** et choisissez **Include default branch**.

    ![Le formulaire du nouveau ruleset de branche : le nom main, le statut Active, et la branche par défaut comme cible](../../_assets/annotated/web/ruleset-new.png)

3. Cochez **Require status checks to pass** **(8)**, cliquez sur **Add checks** **(9)**, tapez `MegaLinter` et
   sélectionnez-le **(10)**.

    ![Require status checks to pass coché, et la liste Add checks qui propose MegaLinter pour la recherche MegaLinter](../../_assets/annotated/web/ruleset-checks.png)

4. Cliquez sur **Create**.

#### Pourquoi

Un ruleset est la façon dont une équipe dit « cette vérification est le passage obligé ». Il s'applique de
la même façon à vous, à vos coéquipiers et à leurs agents. La vérification est retrouvée par son nom,
`MegaLinter`, qui est le nom du job dans votre workflow.

#### Vous devriez maintenant voir

**Settings**, **Rulesets** liste `main` comme Active.

### 2. Livrez la fonctionnalité avec votre agent

Objectif : une fonctionnalité mergée via une pull request au vert.

#### À faire

1. Envoyez **(1)** :

    ```text title="Demandez à votre agent"
    Faites en sorte que l'API Patchwork accepte un nombre optionnel de relecteurs à suggérer (3 par
    défaut), avec un test. Vérifiez-le avec MegaLinter sur ma machine, livrez-le dans une pull request,
    et dites-moi quand MegaLinter est au vert.
    ```

    L'agent écrit la modification et son test, puis lance la vérification native avec un sous-agent
    d'exécution **(2)** :

    ![Claude Code écrit la modification et ses tests, puis lance MegaLinter en natif avec un sous-agent d'exécution](../../_assets/annotated/agent/1-5-feature-native.png)

    Il ouvre la pull request, et un sous-agent de surveillance suit la CI jusqu'à ce que l'agent l'annonce
    au vert **(3)**, avec la dette acceptée inchangée **(4)** :

    ![VS Code montre le nouveau paramètre count de scoring.py à côté du rapport de Claude Code : MegaLinter au vert sur la pull request, la dette inchangée](../../_assets/annotated/agent/1-5-feature.png)

2. Quand la vérification est verte, mergez la pull request.

#### Pourquoi

C'est la boucle que vous utiliserez tous les jours : l'agent écrit, la vérification native répond en
quelques secondes, la CI confirme avec tous les linters, le ruleset garantit que rien ne saute la dernière
étape. La dette que vous avez acceptée au Lab 1.4 ne peut pas grossir non plus : une erreur de plus dans un
linter qui a un seuil fait échouer la vérification.

#### Vous devriez maintenant voir

La pull request mergée **(5)** avec une vérification **MegaLinter** verte. Quand la vérification est rouge,
le ruleset marque la vérification **MegaLinter** comme **Required** **(6)** et le bouton
**Merge pull request** reste gris **(7)**.

![La pull request de la fonctionnalité, marquée Merged](../../_assets/annotated/web/pr-feature-merged.png)

![Le bloc de merge d'une pull request avec une vérification MegaLinter en échec marquée Required, et un bouton Merge pull request gris](../../_assets/annotated/web/pr-mergebox-red.png)

## Vous avez terminé le Niveau 1

Vous avez mis MegaLinter en place en CI et en natif avec votre agent, atteint un état de référence au vert
sans rien cacher, accepté le reste comme une dette qui ne peut pas grossir, et fait de MegaLinter le
passage obligé vers `main`. Le Niveau 2 rembourse cette dette.

## En cas de problème

- **`MegaLinter` n'apparaît pas dans Add checks** : GitHub ne propose que les vérifications exécutées ces
  derniers jours. Poussez n'importe quel commit sur une pull request pour la lancer, puis réessayez
- **Le bouton Merge pull request est vert alors que MegaLinter a échoué** : le ruleset n'est pas Active, ou cible
  une autre branche

## Vérifiez votre travail

```text title="Demandez à votre agent"
Vérifiez mon travail sur le Niveau 1 :
npx -y github:oxsecurity/megalinter-training check --level 1
```

Quand tous les labs passent, réclamez votre badge **MegaLinter Setup Basics** **(1)** :

```text title="Demandez à votre agent"
Donnez-moi le lien pour réclamer mon badge du Niveau 1 :
npx -y github:oxsecurity/megalinter-training claim --level 1
```

L'agent vous donne le lien du formulaire de réclamation **(2)** :

![Claude Code lance la commande claim, qui affiche le lien du formulaire de réclamation](../../_assets/annotated/agent/1-5-claim.png)

Ouvrez le lien, choisissez **Level 1** **(3)** dans la liste, ajoutez l'URL de votre profil LinkedIn **(4)** si
vous voulez y afficher le badge, cochez la case sous **About the badge** **(5)**, et cliquez sur **Create**
**(6)**. L'audit répond dans l'issue en quelques minutes.

![Le formulaire de réclamation de badge sur GitHub : la liste des niveaux, votre fork, l'URL LinkedIn, la case About the badge et Create](../../_assets/annotated/web/claim-form.png)

## Pour aller plus loin

- [À propos des rulesets](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets)
