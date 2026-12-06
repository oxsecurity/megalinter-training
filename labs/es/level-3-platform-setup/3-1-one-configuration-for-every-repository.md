---
id: lab-3-1
title: "Laboratorio 3.1 - Una configuración para todos los repositorios"
description: "Traslade los ajustes compartidos a un repositorio de configuración y extiéndalo con EXTENDS."
level: 3
lab: 1
lang: es
depends_on:
  variables: [EXTENDS, CONFIG_PROPERTIES_TO_APPEND]
  runner_options: []
  skills: [megalinter-setup]
  linters: []
  reporters: []
  ci: [gitHubActions]
  docs: [config-variables, config-file]
  hooks: []
source_rev: 3c740acab0e7
---

# Laboratorio 3.1 - Una configuración para todos los repositorios

Patchwork va a tener hermanos: un cliente de línea de comandos y un servicio heredado. Copiar los
mismos ajustes en cada repositorio obliga a corregir cada copia para siempre. Este laboratorio reúne los
ajustes compartidos en un solo lugar.

## La situación

Maya lo ha nombrado responsable de la calidad del código de todos los repositorios de Patchwork. La regla
del equipo de plataforma es "una única fuente de verdad": las exclusiones, los reporters y las decisiones
del equipo viven en un repositorio de configuración, y cada proyecto solo indica lo que le es propio.

## Antes de empezar

- El Nivel 2 está terminado

## Pasos

### 1. Cree el repositorio de configuración

Objetivo: un repositorio público `megalinter-training-config` que contenga los ajustes compartidos.

#### Qué hacer

1. Envíe:

    ```text title="Pídale a su agente"
    Cree un repositorio público de GitHub llamado megalinter-training-config en mi cuenta.
    Revise nuestro .mega-linter.yml y traslade a un archivo mega-linter-base.yml de ese
    repositorio los ajustes que todos los repositorios de Patchwork deben compartir: reporters,
    aplicación de correcciones, los comentarios y motivos de nuestras decisiones, y las
    exclusiones de las carpetas generadas y de terceros. Deje en Patchwork lo que solo aplica
    a Patchwork. Haga push a main.
    ```

#### Por qué

MegaLinter lee primero `EXTENDS` y después el archivo local: los valores locales prevalecen, y una lista
como `DISABLE_LINTERS` se reemplaza, no se combina, salvo que figure en `CONFIG_PROPERTIES_TO_APPEND`.
Extienda solo desde repositorios que pertenezcan a su organización: el archivo extendido se incorpora
a cada ejecución.

#### Lo que debería ver ahora

`https://github.com/<you>/megalinter-training-config` con `mega-linter-base.yml`.

### 2. Extiéndalo desde Patchwork

Objetivo: Patchwork lee los ajustes compartidos.

#### Qué hacer

1. Envíe:

    ```text title="Pídale a su agente"
    En una nueva rama de Patchwork, haga que .mega-linter.yml extienda la URL raw de
    mega-linter-base.yml en megalinter-training-config, y quite los ajustes que ahora
    son compartidos. Ejecute una verificación nativa para confirmar que los resultados no
    cambiaron, luego abra una pull request y sígala hasta que esté en verde.
    ```

2. Fusiónela.

<details markdown="1"><summary>Bajo el capó: lo que escribió el agente</summary>

```yaml title="Config"
EXTENDS: https://raw.githubusercontent.com/<you>/megalinter-training-config/main/mega-linter-base.yml
```

</details>

#### Lo que debería ver ahora

Un `.mega-linter.yml` más corto que empieza por `EXTENDS`, fusionado con una comprobación en verde.

## Si algo sale mal

- **Los resultados cambian después del traslado**: una lista quedó repartida entre los dos archivos y la
  local ahora reemplaza a la compartida. Pregúntele a su agente por `CONFIG_PROPERTIES_TO_APPEND`
- **MegaLinter no puede leer la URL**: el repositorio de configuración es privado. Debe ser público, o
  la ejecución necesita un token que pueda leerlo

## Verifique su trabajo

```text title="Pídale a su agente"
Verifique mi trabajo del Laboratorio 3.1 con la CLI del curso:
npx -y github:oxsecurity/megalinter-training check --lab 3.1
```

## Para profundizar

- [EXTENDS y CONFIG_PROPERTIES_TO_APPEND](https://megalinter.io/latest/config-variables/)
