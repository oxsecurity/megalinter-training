---
id: lab-2-10
title: "Laboratorio 2.10 - Proyecto final: un compañero de equipo añade un nuevo lenguaje"
description: "Un compañero de equipo añade un servicio en Go. Prepare MegaLinter para él y fusiónelo en verde, sin ocultar ningún problema."
level: 2
lab: 10
lang: es
depends_on:
  variables: [NATIVE_LINTERS, DISABLE_LINTERS]
  runner_options: [--native-setup]
  skills: [megalinter-check, megalinter-fix, megalinter-setup#native-mode]
  linters: [GO_GOLANGCI_LINT, GO_REVIVE]
  reporters: [GitHubComment]
  ci: [gitHubActions]
  docs: [config-linters]
  hooks: [megalinter-native-incremental]
source_rev: 8a4e4c184d2b
---

# Laboratorio 2.10 - Proyecto final: un compañero de equipo añade un nuevo lenguaje

Ravi, del equipo de plataforma, añade a Patchwork un notificador en Go: el primer código Go del
repositorio. Este proyecto final usa todo lo del Nivel 2, por su cuenta: leer el informe, corregir,
configurar, decidir lo que se ejecuta en local y fusionar en verde.

## La situación

"El equipo de plataforma necesita que el resumen se ejecute en nuestro contenedor más pequeño, así que
lo escribí en Go. Es el primer código Go de este repositorio: ¿está MegaLinter preparado?", pregunta
Ravi en su pull request.

## Antes de empezar

- Los Laboratorios 2.1 a 2.9 están terminados

## Pasos

### 1. Reciba la pull request de Ravi

Objetivo: la pull request de Go abierta en su fork.

#### Qué hacer

1. Envíe:

    ```text title="Pídale a su agente"
    Abra la pull request de Ravi:
    npx -y github:oxsecurity/megalinter-training teammate 2.10
    ```

#### Lo que debería ver ahora

Una pull request "Add the daily digest notifier (Go)" con una comprobación de MegaLinter en curso.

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
    - los últimos umbrales del Laboratorio 1.4 han desaparecido, o cada uno que queda tiene su motivo y el
      recuento actual más uno (los hallazgos de hadolint y jscpd del Nivel 1 son buenos candidatos para
      terminarlos ahora)
    - la comprobación de MegaLinter está en verde y la pull request está fusionada

#### Por qué

Un nuevo lenguaje es donde las configuraciones se deterioran: lo fácil es desactivar sus linters "por
ahora", o aceptar sus hallazgos como deuda el primer día. Se aplican todos los hábitos de este nivel:
leer el informe, clasificar los hallazgos, corregir lo que es real, configurar lo que no encaja, mantener
rápida la verificación local, y dejar menos deuda de la que encontró.

#### Lo que debería ver ahora

La pull request de Ravi fusionada, con una comprobación **MegaLinter** en verde, y linters de Go en
`NATIVE_LINTERS`.

Las claves que hay que leer:

- **`GO_GOLANGCI_LINT`** (y `GO_REVIVE` si está activo) añadido a `NATIVE_LINTERS`: Go también se
  comprueba en su máquina
- **`.golangci.yml`**, si el agente configura golangci-lint: cada regla que desactiva, con un comentario
- ningún **`GO_..._DISABLE_ERRORS_IF_LESS_THAN`**, y menos umbrales o ninguno que quede del Laboratorio 1.4

## Ha terminado el Nivel 2

Ajustó lo que se ejecuta y dónde, excluyó lo que no es suyo, configuró en lugar de desactivar, trató los
secretos y las dependencias vulnerables, dejó que MegaLinter corrigiera el formato, envió los informes
adonde la gente mira e hizo que la respuesta fuera rápida: en el commit y en la CI. Y la deuda que
aceptó en el Nivel 1 está saldada.

## Si algo sale mal

- **revive pide un comentario en un nombre exportado**: escriba uno que empiece por el nombre, como
  hace la documentación de Go. Haga el nombre no exportado solo si ningún otro paquete lo usa
- **Un hallazgo sobre un error no comprobado parece inútil**: decida si el error puede realmente
  ignorarse y luego trátelo explícitamente en el código, que es la manera de hacerlo en Go

## Verifique su trabajo

```text title="Pídale a su agente"
Verifique mi trabajo del Nivel 2:
npx -y github:oxsecurity/megalinter-training check --level 2
```

Después, reclame su insignia **MegaLinter Setup Expert**:

```text title="Pídale a su agente"
Deme el enlace para reclamar mi insignia del Nivel 2:
npx -y github:oxsecurity/megalinter-training claim --level 2
```

## Para profundizar

- [golangci-lint en MegaLinter](https://megalinter.io/latest/descriptors/go_golangci_lint/)
- [revive en MegaLinter](https://megalinter.io/latest/descriptors/go_revive/)
