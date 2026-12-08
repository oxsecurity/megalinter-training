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
  - annotated/web/code-scanning
  - annotated/agent/2-7-reporters
source_rev: "a52a0b3199ee"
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

Su `main` está en verde, así que la lista muestra solo los hallazgos que no bloquean: los linters de
`DISABLE_ERRORS_LINTERS` y los avisos. De eso se trata: la deuda también es
visible para el equipo de seguridad, con su archivo, su línea y su regla, y cada hallazgo que corrija en
un laboratorio posterior cierra su alerta.

#### Lo que debería ver ahora

La página de code scanning lista los resultados que MegaLinter envió desde `main`:

![Las alertas de code scanning de main, todas detectadas por MegaLinter: un enlace roto, avisos de YAML y controles de infraestructura](../../_assets/annotated/web/code-scanning.png)

Las claves que hay que leer:

- **Tool** **(4)**: una sola herramienta, **MegaLinter**. Los resultados de todos los linters llegan en un
  único envío, y la regla de cada alerta empieza por la clave del linter (`SPELL_LYCHEE/broken-link`,
  `REPOSITORY_CHECKOV/CKV_AWS_18`)
- **El enlace roto** **(5)**: un **Error**, y sin embargo `main` está en verde. lychee está en
  `DISABLE_ERRORS_LINTERS`: informa sin bloquear, y la pestaña Security mantiene el resultado a la vista
- **Detected by MegaLinter** **(6)**, con el archivo y la línea del resultado
- **Los controles de infraestructura** **(7)**: avisos de checkov sobre `infra/terraform/main.tf`, que
  tampoco bloquean. Abra uno para leer la regla, su ayuda y la línea. Los controles omitidos con un motivo
  en el Laboratorio 2.4 también aparecen: el SARIF los marca como suprimidos, con su motivo, y el code
  scanning los sigue listando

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

El agente lista los reporters que se ejecutaron en la última ejecución de CI, y lo que escribe cada uno:

![La respuesta del agente: una tabla de los reporters activos, junto a .mega-linter.yml abierto en SARIF_REPORTER](../../_assets/annotated/agent/2-7-reporters.png)

Las claves que hay que leer:

- **Su pregunta** **(8)**
- **Console** **(9)**: los resultados de cada linter y la tabla resumen, en el log del job
- **SARIF** **(10)**: un archivo por linter, fusionados en `megalinter-reports/megalinter-report.sarif`, el
  archivo que el workflow envía a la pestaña Security. Está activo gracias a **`SARIF_REPORTER: true`** **(12)**
- **GitHub comment** **(11)**: la tabla de resultados en la pull request, un comentario actualizado en cada
  ejecución. El workflow del instalador se ejecuta en `push` y en `pull_request`: cuando ambas ejecuciones
  terminan a la vez, cada una puede publicar el suyo

La respuesta nombra también los informes en archivo de `megalinter-reports/` (los logs de texto, el resumen
Markdown mostrado como resumen del job, la configuración del IDE).

## Si algo sale mal

- **"Resource not accessible by integration" al subir**: al job le falta `security-events: write`
- **"No more than 25 items are allowed"** al subir: GitHub acepta como máximo 25 ejecuciones SARIF en
  una misma subida, y las versiones de MegaLinter anteriores a la corrección de
  [#9784](https://github.com/oxsecurity/megalinter/pull/9784) escribían una ejecución por linter. Use
  la imagen beta, que escribe una sola ejecución **MegaLinter**
- **Ninguna alerta de zizmor en la pestaña Security**, y `[Sarif] ERROR: there is no SARIF output file found`
  para ACTION_ZIZMOR en el log: con `APPLY_FIXES`, `zizmor --fix` escribe un mensaje en medio de su SARIF, y
  MegaLinter lo descartaba. Corregido por [#9786](https://github.com/oxsecurity/megalinter/pull/9786): use
  la imagen beta una vez fusionada la corrección. Los resultados de los demás linters no se ven afectados
- **"Code scanning is not enabled"**: su fork es privado. El curso lo necesita público
- **tflint falla con `403 API rate limit exceeded`** al descargar sus plugins: MegaLinter no le da su
  token, y GitHub limita las descargas anónimas por dirección de runner. Pulse **Re-run failed jobs**
  unos minutos más tarde, o deje que tflint use el token con
  `TERRAFORM_TFLINT_UNSECURED_ENV_VARIABLES: [GITHUB_TOKEN]` en `.mega-linter.yml`
- **El envío indica `locationFromSarifResult: expected at least one location`**: un linter falló sin
  hallazgos (tflint arriba, por ejemplo), y MegaLinter informó del fallo sin archivo, lo que code scanning
  rechaza para todo el informe. Corregido por
  [#9791](https://github.com/oxsecurity/megalinter/pull/9791): use la imagen beta una vez fusionado, o
  vuelva a ejecutar el job cuando el linter pase

## Verifique su trabajo

```text title="Pídale a su agente"
Verifique mi trabajo del Laboratorio 2.7:
npx -y github:oxsecurity/megalinter-training check --lab 2.7
```

## Para profundizar

- [Reporters](https://megalinter.io/latest/reporters/)
- [Subir un archivo SARIF a GitHub](https://docs.github.com/en/code-security/code-scanning/integrating-with-code-scanning/uploading-a-sarif-file-to-github)
