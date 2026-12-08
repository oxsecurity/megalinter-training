---
id: lab-1-3
title: "Lab 1.3 - Laissez votre agent mettre MegaLinter en place"
description: "Demandez à votre agent de mettre MegaLinter en place en CI et sur votre machine, avec le skill megalinter-setup."
level: 1
lab: 3
lang: fr
depends_on:
  variables: [MEGALINTER_FLAVOR, MEGALINTER_VERSION, NATIVE_LINTERS, APPLY_FIXES, VALIDATE_ALL_CODEBASE]
  runner_options: [--install, --native-setup, --native, --prerun]
  skills: [megalinter-setup, megalinter-setup#native-mode]
  linters: []
  reporters: []
  ci: [gitHubActions]
  docs: [install-github, install-native, install-assisted, flavors]
  hooks: []
screenshots:
  - annotated/agent/1-3-setup
  - annotated/agent/1-3-workflow-triggers
  - annotated/agent/1-3-workflow-step
  - annotated/agent/1-3-native
  - annotated/agent/1-3-lychee
  - annotated/agent/1-3-native-config
  - annotated/agent/1-3-walkthrough
  - annotated/agent/1-3-pr
  - annotated/agent/1-3-pr-report
  - annotated/web/pr-setup-error
  - annotated/agent/1-3-check
source_rev: "8f50b5a69cdf"
---

# Lab 1.3 - Laissez votre agent mettre MegaLinter en place

C'est le cœur du cours. Un seul prompt, et votre agent installe MegaLinter dans GitHub Actions, choisit
les linters qui peuvent tourner sur votre machine, et les lance pour la première fois. Votre rôle est de
prendre les décisions et de vérifier le résultat.

## La situation

Les consignes de Maya étaient courtes exprès : elle veut voir comment vous travaillez avec votre agent.
Vous décidez trois choses : où MegaLinter tourne, quelle version, et ce que l'agent a le droit de commiter.

## Avant de commencer

- Le Lab 1.2 est terminé : la branche `main` de votre clone contient Patchwork
- Votre agent est ouvert dans ce clone

## Étapes

### 1. Demandez la mise en place

Objectif : MegaLinter en CI et sur votre machine, en une seule demande.

#### À faire

1. Envoyez ceci à votre agent **(1)** :

    ```text title="Demandez à votre agent"
    Mettez MegaLinter en place sur ce dépôt, avec la version beta : j'apprends la v11.
    ```

2. Le skill `megalinter-setup` **(2)** analyse le dépôt, puis lance l'installeur **(3)**. Il vous pose
   des questions. Répondez :
    - **Où MegaLinter tourne** : **CI et natif (recommandé)**
    - **Quels linters tournent en natif** : passez à l'étape 2 avant de répondre
    - **Hooks pre-commit** : **Pas de hooks**. Vous les mettez en place au Lab 2.8
    - **Comment voir MegaLinter en action**, sa dernière question : **pas encore**. Vous lisez les
      fichiers à l'étape 3, puis ouvrez la pull request à l'étape 4

    Il choisit la flavor d'après ce qu'il a trouvé : pour un dépôt qui mélange autant de langages, `all`. Il
    ne commite et ne pousse jamais sans votre accord.

#### Pourquoi

Le skill n'improvise pas de workflow : il lance `mega-linter-runner --install`, l'installeur officiel,
avec des options choisies d'après ce qu'il a trouvé dans le dépôt. Vous obtenez ainsi un workflow de CI et
un `.mega-linter.yml` qui suivent les modèles de MegaLinter, ce qui compte à chaque mise à jour.

<details markdown="1"><summary>Sous le capot : ce que l'agent a lancé</summary>

```text title="Ce que l'agent a lancé"
npx mega-linter-runner --install --no-prompt --flavor all --setup-ci gitHubActions \
  --setup-default-branch main --release beta --fix
npx mega-linter-runner@beta --native --prerun
```

`--install` écrit `.github/workflows/mega-linter.yml` et `.mega-linter.yml`, et `--release beta` leur
fait utiliser la beta. `--prerun` analyse le dépôt sans lancer de linter, et propose les linters adaptés
à votre machine.

</details>

#### Vous devriez maintenant voir

De nouveaux fichiers dans votre clone **(4)** : `.github/workflows/mega-linter.yml`, `.mega-linter.yml`, et
généralement `.cspell.json` et `.jscpd.json`.

Ouvrez `.mega-linter.yml` à côté de l'agent. Ses clés :

- **`MEGALINTER_FLAVOR: all`** **(5)** : l'image MegaLinter qu'utilisent les exécutions locales et les agents de
  code ; `all` contient tous les linters
- **`MEGALINTER_VERSION: beta`** **(6)** : la version de MegaLinter des exécutions locales, ici la beta de la v11
- **`APPLY_FIXES: all`** **(7)** : chaque linter capable de corriger ses résultats (formateurs, ruff, eslint...)
  les corrige pendant l'exécution ; `none` se contente de les signaler
- **`SHOW_ELAPSED_TIME: true`** **(8)** : le rapport indique le temps pris par chaque linter

![VS Code : les nouveaux fichiers dans l'Explorateur, .mega-linter.yml ouvert avec ses clés, et Claude Code qui charge la skill megalinter-setup et lance l'installateur avec la beta](../../_assets/annotated/agent/1-3-setup.png)

Les clés de `.github/workflows/mega-linter.yml` :

- **`on: push` et `pull_request`** **(9)** : MegaLinter tourne à chaque push, et sur chaque pull request vers
  `main`
- **`APPLY_FIXES_EVENT: pull_request`** **(10)** : en CI, les corrections ne sont appliquées que sur les pull
  requests
- **`APPLY_FIXES_MODE: commit`** **(11)** : ces corrections sont commitées sur la branche de la pull request ; avec
  `pull_request`, elles arriveraient dans une pull request séparée
- **`concurrency` avec `cancel-in-progress: true`** **(12)** : un nouveau push annule l'exécution du
  commit qu'il remplace

![Le workflow dans VS Code : les déclencheurs push et pull_request, APPLY_FIXES_EVENT, APPLY_FIXES_MODE et concurrency](../../_assets/annotated/agent/1-3-workflow-triggers.png)

- **`VALIDATE_ALL_CODEBASE: true`** **(13)**, dans l'étape MegaLinter : chaque exécution analyse tout le
  dépôt, pas seulement les fichiers modifiés. Le Lab 2.9 le change

![L'étape MegaLinter du workflow dans VS Code : uses oxsecurity/megalinter@beta, et VALIDATE_ALL_CODEBASE: true](../../_assets/annotated/agent/1-3-workflow-step.png)

`.cspell.json` contient les mots que cspell accepte et les chemins qu'il ignore, `.jscpd.json` le seuil de
copier-coller de jscpd et les chemins qu'il ignore.


### 2. Décidez de ce qui tourne sur votre machine

Objectif : une courte liste de linters rapides dans `NATIVE_LINTERS`.

#### À faire

1. L'agent montre les linters proposés pour votre machine et ceux laissés à la CI, chacun avec une raison
   **(1)**, et pose la question des hooks de pré-commit **(2)**. Lisez les deux listes.

    ![Claude Code pose deux questions : les linters proposés en natif et ceux laissés à la CI, puis les hooks](../../_assets/annotated/agent/1-3-native.png)
2. Acceptez la proposition. Si vous voulez comprendre une raison, demandez **(3)** :

    ```text title="Demandez à votre agent"
    Pourquoi SPELL_LYCHEE est-il laissé à la CI au lieu de tourner sur ma machine ?
    ```

    L'agent répond à partir de l'analyse de votre dépôt **(4)** :

    ![Claude Code explique que lychee vérifie les liens sur le réseau : il est lent et reste en CI](../../_assets/annotated/agent/1-3-lychee.png)

#### Pourquoi

Le mode natif exécute les linters sur votre machine sans Docker, en quelques secondes. Il ne remplace pas
la CI : la CI continue de lancer tous les linters, `NATIVE_LINTERS` indique seulement lesquels tournent en
local. Les linters lents et les scanners qui lisent tout le dépôt restent en CI, où personne ne les
attend. Vous ajusterez cette liste au Lab 2.2.

#### Vous devriez maintenant voir

`.mega-linter.yml` contient une liste `NATIVE_LINTERS` **(5)**, et l'agent rapporte une première exécution
native, avec des erreurs : c'est normal, le Lab 1.4 s'en occupe.

![La liste NATIVE_LINTERS à la fin de .mega-linter.yml dans VS Code](../../_assets/annotated/agent/1-3-native-config.png)

**`NATIVE_LINTERS`** liste des clés de linters, comme `PYTHON_RUFF` ou `BASH_SHELLCHECK` : les linters
que `mega-linter-runner --native` exécute sur votre machine, sans Docker. La CI ignore cette liste et
continue de lancer tous les linters actifs. Une clé de linter est toujours `<DESCRIPTOR>_<LINTER>`, le nom
qu'affiche le rapport, et le préfixe de chaque variable qui concerne ce linter.

Quelques fichiers peuvent aussi être déjà modifiés (`git status` les liste) : `APPLY_FIXES: all` laisse les
formateurs et ruff corriger ce qu'ils peuvent pendant cette première exécution, comme un import inutilisé
ou une virgule finale. Gardez ces modifications : ce sont de vraies corrections, et le Lab 1.4 les
commite avec les autres.

### 3. Lisez ce qui a été écrit

Objectif : connaître votre configuration, ligne par ligne.

#### À faire

1. Demandez **(1)** :

    ```text title="Demandez à votre agent"
    Expliquez-moi les fichiers que vous avez créés. Quelle version de MegaLinter la CI utilisera-t-elle ?
    ```

#### Pourquoi

Cette configuration sera la vôtre. Les deux lignes les plus importantes sont la version (`beta` dans le
workflow et dans `MEGALINTER_VERSION`) et la flavor, qui décide quels linters existent dans l'image de CI.

#### Vous devriez maintenant voir

Le workflow utilise `oxsecurity/megalinter@beta` (ou une flavor comme
`oxsecurity/megalinter/flavors/cupcake@beta`) **(2)**, et `.mega-linter.yml` définit
`MEGALINTER_VERSION: beta` **(3)**.

![Claude Code lit les deux fichiers, puis explique la version et la flavor utilisées par la CI et chaque paramètre de .mega-linter.yml](../../_assets/annotated/agent/1-3-walkthrough.png)

### 4. Ouvrez la pull request

Objectif : la configuration sur GitHub, avec MegaLinter qui tourne dessus.

#### À faire

1. Envoyez **(1)** :

    ```text title="Demandez à votre agent"
    Ouvrez une pull request avec les fichiers de configuration, sans les modifier. Dites-moi quand
    la vérification MegaLinter est terminée. Ne corrigez pas encore les erreurs de lint, et laissez
    mes autres modifications hors du commit.
    ```

    L'agent commite sur une nouvelle branche **(2)** et ouvre la pull request **(3)**. Un sous-agent
    surveille la vérification, pour que les longs logs de CI restent hors de votre conversation. Les fichiers
    corrigés par la première exécution native restent non commités dans votre clone : le Lab 1.4 les
    commite avec les autres corrections.

    Si l'agent propose d'abord de couper l'auto-fix en CI, gardez les fichiers tels quels : MegaLinter ne
    commite ses corrections sur une pull request que quand son exécution passe, et celle-ci échoue.

    ![Claude Code commite sur une nouvelle branche, ouvre la pull request, puis confie la surveillance de la CI au sous-agent megalinter-watcher](../../_assets/annotated/agent/1-3-pr.png)

    Quand la vérification se termine, l'agent en rend compte **(4)** : chaque linter en erreur, son nombre d'erreurs et ce qu'il a trouvé :

    ![Claude Code indique que la vérification MegaLinter a échoué, avec un tableau des linters en erreur et de ce que chacun a trouvé](../../_assets/annotated/agent/1-3-pr-report.png)

#### Pourquoi

La pull request est l'endroit où l'équipe voit MegaLinter pour la première fois. Ne la mergez pas encore :
elle sera rouge, et le Lab 1.4 la passe au vert.

#### Vous devriez maintenant voir

Une pull request dans votre fork, avec une vérification **MegaLinter** qui se termine en échec, et un
commentaire de MegaLinter **(5)** listant les linters qui ont trouvé des erreurs **(6)**.

![Le commentaire de MegaLinter sur la pull request : MegaLinter analysis Error, et un tableau des linters avec leurs erreurs](../../_assets/annotated/web/pr-setup-error.png)

## En cas de problème

- **L'agent installe la dernière release au lieu de la beta** : dites-lui « utilisez MEGALINTER_VERSION
  beta et `oxsecurity/megalinter@beta`, le cours enseigne la v11 »
- **La mise en place native échoue à cause d'un runtime manquant** : demandez à votre agent de lancer le
  diagnostic de MegaLinter (`--doctor`) et de suivre ce qu'il indique, ou de laisser ce linter à la CI
- **uv échoue avec `invalid peer certificate: UnknownIssuer`** : le réseau de votre entreprise inspecte
  le TLS, et uv ne fait pas confiance à son certificat. Ajoutez `UV_NATIVE_TLS=true` à vos variables
  d'environnement (uv utilise alors les certificats de votre système), redémarrez votre agent, et
  demandez-lui de relancer la configuration native
- **La vérification MegaLinter ne démarre pas** : Actions est désactivé dans votre fork. Voir l'étape 2
  du Lab 1.2

## Vérifiez votre travail

La vérification lit votre branche `main` : mergez d'abord au Lab 1.4, ou lancez-la maintenant pour voir ce
qui manque.

```text title="Demandez à votre agent"
Vérifiez mon travail sur le Lab 1.3 :
npx -y github:oxsecurity/megalinter-training check --lab 1.3
```

Lancée avant le merge, la vérification indique ce qui manque **(1)** :

![Claude Code lance la vérification du cours : le Lab 1.3 ne passe pas encore, la configuration n'est pas mergée sur main](../../_assets/annotated/agent/1-3-check.png)

## Pour aller plus loin

- [Installer dans GitHub Actions](https://megalinter.io/latest/install-github/)
- [Le mode natif](https://megalinter.io/beta/install-native/) et [quels linters lancer en natif](https://megalinter.io/beta/install-native/#which-linters-to-run-natively)
- [Les flavors](https://megalinter.io/latest/flavors/) : des images plus petites pour moins de langages
