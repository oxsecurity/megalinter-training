---
id: lab-2-13
title: "Lab 2.13 - Défi final : un coéquipier ajoute un nouveau langage"
description: "Un coéquipier ajoute un service Go. Préparez MegaLinter pour lui et mergez-le au vert, sans cacher de problème."
level: 2
lab: 13
lang: fr
depends_on:
  variables: [NATIVE_LINTERS, DISABLE_LINTERS]
  runner_options: [--native-setup]
  skills: [megalinter-check, megalinter-fix, megalinter-setup#native-mode]
  linters: [GO_GOLANGCI_LINT, GO_REVIVE]
  reporters: [GitHubComment]
  ci: [gitHubActions]
  docs: [config-linters]
  hooks: []
screenshots:
  - annotated/web/pr-go-errors
  - annotated/agent/2-13-fixes
  - annotated/web/pr-go-green
  - annotated/agent/2-13-claim
  - annotated/web/claim-form-2
source_rev: "469854c84715"
---

# Lab 2.13 - Défi final : un coéquipier ajoute un nouveau langage

Ravi, de l'équipe plateforme, ajoute à Patchwork un notificateur en Go : le premier code Go du dépôt. Ce
défi final reprend tout le Niveau 2, en autonomie : lire le rapport, corriger, configurer, décider de ce
qui tourne en local, et merger au vert.

## La situation

"L'équipe plateforme a besoin que le digest tourne sur notre plus petit conteneur, alors je l'ai écrit
en Go. C'est le premier code Go de ce dépôt : MegaLinter est-il prêt ?" demande Ravi dans sa pull
request.

## Avant de commencer

- Les Labs 2.1 à 2.12 sont terminés

## Étapes

### 1. Recevez la pull request de Ravi

Objectif : la pull request Go ouverte dans votre fork.

#### À faire

1. Envoyez :

    ```text title="Demandez à votre agent"
    Ouvrez la pull request de Ravi :
    npx -y github:oxsecurity/megalinter-training teammate 2.13
    ```

#### Vous devriez maintenant voir

Une pull request "Add the daily digest notifier (Go)" avec une vérification MegaLinter en cours. Son
commentaire **(1)** montre ce qu'apporte Ravi : golangci-lint **(2)** et revive **(3)** signalent le code
Go, et osv-scanner **(4)** les vulnérabilités de la version de Go que demande son `go.mod`.

![Le premier commentaire MegaLinter de la pull request de Ravi : golangci-lint, revive et osv-scanner en erreur](../../_assets/annotated/web/pr-go-errors.png)

### 2. Mettez-la au vert, à votre façon

Objectif : le service Go mergé avec une vérification au vert, sans problème caché.

#### À faire

1. Travaillez avec votre agent sur la branche de la pull request. Cette fois, c'est vous qui choisissez
   les prompts. Ce qui doit être vrai à la fin :
    - chaque résultat Go de golangci-lint et de revive est corrigé, ou justifié avec une raison
    - les linters Go ne sont pas désactivés
    - les linters Go assez rapides tournent sur votre machine (`NATIVE_LINTERS`), pour que le hook du
      Lab 2.8 couvre aussi le Go
    - aucun résultat Go n'est accepté comme une dette : aucun seuil pour un linter Go
    - la dette du Lab 1.4 est remboursée : plus aucun `_DISABLE_ERRORS_IF_LESS_THAN`, et les résultats
      qu'elle acceptait sont corrigés (les résultats hadolint et jscpd du Niveau 1 sont de bons candidats à
      terminer maintenant). Seul `SPELL_LYCHEE` peut rester dans `DISABLE_ERRORS_LINTERS`, avec sa raison :
      son nombre d'erreurs change sans que votre code change
    - la vérification MegaLinter est au vert et la pull request est mergée

#### Pourquoi

Un nouveau langage, c'est là que les configurations pourrissent : la solution de facilité est de
désactiver ses linters "pour l'instant", ou d'accepter ses résultats comme une dette dès le premier jour.
Toutes les habitudes de ce niveau s'appliquent : lire le rapport, trier les résultats, corriger ce qui
est réel, configurer ce qui ne convient pas, garder la vérification locale rapide, et laisser moins de
dette que vous n'en avez trouvé.

#### Vous devriez maintenant voir

Par exemple, avec ce prompt :

```text title="Demandez à votre agent"
Mettez la pull request de Ravi au vert, puis mergez-la. Corrigez ou
justifiez chaque résultat Go, gardez les linters Go actifs, faites tourner en local
seulement les linters Go rapides, et ne laissez aucun seuil.
```

L'agent corrige chaque résultat et explique comment, un par un **(5)** : la correction du résultat
de golangci-lint répare aussi un bug qu'il ne nommait pas, un corps de requête qui n'était jamais envoyé.
Il ajoute `GO_REVIVE` à `NATIVE_LINTERS` **(6)**, et explique pourquoi golangci-lint reste en CI sur
cette machine **(7)**. Il peut aussi laisser MegaLinter installer un Go récent pour son propre usage, et
lancer les deux linters Go en local.

