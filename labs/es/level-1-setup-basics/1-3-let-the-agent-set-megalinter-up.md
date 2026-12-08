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
  - annotated/agent/1-3-workflow-triggers
  - annotated/agent/1-3-workflow-step
  - annotated/agent/1-3-native
  - annotated/agent/1-3-lychee
  - annotated/agent/1-3-native-config
  - annotated/agent/1-3-walkthrough
  - annotated/agent/1-3-pr
  - annotated/agent/1-3-pr-report
  - annotated/web/pr-setup-error
  - annotated/agent/1-3-check
source_rev: "8f50b5a69cdf"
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
    Configure MegaLinter en este repositorio, con la versión beta: estoy aprendiendo v11.
    ```

2. La skill `megalinter-setup` **(2)** analiza el repositorio y luego ejecuta el instalador **(3)**. Le hace
   preguntas. Responda:
    - **Dónde se ejecuta MegaLinter**: **CI y nativo (recomendado)**
    - **Qué linters se ejecutan de forma nativa**: vaya al paso 2 antes de responder
    - **Hooks de pre-commit**: **Sin hooks**. Los configura en el Laboratorio 2.8
    - **Cómo ver MegaLinter en acción**, su última pregunta: **todavía no**. Lee los archivos en el paso 3
      y luego abre la pull request en el paso 4

    Elige el flavor según lo que encontró: para un repositorio que mezcla tantos lenguajes, `all`. Nunca
    hace commit ni push sin preguntarle.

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

Abra `.mega-linter.yml` junto al agente. Sus claves:

- **`MEGALINTER_FLAVOR: all`** **(5)**: la imagen de MegaLinter que usan las ejecuciones locales y los agentes de
  programación; `all` contiene todos los linters
- **`MEGALINTER_VERSION: beta`** **(6)**: la versión de MegaLinter de las ejecuciones locales, aquí la beta de v11
- **`APPLY_FIXES: all`** **(7)**: cada linter capaz de corregir sus hallazgos (formateadores, ruff, eslint...) los
  corrige durante la ejecución; `none` solo informa
- **`SHOW_ELAPSED_TIME: true`** **(8)**: el informe muestra cuánto tiempo tardó cada linter

![VS Code: los archivos nuevos en el Explorador, .mega-linter.yml abierto con sus claves, y Claude Code que carga la skill megalinter-setup y ejecuta el instalador con la beta](../../_assets/annotated/agent/1-3-setup.png)

Las claves de `.github/workflows/mega-linter.yml`:

- **`on: push` y `pull_request`** **(9)**: MegaLinter se ejecuta en cada push y en cada pull request hacia `main`
- **`APPLY_FIXES_EVENT: pull_request`** **(10)**: en la CI, las correcciones se aplican solo en las pull requests
- **`APPLY_FIXES_MODE: commit`** **(11)**: esas correcciones se commitean en la rama de la pull request; con
  `pull_request`, llegarían en una pull request aparte
- **`concurrency` con `cancel-in-progress: true`** **(12)**: un nuevo push cancela la ejecución del commit
  al que sustituye

![El workflow en VS Code: los disparadores push y pull_request, APPLY_FIXES_EVENT, APPLY_FIXES_MODE y concurrency](../../_assets/annotated/agent/1-3-workflow-triggers.png)

- **`VALIDATE_ALL_CODEBASE: true`** **(13)**, en el paso MegaLinter: cada ejecución analiza todo el
  repositorio, no solo los archivos modificados. El Laboratorio 2.9 lo cambia

![El paso MegaLinter del workflow en VS Code: uses oxsecurity/megalinter@beta, y VALIDATE_ALL_CODEBASE: true](../../_assets/annotated/agent/1-3-workflow-step.png)

`.cspell.json` contiene las palabras que cspell acepta y las rutas que omite, `.jscpd.json` el umbral de
copia y pega de jscpd y las rutas que omite.


### 2. Decida qué se ejecuta en su máquina

Objetivo: una lista corta de linters rápidos en `NATIVE_LINTERS`.

#### Qué hacer

1. El agente muestra los linters propuestos para su máquina y los que se dejan a la CI, cada uno con un
   motivo **(1)**, y pregunta por los hooks de pre-commit **(2)**. Lea ambas listas.

    ![Claude Code hace dos preguntas: los linters propuestos en nativo y los que se dejan a la CI, y luego los hooks](../../_assets/annotated/agent/1-3-native.png)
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

`.mega-linter.yml` contiene una lista `NATIVE_LINTERS` **(5)**, y el agente informa de una primera
ejecución nativa, con errores: es lo esperado, el Laboratorio 1.4 se ocupa de ellos.

![La lista NATIVE_LINTERS al final de .mega-linter.yml en VS Code](../../_assets/annotated/agent/1-3-native-config.png)

**`NATIVE_LINTERS`** enumera claves de linters, como `PYTHON_RUFF` o `BASH_SHELLCHECK`: los linters que
`mega-linter-runner --native` ejecuta en su máquina, sin Docker. La CI ignora esta lista y sigue
ejecutando todos los linters activos. Una clave de linter es siempre `<DESCRIPTOR>_<LINTER>`, el nombre
que muestra el informe y el prefijo de todas las variables de ese linter.

Algunos archivos pueden estar ya modificados (`git status` los muestra): `APPLY_FIXES: all` deja que los
formateadores y ruff corrijan lo que pueden durante esa primera ejecución, como un import sin usar o una
coma final. Conserve estos cambios: son correcciones reales y el Laboratorio 1.4 los commitea con los
demás.

### 3. Lea lo que se escribió

Objetivo: conocer su configuración, línea por línea.

#### Qué hacer

1. Pregunte **(1)**:

    ```text title="Pídale a su agente"
    Explíqueme los archivos que creó. ¿Qué versión de MegaLinter usará la CI?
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
    Abra una pull request con los archivos de configuración, sin cambiarlos. Avíseme cuando la
    comprobación de MegaLinter haya terminado. No corrija todavía los errores de lint, y deje mis
    otros cambios sin commit.
    ```

    El agente hace commit en una rama nueva **(2)** y abre la pull request **(3)**. Un subagente vigila la
    comprobación, para que los largos logs de la CI queden fuera de su conversación. Los archivos que la
    primera ejecución nativa corrigió quedan sin commit en su clon: el Lab 1.4 los commitea con las demás
    correcciones.

    Si el agente pregunta si desactivar primero el auto-fix en CI, deje los archivos sin cambios: MegaLinter
    solo hace commit de sus correcciones en una pull request cuando su ejecución pasa, y esta falla.

    ![Claude Code hace commit en una rama nueva, abre la pull request y luego confía la vigilancia de la CI al subagente megalinter-watcher](../../_assets/annotated/agent/1-3-pr.png)

    Cuando la comprobación termina, el agente informa de ella **(4)**: cada linter en error, su número de errores y lo que encontró:

    ![Claude Code informa de que la comprobación de MegaLinter falló, con una tabla de los linters en error y lo que encontró cada uno](../../_assets/annotated/agent/1-3-pr-report.png)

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
Verifique mi trabajo del Laboratorio 1.3:
npx -y github:oxsecurity/megalinter-training check --lab 1.3
```

Ejecutada antes de fusionar, la verificación indica lo que falta **(1)**:

![Claude Code ejecuta la verificación del curso: el Laboratorio 1.3 aún no pasa, la configuración no está fusionada en main](../../_assets/annotated/agent/1-3-check.png)

## Para profundizar

- [Instalar en GitHub Actions](https://megalinter.io/latest/install-github/)
- [Modo nativo](https://megalinter.io/beta/install-native/) y [qué linters ejecutar de forma nativa](https://megalinter.io/beta/install-native/#which-linters-to-run-natively)
- [Flavors](https://megalinter.io/latest/flavors/): imágenes más pequeñas para menos lenguajes
