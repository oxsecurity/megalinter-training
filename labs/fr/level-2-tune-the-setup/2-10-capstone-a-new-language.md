---
id: lab-2-10
title: "Lab 2.10 - Défi final : un coéquipier ajoute un nouveau langage"
description: "Un coéquipier ajoute un service Go. Préparez MegaLinter pour lui et mergez-le au vert, sans cacher de problème."
level: 2
lab: 10
lang: fr
depends_on:
  variables: [NATIVE_LINTERS, DISABLE_LINTERS]
  runner_options: [--native-setup]
  skills: [megalinter-check, megalinter-fix, megalinter-setup#native-mode]
  linters: [GO_GOLANGCI_LINT, GO_REVIVE]
  reporters: [GitHubComment]
  ci: [gitHubActions]
  docs: [config-linters]
  hooks: [megalinter-native-incremental]
source_rev: 6fc93cea0159
---

# Lab 2.10 - Défi final : un coéquipier ajoute un nouveau langage

Ravi, de l'équipe plateforme, ajoute à Patchwork un notificateur en Go : le premier code Go du dépôt. Ce
défi final reprend tout le Niveau 2, en autonomie : lire le rapport, corriger, configurer, décider de ce
qui tourne en local, et merger au vert.

## La situation

"L'équipe plateforme a besoin que le digest tourne sur notre plus petit conteneur, alors je l'ai écrit
en Go. C'est le premier code Go de ce dépôt : MegaLinter est-il prêt ?" demande Ravi dans sa pull
request.

## Avant de commencer

- Les Labs 2.1 à 2.9 sont terminés

## Étapes

### 1. Recevez la pull request de Ravi

Objectif : la pull request Go ouverte dans votre fork.

#### À faire

1. Envoyez :

    ```text title="Demandez à votre agent"
    Ouvrez la pull request de Ravi :
    npx -y github:oxsecurity/megalinter-training teammate 2.10
    ```

#### Vous devriez maintenant voir

Une pull request "Add the daily digest notifier (Go)" avec une vérification MegaLinter en cours.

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

La pull request de Ravi mergée, avec une vérification **MegaLinter** au vert, et des linters Go dans
`NATIVE_LINTERS`.

Les clés à lire :

- **`GO_GOLANGCI_LINT`** (et `GO_REVIVE` s'il est actif) ajouté à `NATIVE_LINTERS` : Go est aussi vérifié
  sur votre machine
- **`.golangci.yml`**, si l'agent configure golangci-lint : chaque règle qu'il désactive, avec un
  commentaire
- plus aucun **`_DISABLE_ERRORS_IF_LESS_THAN`**, pour Go ni pour un autre linter : la première erreur de
  chaque linter, sauf lychee, fait de nouveau échouer l'exécution

## Vous avez terminé le Niveau 2

Vous avez réglé ce qui tourne où, exclu ce qui n'est pas à vous, configuré au lieu de désactiver, traité
les secrets et les dépendances vulnérables, laissé MegaLinter corriger le formatage, envoyé les rapports
là où l'équipe regarde, et rendu le retour rapide : au commit et en CI. Et la dette acceptée au Niveau 1
est remboursée.

## En cas de problème

- **revive demande un commentaire sur un nom exporté** : écrivez-en un qui commence par le nom, comme
  le fait la documentation Go. Ne rendez le nom non exporté que si aucun autre paquet ne l'utilise
- **Un résultat sur une erreur non vérifiée semble inutile** : décidez si l'erreur peut vraiment être
  ignorée, puis traitez-la explicitement dans le code, comme le veut Go

## Vérifiez votre travail

```text title="Demandez à votre agent"
Vérifiez mon travail sur le Niveau 2 :
npx -y github:oxsecurity/megalinter-training check --level 2
```

Réclamez ensuite votre badge **MegaLinter Setup Expert** :

```text title="Demandez à votre agent"
Donnez-moi le lien pour réclamer mon badge du Niveau 2 :
npx -y github:oxsecurity/megalinter-training claim --level 2
```

## Pour aller plus loin

- [golangci-lint dans MegaLinter](https://megalinter.io/latest/descriptors/go_golangci_lint/)
- [revive dans MegaLinter](https://megalinter.io/latest/descriptors/go_revive/)
