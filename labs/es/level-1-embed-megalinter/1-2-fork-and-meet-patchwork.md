---
id: lab-1-2
title: "Laboratorio 1.2 - Haga un fork del curso y conozca Patchwork"
description: "Haga un fork del curso, deje que su agente convierta el fork en el repositorio de Patchwork y vea lo que dejó el hackathon."
level: 1
lab: 2
lang: es
depends_on:
  variables: []
  runner_options: []
  skills: []
  linters: []
  reporters: []
  ci: [gitHubActions]
  docs: []
  hooks: []
screenshots:
  - annotated/web/fork-create
  - annotated/web/fork-home
  - annotated/web/fork-actions-banner
  - annotated/web/fork-actions
  - annotated/agent/1-2-init
  - annotated/web/fork-after-init
  - annotated/agent/1-2-tour
  - annotated/agent/1-2-check
source_rev: "68a51e2b052f"
---

# Laboratorio 1.2 - Haga un fork del curso y conozca Patchwork

Su trabajo se hace en su propia copia pública de este curso. Este laboratorio la crea, y su agente la
convierte en el repositorio de Patchwork: la aplicación, sus tests en la CI y sus instrucciones para
agentes de programación, todavía sin MegaLinter.

## La situación

El código del hackathon nunca se pensó para durar. El equipo de Maya ya trabaja en él con agentes de
programación: un agente escribe el cambio, una pull request ejecuta los tests, alguien fusiona. Los tests
pasan, y las 48 horas sin dormir todavía se notan en todo el código. Usted empieza con una copia que es suya.

## Antes de empezar

- El Laboratorio 1.1 está terminado: su agente, la CLI de GitHub y el plugin de MegaLinter están instalados

## Pasos

### 1. Haga un fork del curso

Objetivo: tener su propia copia del curso en GitHub.

#### Qué hacer

