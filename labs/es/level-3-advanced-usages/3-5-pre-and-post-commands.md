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
screenshots:
  - annotated/agent/3-5-pre
  - annotated/agent/3-5-post
source_rev: "34df189377fb"
---

# Laboratorio 3.5 - Comandos previos y posteriores

Algunos linters necesitan que el proyecto esté preparado antes: dependencias instaladas, un archivo
generado. Algunos equipos quieren que se haga algo después de los linters. `PRE_COMMANDS` y
`POST_COMMANDS` ejecutan comandos antes y después de los linters, dentro de la ejecución de MegaLinter.

!!! info "Cuándo lo necesita"

    Cuando un linter necesita que algo exista antes de ejecutarse, o hay que usar un resultado después de la
    ejecución. La mayoría de los repositorios no necesitan ninguna de las dos cosas.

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

1. Envíe **(1)**:

    ```text title="Pídale a su agente"
    Siguiendo https://megalinter.io/latest/config-precommands/, haga que mypy vea los
    tipos de las dependencias de la API (api/requirements.txt, y los stubs de requests y
    PyYAML) con PYTHON_MYPY_PRE_COMMANDS. Explique dónde se ejecuta.
    ```

#### Por qué

Un comando previo se ejecuta antes que los linters: en la CI, dentro del contenedor de MegaLinter. `PRE_COMMANDS` se ejecuta
en cada ejecución, también en su máquina una vez que usted aprobó el repositorio (Laboratorio 2.8).
`PYTHON_MYPY_PRE_COMMANDS` solo se ejecuta con mypy, que se queda en la CI: su propio Python no cambia. Su
opción `venv` lo ejecuta dentro del entorno virtual de un linter de Python concreto, así que los paquetes
solo son visibles para ese linter. Úselo para lo que necesitan los linters, nunca para una compilación
completa.

#### Lo que debería ver ahora

Una entrada `PYTHON_MYPY_PRE_COMMANDS` con su `command` **(2)**, que solo se ejecuta cuando se ejecuta
mypy. El agente explica dónde se ejecuta: en el contenedor de MegaLinter **(3)**, dentro
del entorno virtual de mypy **(4)**, y que `continue_if_failed: false` detiene la ejecución si falla
**(5)**:

![VS Code muestra la entrada PYTHON_MYPY_PRE_COMMANDS añadida a .mega-linter.yml, junto a la explicación del agente sobre dónde se ejecuta](../../_assets/annotated/agent/3-5-pre.png)

### 2. Añada un comando posterior

Objetivo: algo útil después de que se ejecuten los linters.

#### Qué hacer

1. Envíe:

    ```text title="Pídale a su agente"
    Añada una entrada POST_COMMANDS que imprima un resumen de una línea de la ejecución, y
    ponga ambos cambios en verde en una pull request.
    ```

2. Fusiónela.
3. Una pull request solo analiza los archivos que cambia (Laboratorio 2.6): cuando no cambia ningún
   archivo Python, mypy y su comando previo no se ejecutan, y la ejecución de `main` tras la fusión es la
   primera en probarlos. Si falla, envíe **(6)**:

    ```text title="Pídale a su agente"
    La ejecución de MegaLinter en main falló tras la fusión. Póngala en verde.
    ```

#### Por qué

Los comandos posteriores se ejecutan después de los linters, y antes de que MegaLinter escriba sus informes
finales: un buen lugar para una notificación, un resumen o para limpiar lo que creó un comando previo. Pueden
leer el log de cada linter, pero no el informe JSON ni el total de errores. Lo que los necesita es un paso del
workflow, después de MegaLinter.

#### Lo que debería ver ahora

En el log del job de MegaLinter, el comando previo antes de los linters y su resumen al final, y la
pull request fusionada en verde.

Si `main` falló primero, el agente explica por qué **(9)**: el comando previo nunca se ejecutó en la pull
request. Instala con el `pip` del entorno virtual de mypy **(7)**, junto a su resumen **(8)**, y prueba la
corrección con una ejecución de todo el repositorio antes de que usted fusione **(10)**:

![VS Code muestra el comando previo de mypy y el resumen POST_COMMANDS en .mega-linter.yml, junto a la causa, la corrección y la prueba del agente](../../_assets/annotated/agent/3-5-post.png)

## Si algo sale mal

- **`Could not open requirements file` con `venv:` y `cwd: workspace`**: las versiones de MegaLinter sin
  [esta corrección](https://github.com/oxsecurity/megalinter/pull/9787) ejecutan un comando `venv` desde
  la carpeta del entorno virtual, sea cual sea su `cwd`. Llame en su lugar al `pip` del entorno por su
  ruta: `/venvs/mypy/bin/pip install -r api/requirements.txt`, con `cwd: workspace`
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
