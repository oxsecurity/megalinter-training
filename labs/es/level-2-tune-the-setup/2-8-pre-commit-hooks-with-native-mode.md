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
screenshots:
  - annotated/agent/2-8-hooks
  - annotated/agent/2-8-refused
  - annotated/web/pr-hooks-green
source_rev: "291ec799b342"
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

1. Envíe **(1)**:

    ```text title="Pídale a su agente"
    Añada hooks de pre-commit de MegaLinter a este repositorio, en el commit y en el push, en una
    pull request.
    ```

2. La skill `megalinter-setup` instala `pre-commit` con `uv` cuando falta, y luego los hooks en su clon.
   Si su prompt no dice "en el commit y en el push", pregunta cuándo se ejecutan los hooks: responda
   **En el commit y en el push**.

#### Por qué

`megalinter-native-incremental` analiza los archivos del commit con los linters de `NATIVE_LINTERS`,
aplica sus correcciones y bloquea el commit ante un error. `megalinter-native-full` se ejecuta en el
push: analiza los archivos del push, y ejecuta además los linters que analizan todo el repositorio, como
los escáneres de secretos. Ninguno de los dos necesita Docker. Cada compañero de equipo ejecuta
`pre-commit install` una vez en su clon.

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
hooks instalados en su clon. El agente los resume **(7)** y da el comando que cada compañero de equipo
ejecuta una vez **(8)**.

Las claves que hay que leer:

- **`repo: local`** **(2)**: los hooks ejecutan comandos de su máquina, escritos en este archivo, en lugar
  de hooks descargados de un repositorio en una `rev`
- **`entry: npx --yes mega-linter-runner@beta --native --fix ...`** **(3)**: el comando que ejecuta cada
  hook. `--native` ejecuta los linters de `NATIVE_LINTERS` sin Docker, `--fix` aplica sus correcciones
- **`--filesonly`**, al final del primer `entry`: omite los linters que analizan todo el repositorio, para
  que un commit se compruebe en segundos. pre-commit pasa al comando los archivos del commit
- **`require_serial: true`** **(4)**: pre-commit ejecuta MegaLinter una sola vez con todos los archivos,
  en lugar de varias ejecuciones en paralelo
- **`stages: [pre-commit]`** **(5)** y **`stages: [pre-push]`** **(6)**: cuándo se ejecuta cada hook, en
  `git commit` o en `git push`

![VS Code muestra .pre-commit-config.yaml con sus dos hooks, junto al resumen del agente de cuándo se ejecuta cada uno](../../_assets/annotated/agent/2-8-hooks.png)

### 2. Vea cómo el hook rechaza un commit incorrecto

Objetivo: ver funcionar el hook, una vez, de verdad.

#### Qué hacer

1. Envíe **(1)**:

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

Un primer commit rechazado con un hallazgo de shellcheck **(2)**: el hook bloqueó el commit **(3)**.
El agente pone el argumento entre comillas **(4)**, y el segundo commit pasa el hook **(5)**.

![VS Code muestra scripts/hello.sh con el argumento entre comillas, junto al hallazgo de shellcheck que rechazó el primer commit](../../_assets/annotated/agent/2-8-refused.png)

### 3. Fusione

Objetivo: la configuración de los hooks en `main`.

#### Qué hacer

1. Envíe:

    ```text title="Pídale a su agente"
    Haga push, vigile la pull request hasta que esté en verde y luego fusiónela.
    ```

    El hook de push se ejecuta primero, y luego la CI de la pull request. Los hooks solo ejecutan los
    linters de `NATIVE_LINTERS`: la CI todavía puede encontrar algo, como cspell con la palabra
    `filesonly`, y el agente lo corrige antes de fusionar.

#### Lo que debería ver ahora

El comentario de MegaLinter de la pull request **(9)**, y luego `.pre-commit-config.yaml` en `main`.

![El comentario de MegaLinter de la pull request de los hooks](../../_assets/annotated/web/pr-hooks-green.png)

## Si algo sale mal

- **El hook dice que un linter no está instalado**: los hooks no pueden hacer preguntas, así que los
  linters se instalan de antemano. Pida a su agente que vuelva a ejecutar `--install-linters`
- **Un linter falla en su máquina y pasa en la CI**, como ty que no encuentra `requests`, o ESLint que no
  puede cargar los paquetes que requiere `eslint.config.js`: la imagen Docker los tiene, su máquina no.
  Pida a su agente que deje ese linter solo en la CI, fuera de `NATIVE_LINTERS`. Los comandos de
  `PRE_COMMANDS` no ayudan: el modo nativo omite los comandos del repositorio salvo que usted confíe en él
- **cspell bloquea la pull request por `filesonly`**: la palabra es una opción de `mega-linter-runner`. El
  agente la añade a las palabras de `.cspell.json`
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
