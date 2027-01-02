---
id: lab-3-8
title: "Lab 3.8 - Déployez progressivement sur un code historique sans bloquer l'équipe"
description: "Amenez MegaLinter sur un vieux service : les nouvelles erreurs bloquent, les anciennes diminuent pull request après pull request."
level: 3
lab: 8
lang: fr
depends_on:
  variables: [VALIDATE_ALL_CODEBASE, DISABLE_ERRORS_LINTERS, EXTENDS]
  runner_options: [--install]
  skills: [megalinter-setup, megalinter-check, megalinter-fix]
  linters: []
  reporters: []
  ci: [gitHubActions]
  docs: [install-github, config-variables]
  hooks: []
screenshots:
  - annotated/agent/3-8-setup
  - annotated/web/legacy-debt
  - annotated/agent/3-8-pay
source_rev: "35452e59830b"
---

# Lab 3.8 - Déployez progressivement sur un code historique sans bloquer l'équipe

Une première exécution de MegaLinter sur du vieux code trouve des centaines d'erreurs. L'activer comme
check bloquant arrête l'équipe pendant des semaines ; l'activer en simple avertissement ne change rien.
Ce lab ne fait ni l'un ni l'autre : les linters déjà propres bloquent tout de suite, et les autres
sont remboursés un par un.

!!! info "Quand vous en avez besoin"

    Quand MegaLinter arrive sur du vieux code qu'une équipe modifie chaque jour, et que l'état de référence
    au vert du Lab 1.4 est hors de portée.

## La situation

L'équipe plateforme de Ravi possède `reviewer-stats`, un service plus ancien que Patchwork qui calcule
combien de temps les pull requests attendent une revue. Patchwork lit ses chiffres. Ravi : « Intègre-le,
mais mon équipe livre tous les jours. Rien ne doit nous bloquer pendant des semaines. »

## Avant de commencer

- Le Lab 3.1 est terminé : la configuration partagée existe

## Étapes

### 1. Créez le dépôt

Objectif : `megalinter-training-legacy` sur GitHub avec le code de reviewer-stats.

#### À faire

1. Envoyez :

    ```text title="Demandez à votre agent"
    À côté de mon clone de Patchwork, générez le projet legacy avec la CLI du cours
    (npx -y github:oxsecurity/megalinter-training scaffold legacy megalinter-training-legacy)
    et publiez-le comme dépôt GitHub public.
    ```

#### Vous devriez maintenant voir

`https://github.com/<you>/megalinter-training-legacy` avec `stats/`, `scripts/`, `reports/` et `docs/`.

### 2. Configurez-le en mode déploiement progressif

Objectif : MegaLinter activé, rien de bloquant pour l'instant, le nouveau code tenu au standard.

#### À faire

1. Envoyez :

    ```text title="Demandez à votre agent"
    Installez MegaLinter sur megalinter-training-legacy avec la version beta, en étendant
    notre mega-linter-base.yml partagé, en déploiement progressif : les pull requests lintent
    leurs changements, main lint tout, et les linters en échec aujourd'hui vont dans
    DISABLE_ERRORS_LINTERS comme "legacy debt, remove when fixed".
    ```

2. Le skill `megalinter-setup` peut vous demander, ou décider d'après votre prompt :
    - **Quels linters en échec vont dans la dette** : **tous**, les linters de sécurité aussi. Ils
      continuent de signaler, et ce sont les premiers à rembourser
    - **Où MegaLinter tourne** : **CI uniquement**. Les hooks natifs viennent avec le défi final, Lab 3.9
    - **Badge MegaLinter dans le README** : **Pas de badge**, comme au Lab 1.3
    - **Créer une pull request ou lancer MegaLinter en local** : **Créer une pull request**
    - **Comment trouver les linters en échec**, s'il ne peut pas lancer MegaLinter avec Docker : **par un run de
      CI sur tout le dépôt, avec un commit temporaire** qu'il annule ensuite

3. Mergez-la quand elle est au vert.

#### Pourquoi

