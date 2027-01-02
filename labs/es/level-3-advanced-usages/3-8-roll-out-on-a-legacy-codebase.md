---
id: lab-3-8
title: "Laboratorio 3.8 - Despliegue en un código heredado sin bloquear al equipo"
description: "Lleve MegaLinter a un servicio antiguo: los errores nuevos bloquean, los antiguos disminuyen pull request tras pull request."
level: 3
lab: 8
lang: es
depends_on:
  variables: [VALIDATE_ALL_CODEBASE, DISABLE_ERRORS_LINTERS, EXTENDS]
  runner_options: [--install]
  skills: [megalinter-setup, megalinter-check, megalinter-fix]
  linters: []
  reporters: []
  ci: [gitHubActions]
  docs: [install-github, config-variables]
  hooks: []
screenshots:
  - annotated/agent/3-8-setup
  - annotated/web/legacy-debt
  - annotated/agent/3-8-pay
source_rev: "35452e59830b"
---

# Laboratorio 3.8 - Despliegue en un código heredado sin bloquear al equipo

Una primera ejecución de MegaLinter sobre código antiguo encuentra cientos de errores. Activarlo como
comprobación bloqueante detiene al equipo durante semanas; activarlo como simple aviso no cambia nada.
Este laboratorio no hace ninguna de las dos cosas: los linters que ya están limpios bloquean de inmediato,
y la deuda de los demás se salda de uno en uno.

!!! info "Cuándo lo necesita"

    Cuando MegaLinter llega a un código antiguo que un equipo cambia cada día, y la línea base en verde del
    Laboratorio 1.4 está fuera de alcance.

## La situación

El equipo de plataforma de Ravi es responsable de `reviewer-stats`, un servicio más antiguo que Patchwork
que calcula cuánto tiempo esperan las pull requests una revisión. Patchwork lee sus cifras. Ravi: "Inclúyalo,
pero mi equipo entrega cada día. Nada puede bloquearnos durante semanas."

## Antes de empezar

- El Laboratorio 3.1 está terminado: la configuración compartida existe

## Pasos

### 1. Cree el repositorio

Objetivo: `megalinter-training-legacy` en GitHub con el código de reviewer-stats.

#### Qué hacer

1. Envíe:

    ```text title="Pídale a su agente"
    Junto a mi clon de Patchwork, genere el proyecto heredado con la CLI del curso
    (npx -y github:oxsecurity/megalinter-training scaffold legacy megalinter-training-legacy)
    y publíquelo como repositorio público de GitHub.
    ```

#### Lo que debería ver ahora

`https://github.com/<you>/megalinter-training-legacy` con `stats/`, `scripts/`, `reports/` y `docs/`.

### 2. Configúrelo en modo de despliegue progresivo

Objetivo: MegaLinter activo, nada bloqueante todavía, el código nuevo cumple el estándar.

#### Qué hacer

1. Envíe:

    ```text title="Pídale a su agente"
    Configure MegaLinter en megalinter-training-legacy con la versión beta, extendiendo
    nuestro mega-linter-base.yml compartido, como despliegue progresivo: las pull requests
    analizan sus cambios, main analiza todo, y los linters que fallan hoy van a
    DISABLE_ERRORS_LINTERS como "legacy debt, remove when fixed".
    ```

2. La skill `megalinter-setup` puede preguntarle, o decidirlo a partir de su prompt:
    - **Qué linters que fallan pasan a la deuda**: **todos**, también los linters de seguridad. Siguen
      informando, y son los primeros que hay que saldar
    - **Dónde se ejecuta MegaLinter**: **Solo CI**. Los hooks nativos llegan con el proyecto final,
      Laboratorio 3.9
    - **Insignia de MegaLinter en el README**: **Sin insignia**, como en el Laboratorio 1.3
    - **Crear una pull request o ejecutar MegaLinter en local**: **Crear una pull request**
    - **Cómo encontrar los linters que fallan**, si no puede ejecutar MegaLinter con Docker: **con una ejecución de
      CI de todo el repositorio, mediante un commit temporal** que revierte después

3. Fusiónela cuando esté en verde.

#### Por qué

