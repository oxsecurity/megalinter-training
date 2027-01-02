---
id: lab-3-2
title: "Laboratorio 3.2 - Un segundo repositorio con la configuración compartida"
description: "Lleve el cliente de línea de comandos de Patchwork a su propio repositorio y deje que su agente configure MegaLinter allí, con la configuración compartida."
level: 3
lab: 2
lang: es
depends_on:
  variables: [EXTENDS, MEGALINTER_VERSION]
  runner_options: [--install, --setup-ci, --flavor]
  skills: [megalinter-setup]
  linters: []
  reporters: []
  ci: [gitHubActions]
  docs: [install-github, flavors, config-variables]
  hooks: []
screenshots:
  - annotated/agent/3-2-setup
  - annotated/agent/3-2-where
source_rev: "e26df3c4984a"
---

# Laboratorio 3.2 - Un segundo repositorio con la configuración compartida

Una plataforma son muchos repositorios, de equipos distintos. Este laboratorio lleva el segundo, el
cliente de línea de comandos de Patchwork, a la configuración compartida del Laboratorio 3.1: las mismas
reglas, un solo archivo que mantener, y en su propio repositorio solo lo que es propio de la CLI.

!!! info "Cuándo lo necesita"

    Cuando un segundo repositorio se une a los que MegaLinter ya comprueba, y nadie quiere dos estándares.

## La situación

El equipo de Kwame, en otra oficina, mantiene el cliente de línea de comandos de Patchwork en su propio
repositorio y revisa sus propias pull requests. "Las mismas reglas que Patchwork, por favor, no queremos
dos estándares. Pero nuestro código es solo JavaScript: no hace falta descargar todos los linters en
cada ejecución."

## Antes de empezar

- El Laboratorio 3.1 está terminado: `megalinter-training-config` contiene `mega-linter-base.yml`

## Pasos

### 1. Cree el repositorio

Objetivo: `megalinter-training-cli` en GitHub, con el código de la CLI.

#### Qué hacer

1. Envíe:

    ```text title="Pídale a su agente"
    Junto a mi clon de Patchwork, genere el proyecto CLI con la CLI del curso
    (npx -y github:oxsecurity/megalinter-training scaffold cli megalinter-training-cli)
    y publíquelo como repositorio público de GitHub.
    ```

<details markdown="1"><summary>Bajo el capó: lo que ejecutó el agente</summary>

```text title="Lo que ejecutó el agente"
npx -y github:oxsecurity/megalinter-training scaffold cli megalinter-training-cli
gh repo create megalinter-training-cli --public --source megalinter-training-cli --push
```

</details>

#### Lo que debería ver ahora

`https://github.com/<you>/megalinter-training-cli`, público, con `bin/`, `lib/` y el README.

### 2. Configure MegaLinter con la configuración compartida

Objetivo: un workflow de GitHub Actions que ejecuta MegaLinter en la CLI y extiende la configuración
compartida.

#### Qué hacer

1. Envíe **(1)**:

    ```text title="Pídale a su agente"
    Configure MegaLinter en megalinter-training-cli con la versión beta, extendiendo
    nuestro mega-linter-base.yml compartido. No corrija los hallazgos todavía.
    ```

2. La skill `megalinter-setup` analiza el proyecto y luego le pregunta:
    - **Dónde se ejecuta MegaLinter**: **Solo CI**. El equipo de Kwame no quiere linters nativos en este
      proyecto
    - **Insignia de MegaLinter en el README**: **Sin insignia**, como en el Laboratorio 1.3
    - **Crear una pull request o ejecutar MegaLinter en local**: **Crear una pull request**

    El agente puede deducir de su prompt dónde se ejecuta MegaLinter, y preguntar por la pull request en
    una frase al final de su respuesta: responda lo mismo, `Sí, abra la pull request.`

#### Por qué

