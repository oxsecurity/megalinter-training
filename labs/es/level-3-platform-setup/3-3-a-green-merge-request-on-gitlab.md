---
id: lab-3-3
title: "Laboratorio 3.3 - Una merge request en verde en GitLab"
description: "Corrija los hallazgos de la CLI mediante una merge request, con los resultados de MegaLinter en la merge request."
level: 3
lab: 3
lang: es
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

# Laboratorio 3.3 - Una merge request en verde en GitLab

Las skills que siguen una pull request de GitHub siguen igual de bien una merge request de GitLab. Este
laboratorio corrige los hallazgos de la CLI y deja que MegaLinter comente la merge request, como lo hace
en GitHub.

## La situación

Kwame revisa en GitLab y quiere los resultados de MegaLinter en la merge request, no en el log de un job.

## Antes de empezar

- El Laboratorio 3.2 está terminado: la merge request de la configuración está abierta y su pipeline está en rojo

## Pasos

### 1. Deje que MegaLinter comente las merge requests

Objetivo: un token que MegaLinter pueda usar para comentar.

#### Qué hacer

1. En GitLab, abra su proyecto, **Settings**, **Access tokens**, y cree un token llamado `megalinter`
   con el rol **Developer** y el alcance **api**.
2. Cópielo, luego abra **Settings**, **CI/CD**, **Variables**, y añada una variable
   `GITLAB_ACCESS_TOKEN_MEGALINTER` con el token como valor, **Masked** y no **Protected**.

#### Por qué

El reporter de comentarios de GitLab necesita un token con el alcance `api` para publicar en la merge
request. Una variable enmascarada nunca aparece en los logs de los jobs. No protegida, porque las ramas
de las merge requests no están protegidas.

#### Lo que debería ver ahora

`GITLAB_ACCESS_TOKEN_MEGALINTER` en la lista de variables, con su valor oculto.

### 2. Corrija los hallazgos

Objetivo: un pipeline en verde en la merge request.

#### Qué hacer

1. Envíe:

    ```text title="Pídale a su agente"
    En megalinter-training-cli, use la skill megalinter-check en la merge request, y luego
    la skill megalinter-fix para corregir los hallazgos en su rama: ningún linter desactivado,
    cada excepción justificada. Haga push y siga el pipeline hasta que esté en verde.
    ```

#### Por qué

`megalinter-check` lee los pipelines de GitLab igual que GitHub Actions. Los hallazgos de la CLI son los
habituales: una variable sin usar, un nombre no definido, formato, una clave YAML duplicada, Markdown.

#### Lo que debería ver ahora

Un pipeline en verde y un comentario de MegaLinter en la merge request.

### 3. Fusione

Objetivo: la CLI con la configuración compartida, en GitLab.

#### Qué hacer

1. Fusione la merge request en GitLab.

#### Lo que debería ver ahora

La merge request fusionada, con un pipeline exitoso.

## Si algo sale mal

- **No hay comentario en la merge request**: la variable está protegida, o al token le falta el alcance `api`
- **Se le acabaron los minutos de cómputo**: espere al reinicio mensual, o ejecute la verificación en modo
  nativo con su agente y haga push solo cuando esté en verde

## Verifique su trabajo

```text title="Pídale a su agente"
Verifique mi trabajo del Laboratorio 3.3 con la CLI del curso:
npx -y github:oxsecurity/megalinter-training check --lab 3.3 --gitlab https://gitlab.com/<you>/megalinter-training-cli
```

## Para profundizar

- [Reporters](https://megalinter.io/latest/reporters/), incluido el reporter de comentarios de GitLab
