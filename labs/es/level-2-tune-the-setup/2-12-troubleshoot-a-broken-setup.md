---
id: lab-2-12
title: "Laboratorio 2.12 - Diagnostique una configuración rota"
description: "La pull request de un compañero rompe la configuración de MegaLinter. Averigüe por qué con su agente y repárela."
level: 2
lab: 12
lang: es
depends_on:
  variables: [EXTENDS, PYTHON_RUFF_CONFIG_FILE, LINTER_TIMEOUT_SECONDS]
  runner_options: []
  skills: [megalinter-check, megalinter-setup]
  linters: [PYTHON_RUFF]
  reporters: []
  ci: [gitHubActions]
  docs: [config-file, config-linters]
  hooks: []
screenshots:
  - annotated/agent/2-12-why
  - annotated/agent/2-12-fix
source_rev: "fc647c41b2e0"
---

# Laboratorio 2.12 - Diagnostique una configuración rota

Las configuraciones se rompen: una errata en una URL, un archivo de configuración del que nunca se hizo
commit. La habilidad consiste en leer el fallo, encontrar la causa y repararlo sin descartar la intención
del compañero.

## La situación

Kwame, cuyo equipo trabaja en otro repositorio de Patchwork, abre una pull request: "Ajusté nuestra
configuración de MegaLinter para que la CI sea más rápida, copiando lo que hacemos por nuestro lado. Debería
ser seguro." MegaLinter falla antes de analizar nada.

## Antes de empezar

- El Laboratorio 2.11 está terminado, y `main` está en verde

## Pasos

### 1. Reciba la pull request de Kwame

Objetivo: la pull request rota abierta en su fork.

#### Qué hacer

1. Envíe:

    ```text title="Pídale a su agente"
    Abra la pull request de Kwame del Laboratorio 2.12 con la CLI del curso:
    npx -y github:oxsecurity/megalinter-training teammate 2.12
    ```

#### Lo que debería ver ahora

Una pull request "Make MegaLinter faster on the CI" cuya comprobación de MegaLinter falla.

### 2. Diagnostique

Objetivo: las causas, identificadas, antes de cualquier cambio.

#### Qué hacer

1. Envíe:

    ```text title="Pídale a su agente"
    ¿Por qué falla MegaLinter en la pull request de Kwame? Compruebe cada ajuste en la
    documentación, y diga lo que Kwame probablemente quería hacer. No cambie nada todavía.
    ```

#### Por qué

El log de una configuración rota nombra el problema, pero no siempre de dónde viene. Preguntar qué quería
hacer Kwame preserva su intención: la corrección puede consistir en completar su cambio en lugar de revertirlo.

#### Lo que debería ver ahora

Dos problemas, y un cambio que vale la pena conservar:

- **`EXTENDS`** **(1)** carga una configuración desde una URL, y allí no hay nada: MegaLinter se detiene
  antes de que se ejecute ningún linter
- **`PYTHON_RUFF_CONFIG_FILE`** **(2)** nombra un archivo del que nunca se hizo commit. Este no hace
  fallar la ejecución: ruff usa sus propias reglas por defecto, y solo lo dice una advertencia en el log. Usted
  todavía no la ve, porque `EXTENDS` detiene MegaLinter antes
- **`LINTER_TIMEOUT_SECONDS: 180`** **(3)** es válido. No hace más rápido a ningún linter, pero ninguno puede
  retener la CI más de tres minutos: esta es la parte útil del cambio

![El diagnóstico del agente sobre la pull request de Kwame: la URL de EXTENDS devuelve 404, el archivo de configuración de ruff no existe, y el límite de tiempo es válido](../../_assets/annotated/agent/2-12-why.png)

### 3. Repare y fusione

Objetivo: la pull request de Kwame en verde, o sustituida por una que funcione.

#### Qué hacer

1. Decida qué conservar y luego envíe su decisión **(4)**. Por ejemplo:

    ```text title="Pídale a su agente"
    En la rama de Kwame, conserve el límite de tiempo, y elimine los dos ajustes que apuntan
    a archivos que no existen. Póngala en verde.
    ```

2. Fusiónela, y dígale a su agente: la he fusionado, vuelva a un main actualizado.

#### Por qué

`EXTENDS` es una buena idea en mal momento: una sola configuración compartida por varios repositorios.
Kwame escribió el enlace antes que el archivo. Usted la construye de verdad en el Laboratorio 3.1.

#### Lo que debería ver ahora

La pull request de Kwame fusionada, en verde, con su límite de tiempo. El agente indica lo que eliminó y
lo que conservó **(5)**. Si usted decide no conservar nada, cerrar la pull request con una nota para Kwame
también vale:

![El informe del agente tras reparar la rama de Kwame: los dos ajustes rotos eliminados, el límite de tiempo conservado](../../_assets/annotated/agent/2-12-fix.png)

## Si algo sale mal

- **El agente revierte todo el cambio**: funciona, pero pregunte primero qué quería Kwame. Una buena
  revisión conserva la parte útil
- **El agente crea en su lugar los archivos que faltan**: pregunte qué contendrían. Un archivo que nadie
  pidió, escrito para hacer desaparecer un error, es una cosa más que mantener

## Verifique su trabajo

```text title="Pídale a su agente"
Verifique mi trabajo del Laboratorio 2.12 con la CLI del curso:
npx -y github:oxsecurity/megalinter-training check --lab 2.12
```

## Para profundizar

- [Archivo de configuración](https://megalinter.io/latest/config-file/)
- [Configurar los linters](https://megalinter.io/latest/config-linters/)