La skill elige la flavor según los lenguajes del proyecto, ejecuta el instalador y luego reemplaza los
ajustes compartidos del primer `.mega-linter.yml` por `EXTENDS`. Usted solo dio lo que no puede
adivinar: la versión y el archivo que extender. MegaLinter lee el archivo compartido por HTTPS al inicio
de cada ejecución, así que un cambio en `megalinter-training-config` llega a cada repositorio en su
siguiente ejecución, sin una pull request en cada uno. Una flavor es una imagen de MegaLinter más
pequeña con los linters de algunos lenguajes: la flavor `javascript` arranca más rápido que la imagen
completa y aun así ejecuta los linters de YAML y Markdown.

<details markdown="1"><summary>Bajo el capó: lo que ejecutó y escribió el agente</summary>

```text title="Lo que ejecutó el agente"
npx mega-linter-runner@beta --install --no-prompt --flavor javascript --setup-ci gitHubActions \
  --setup-default-branch main --release beta
gh pr create --fill
```

```yaml title="Config"
EXTENDS: https://raw.githubusercontent.com/<you>/megalinter-training-config/main/mega-linter-base.yml
```

</details>

#### Lo que debería ver ahora

El agente dice lo que escribió en `.mega-linter.yml` **(2)**, sobre el archivo compartido, y en el
workflow **(3)**, y luego ofrece abrir la pull request **(4)**:

![Claude Code responde al prompt de instalación: lo que escribió en .mega-linter.yml y en el workflow, y ofrece abrir la pull request](../../_assets/annotated/agent/3-2-setup.png)

Una pull request cuya comprobación **MegaLinter** falló: la CLI tiene hallazgos, que el Laboratorio 3.3
corrige.

### 3. Vea de dónde viene cada ajuste

Objetivo: usted sabe qué ajustes recibe la CLI del archivo compartido, y cuáles son suyos.

#### Qué hacer

1. Envíe:

    ```text title="Pídale a su agente"
    ¿Qué ajustes de MegaLinter de megalinter-training-cli vienen de mega-linter-base.yml,
    y cuáles son suyos? No cambie nada.
    ```

#### Por qué

`EXTENDS` se lee primero, luego el archivo local: un valor local reemplaza al compartido, y una lista se
reemplaza, no se fusiona, salvo que se nombre en `CONFIG_PROPERTIES_TO_APPEND`. Saber qué archivo tiene
un ajuste le dice dónde cambiarlo: en el archivo compartido para todos los repositorios, localmente para
uno.

#### Lo que debería ver ahora

Una respuesta corta: los reporters y los demás ajustes comunes vienen del archivo compartido, la flavor y las
decisiones propias de la CLI de su `.mega-linter.yml`. Con el archivo de la CLI abierto al lado, `EXTENDS`
**(5)**, el agente enumera lo heredado **(6)**, lo que definen ambos archivos **(7)** y lo propio de la CLI
**(8)**:

![VS Code muestra el .mega-linter.yml de la CLI que empieza con EXTENDS, junto a las listas del agente de ajustes heredados, repetidos y propios](../../_assets/annotated/agent/3-2-where.png)

## Si algo sale mal

- **La comprobación MegaLinter no arranca**: el workflow está en la rama de la pull request solo si se
  hizo commit allí. Pídale a su agente que verifique que `.github/workflows/mega-linter.yml` está en la
  pull request
- **El agente elige una flavor a la que le falta un linter que necesita**: pídale que compare la flavor
  con los lenguajes del proyecto
- **MegaLinter no puede leer el archivo compartido**: la URL de `EXTENDS` debe ser la URL raw de un
  repositorio público, que empiece por `https://raw.githubusercontent.com/`

## Verifique su trabajo

```text title="Pídale a su agente"
Verifique mi trabajo en el Laboratorio 3.2 con la CLI del curso:
npx -y github:oxsecurity/megalinter-training check --lab 3.2
```

## Para profundizar

- [Instalar en GitHub Actions](https://megalinter.io/latest/install-github/)
- [Flavors](https://megalinter.io/latest/flavors/)
- [EXTENDS y CONFIG_PROPERTIES_TO_APPEND](https://megalinter.io/latest/config-variables/)
