---
id: lab-2-7
title: "Laboratorio 2.7 - Deje que MegaLinter corrija por usted"
description: "Active APPLY_FIXES para que MegaLinter haga commit de las correcciones de formato en sus pull requests."
level: 2
lab: 7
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
screenshots:
  - annotated/agent/2-7-check
  - annotated/web/pr-fix-commits
  - annotated/agent/2-7-none
source_rev: "439d01ae8a1f"
---

# Laboratorio 2.7 - Deje que MegaLinter corrija por usted

El formato es trabajo para una máquina. Con `APPLY_FIXES`, MegaLinter ejecuta los formateadores en modo
corrección y hace commit del resultado en la pull request, para que nadie dedique una revisión a la
indentación.

## La situación

Tomás alinea su Python a mano, Aiko lo escribe en líneas largas. Cada revisión se convierte en una discusión
de estilo. Maya quiere que decidan los formateadores, en la CI, para todos.

## Antes de empezar

- El Laboratorio 2.6 está terminado

## Pasos

### 1. Compruebe cómo están configuradas las correcciones

Objetivo: saber si MegaLinter aplica correcciones, cuándo y cómo.

#### Qué hacer

1. Envíe **(1)**:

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

Una respuesta que nombra los tres valores **(2)**, y que dice que el commit de corrección no vuelve a
ejecutar los checks **(3)**. El workflow permite al job empujar: `contents: write` **(4)** y
`persist-credentials: true` **(5)**. Con el `--fix` del
instalador del Laboratorio 1.3, normalmente ya valen `all`, `pull_request` y `commit`: pase directamente
al paso 3. Si `APPLY_FIXES` vale `none`, continúe con el paso 2.

![VS Code muestra el workflow de MegaLinter con sus permisos y su paso de checkout, junto a la respuesta del agente sobre los ajustes de corrección](../../_assets/annotated/agent/2-7-check.png)

### 2. Active las correcciones

Objetivo: las correcciones de formato confirmadas con commit en las pull requests.

#### Qué hacer

Omita este paso si la respuesta del paso 1 dice que las correcciones ya están activas: sin nada que activar, un
agente puede relajar el workflow, que entonces hace commit de correcciones aunque queden errores.

1. Envíe:

    ```text title="Pídale a su agente"
    Haga que MegaLinter haga commit de sus correcciones en las pull requests. Abra una pull
    request con el cambio, y avíseme cuando esté en verde.
    ```

2. Fusione la pull request cuando esté en verde, y dígale a su agente: la he fusionado, vuelva a un main
   actualizado.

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
    api/patchwork/format.py. No lo compruebe en mi máquina: quiero ver cómo lo corrige
    la CI. Abra una pull request y vigílela hasta que esté en verde.
    ```

2. Abra la pull request, pestaña **Commits**: después de su commit **(6)**, MegaLinter hace push de un
   commit "[MegaLinter] Apply linters fixes" con las correcciones **(7)**. Ninguna comprobación se ejecuta
   sobre él. El agente, que vigila con la skill `megalinter-check`, lo trae y hace push de un commit vacío
   **(8)**, para que las comprobaciones se ejecuten sobre el código corregido.

    ![Los commits de la pull request: el helper mal formateado, los dos commits de corrección de MegaLinter sin comprobaciones, y los commits vacíos con sus comprobaciones superadas](../../_assets/annotated/web/pr-fix-commits.png)

3. Fusione la pull request cuando esté en verde, y dígale a su agente: la he fusionado, vuelva a un main
   actualizado.

#### Por qué

El prompt suspende la regla de `AGENTS.md`: con ella, su agente formatearía el archivo antes de que la CI
lo viera.

El commit del que MegaLinter hace push usa el token propio del workflow, y GitHub nunca permite que ese
token inicie otro workflow: así evita los bucles. Un push a su nombre inicia las comprobaciones: la skill
hace push de un commit vacío, y nunca reescribe el commit que hizo MegaLinter.

#### Lo que debería ver ahora

En la pull request fusionada, un commit "[MegaLinter] Apply linters fixes" confirmado por megalinter-bot,
y una comprobación en verde en el commit siguiente.

### 4. Elimine los umbrales de los formateadores

Objetivo: ningún umbral en un linter que corrige sus propios hallazgos.

#### Qué hacer

1. Envíe:

    ```text title="Pídale a su agente"
    Elimine los umbrales de MegaLinter de los linters que corrigen sus propios hallazgos,
    en una pull request.
    ```

2. Si el agente abrió una pull request, fusiónela cuando esté en verde, y dígale a su agente: la he
   fusionado, vuelva a un main actualizado.

#### Por qué

Con `APPLY_FIXES`, un formateador corrige lo que encuentra antes de contar: black, shfmt, prettier o
markdownlint no tienen nada que aceptar como deuda. Lo que un formateador no puede corregir, MegaLinter
lo informa por defecto como advertencia (`FORMATTERS_DISABLE_ERRORS: true`): un umbral sobre él no
cambia nada hoy, y solo oculta el día en que los formateadores pasen a bloquear.

#### Lo que debería ver ahora

Una pull request que elimina las líneas `_DISABLE_ERRORS_IF_LESS_THAN` de los formateadores, o una
respuesta que indica que no queda ninguna **(9)**: el Laboratorio 2.4 los eliminó todos **(10)**.

![Claude Code responde que no queda ningún umbral, todos eliminados por las correcciones del Laboratorio 2.4](../../_assets/annotated/agent/2-7-none.png)

**`MARKDOWN_MARKDOWNLINT_DISABLE_ERRORS_IF_LESS_THAN`** eliminado, por ejemplo: markdownlint corrige lo
que puede antes de contar, e informa el resto como advertencias. **`FORMATTERS_DISABLE_ERRORS: false`**
hace que los formateadores bloqueen, como los demás linters.

## Si algo sale mal

- **La primera ejecución falla y MegaLinter no hace push de ningún commit de corrección**: el workflow solo
  hace commit de las correcciones cuando la ejecución pasa. Aquí flake8 y ruff encontraron una variable
  llamada `l`, que ningún formateador corrige: una vez renombrada por el agente, la siguiente ejecución pasó
  e hizo push de las correcciones
- **El agente informa del commit de corrección sin comprobaciones, o de comprobaciones que esperan una aprobación
  (`action_required`), y se detiene**: no las apruebe. Pídale que traiga el
  commit y haga push de un commit vacío. MegaLinter puede hacer push de un segundo commit de corrección,
  cuando un formateador cambia lo que otro corrigió: la misma respuesta
- **MegaLinter reporta correcciones pero no hace push de nada**: el paso de checkout todavía tiene
  `persist-credentials: false`, o al workflow le falta `contents: write`
- **El commit del bot y su siguiente push entran en conflicto**: traiga los cambios antes de hacer push,
  el bot modificó los archivos
- **Ninguna comprobación se ejecutó sobre el commit de corrección, y el agente no dice nada**: haga push
  usted mismo de un commit vacío (`git commit --allow-empty`), o vuelva a ejecutar el workflow desde la
  pestaña **Actions**

## Verifique su trabajo

```text title="Pídale a su agente"
Verifique mi trabajo del Laboratorio 2.7:
npx -y github:oxsecurity/megalinter-training check --lab 2.7
```

## Para profundizar

- [Aplicar correcciones](https://megalinter.io/latest/config-apply-fixes/)