![VS Code affiche NATIVE_LINTERS avec GO_REVIVE ajouté, à côté de la liste des corrections Go donnée par l'agent](../../_assets/annotated/agent/2-13-fixes.png)

La pull request de Ravi mergée, avec une vérification **MegaLinter** au vert **(8)** : les deux linters
Go sont actifs **(9)**.

![Le commentaire MegaLinter au vert de la pull request de Ravi, golangci-lint et revive compris](../../_assets/annotated/web/pr-go-green.png)

Les clés à lire :

- **`GO_REVIVE`** ajouté à `NATIVE_LINTERS` : Go est aussi vérifié sur votre machine.
  **`GO_GOLANGCI_LINT`** le rejoint quand votre machine a un Go au moins aussi récent que celui avec
  lequel golangci-lint est construit, ou quand MegaLinter en installe un dans `~/.megalinter/runtimes`
- **`.golangci.yml`**, si l'agent configure golangci-lint : chaque règle qu'il désactive, avec un
  commentaire
- plus aucun **`_DISABLE_ERRORS_IF_LESS_THAN`**, pour Go ni pour un autre linter : la première erreur de
  chaque linter, sauf lychee, fait de nouveau échouer l'exécution, hormis les formateurs, qui signalent ce
  qu'ils ne savent pas corriger comme des avertissements

## Vous avez terminé le Niveau 2

Vous avez réglé ce qui tourne où, exclu ce qui n'est pas à vous, configuré au lieu de désactiver, traité
les secrets et les dépendances vulnérables, laissé MegaLinter corriger le formatage, vérifié chaque commit,
envoyé les rapports là où l'équipe regarde, ajouté des suggestions par IA, automatisé les mises à jour et
réparé une configuration cassée. Et la dette acceptée au Niveau 1 est remboursée.

Cette configuration est complète pour un dépôt. Le Niveau 3 montre ce que MegaLinter offre au-delà.

## En cas de problème

- **`NATIVE_LINTERS` ne contient plus que les linters Go** : `--native-setup` remplace toute la liste, et son
  log nomme les linters qu'il a retirés. Demandez à votre agent de les remettre
- **revive demande un commentaire sur un nom exporté** : écrivez-en un qui commence par le nom, comme
  le fait la documentation Go. Ne rendez le nom non exporté que si aucun autre paquet ne l'utilise
- **golangci-lint échoue sur votre machine et passe en CI** : il charge les paquets avec votre Go, plus
  ancien que celui que demande `go.mod`. Installez un Go récent, laissez MegaLinter en installer un
  pour son propre usage (`NATIVE_INSTALL_RUNTIMES=auto`), ou gardez golangci-lint en CI seulement
- **La vérification du Lab 2.2 échoue de nouveau** : votre agent a ajouté osv-scanner à `NATIVE_LINTERS`,
  parce qu'il signale aussi la version de Go. Il analyse tout le dépôt : demandez à votre agent de le
  laisser à la CI
- **Un résultat sur une erreur non vérifiée semble inutile** : décidez si l'erreur peut vraiment être
  ignorée, puis traitez-la explicitement dans le code, comme le veut Go

## Vérifiez votre travail

```text title="Demandez à votre agent"
Vérifiez mon travail sur le Niveau 2 :
npx -y github:oxsecurity/megalinter-training check --level 2
```

Quand tous les labs passent, réclamez votre badge **MegaLinter Setup Expert** **(11)** :

```text title="Demandez à votre agent"
Donnez-moi le lien pour réclamer mon badge du Niveau 2 :
npx -y github:oxsecurity/megalinter-training claim --level 2
```

L'agent vous donne le lien du formulaire de réclamation **(12)** :

![Claude Code lance la commande claim, qui affiche le lien du formulaire de réclamation du Niveau 2](../../_assets/annotated/agent/2-13-claim.png)

Ouvrez le lien, choisissez **Level 2** **(13)** dans la liste (une réclamation du Niveau 2 vérifie aussi le
Niveau 1), ajoutez l'URL de votre profil LinkedIn **(14)** si vous voulez y afficher le badge, cochez la case
sous **About the badge** **(15)**, et cliquez sur **Create** **(16)**. L'audit répond dans l'issue en
quelques minutes.

![Le formulaire de réclamation de badge sur GitHub avec Level 2 choisi : la liste des niveaux, votre fork, l'URL LinkedIn, la case About the badge et Create](../../_assets/annotated/web/claim-form-2.png)

## Pour aller plus loin

- [golangci-lint dans MegaLinter](https://megalinter.io/latest/descriptors/go_golangci_lint/)
- [revive dans MegaLinter](https://megalinter.io/latest/descriptors/go_revive/)
