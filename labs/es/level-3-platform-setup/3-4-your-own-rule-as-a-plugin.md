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
source_rev: d0315008c3b0
---

# Laboratorio 3.4 - Su propia regla como plugin de MegaLinter

Algunas reglas son solo de su equipo. Un plugin de MegaLinter añade un linter propio, descrito en el
mismo formato que los integrados, y todos los repositorios que lo declaran lo ejecutan.

## La situación

El hackathon dejó comentarios `HACKATHON-TODO` donde el equipo tomó atajos. Maya no quiere volver a ver
ninguno en `main`, en ningún repositorio: una regla del equipo, aplicada como cualquier otra.

## Antes de empezar

- El Laboratorio 3.1 está terminado: el repositorio de configuración existe

## Pasos

### 1. Escriba el plugin

Objetivo: un descriptor de plugin en el repositorio de configuración.

#### Qué hacer

1. Envíe:

    ```text title="Pídale a su agente"
    Siguiendo https://megalinter.io/latest/plugins/ y cada requisito de esa página,
    escriba en megalinter-training-config un plugin mega-linter-plugin-hackathon cuyo linter
    señale cada línea HACKATHON-TODO con grep. Súbalo.
    ```

#### Por qué

Un plugin es un descriptor, el formato YAML de todos los linters integrados de MegaLinter. Su URL debe
contener `mega-linter-plugin-<name>/` y su archivo debe terminar en `.megalinter-descriptor.yml`. Usar una
herramienta que ya está en la imagen evita cualquier paso de instalación.

#### Lo que debería ver ahora

`mega-linter-plugin-hackathon/hackathon.megalinter-descriptor.yml` (o un nombre parecido) en el
repositorio de configuración.

### 2. Úselo en todos los repositorios

Objetivo: el plugin se ejecuta en Patchwork.

#### Qué hacer

1. Envíe:

    ```text title="Pídale a su agente"
    Añada el plugin a PLUGINS en el mega-linter-base.yml compartido, luego abra una pull
    request en Patchwork y muéstreme lo que señala.
    ```

#### Por qué

Declarar el plugin en la configuración compartida lo activa a la vez en todos los repositorios que la
extienden.

#### Lo que debería ver ahora

Una comprobación de MegaLinter en rojo en la pull request, con su linter informando las líneas `HACKATHON-TODO`.

### 3. Corrija lo que encontró

Objetivo: no queda ningún atajo del hackathon.

#### Qué hacer

1. Envíe:

    ```text title="Pídale a su agente"
    Resuelva cada HACKATHON-TODO en esa rama, de verdad o como issue registrado en mi
    fork, y ponga la pull request en verde.
    ```

2. Fusiónela.

#### Lo que debería ver ahora

La pull request fusionada, en verde, y ningún `HACKATHON-TODO` en `main`.

## Si algo sale mal

- **"Plugin descriptor not found" o un error de URL**: la URL debe ser la raw
  (`raw.githubusercontent.com`) y contener `mega-linter-plugin-`
- **El linter pasa cuando debería fallar**: `grep` devuelve 0 cuando encuentra algo. Pídale a su agente que
  invierta el código de salida, o que use `awk` con una salida explícita

## Verifique su trabajo

```text title="Pídale a su agente"
Verifique mi trabajo del Laboratorio 3.4 con la CLI del curso:
npx -y github:oxsecurity/megalinter-training check --lab 3.4
```

## Para profundizar

- [Plugins](https://megalinter.io/latest/plugins/) y el catálogo de plugins
- [Esquema de descriptores](https://megalinter.io/latest/descriptor-schema/)
