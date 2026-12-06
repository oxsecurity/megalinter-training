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
source_rev: ee09628fe84a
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
    Notre configuration MegaLinter applique-t-elle les corrections, et peut-elle les pousser
    sur une pull request ?
    ```

#### Pourquoi

L'installeur du Lab 1.3 a peut-être déjà activé les corrections (son option `--fix`). Trois réglages
décident du comportement : quels linters corrigent (`all` ou une liste), sur quel événement
(`pull_request`, `push` ou `all`), et comment (`commit` pousse sur la branche, `pull_request` en ouvre
une autre). Pour pousser, l'étape de checkout doit avoir `persist-credentials: true`.

#### Vous devriez maintenant voir

Une réponse qui donne les trois valeurs et le réglage du checkout. Avec l'option `--fix` de l'installeur
au Lab 1.3, elles valent en général déjà `all`, `pull_request` et `commit`, avec
`persist-credentials: true` : allez directement à l'étape 3. Si `APPLY_FIXES` vaut `none`, passez à
l'étape 2.

### 2. Activez les corrections

Objectif : des corrections de formatage commitées sur les pull requests.

#### À faire

1. Envoyez :

    ```text title="Demandez à votre agent"
    Faites en sorte que MegaLinter commite ses corrections sur les pull requests. Ouvrez une
    pull request avec la modification, et dites-moi quand elle est au vert.
    ```

2. Mergez la pull request quand elle est au vert.

#### Pourquoi

Le mode `commit` garde la correction dans la même pull request : l'auteur la voit et la récupère avant
de continuer.

#### Vous devriez maintenant voir

`APPLY_FIXES: all` et `APPLY_FIXES_MODE: commit` dans le workflow, mergés sur `main`.

Les clés du workflow :

- **`APPLY_FIXES: all`** : chaque linter capable de corriger ses résultats les corrige pendant l'exécution
  en CI
- **`APPLY_FIXES_EVENT: pull_request`** : les corrections sont appliquées sur les pull requests, jamais
  sur un push vers `main`
- **`APPLY_FIXES_MODE: commit`** : MegaLinter commite les corrections sur la branche de la pull request
- **`persist-credentials: true`** sur l'étape de checkout : garde le jeton dans le clone, pour que
  MegaLinter puisse pousser ce commit
- **`contents: write`** dans les `permissions` du job : autorise ce jeton à pousser sur le dépôt

### 3. Regardez MegaLinter corriger une pull request

Objectif : un commit de correction fait par MegaLinter, mergé.

#### À faire

1. Envoyez :

    ```text title="Demandez à votre agent"
    Sur une nouvelle branche, ajoutez exprès une fonction Python mal formatée dans
    api/patchwork/format.py, sans lancer les formateurs. Ouvrez une pull request et
    surveillez-la jusqu'à ce qu'elle soit au vert.
    ```

2. Ouvrez la pull request : MegaLinter pousse un commit "[MegaLinter] Apply linters fixes" avec les
   corrections. L'agent, qui surveille avec le skill `megalinter-check`, le récupère et le pousse de
   nouveau sous le nom "🤖 [MegaLinter] Apply linters fixes", pour que les vérifications tournent sur le
   code corrigé.
3. Mergez la pull request quand elle est au vert.

#### Pourquoi

Le commit poussé par MegaLinter utilise le jeton du workflow lui-même, et GitHub ne laisse jamais ce
jeton lancer un autre workflow : cela évite les boucles. Pousser de nouveau le même commit sous votre nom
lance la vérification. Le skill modifie son message avec 🤖 et le pousse avec `--force-with-lease` : le
seul cas où les skills MegaLinter réécrivent un commit, et seulement un commit fait par MegaLinter.

#### Vous devriez maintenant voir

Dans la pull request mergée, un commit "🤖 [MegaLinter] Apply linters fixes" dont l'auteur est
megalinter-bot, et une vérification au vert.

### 4. Retirez les seuils des formateurs

Objectif : plus aucun seuil sur un linter qui corrige ses propres résultats.

#### À faire

1. Envoyez :

    ```text title="Demandez à votre agent"
    Retirez les seuils MegaLinter des linters qui corrigent leurs propres résultats, dans
    une pull request.
    ```

#### Pourquoi

Avec `APPLY_FIXES`, un formateur corrige ce qu'il trouve avant de compter : black, shfmt, prettier,
sqlfluff ou markdownlint n'ont plus rien à accepter comme dette. Un seuil sur eux ne fait que cacher le
jour où apparaît un résultat qu'ils ne savent pas corriger.

#### Vous devriez maintenant voir

Une pull request qui retire les lignes `_DISABLE_ERRORS_IF_LESS_THAN` des formateurs, ou une réponse qui
indique qu'il n'en reste aucune.

**`MARKDOWN_MARKDOWNLINT_DISABLE_ERRORS_IF_LESS_THAN`** supprimée, par exemple : markdownlint corrige ce
qu'il peut avant de compter, donc un résultat qu'il ne sait pas corriger fait aussitôt échouer
l'exécution.

## En cas de problème

- **MegaLinter signale des corrections mais ne pousse rien** : l'étape de checkout a encore
  `persist-credentials: false`, ou il manque `contents: write` au workflow
- **Le commit du bot et votre push suivant sont en conflit** : récupérez la branche avant de pousser,
  le bot a modifié les fichiers
- **L'agent pousse un commit vide au lieu du commit 🤖** : cela fonctionne aussi, il lance également les
  vérifications

## Vérifiez votre travail

```text title="Demandez à votre agent"
Vérifiez mon travail sur le Lab 2.6 :
npx -y github:oxsecurity/megalinter-training check --lab 2.6
```

## Pour aller plus loin

- [Appliquer les corrections](https://megalinter.io/latest/config-apply-fixes/)
