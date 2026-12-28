---
id: lab-2-13
title: "Laboratorio 2.13 - Proyecto final: un compañero de equipo añade un nuevo lenguaje"
description: "Un compañero de equipo añade un servicio en Go. Prepare MegaLinter para él y fusiónelo en verde, sin ocultar ningún problema."
level: 2
lab: 13
lang: es
depends_on:
  variables: [NATIVE_LINTERS, DISABLE_LINTERS]
  runner_options: [--native-setup]
  skills: [megalinter-check, megalinter-fix, megalinter-setup#native-mode]
  linters: [GO_GOLANGCI_LINT, GO_REVIVE]
  reporters: [GitHubComment]
  ci: [gitHubActions]
  docs: [config-linters]
  hooks: []
screenshots:
  - annotated/web/pr-go-errors
  - annotated/agent/2-13-fixes
  - annotated/web/pr-go-green
  - annotated/agent/2-13-claim
  - annotated/web/claim-form-2
source_rev: "469854c84715"
---

# Laboratorio 2.13 - Proyecto final: un compañero de equipo añade un nuevo lenguaje

Ravi, del equipo de plataforma, añade a Patchwork un notificador en Go: el primer código Go del
repositorio. Este proyecto final usa todo lo del Nivel 2, por su cuenta: leer el informe, corregir,
configurar, decidir lo que se ejecuta en local y fusionar en verde.

## La situación

"El equipo de plataforma necesita que el resumen se ejecute en nuestro contenedor más pequeño, así que
lo escribí en Go. Es el primer código Go de este repositorio: ¿está MegaLinter preparado?", pregunta
Ravi en su pull request.

## Antes de empezar

- Los Laboratorios 2.1 a 2.12 están terminados

## Pasos

### 1. Reciba la pull request de Ravi

Objetivo: la pull request de Go abierta en su fork.

#### Qué hacer

1. Envíe:

    ```text title="Pídale a su agente"
    Abra la pull request de Ravi:
    npx -y github:oxsecurity/megalinter-training teammate 2.13
    ```

#### Lo que debería ver ahora

Una pull request "Add the daily digest notifier (Go)" con una comprobación de MegaLinter en curso. Su
comentario **(1)** muestra lo que aporta Ravi: golangci-lint **(2)** y revive **(3)** informan sobre el
código Go, y osv-scanner **(4)** sobre las vulnerabilidades de la versión de Go que pide su `go.mod`.

![El primer comentario de MegaLinter de la pull request de Ravi: golangci-lint, revive y osv-scanner en error](../../_assets/annotated/web/pr-go-errors.png)

### 2. Póngala en verde, a su manera

Objetivo: el servicio Go fusionado con una comprobación en verde, sin ningún problema oculto.

#### Qué hacer

1. Trabaje con su agente en la rama de la pull request. Esta vez, usted decide los prompts. Lo que tiene
   que cumplirse al final:
    - cada hallazgo de Go de golangci-lint y revive está corregido, o justificado con un motivo
    - los linters de Go no están desactivados
    - los linters de Go que son lo bastante rápidos se ejecutan en su máquina (`NATIVE_LINTERS`), de
      modo que el hook del Laboratorio 2.8 también cubre Go
    - ningún hallazgo de Go se acepta como deuda: ningún umbral para un linter de Go
    - la deuda del Laboratorio 1.4 está saldada: no queda ningún `_DISABLE_ERRORS_IF_LESS_THAN`, y los
      hallazgos que aceptaba están corregidos (los hallazgos de hadolint y jscpd del Nivel 1 son buenos
      candidatos para terminarlos ahora). Solo `SPELL_LYCHEE` puede quedar en `DISABLE_ERRORS_LINTERS`, con
      su motivo: su recuento cambia sin ningún cambio en su código
    - la comprobación de MegaLinter está en verde y la pull request está fusionada

#### Por qué

Un nuevo lenguaje es donde las configuraciones se deterioran: lo fácil es desactivar sus linters "por
ahora", o aceptar sus hallazgos como deuda el primer día. Se aplican todos los hábitos de este nivel:
leer el informe, clasificar los hallazgos, corregir lo que es real, configurar lo que no encaja, mantener
rápida la verificación local, y dejar menos deuda de la que encontró.

#### Lo que debería ver ahora

Por ejemplo, con este prompt:

```text title="Pídale a su agente"
Ponga en verde la pull request de Ravi y luego fusiónela. Corrija o justifique cada
hallazgo de Go, mantenga activos los linters de Go, ejecute en local solo los linters
de Go rápidos y no deje ningún umbral.
```

El agente corrige cada hallazgo y explica cómo, uno por uno **(5)**: la corrección del hallazgo de
golangci-lint también repara un error que no nombraba, un cuerpo de petición que nunca se enviaba.
Añade `GO_REVIVE` a `NATIVE_LINTERS` **(6)**, y explica por qué golangci-lint se queda en la CI en esta
máquina **(7)**. También puede dejar que MegaLinter instale un Go reciente para su propio uso, y ejecutar
los dos linters de Go en local.

![VS Code muestra NATIVE_LINTERS con GO_REVIVE añadido, junto a la lista del agente con las correcciones de Go](../../_assets/annotated/agent/2-13-fixes.png)

La pull request de Ravi fusionada, con una comprobación **MegaLinter** en verde **(8)**: los dos linters
de Go están activos **(9)**.

![El comentario de MegaLinter en verde de la pull request de Ravi, con golangci-lint y revive incluidos](../../_assets/annotated/web/pr-go-green.png)

Las claves que hay que leer:

- **`GO_REVIVE`** añadido a `NATIVE_LINTERS`: Go también se comprueba en su máquina.
  **`GO_GOLANGCI_LINT`** se le une cuando su máquina tiene un Go al menos tan reciente como aquel con el
  que se construye golangci-lint, o cuando MegaLinter instala uno en `~/.megalinter/runtimes`
- **`.golangci.yml`**, si el agente configura golangci-lint: cada regla que desactiva, con un comentario
- no queda ningún **`_DISABLE_ERRORS_IF_LESS_THAN`**, ni para Go ni para otro linter: el primer error de
  cada linter, salvo lychee, vuelve a hacer fallar la ejecución, excepto los formateadores, que informan
  como advertencias lo que no pueden corregir

## Ha terminado el Nivel 2

Ajustó lo que se ejecuta y dónde, excluyó lo que no es suyo, configuró en lugar de desactivar, trató los
secretos y las dependencias vulnerables, dejó que MegaLinter corrigiera el formato, comprobó cada commit,
envió los informes adonde la gente mira, añadió sugerencias de IA, automatizó las actualizaciones y reparó
una configuración rota. Y la deuda que aceptó en el Nivel 1 está saldada.

Esta configuración está completa para un repositorio. El Nivel 3 muestra lo que MegaLinter ofrece más allá.

## Si algo sale mal

- **`NATIVE_LINTERS` solo contiene los linters de Go**: `--native-setup` reemplaza toda la lista, y su log
  nombra los linters que quitó. Pida a su agente que los vuelva a poner
- **revive pide un comentario en un nombre exportado**: escriba uno que empiece por el nombre, como
  hace la documentación de Go. Haga el nombre no exportado solo si ningún otro paquete lo usa
- **golangci-lint falla en su máquina y pasa en la CI**: carga los paquetes con su Go, que es más
  antiguo que el que pide `go.mod`. Instale un Go reciente, deje que MegaLinter instale uno
  para su propio uso (`NATIVE_INSTALL_RUNTIMES=auto`), o mantenga golangci-lint solo en la CI
- **La comprobación del Lab 2.2 vuelve a fallar**: su agente añadió osv-scanner a `NATIVE_LINTERS`, porque
  también informa sobre la versión de Go. Analiza todo el repositorio: pida a su agente que lo deje a la CI
- **Un hallazgo sobre un error no comprobado parece inútil**: decida si el error puede realmente
  ignorarse y luego trátelo explícitamente en el código, que es la manera de hacerlo en Go

## Verifique su trabajo

```text title="Pídale a su agente"
Verifique mi trabajo del Nivel 2:
npx -y github:oxsecurity/megalinter-training check --level 2
```

Cuando todos los laboratorios pasen, reclame su insignia **MegaLinter Setup Expert** **(11)**:

```text title="Pídale a su agente"
Deme el enlace para reclamar mi insignia del Nivel 2:
npx -y github:oxsecurity/megalinter-training claim --level 2
```

El agente le da el enlace del formulario de reclamación **(12)**:

![Claude Code ejecuta el comando claim, que muestra el enlace del formulario de reclamación del Nivel 2](../../_assets/annotated/agent/2-13-claim.png)

Abra el enlace, elija **Level 2** **(13)** en la lista (una reclamación del Nivel 2 verifica también el
Nivel 1), añada la URL de su perfil de LinkedIn **(14)** si quiere la insignia en él, marque la casilla bajo
**About the badge** **(15)**, y haga clic en **Create** **(16)**. La auditoría responde en el issue en
pocos minutos.

![El formulario de reclamación de insignia en GitHub con Level 2 elegido: la lista de niveles, su fork, la URL de LinkedIn, la casilla About the badge y Create](../../_assets/annotated/web/claim-form-2.png)

## Para profundizar

- [golangci-lint en MegaLinter](https://megalinter.io/latest/descriptors/go_golangci_lint/)
- [revive en MegaLinter](https://megalinter.io/latest/descriptors/go_revive/)
