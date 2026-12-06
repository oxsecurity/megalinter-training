---
id: lab-2-4
title: "Laboratorio 2.4 - Configure los linters en lugar de desactivarlos"
description: "Corrija los problemas reales, configure las reglas que no encajan y dé un motivo para cada desactivación que quede."
level: 2
lab: 4
lang: es
depends_on:
  variables: [TERRAFORM_TFLINT_UNSECURED_ENV_VARIABLES, DISABLE_LINTERS, DISABLE_ERRORS_LINTERS, LINTER_RULES_PATH]
  runner_options: [--native]
  skills: [megalinter-fix, megalinter-check]
  linters: [PYTHON_BANDIT, PYTHON_PYLINT, PYTHON_RUFF, PYTHON_FLAKE8, TYPESCRIPT_ES, TERRAFORM_TFLINT, REPOSITORY_CHECKOV, KUBERNETES_KUBECONFORM, ACTION_ACTIONLINT, ACTION_ZIZMOR, SPELL_CSPELL, MARKDOWN_MARKDOWNLINT]
  reporters: []
  ci: [gitHubActions]
  docs: [config-linters, config-activation]
  hooks: []
source_rev: 0f5041576d68
---

# Laboratorio 2.4 - Configure los linters en lugar de desactivarlos

El código de los compañeros de equipo tiene problemas reales en Python, Terraform, Kubernetes y un
workflow, y algunos hallazgos que no son correctos para este proyecto. Este laboratorio trata cada uno
de la manera adecuada, da un motivo a cada excepción y salda la mayor parte de la deuda que aceptó en el
Laboratorio 1.4.

## La situación

Bajo presión, la corrección más rápida es `DISABLE_LINTERS`. Maya ya lo ha visto antes: seis meses
después nadie sabía por qué bandit estaba desactivado, y una inyección real llegó a producción. Su
regla del Nivel 1 sigue vigente.

## Antes de empezar

- El Laboratorio 2.3 está terminado y su clon está en la rama de los compañeros de equipo

## Pasos

### 1. Corrija los problemas reales

Objetivo: los problemas del código corregidos, en todos los lenguajes.

#### Qué hacer

1. Envíe:

    ```text title="Pídale a su agente"
    Corrija los errores de MegaLinter de esta rama. Deje los secretos y las dependencias
    vulnerables para más adelante.
    ```

2. La skill `megalinter-fix` corrige lo que es claramente real y luego le pregunta por el resto: vaya al
   paso 2 antes de responder.

#### Por qué

Cada uno de ellos es un riesgo real o un error real: una llamada HTTP sin timeout que puede quedarse
colgada para siempre, una clave de caché MD5 y un cargador YAML que ejecuta código (bandit), una variable
de Terraform sin usar (tflint), un bucket que cualquiera puede leer y un contenedor con root en el nodo
(checkov), un número de réplicas escrito como cadena (kubeconform), una entrada de workflow pegada en un
shell (actionlint, zizmor). La guía de corrección de cada linter, cargada por la skill, indica cómo
corregir en lugar de silenciar. Los secretos y las dependencias esperan al Laboratorio 2.5: necesitan
decisiones que van más allá del código.

Un hallazgo nunca llega a la lista de errores: la lista de Markdown de `docs/hackathon.md`. `APPLY_FIXES`
la corrigió durante la ejecución, así que el informe la cuenta en la columna **Fixed**, y su ejecución
nativa la corrige en su clon.

#### Lo que debería ver ahora

Un commit que modifica `api/patchwork/`, `infra/`, `kubernetes/` y `.github/workflows/release-notes.yml`.

### 2. Responda a lo que no es una simple corrección

Objetivo: los falsos positivos tratados mediante configuración, cada uno con un motivo.

#### Qué hacer

1. La skill le pregunta antes de desactivar u omitir nada. Responda:
    - los nombres del equipo en `config/team.yml` (cspell): **añadirlos al diccionario del proyecto**
    - `random.choice` en `github_client.py` (bandit B311): **justificarlo en línea**. Elige un revisor de
      reserva, no es seguridad
    - `import-error` en `yaml` y `requests` (pylint): **dar a pylint su propio archivo de configuración**,
      con un comentario: MegaLinter no instala las dependencias de la API. Su propio archivo también
      detiene el error `E0015 suggestion-mode` de la configuración de pylint por defecto de MegaLinter
    - los controles de endurecimiento de checkov sobre la infraestructura de demostración (probes, límites
      de recursos, digest de imagen...): **corregir** los baratos, **omitir** los demás con un motivo
      (`checkov:skip=<ID>:<reason>`)
    - tflint `Failed to install a plugin` con `401 Bad credentials`: **dejar que tflint lea el token**.
      MegaLinter oculta `GITHUB_TOKEN` a los linters, así que `tflint --init` no puede descargar sus plugins:
      `TERRAFORM_TFLINT_UNSECURED_ENV_VARIABLES: [GITHUB_TOKEN]`, con un comentario

#### Por qué

