---
id: lab-2-4
title: "Laboratorio 2.4 - Configure los linters en lugar de desactivarlos"
description: "Corrija los problemas reales, configure las reglas que no encajan y dé un motivo para cada desactivación que quede."
level: 2
lab: 4
lang: es
depends_on:
  variables: [PYTHON_PYLINT_PRE_COMMANDS, PYTHON_TY_PRE_COMMANDS, DISABLE_LINTERS, DISABLE_ERRORS_LINTERS, LINTER_RULES_PATH]
  runner_options: [--native]
  skills: [megalinter-fix, megalinter-check]
  linters: [PYTHON_BANDIT, PYTHON_PYLINT, PYTHON_RUFF, PYTHON_FLAKE8, TYPESCRIPT_ES, REPOSITORY_CHECKOV, ACTION_ACTIONLINT, ACTION_ZIZMOR, SPELL_CSPELL, MARKDOWN_MARKDOWNLINT, REPOSITORY_TRIVY]
  reporters: []
  ci: [gitHubActions]
  docs: [config-linters, config-activation]
  hooks: []
screenshots:
  - annotated/agent/2-4-fixes
  - annotated/agent/2-4-question
  - annotated/agent/2-4-config
  - annotated/agent/2-4-exceptions
  - annotated/agent/2-4-trivy
  - annotated/web/pr-teammate-fixed
source_rev: "4e59fafccede"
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

1. Envíe **(1)**:

    ```text title="Pídale a su agente"
    Corrija los errores de MegaLinter de esta rama. Deje los secretos y las dependencias
    vulnerables para más adelante.
    ```

2. La skill `megalinter-fix` corrige lo que es claramente real y luego le pregunta por el resto: vaya al
   paso 2 antes de responder.

#### Por qué

Cada uno de ellos es un riesgo real o un error real: una llamada HTTP sin timeout que puede quedarse
colgada para siempre, una clave de caché MD5 y un cargador YAML que ejecuta código (bandit), un bucket que
cualquiera puede leer y un contenedor con root en el nodo (checkov), una entrada de workflow pegada en un
shell (actionlint, zizmor). La guía de corrección de cada linter, cargada por la skill, indica cómo
corregir en lugar de silenciar. Los secretos y las dependencias esperan al Laboratorio 2.5: necesitan
decisiones que van más allá del código.

Un hallazgo nunca llega a la lista de errores: la lista de Markdown de `docs/hackathon.md`. `APPLY_FIXES`
la corrigió durante la ejecución, así que el informe la cuenta en la columna **Fixed**, y su ejecución
nativa la corrige en su clon.

#### Lo que debería ver ahora

El informe del agente, y los cambios todavía sin commit: el workflow **(2)**, el deployment de Kubernetes
**(3)**, el bucket de Terraform **(4)** y el código Python **(5)**, aquí el timeout de la petición a
GitHub **(6)**:

![VS Code muestra el diff de github_client.py con el nuevo timeout, junto al informe del agente con las correcciones por lenguaje](../../_assets/annotated/agent/2-4-fixes.png)

Aquí el agente también cambió `random.choice` por `secrets.choice`: eso solo silencia a bandit. El paso 2
lo restablece, con su motivo.

### 2. Responda a lo que no es una simple corrección

Objetivo: los falsos positivos tratados mediante configuración, cada uno con un motivo.

#### Qué hacer

1. La skill le pregunta antes de desactivar u omitir nada, o enumera lo que espera su decisión **(7)**. Para la infraestructura de
   demostración, responda:
    - el bucket público de `infra/terraform/main.tf`: **hacerlo privado y endurecerlo** **(8)**, y omitir
      los controles que necesitan una segunda región, con un motivo
    - el tag y el digest de imagen de `kubernetes/deployment.yaml`: **omitirlos con un motivo**, el
      clúster de demo ejecuta a propósito el último build del hackathon, hasta que Patchwork tenga un
      pipeline de release
    - las probes del deployment: **omitirlas con un motivo**, la API ejecuta un comando puntual sin
      servidor que sondear

    Para responder a todo de una vez:

    ```text title="Pídale a su agente"
    Haga el bucket privado y endurézcalo. Omita con un motivo: los controles que necesitan
    una segunda región, el tag y el digest de la imagen (la demo ejecuta a propósito el
    último build), y las probes (la API es un comando puntual, no hay servidor).
    ```

    ![Claude Code enumera lo que espera su decisión: los imports de pylint, los hallazgos de checkov que quedan en el bucket, los valores que adivinó para el despliegue](../../_assets/annotated/agent/2-4-question.png)

