---
id: lab-3-8
title: "Lab 3.8 - Suggestions de correction par IA dans les commentaires de pull request"
description: "Activez le LLM advisor avec une clé Google AI Studio gratuite et lisez ses suggestions dans une pull request."
level: 3
lab: 8
lang: fr
depends_on:
  variables: [LLM_ADVISOR_ENABLED, LLM_PROVIDER, LLM_MODEL_NAME, LLM_ADVISOR_LEVEL, GOOGLE_API_KEY]
  runner_options: []
  skills: [megalinter-setup]
  linters: []
  reporters: [GitHubComment]
  ci: [gitHubActions]
  docs: [llm-advisor, llm-providers]
  hooks: []
source_rev: e9eb01a3efeb
---

# Lab 3.8 - Suggestions de correction par IA dans les commentaires de pull request

Tous les coéquipiers ne travaillent pas avec un agent de code. Le LLM advisor ajoute une suggestion de
correction pour chaque erreur, directement dans le commentaire MegaLinter de la pull request : quiconque
le lit sait quoi changer.

## La situation

Des contributeurs d'autres équipes ouvrent des pull requests sur Patchwork depuis l'éditeur web de
GitHub. Ils voient un check rouge et une liste d'erreurs, et ne savent pas par où commencer. Maya veut
des suggestions à côté des erreurs.

## Avant de commencer

- Le Lab 3.7 est terminé
- Un compte Google, pour créer une clé gratuite sur [Google AI Studio](https://aistudio.google.com/apikey)

## Étapes

### 1. Créez la clé et stockez-la

Objectif : une clé de modèle dans les secrets de votre fork.

#### À faire

1. Créez une clé d'API dans Google AI Studio et copiez-la.
2. Dans votre fork, ajoutez le secret de dépôt `GOOGLE_API_KEY` avec la clé.

#### Pourquoi

L'offre gratuite de Google AI Studio suffit pour quelques pull requests par jour. La clé reste dans les
secrets GitHub. L'advisor ignore les pull requests ouvertes par des bots, pour économiser des appels.

#### Vous devriez maintenant voir

`GOOGLE_API_KEY` dans les secrets du dépôt.

### 2. Activez l'advisor

Objectif : des suggestions par IA dans le commentaire MegaLinter de la pull request.

#### À faire

1. Envoyez :

    ```text title="Demandez à votre agent"
    En suivant https://megalinter.io/latest/llm-advisor/, activez le LLM advisor sur
    Patchwork avec un modèle Gemini rapide et notre secret GOOGLE_API_KEY. Ne mergez rien
    pour l'instant.
    ```

#### Pourquoi

`LLM_ADVISOR_ENABLED`, `LLM_PROVIDER` et `LLM_MODEL_NAME` suffisent. `LLM_ADVISOR_LEVEL` décide si les
avertissements reçoivent aussi des suggestions ; la valeur par défaut, erreurs uniquement, limite le
nombre d'appels.

#### Vous devriez maintenant voir

Les trois paramètres dans `.mega-linter.yml` ou dans le workflow, et le secret passé à l'étape.

### 3. Observez une suggestion

Objectif : un commentaire de pull request avec des suggestions par IA.

#### À faire

1. Envoyez :

    ```text title="Demandez à votre agent"
    Sur cette branche, ajoutez une variable inutilisée volontaire dans l'API et ouvrez une
    pull request. Dites-moi quand le commentaire de MegaLinter est publié.
    ```

2. Lisez le commentaire : sous les erreurs, une section **AI-Powered Fix Suggestions**.
3. Demandez à votre agent de retirer l'erreur volontaire, attendez le vert, et mergez.

#### Vous devriez maintenant voir

Le commentaire avec des suggestions sur la pull request, puis la pull request mergée au vert.

## En cas de problème

- **Pas de section IA dans le commentaire** : cherchez l'advisor dans le log du job ; un nom de modèle
  erroné ou une erreur de quota y est affiché
- **Erreurs 429** : le quota gratuit est par minute. Relancez le job plus tard

## Vérifiez votre travail

```text title="Demandez à votre agent"
Vérifiez mon travail sur le Lab 3.8 avec la CLI du cours :
npx -y github:oxsecurity/megalinter-training check --lab 3.8
```

## Pour aller plus loin

- [LLM advisor](https://megalinter.io/latest/llm-advisor/) et [providers LLM](https://megalinter.io/latest/llm-providers/)