Una entrada de diccionario es una configuración: enseña a cspell su vocabulario para todos los
archivos. Una supresión en línea justificada es local y visible para quien lee esa línea. Ambas son
correctas; un `DISABLE_LINTERS: [SPELL_CSPELL]` sería un error, porque cspell encontró faltas reales en
el Nivel 1.

#### Lo que debería ver ahora

`.cspell.json` lista los nombres, la línea de `random.choice` lleva un `# nosec B311` seguido de un
motivo, y cada omisión de checkov dice por qué.

Las claves que hay que leer:

- **`"words": [...]`** en `.cspell.json`: cspell acepta estas palabras en todos los archivos del
  repositorio
- **`# nosec B311`** al final de la línea, seguido de su motivo: bandit omite la comprobación B311 solo en
  esa línea
- **`disable = import-error`** en `.pylintrc`: pylint ya no informa de los módulos que no puede importar.
  MegaLinter usa su `.pylintrc` en lugar del suyo por defecto en cuanto el archivo existe en la raíz
- **`# checkov:skip=<ID>:<reason>`** en el recurso: checkov omite esa comprobación solo en ese recurso, e
  imprime el motivo en su informe
- **`TERRAFORM_TFLINT_UNSECURED_ENV_VARIABLES: [GITHUB_TOKEN]`**: MegaLinter oculta los secretos del
  entorno a todos los linters; esto entrega `GITHUB_TOKEN` solo a tflint, para que `tflint --init` pueda
  descargar sus plugins. `<LINTER_KEY>_UNSECURED_ENV_VARIABLES` funciona igual para cualquier linter

### 3. Salde la deuda del Nivel 1

Objetivo: los umbrales del Laboratorio 1.4 reducidos, o eliminados.

#### Qué hacer

1. Envíe:

    ```text title="Pídale a su agente"
    Salde la deuda de MegaLinter que aceptamos en el Nivel 1: corrija esos errores y luego
    elimine los umbrales.
    ```

#### Por qué

La misma skill, las mismas reglas: el import sin usar y el `== None` de `app.py` (ruff, flake8), el `any`
y la variable sin usar de `main.ts` (eslint), el título del README (markdownlint), las faltas de
ortografía (cspell). Cada umbral eliminado es un linter que vuelve a bloquear desde su primer error. Un
umbral que todavía no puede eliminar baja al nuevo recuento más uno.

Nunca suba un umbral por código nuevo: los hallazgos de Tomás se corrigen o se justifican, nunca se
añaden a la deuda.

#### Lo que debería ver ahora

Menos líneas `_DISABLE_ERRORS_IF_LESS_THAN` en `.mega-linter.yml`, y números más bajos en las que quedan.
El Laboratorio 2.6 y el proyecto final eliminan las últimas.

Las claves que hay que leer:

- **`PYTHON_RUFF_DISABLE_ERRORS_IF_LESS_THAN`** eliminado: un solo error de ruff vuelve a hacer fallar la
  ejecución. Cada línea eliminada es deuda saldada
- **`TYPESCRIPT_ES_DISABLE_ERRORS_IF_LESS_THAN: 2`**, por ejemplo, bajado desde un número más alto: el
  último error de eslint no hace fallar la ejecución, un segundo sí. Un umbral solo baja

### 4. Revise cada excepción

Objetivo: ninguna desactivación sin motivo, en ninguna parte.

#### Qué hacer

1. Envíe:

    ```text title="Pídale a su agente"
    Liste cada excepción de este repositorio con su motivo: linters y reglas desactivados,
    umbrales y supresiones en línea. Corrija las que no tengan motivo.
    ```

#### Por qué

Las excepciones se acumulan en silencio. Una revisión en la que cada una debe decir por qué es la forma
más barata de mantener honesta una configuración, y es lo que verifica la auditoría de la insignia.

#### Lo que debería ver ahora

Una lista corta en la que cada excepción tiene un motivo: `DISABLE`, `DISABLE_LINTERS`,
`DISABLE_ERRORS_LINTERS`, los umbrales y las supresiones en línea (`noqa`, `nosec`, `eslint-disable`,
`checkov:skip`...).

## Si algo sale mal

- **kubeconform y checkov siguen reportando el deployment**: pida al agente que vuelva a ejecutar
  ambos sobre el archivo; una corrección de Kubernetes a menudo necesita el `securityContext` y los
  límites de recursos a la vez
- **zizmor sigue reportando el workflow**: la entrada debe pasar por una variable de entorno, no pegarse
  con `${{ }}` dentro de `run:`
- **El agente sube un umbral para poner la rama en verde**: niéguese. Los hallazgos nuevos se corrigen o
  se justifican, los umbrales solo bajan

## Verifique su trabajo

```text title="Pídale a su agente"
Verifique mi trabajo del Laboratorio 2.4:
npx -y github:oxsecurity/megalinter-training check --lab 2.4
```

## Para profundizar

- [Configurar los linters](https://megalinter.io/latest/config-linters/)
- [Activación y desactivación](https://megalinter.io/latest/config-activation/)
