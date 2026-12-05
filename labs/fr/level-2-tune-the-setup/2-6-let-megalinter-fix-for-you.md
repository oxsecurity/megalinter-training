---
id: lab-2-6
title: "Lab 2.6 - Laissez MegaLinter corriger pour vous"
description: "Activez APPLY_FIXES pour que MegaLinter commite les corrections de formatage dans vos pull requests."
level: 2
lab: 6
lang: fr
depends_on:
  variables: [APPLY_FIXES, APPLY_FIXES_EVENT, APPLY_FIXES_MODE]
  runner_options: [--fix]
  skills: [megalinter-setup]
  linters: [PYTHON_BLACK, BASH_SHFMT]
  reporters: []
  ci: [gitHubActions]
  docs: [config-apply-fixes]
  hooks: []
source_rev: 222b7e0275b5
---

# Lab 2.6 - Laissez MegaLinter corriger pour vous

Le formatage est un travail de machine. Avec `APPLY_FIXES`, MegaLinter lance les formateurs en mode
correction et commite le résultat dans la pull request : plus personne ne passe une revue sur l'indentation.

## La situation

Tomás aligne son Python à la main, Aiko l'écrit sur de longues lignes. Chaque revue tourne au débat de style.
Maya veut que les formateurs tranchent, en CI, pour tout le monde.

## Avant de commencer

- Le Lab 2.5 est terminé : le travail des coéquipiers est sur `main`, au vert

## Étapes

### 1. Vérifiez la configuration des corrections

Objectif : savoir si, quand et comment MegaLinter applique les corrections.

#### À faire

1. Envoyez :

    ```text title="Demandez à votre agent"
    Dans notre configuration MegaLinter, APPLY_FIXES est-il activé ? Expliquez APPLY_FIXES,
    APPLY_FIXES_EVENT et APPLY_FIXES_MODE tels qu'ils sont définis dans le workflow, et dites
    si l'étape de checkout permet à MegaLinter de pousser.
    ```

#### Pourquoi

L'installeur du Lab 1.3 a peut-être déjà activé les corrections (son option `--fix`). Trois réglages
décident du comportement : quels linters corrigent (`all` ou une liste), sur quel événement
(`pull_request`, `push` ou `all`), et comment (`commit` pousse sur la branche, `pull_request` en ouvre
une autre). Pour pousser, l'étape de checkout doit avoir `persist-credentials: true`.

#### Vous devriez maintenant voir

Une réponse qui donne les trois valeurs. Si `APPLY_FIXES` vaut `none`, passez à l'étape 2 ; sinon,
allez directement à l'étape 3.

### 2. Activez les corrections

Objectif : des corrections de formatage commitées sur les pull requests.

#### À faire

1. Envoyez :

    ```text title="Demandez à votre agent"
    Utilisez le skill megalinter-setup pour activer APPLY_FIXES pour tous les linters, sur
    les pull requests, en mode commit, avec le réglage de checkout nécessaire. Ouvrez une
    pull request avec la modification et surveillez-la jusqu'à ce qu'elle soit au vert,
    ensuite je la mergerai.
    ```

2. Mergez la pull request quand elle est au vert.

#### Pourquoi

Le mode `commit` garde la correction dans la même pull request : l'auteur la voit et la récupère avant
de continuer.

#### Vous devriez maintenant voir

`APPLY_FIXES: all` et `APPLY_FIXES_MODE: commit` dans le workflow, mergés sur `main`.

### 3. Regardez MegaLinter corriger une pull request

Objectif : un commit de correction fait par MegaLinter, mergé.

#### À faire

1. Envoyez :

    ```text title="Demandez à votre agent"
    Sur une nouvelle branche, ajoutez dans api/patchwork/format.py une petite fonction Python
    qui formate le titre d'une pull request, écrite exprès avec des espaces incohérents, des
    apostrophes simples et une très longue ligne. Ne lancez pas les formateurs en local. Poussez-la, ouvrez une
    pull request, et prévenez-moi quand MegaLinter y a poussé un commit.
    ```

2. Ouvrez la pull request : un commit de MegaLinter apparaît, avec les corrections.
3. GitHub ne lance pas de workflow sur un commit poussé par un workflow. Demandez à votre agent de
   récupérer la branche et de pousser un commit vide, pour que MegaLinter vérifie le code corrigé :

    ```text title="Demandez à votre agent"
    Récupérez le commit de correction poussé par MegaLinter, puis poussez un commit vide
    pour relancer les vérifications, et surveillez-les jusqu'à ce qu'elles soient au vert.
    ```

4. Mergez la pull request.

#### Pourquoi

Le commit poussé par MegaLinter utilise le jeton du workflow lui-même, et GitHub ne laisse jamais ce
jeton lancer un autre workflow : cela évite les boucles. Un commit de plus de votre part lance la
vérification sur le code corrigé.

#### Vous devriez maintenant voir

Dans la pull request mergée, un commit "[MegaLinter] Apply linters fixes" suivi de votre commit vide, et
une vérification au vert.

## En cas de problème

- **MegaLinter signale des corrections mais ne pousse rien** : l'étape de checkout a encore
  `persist-credentials: false`, ou il manque `contents: write` au workflow
- **Le commit du bot et votre push suivant sont en conflit** : récupérez la branche avant de pousser,
  le bot a modifié les fichiers

## Vérifiez votre travail

```text title="Demandez à votre agent"
Vérifiez mon travail sur le Lab 2.6 avec la CLI du cours :
npx -y github:oxsecurity/megalinter-training check --lab 2.6
```

## Pour aller plus loin

- [Appliquer les corrections](https://megalinter.io/latest/config-apply-fixes/)
