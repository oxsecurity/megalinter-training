---
id: lab-3-4
title: "Laboratorio 3.4 - Su propia regla como plugin de MegaLinter"
description: "Escriba un plugin de MegaLinter que detecte los atajos del hackathon, compártalo y luego corrija lo que encuentre."
level: 3
lab: 4
lang: es
depends_on:
  variables: [PLUGINS]
  runner_options: []
  skills: [megalinter-setup, megalinter-fix]
  linters: []
  reporters: []
  ci: [gitHubActions]
  docs: [plugins]
  hooks: []
screenshots:
  - annotated/agent/3-4-plugin
  - annotated/agent/3-4-reports
source_rev: "14f1342f1244"
---

# Laboratorio 3.4 - Su propia regla como plugin de MegaLinter

Algunas reglas son solo de su equipo. Un plugin de MegaLinter añade un linter propio, descrito en el
mismo formato que los integrados, y todos los repositorios que lo declaran lo ejecutan.

!!! info "Cuándo lo necesita"

    Cuando su equipo tiene una regla que ningún linter existente conoce. Mire primero las reglas que puede
    configurar en los linters que MegaLinter ya tiene.

## La situación

El hackathon dejó notas `HACKATHON-TODO` donde el equipo tomó atajos. Maya no quiere volver a ver
ninguna en `main`, en ningún repositorio: una regla del equipo, aplicada como cualquier otra.

## Antes de empezar

- El Laboratorio 3.1 está terminado: el repositorio de configuración existe

## Pasos

### 1. Escriba el plugin

Objetivo: un descriptor de plugin en el repositorio de configuración.

#### Qué hacer

1. Envíe:

    ```text title="Pídale a su agente"
    Siguiendo https://megalinter.io/beta/plugins/ y cada requisito de esa página,
    escriba en megalinter-training-config un plugin mega-linter-plugin-hackathon cuyo linter
    señale cada línea HACKATHON-TODO con grep, en todos los archivos
    (file_extensions: ["*"]). Fusiónelo mediante una pull request.
    ```

2. Si su agente pide probar el plugin con Docker y usted no lo tiene, responda **lo omitimos**: el paso 2
   ejecuta el plugin en la CI.

#### Por qué

Un plugin es un descriptor, el formato YAML de todos los linters integrados de MegaLinter. Su URL debe
contener `mega-linter-plugin-<name>/` y su archivo debe terminar en `.megalinter-descriptor.yml`. Usar una
herramienta que ya está en la imagen evita cualquier paso de instalación.

#### Lo que debería ver ahora

`mega-linter-plugin-hackathon/hackathon.megalinter-descriptor.yml` (o un nombre parecido) en el
repositorio de configuración. El plugin tiene su propio `descriptor_id` **(1)**, y el agente envuelve
`grep` para que una coincidencia haga fallar el linter **(2)**. Explica por qué **(3)**:

![VS Code muestra el descriptor del plugin, su descriptor_id y el envoltorio alrededor de grep, junto a la explicación del agente sobre el código de salida invertido](../../_assets/annotated/agent/3-4-plugin.png)

### 2. Úselo en todos los repositorios

Objetivo: el plugin se ejecuta en Patchwork.

#### Qué hacer

1. Envíe:

    ```text title="Pídale a su agente"
    Añada el plugin mega-linter-plugin-hackathon de megalinter-training-config a PLUGINS
    en el mega-linter-base.yml compartido, mediante una pull request que usted mismo
    fusiona. Luego vuelva a lanzar la última ejecución de MegaLinter en el main de Patchwork
    y muéstreme lo que señala el plugin.
    ```

#### Por qué

Declarar el plugin en la configuración compartida lo activa a la vez en todos los repositorios que la
extienden. MegaLinter lee el archivo compartido al inicio de cada ejecución: volver a lanzar la última
ejecución de `main` basta para ver el plugin, sin cambiar nada en Patchwork. En `main`, MegaLinter
analiza todo el repositorio; una pull request solo analizaría los archivos que cambia (Laboratorio 2.6).

#### Lo que debería ver ahora

La ejecución relanzada de `main` en rojo, por su linter. Señala las líneas `HACKATHON-TODO` de
`docs/hackathon.md` **(4)** **(5)**, hallazgos reales que el paso 3 resuelve **(6)**:

![VS Code muestra docs/hackathon.md junto al informe del agente: el plugin analizó todos los archivos y encontró dos líneas HACKATHON-TODO, que son hallazgos reales](../../_assets/annotated/agent/3-4-reports.png)

### 3. Corrija lo que encontró

Objetivo: no queda ningún atajo del hackathon.

#### Qué hacer

1. Envíe:

    ```text title="Pídale a su agente"
    Resuelva cada HACKATHON-TODO de Patchwork, de verdad o como issue registrado en mi fork,
    en una pull request, y póngala en verde.
    ```

2. Fusiónela.

#### Lo que debería ver ahora

La pull request fusionada, en verde, y ningún `HACKATHON-TODO` en `main`.

## Si algo sale mal

- **El agente deja el plugin en una rama**: MegaLinter lo lee desde `main`. Pídale a su agente que lo
  fusione
- **cspell también falla, en archivos que antes no revisaba**: revisa cada archivo que revisan los demás linters, y
  su plugin los toma todos. Agregue las palabras reales a `.cspell.json`, en la pull request del paso 3
- **El linter analiza 0 archivos** (`has no file to lint` en el log): `lint_all_files: true` mantiene un
  linter activo, no le da archivos. Pídale a su agente `file_extensions: ["*"]` en el descriptor
- **Las issues están desactivadas en su fork**: GitHub las desactiva en los forks. Actívelas en
  **Settings**, **General**, **Features**, **Issues**, o resuelva cada atajo de verdad
- **`[Plugins] Unable to load remote plugin`**: la URL debe ser la raw
  (`raw.githubusercontent.com`) y contener `mega-linter-plugin-`
- **El linter pasa cuando debería fallar**: `grep` devuelve 0 cuando encuentra algo. Pídale a su agente que
  invierta el código de salida, o que use `awk` con una salida explícita

## Verifique su trabajo

```text title="Pídale a su agente"
Verifique mi trabajo del Laboratorio 3.4 con la CLI del curso:
npx -y github:oxsecurity/megalinter-training check --lab 3.4
```

## Para profundizar

- [Plugins](https://megalinter.io/beta/plugins/) y el catálogo de plugins
- [Esquema de descriptores](https://megalinter.io/latest/descriptor-schema/)
