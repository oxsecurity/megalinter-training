---
id: lab-3-7
title: "Lab 3.7 - Observabilité avec Grafana Cloud"
description: "Envoyez chaque exécution de MegaLinter vers Grafana Cloud et ouvrez les tableaux de bord."
level: 3
lab: 7
lang: fr
depends_on:
  variables: [API_REPORTER, API_REPORTER_PROVIDER, API_REPORTER_URL, API_REPORTER_METRICS_URL, API_REPORTER_BASIC_AUTH_USERNAME, API_REPORTER_BASIC_AUTH_PASSWORD, API_REPORTER_METRICS_BASIC_AUTH_USERNAME, API_REPORTER_METRICS_BASIC_AUTH_PASSWORD]
  runner_options: [--upload-dashboards]
  skills: [megalinter-setup]
  linters: []
  reporters: [Api]
  ci: [gitHubActions]
  docs: [observability]
  hooks: []
source_rev: "4f2e97895b97"
---

# Lab 3.7 - Observabilité avec Grafana Cloud

Le rapport d'un dépôt répond à « cette pull request est-elle propre ? ». Un responsable de plateforme a
besoin de savoir « où en sont tous nos dépôts, et est-ce que ça s'améliore ? ». MegaLinter envoie chaque
exécution vers une plateforme d'observabilité et fournit des tableaux de bord prêts à l'emploi.

!!! info "Quand vous en avez besoin"

    Quand quelqu'un suit dans le temps la qualité de plusieurs dépôts. Pour un seul dépôt, le commentaire
    de la pull request et l'onglet Security suffisent.

## La situation

Chaque mois, Maya présente la qualité du code à la direction. Elle veut un seul tableau de bord pour
tous les dépôts Patchwork : score de santé, erreurs dans le temps, linters qui échouent le plus.

## Avant de commencer

- Le Lab 3.6 est terminé
- Un compte [Grafana Cloud](https://grafana.com/auth/sign-up/create-user) gratuit, avec une stack

## Étapes

### 1. Récupérez les endpoints de Grafana Cloud

Objectif : les URL et les identifiants vers lesquels MegaLinter envoie ses données.

#### À faire

1. Dans votre portail Grafana Cloud, ouvrez votre stack, puis **Loki**, **Details** : notez l'utilisateur et l'URL.
   L'URL doit se terminer par `/loki/api/v1/push` : ajoutez-le s'il manque.
2. Faites de même pour **Prometheus** : notez l'utilisateur et l'URL, puis modifiez l'URL, car MegaLinter
   envoie ses métriques au format Influx. `prometheus-` devient `influx-`, et tout ce qui suit `.grafana.net`
   devient `/api/v1/push/influx/write`. Par exemple :
   `https://influx-prod-24-prod-eu-west-2.grafana.net/api/v1/push/influx/write`.
3. Dans le portail, **Security**, **Access Policies**, créez un **access policy token** avec les scopes
   `logs:write` et `metrics:write`, et copiez-le.
4. Créez un **service account token** dans votre instance Grafana (**Administration**, **Users and
   access**, **Service accounts**) avec le rôle **Editor** : c'est le `GRAFANA_TOKEN` de l'étape 3, utilisé une seule fois pour
   téléverser les tableaux de bord.

#### Pourquoi

MegaLinter envoie une ligne de log par linter à Loki, et des métriques à Prometheus. Les tableaux de bord
ont besoin des deux.

#### Vous devriez maintenant voir

Deux URL, deux utilisateurs, un access policy token, un service account token, et l'URL de votre Grafana
(`https://<stack>.grafana.net`), le `GRAFANA_URL` de l'étape 3.

### 2. Ajoutez les secrets

Objectif : les six secrets du reporter API dans votre fork.

#### À faire

1. Dans votre fork, ouvrez **Settings**, **Secrets and variables**, **Actions**, et ajoutez les secrets
   de dépôt `API_REPORTER_URL`, `API_REPORTER_BASIC_AUTH_USERNAME`, `API_REPORTER_BASIC_AUTH_PASSWORD`
   (Loki), `API_REPORTER_METRICS_URL`, `API_REPORTER_METRICS_BASIC_AUTH_USERNAME`,
   `API_REPORTER_METRICS_BASIC_AUTH_PASSWORD` (Prometheus). Les deux mots de passe sont l'access policy token.

#### Pourquoi

Les secrets restent dans GitHub : le workflow les passe à MegaLinter sous forme de variables
d'environnement, et rien de secret n'est commité.

#### Vous devriez maintenant voir

Les six secrets `API_REPORTER_` dans les secrets du dépôt.

### 3. Activez le reporter et téléversez les tableaux de bord

Objectif : chaque exécution sur Patchwork arrive dans Grafana, et les tableaux de bord MegaLinter sont
dans votre Grafana.

#### À faire

1. Envoyez :

    ```text title="Demandez à votre agent"
    Envoyez les résultats MegaLinter de Patchwork vers Grafana Cloud, tableaux de bord
    compris. Les six secrets API_REPORTER sont dans le dépôt.
    ```

2. Le skill `megalinter-setup` peut vous demander :
    - **Quelle plateforme d'observabilité** : **Grafana**
    - **`GRAFANA_URL` et `GRAFANA_TOKEN`** : collez-les. Le skill s'en sert pour téléverser les tableaux de
      bord, jamais dans un fichier
    - **Créer une pull request ou lancer MegaLinter en local** : **Créer une pull request**
3. Mergez la pull request quand elle est au vert, puis ouvrez Grafana, **Dashboards**, et le dossier
   **MegaLinter**.

#### Pourquoi

Le skill téléverse les tableaux de bord avec le runner, règle `API_REPORTER` et son provider dans
`.mega-linter.yml`, et passe les secrets à l'étape MegaLinter : le modèle du workflow contient déjà les
lignes, en commentaire.

#### Vous devriez maintenant voir

Le workflow passe les six secrets, le log de MegaLinter indique `Successfully posted data to` pour les logs et
pour les métriques, et le tableau de bord de synthèse montre le dépôt de votre fork, son score de santé et
l'exécution que vous venez de merger.

## En cas de problème

- **Erreur 401 de Loki ou de Prometheus** : il manque un scope à l'access policy token, ou le numéro
  d'utilisateur est faux
- **L'exécution est au vert mais les tableaux de bord sont vides** : un envoi refusé ne fait jamais échouer
  l'exécution. Cherchez `[Grafana Logs]` et `[Grafana Metrics]` dans le log de MegaLinter :
  `Error posting data to` est suivi du code HTTP. Vérifiez ensuite les deux URL de l'étape 1. Les tableaux de
  bord n'affichent que les données à partir de l'activation du reporter : mergez une pull request de plus
- **Une exécution sur votre machine indique `You need to define API_REPORTER_URL`** : c'est normal, seule la CI
  a les secrets

## Vérifiez votre travail

```text title="Demandez à votre agent"
Vérifiez mon travail sur le Lab 3.7 avec la CLI du cours :
npx -y github:oxsecurity/megalinter-training check --lab 3.7
```

## Pour aller plus loin

- [Observabilité](https://megalinter.io/latest/observability/) : Grafana, Datadog, Elastic, New Relic