2. La skill resuelve los demás casos por sí misma, o le pregunta por ellos. Las respuestas correctas:
    - los nombres del equipo en `config/team.yml` (cspell): **añadirlos al diccionario del proyecto**
    - `random.choice` en `github_client.py` (bandit B311): **justificarlo en línea**. Elige un revisor de
      reserva, no es seguridad
    - `import-error` en `yaml` y `requests` (pylint, ty): **instalarlos con
      `PYTHON_PYLINT_PRE_COMMANDS` y `PYTHON_TY_PRE_COMMANDS`**, con un comentario: MegaLinter no instala las dependencias de la API. Rechace un `PRE_COMMANDS` solo: se
      ejecuta antes de cada ejecución, sean cuales sean los linters. Si su agente escribió uno:

    ```text title="Pídale a su agente"
    Use PYTHON_PYLINT_PRE_COMMANDS y PYTHON_TY_PRE_COMMANDS en lugar de PRE_COMMANDS.
    ```

#### Por qué

Una entrada de diccionario es una configuración: enseña a cspell su vocabulario para todos los
archivos. Una supresión en línea justificada es local y visible para quien lee esa línea. Ambas son
correctas; un `DISABLE_LINTERS: [SPELL_CSPELL]` sería un error, porque cspell encontró faltas reales en
el Nivel 1.

#### Lo que debería ver ahora

`.mega-linter.yml` retira los umbrales del Laboratorio 1.4 **(9)** (paso 3) e instala las bibliotecas de la API
para pylint, con un comentario que dice por qué **(10)** y el comando **(11)**. El agente lo explica **(12)**:

![VS Code muestra el diff de .mega-linter.yml: los umbrales eliminados y el pre-comando de pylint añadido, junto al informe del agente](../../_assets/annotated/agent/2-4-config.png)

`.cspell.json` lista los nombres, la línea de `random.choice` lleva un `# nosec B311` seguido de un
motivo, y cada omisión de checkov dice por qué.

Las claves que hay que leer:

- **`"words": [...]`** en `.cspell.json`: cspell acepta estas palabras en todos los archivos del
  repositorio
- **`# nosec B311`** al final de la línea, seguido de su motivo: bandit omite la comprobación B311 solo en
  esa línea
- **`PYTHON_PYLINT_PRE_COMMANDS`**: un comando que MegaLinter ejecuta antes de pylint. En la imagen de
  MegaLinter, pylint tiene su propio entorno virtual: el comando instala allí `requests` y `PyYAML`, con el
  `pip` de ese entorno (`/venvs/pylint/bin/pip`) o con `venv: pylint`, para que pylint pueda leer los
  módulos que importa la API. Solo se ejecuta cuando se ejecuta pylint, es decir en la CI: pylint no está en
  `NATIVE_LINTERS`
- **`# checkov:skip=<ID>:<reason>`** en el recurso: checkov omite esa comprobación solo en ese recurso, e
  imprime el motivo en su informe. En un manifiesto de Kubernetes, es una anotación:
  `checkov.io/skip1: <ID>=<reason>`

### 3. Salde la deuda del Nivel 1

Objetivo: los umbrales del Laboratorio 1.4 eliminados.

#### Qué hacer

1. Mire `.mega-linter.yml`: el paso 1 también corrigió los errores que los umbrales aceptaban, así que el
   agente eliminó las líneas `_DISABLE_ERRORS_IF_LESS_THAN`. Mire también el README: markdownlint
   es un formateador, así que un título que no puede corregir es solo una advertencia, y la ejecución
   sigue en verde. Si queda un umbral o el título `### What is inside`, envíe:

    ```text title="Pídale a su agente"
    También en esta rama, salde la deuda de MegaLinter que aceptamos en el Nivel 1:
    corrija esos errores y luego elimine los umbrales. Corrija también los avisos
    de markdownlint de README.md.
    ```

#### Por qué

La misma skill, las mismas reglas: el import sin usar y el `== None` de `app.py` (ruff, flake8), el `any`
y la variable sin usar de `main.ts` (eslint), el título del README (markdownlint), las faltas de
ortografía (cspell). Cada umbral eliminado es un linter que vuelve a bloquear desde su primer error. Un
umbral que todavía no puede eliminar baja al nuevo recuento más uno.

Nunca suba un umbral por código nuevo: los hallazgos de Tomás se corrigen o se justifican, nunca se
añaden a la deuda.

#### Lo que debería ver ahora

Ninguna línea `_DISABLE_ERRORS_IF_LESS_THAN` en `.mega-linter.yml`. Solo queda `DISABLE_ERRORS_LINTERS:
[SPELL_LYCHEE]`, con su motivo: lychee comprueba sitios web, cuyo estado cambia sin ningún cambio en su
código.

Las claves que hay que leer:

- **`PYTHON_RUFF_DISABLE_ERRORS_IF_LESS_THAN`** eliminado: un solo error de ruff vuelve a hacer fallar la
  ejecución. Cada línea eliminada es deuda saldada