Dos ajustes funcionan juntos. `VALIDATE_ALL_CODEBASE` en false en las pull requests significa que un
cambio se verifica en los archivos que toca: un error nuevo en un archivo modificado se reporta.
`DISABLE_ERRORS_LINTERS` mantiene los linters en ejecución y reportando, pero sus errores no hacen fallar
la ejecución. La lista es la deuda, por escrito; cada entrada eliminada es deuda pagada.

En el Laboratorio 1.4, ningún hallazgo de seguridad se aceptaba como deuda: Patchwork tenía pocos, y usted
los corrigió. Un servicio legacy puede tener demasiados para corregirlos antes de su primera ejecución.
Aquí siguen visibles, y son los primeros que usted paga.

#### Lo que debería ver ahora

Una pull request fusionada; `DISABLE_ERRORS_LINTERS` enumera los linters con deuda **(1)**, bajo su
comentario. El agente advierte que hay linters de seguridad entre ellos **(2)**: siguen informando, y son
los primeros que hay que saldar.

![VS Code muestra el DISABLE_ERRORS_LINTERS del servicio legacy, junto a la advertencia del agente sobre los linters de seguridad de la lista](../../_assets/annotated/agent/3-8-setup.png)

El comentario de MegaLinter muestra un éxito con warnings **(3)**: los linters con deuda informan sus
errores como warnings, no como errores **(4)**.

![El comentario de MegaLinter de la pull request de configuración del servicio legacy: éxito con warnings, betterleaks, checkov, devskim, trivy y cspell informan errores sin hacer fallar](../../_assets/annotated/web/legacy-debt.png)

### 3. Salde la deuda de un linter

Objetivo: la lista con una entrada menos.

#### Qué hacer

1. Envíe:

    ```text title="Pídale a su agente"
    La he fusionado. En una nueva pull request en megalinter-training-legacy, corrija el
    linter de DISABLE_ERRORS_LINTERS con menos errores, quítelo de la lista, y póngala en
    verde.
    ```

2. Fusiónela.

#### Por qué

Ese es el ritmo del despliegue: un linter cada vez, una pull request por linter, lo bastante pequeña para
revisarla. La lista disminuye, y un linter eliminado de ella nunca puede retroceder, porque vuelve a bloquear.

#### Lo que debería ver ahora

La segunda pull request fusionada, y `DISABLE_ERRORS_LINTERS` con una entrada menos. Tras su prompt
**(5)**, el agente corrige los archivos de ese linter, aquí los scripts para shellcheck, el suyo puede
ser otro **(6)**, dice lo que cambió **(7)** y el único comportamiento que cambia con ello **(8)**:

![VS Code muestra scripts/nightly.sh tras las correcciones de shellcheck, junto a la lista de cambios del agente y el comportamiento que conviene conocer](../../_assets/annotated/agent/3-8-pay.png)

## Si algo sale mal

- **El agente sube la corrección a la rama de la pull request de configuración, ya fusionada**: ninguna
  pull request la lleva. Pida una nueva pull request desde `main`
- **El último commit, "[MegaLinter] Apply linters fixes", espera una aprobación o no tiene ninguna
  comprobación**: como en el Laboratorio 2.7, pida a su agente que lo traiga y haga push de un commit vacío
- **Las dos ejecuciones están en verde y el check MegaLinter del code scanning de GitHub está en rojo**: señala los
  errores de los archivos que agregó la configuración, incluso los de un linter en deuda. Pídale a su agente que
  corrija esos, a menudo palabras que faltan en `.cspell.json`
- **El modo diff no analiza nada**: el checkout debe recuperar el historial (`fetch-depth: 0`)
- **El agente quiere corregirlo todo a la vez**: niéguese; un diff de 300 líneas en todo un servicio es la
  revisión que nadie hace bien

## Verifique su trabajo

```text title="Pídale a su agente"
Verifique mi trabajo del Laboratorio 3.8 con la CLI del curso:
npx -y github:oxsecurity/megalinter-training check --lab 3.8
```

## Para profundizar

- [DISABLE_ERRORS_LINTERS y las demás variables comunes](https://megalinter.io/latest/config-variables/)
