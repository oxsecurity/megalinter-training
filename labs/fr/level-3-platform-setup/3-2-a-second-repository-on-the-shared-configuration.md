---
id: lab-3-2
title: "Lab 3.2 - Un second dépôt sur la configuration partagée"
description: "Placez le client en ligne de commande de Patchwork dans son propre dépôt et laissez votre agent y installer MegaLinter, sur la configuration partagée."
level: 3
lab: 2
lang: fr
depends_on:
  variables: [EXTENDS, MEGALINTER_VERSION]
  runner_options: [--install, --setup-ci, --flavor]
  skills: [megalinter-setup]
  linters: []
  reporters: []
  ci: [gitHubActions]
  docs: [install-github, flavors, config-variables]
  hooks: []
source_rev: 86866ff69bc5
---

# Lab 3.2 - Un second dépôt sur la configuration partagée

Une plateforme, ce sont de nombreux dépôts, tenus par des équipes différentes. Ce lab amène le second,
le client en ligne de commande de Patchwork, sur la configuration partagée du Lab 3.1 : les mêmes
règles, un seul fichier à maintenir, et dans son propre dépôt seulement ce qui est propre à la CLI.

## La situation

L'équipe de Kwame, dans un autre bureau, maintient le client en ligne de commande de Patchwork dans son
propre dépôt et relit ses propres pull requests. « Les mêmes règles que Patchwork, s'il vous plaît,
nous ne voulons pas deux standards. Mais notre code est uniquement en JavaScript : inutile de télécharger
tous les linters à chaque exécution. »

## Avant de commencer

- Le Lab 3.1 est terminé : `megalinter-training-config` contient `mega-linter-base.yml`

## Étapes

### 1. Créez le dépôt

Objectif : `megalinter-training-cli` sur GitHub, avec le code de la CLI.

#### À faire

1. Envoyez :

    ```text title="Demandez à votre agent"
    Dans un nouveau dossier à côté de mon clone de Patchwork, écrivez le projet CLI avec la CLI
    du cours : npx -y github:oxsecurity/megalinter-training scaffold cli megalinter-training-cli
    Puis créez un dépôt GitHub public megalinter-training-cli sous mon compte et poussez-le.
    ```

<details markdown="1"><summary>Sous le capot : ce que l'agent a lancé</summary>

```text title="Ce que l'agent a lancé"
npx -y github:oxsecurity/megalinter-training scaffold cli megalinter-training-cli
gh repo create megalinter-training-cli --public --source megalinter-training-cli --push
```

</details>

#### Vous devriez maintenant voir

`https://github.com/<you>/megalinter-training-cli`, public, avec `bin/`, `lib/` et le README.

### 2. Installez MegaLinter sur la configuration partagée

Objectif : un workflow GitHub Actions qui lance MegaLinter sur la CLI et étend la configuration partagée.

#### À faire

1. Envoyez :

    ```text title="Demandez à votre agent"
    Dans megalinter-training-cli, utilisez le skill megalinter-setup pour installer MegaLinter
    dans GitHub Actions uniquement (pas de mode natif pour ce projet), avec la version beta et
    la plus petite flavor qui couvre les langages du projet. Faites étendre à son
    .mega-linter.yml l'URL brute de notre mega-linter-base.yml partagé, et n'y gardez que ce
    qui est propre à la CLI. Commitez sur une nouvelle branche, poussez, et ouvrez une pull
    request. Donnez-moi le résultat du check MegaLinter, sans rien corriger.
    ```

#### Pourquoi

L'installeur écrit le workflow et un premier `.mega-linter.yml` ; l'agent remplace ensuite les
réglages partagés par `EXTENDS`. MegaLinter lit le fichier partagé en HTTPS au début de chaque
exécution, donc un changement dans `megalinter-training-config` atteint chaque dépôt à sa prochaine
exécution, sans pull request dans chacun d'eux. Une flavor est une image MegaLinter plus petite qui
contient les linters de quelques langages : la flavor `javascript` démarre plus vite que l'image
complète et lance quand même les linters YAML et Markdown.

<details markdown="1"><summary>Sous le capot : ce que l'agent a lancé et écrit</summary>

```text title="Ce que l'agent a lancé"
npx mega-linter-runner@beta --install --no-prompt --flavor javascript --setup-ci gitHubActions \
  --setup-default-branch main --release beta
gh pr create --fill
```

```yaml title="Config"
EXTENDS: https://raw.githubusercontent.com/<you>/megalinter-training-config/main/mega-linter-base.yml
```

</details>

#### Vous devriez maintenant voir

Une pull request dont le check **MegaLinter** a échoué : la CLI a des problèmes, que le Lab 3.3 corrige.

### 3. Voyez d'où vient chaque réglage

Objectif : vous savez quels réglages la CLI reçoit du fichier partagé, et lesquels sont les siens.

#### À faire

1. Envoyez :

    ```text title="Demandez à votre agent"
    Pour megalinter-training-cli, listez les réglages MegaLinter qui s'y appliquent : ceux
    qui viennent de mega-linter-base.yml, ceux qui sont définis dans son propre
    .mega-linter.yml, et les valeurs locales qui remplacent une valeur partagée. Ne changez rien.
    ```

#### Pourquoi

`EXTENDS` est lu en premier, puis le fichier local : une valeur locale remplace la valeur partagée, et
une liste est remplacée, pas fusionnée, sauf si elle est nommée dans `CONFIG_PROPERTIES_TO_APPEND`.
Savoir quel fichier porte un réglage vous dit où le changer : dans le fichier partagé pour tous les
dépôts, localement pour un seul.

#### Vous devriez maintenant voir

Un court tableau : les reporters et les exclusions viennent du fichier partagé, la flavor et les choix
propres à la CLI de son `.mega-linter.yml`.

## En cas de problème

- **Le check MegaLinter ne démarre pas** : le workflow n'est sur la branche de la pull request que s'il y
  a été commité. Demandez à votre agent de vérifier que `.github/workflows/mega-linter.yml` est dans la
  pull request
- **L'agent choisit une flavor à laquelle il manque un linter dont vous avez besoin** : demandez-lui de
  comparer la flavor avec les langages du projet
- **MegaLinter ne peut pas lire le fichier partagé** : l'URL d'`EXTENDS` doit être l'URL brute d'un
  dépôt public, commençant par `https://raw.githubusercontent.com/`

## Vérifiez votre travail

```text title="Demandez à votre agent"
Vérifiez mon travail sur le Lab 3.2 avec la CLI du cours :
npx -y github:oxsecurity/megalinter-training check --lab 3.2
```

## Pour aller plus loin

- [Installer dans GitHub Actions](https://megalinter.io/latest/install-github/)
- [Flavors](https://megalinter.io/latest/flavors/)
- [EXTENDS et CONFIG_PROPERTIES_TO_APPEND](https://megalinter.io/latest/config-variables/)
