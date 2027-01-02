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
screenshots:
  - annotated/web/cli-required
  - annotated/web/cli-required-green
source_rev: "3a9b36e07716"
---

# Lab 3.3 - Un check obligatoire sur chaque dépôt

Au Lab 1.6, vous avez créé un ruleset à la main, pour un dépôt. Une plateforme en a beaucoup, et la
règle doit être la même partout : ce lab la fait écrire par votre agent via l'API GitHub, puis fait
entrer les corrections de la CLI derrière elle.

!!! info "Quand vous en avez besoin"

    Quand le même check obligatoire doit exister sur de nombreux dépôts. Pour un ou deux, les clics du
    Lab 1.6 suffisent.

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
    Exigez le check MegaLinter sur main de megalinter-training-cli avec un ruleset créé
    via l'API GitHub. Enregistrez le JSON de la requête sous rulesets/main.json dans
    megalinter-training-config, par une pull request que vous mergez.
    ```

2. Le fichier ne garde que les champs de la requête. La réponse de l'API contient aussi l'`id`, les dates et
   les liens du ruleset, qui n'ont aucun sens dans un autre dépôt : si votre agent les a enregistrés, ou n'a
   pas mergé le fichier, envoyez :

    ```text title="Demandez à votre agent"
    Ne gardez que les champs de la requête dans rulesets/main.json, et mergez-le par une
    pull request.
    ```

#### Pourquoi

Un ruleset est du JSON : ce que vous avez cliqué au Lab 1.6 peut être écrit une fois, gardé avec la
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

Dans `megalinter-training-cli`, **Settings**, **Rulesets** liste le ruleset (`main`, ou le nom que votre agent lui a donné) comme Active, et la zone de
merge de la pull request de l'installation montre chaque check **MegaLinter** comme **Required** **(1)** :
deux, ou trois quand le workflow envoie aussi ses résultats à l'onglet Security. Le bouton de merge reste gris **(2)** tant qu'ils échouent :

![La zone de merge de la pull request d'installation de la CLI : trois checks MegaLinter en échec, chacun marqué Required, et un bouton de merge gris](../../_assets/annotated/web/cli-required.png)

### 2. Corrigez les problèmes

Objectif : un check MegaLinter au vert sur la pull request.

#### À faire

1. Envoyez :

    ```text title="Demandez à votre agent"
    Mettez au vert la pull request d'installation de megalinter-training-cli : corrigez chaque
    problème, sans seuil et sans règle désactivée.
    ```

2. Le skill `megalinter-check` lit le check en échec, puis `megalinter-fix` corrige les problèmes. S'ils
   vous le demandent, répondez :
    - **Désactiver un linter ou une règle** : **non**, corrigez. Une exception n'est acceptable qu'avec
      sa raison en commentaire
    - **Pousser les corrections** : **oui**

#### Pourquoi

Les problèmes de la CLI sont les habituels : une variable inutilisée, un nom non défini, le formatage,
une clé YAML en double, du Markdown. Le workflow de l'installeur donne à MegaLinter le droit de
commenter les pull requests avec le token du job lui-même : son résumé arrive dans la pull request
sans secret à créer.

#### Vous devriez maintenant voir

Un check **MegaLinter** au vert, et un commentaire de MegaLinter sur la pull request. La zone de merge
le dit **(3)**, les checks sont toujours **Required** **(4)**, et le bouton de merge est vert **(5)** :

![La zone de merge de la pull request d'installation de la CLI : tous les checks sont passés, chaque check MegaLinter marqué Required, et un bouton de merge vert](../../_assets/annotated/web/cli-required-green.png)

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
- **La pull request reste bloquée après un commit de MegaLinter** : les checks de son commit de correction
  attendent une approbation (`action_required`), comme dans le Lab 2.7. Demandez à votre agent de récupérer le
  commit et de pousser un commit vide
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
