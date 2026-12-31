---
id: lab-1-6
title: "Laboratorio 1.6 - Proyecto final: proteja main y entregue una funcionalidad en verde"
description: "Exija las comprobaciones MegaLinter y Tests en main, y vea cómo un agente entrega una pequeña funcionalidad que comprobó por sí mismo."
level: 1
lab: 6
lang: es
depends_on:
  variables: []
  runner_options: [--native]
  skills: [megalinter-check, megalinter-fix]
  linters: []
  reporters: [GitHubComment]
  ci: [gitHubActions]
  docs: [install-github]
  hooks: []
screenshots:
  - annotated/web/rulesets
  - annotated/web/ruleset-new
  - annotated/web/ruleset-checks
  - annotated/agent/1-6-feature-native
  - annotated/agent/1-6-feature
  - annotated/web/pr-feature-comment
  - annotated/web/pr-feature-merged
  - annotated/web/pr-mergebox-red
  - annotated/agent/1-6-claim
  - annotated/web/claim-form
source_rev: "88b695c57f9e"
---

# Laboratorio 1.6 - Proyecto final: proteja main y entregue una funcionalidad en verde

Una comprobación que nadie está obligado a pasar es una sugerencia. Este laboratorio convierte MegaLinter
en una barrera en `main` y luego ejecuta todo el proceso con un cambio real: usted pide una funcionalidad,
y el agente la comprueba con MegaLinter sin que se lo digan.

## La situación

Maya pide una pequeña funcionalidad: la API debe aceptar el número de revisores que sugerir, en lugar de
siempre tres. Antes de escribirla, usted se asegura de que ningún cambio llegue a `main` sin MegaLinter.

## Antes de empezar

- El Laboratorio 1.5 está terminado: `AGENTS.md` pide a los agentes que comprueben su trabajo con
  MegaLinter, y `main` está en verde

## Pasos

### 1. Exija las comprobaciones en main

Objetivo: GitHub se niega a fusionar una pull request cuyos tests o cuya comprobación de MegaLinter fallaron.

#### Qué hacer

1. En su fork, abra **Settings** **(1)**, luego **Rulesets** **(2)** en la barra lateral (bajo **Rules** en
   algunas cuentas), y haga clic en **New ruleset** **(3)** y después en **New branch ruleset** **(4)**.

    ![Los ajustes Rulesets del fork, con el menú New ruleset abierto en New branch ruleset](../../_assets/annotated/web/rulesets.png)

2. Llámelo `main` **(5)**, ponga **Enforcement status** en **Active** **(6)** y, en **Target branches**, haga
   clic en **Add target** **(7)** y elija **Include default branch**.

    ![El formulario del nuevo ruleset de rama: el nombre main, el estado Active y la rama por defecto como destino](../../_assets/annotated/web/ruleset-new.png)

3. Marque **Require status checks to pass** **(8)**, haga clic en **Add checks** **(9)**, escriba `MegaLinter` y
   selecciónelo **(10)**. Haga lo mismo con `Tests`.

    ![Require status checks to pass marcado, y la lista Add checks que propone MegaLinter para la búsqueda MegaLinter](../../_assets/annotated/web/ruleset-checks.png)

4. Haga clic en **Create**. GitHub puede pedirle antes que confirme su acceso, con su contraseña, un código o su
   teléfono.

#### Por qué

Un ruleset es la forma en que un equipo dice "esta comprobación es la barrera". Funciona igual para
usted, para sus compañeros y para sus agentes. Una comprobación se identifica por su nombre, que es el
nombre de su job en el workflow.

#### Lo que debería ver ahora

**Settings**, **Rulesets** muestra `main` como Active.

### 2. Entregue la funcionalidad con su agente

Objetivo: una funcionalidad que el agente comprueba por sí mismo, hasta una pull request en verde.

#### Qué hacer

1. Inicie una **sesión nueva** de su agente en el clon: lee `AGENTS.md` cuando empieza una sesión.
2. Envíe **(1)**. La petición no menciona MegaLinter:

    ```text title="Pídale a su agente"
    Haga que la API de Patchwork acepte un número opcional de revisores que sugerir
    (3 por defecto), con un test. Entréguelo en una pull request.
    ```

    El agente escribe el cambio y su test, y luego ejecuta MegaLinter en su máquina **(2)**, porque
    `AGENTS.md` lo pide:

    ![Claude Code dice que los tests pasan y que ahora toca MegaLinter, lo ejecuta en nativo, y luego comprueba si los errores vienen de sus archivos](../../_assets/annotated/agent/1-6-feature-native.png)

    Abre la pull request e informa de lo que comprobó **(3)**, y luego de lo que queda de la deuda aceptada
    **(4)**. Si no esperó a la CI, pídale que le avise cuando las comprobaciones estén en verde:

    ![VS Code muestra el nuevo parámetro count de scoring.py junto al informe de Claude Code: el cambio, su test, los errores que corrigió y la deuda aceptada que queda](../../_assets/annotated/agent/1-6-feature.png)

