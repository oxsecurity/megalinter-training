---
id: lab-3-1
title: "Laboratorio 3.1 - Una configuración para todos los repositorios"
description: "Traslade los ajustes compartidos a un repositorio de configuración y extiéndalo con EXTENDS."
level: 3
lab: 1
lang: es
depends_on:
  variables: [EXTENDS, CONFIG_PROPERTIES_TO_APPEND, NATIVE_TRUST_REPO_COMMANDS]
  runner_options: [--trust-repo-commands]
  skills: [megalinter-setup]
  linters: []
  reporters: []
  ci: [gitHubActions]
  docs: [config-variables, config-file]
  hooks: []
screenshots:
  - annotated/agent/3-1-extends
source_rev: "6af76db0629e"
---

# Laboratorio 3.1 - Una configuración para todos los repositorios

Patchwork va a tener hermanos: un cliente de línea de comandos y un servicio heredado. Copiar los
mismos ajustes en cada repositorio obliga a corregir cada copia para siempre. Este laboratorio reúne los
ajustes compartidos en un solo lugar.

!!! info "Cuándo lo necesita"

    Cuando varios repositorios deban seguir las mismas reglas. Con un solo repositorio, deje todo en su
    `.mega-linter.yml`.

## La situación

Maya lo ha nombrado responsable de la calidad del código de todos los repositorios de Patchwork. La regla
del equipo de plataforma es "una única fuente de verdad": los reporters, los linters que se dejan fuera y
las decisiones del equipo viven en un repositorio de configuración, y cada proyecto solo indica lo que le es propio.

## Antes de empezar

- El Nivel 2 está terminado. El Nivel 3 muestra funciones opcionales, que pocos repositorios necesitan todas
  a la vez: usted hace cada laboratorio para saber qué aporta cada uno, y luego elige para sus propios
  repositorios

## Pasos

### 1. Cree el repositorio de configuración

Objetivo: un repositorio público `megalinter-training-config` que contenga los ajustes compartidos.

#### Qué hacer

1. Envíe:

    ```text title="Pídale a su agente"
    Cree un repositorio público de GitHub megalinter-training-config, y mueva a su
    mega-linter-base.yml los ajustes de nuestro .mega-linter.yml que todos los repositorios
    de Patchwork deben compartir.
    ```

2. Si su agente pregunta qué compartir: los reporters, `APPLY_FIXES`, los linters que se dejan
   fuera y `SPELL_LYCHEE` mantenido como no bloqueante, con los comentarios que dan sus razones. Lo que solo
   concierne a Patchwork se queda allí: las carpetas que se excluyen, los comandos previos y
   `NATIVE_LINTERS`.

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
    Haga que Patchwork extienda el mega-linter-base.yml compartido en lugar de repetirlo, y
    ponga la pull request en verde.
    ```

    Puede que su agente ya haya hecho la primera mitad en el paso 1: entonces solo comprueba la pull
    request.

2. Fusiónela.

<details markdown="1"><summary>Bajo el capó: lo que escribió el agente</summary>

```yaml title="Config"
EXTENDS: https://raw.githubusercontent.com/<you>/megalinter-training-config/main/mega-linter-base.yml
```

</details>

#### Lo que debería ver ahora

La pull request fusionada con una comprobación en verde.

En Patchwork, `.mega-linter.yml` empieza ahora con `EXTENDS` **(1)**, y los ajustes compartidos ya no
están en él **(2)**. El agente enumera lo que pasó al repositorio de configuración **(3)** y lo que se
queda en Patchwork **(4)**:

![VS Code muestra el diff de .mega-linter.yml, EXTENDS añadido y los ajustes compartidos eliminados, junto a las listas del agente de lo que se mueve y lo que se queda](../../_assets/annotated/agent/3-1-extends.png)

## Si algo sale mal

- **Los resultados cambian después del traslado**: una lista quedó repartida entre los dos archivos y la
  local ahora reemplaza a la compartida. Pregúntele a su agente por `CONFIG_PROPERTIES_TO_APPEND`
- **MegaLinter no puede leer la URL**: el repositorio de configuración es privado. Debe ser público, o
  la ejecución necesita un token que pueda leerlo
- **La CI falla con `Unable to retrieve EXTENDS config file` y un error 5xx**: GitHub no estuvo disponible
  por un momento. Vuelva a ejecutar el job fallido
- **Su máquina no aplica las reglas compartidas**: una ejecución nativa termina con `Repository settings
  ignored in native mode: remote EXTENDS`. En su máquina, MegaLinter ignora una configuración remota hasta que
  usted confía en el repositorio. `--always-approve-repo` (Laboratorio 2.8) lo hace de una vez por todas, para
  las ejecuciones nativas y los hooks. O añada `--trust-repo-commands` a un comando nativo, solo para esa
  ejecución. La CI siempre la aplica

## Verifique su trabajo

```text title="Pídale a su agente"
Verifique mi trabajo del Laboratorio 3.1 con la CLI del curso:
npx -y github:oxsecurity/megalinter-training check --lab 3.1
```

## Para profundizar

- [EXTENDS y CONFIG_PROPERTIES_TO_APPEND](https://megalinter.io/latest/config-variables/)
