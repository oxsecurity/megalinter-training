---
id: lab-1-6
title: "Lab 1.6 - Défi final : protégez main et livrez une fonctionnalité au vert"
description: "Rendez les vérifications MegaLinter et Tests obligatoires sur main, puis regardez un agent livrer une petite fonctionnalité qu'il a vérifiée lui-même."
level: 1
lab: 6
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
  - annotated/agent/1-6-feature-native
  - annotated/agent/1-6-feature
  - annotated/web/pr-feature-comment
  - annotated/web/pr-feature-merged
  - annotated/web/pr-mergebox-red
  - annotated/agent/1-6-claim
  - annotated/web/claim-form
source_rev: "88b695c57f9e"
---

# Lab 1.6 - Défi final : protégez main et livrez une fonctionnalité au vert

Une vérification que personne n'est obligé de passer n'est qu'une suggestion. Ce lab fait de MegaLinter
un passage obligé vers `main`, puis déroule tout le processus avec une vraie modification : vous demandez
une fonctionnalité, et l'agent la vérifie avec MegaLinter sans qu'on le lui demande.

## La situation

Maya demande une petite fonctionnalité : l'API doit accepter le nombre de relecteurs à suggérer, au lieu
de toujours trois. Avant de l'écrire, vous vous assurez qu'aucune modification n'arrive sur `main` sans
MegaLinter.

## Avant de commencer

- Le Lab 1.5 est terminé : `AGENTS.md` dit aux agents de vérifier leur travail avec MegaLinter, et `main`
  est au vert

## Étapes

### 1. Rendez les vérifications obligatoires sur main

Objectif : GitHub refuse de merger une pull request dont la vérification des tests ou de MegaLinter a échoué.

#### À faire

1. Dans votre fork, ouvrez **Settings** **(1)**, puis **Rulesets** **(2)** dans la barre latérale (sous
   **Rules** sur certains comptes), et cliquez sur **New ruleset** **(3)**, puis **New branch ruleset** **(4)**.

    ![Les paramètres Rulesets du fork, avec le menu New ruleset ouvert sur New branch ruleset](../../_assets/annotated/web/rulesets.png)

2. Nommez-le `main` **(5)**, réglez **Enforcement status** sur **Active** **(6)**, et sous **Target branches**
   cliquez sur **Add target** **(7)** et choisissez **Include default branch**.

    ![Le formulaire du nouveau ruleset de branche : le nom main, le statut Active, et la branche par défaut comme cible](../../_assets/annotated/web/ruleset-new.png)

3. Cochez **Require status checks to pass** **(8)**, cliquez sur **Add checks** **(9)**, tapez `MegaLinter` et
   sélectionnez-le **(10)**. Faites de même avec `Tests`.

    ![Require status checks to pass coché, et la liste Add checks qui propose MegaLinter pour la recherche MegaLinter](../../_assets/annotated/web/ruleset-checks.png)

4. Cliquez sur **Create**. GitHub peut d'abord vous demander de confirmer votre accès, avec votre mot de passe, un
   code ou votre téléphone.

#### Pourquoi

Un ruleset est la façon dont une équipe dit « cette vérification est le passage obligé ». Il s'applique de
la même façon à vous, à vos coéquipiers et à leurs agents. Une vérification est retrouvée par son nom,
qui est le nom de son job dans le workflow.

#### Vous devriez maintenant voir

**Settings**, **Rulesets** liste `main` comme Active.

### 2. Livrez la fonctionnalité avec votre agent

Objectif : une fonctionnalité que l'agent vérifie lui-même, jusqu'à une pull request au vert.

#### À faire

1. Ouvrez une **nouvelle session** de votre agent dans le clone : il lit `AGENTS.md` au démarrage d'une
   session.
