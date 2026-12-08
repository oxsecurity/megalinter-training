---
id: lab-2-9
title: "Lab 2.9 - Une CI plus rapide"
description: "N'analysez que les fichiers modifiés sur les pull requests, tout le dépôt sur main, et annulez les exécutions dépassées."
level: 2
lab: 9
lang: fr
depends_on:
  variables: [VALIDATE_ALL_CODEBASE, MEGALINTER_FLAVOR]
  runner_options: []
  skills: [megalinter-setup]
  linters: []
  reporters: []
  ci: [gitHubActions]
  docs: [config-variables, flavors]
  hooks: []
screenshots:
  - annotated/agent/2-9-diff
  - annotated/web/pr-diff-green
  - annotated/agent/2-9-flavor
source_rev: "e47312a5d9bf"
---

# Lab 2.9 - Une CI plus rapide

Par défaut, MegaLinter analyse tout le dépôt à chaque exécution. C'est ce qu'il faut sur `main`. Sur
une pull request, ce qui compte, ce sont les fichiers modifiés, et l'exécution d'un commit que vous avez
déjà remplacé est du temps perdu.

## La situation

Le job MegaLinter de Patchwork prend maintenant plusieurs minutes, parce que l'image est grosse et que
chaque fichier est analysé à chaque push. L'équipe pousse souvent. Maya demande un retour plus rapide,
sans affaiblir `main`.

## Avant de commencer

- Le Lab 2.8 est terminé

## Étapes

### 1. Analysez les modifications sur les pull requests, tout sur main

Objectif : `VALIDATE_ALL_CODEBASE` dépend de l'événement.

#### À faire

1. Envoyez **(1)** :

    ```text title="Demandez à votre agent"
    Faites en sorte que MegaLinter n'analyse que les fichiers modifiés sur les pull requests,
    et tout sur main. Ouvrez une pull request.
    ```

2. Puis envoyez :

    ```text title="Demandez à votre agent"
    Surveillez la pull request jusqu'à ce qu'elle soit au vert, puis mergez-la.
    ```

#### Pourquoi

`VALIDATE_ALL_CODEBASE: false` analyse les fichiers du diff, ce qui demande tout l'historique git
(`fetch-depth: 0` sur le checkout). Tout analyser sur `main` attrape ce qu'un diff ne peut pas voir,
comme une nouvelle règle dans un linter mis à jour. Un groupe `concurrency` avec `cancel-in-progress`
arrête l'exécution d'un commit que vous avez remplacé : l'installeur du Lab 1.3 l'a déjà écrit, l'agent
vérifie donc seulement qu'il est là.

Les seuils comptent les erreurs des fichiers analysés. Sur une pull request, c'est le diff : une pull
request qui ajoute une erreur à un linter qui a encore une dette peut passer, et `main`, qui analyse tout,
passe au rouge après le merge. C'est pourquoi le Lab 2.10 supprime les derniers seuils.

<details markdown="1"><summary>Sous le capot : ce que l'agent a modifié</summary>

```yaml title="Config"
concurrency:
  group: ${{ github.ref }}-${{ github.workflow }}
  cancel-in-progress: true
# ...
          VALIDATE_ALL_CODEBASE: >-
            ${{
              github.event_name == 'push' &&
              github.ref == 'refs/heads/main'
            }}
```

</details>

#### Vous devriez maintenant voir

Dans le workflow, l'agent conserve `fetch-depth: 0` **(2)** et écrit la nouvelle valeur de
`VALIDATE_ALL_CODEBASE` **(3)**. L'agent dit ce qu'elle valait **(4)** et ce qu'elle fait désormais
**(5)** : une pull request ne signale plus les erreurs des fichiers qu'elle ne touche pas, c'est l'exécution
sur `main` qui les signale.

**`VALIDATE_ALL_CODEBASE: ${{ github.event_name == 'push' && github.ref == 'refs/heads/main' }}`** :
l'expression vaut `true` sur un push vers `main`, ce qui analyse tout le dépôt, et `false` partout
ailleurs, ce qui n'analyse que les fichiers qui diffèrent de `main`. Votre agent peut écrire la forme plus
courte `${{ github.ref == 'refs/heads/main' }}` : une pull request s'exécute sur sa propre ref, le
résultat est donc le même.

![VS Code affiche le workflow MegaLinter avec fetch-depth 0 et la nouvelle expression de VALIDATE_ALL_CODEBASE, à côté de l'explication de l'agent](../../_assets/annotated/agent/2-9-diff.png)

Le commentaire MegaLinter de la pull request **(6)** ne liste que les linters concernés par ses fichiers :
actionlint analyse le seul fichier de workflow modifié **(7)**. Les linters qui parcourent tout le dépôt,
comme les scanners de sécurité, tournent toujours.

![Le commentaire MegaLinter de la pull request : actionlint sur un fichier, les scanners du dépôt et les linters YAML](../../_assets/annotated/web/pr-diff-green.png)

### 2. Envisagez une image plus petite

Objectif : savoir si une flavor serait plus rapide.

#### À faire

1. Envoyez :

    ```text title="Demandez à votre agent"
    Existe-t-il une image MegaLinter plus petite pour les linters que nous utilisons ? Ne
    modifiez rien.
    ```

2. L'agent peut répondre de mémoire sur les flavors, et proposer de lire le log du dernier run de CI, où
   MegaLinter écrit sa propre suggestion. Acceptez **(8)** :

    ```text title="Demandez à votre agent"
    Oui, lisez ce que MegaLinter recommande.
    ```

#### Pourquoi

MegaLinter affiche une suggestion de flavor quand une image plus petite couvre tous vos linters actifs.
Patchwork utilise beaucoup de langages, donc aucune flavor officielle ne convient : le log suggère à la
place une **flavor personnalisée**, avec la commande qui la crée. Le Lab 3.6 en construit une.

#### Vous devriez maintenant voir

Le workflow lance l'image complète **(9)**. L'agent répond qu'aucune flavor officielle ne convient
**(10)**, et renvoie à la suggestion de flavor personnalisée du log, avec sa commande **(11)** et son
coût : un dépôt qui construit votre propre image **(12)**.

![VS Code affiche l'étape MegaLinter du workflow, à côté de la réponse de l'agent sur les flavors](../../_assets/annotated/agent/2-9-flavor.png)

## En cas de problème

- **L'exécution sur le diff n'analyse rien** : le checkout n'a récupéré qu'un seul commit. Il faut
  `fetch-depth: 0`
- **pylint signale `import-error` sur une pull request qui ne change qu'un test** : avec ce seul
  fichier, pylint ne trouve pas le paquet `patchwork` à côté. `PYTHON_PYLINT_ARGUMENTS: --source-roots=api`
  lui indique où vit le code

## Vérifiez votre travail

```text title="Demandez à votre agent"
Vérifiez mon travail sur le Lab 2.9 :
npx -y github:oxsecurity/megalinter-training check --lab 2.9
```

## Pour aller plus loin

- [Flavors](https://megalinter.io/latest/flavors/)
- [VALIDATE_ALL_CODEBASE et les autres variables communes](https://megalinter.io/latest/config-variables/)
