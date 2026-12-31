---
id: lab-2-12
title: "Lab 2.12 - Dépannez une configuration cassée"
description: "La pull request d'un coéquipier casse la configuration de MegaLinter. Trouvez pourquoi avec votre agent et réparez-la."
level: 2
lab: 12
lang: fr
depends_on:
  variables: [EXTENDS, PYTHON_RUFF_CONFIG_FILE, LINTER_TIMEOUT_SECONDS]
  runner_options: []
  skills: [megalinter-check, megalinter-setup]
  linters: [PYTHON_RUFF]
  reporters: []
  ci: [gitHubActions]
  docs: [config-file, config-linters]
  hooks: []
screenshots:
  - annotated/agent/2-12-why
  - annotated/agent/2-12-fix
source_rev: "fc647c41b2e0"
---

# Lab 2.12 - Dépannez une configuration cassée

Les configurations cassent : une faute de frappe dans une URL, un fichier de configuration jamais
commité. Le savoir-faire consiste à lire l'échec, à trouver la cause, et à réparer sans jeter
l'intention du coéquipier.

## La situation

Kwame, dont l'équipe travaille sur un autre dépôt de Patchwork, ouvre une pull request : « J'ai ajusté
notre configuration MegaLinter pour accélérer la CI, en copiant ce qu'on fait de notre côté. Ça devrait
être sans risque. » MegaLinter échoue avant d'avoir linté quoi que ce soit.

## Avant de commencer

- Le Lab 2.11 est terminé, et `main` est au vert

## Étapes

### 1. Recevez la pull request de Kwame

Objectif : la pull request cassée ouverte dans votre fork.

#### À faire

1. Envoyez :

    ```text title="Demandez à votre agent"
    Ouvrez la pull request de Kwame pour le Lab 2.12 avec la CLI du cours :
    npx -y github:oxsecurity/megalinter-training teammate 2.12
    ```

#### Vous devriez maintenant voir

Une pull request "Make MegaLinter faster on the CI" dont le check MegaLinter échoue.

### 2. Diagnostiquez

Objectif : les causes, nommées, avant toute modification.

#### À faire

1. Envoyez :

    ```text title="Demandez à votre agent"
    Pourquoi MegaLinter échoue-t-il sur la pull request de Kwame ? Vérifiez chaque réglage
    dans la documentation, et dites ce que Kwame voulait probablement faire. Ne changez rien
    pour l'instant.
    ```

#### Pourquoi

Le log d'une configuration cassée nomme le problème, mais pas toujours son origine. Demander ce que
Kwame voulait faire préserve son intention : la correction consiste peut-être à compléter sa
modification plutôt qu'à l'annuler.

#### Vous devriez maintenant voir

Deux problèmes, et une modification qui mérite d'être gardée :

- **`EXTENDS`** **(1)** charge une configuration depuis une URL, et il n'y a rien à cette adresse :
  MegaLinter s'arrête avant qu'aucun linter ne tourne
- **`PYTHON_RUFF_CONFIG_FILE`** **(2)** nomme un fichier qui n'a jamais été commité. Celui-ci ne fait
  pas échouer l'exécution : ruff utilise ses propres règles par défaut, et seul un avertissement dans le log le
  dit. Vous ne le voyez pas encore, car `EXTENDS` arrête MegaLinter avant
- **`LINTER_TIMEOUT_SECONDS: 180`** **(3)** est valide. Il ne rend aucun linter plus rapide, mais aucun ne
  peut retenir la CI plus de trois minutes : c'est la partie utile de la modification

![Le diagnostic de l'agent sur la pull request de Kwame : l'URL d'EXTENDS renvoie 404, le fichier de configuration ruff n'existe pas, et le délai maximal est valide](../../_assets/annotated/agent/2-12-why.png)

### 3. Réparez et mergez

Objectif : la pull request de Kwame au vert, ou remplacée par une pull request qui fonctionne.

#### À faire

1. Décidez ce que vous gardez, puis envoyez votre décision **(4)**. Par exemple :

    ```text title="Demandez à votre agent"
    Sur la branche de Kwame, gardez le délai maximal, et supprimez les deux réglages qui
    pointent vers des fichiers qui n'existent pas. Mettez-la au vert.
    ```

2. Mergez-la, et dites à votre agent : je l'ai mergée, revenez sur un main à jour.

#### Pourquoi

`EXTENDS` est une bonne idée au mauvais moment : une seule configuration partagée par plusieurs dépôts.
Kwame a écrit le lien avant le fichier. Vous la construisez pour de vrai au Lab 3.1.

#### Vous devriez maintenant voir

La pull request de Kwame mergée, au vert, avec son délai maximal. L'agent dit ce qu'il a retiré et ce
qu'il a gardé **(5)**. Si vous décidez de ne rien garder, fermer la pull request avec un mot pour Kwame
convient aussi :

![Le compte rendu de l'agent après la réparation de la branche de Kwame : les deux réglages cassés ont disparu, le délai maximal est conservé](../../_assets/annotated/agent/2-12-fix.png)

## En cas de problème

- **L'agent annule toute la modification** : ça fonctionne, mais demandez d'abord ce que Kwame voulait.
  Une bonne revue garde la partie utile
- **L'agent crée plutôt les fichiers manquants** : demandez ce qu'ils contiendraient. Un fichier que
  personne n'a demandé, écrit pour faire disparaître une erreur, est une chose de plus à maintenir

## Vérifiez votre travail

```text title="Demandez à votre agent"
Vérifiez mon travail sur le Lab 2.12 avec la CLI du cours :
npx -y github:oxsecurity/megalinter-training check --lab 2.12
```

## Pour aller plus loin

- [Fichier de configuration](https://megalinter.io/latest/config-file/)
- [Configurer les linters](https://megalinter.io/latest/config-linters/)
