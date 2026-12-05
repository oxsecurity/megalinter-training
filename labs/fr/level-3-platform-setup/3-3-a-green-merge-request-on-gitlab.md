---
id: lab-3-3
title: "Lab 3.3 - Une merge request au vert sur GitLab"
description: "Corrigez les problèmes de la CLI par une merge request, avec les résultats de MegaLinter dans la merge request."
level: 3
lab: 3
lang: fr
depends_on:
  variables: [GITLAB_ACCESS_TOKEN_MEGALINTER, GITLAB_COMMENT_REPORTER]
  runner_options: []
  skills: [megalinter-check, megalinter-fix]
  linters: [JAVASCRIPT_ES, JAVASCRIPT_STANDARD, MARKDOWN_MARKDOWNLINT, YAML_YAMLLINT]
  reporters: [GitlabComment]
  ci: [gitLabCI]
  docs: [install-gitlab, reporters]
  hooks: []
source_rev: 72727464b1b4
---

# Lab 3.3 - Une merge request au vert sur GitLab

Les skills qui surveillent une pull request GitHub surveillent tout aussi bien une merge request
GitLab. Ce lab corrige les problèmes de la CLI et laisse MegaLinter commenter la merge request, comme
il le fait sur GitHub.

## La situation

Kwame fait ses revues dans GitLab et veut les résultats de MegaLinter dans la merge request, pas dans
un log de job.

## Avant de commencer

- Le Lab 3.2 est terminé : la merge request de l'installation est ouverte et son pipeline est rouge

## Étapes

### 1. Laissez MegaLinter commenter les merge requests

Objectif : un token que MegaLinter peut utiliser pour commenter.

#### À faire

1. Dans GitLab, ouvrez votre projet, **Settings**, **Access tokens**, et créez un token nommé `megalinter`
   avec le rôle **Developer** et le scope **api**.
2. Copiez-le, puis ouvrez **Settings**, **CI/CD**, **Variables**, et ajoutez une variable
   `GITLAB_ACCESS_TOKEN_MEGALINTER` avec le token comme valeur, **Masked** et non **Protected**.

#### Pourquoi

Le reporter de commentaires GitLab a besoin d'un token avec le scope `api` pour publier sur la merge
request. Une variable masquée n'apparaît jamais dans les logs des jobs. Non protégée, car les branches
des merge requests ne sont pas protégées.

#### Vous devriez maintenant voir

`GITLAB_ACCESS_TOKEN_MEGALINTER` dans la liste des variables, avec sa valeur cachée.

### 2. Corrigez les problèmes

Objectif : un pipeline au vert sur la merge request.

#### À faire

1. Envoyez :

    ```text title="Demandez à votre agent"
    Dans megalinter-training-cli, utilisez le skill megalinter-check sur la merge request, puis
    le skill megalinter-fix pour corriger les problèmes sur sa branche : aucun linter désactivé,
    chaque exception justifiée. Poussez et surveillez le pipeline jusqu'à ce qu'il soit au vert.
    ```

#### Pourquoi

`megalinter-check` lit les pipelines GitLab aussi bien que GitHub Actions. Les problèmes de la CLI sont
les habituels : une variable inutilisée, un nom non défini, le formatage, une clé YAML en double, du
Markdown.

#### Vous devriez maintenant voir

Un pipeline au vert, et un commentaire de MegaLinter sur la merge request.

### 3. Mergez

Objectif : la CLI sur l'installation partagée, sur GitLab.

#### À faire

1. Mergez la merge request dans GitLab.

#### Vous devriez maintenant voir

La merge request mergée, avec un pipeline réussi.

## En cas de problème

- **Aucun commentaire sur la merge request** : la variable est protégée, ou le token n'a pas le scope
  `api`
- **Vous n'avez plus de minutes de calcul** : attendez la remise à zéro mensuelle, ou lancez la
  vérification nativement avec votre agent et ne poussez qu'une fois au vert

## Vérifiez votre travail

```text title="Demandez à votre agent"
Vérifiez mon travail sur le Lab 3.3 avec la CLI du cours :
npx -y github:oxsecurity/megalinter-training check --lab 3.3 --gitlab https://gitlab.com/<you>/megalinter-training-cli
```

## Pour aller plus loin

- [Reporters](https://megalinter.io/latest/reporters/), dont le reporter de commentaires GitLab