2. Envoyez **(1)**. La demande ne parle pas de MegaLinter :

    ```text title="Demandez à votre agent"
    Faites en sorte que l'API Patchwork accepte un nombre optionnel de relecteurs à
    suggérer (3 par défaut), avec un test. Livrez-le dans une pull request.
    ```

    L'agent écrit la modification et son test, puis lance MegaLinter sur votre machine **(2)**, parce que
    `AGENTS.md` le demande :

    ![Claude Code dit que les tests passent et que MegaLinter vient ensuite, le lance en natif, puis vérifie si les erreurs viennent de ses fichiers](../../_assets/annotated/agent/1-6-feature-native.png)

    Il ouvre la pull request et rend compte de ce qu'il a vérifié **(3)**, puis de ce qui reste de la dette
    acceptée **(4)**. S'il n'a pas attendu la CI, demandez-lui de vous prévenir quand les vérifications
    sont vertes :

    ![VS Code montre le nouveau paramètre count de scoring.py à côté du rapport de Claude Code : la modification, son test, les erreurs corrigées, et la dette acceptée qui reste](../../_assets/annotated/agent/1-6-feature.png)

#### Pourquoi

Vous avez demandé une fonctionnalité, pas une vérification : c'est le dépôt qui l'a demandée. Chaque agent
de l'équipe fait désormais de même, quelle que soit sa marque et quel que soit l'auteur du prompt.

#### Vous devriez maintenant voir

Une pull request avec la modification et son test, et dans la session de votre agent, une exécution de
MegaLinter avant la pull request.

### 3. Relisez et mergez

Objectif : décider à partir de la seule pull request, comme le fait un relecteur.

#### À faire

1. Ouvrez la pull request, et lisez le commentaire de MegaLinter : le verdict **(5)**, puis les linters avec
   une dette acceptée **(6)**.

    ![Le commentaire MegaLinter de la pull request de la fonctionnalité : succès avec des avertissements, et un linter sous son maximum d'erreurs](../../_assets/annotated/web/pr-feature-comment.png)

2. Quand les deux vérifications sont vertes, mergez la pull request, et dites à votre agent : je l'ai mergée,
   revenez sur un main à jour.

#### Pourquoi

C'est le processus que vous utiliserez tous les jours : l'agent écrit, la vérification native répond en
quelques secondes, la CI confirme avec tous les linters, le commentaire informe le relecteur, et le ruleset
garantit que rien ne saute la dernière étape. La dette du Lab 1.4 ne peut pas grossir non plus : une erreur
de plus dans un linter qui a un seuil fait échouer la vérification.

#### Vous devriez maintenant voir

La pull request mergée **(7)** avec les vérifications **Tests** et **MegaLinter** vertes. Quand une
vérification est rouge, le ruleset marque la vérification **MegaLinter** comme **Required** **(8)** et le
bouton **Merge pull request** reste gris **(9)**.

![La pull request de la fonctionnalité, marquée Merged](../../_assets/annotated/web/pr-feature-merged.png)

![Le bloc de merge d'une pull request avec une vérification MegaLinter en échec marquée Required, et un bouton Merge pull request gris](../../_assets/annotated/web/pr-mergebox-red.png)

## Vous avez terminé le Niveau 1

MegaLinter fait partie de la façon dont Patchwork est livré. Les agents vérifient leur travail sur la
machine, chaque pull request montre le résultat à l'équipe, et `main` n'accepte que le vert. Rien n'est
caché : le reste est écrit comme une dette qui ne peut pas grossir. Le Niveau 2 rembourse cette dette, et
ajuste la configuration.

## En cas de problème

- **L'agent n'a pas lancé MegaLinter avant la pull request** : vérifiez que vous avez ouvert une nouvelle
  session, et que `AGENTS.md` est mergé sur la branche depuis laquelle vous travaillez. Puis demandez « avez-vous
  suivi AGENTS.md ? »
- **`MegaLinter` ou `Tests` n'apparaît pas dans Add checks** : GitHub ne propose que les vérifications exécutées ces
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

![Claude Code lance la commande claim, qui affiche le lien du formulaire de réclamation](../../_assets/annotated/agent/1-6-claim.png)

Ouvrez le lien, choisissez **Level 1** **(3)** dans la liste, ajoutez l'URL de votre profil LinkedIn **(4)** si
vous voulez y afficher le badge, cochez la case sous **About the badge** **(5)**, et cliquez sur **Create**
**(6)**. L'audit répond dans l'issue en quelques minutes.

![Le formulaire de réclamation de badge sur GitHub : la liste des niveaux, votre fork, l'URL LinkedIn, la case About the badge et Create](../../_assets/annotated/web/claim-form.png)

## Pour aller plus loin

- [À propos des rulesets](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets)
