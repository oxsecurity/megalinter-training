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
source_rev: 9bfd79c12287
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
    Use la skill megalinter-setup para añadir a este repositorio los hooks de pre-commit
    nativos de MegaLinter: analizar los archivos del commit en cada commit, y ejecutar la
    verificación nativa completa en cada push. Instale pre-commit con uv, instale los
    hooks en mi clon e instale los linters nativos que necesitan. Abra una pull request con
    la configuración.
    ```

#### Por qué

`megalinter-native-incremental` analiza los archivos del commit con los linters de `NATIVE_LINTERS`,
aplica sus correcciones y bloquea el commit ante un error. `megalinter-native-full` ejecuta además los
linters que analizan todo el repositorio, en el push. Ninguno de los dos necesita Docker. Cada
compañero de equipo ejecuta `pre-commit install` una vez en su clon.

<details markdown="1"><summary>Bajo el capó: lo que ejecutó el agente</summary>

```text title="Lo que ejecutó el agente"
uv tool install pre-commit
pre-commit install --hook-type pre-commit --hook-type pre-push
npx mega-linter-runner@beta --install-linters
```

```yaml title="Config"
repos:
  - repo: https://github.com/oxsecurity/megalinter
    rev: main # until v11 is released, then the v11 tag
    hooks:
      - id: megalinter-native-incremental
        stages: [pre-commit]
      - id: megalinter-native-full
        stages: [pre-push]
```

</details>

#### Lo que debería ver ahora

Una pull request que añade `.pre-commit-config.yaml`, y `pre-commit` instalado en su clon.

### 2. Vea cómo el hook rechaza un commit incorrecto

Objetivo: ver funcionar el hook, una vez, de verdad.

#### Qué hacer

1. Envíe:

    ```text title="Pídale a su agente"
    En la rama de la pull request, añada un script de shell scripts/hello.sh que muestre
    su primer argumento sin comillas (echo $1), e intente hacer commit. Muéstreme lo que dice el
    hook, luego corrija el script y vuelva a hacer commit.
    ```

#### Por qué

Un hook que nunca ha visto fallar es un hook en el que no confía. Este ejecuta shellcheck sobre el nuevo
script y rechaza el commit, en segundos, antes de que nada llegue a la CI.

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
- **`rev: main` le preocupa**: es correcto mientras v11 está en beta. Cuando se publique v11, fije la
  etiqueta `v11`. El Laboratorio 3.12 automatiza ese tipo de actualización

## Verifique su trabajo

```text title="Pídale a su agente"
Verifique mi trabajo del Laboratorio 2.8 con la CLI del curso:
npx -y github:oxsecurity/megalinter-training check --lab 2.8
```

## Para profundizar

- [Hooks de pre-commit del modo nativo](https://megalinter.io/beta/install-native/#pre-commit-hook)
- [pre-commit](https://pre-commit.com/)
