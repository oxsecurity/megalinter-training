---
id: lab-2-8
title: "Lab 2.8 - Des hooks pre-commit avec le mode natif"
description: "Lancez MegaLinter en natif à chaque commit avec les hooks pre-commit, sans Docker."
level: 2
lab: 8
lang: fr
depends_on:
  variables: [NATIVE_LINTERS]
  runner_options: [--install-linters, --native]
  skills: [megalinter-setup#native-mode]
  linters: []
  reporters: []
  ci: []
  docs: [install-native]
  hooks: [megalinter-native-incremental, megalinter-native-full]
screenshots:
  - annotated/agent/2-8-hooks
  - annotated/agent/2-8-refused
  - annotated/web/pr-hooks-green
source_rev: "291ec799b342"
---

# Lab 2.8 - Des hooks pre-commit avec le mode natif

Le retour le plus rapide est celui que vous obtenez avant même que le commit existe. Le mode natif rend
MegaLinter assez rapide pour tourner à chaque commit, via le framework pre-commit.

## La situation

Aiko a poussé trois commits d'affilée pour corriger le formatage signalé par MegaLinter en CI. Chaque
aller-retour a pris plusieurs minutes. Maya demande que la vérification ait lieu au moment du commit,
sur la machine de chacun.

## Avant de commencer

- Le Lab 2.7 est terminé
- Votre agent installera `pre-commit` (l'outil Python) avec `uv`

## Étapes

### 1. Ajoutez les hooks

Objectif : un fichier `.pre-commit-config.yaml` commité, avec les hooks MegaLinter natifs.

#### À faire

1. Envoyez **(1)** :

    ```text title="Demandez à votre agent"
    Ajoutez des hooks pre-commit MegaLinter à ce dépôt, au commit et au push, dans une pull request.
    ```

2. Le skill `megalinter-setup` installe `pre-commit` avec `uv` s'il manque, puis les hooks dans votre
   clone. Si votre prompt ne dit pas "au commit et au push", il demande quand les hooks tournent :
   répondez **Au commit et au push**.

#### Pourquoi

`megalinter-native-incremental` analyse les fichiers du commit avec les linters de `NATIVE_LINTERS`,
applique leurs corrections, et bloque le commit en cas d'erreur. `megalinter-native-full` tourne au push :
il analyse les fichiers du push, et lance aussi les linters qui analysent tout le dépôt, comme les
scanners de secrets. Aucun des deux n'a besoin de Docker. Chaque coéquipier lance `pre-commit install`
une fois dans son clone.

Tant qu'aucune release de MegaLinter ne fournit ces hooks (v11), le skill les écrit comme des hooks locaux
qui appellent `mega-linter-runner@beta`, jamais `rev: main`, une référence qui bouge sous vos pieds.

<details markdown="1"><summary>Sous le capot : ce que l'agent a lancé</summary>

```text title="Ce que l'agent a lancé"
uv tool install pre-commit
pre-commit validate-config
pre-commit install --hook-type pre-commit --hook-type pre-push
```

```yaml title="Config"
repos:
  - repo: local
    hooks:
      - id: megalinter-native-incremental
        name: MegaLinter native (files of the commit)
        entry: npx --yes mega-linter-runner@beta --native --fix --env CLEAR_REPORT_FOLDER=true --env LOG_LEVEL=warning --filesonly
        language: system
        require_serial: true
        stages:
          - pre-commit
      - id: megalinter-native-full
        name: MegaLinter native
        entry: npx --yes mega-linter-runner@beta --native --fix --env CLEAR_REPORT_FOLDER=true --env LOG_LEVEL=warning
        language: system
        require_serial: true
        stages:
          - pre-push
```

</details>

#### Vous devriez maintenant voir

Une pull request qui ajoute `.pre-commit-config.yaml` (et `megalinter-reports/` dans `.gitignore`), et les
hooks installés dans votre clone. L'agent les résume **(7)** et donne la commande que chaque coéquipier
lance une fois **(8)**.

Les clés à lire :

- **`repo: local`** **(2)** : les hooks lancent des commandes de votre machine, écrites dans ce fichier,
  au lieu de hooks téléchargés depuis un dépôt à une `rev`
- **`entry: npx --yes mega-linter-runner@beta --native --fix ...`** **(3)** : la commande que lance
  chaque hook. `--native` exécute les linters de `NATIVE_LINTERS` sans Docker, `--fix` applique leurs
  corrections
- **`--filesonly`**, à la fin du premier `entry` : ignore les linters qui analysent tout le dépôt, pour
  qu'un commit soit vérifié en quelques secondes. pre-commit passe les fichiers du commit à la commande
- **`require_serial: true`** **(4)** : pre-commit lance MegaLinter une seule fois avec tous les fichiers,
  au lieu de plusieurs exécutions en parallèle
- **`stages: [pre-commit]`** **(5)** et **`stages: [pre-push]`** **(6)** : le moment où chaque hook
  tourne, sur `git commit` ou sur `git push`

![VS Code affiche .pre-commit-config.yaml avec ses deux hooks, à côté du résumé de l'agent qui dit quand chacun tourne](../../_assets/annotated/agent/2-8-hooks.png)

### 2. Regardez le hook refuser un mauvais commit

Objectif : voir le hook fonctionner, une fois, pour de vrai.

#### À faire

1. Envoyez **(1)** :

    ```text title="Demandez à votre agent"
    Ajoutez un script scripts/hello.sh qui lance echo $1, et commitez-le. Montrez-moi ce que
    dit le hook, puis corrigez-le et commitez à nouveau.
    ```

#### Pourquoi

Un hook que vous n'avez jamais vu échouer est un hook auquel vous ne faites pas confiance. Celui-ci
lance shellcheck sur le nouveau script et refuse le commit, en quelques secondes, avant que quoi que ce
soit n'arrive en CI.

Le hook ne voit que les fichiers du commit. Une nouvelle erreur dans un linter qui a encore un seuil du
Lab 1.4 peut y rester sous ce seuil, et la CI, qui compte sur tout le dépôt, la refuse : une raison de
plus d'avoir remboursé la dette.

#### Vous devriez maintenant voir

Un premier commit refusé avec un résultat de shellcheck **(2)** : le hook a bloqué le commit **(3)**.
L'agent met l'argument entre guillemets **(4)**, et le second commit passe le hook **(5)**.

![VS Code affiche scripts/hello.sh avec l'argument entre guillemets, à côté du résultat de shellcheck qui a refusé le premier commit](../../_assets/annotated/agent/2-8-refused.png)

### 3. Mergez

Objectif : la configuration des hooks sur `main`.

#### À faire

1. Envoyez :

    ```text title="Demandez à votre agent"
    Poussez, surveillez la pull request jusqu'à ce qu'elle soit au vert, puis mergez-la.
    ```

    Le hook de push tourne d'abord, puis la CI de la pull request. Les hooks ne lancent que les linters de
    `NATIVE_LINTERS` : la CI peut encore trouver quelque chose, comme cspell sur le mot `filesonly`, et
    l'agent le corrige avant de fusionner.

#### Vous devriez maintenant voir

Le commentaire MegaLinter de la pull request **(9)**, puis `.pre-commit-config.yaml` sur `main`.

![Le commentaire MegaLinter de la pull request des hooks](../../_assets/annotated/web/pr-hooks-green.png)

## En cas de problème

- **Le hook dit qu'un linter n'est pas installé** : un hook ne peut pas poser de questions, les linters
  sont donc installés à l'avance. Demandez à votre agent de relancer `--install-linters`
- **Un linter échoue sur votre machine et passe en CI**, comme ty qui ne trouve pas `requests`, ou ESLint
  qui ne peut pas charger les paquets que requiert `eslint.config.js` : l'image Docker les contient, votre
  machine non. Demandez à votre agent de garder ce linter en CI seulement, hors de `NATIVE_LINTERS`. Les
  commandes de `PRE_COMMANDS` n'y changent rien : le mode natif ignore les commandes du dépôt, sauf si
  vous lui faites confiance
- **cspell bloque la pull request sur `filesonly`** : ce mot est une option de `mega-linter-runner`.
  L'agent l'ajoute aux mots de `.cspell.json`
- **L'agent écrit `rev: main`** : refusez, c'est une référence qui bouge. Jusqu'à la publication de la
  v11, les hooks sont des hooks locaux qui appellent `mega-linter-runner@beta` ; ensuite, ils épinglent un
  tag de release. Le Lab 3.12 automatise ce genre de mise à jour

## Vérifiez votre travail

```text title="Demandez à votre agent"
Vérifiez mon travail sur le Lab 2.8 :
npx -y github:oxsecurity/megalinter-training check --lab 2.8
```

## Pour aller plus loin

- [Les hooks pre-commit du mode natif](https://megalinter.io/beta/install-native/#pre-commit-hook)
- [pre-commit](https://pre-commit.com/)