- **`TYPESCRIPT_ES_DISABLE_ERRORS_IF_LESS_THAN: 2`**, por ejemplo, si queda alguno: el último error de
  eslint no hace fallar la ejecución, un segundo sí. Un umbral solo baja

### 4. Revise cada excepción

Objetivo: ninguna desactivación sin motivo, en ninguna parte.

#### Qué hacer

1. Envíe **(13)**:

    ```text title="Pídale a su agente"
    Liste cada excepción de esta rama con su motivo: linters y reglas desactivados,
    umbrales y supresiones en línea. Corrija también aquí las que no tengan motivo.
    ```

#### Por qué

Las excepciones se acumulan en silencio. Una revisión en la que cada una debe decir por qué es la forma
más barata de mantener honesta una configuración, y es lo que verifica la auditoría de la insignia.

#### Lo que debería ver ahora

Una lista corta en la que cada excepción tiene un motivo **(14)**: `DISABLE`, `DISABLE_LINTERS`,
`DISABLE_ERRORS_LINTERS`, los umbrales y las supresiones en línea (`noqa`, `nosec`, `eslint-disable`,
`checkov:skip`...). Las que no tienen motivo reciben uno **(15)**:

![Claude Code lista las excepciones del repositorio en una tabla, cada una con su motivo, y anota el motivo que faltaba para una ruta ignorada](../../_assets/annotated/agent/2-4-exceptions.png)

### 5. Haga commit y siga la pull request

Objetivo: las correcciones en la pull request de Tomás, y la ejecución de CI que las confirma.

#### Qué hacer

1. Envíe:

    ```text title="Pídale a su agente"
    Haga commit y push.
    ```

2. El agente sigue el job de MegaLinter de la pull request. La CI ejecuta todos los linters, incluidos los
   que su máquina no ejecuta: cuando uno informa de algo nuevo, el agente lo corrige o le pregunta
   **(16)**. Checkov, por ejemplo, encuentra más que reforzar en el bucket una vez que es privado:
   responda como en el paso 2, con un motivo para cada excepción **(17)**. Trivy también puede preguntarle
   por sus propias comprobaciones: responda de la misma manera

    ![Claude Code informa de lo que la ejecución de CI encontró más allá de la nativa, pylint, cspell y devskim, y pregunta cómo tratar otros cinco hallazgos de checkov](../../_assets/annotated/agent/2-4-trivy.png)

#### Por qué

Su ejecución nativa solo cubre los linters de `NATIVE_LINTERS`. La CI es la comprobación completa: una
corrección a menudo permite a un linter ver más allá (checkov encuentra más que reforzar una vez que el
bucket es privado), y un segundo escáner puede informar de lo que ya informó el primero.

#### Lo que debería ver ahora

Un comentario de MegaLinter en el que pasan los linters del workflow **(18)** y de la infraestructura
**(19)**. Solo los secretos **(21)** y las dependencias vulnerables **(20)** siguen fallando: son el
Laboratorio 2.5. DevSkim también falla, por el comentario `TODO` junto a la clave escrita en el código, que
se va con la clave. Pueden quedar algunos hallazgos de los linters que solo se ejecutan en la CI, como
pylint o checkov: el agente los corrige en el Laboratorio 2.5, antes de la fusión.

![El comentario de MegaLinter después de las correcciones: actionlint y checkov pasan, los escáneres de secretos y de dependencias siguen fallando](../../_assets/annotated/web/pr-teammate-fixed.png)

## Si algo sale mal

- **La comprobación dice que `docs/hackathon.md` todavía tiene el problema MD030**: el agente descartó la
  corrección de su ejecución nativa junto con los cambios de fin de línea de otros archivos. Pídale que
  conserve las correcciones hechas por MegaLinter
- **El agente trabaja en una rama nueva, o abre otra pull request**: pídale que lleve sus commits a la rama de
  los compañeros de equipo y que cierre la otra pull request. Los Laboratorios 2.2 a 2.5 ocurren todos en
  esa rama
- **`ty` sigue señalando `yaml` y `requests` en su máquina**: una ejecución nativa ignora los
  `PRE_COMMANDS` hasta que usted apruebe el repositorio, en el Laboratorio 2.8. La CI los ejecuta
- **El agente cambia `random.choice` por `secrets.choice`**: eso solo silencia el linter, y la verificación
  de este laboratorio lo señala. Pida `# nosec B311` con su motivo
- **cspell informa de decenas de palabras en un archivo de configuración que copió el agente**, como un
  `.pylintrc` completo: pida un archivo corto con solo los ajustes que necesita
- **checkov sigue reportando el deployment**: pida al agente que lo vuelva a ejecutar sobre el archivo;
  una corrección de Kubernetes a menudo necesita el `securityContext` y los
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
