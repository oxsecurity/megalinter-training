---
title: "Intégrez MegaLinter à votre livraison avec des agents"
description: "Un cours pratique gratuit : faites de MegaLinter v11 une étape de la façon dont les agents de code livrent votre code, en CI et en natif, en trois niveaux avec un badge chacun."
lang: fr
source_rev: "8c8b351de970"
---

# Intégrez MegaLinter à votre livraison avec des agents

Les agents de code écrivent plus de code que personne ne peut en relire ligne par ligne. Dans ce cours
pratique et gratuit, vous faites de [MegaLinter](https://megalinter.io/) une étape de la façon dont une
équipe livre avec des agents, sur un dépôt existant :

1. **L'agent écrit** la modification, sur une branche
2. **MegaLinter la vérifie sur la machine**, en quelques secondes, et l'agent corrige ce qu'il trouve
3. **MegaLinter vérifie tout en CI**, et écrit le résultat dans la pull request
4. **Vous relisez et mergez** : `main` n'accepte que le vert

Votre agent de code tape à votre place : vous décidez, il agit, et vous vérifiez ce qu'il a fait.

!!! info "Histoire et code fictifs"

    L'entreprise est réelle. Le hackathon, l'équipe, Patchwork et son code sont fictifs, et certains
    problèmes du code sont volontaires : le cours vous apprend à configurer MegaLinter pour les trouver.

## L'histoire

Vous venez de rejoindre **OX Security**, l'entreprise qui publie MegaLinter, dont la mission est un monde
où le logiciel se sécurise lui-même. Le mois dernier, un hackathon interne de 48 heures a produit **Patchwork** :
un prototype qui rassemble au même endroit les pull requests ouvertes de tous les dépôts et suggère qui
devrait relire chacune d'elles. Il a gagné, et son équipe continue de le construire avec des agents de code.
Il doit maintenant devenir maintenable, et Maya, qui a mené l'équipe du hackathon, vous confie votre
première mission : faire de MegaLinter une étape de la livraison de Patchwork.

Au Niveau 2, le reste de l'équipe pousse les parties qu'elle n'a jamais mergées. Au Niveau 3, l'équipe de
Kwame maintient le client en ligne de commande de Patchwork dans son propre dépôt, et l'équipe plateforme
vous demande d'intégrer un vieux service sans bloquer personne.

## Les niveaux

<!-- levels-table -->

- **Le Niveau 1** concerne tous les dépôts : la mise en place, en CI et sur la machine
- **Le Niveau 2** rend cette mise en place rapide, précise et facile à vivre
- **Le Niveau 3** montre les fonctionnalités avancées. Un dépôt a rarement besoin de toutes : vous essayez
  chacune d'elles, pour savoir quand l'utiliser

## Comment ça marche

- **Vous forkez ce cours sur GitHub.** Votre agent transforme le fork en dépôt Patchwork : c'est là que
  vous travaillez, en public, et c'est ce que lit l'audit des badges
- **Chaque action est un prompt à votre agent de code**, ou un clic dans GitHub, sauf l'installation
  des outils (Lab 1.1) et une approbation (Lab 2.8). Vous lisez ce que l'agent propose, vous l'acceptez ou le corrigez, et vous vérifiez le résultat. Les commandes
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
- Node.js, Git, la CLI GitHub et `uv` : le [Lab 1.1](level-1-embed-megalinter/1-1-install-your-tools.md) les installe
- Environ 1 h 35 pour le Niveau 1, 4 h 55 pour le Niveau 2, 5 h 20 pour le Niveau 3, à votre rythme

[Commencer par le Lab 1.1](level-1-embed-megalinter/1-1-install-your-tools.md){ .md-button .md-button--primary }
