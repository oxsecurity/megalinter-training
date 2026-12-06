---
id: lab-3-10
title: "Laboratorio 3.10 - Diagnostique una configuración rota"
description: "La pull request de un compañero rompe la configuración de MegaLinter. Averigüe por qué con su agente y repárela."
level: 3
lab: 10
lang: es
depends_on:
  variables: [EXTENDS, PYTHON_RUFF_CONFIG_FILE]
  runner_options: []
  skills: [megalinter-check, megalinter-setup]
  linters: [PYTHON_RUFF]
  reporters: []
  ci: [gitHubActions]
  docs: [config-file, config-linters]
  hooks: []
source_rev: 1cbaded4bd58
---

# Laboratorio 3.10 - Diagnostique una configuración rota

Las configuraciones se rompen: una errata en una URL, un archivo de configuración del que nunca se hizo
commit. La habilidad consiste en leer el fallo, encontrar la causa y repararlo sin descartar la intención
del compañero.

## La situación

Kwame abre una pull request en Patchwork: "Ajusté nuestra configuración de MegaLinter para que la CI sea
más rápida, copiando lo que hacemos en la CLI. Debería ser seguro." MegaLinter falla antes de analizar nada.

## Antes de empezar

- El Laboratorio 3.1 está terminado: Patchwork extiende la configuración compartida

## Pasos

### 1. Reciba la pull request de Kwame

Objetivo: la pull request rota abierta en su fork.

#### Qué hacer

1. Envíe:

    ```text title="Pídale a su agente"
    Abra la pull request de Kwame del Laboratorio 3.10 con la CLI del curso:
    npx -y github:oxsecurity/megalinter-training teammate 3.10
    ```

#### Lo que debería ver ahora

Una pull request "Make MegaLinter faster on the CI" cuya comprobación de MegaLinter falla.

### 2. Diagnostique

Objetivo: las causas, identificadas, antes de cualquier cambio.

#### Qué hacer

1. Envíe:

    ```text title="Pídale a su agente"
    ¿Por qué falla MegaLinter en la pull request de Kwame? Nombre cada causa y lo que
    Kwame probablemente quería hacer. No cambie nada todavía.
    ```

#### Por qué

El log de una configuración rota nombra el problema, pero no siempre de dónde viene. Preguntar qué quería
hacer Kwame preserva su intención: la corrección puede consistir en completar su cambio en lugar de revertirlo.

#### Lo que debería ver ahora

Dos causas: `EXTENDS` apunta a un archivo que no existe en el repositorio de configuración, y
`PYTHON_RUFF_CONFIG_FILE` nombra un archivo de configuración del que nunca se hizo commit.

### 3. Repare y fusione

Objetivo: la pull request de Kwame en verde, o sustituida por una que funcione.

#### Qué hacer

1. Decida con su agente: restaure la URL de la configuración compartida, y añada la configuración de ruff
   que Kwame quería compartir o elimine esa línea. Luego:

    ```text title="Pídale a su agente"
    Repare la rama de Kwame como decidimos, y póngala en verde.
    ```

2. Fusiónela.

#### Lo que debería ver ahora

La pull request de Kwame fusionada, en verde, y `main` sigue extendiendo la configuración compartida.

## Si algo sale mal

- **El agente revierte todo el cambio**: funciona, pero pregunte primero qué quería Kwame. Una buena
  revisión conserva la parte útil
- **MegaLinter sigue fallando después de la reparación**: la configuración se lee desde `main` del
  repositorio de configuración. Compruebe que la URL se carga en su navegador

## Verifique su trabajo

```text title="Pídale a su agente"
Verifique mi trabajo del Laboratorio 3.10 con la CLI del curso:
npx -y github:oxsecurity/megalinter-training check --lab 3.10
```

## Para profundizar

- [Archivo de configuración](https://megalinter.io/latest/config-file/)
- [Configurar los linters](https://megalinter.io/latest/config-linters/)
