---
id: lab-1-3
title: "Laboratorio 1.3 - Deje que su agente configure MegaLinter"
description: "Pida a su agente que configure MegaLinter en la CI y en su máquina, con la skill megalinter-setup."
level: 1
lab: 3
lang: es
depends_on:
  variables: [MEGALINTER_FLAVOR, MEGALINTER_VERSION, NATIVE_LINTERS, APPLY_FIXES, VALIDATE_ALL_CODEBASE]
  runner_options: [--install, --native-setup, --native, --prerun]
  skills: [megalinter-setup, megalinter-setup#native-mode]
  linters: []
  reporters: []
  ci: [gitHubActions]
  docs: [install-github, install-native, install-assisted, flavors]
  hooks: []
screenshots:
  - annotated/agent/1-3-setup
  - annotated/agent/1-3-native
  - annotated/agent/1-3-lychee
  - annotated/agent/1-3-walkthrough
  - annotated/agent/1-3-pr
  - annotated/web/pr-setup-error
  - annotated/agent/1-3-check
source_rev: 36b06c974746
---

# Laboratorio 1.3 - Deje que su agente configure MegaLinter

Este es el corazón del curso. Un solo prompt, y su agente instala MegaLinter en GitHub Actions, elige
los linters que pueden ejecutarse en su máquina y los ejecuta por primera vez. Su trabajo es tomar las
decisiones y verificar el resultado.

## La situación

Las instrucciones de Maya fueron breves a propósito: quiere ver cómo trabaja usted con su agente. Usted
decide tres cosas: dónde se ejecuta MegaLinter, qué versión y qué puede hacer commit el agente.

## Antes de empezar

- El Laboratorio 1.2 está terminado: la rama `main` de su clon contiene Patchwork
- Su agente está abierto en ese clon

## Pasos

### 1. Pida la configuración

Objetivo: MegaLinter en la CI y en su máquina, con una sola petición.

#### Qué hacer

1. Envíe esto a su agente **(1)**:

    ```text title="Pídale a su agente"
    Use la skill megalinter-setup para configurar MegaLinter en este repositorio, tanto en la CI
    (GitHub Actions) como de forma nativa en mi máquina. Use la versión beta de MegaLinter,
    porque estoy aprendiendo v11. Trabaje en una nueva rama llamada setup-megalinter, y no
    haga push de nada todavía.
    ```

2. La skill **(2)** analiza el repositorio y luego ejecuta el instalador **(3)**. Puede hacerle preguntas:
    - **Dónde se ejecuta MegaLinter**: CI y nativo
    - **Flavor**: acepte lo que propone. Para un repositorio que mezcla tantos lenguajes suele ser
      `all` o `cupcake`
    - **Qué linters se ejecutan de forma nativa**: vaya al paso 2 antes de responder
    - **Hooks de pre-commit**: responda "sin hooks por ahora". Los configura en el Laboratorio 2.8

#### Por qué

La skill no improvisa un workflow: ejecuta `mega-linter-runner --install`, el instalador oficial, con
opciones elegidas según lo que encontró en el repositorio. Eso le da un workflow de CI y un
`.mega-linter.yml` que siguen las plantillas de MegaLinter, lo que cuenta cada vez que actualice.

<details markdown="1"><summary>Bajo el capó: lo que ejecutó el agente</summary>

```text title="Lo que ejecutó el agente"
npx mega-linter-runner --install --no-prompt --flavor all --setup-ci gitHubActions \
  --setup-default-branch main --release beta --fix
npx mega-linter-runner@beta --native --prerun
```

`--install` escribe `.github/workflows/mega-linter.yml` y `.mega-linter.yml`, y `--release beta` hace
que ambos usen la beta. `--prerun` analiza el repositorio sin ejecutar ningún linter y propone los
linters adecuados para su máquina.

</details>

#### Lo que debería ver ahora

Archivos nuevos en su clon **(4)**: `.github/workflows/mega-linter.yml`, `.mega-linter.yml` y, normalmente,
`.cspell.json` y `.jscpd.json`.

![Claude Code carga la skill megalinter-setup, ejecuta el instalador con la release beta y luego enumera los archivos creados](../../_assets/annotated/agent/1-3-setup.png)

### 2. Decida qué se ejecuta en su máquina

Objetivo: una lista corta de linters rápidos en `NATIVE_LINTERS`.

#### Qué hacer

1. El agente muestra los linters propuestos para su máquina y los que se dejan a la CI, cada uno con un
   motivo **(1)**, y pregunta por los hooks de pre-commit **(2)**. Lea ambas listas.

    ![Claude Code muestra una tabla: los linters propuestos en nativo, los que se dejan a la CI y por qué, y luego las opciones de hooks](../../_assets/annotated/agent/1-3-native.png)
2. Acepte la propuesta. Si quiere entender un motivo, pregunte **(3)**:

    ```text title="Pídale a su agente"
    ¿Por qué SPELL_LYCHEE se deja a la CI y no se ejecuta en mi máquina?
    ```

    El agente responde a partir del análisis de su repositorio **(4)**:

    ![Claude Code explica que lychee comprueba enlaces por la red: es lento y se queda en la CI](../../_assets/annotated/agent/1-3-lychee.png)

#### Por qué

El modo nativo ejecuta los linters en su máquina sin Docker, en segundos. No sustituye a la CI: la CI
sigue ejecutando todos los linters, `NATIVE_LINTERS` solo indica cuáles se ejecutan en local. Los linters
lentos y los escáneres que leen todo el repositorio se quedan en la CI, donde nadie los espera. Ajustará
esta lista en el Laboratorio 2.2.

#### Lo que debería ver ahora

`.mega-linter.yml` contiene una lista `NATIVE_LINTERS`, y el agente informa de una primera ejecución
nativa, con errores: es lo esperado, el Laboratorio 1.4 se ocupa de ellos.

Algunos archivos ya están modificados (`git status` los muestra): `APPLY_FIXES: all` deja que los
formateadores y ruff corrijan lo que pueden durante esa primera ejecución, como un import sin usar o una
coma final. Conserve estos cambios: son correcciones reales y el Laboratorio 1.4 los commitea con los
demás.

### 3. Lea lo que se escribió

Objetivo: conocer su configuración, línea por línea.

#### Qué hacer

1. Pregunte **(1)**:

    ```text title="Pídale a su agente"
    Explíqueme .mega-linter.yml y el workflow de GitHub Actions que creó:
    qué hace cada ajuste, y qué versión y flavor de MegaLinter usará la CI.
    ```

#### Por qué

Usted será responsable de esta configuración. Las dos líneas más importantes son la versión (`beta` en
el workflow y en `MEGALINTER_VERSION`) y el flavor, que decide qué linters existen en la imagen de la CI.

#### Lo que debería ver ahora

El workflow usa `oxsecurity/megalinter@beta` (o un flavor como
`oxsecurity/megalinter/flavors/cupcake@beta`) **(2)**, y `.mega-linter.yml` define `MEGALINTER_VERSION: beta`
**(3)**.

![Claude Code lee ambos archivos, y luego explica la versión y el flavor que usa la CI y cada ajuste de .mega-linter.yml](../../_assets/annotated/agent/1-3-walkthrough.png)

### 4. Abra la pull request

Objetivo: la configuración en GitHub, con MegaLinter ejecutándose sobre ella.

#### Qué hacer

1. Envíe **(1)**:

    ```text title="Pídale a su agente"
    Haga commit de la configuración en la rama setup-megalinter, haga push y abra una pull request
    hacia main. Después avíseme cuando la comprobación de MegaLinter haya terminado, sin corregir nada.
    ```

    El agente hace commit **(2)**, abre la pull request **(3)**, espera la comprobación e informa de ella
    **(4)**:

    ![Claude Code hace commit, push, abre la pull request 1 y luego informa de que las dos ejecuciones de MegaLinter fallaron](../../_assets/annotated/agent/1-3-pr.png)

#### Por qué

La pull request es donde el equipo ve MegaLinter por primera vez. No la fusione todavía: estará en rojo,
y el Laboratorio 1.4 la pone en verde.

#### Lo que debería ver ahora

Una pull request en su fork, con una comprobación **MegaLinter** que termina en fallo, y un comentario de
MegaLinter **(5)** que enumera los linters que encontraron errores **(6)**.

![El comentario de MegaLinter en la pull request: MegaLinter analysis Error, y una tabla de linters con sus errores](../../_assets/annotated/web/pr-setup-error.png)

## Si algo sale mal

- **El agente instala la última versión publicada en lugar de la beta**: dígale "use MEGALINTER_VERSION
  beta y `oxsecurity/megalinter@beta`, el curso enseña v11"
- **La configuración nativa falla por falta de un runtime**: pida a su agente que ejecute el doctor de
  MegaLinter (`--doctor`) y que siga lo que indica, o que deje ese linter a la CI
- **uv falla con `invalid peer certificate: UnknownIssuer`**: la red de su empresa inspecciona el TLS, y
  uv no confía en su certificado. Añada `UV_NATIVE_TLS=true` a sus variables de entorno (uv usa entonces
  los certificados de su sistema), reinicie su agente y pídale que vuelva a ejecutar la configuración
  nativa
- **La comprobación de MegaLinter no arranca**: Actions está desactivado en su fork. Vea el paso 2 del
  Laboratorio 1.2

## Verifique su trabajo

La verificación lee su rama `main`: fusione primero en el Laboratorio 1.4, o ejecútela ahora para ver
lo que falta.

```text title="Pídale a su agente"
Verifique mi trabajo del Laboratorio 1.3 con la CLI del curso:
npx -y github:oxsecurity/megalinter-training check --lab 1.3
```

Ejecutada antes de fusionar, la verificación indica lo que falta **(1)**:

![Claude Code ejecuta la verificación del curso: el Laboratorio 1.3 aún no pasa, la configuración no está fusionada en main](../../_assets/annotated/agent/1-3-check.png)

## Para profundizar

- [Instalar en GitHub Actions](https://megalinter.io/latest/install-github/)
- [Modo nativo](https://megalinter.io/beta/install-native/) y [qué linters ejecutar de forma nativa](https://megalinter.io/beta/install-native/#which-linters-to-run-natively)
- [Flavors](https://megalinter.io/latest/flavors/): imágenes más pequeñas para menos lenguajes
