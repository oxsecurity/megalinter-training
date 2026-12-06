---
id: lab-2-7
title: "Laboratorio 2.7 - Informes donde usted mira"
description: "Envíe los resultados de MegaLinter a la pestaña Security de GitHub con SARIF, y a sus pull requests como comentario."
level: 2
lab: 7
lang: es
depends_on:
  variables: [SARIF_REPORTER, GITHUB_COMMENT_REPORTER]
  runner_options: []
  skills: [megalinter-setup]
  linters: []
  reporters: [Sarif, GitHubComment]
  ci: [gitHubActions]
  docs: [reporters]
  hooks: []
screenshots:
  - annotated/web/pr-sarif-files
source_rev: "1cfa1e29d496"
---

# Laboratorio 2.7 - Informes donde usted mira

Un informe que nadie abre no cambia nada. MegaLinter ya comenta sus pull requests; este laboratorio
envía además cada hallazgo a la pestaña **Security** de GitHub, donde el equipo de seguridad mira cada
mañana.

## La situación

El equipo de seguridad de OX Security lee las alertas de code scanning en la pestaña Security de GitHub,
no los logs de la CI. Maya pide que los hallazgos de Patchwork aparezcan ahí, junto a las demás
herramientas.

## Antes de empezar

- El Laboratorio 2.6 está terminado

## Pasos

### 1. Active el informe SARIF y súbalo

Objetivo: los resultados de MegaLinter en la pestaña Security.

#### Qué hacer

1. Envíe:

    ```text title="Pídale a su agente"
    Envíe los hallazgos de MegaLinter a la pestaña Security de GitHub. Abra una pull
    request, y avíseme cuando esté en verde.
    ```

2. Fusiónela.

#### Por qué

SARIF es el formato estándar de los resultados de análisis estático. Con `SARIF_REPORTER: true`,
MegaLinter reúne los hallazgos de todos los linters en `megalinter-reports/megalinter-report.sarif`;
`github/codeql-action/upload-sarif` lo envía a code scanning. Code scanning es gratuito para los
repositorios públicos, como su fork.

<details markdown="1"><summary>Bajo el capó: lo que añadió el agente</summary>

```yaml title="Config"
permissions:
  security-events: write
# ...
      - name: Upload MegaLinter scan results to GitHub Security tab
        if: success() || failure()
        uses: github/codeql-action/upload-sarif@v4
        with:
          sarif_file: megalinter-reports/megalinter-report.sarif
```

</details>

#### Lo que debería ver ahora

El workflow define `SARIF_REPORTER: true` (o lo hace `.mega-linter.yml`) y tiene un paso de subida. En la
pestaña **Files changed** de la pull request:

![Los archivos modificados por la pull request: el permiso security-events y el paso de subida en el workflow, SARIF_REPORTER en .mega-linter.yml](../../_assets/annotated/web/pr-sarif-files.png)

Las claves que hay que leer:

- **`SARIF_REPORTER: true`** **(3)**: MegaLinter escribe `megalinter-reports/megalinter-report.sarif`,
  todos los hallazgos de todos los linters en SARIF, el formato que lee el code scanning de GitHub
- **`github/codeql-action/upload-sarif`** **(2)**: el paso que envía ese archivo a la pestaña Security,
  con `if: success() || failure()` para que una ejecución en rojo también envíe sus hallazgos
- **`security-events: write`** **(1)** en los `permissions` del job: permite al paso enviarlos

### 2. Lea la pestaña Security

Objetivo: ver lo que llegó a ella.

#### Qué hacer

1. En su fork, abra **Security** y luego **Code scanning**.

#### Por qué

Su `main` está en verde, así que la lista muestra solo los hallazgos que no bloquean: la deuda todavía
aceptada por un umbral, y los linters de `DISABLE_ERRORS_LINTERS`. De eso se trata: la deuda también es
visible para el equipo de seguridad, con su archivo, su línea y su regla, y cada hallazgo que corrija en
un laboratorio posterior cierra su alerta.

#### Lo que debería ver ahora

La página de code scanning con **MegaLinter** entre las herramientas, bajo **Tool**.

### 3. Lea los ajustes del comentario de pull request

Objetivo: saber qué muestra el comentario de pull request y cuándo.

#### Qué hacer

1. Envíe:

    ```text title="Pídale a su agente"
    ¿Qué reporters de MegaLinter están activos aquí, y qué escribe cada uno?
    ```

#### Por qué

Cada reporter sirve a un lector: la consola a quien lee el log del job, el comentario a quien revisa, los
archivos a las herramientas que se ejecutan después de MegaLinter, SARIF al equipo de seguridad.
Conocerlos le indica dónde mirar.

#### Lo que debería ver ahora

Como mínimo la consola, el comentario de GitHub (un comentario, actualizado en cada ejecución; el
workflow del instalador se ejecuta en `push` y en `pull_request`, y cuando ambas ejecuciones terminan a
la vez, cada una puede publicar el suyo), los informes en archivo en `megalinter-reports/`, y SARIF.

## Si algo sale mal

- **"Resource not accessible by integration" al subir**: al job le falta `security-events: write`
- **"No more than 25 items are allowed"** al subir: GitHub acepta como máximo 25 ejecuciones SARIF en
  una misma subida, y las versiones de MegaLinter anteriores a la corrección de
  [#9784](https://github.com/oxsecurity/megalinter/pull/9784) escribían una ejecución por linter. Use
  la imagen beta, que escribe una sola ejecución **MegaLinter**
- **"Code scanning is not enabled"**: su fork es privado. El curso lo necesita público

## Verifique su trabajo

```text title="Pídale a su agente"
Verifique mi trabajo del Laboratorio 2.7:
npx -y github:oxsecurity/megalinter-training check --lab 2.7
```

## Para profundizar

- [Reporters](https://megalinter.io/latest/reporters/)
- [Subir un archivo SARIF a GitHub](https://docs.github.com/en/code-security/code-scanning/integrating-with-code-scanning/uploading-a-sarif-file-to-github)
