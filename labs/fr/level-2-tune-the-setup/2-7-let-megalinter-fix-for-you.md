---
id: lab-2-7
title: "Lab 2.7 - Laissez MegaLinter corriger pour vous"
description: "Activez APPLY_FIXES pour que MegaLinter commite les corrections de formatage dans vos pull requests."
level: 2
lab: 7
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
screenshots:
  - annotated/agent/2-7-check
  - annotated/web/pr-fix-commits
  - annotated/agent/2-7-none
source_rev: "439d01ae8a1f"
---

# Lab 2.7 - Laissez MegaLinter corriger pour vous

Le formatage est un travail de machine. Avec `APPLY_FIXES`, MegaLinter lance les formateurs en mode
correction et commite le résultat dans la pull request : plus personne ne passe une revue sur l'indentation.

## La situation

Tomás aligne son Python à la main, Aiko l'écrit sur de longues lignes. Chaque revue tourne au débat de style.
Maya veut que les formateurs tranchent, en CI, pour tout le monde.

## Avant de commencer

- Le Lab 2.6 est terminé

## Étapes

### 1. Vérifiez la configuration des corrections

Objectif : savoir si, quand et comment MegaLinter applique les corrections.

#### À faire

1. Envoyez **(1)** :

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

Une réponse qui donne les trois valeurs **(2)**, et qui dit que le commit de correction ne relance pas les
checks **(3)**. Le workflow permet au job de pousser : `contents: write` **(4)** et
`persist-credentials: true` **(5)**. Avec l'option `--fix`
de l'installeur au Lab 1.3, elles valent en général déjà `all`, `pull_request` et `commit` : allez
directement à l'étape 3. Si `APPLY_FIXES` vaut `none`, passez à l'étape 2.

![VS Code affiche le workflow MegaLinter avec ses permissions et son étape de checkout, à côté de la réponse de l'agent sur les réglages de correction](../../_assets/annotated/agent/2-7-check.png)

### 2. Activez les corrections

Objectif : des corrections de formatage commitées sur les pull requests.

#### À faire

Passez cette étape quand la réponse de l'étape 1 dit que les corrections sont déjà actives : sans rien à
activer, un agent peut assouplir le workflow, qui commite ensuite des corrections même s'il reste des erreurs.

1. Envoyez :

    ```text title="Demandez à votre agent"
    Faites en sorte que MegaLinter commite ses corrections sur les pull requests. Ouvrez une
    pull request avec la modification, et dites-moi quand elle est au vert.
    ```

2. Mergez la pull request quand elle est au vert, et dites à votre agent : je l'ai mergée, revenez sur un
   main à jour.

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
    api/patchwork/format.py. Ne la vérifiez pas sur ma machine : je veux voir la CI la
    corriger. Ouvrez une pull request et surveillez-la jusqu'à ce qu'elle soit au vert.
    ```

2. Ouvrez la pull request, onglet **Commits** : après votre commit **(6)**, MegaLinter pousse un commit
   "[MegaLinter] Apply linters fixes" avec les corrections **(7)**. Aucune vérification ne tourne dessus.
   L'agent, qui surveille avec le skill `megalinter-check`, le récupère et pousse un commit vide **(8)**,
   pour que les vérifications tournent sur le code corrigé.

    ![Les commits de la pull request : la fonction mal formatée, les deux commits de correction de MegaLinter sans vérification, et les commits vides avec leurs vérifications réussies](../../_assets/annotated/web/pr-fix-commits.png)

3. Mergez la pull request quand elle est au vert, et dites à votre agent : je l'ai mergée, revenez sur un
   main à jour.

#### Pourquoi

Le prompt suspend la règle de `AGENTS.md` : avec elle, votre agent formaterait le fichier avant que la CI
ne le voie.

Le commit poussé par MegaLinter utilise le jeton du workflow lui-même, et GitHub ne laisse jamais ce
jeton lancer un autre workflow : cela évite les boucles. Un push sous votre nom lance les vérifications :
le skill pousse un commit vide, et ne réécrit jamais le commit fait par MegaLinter.

#### Vous devriez maintenant voir

Dans la pull request mergée, un commit "[MegaLinter] Apply linters fixes" commité par megalinter-bot, et
une vérification au vert sur le commit suivant.

### 4. Retirez les seuils des formateurs

Objectif : plus aucun seuil sur un linter qui corrige ses propres résultats.

#### À faire

1. Envoyez :

    ```text title="Demandez à votre agent"
    Retirez les seuils MegaLinter des linters qui corrigent leurs propres résultats, dans
    une pull request.
    ```

2. Si l'agent a ouvert une pull request, mergez-la quand elle est au vert, et dites à votre agent : je l'ai
   mergée, revenez sur un main à jour.

#### Pourquoi

Avec `APPLY_FIXES`, un formateur corrige ce qu'il trouve avant de compter : black, shfmt, prettier ou
markdownlint n'ont plus rien à accepter comme dette. Ce qu'un formateur ne sait pas corriger, MegaLinter
le signale par défaut comme un avertissement (`FORMATTERS_DISABLE_ERRORS: true`) : un seuil sur lui ne
change rien aujourd'hui, et ne fait que cacher le jour où vous rendez les formateurs bloquants.

#### Vous devriez maintenant voir

Une pull request qui retire les lignes `_DISABLE_ERRORS_IF_LESS_THAN` des formateurs, ou une réponse qui
indique qu'il n'en reste aucune **(9)** : le Lab 2.4 les a toutes retirées **(10)**.

![Claude Code répond qu'il ne reste aucun seuil, tous retirés par les corrections du Lab 2.4](../../_assets/annotated/agent/2-7-none.png)

**`MARKDOWN_MARKDOWNLINT_DISABLE_ERRORS_IF_LESS_THAN`** supprimée, par exemple : markdownlint corrige ce
qu'il peut avant de compter, et signale le reste comme des avertissements.
**`FORMATTERS_DISABLE_ERRORS: false`** rend les formateurs bloquants, comme les autres linters.

## En cas de problème

- **Le premier run échoue et MegaLinter ne pousse aucun commit de correction** : le workflow ne commite les
  corrections que quand le run réussit. Ici, flake8 et ruff ont trouvé une variable nommée `l`, qu'aucun
  formateur ne corrige : une fois renommée par l'agent, le run suivant a réussi et poussé les corrections
- **L'agent signale le commit de correction sans vérification, ou des vérifications qui attendent une approbation
  (`action_required`), et s'arrête** : ne les approuvez pas. Demandez-lui de récupérer
  le commit et de pousser un commit vide. MegaLinter peut pousser un deuxième commit de correction, quand un
  formateur modifie ce qu'un autre a corrigé : même réponse
- **MegaLinter signale des corrections mais ne pousse rien** : l'étape de checkout a encore
  `persist-credentials: false`, ou il manque `contents: write` au workflow
- **Le commit du bot et votre push suivant sont en conflit** : récupérez la branche avant de pousser,
  le bot a modifié les fichiers
- **Aucune vérification n'a tourné sur le commit de correction, et l'agent ne dit rien** : poussez
  vous-même un commit vide (`git commit --allow-empty`), ou relancez le workflow depuis l'onglet
  **Actions**

## Vérifiez votre travail

```text title="Demandez à votre agent"
Vérifiez mon travail sur le Lab 2.7 :
npx -y github:oxsecurity/megalinter-training check --lab 2.7
```

## Pour aller plus loin

- [Appliquer les corrections](https://megalinter.io/latest/config-apply-fixes/)
