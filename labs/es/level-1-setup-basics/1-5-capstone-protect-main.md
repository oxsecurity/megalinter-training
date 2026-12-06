---
id: lab-1-5
title: "Laboratorio 1.5 - Proyecto final: proteja main y entregue una funcionalidad en verde"
description: "Exija la comprobación de MegaLinter en main y luego entregue una pequeña funcionalidad mediante una pull request en verde."
level: 1
lab: 5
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
  - annotated/agent/1-5-feature-native
  - annotated/agent/1-5-feature
  - annotated/web/pr-feature-merged
  - annotated/web/pr-mergebox-red
  - annotated/agent/1-5-claim
  - annotated/web/claim-form
source_rev: "1e0cb78b286a"
---

# Laboratorio 1.5 - Proyecto final: proteja main y entregue una funcionalidad en verde

Una comprobación que nadie está obligado a pasar es una sugerencia. Este laboratorio convierte MegaLinter
en una barrera en `main` y luego demuestra que funciona con un cambio real, de la petición a la fusión.

## La situación

Maya pide una pequeña funcionalidad: la API debe aceptar el número de revisores que sugerir, en lugar de
siempre tres. Antes de escribirla, usted se asegura de que ningún cambio llegue a `main` sin MegaLinter.

## Antes de empezar

- El Laboratorio 1.4 está terminado: `main` tiene la configuración de MegaLinter y está en verde

## Pasos

### 1. Exija la comprobación de MegaLinter en main

Objetivo: GitHub se niega a fusionar una pull request cuya comprobación de MegaLinter falló.

#### Qué hacer

1. En su fork, abra **Settings** **(1)**, luego **Rulesets** **(2)** en la barra lateral (bajo **Rules** en
   algunas cuentas), y haga clic en **New ruleset** **(3)** y después en **New branch ruleset** **(4)**.

    ![Los ajustes Rulesets del fork, con el menú New ruleset abierto en New branch ruleset](../../_assets/annotated/web/rulesets.png)

2. Llámelo `main` **(5)**, ponga **Enforcement status** en **Active** **(6)** y, en **Target branches**, haga
   clic en **Add target** **(7)** y elija **Include default branch**.

    ![El formulario del nuevo ruleset de rama: el nombre main, el estado Active y la rama por defecto como destino](../../_assets/annotated/web/ruleset-new.png)

3. Marque **Require status checks to pass** **(8)**, haga clic en **Add checks** **(9)**, escriba `MegaLinter` y
   selecciónelo **(10)**.

    ![Require status checks to pass marcado, y la lista Add checks que propone MegaLinter para la búsqueda MegaLinter](../../_assets/annotated/web/ruleset-checks.png)

4. Haga clic en **Create**.

#### Por qué

Un ruleset es la forma en que un equipo dice "esta comprobación es la barrera". Funciona igual para
usted, para sus compañeros y para sus agentes. La comprobación se identifica por su nombre, `MegaLinter`,
que es el nombre del job en su workflow.

#### Lo que debería ver ahora

**Settings**, **Rulesets** muestra `main` como Active.

### 2. Entregue la funcionalidad con su agente

Objetivo: una funcionalidad fusionada mediante una pull request en verde.

#### Qué hacer

1. Envíe **(1)**:

    ```text title="Pídale a su agente"
    Haga que la API de Patchwork acepte un número opcional de revisores que sugerir (3 por defecto),
    con un test. Compruébelo con MegaLinter en mi máquina, entréguelo en una pull request, y avíseme
    cuando MegaLinter esté en verde.
    ```

    El agente escribe el cambio y su test, y luego ejecuta la comprobación nativa con un subagente de
    ejecución **(2)**:

    ![Claude Code escribe el cambio y sus tests, y luego ejecuta MegaLinter en nativo con un subagente de ejecución](../../_assets/annotated/agent/1-5-feature-native.png)

    Abre la pull request, y un subagente de vigilancia sigue la CI hasta que el agente la anuncia en verde
    **(3)**, con la deuda aceptada sin cambios **(4)**:

    ![VS Code muestra el nuevo parámetro count de scoring.py junto al informe de Claude Code: MegaLinter en verde en la pull request, la deuda sin cambios](../../_assets/annotated/agent/1-5-feature.png)

2. Cuando la comprobación esté en verde, fusione la pull request.

#### Por qué

Este es el ciclo que usará cada día: el agente escribe, la verificación nativa responde en segundos, la
CI lo confirma con todos los linters, y el ruleset garantiza que nada se salte el último paso. La deuda
que aceptó en el Laboratorio 1.4 tampoco puede crecer: un error más en un linter con umbral hace fallar
la comprobación.

#### Lo que debería ver ahora

La pull request fusionada **(5)** con una comprobación **MegaLinter** en verde. Con una comprobación en rojo,
el ruleset marca la comprobación **MegaLinter** como **Required** **(6)** y el botón **Merge pull request** se
queda gris **(7)**.

![La pull request de la funcionalidad, marcada Merged](../../_assets/annotated/web/pr-feature-merged.png)

![El bloque de fusión de una pull request con una comprobación MegaLinter fallida marcada Required, y un botón Merge pull request gris](../../_assets/annotated/web/pr-mergebox-red.png)

## Ha terminado el Nivel 1

Configuró MegaLinter en la CI y en modo nativo con su agente, alcanzó una base en verde sin ocultar
nada, aceptó el resto como una deuda que no puede crecer, e hizo de MegaLinter la barrera de `main`. El
Nivel 2 salda esa deuda.

## Si algo sale mal

- **`MegaLinter` no aparece en Add checks**: GitHub solo propone comprobaciones que se ejecutaron en los
  últimos días. Haga push de cualquier commit a una pull request para que se ejecute y vuelva a intentarlo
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

![Claude Code ejecuta el comando claim, que muestra el enlace del formulario de reclamación](../../_assets/annotated/agent/1-5-claim.png)

Abra el enlace, elija **Level 1** **(3)** en la lista, añada la URL de su perfil de LinkedIn **(4)** si quiere
la insignia en él, marque la casilla bajo **About the badge** **(5)**, y haga clic en **Create** **(6)**. La
auditoría responde en el issue en pocos minutos.

![El formulario de reclamación de insignia en GitHub: la lista de niveles, su fork, la URL de LinkedIn, la casilla About the badge y Create](../../_assets/annotated/web/claim-form.png)

## Para profundizar

- [Acerca de los rulesets](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets)
