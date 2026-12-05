---
id: lab-2-6
title: "Laboratorio 2.6 - Deje que MegaLinter corrija por usted"
description: "Active APPLY_FIXES para que MegaLinter haga commit de las correcciones de formato en sus pull requests."
level: 2
lab: 6
lang: es
depends_on:
  variables: [APPLY_FIXES, APPLY_FIXES_EVENT, APPLY_FIXES_MODE]
  runner_options: [--fix]
  skills: [megalinter-setup]
  linters: [PYTHON_BLACK, BASH_SHFMT]
  reporters: []
  ci: [gitHubActions]
  docs: [config-apply-fixes]
  hooks: []
source_rev: 222b7e0275b5
---

# Laboratorio 2.6 - Deje que MegaLinter corrija por usted

El formato es trabajo para una máquina. Con `APPLY_FIXES`, MegaLinter ejecuta los formateadores en modo
corrección y hace commit del resultado en la pull request, para que nadie dedique una revisión a la
indentación.

## La situación

Tomás alinea su Python a mano, Aiko lo escribe en líneas largas. Cada revisión se convierte en una discusión
de estilo. Maya quiere que decidan los formateadores, en la CI, para todos.

## Antes de empezar

- El Laboratorio 2.5 está terminado: el trabajo de los compañeros de equipo está en `main`, en verde

## Pasos

### 1. Compruebe cómo están configuradas las correcciones

Objetivo: saber si MegaLinter aplica correcciones, cuándo y cómo.

#### Qué hacer

1. Envíe:

    ```text title="Pídale a su agente"
    En nuestra configuración de MegaLinter, ¿está activado APPLY_FIXES? Explique
    APPLY_FIXES, APPLY_FIXES_EVENT y APPLY_FIXES_MODE tal como están definidos en el
    workflow, y si el paso de checkout permite a MegaLinter hacer push.
    ```

#### Por qué

Puede que el instalador del Laboratorio 1.3 ya haya activado las correcciones (su opción `--fix`). Tres
ajustes deciden el comportamiento: qué linters corrigen (`all` o una lista), en qué evento
(`pull_request`, `push` o `all`), y cómo (`commit` hace push a la rama, `pull_request` abre una aparte).
Hacer push necesita `persist-credentials: true` en el paso de checkout.

#### Lo que debería ver ahora

Una respuesta que nombra los tres valores. Si `APPLY_FIXES` vale `none`, continúe con el paso 2; si no,
pase directamente al paso 3.

### 2. Active las correcciones

Objetivo: las correcciones de formato confirmadas con commit en las pull requests.

#### Qué hacer

1. Envíe:

    ```text title="Pídale a su agente"
    Use la skill megalinter-setup para activar APPLY_FIXES para todos los linters, en las
    pull requests, en modo commit, incluido el ajuste de checkout que necesita. Abra una
    pull request con el cambio y vigílela hasta que esté en verde; luego yo la fusionaré.
    ```

2. Fusione la pull request cuando esté en verde.

#### Por qué

El modo `commit` mantiene la corrección en la misma pull request: el autor la ve y la trae a su copia
local antes de continuar.

#### Lo que debería ver ahora

`APPLY_FIXES: all` y `APPLY_FIXES_MODE: commit` en el workflow, fusionados en `main`.

### 3. Vea cómo MegaLinter corrige una pull request

Objetivo: un commit de corrección hecho por MegaLinter, fusionado.

#### Qué hacer

1. Envíe:

    ```text title="Pídale a su agente"
    En una rama nueva, añada un pequeño helper de Python en api/patchwork/format.py que
    formatee el título de una pull request, escrito con espacios incoherentes, comillas
    simples y una línea muy larga, a propósito. No ejecute los formateadores en local. Haga push, abra una
    pull request y avíseme cuando MegaLinter haya hecho push de un commit en ella.
    ```

2. Abra la pull request: aparece un commit de MegaLinter, con las correcciones.
3. GitHub no inicia workflows con un commit enviado por un workflow. Pida a su agente que traiga la rama
   y haga push de un commit vacío, para que MegaLinter verifique el código corregido:

    ```text title="Pídale a su agente"
    Traiga el commit de corrección del que MegaLinter hizo push, luego haga push de un
    commit vacío para volver a iniciar las comprobaciones, y vigílelas hasta que estén en
    verde.
    ```

4. Fusione la pull request.

#### Por qué

El commit del que MegaLinter hace push usa el token propio del workflow, y GitHub nunca permite que ese
token inicie otro workflow: así evita los bucles. Un commit más de su parte inicia la comprobación sobre
el código corregido.

#### Lo que debería ver ahora

En la pull request fusionada, un commit "[MegaLinter] Apply linters fixes" seguido de su commit vacío, y
una comprobación en verde.

## Si algo sale mal

- **MegaLinter reporta correcciones pero no hace push de nada**: el paso de checkout todavía tiene
  `persist-credentials: false`, o al workflow le falta `contents: write`
- **El commit del bot y su siguiente push entran en conflicto**: traiga los cambios antes de hacer push,
  el bot modificó los archivos

## Verifique su trabajo

```text title="Pídale a su agente"
Verifique mi trabajo del Laboratorio 2.6 con la CLI del curso:
npx -y github:oxsecurity/megalinter-training check --lab 2.6
```

## Para profundizar

- [Aplicar correcciones](https://megalinter.io/latest/config-apply-fixes/)
