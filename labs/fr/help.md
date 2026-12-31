---
title: "Aide"
description: "Que faire quand un lab ne se déroule pas comme prévu : les causes habituelles, comment recommencer, et où poser vos questions."
lang: fr
source_rev: "da481c489b0d"
---

# Aide

## Les causes habituelles

- **Rien ne s'exécute dans votre fork** : GitHub désactive Actions dans les nouveaux forks. Ouvrez l'onglet
  **Actions** de votre fork et cliquez sur **I understand my workflows, go ahead and enable them**
- **Votre agent fait autre chose que ce que décrit le lab** : les agents varient d'une exécution à l'autre.
  Dites-lui ce que vous attendiez, avec vos propres mots, et indiquez-lui l'étape. Les labs décrivent des
  résultats, pas une sortie exacte
- **Votre agent pose une question à laquelle le lab ne vous a pas préparé** : répondez en gardant en tête
  l'objectif de l'étape. Si vous n'êtes pas sûr, dites-le sur la page du lab (commentaires en bas de page) :
  cela aide le prochain apprenant
- **Une vérification échoue alors que le travail semble fait** : lisez le message, il indique ce qui a été
  cherché et où. La plupart des vérifications lisent la branche `main` : mergez d'abord
- **Une limite d'un service gratuit** : la clé Google AI Studio a un quota par minute et par jour. Attendez,
  puis réessayez
- **Votre agent ne peut pas merger** : son mode de permissions peut refuser `gh pr merge` comme une
  action risquée (le mode auto de Claude Code le fait). Cliquez vous-même sur **Merge pull request** dans
  GitHub, puis dites-le à l'agent

## Recommencer

- **Un lab** : demandez à votre agent d'annuler les commits de ce lab sur une branche, et refaites-le
- **Tout** : supprimez votre fork sur GitHub (**Settings**, **Danger Zone**) et son dossier sur votre
  machine, forkez à nouveau, et reprenez au
  [Lab 1.2](level-1-embed-megalinter/1-2-fork-and-meet-patchwork.md). Les badges déjà obtenus restent à vous

## Demander de l'aide

- Commentez en bas de la page du lab : les commentaires sont des GitHub Discussions du dépôt du cours
- Signalez une erreur dans un lab avec le formulaire d'issue **Lab error** de
  [oxsecurity/megalinter-training](https://github.com/oxsecurity/megalinter-training/issues/new/choose)
- Un problème avec MegaLinter lui-même va sur
  [oxsecurity/megalinter](https://github.com/oxsecurity/megalinter/issues)

## La commande du cours

Votre agent lance la commande du cours pour vous. Ce qu'elle fait :

| Commande                   | Ce qu'elle fait                                                               |
|:---------------------------|:------------------------------------------------------------------------------|
| `init`                     | Transforme votre fork en dépôt Patchwork (Lab 1.2)                            |
| `check --lab N.M`          | Vérifie un lab, à partir de vos dépôts publics                                |
| `check --level N`          | Vérifie tous les labs d'un niveau                                             |
| `status`                   | Montre où vous en êtes                                                        |
| `teammate N.M`             | Ouvre la pull request d'un coéquipier (Labs 2.1, 2.12, 2.13)                  |
| `scaffold cli` ou `legacy` | Écrit un projet du Niveau 3 dans un nouveau dossier                           |
| `claim --level N`          | Donne le lien du formulaire de demande de badge                               |

Chacune se lance avec `npx -y github:oxsecurity/megalinter-training <command>`.
