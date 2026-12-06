---
title: "Mettez MegaLinter en place avec votre agent de code"
description: "Un cours pratique gratuit : mettez MegaLinter v11 en place avec un agent de code, en natif et en CI, en trois niveaux avec un badge chacun."
lang: fr
source_rev: dba9b812d130
---

# Mettez MegaLinter en place avec votre agent de code

Un cours pratique et gratuit. Vous mettez [MegaLinter](https://megalinter.io/) en place sur un vrai dépôt, puis
vous l'ajustez, puis vous le déployez sur toute une plateforme. Votre agent de code tape à votre place : vous
décidez, il agit, et vous vérifiez ce qu'il a fait.

!!! info "Histoire et code fictifs"

    L'entreprise est réelle. Le hackathon, l'équipe, Patchwork et son code sont fictifs, et certains
    problèmes du code sont volontaires : le cours vous apprend à configurer MegaLinter pour les trouver.

## L'histoire

Vous venez de rejoindre **OX Security**, l'entreprise qui publie MegaLinter, dont la mission est un monde
où le logiciel se sécurise lui-même. Le mois dernier, un hackathon interne de 48 heures a produit **Patchwork** :
un prototype qui rassemble au même endroit les pull requests ouvertes de tous les dépôts et suggère qui
devrait relire chacune d'elles. Il a gagné. Il doit maintenant devenir maintenable, et Maya, qui a mené
l'équipe du hackathon, vous confie votre première mission : y mettre MegaLinter en place.

Au Niveau 2, le reste de l'équipe pousse les parties qu'elle n'a jamais mergées. Au Niveau 3, l'équipe de
Kwame maintient le client en ligne de commande de Patchwork dans son propre dépôt, et l'équipe plateforme
vous demande d'intégrer un vieux service sans bloquer personne.

## Les niveaux

<!-- levels-table -->

## Comment ça marche

- **Vous forkez ce cours sur GitHub.** Votre agent transforme le fork en dépôt Patchwork : c'est là que
  vous travaillez, en public, et c'est ce que lit l'audit des badges
- **Chaque action est un prompt à votre agent de code**, ou un clic dans GitHub. Vous lisez ce
  que l'agent propose, vous l'acceptez ou le corrigez, et vous vérifiez le résultat. Les commandes
  n'apparaissent que dans des blocs repliés « Sous le capot », pour montrer ce que l'agent a lancé
- **N'importe lequel de cinq agents convient** : Claude Code, Codex, GitHub Copilot, Gemini CLI ou Cursor.
  Les prompts sont écrits en langage courant : écrivez-les dans votre propre langue si vous préférez.
  Claude Code sert de référence aux exemples
- **MegaLinter v11.** Le cours enseigne la v11, son mode natif et ses skills pour agents. Tant que la v11
  n'est pas sortie, les labs utilisent sa bêta
- **Chaque lab se termine par une vérification** que lance votre agent, et chaque niveau par un badge que
  vous réclamez via une issue GitHub. Un badge atteste que vos dépôts sont dans l'état que demande le
  niveau. Ce n'est pas une certification

## Ce qu'il vous faut

- Un compte GitHub gratuit
- Un agent de code, avec un compte. Certains ont une offre gratuite
- Node.js, Git, la CLI GitHub et `uv` : le [Lab 1.1](level-1-setup-basics/1-1-install-your-tools.md) les installe
- Environ 1 heure pour le Niveau 1, 4 heures pour le Niveau 2, 8 heures 30 pour le Niveau 3, à votre rythme

[Commencer par le Lab 1.1](level-1-setup-basics/1-1-install-your-tools.md){ .md-button .md-button--primary }