Deux paramètres fonctionnent ensemble. `VALIDATE_ALL_CODEBASE` à false sur les pull requests signifie
qu'une modification est vérifiée sur les fichiers qu'elle touche : une nouvelle erreur dans un fichier
touché est signalée. `DISABLE_ERRORS_LINTERS` laisse les linters s'exécuter et produire leurs rapports,
mais leurs erreurs ne font pas échouer l'exécution. La liste, c'est la dette, écrite noir sur blanc ;
chaque entrée retirée est une dette remboursée.

Au Lab 1.4, aucun résultat de sécurité n'était accepté comme dette : Patchwork en avait peu, et vous les
avez corrigés. Un service legacy peut en avoir trop pour les corriger avant sa première exécution. Ici, ils
restent visibles, et vous les remboursez en premier.

#### Vous devriez maintenant voir

Une pull request mergée ; `DISABLE_ERRORS_LINTERS` liste les linters endettés **(1)**, sous leur
commentaire. L'agent prévient que des linters de sécurité en font partie **(2)** : ils continuent de
signaler, et ce sont les premiers à rembourser.

![VS Code montre le DISABLE_ERRORS_LINTERS du service legacy, à côté de l'avertissement de l'agent sur les linters de sécurité de la liste](../../_assets/annotated/agent/3-8-setup.png)

Le commentaire MegaLinter affiche un succès avec avertissements **(3)** : les linters endettés signalent
leurs erreurs comme avertissements, pas comme erreurs **(4)**.

![Le commentaire MegaLinter de la pull request d'installation du service legacy : succès avec avertissements, betterleaks, checkov, devskim, trivy et cspell signalent des erreurs sans faire échouer](../../_assets/annotated/web/legacy-debt.png)

### 3. Remboursez un linter

Objectif : la liste raccourcie d'une entrée.

#### À faire

1. Envoyez :

    ```text title="Demandez à votre agent"
    Je l'ai mergée. Dans une nouvelle pull request sur megalinter-training-legacy, corrigez
    le linter de DISABLE_ERRORS_LINTERS qui a le moins d'erreurs, retirez-le de la liste, et
    mettez la pull request au vert.
    ```

2. Mergez-la.

#### Pourquoi

C'est le rythme du déploiement progressif : un linter à la fois, une pull request pour chacun, assez
petite pour être relue. La liste raccourcit, et un linter retiré ne peut plus régresser, car il bloque
à nouveau.

#### Vous devriez maintenant voir

La deuxième pull request mergée, et `DISABLE_ERRORS_LINTERS` raccourcie d'une entrée. Après votre prompt
**(5)**, l'agent corrige les fichiers de ce linter, ici les scripts pour shellcheck, le vôtre peut être
un autre **(6)**, dit ce qu'il a changé **(7)**, et le seul comportement qui change avec **(8)** :

![VS Code montre scripts/nightly.sh après les corrections de shellcheck, à côté de la liste des changements de l'agent et du comportement à connaître](../../_assets/annotated/agent/3-8-pay.png)

## En cas de problème

- **L'agent pousse la correction sur la branche de la pull request d'installation, déjà mergée** : aucune
  pull request ne la porte. Demandez une nouvelle pull request depuis `main`
- **Le dernier commit, « [MegaLinter] Apply linters fixes », attend une approbation ou n'a aucun check** :
  comme au Lab 2.7, demandez à votre agent de le récupérer et de pousser un commit vide
- **Les deux exécutions sont au vert, et le check MegaLinter du code scanning de GitHub est au rouge** : il signale
  les erreurs des fichiers ajoutés par la mise en place, même celles d'un linter en dette. Demandez à votre
  agent de corriger celles-là, souvent des mots absents de `.cspell.json`
- **Le mode diff ne linte rien** : le checkout doit récupérer l'historique (`fetch-depth: 0`)
- **L'agent veut tout corriger d'un coup** : refusez ; un diff de 300 lignes sur tout un service, c'est
  la revue que personne ne fait bien

## Vérifiez votre travail

```text title="Demandez à votre agent"
Vérifiez mon travail sur le Lab 3.8 avec la CLI du cours :
npx -y github:oxsecurity/megalinter-training check --lab 3.8
```

## Pour aller plus loin

- [DISABLE_ERRORS_LINTERS et les autres variables communes](https://megalinter.io/latest/config-variables/)
