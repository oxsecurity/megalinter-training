---
id: lab-2-8
title: "Laboratorio 2.8 - Hooks de pre-commit con el modo nativo"
description: "Ejecute MegaLinter en modo nativo en cada commit con los hooks de pre-commit, sin Docker."
level: 2
lab: 8
lang: es
depends_on:
  variables: [NATIVE_LINTERS]
  runner_options: [--install-linters, --native]
  skills: [megalinter-setup#native-mode]
  linters: []
  reporters: []
  ci: []
  docs: [install-native]
  hooks: [megalinter-native-incremental, megalinter-native-full]
source_rev: 3a3355e17344
---

# Laboratorio 2.8 - Hooks de pre-commit con el modo nativo

La respuesta más rápida es la que se obtiene antes de que exista el commit. El modo nativo hace que
MegaLinter sea lo bastante rápido para ejecutarse en cada commit, a través del framework pre-commit.

## La situación

Aiko hizo push de tres commits seguidos para corregir el formato que MegaLinter reportó en la CI. Cada
ida y vuelta tardó minutos. Maya pide que la verificación ocurra en el momento del commit, en la máquina
de todos.

## Antes de empezar

- El Laboratorio 2.7 está terminado
- Su agente instalará `pre-commit` de Python con `uv`

## Pasos

### 1. Añada los hooks

Objetivo: un `.pre-commit-config.yaml` confirmado con commit, con los hooks nativos de MegaLinter.

#### Qué hacer

1. Envíe:

    ```text title="Pídale a su agente"
    Añada hooks de pre-commit de MegaLinter a este repositorio, en una pull request.
    ```

2. La skill `megalinter-setup` pregunta cuándo se ejecutan los hooks. Responda **En el commit y en el
   push**: los archivos de cada commit se analizan en el commit, y la verificación nativa completa se
   ejecuta en el push. Instala `pre-commit` con `uv` cuando falta, y luego los hooks en su clon.

#### Por qué

`megalinter-native-incremental` analiza los archivos del commit con los linters de `NATIVE_LINTERS`,
aplica sus correcciones y bloquea el commit ante un error. `megalinter-native-full` ejecuta la
verificación nativa sobre todo el repositorio, en el push. Ninguno de los dos necesita Docker. Cada
compañero de equipo ejecuta `pre-commit install` una vez en su clon.

Hasta que una versión de MegaLinter incluya estos hooks (v11), la skill los escribe como hooks locales
que llaman a `mega-linter-runner@beta`, nunca `rev: main`, una referencia que cambia sin que usted lo
sepa.

<details markdown="1"><summary>Bajo el capó: lo que ejecutó el agente</summary>

```text title="Lo que ejecutó el agente"
uv tool install pre-commit
pre-commit validate-config
pre-commit install --hook-type pre-commit --hook-type pre-push
```

```yaml title="Config"
repos:
  - repo: local
    hooks:
      - id: megalinter-native-incremental
        name: MegaLinter native (files of the commit)
        entry: npx --yes mega-linter-runner@beta --native --fix --env CLEAR_REPORT_FOLDER=true --env LOG_LEVEL=warning --filesonly
        language: system
        require_serial: true
        stages:
          - pre-commit
      - id: megalinter-native-full
        name: MegaLinter native
        entry: npx --yes mega-linter-runner@beta --native --fix --env CLEAR_REPORT_FOLDER=true --env LOG_LEVEL=warning
        language: system
        require_serial: true
        stages:
          - pre-push
```

</details>

#### Lo que debería ver ahora

Una pull request que añade `.pre-commit-config.yaml` (y `megalinter-reports/` en `.gitignore`), y los
hooks instalados en su clon.

Las claves que hay que leer:

- **`repo: local`**: los hooks ejecutan comandos de su máquina, escritos en este archivo, en lugar de hooks
  descargados de un repositorio en una `rev`
- **`entry: npx --yes mega-linter-runner@beta --native --fix ...`**: el comando que ejecuta cada hook.
  `--native` ejecuta los linters de `NATIVE_LINTERS` sin Docker, `--fix` aplica sus correcciones
- **`--filesonly`**, solo en el primer hook: omite los linters que analizan todo el repositorio, para que
  un commit se compruebe en segundos. pre-commit pasa al comando los archivos del commit
- **`stages: [pre-commit]`** y **`stages: [pre-push]`**: cuándo se ejecuta cada hook, en `git commit` o en
  `git push`
- **`require_serial: true`**: pre-commit ejecuta MegaLinter una sola vez con todos los archivos, en lugar
  de varias ejecuciones en paralelo

### 2. Vea cómo el hook rechaza un commit incorrecto

Objetivo: ver funcionar el hook, una vez, de verdad.

#### Qué hacer

1. Envíe:

    ```text title="Pídale a su agente"
    Añada un script scripts/hello.sh que ejecute echo $1, y haga commit. Muéstreme lo que
    dice el hook, luego corríjalo y vuelva a hacer commit.
    ```

#### Por qué

Un hook que nunca ha visto fallar es un hook en el que no confía. Este ejecuta shellcheck sobre el nuevo
script y rechaza el commit, en segundos, antes de que nada llegue a la CI.

El hook solo ve los archivos del commit. Un nuevo error en un linter que todavía tiene un umbral del
Laboratorio 1.4 puede quedar por debajo de él ahí, y la CI, que cuenta todo el repositorio, lo rechaza:
una razón más para haber saldado la deuda.

#### Lo que debería ver ahora

Un primer commit rechazado con un hallazgo de shellcheck, y luego un segundo commit aceptado.

### 3. Fusione

Objetivo: la configuración de los hooks en `main`.

#### Qué hacer

1. Pida a su agente que haga push, que vigile la pull request hasta que esté en verde y que luego la
   fusione.

#### Lo que debería ver ahora

`.pre-commit-config.yaml` en `main`.

## Si algo sale mal

- **El hook dice que un linter no está instalado**: los hooks no pueden hacer preguntas, así que los
  linters se instalan de antemano. Pida a su agente que vuelva a ejecutar `--install-linters`
- **El agente escribe `rev: main`**: niéguese, es una referencia que cambia. Hasta que se publique v11,
  los hooks son hooks locales que llaman a `mega-linter-runner@beta`; después, fijan una etiqueta de
  versión. El Laboratorio 3.12 automatiza ese tipo de actualización

## Verifique su trabajo

```text title="Pídale a su agente"
Verifique mi trabajo del Laboratorio 2.8:
npx -y github:oxsecurity/megalinter-training check --lab 2.8
```

## Para profundizar

- [Hooks de pre-commit del modo nativo](https://megalinter.io/beta/install-native/#pre-commit-hook)
- [pre-commit](https://pre-commit.com/)