#### Por qué

Usted pidió una funcionalidad, no una comprobación: la pidió el repositorio. Todos los agentes del equipo
hacen ahora lo mismo, sea cual sea su marca y quien escriba el prompt.

#### Lo que debería ver ahora

Una pull request con el cambio y su test y, en la sesión de su agente, una ejecución de MegaLinter antes de
la pull request.

### 3. Revise y fusione

Objetivo: decidir solo a partir de la pull request, como hace un revisor.

#### Qué hacer

1. Abra la pull request y lea el comentario de MegaLinter: el veredicto **(5)**, y luego los linters con
   una deuda aceptada **(6)**.

    ![El comentario de MegaLinter de la pull request de la funcionalidad: Success with warnings, y un linter por debajo de su máximo de errores](../../_assets/annotated/web/pr-feature-comment.png)

2. Cuando ambas comprobaciones estén en verde, fusione la pull request, y dígale a su agente: la he fusionado,
   vuelva a un main actualizado.

#### Por qué

Este es el proceso que usará cada día: el agente escribe, la verificación nativa responde en segundos, la
CI lo confirma con todos los linters, el comentario informa al revisor, y el ruleset garantiza que nada se
salte el último paso. La deuda del Laboratorio 1.4 tampoco puede crecer: un error más en un linter con
umbral hace fallar la comprobación.

#### Lo que debería ver ahora

La pull request fusionada **(7)** con las comprobaciones **Tests** y **MegaLinter** en verde. Con una
comprobación en rojo, el ruleset marca la comprobación **MegaLinter** como **Required** **(8)** y el botón
**Merge pull request** se queda gris **(9)**.

![La pull request de la funcionalidad, marcada Merged](../../_assets/annotated/web/pr-feature-merged.png)

![El bloque de fusión de una pull request con una comprobación MegaLinter fallida marcada Required, y un botón Merge pull request gris](../../_assets/annotated/web/pr-mergebox-red.png)

## Ha terminado el Nivel 1

MegaLinter forma parte de cómo se entrega Patchwork. Los agentes comprueban su trabajo en la máquina, cada
pull request muestra el resultado al equipo, y `main` solo acepta verde. No se oculta nada: el resto queda
anotado como una deuda que no puede crecer. El Nivel 2 salda esa deuda y ajusta la configuración.

## Si algo sale mal

- **El agente no ejecutó MegaLinter antes de la pull request**: compruebe que inició una sesión nueva y que
  `AGENTS.md` está fusionado en la rama desde la que trabaja. Luego pregunte "¿siguió AGENTS.md?"
- **`MegaLinter` o `Tests` no aparece en Add checks**: GitHub solo propone comprobaciones que se ejecutaron en
  los últimos días. Haga push de cualquier commit a una pull request para que se ejecute y vuelva a intentarlo
- **El botón Merge pull request está en verde aunque MegaLinter falló**: el ruleset no está Active, o apunta a
  otra rama

## Verifique su trabajo

```text title="Pídale a su agente"
Verifique mi trabajo del Nivel 1:
npx -y github:oxsecurity/megalinter-training check --level 1
```

Cuando todos los laboratorios pasen, reclame su insignia **MegaLinter Setup Basics** **(1)**:

```text title="Pídale a su agente"
Deme el enlace para reclamar mi insignia del Nivel 1:
npx -y github:oxsecurity/megalinter-training claim --level 1
```

El agente le da el enlace del formulario de reclamación **(2)**:

![Claude Code ejecuta el comando claim, que muestra el enlace del formulario de reclamación](../../_assets/annotated/agent/1-6-claim.png)

Abra el enlace, elija **Level 1** **(3)** en la lista, añada la URL de su perfil de LinkedIn **(4)** si quiere
la insignia en él, marque la casilla bajo **About the badge** **(5)**, y haga clic en **Create** **(6)**. La
auditoría responde en el issue en pocos minutos.

![El formulario de reclamación de insignia en GitHub: la lista de niveles, su fork, la URL de LinkedIn, la casilla About the badge y Create](../../_assets/annotated/web/claim-form.png)

## Para profundizar

- [Acerca de los rulesets](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets)
