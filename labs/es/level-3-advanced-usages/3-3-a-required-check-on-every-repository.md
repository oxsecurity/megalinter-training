---
id: lab-3-3
title: "Laboratorio 3.3 - Una comprobación obligatoria en cada repositorio"
description: "Deje que su agente haga obligatoria la comprobación MegaLinter con un ruleset, y luego integre las correcciones de la CLI con una pull request en verde."
level: 3
lab: 3
lang: es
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

# Laboratorio 3.3 - Una comprobación obligatoria en cada repositorio

En el Laboratorio 1.6 creó un ruleset a mano, para un repositorio. Una plataforma tiene muchos, y la
regla debe ser la misma en todos: este laboratorio hace que su agente la escriba con la API de GitHub, y
luego integra las correcciones de la CLI detrás de ella.

!!! info "Cuándo lo necesita"

    Cuando la misma comprobación obligatoria debe existir en muchos repositorios. Para uno o dos, bastan los
    clics del Laboratorio 1.6.

## La situación

Kwame quiere que la CLI mantenga el nivel de Patchwork sin que nadie tenga que vigilarlo: "Si MegaLinter
está en rojo, nadie fusiona, ni siquiera yo." El equipo de plataforma quiere la misma regla en cada
repositorio, escrita una vez y aplicada de la misma forma.

## Antes de empezar

- El Laboratorio 3.2 está terminado: la pull request de la configuración está abierta y su comprobación
  MegaLinter está en rojo

## Pasos

### 1. Haga obligatoria la comprobación MegaLinter, como código

Objetivo: `main` de `megalinter-training-cli` exige la comprobación MegaLinter, mediante un ruleset.

#### Qué hacer

1. Envíe:

    ```text title="Pídale a su agente"
    Exija la comprobación MegaLinter en main de megalinter-training-cli con un ruleset
    creado mediante la API de GitHub. Guarde el JSON de la petición como
    rulesets/main.json en megalinter-training-config, mediante una pull request que usted
    mismo fusiona.
    ```

2. El archivo solo guarda los campos de la petición. La respuesta de la API también contiene el `id`, las
   fechas y los enlaces del ruleset, que no significan nada en otro repositorio: si su agente los guardó, o no
   fusionó el archivo, envíe:

    ```text title="Pídale a su agente"
    Deje solo los campos de la petición en rulesets/main.json, y fusiónelo mediante una
    pull request.
    ```

#### Por qué

Un ruleset es JSON: lo que hizo con clics en el Laboratorio 1.6 puede escribirse una vez, guardarse con
la configuración compartida y aplicarse a cada repositorio con una sola llamada a la API. En una
organización de GitHub, un ruleset de organización puede incluso abarcar todos los repositorios a la vez.
La comprobación se encuentra por su nombre, `MegaLinter`, el nombre del job del workflow que escribió el
instalador.

<details markdown="1"><summary>Bajo el capó: lo que ejecutó el agente</summary>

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

```text title="Lo que ejecutó el agente"
gh api --method POST repos/<you>/megalinter-training-cli/rulesets --input rulesets/main.json
gh api repos/<you>/megalinter-training-cli/rules/branches/main
```

</details>

#### Lo que debería ver ahora

En `megalinter-training-cli`, **Settings**, **Rulesets** muestra el ruleset (`main`, o el nombre que le dio su agente) como Active, y el cuadro de
fusión de la pull request de la configuración muestra cada comprobación **MegaLinter** como **Required**
**(1)**: dos, o tres cuando el workflow también envía sus hallazgos a la pestaña Security. El botón de fusión
sigue gris **(2)** mientras fallan:

![El cuadro de fusión de la pull request de configuración de la CLI: tres comprobaciones MegaLinter fallidas, cada una marcada Required, y un botón de fusión gris](../../_assets/annotated/web/cli-required.png)

### 2. Corrija los hallazgos

Objetivo: una comprobación MegaLinter en verde en la pull request.

#### Qué hacer

1. Envíe:

    ```text title="Pídale a su agente"
    Ponga en verde la pull request de configuración de megalinter-training-cli: corrija cada
    hallazgo, sin umbrales y sin desactivar reglas.
    ```

2. La skill `megalinter-check` lee la comprobación fallida y luego `megalinter-fix` corrige los
   hallazgos. Si le preguntan, responda:
    - **Desactivar un linter o una regla**: **no**, corríjalo. Una excepción solo es aceptable con su
      razón en un comentario
    - **Subir las correcciones**: **sí**

#### Por qué

Los hallazgos de la CLI son los habituales: una variable sin usar, un nombre no definido, formato, una
clave YAML duplicada, Markdown. El workflow del instalador da a MegaLinter el derecho de comentar las
pull requests con el propio token del job, así que su resumen llega a la pull request sin ningún secreto
que crear.

#### Lo que debería ver ahora

Una comprobación **MegaLinter** en verde, y un comentario de MegaLinter en la pull request. El cuadro de
fusión lo indica **(3)**, las comprobaciones siguen marcadas **Required** **(4)**, y el botón de fusión
está en verde **(5)**:

![El cuadro de fusión de la pull request de configuración de la CLI: todas las comprobaciones pasaron, cada comprobación MegaLinter marcada Required, y un botón de fusión verde](../../_assets/annotated/web/cli-required-green.png)

### 3. Fusione

Objetivo: la CLI con la configuración compartida, detrás de la comprobación obligatoria.

#### Qué hacer

1. Fusione la pull request.

#### Lo que debería ver ahora

La pull request fusionada, con una comprobación **MegaLinter** en verde marcada como **Required**.

## Si algo sale mal

- **El ruleset está creado pero el botón de fusión sigue en verde con una comprobación en rojo**: el
  nombre de la comprobación exigida no coincide con el nombre del job. Pídale a su agente que compare el
  ruleset con los nombres de las comprobaciones de la pull request
- **La API responde 403 o 404**: el token de la CLI de GitHub no tiene el scope `repo`, o el repositorio
  no es suyo. Pídale a su agente que renueve el inicio de sesión de la CLI de GitHub con el scope `repo`
- **La pull request sigue bloqueada después de un commit de MegaLinter**: las comprobaciones de su commit de
  corrección esperan una aprobación (`action_required`), como en el Lab 2.7. Pídale a su agente que traiga el
  commit y haga push de un commit vacío
- **Ningún comentario de MegaLinter en la pull request**: el workflow perdió su permiso
  `pull-requests: write`. Pídale a su agente que lo compare con el workflow del instalador

## Verifique su trabajo

```text title="Pídale a su agente"
Verifique mi trabajo en el Laboratorio 3.3 con la CLI del curso:
npx -y github:oxsecurity/megalinter-training check --lab 3.3
```

## Para profundizar

- [Acerca de los rulesets](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets)
- [Reporters](https://megalinter.io/latest/reporters/), incluido el reporter de comentarios de GitHub
