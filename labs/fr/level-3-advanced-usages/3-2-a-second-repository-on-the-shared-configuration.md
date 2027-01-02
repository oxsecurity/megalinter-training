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
screenshots:
  - annotated/agent/3-2-setup
  - annotated/agent/3-2-where
source_rev: "e26df3c4984a"
---

# Lab 3.2 - Un second dépôt sur la configuration partagée

Une plateforme, ce sont de nombreux dépôts, tenus par des équipes différentes. Ce lab amène le second,
le client en ligne de commande de Patchwork, sur la configuration partagée du Lab 3.1 : les mêmes
règles, un seul fichier à maintenir, et dans son propre dépôt seulement ce qui est propre à la CLI.

!!! info "Quand vous en avez besoin"

    Quand un second dépôt rejoint ceux que MegaLinter vérifie déjà, et que personne ne veut deux standards.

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
    À côté de mon clone de Patchwork, générez le projet CLI avec la CLI du cours
    (npx -y github:oxsecurity/megalinter-training scaffold cli megalinter-training-cli)
    et publiez-le comme dépôt GitHub public.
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

1. Envoyez **(1)** :

    ```text title="Demandez à votre agent"
    Installez MegaLinter sur megalinter-training-cli avec la version beta, en étendant notre
    mega-linter-base.yml partagé. Ne corrigez pas encore les problèmes.
    ```

2. Le skill `megalinter-setup` analyse le projet, puis vous demande :
    - **Où MegaLinter tourne** : **CI uniquement**. L'équipe de Kwame ne veut pas de linters natifs sur
      ce projet
    - **Badge MegaLinter dans le README** : **Pas de badge**, comme au Lab 1.3
    - **Créer une pull request ou lancer MegaLinter en local** : **Créer une pull request**

    L'agent peut déduire de votre prompt où MegaLinter tourne, et poser la question de la pull request
    dans une phrase à la fin de sa réponse : répondez de la même façon, `Oui, ouvrez la pull request.`

#### Pourquoi

Le skill choisit la flavor d'après les langages du projet, lance l'installeur, puis remplace les
réglages partagés du premier `.mega-linter.yml` par `EXTENDS`. Vous n'avez donné que ce qu'il ne peut
pas deviner : la version, et le fichier à étendre. MegaLinter lit le fichier partagé en HTTPS au début
de chaque exécution, donc un changement dans `megalinter-training-config` atteint chaque dépôt à sa
prochaine exécution, sans pull request dans chacun d'eux. Une flavor est une image MegaLinter plus
petite qui contient les linters de quelques langages : la flavor `javascript` démarre plus vite que
l'image complète et lance quand même les linters YAML et Markdown.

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

L'agent dit ce qu'il a écrit dans `.mega-linter.yml` **(2)**, en plus du fichier partagé, et dans le
workflow **(3)**, puis propose d'ouvrir la pull request **(4)** :

![Claude Code répond au prompt d'installation : ce qu'il a écrit dans .mega-linter.yml et dans le workflow, puis propose d'ouvrir la pull request](../../_assets/annotated/agent/3-2-setup.png)

Une pull request dont le check **MegaLinter** a échoué : la CLI a des problèmes, que le Lab 3.3 corrige.

### 3. Voyez d'où vient chaque réglage

Objectif : vous savez quels réglages la CLI reçoit du fichier partagé, et lesquels sont les siens.

#### À faire

1. Envoyez :

    ```text title="Demandez à votre agent"
    Quels réglages MegaLinter de megalinter-training-cli viennent de mega-linter-base.yml,
    et lesquels sont les siens ? Ne changez rien.
    ```

#### Pourquoi

`EXTENDS` est lu en premier, puis le fichier local : une valeur locale remplace la valeur partagée, et
une liste est remplacée, pas fusionnée, sauf si elle est nommée dans `CONFIG_PROPERTIES_TO_APPEND`.
Savoir quel fichier porte un réglage vous dit où le changer : dans le fichier partagé pour tous les
dépôts, localement pour un seul.

#### Vous devriez maintenant voir

Une réponse courte : les reporters et les autres réglages communs viennent du fichier partagé, la flavor et les choix
propres à la CLI de son `.mega-linter.yml`. Avec le fichier de la CLI ouvert à côté, `EXTENDS` **(5)**,
l'agent liste ce qui est hérité **(6)**, ce que les deux fichiers définissent **(7)**, et ce qui est propre
à la CLI **(8)** :

![VS Code montre le .mega-linter.yml de la CLI qui commence par EXTENDS, à côté des listes de l'agent : réglages hérités, répétés et propres](../../_assets/annotated/agent/3-2-where.png)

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
