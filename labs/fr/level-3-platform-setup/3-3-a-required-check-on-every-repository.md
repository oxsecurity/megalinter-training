---
id: lab-3-3
title: "Lab 3.3 - Un check obligatoire sur chaque dépôt"
description: "Laissez votre agent rendre le check MegaLinter obligatoire avec un ruleset, puis faites entrer les corrections de la CLI par une pull request au vert."
level: 3
lab: 3
lang: fr
depends_on:
  variables: []
  runner_options: []
  skills: [megalinter-check, megalinter-fix]
  linters: [JAVASCRIPT_ES, JAVASCRIPT_STANDARD, MARKDOWN_MARKDOWNLINT, YAML_YAMLLINT]
  reporters: [GitHubComment]
  ci: [gitHubActions]
  docs: [install-github, reporters]
  hooks: []
source_rev: 880d969b39b3
---

# Lab 3.3 - Un check obligatoire sur chaque dépôt

Au Lab 1.5, vous avez créé un ruleset en cliquant, pour un dépôt. Une plateforme en a beaucoup, et la
règle doit être la même partout : ce lab la fait écrire par votre agent via l'API GitHub, puis fait
entrer les corrections de la CLI derrière elle.

## La situation

Kwame veut que la CLI garde le niveau de Patchwork sans que personne n'ait à surveiller : « Si
MegaLinter est rouge, personne ne merge, pas même moi. » L'équipe plateforme veut la même règle sur
chaque dépôt, écrite une fois et appliquée de la même façon.

## Avant de commencer

- Le Lab 3.2 est terminé : la pull request de l'installation est ouverte et son check MegaLinter est rouge

## Étapes

### 1. Rendez le check MegaLinter obligatoire, en code

Objectif : `main` de `megalinter-training-cli` exige le check MegaLinter, par un ruleset.

#### À faire

1. Envoyez :

    ```text title="Demandez à votre agent"
    Dans megalinter-training-cli, créez avec la CLI GitHub un ruleset de branche actif nommé
    main, qui cible la branche par défaut et exige le status check MegaLinter, comme celui
    de mon fork de Patchwork. Enregistrez le JSON du ruleset dans mon dépôt
    megalinter-training-config sous rulesets/main.json, pour que tout nouveau dépôt reçoive
    la même règle. Montrez-moi les règles qui s'appliquent maintenant à main dans les deux dépôts.
    ```

#### Pourquoi

Un ruleset est du JSON : ce que vous avez cliqué au Lab 1.5 peut être écrit une fois, gardé avec la
configuration partagée, et appliqué à chaque dépôt par un seul appel d'API. Dans une organisation
GitHub, un ruleset d'organisation peut même cibler tous les dépôts d'un coup. Le check est trouvé par
son nom, `MegaLinter`, le nom du job du workflow écrit par l'installeur.

<details markdown="1"><summary>Sous le capot : ce que l'agent a lancé</summary>

```json title="Config"
{
  "name": "main",
  "target": "branch",
  "enforcement": "active",
  "conditions": { "ref_name": { "include": ["~DEFAULT_BRANCH"], "exclude": [] } },
  "rules": [
    {
      "type": "required_status_checks",
      "parameters": {
        "strict_required_status_checks_policy": false,
        "required_status_checks": [{ "context": "MegaLinter" }]
      }
    }
  ]
}
```

```text title="Ce que l'agent a lancé"
gh api --method POST repos/<you>/megalinter-training-cli/rulesets --input rulesets/main.json
gh api repos/<you>/megalinter-training-cli/rules/branches/main
```

</details>

#### Vous devriez maintenant voir

Dans `megalinter-training-cli`, **Settings**, **Rulesets** liste `main` comme Active, et la zone de
merge de la pull request de l'installation montre le check **MegaLinter** comme **Required**.

### 2. Corrigez les problèmes

Objectif : un check MegaLinter au vert sur la pull request.

#### À faire

1. Envoyez :

    ```text title="Demandez à votre agent"
    Dans megalinter-training-cli, utilisez le skill megalinter-check sur la pull request de
    l'installation, puis le skill megalinter-fix pour corriger les problèmes sur sa branche :
    aucun linter désactivé, chaque exception justifiée. Poussez et surveillez le check
    MegaLinter jusqu'à ce qu'il soit au vert.
    ```

#### Pourquoi

Les problèmes de la CLI sont les habituels : une variable inutilisée, un nom non défini, le formatage,
une clé YAML en double, du Markdown. Le workflow de l'installeur donne à MegaLinter le droit de
commenter les pull requests avec le token du job lui-même : son résumé arrive dans la pull request
sans secret à créer.

#### Vous devriez maintenant voir

Un check **MegaLinter** au vert, et un commentaire de MegaLinter sur la pull request.

### 3. Mergez

Objectif : la CLI sur l'installation partagée, derrière le check obligatoire.

#### À faire

1. Mergez la pull request.

#### Vous devriez maintenant voir

La pull request mergée, avec un check **MegaLinter** au vert marqué **Required**.

## En cas de problème

- **Le ruleset est créé mais le bouton de merge reste vert sur un check rouge** : le nom du check exigé
  ne correspond pas au nom du job. Demandez à votre agent de comparer le ruleset avec les noms des checks
  de la pull request
- **L'API répond 403 ou 404** : le token de la CLI GitHub n'a pas le scope `repo`, ou le dépôt n'est pas
  le vôtre. Demandez à votre agent de renouveler la connexion de la CLI GitHub avec le scope `repo`
- **Aucun commentaire de MegaLinter sur la pull request** : le workflow a perdu sa permission
  `pull-requests: write`. Demandez à votre agent de le comparer avec le workflow de l'installeur

## Vérifiez votre travail

```text title="Demandez à votre agent"
Vérifiez mon travail sur le Lab 3.3 avec la CLI du cours :
npx -y github:oxsecurity/megalinter-training check --lab 3.3
```

## Pour aller plus loin

- [À propos des rulesets](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets)
- [Reporters](https://megalinter.io/latest/reporters/), dont le reporter de commentaires GitHub