1. Abra [github.com/oxsecurity/megalinter-training/fork](https://github.com/oxsecurity/megalinter-training/fork).
2. Elija su propia cuenta como propietario **(1)**, mantenga el nombre `megalinter-training` **(2)**, y luego
   haga clic en **Create fork** **(3)**.

    ![La página Create a new fork de GitHub: la lista de propietarios, el nombre del repositorio y el botón Create fork](../../_assets/annotated/web/fork-create.png)

#### Por qué

El fork es público, en su cuenta: ahí es donde mira la auditoría de las insignias y donde GitHub Actions
se ejecuta gratis. Mantenga su nombre: los comandos del curso y la auditoría lo esperan.

#### Lo que debería ver ahora

`https://github.com/<your-login>/megalinter-training` **(4)**, con "forked from oxsecurity/megalinter-training"
**(5)** bajo su nombre.

![La página del fork en GitHub: su nombre, y forked from oxsecurity/megalinter-training debajo](../../_assets/annotated/web/fork-home.png)

### 2. Active Actions en su fork

Objetivo: permitir que los workflows se ejecuten en su fork.

#### Qué hacer

1. En su fork, abra la pestaña **Actions** **(1)**.
2. Haga clic en **I understand my workflows, go ahead and enable them** **(2)**.

    ![La pestaña Actions de un fork nuevo: los workflows no se ejecutan, y el botón I understand my workflows, go ahead and enable them](../../_assets/annotated/web/fork-actions-banner.png)

#### Por qué

GitHub desactiva Actions en cada fork nuevo hasta que su propietario diga lo contrario, y ningún comando
puede hacerlo por usted. MegaLinter se ejecuta en GitHub Actions a partir del Laboratorio 1.3.

#### Lo que debería ver ahora

La pestaña Actions muestra los workflows del curso **(3)** en lugar del aviso.

![La pestaña Actions del fork, con los workflows del curso en la barra lateral](../../_assets/annotated/web/fork-actions.png)

### 3. Deje que su agente convierta el fork en Patchwork

Objetivo: una rama `main` que contenga solo Patchwork, con el curso apartado.

#### Qué hacer

1. Abra su agente en la carpeta donde guarda sus proyectos.
2. Envíele esto **(1)**:

    ```text title="Pídale a su agente"
    Clone mi fork de megalinter-training (está en mi cuenta de GitHub), entre en él
    y ejecute el init del curso: npx -y github:oxsecurity/megalinter-training init
    ```

    El agente encuentra su fork, lo clona **(2)** y ejecuta `init` **(3)**. Si Actions sigue desactivado,
    `init` lo indica y espera el botón del paso 2:

    ![Claude Code en VS Code clona el fork, ejecuta init en el clon y resume las ramas main y course](../../_assets/annotated/agent/1-2-init.png)

3. Si el agente pide ejecutar comandos `git`, `gh` o `npx`, acepte: es lo que necesita.

#### Por qué

Los archivos del curso estorbarían: MegaLinter los analizaría y su configuración se mezclaría con el
curso. `init` renombra la rama `main` de su fork a `course`, crea una nueva `main` a partir del estado
inicial de Patchwork y la convierte en la rama por defecto. Ya no necesitará la rama `course`.

<details markdown="1"><summary>Bajo el capó: lo que ejecutó el agente</summary>

```text title="Lo que ejecutó el agente"
gh repo clone <your-login>/megalinter-training
cd megalinter-training
npx -y github:oxsecurity/megalinter-training init
```

`init` renombra `main` a `course` mediante la API de GitHub, escribe los archivos de Patchwork como su nueva
`main`, hace push de ella, la define como rama por defecto y la selecciona en su clon.

</details>

#### Lo que debería ver ahora

La página de su fork muestra el README de Patchwork, con las carpetas `api`, `web`, `scripts`, `config` y `db`
**(5)**. El menú de ramas **(4)** muestra `main` y `course`.

![El fork después de init: la rama main contiene las carpetas api, config, db, scripts y web](../../_assets/annotated/web/fork-after-init.png)

### 4. Conozca Patchwork

Objetivo: conocer el código, y cómo llega hoy un cambio a `main`.

#### Qué hacer

1. Pida a su agente un recorrido **(1)**:

    ```text title="Pídale a su agente"
    Deme un breve recorrido por este repositorio: qué contiene, y cómo llega un cambio
    a main.
    ```

#### Por qué

Patchwork mezcla Python, TypeScript, shell, un Dockerfile, SQL, YAML, JSON y Markdown: un solo linter
pasaría por alto la mayor parte, y es justo el caso que cubre MegaLinter.

También tiene el proceso de entrega al que usted añadirá MegaLinter:

- **`.github/workflows/tests.yml`** ejecuta los tests en cada pull request
- **`AGENTS.md`** indica a los agentes de programación cómo trabajar aquí: en una rama, con un test,
  mediante una pull request
- **`CLAUDE.md`** y **`GEMINI.md`** remiten a Claude Code y Gemini CLI a `AGENTS.md`, ya que cada uno busca
  su propio archivo. Las reglas se escriben una sola vez

#### Lo que debería ver ahora

Un resumen que nombra al menos Python, TypeScript y shell **(2)**, y luego el camino a `main`: una rama,
una pull request, los tests **(3)**. Nada comprueba la calidad ni la seguridad del código.

![Claude Code describe las carpetas y los lenguajes de Patchwork, y luego cómo llega un cambio a main](../../_assets/annotated/agent/1-2-tour.png)

## Si algo sale mal

- **`init` espera a Actions**: se saltó el paso 2. Haga clic en el botón de la pestaña Actions de su fork;
  `init` lo detecta en menos de 15 segundos
- **"is not a fork of oxsecurity/megalinter-training"**: creó un repositorio nuevo en lugar de un fork.
  Elimínelo y vuelva a hacer un fork desde el enlace del paso 1
- **Ya tenía un fork de un intento anterior**: `init` indica que ya está hecho y solo actualiza su clon.
  Para empezar de nuevo, elimine el fork en GitHub y vuelva a hacer un fork

## Verifique su trabajo

```text title="Pídale a su agente"
Verifique mi trabajo del Laboratorio 1.2 con la CLI del curso:
npx -y github:oxsecurity/megalinter-training check --lab 1.2
```

La verificación confirma que su fork contiene Patchwork en `main` **(1)**:

![Claude Code ejecuta la verificación del curso: el Laboratorio 1.2 pasa](../../_assets/annotated/agent/1-2-check.png)

## Para profundizar

- [Bifurcar un repositorio](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/working-with-forks/fork-a-repo) en la documentación de GitHub
