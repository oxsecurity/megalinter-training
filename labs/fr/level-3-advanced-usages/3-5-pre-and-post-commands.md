---
id: lab-3-5
title: "Lab 3.5 - Commandes avant et après"
description: "Préparez l'espace de travail avant que les linters tournent et agissez après, avec PRE_COMMANDS et POST_COMMANDS."
level: 3
lab: 5
lang: fr
depends_on:
  variables: [PRE_COMMANDS, POST_COMMANDS]
  runner_options: []
  skills: [megalinter-setup]
  linters: [PYTHON_MYPY]
  reporters: []
  ci: [gitHubActions]
  docs: [config-precommands, config-postcommands]
  hooks: []
screenshots:
  - annotated/agent/3-5-pre
  - annotated/agent/3-5-post
source_rev: "34df189377fb"
---

# Lab 3.5 - Commandes avant et après

Certains linters ont besoin que le projet soit préparé d'abord : dépendances installées, fichier
généré. Certaines équipes veulent faire quelque chose une fois les linters passés. `PRE_COMMANDS` et
`POST_COMMANDS` lancent des commandes autour des linters, au sein de l'exécution de MegaLinter.

!!! info "Quand vous en avez besoin"

    Quand un linter a besoin que quelque chose existe avant de tourner, ou qu'un résultat doit servir après
    l'exécution. La plupart des dépôts n'ont besoin ni de l'un ni de l'autre.

## La situation

mypy vérifie l'API de Patchwork, mais il ne voit pas les types de `requests` et `PyYAML` car ils ne
sont pas installés là où il tourne, alors il ignore ce qu'il ne peut pas résoudre. Maya veut aussi que
chaque exécution laisse un résumé d'une ligne dans le log du job.

## Avant de commencer

- Le Lab 3.4 est terminé

## Étapes

### 1. Installez les dépendances de l'API avant les linters

Objectif : mypy voit les vrais types des dépendances.

#### À faire

1. Envoyez **(1)** :

    ```text title="Demandez à votre agent"
    En suivant https://megalinter.io/latest/config-precommands/, faites voir à mypy les types
    des dépendances de l'API (api/requirements.txt, et les stubs de requests et PyYAML) avec
    PYTHON_MYPY_PRE_COMMANDS. Expliquez où elle s'exécute.
    ```

#### Pourquoi

Une pré-commande tourne avant les linters : en CI, dans le conteneur MegaLinter. `PRE_COMMANDS` tourne à chaque
exécution, sur votre machine aussi une fois que vous avez approuvé le dépôt (Lab 2.8).
`PYTHON_MYPY_PRE_COMMANDS` ne tourne qu'avec mypy, qui reste en CI : votre propre Python ne change pas. Son
option `venv` la lance dans l'environnement virtuel d'un linter Python donné, pour que les paquets ne
soient visibles que de ce linter. Utilisez-la pour ce dont les linters ont besoin, jamais pour un build
complet.

#### Vous devriez maintenant voir

Une entrée `PYTHON_MYPY_PRE_COMMANDS` avec sa `command` **(2)**, qui ne tourne que quand mypy tourne.
L'agent explique où elle s'exécute : dans le conteneur MegaLinter **(3)**, dans l'environnement virtuel de
mypy **(4)**, et que `continue_if_failed: false` arrête le run si elle échoue **(5)** :

![VS Code montre l'entrée PYTHON_MYPY_PRE_COMMANDS ajoutée à .mega-linter.yml, à côté de l'explication de l'agent sur l'endroit où elle s'exécute](../../_assets/annotated/agent/3-5-pre.png)

### 2. Ajoutez une post-commande

Objectif : quelque chose d'utile une fois les linters passés.

#### À faire

1. Envoyez :

    ```text title="Demandez à votre agent"
    Ajoutez une entrée POST_COMMANDS qui affiche un résumé d'une ligne de l'exécution, et
    mettez les deux changements au vert dans une pull request.
    ```

2. Mergez-la.
3. Une pull request n'analyse que les fichiers qu'elle modifie (Lab 2.6) : quand elle ne modifie aucun
   fichier Python, mypy et sa pré-commande ne tournent pas, et le run de `main` après le merge est le
   premier à les essayer. S'il échoue, envoyez **(6)** :

    ```text title="Demandez à votre agent"
    Le run MegaLinter de main a échoué après le merge. Remettez-le au vert.
    ```

#### Pourquoi

Les post-commandes tournent après les linters, et avant que MegaLinter écrive ses rapports finaux : un bon
endroit pour une notification, un résumé, ou le nettoyage de ce qu'une pré-commande a créé. Elles peuvent lire
le log de chaque linter, mais ni le rapport JSON ni le total des erreurs. Ce qui en a besoin est une étape du
workflow, après MegaLinter.

#### Vous devriez maintenant voir

Dans le log du job MegaLinter, la pré-commande avant les linters et votre résumé à la fin, et la pull
request mergée au vert.

Si `main` a d'abord échoué, l'agent dit pourquoi **(9)** : la pré-commande n'a jamais tourné dans la pull
request. Il installe avec le `pip` de l'environnement virtuel de mypy **(7)**, à côté de votre résumé
**(8)**, et prouve la correction par un run de tout le dépôt avant que vous ne mergiez **(10)** :

![VS Code montre la pré-commande de mypy et le résumé POST_COMMANDS dans .mega-linter.yml, à côté de la cause, de la correction et de la preuve données par l'agent](../../_assets/annotated/agent/3-5-post.png)

## En cas de problème

- **`Could not open requirements file` avec `venv:` et `cwd: workspace`** : les versions de MegaLinter
  sans [cette correction](https://github.com/oxsecurity/megalinter/pull/9787) lancent une commande
  `venv` depuis le dossier de l'environnement virtuel, quel que soit son `cwd`. Appelez plutôt le `pip`
  de l'environnement par son chemin : `/venvs/mypy/bin/pip install -r api/requirements.txt`, avec
  `cwd: workspace`
- **La pré-commande échoue et MegaLinter s'arrête** : `continue_if_failed: false` le fait s'arrêter
  exprès. Lisez la sortie de la commande dans le log
- **mypy signale maintenant de nouvelles erreurs** : il voit plus de types, donc il trouve plus de
  problèmes. Corrigez-les : ils sont réels

## Vérifiez votre travail

```text title="Demandez à votre agent"
Vérifiez mon travail sur le Lab 3.5 avec la CLI du cours :
npx -y github:oxsecurity/megalinter-training check --lab 3.5
```

## Pour aller plus loin

- [Pré-commandes](https://megalinter.io/latest/config-precommands/) et [post-commandes](https://megalinter.io/latest/config-postcommands/)
