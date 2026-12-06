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
source_rev: ee09628fe84a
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
    ¿Nuestra configuración de MegaLinter aplica correcciones, y puede hacer push de ellas
    a una pull request?
    ```

#### Por qué

Puede que el instalador del Laboratorio 1.3 ya haya activado las correcciones (su opción `--fix`). Tres
ajustes deciden el comportamiento: qué linters corrigen (`all` o una lista), en qué evento
(`pull_request`, `push` o `all`), y cómo (`commit` hace push a la rama, `pull_request` abre una aparte).
Hacer push necesita `persist-credentials: true` en el paso de checkout.

#### Lo que debería ver ahora

Una respuesta que nombra los tres valores y el ajuste de checkout. Con el `--fix` del instalador del
Laboratorio 1.3, normalmente ya valen `all`, `pull_request` y `commit`, con `persist-credentials: true`:
pase directamente al paso 3. Si `APPLY_FIXES` vale `none`, continúe con el paso 2.

### 2. Active las correcciones

Objetivo: las correcciones de formato confirmadas con commit en las pull requests.

#### Qué hacer

1. Envíe:

    ```text title="Pídale a su agente"
    Haga que MegaLinter haga commit de sus correcciones en las pull requests. Abra una pull
    request con el cambio, y avíseme cuando esté en verde.
    ```

2. Fusione la pull request cuando esté en verde.

#### Por qué

El modo `commit` mantiene la corrección en la misma pull request: el autor la ve y la trae a su copia
local antes de continuar.

#### Lo que debería ver ahora

`APPLY_FIXES: all` y `APPLY_FIXES_MODE: commit` en el workflow, fusionados en `main`.

Las claves del workflow:

- **`APPLY_FIXES: all`**: cada linter capaz de corregir sus hallazgos los corrige durante la ejecución de
  la CI
- **`APPLY_FIXES_EVENT: pull_request`**: las correcciones se aplican en las pull requests, nunca en un
  push a `main`
- **`APPLY_FIXES_MODE: commit`**: MegaLinter commitea las correcciones en la rama de la pull request
- **`persist-credentials: true`** en el paso de checkout: conserva el token en el clon, para que
  MegaLinter pueda hacer push de ese commit
- **`contents: write`** en los `permissions` del job: permite a ese token hacer push al repositorio

### 3. Vea cómo MegaLinter corrige una pull request

Objetivo: un commit de corrección hecho por MegaLinter, fusionado.

#### Qué hacer

1. Envíe:

    ```text title="Pídale a su agente"
    En una rama nueva, añada a propósito un helper de Python mal formateado en
    api/patchwork/format.py, sin ejecutar los formateadores. Abra una pull request y
    vigílela hasta que esté en verde.
    ```

2. Abra la pull request: MegaLinter hace push de un commit "[MegaLinter] Apply linters fixes" con las
   correcciones. El agente, que vigila con la skill `megalinter-check`, lo trae y vuelve a hacer push de él
   como "🤖 [MegaLinter] Apply linters fixes", para que las comprobaciones se ejecuten sobre el código
   corregido.
3. Fusione la pull request cuando esté en verde.

#### Por qué

El commit del que MegaLinter hace push usa el token propio del workflow, y GitHub nunca permite que ese
token inicie otro workflow: así evita los bucles. Volver a hacer push del mismo commit a su nombre inicia
la comprobación. La skill modifica su mensaje con 🤖 y hace push con `--force-with-lease`: el único caso
en que las skills de MegaLinter reescriben un commit, y solo uno que hizo MegaLinter.

#### Lo que debería ver ahora

En la pull request fusionada, un commit "🤖 [MegaLinter] Apply linters fixes" cuyo autor es
megalinter-bot, y una comprobación en verde.

### 4. Elimine los umbrales de los formateadores

Objetivo: ningún umbral en un linter que corrige sus propios hallazgos.

#### Qué hacer

1. Envíe:

    ```text title="Pídale a su agente"
    Elimine los umbrales de MegaLinter de los linters que corrigen sus propios hallazgos,
    en una pull request.
    ```

#### Por qué

Con `APPLY_FIXES`, un formateador corrige lo que encuentra antes de contar: black, shfmt, prettier,
sqlfluff o markdownlint no tienen nada que aceptar como deuda. Un umbral sobre ellos solo oculta el día
en que aparece un hallazgo que no pueden corregir.

#### Lo que debería ver ahora

Una pull request que elimina las líneas `_DISABLE_ERRORS_IF_LESS_THAN` de los formateadores, o una
respuesta que indica que no queda ninguna.

**`MARKDOWN_MARKDOWNLINT_DISABLE_ERRORS_IF_LESS_THAN`** eliminado, por ejemplo: markdownlint corrige lo
que puede antes de contar, así que un hallazgo que no puede corregir hace fallar la ejecución de
inmediato.

## Si algo sale mal

- **MegaLinter reporta correcciones pero no hace push de nada**: el paso de checkout todavía tiene
  `persist-credentials: false`, o al workflow le falta `contents: write`
- **El commit del bot y su siguiente push entran en conflicto**: traiga los cambios antes de hacer push,
  el bot modificó los archivos
- **El agente hace push de un commit vacío en lugar del commit 🤖**: también funciona, también inicia las
  comprobaciones

## Verifique su trabajo

```text title="Pídale a su agente"
Verifique mi trabajo del Laboratorio 2.6:
npx -y github:oxsecurity/megalinter-training check --lab 2.6
```

## Para profundizar

- [Aplicar correcciones](https://megalinter.io/latest/config-apply-fixes/)
