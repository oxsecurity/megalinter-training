---
id: lab-3-9
title: "Lab 3.9 - Déployez progressivement sur un code historique sans bloquer l'équipe"
description: "Amenez MegaLinter sur un vieux service : les nouvelles erreurs bloquent, les anciennes diminuent pull request après pull request."
level: 3
lab: 9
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
source_rev: 36a34793634e
---

# Lab 3.9 - Déployez progressivement sur un code historique sans bloquer l'équipe

Une première exécution de MegaLinter sur du vieux code trouve des centaines d'erreurs. L'activer comme
check bloquant arrête l'équipe pendant des semaines ; l'activer en simple avertissement ne change rien.
Ce lab ne fait ni l'un ni l'autre : les linters déjà propres bloquent tout de suite, et les autres
sont remboursés un par un.

## La situation

L'équipe plateforme de Ravi possède `reviewer-stats`, un service plus ancien que Patchwork qui calcule
combien de temps les pull requests attendent une revue. Patchwork lit ses chiffres. Ravi : « Intègre-le,
mais mon équipe livre tous les jours. Rien ne doit nous bloquer pendant des semaines. »

## Avant de commencer

- Les Labs 3.1 et 3.6 sont terminés : la configuration partagée et votre flavor existent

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

2. Le skill `megalinter-setup` vous demande :
    - **Où MegaLinter tourne** : **CI uniquement**. Les hooks natifs viennent avec le défi final, Lab 3.13
    - **Créer une pull request ou lancer MegaLinter en local** : **Créer une pull request**

3. Mergez-la quand elle est au vert.

#### Pourquoi

Deux paramètres fonctionnent ensemble. `VALIDATE_ALL_CODEBASE` à false sur les pull requests signifie
qu'une modification est vérifiée sur les fichiers qu'elle touche : une nouvelle erreur dans un fichier
touché est signalée. `DISABLE_ERRORS_LINTERS` laisse les linters s'exécuter et produire leurs rapports,
mais leurs erreurs ne font pas échouer l'exécution. La liste, c'est la dette, écrite noir sur blanc ;
chaque entrée retirée est une dette remboursée.

#### Vous devriez maintenant voir

Une pull request mergée ; `DISABLE_ERRORS_LINTERS` liste les linters endettés ; le commentaire
MegaLinter les affiche comme avertissements, pas comme erreurs.

### 3. Remboursez un linter

Objectif : la liste raccourcie d'une entrée.

#### À faire

1. Envoyez :

    ```text title="Demandez à votre agent"
    Sur megalinter-training-legacy, corrigez le linter de DISABLE_ERRORS_LINTERS qui a le
    moins d'erreurs, retirez-le de la liste, et mettez la pull request au vert.
    ```

2. Mergez-la.

#### Pourquoi

C'est le rythme du déploiement progressif : un linter à la fois, une pull request pour chacun, assez
petite pour être relue. La liste raccourcit, et un linter retiré ne peut plus régresser, car il bloque
à nouveau.

#### Vous devriez maintenant voir

La deuxième pull request mergée, et `DISABLE_ERRORS_LINTERS` raccourcie d'une entrée.

## En cas de problème

- **Le mode diff ne linte rien** : le checkout doit récupérer l'historique (`fetch-depth: 0`)
- **L'agent veut tout corriger d'un coup** : refusez ; un diff de 300 lignes sur tout un service, c'est
  la revue que personne ne fait bien

## Vérifiez votre travail

```text title="Demandez à votre agent"
Vérifiez mon travail sur le Lab 3.9 avec la CLI du cours :
npx -y github:oxsecurity/megalinter-training check --lab 3.9
```

## Pour aller plus loin

- [DISABLE_ERRORS_LINTERS et les autres variables communes](https://megalinter.io/latest/config-variables/)
