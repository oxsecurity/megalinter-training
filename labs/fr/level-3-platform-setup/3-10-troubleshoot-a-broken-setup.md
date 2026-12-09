---
id: lab-3-10
title: "Lab 3.10 - Dépannez une configuration cassée"
description: "La pull request d'un coéquipier casse la configuration de MegaLinter. Trouvez pourquoi avec votre agent et réparez-la."
level: 3
lab: 10
lang: fr
depends_on:
  variables: [EXTENDS, PYTHON_RUFF_CONFIG_FILE]
  runner_options: []
  skills: [megalinter-check, megalinter-setup]
  linters: [PYTHON_RUFF]
  reporters: []
  ci: [gitHubActions]
  docs: [config-file, config-linters]
  hooks: []
screenshots:
  - annotated/agent/3-10-why
  - annotated/agent/3-10-fix
source_rev: "efb37dbcdeca"
---

# Lab 3.10 - Dépannez une configuration cassée

Les configurations cassent : une faute de frappe dans une URL, un fichier de configuration jamais
commité. Le savoir-faire consiste à lire l'échec, à trouver la cause, et à réparer sans jeter
l'intention du coéquipier.

## La situation

Kwame ouvre une pull request sur Patchwork : « J'ai ajusté notre configuration MegaLinter pour
accélérer la CI, en copiant ce qu'on fait sur la CLI. Ça devrait être sans risque. » MegaLinter échoue
avant d'avoir linté quoi que ce soit.

## Avant de commencer

- Le Lab 3.1 est terminé : Patchwork étend la configuration partagée

## Étapes

### 1. Recevez la pull request de Kwame

Objectif : la pull request cassée ouverte dans votre fork.

#### À faire

1. Envoyez :

    ```text title="Demandez à votre agent"
    Ouvrez la pull request de Kwame pour le Lab 3.10 avec la CLI du cours :
    npx -y github:oxsecurity/megalinter-training teammate 3.10
    ```

#### Vous devriez maintenant voir

Une pull request "Make MegaLinter faster on the CI" dont le check MegaLinter échoue.

### 2. Diagnostiquez

Objectif : les causes, nommées, avant toute modification.

#### À faire

1. Envoyez :

    ```text title="Demandez à votre agent"
    Pourquoi MegaLinter échoue-t-il sur la pull request de Kwame ? Nommez chaque cause et
    ce que Kwame voulait probablement faire. Ne changez rien pour l'instant.
    ```

#### Pourquoi

Le log d'une configuration cassée nomme le problème, mais pas toujours son origine. Demander ce que
Kwame voulait faire préserve son intention : la correction consiste peut-être à compléter sa
modification plutôt qu'à l'annuler.

#### Vous devriez maintenant voir

Deux problèmes. `EXTENDS` pointe vers un fichier qui n'existe pas dans le dépôt de configuration :
MegaLinter s'arrête avant qu'aucun linter ne tourne. `PYTHON_RUFF_CONFIG_FILE` nomme un fichier de
configuration qui n'a jamais été commité : il échoue en silence, ruff tourne avec ses règles par défaut. L'agent nomme
l'URL introuvable **(1)**, le fichier manquant **(2)**, et peut ajouter ce que l'`EXTENDS` cassé fait
aussi perdre : tout ce qu'apporte la configuration partagée **(3)**.

![Le diagnostic de l'agent sur la pull request de Kwame : l'URL d'EXTENDS renvoie 404, le fichier de configuration ruff n'existe pas, et les réglages partagés que la modification fait perdre](../../_assets/annotated/agent/3-10-why.png)

### 3. Réparez et mergez

Objectif : la pull request de Kwame au vert, ou remplacée par une pull request qui fonctionne.

#### À faire

1. Décidez avec votre agent : restaurez l'URL de la configuration partagée, et soit ajoutez la
   configuration ruff que Kwame voulait partager, soit supprimez cette ligne. Envoyez votre décision
   avec le prompt **(4)**, par exemple `Restaurez l'URL de la configuration partagée, et supprimez la ligne
   PYTHON_RUFF_CONFIG_FILE.` sur la ligne d'avant :

    ```text title="Demandez à votre agent"
    Réparez la branche de Kwame comme nous l'avons décidé, et mettez-la au vert.
    ```

2. Mergez-la. Quand la réparation rétablit exactement le fichier de `main`, la pull request n'a plus
   aucune modification : GitHub la merge quand même, et c'est son exécution au vert que lit la vérification.

#### Vous devriez maintenant voir

La pull request de Kwame mergée, au vert, et `main` étend toujours la configuration partagée. L'agent dit
ce qu'il a rétabli et que les checks passent **(5)**. Quand la réparation annule les deux changements, la
pull request ne change plus rien : votre agent peut proposer de la fermer avec un mot pour Kwame, ce qui
convient aussi :

![Le compte rendu de l'agent après la réparation de la branche de Kwame : EXTENDS revient à la configuration partagée, la ligne ruff a disparu, les deux checks MegaLinter sont au vert](../../_assets/annotated/agent/3-10-fix.png)

## En cas de problème

- **L'agent dit que la pull request ne peut pas être mergée car elle n'a plus aucune modification** :
  mergez-la quand même, GitHub l'accepte et le lab demande une réparation mergée au vert
- **L'agent annule toute la modification** : ça fonctionne, mais demandez d'abord ce que Kwame voulait.
  Une bonne revue garde la partie utile
- **MegaLinter échoue encore après la réparation** : la configuration est lue depuis `main` du dépôt de
  configuration. Vérifiez que l'URL s'ouvre dans votre navigateur

## Vérifiez votre travail

```text title="Demandez à votre agent"
Vérifiez mon travail sur le Lab 3.10 avec la CLI du cours :
npx -y github:oxsecurity/megalinter-training check --lab 3.10
```

## Pour aller plus loin

- [Fichier de configuration](https://megalinter.io/latest/config-file/)
- [Configurer les linters](https://megalinter.io/latest/config-linters/)
