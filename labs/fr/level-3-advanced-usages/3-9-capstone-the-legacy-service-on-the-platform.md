---
id: lab-3-9
title: "Lab 3.9 - Défi final : le service historique sur toute la configuration plateforme"
description: "Placez reviewer-stats sur la configuration partagée, la flavor personnalisée et les hooks, sans aucune erreur restante."
level: 3
lab: 9
lang: fr
depends_on:
  variables: [EXTENDS, DISABLE_ERRORS_LINTERS, NATIVE_LINTERS]
  runner_options: [--native-setup, --install-hooks, --approve-repo, --revoke-repo]
  skills: [megalinter-setup, megalinter-check, megalinter-fix]
  linters: [PYTHON_RUFF, PYTHON_BANDIT, BASH_SHELLCHECK, DOCKERFILE_HADOLINT, SQL_SQLFLUFF, MARKDOWN_MARKDOWNLINT, SPELL_CSPELL]
  reporters: []
  ci: [gitHubActions]
  docs: [custom-flavors, install-native]
  hooks: []
screenshots:
  - annotated/agent/3-9-plan
  - annotated/agent/3-9-done
source_rev: "3c2d7d3e5447"
---

# Lab 3.9 - Défi final : le service historique sur toute la configuration plateforme

Le dernier lab rassemble tout sur le service qui en avait le plus besoin. C'est vous qui décidez des
prompts : seul le résultat compte.

!!! info "Quand vous en avez besoin"

    Quand un dépôt doit tout utiliser à la fois. Peu le font : ce lab vérifie que vous savez combiner les
    pièces.

## La situation

Pendant le déploiement progressif, l'équipe de Ravi s'est habituée à MegaLinter sur `reviewer-stats`.
Maintenant, il veut que le service soit comme Patchwork : les règles partagées, l'image rapide, les
hooks, et plus aucune dette.

## Avant de commencer

- Les Labs 3.1 à 3.8 sont terminés

## Étapes

### 1. Terminez le déploiement progressif

Objectif : `reviewer-stats` sur toute la configuration plateforme.

#### À faire

1. Travaillez avec votre agent sur `megalinter-training-legacy`, une pull request à la fois. Ce qui doit
   être vrai à la fin :
    - son `.mega-linter.yml` étend la configuration partagée
    - son workflow exécute votre flavor personnalisée (ajoutez à la flavor les linters dont il a besoin s'il en manque)
    - son `README.md` dit à l'équipe comment installer les hooks Git de MegaLinter, et ils tournent dans votre
      clone, que vous approuvez dans un terminal comme au Lab 2.8
    - `DISABLE_ERRORS_LINTERS` est vide : chaque erreur historique est corrigée, ou justifiée par une raison.
      Seul `SPELL_LYCHEE`, que la configuration partagée laisse non bloquant, peut rester
    - la dernière exécution de MegaLinter sur sa branche `main` est au vert : depuis le Lab 3.8, les pushs sur
      `main` lintent tout le dépôt
2. Donnez ces cinq points à votre agent et demandez-lui d'abord un plan. Il propose une pull request
   par type de correction, avec les erreurs que chacune supprime **(1)**, la façon dont il vérifie chaque
   merge **(2)**, et les décisions qu'il attend de vous avant de commencer, comme une erreur à justifier ou
   l'utilisateur d'un conteneur. Répondez-y, puis laissez-le enchaîner les pull requests : vous pouvez le laisser merger chacune une
   fois au vert

![Le plan de l'agent pour le service legacy : une pull request par type de correction avec les erreurs qu'elle supprime, et la façon dont chaque merge est vérifié](../../_assets/annotated/agent/3-9-plan.png)

#### Pourquoi

C'est le métier d'ingénieur plateforme : un seul jeu de règles, une seule image, un retour local rapide
et la CI comme garde-fou, sur le vieux code comme sur le nouveau. Les labs précédents vous ont donné
toutes les pièces ; celui-ci vous demande de les assembler sans prompts pas à pas.

#### Vous devriez maintenant voir

Les cinq points vrais, et au vert. L'agent vérifie chacun sur `main` **(3)**, liste les exceptions qu'il
a ajoutées avec leurs raisons **(4)**, et ce que le lint n'a pas pu prouver, à vérifier par vous **(5)** :

![Le compte rendu final de l'agent : les cinq points vrais sur main, les exceptions ajoutées avec leurs raisons, et ce qu'il n'a pas pu vérifier](../../_assets/annotated/agent/3-9-done.png)

## Vous avez terminé le cours

Vous avez fait de MegaLinter une étape de la façon dont votre équipe livre avec des agents de code, vous
l'avez ajusté, puis vous êtes allé plus loin : configuration partagée, checks obligatoires partout, votre
propre règle, votre propre image, observabilité et déploiement progressif sur du code historique. Dans vos
propres dépôts, commencez par le Niveau 1, ajustez avec le Niveau 2, et ne prenez du Niveau 3 que ce dont
vous avez besoin.

Votre machine fait encore confiance aux dépôts d'entraînement : ouvrez un terminal dans votre clone de
Patchwork, puis dans votre clone de `megalinter-training-legacy`, et lancez dans chacun la commande
d'approbation du Lab 2.8 avec `--revoke-repo`.

## En cas de problème

- **Il manque à la flavor un linter dont reviewer-stats a besoin** : ajoutez-le à
  `megalinter-custom-flavor.yml`, attendez le build, puis relancez le workflow du service historique
- **Un check de code scanning de GitHub est rouge** : l'agent a ajouté l'envoi vers l'onglet Security, qui
  signale toute la dette d'un coup. Il ne fait pas partie des cinq points : demandez-lui de ne pas mettre
  cet envoi
- **Une correction dans le code historique change son comportement** : `reviewer-stats` n'a pas de
  tests. Demandez à votre agent d'ajouter un test avant une correction risquée

## Vérifiez votre travail

```text title="Demandez à votre agent"
Vérifiez mon travail sur le Niveau 3 avec la CLI du cours :
npx -y github:oxsecurity/megalinter-training check --level 3
```

Puis réclamez votre badge **MegaLinter Platform Engineer** :

```text title="Demandez à votre agent"
Donnez-moi le lien pour réclamer mon badge du Niveau 3 :
npx -y github:oxsecurity/megalinter-training claim --level 3
```

## Pour aller plus loin

- [Documentation de MegaLinter](https://megalinter.io/latest/)
- Mettez une étoile à [oxsecurity/megalinter](https://github.com/oxsecurity/megalinter) si le cours vous a aidé
