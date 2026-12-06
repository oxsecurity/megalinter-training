---
id: lab-3-5
title: "Laboratorio 3.5 - Comandos previos y posteriores"
description: "Prepare el espacio de trabajo antes de que se ejecuten los linters y actúe después de su ejecución, con PRE_COMMANDS y POST_COMMANDS."
level: 3
lab: 5
lang: es
depends_on:
  variables: [PRE_COMMANDS, POST_COMMANDS]
  runner_options: []
  skills: [megalinter-setup]
  linters: [PYTHON_MYPY]
  reporters: []
  ci: [gitHubActions]
  docs: [config-precommands, config-postcommands]
  hooks: []
source_rev: 8327b0a75c5f
---

# Laboratorio 3.5 - Comandos previos y posteriores

Algunos linters necesitan que el proyecto esté preparado antes: dependencias instaladas, un archivo
generado. Algunos equipos quieren que se haga algo después de los linters. `PRE_COMMANDS` y
`POST_COMMANDS` ejecutan comandos antes y después de los linters, dentro de la ejecución de MegaLinter.

## La situación

mypy revisa la API de Patchwork, pero no puede ver los tipos de `requests` y `PyYAML` porque no están
instalados donde se ejecuta, así que omite lo que no puede resolver. Maya también quiere que cada
ejecución deje un resumen de una línea en el log del job.

## Antes de empezar

- El Laboratorio 3.4 está terminado

## Pasos

### 1. Instale las dependencias de la API antes de los linters

Objetivo: mypy ve los tipos reales de las dependencias.

#### Qué hacer

1. Envíe:

    ```text title="Pídale a su agente"
    Siguiendo https://megalinter.io/latest/config-precommands/, haga que mypy vea los tipos
    de las dependencias de la API (api/requirements.txt, y los stubs de requests y PyYAML) con
    una entrada PRE_COMMANDS. Explique dónde se ejecuta.
    ```

#### Por qué

Un comando previo se ejecuta en el contenedor de MegaLinter antes que cualquier linter. Su opción `venv`
lo ejecuta dentro del entorno virtual de un linter de Python concreto, así que los paquetes solo son
visibles para ese linter. Úselo para lo que necesitan los linters, nunca para una compilación completa.

#### Lo que debería ver ahora

Una entrada `PRE_COMMANDS` con su `command`, y una explicación de `venv` y `continue_if_failed`.

### 2. Añada un comando posterior

Objetivo: algo útil después de que se ejecuten los linters.

#### Qué hacer

1. Envíe:

    ```text title="Pídale a su agente"
    Añada una entrada POST_COMMANDS que imprima un resumen de una línea de la ejecución, y
    ponga ambos cambios en verde en una pull request.
    ```

2. Fusiónela.

#### Por qué

Los comandos posteriores se ejecutan después de los linters, antes de que terminen los reporters: un buen
lugar para una notificación, un resumen o para limpiar lo que creó un comando previo.

#### Lo que debería ver ahora

En el log del job de MegaLinter, el comando previo antes de los linters y su resumen al final, y la
pull request fusionada en verde.

## Si algo sale mal

- **El comando previo falla y MegaLinter se detiene**: `continue_if_failed: false` hace que se detenga a propósito.
  Lea la salida del comando en el log
- **mypy ahora informa errores nuevos**: ve más tipos, así que encuentra más. Corríjalos: son reales

## Verifique su trabajo

```text title="Pídale a su agente"
Verifique mi trabajo del Laboratorio 3.5 con la CLI del curso:
npx -y github:oxsecurity/megalinter-training check --lab 3.5
```

## Para profundizar

- [Comandos previos](https://megalinter.io/latest/config-precommands/) y [comandos posteriores](https://megalinter.io/latest/config-postcommands/)
