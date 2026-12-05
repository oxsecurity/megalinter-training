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
  linters: [PYTHON_BANDIT, TERRAFORM_TFLINT, REPOSITORY_CHECKOV, KUBERNETES_KUBECONFORM, ACTION_ACTIONLINT, ACTION_ZIZMOR, SPELL_CSPELL, MARKDOWN_MARKDOWNLINT]
  reporters: []
  ci: [gitHubActions]
  docs: [config-linters, config-activation]
  hooks: []
source_rev: 5af259a1eda1
---

# Laboratorio 2.4 - Configure los linters en lugar de desactivarlos

El código de los compañeros de equipo tiene problemas reales en Python, Terraform, Kubernetes y un
workflow, y algunos hallazgos que no son correctos para este proyecto. Este laboratorio trata cada uno
de la manera adecuada y da un motivo a cada excepción.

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
    Use la skill megalinter-fix en esta rama para corregir los problemas reales: la
    petición sin timeout, md5 y yaml.load en la caché, la variable de Terraform sin usar,
    el bucket S3 público, el contenedor privilegiado y el tipo de replicas en Kubernetes,
    la variable sin comillas y la inyección de plantilla en el workflow de notas de
    versión, y la lista de Markdown. Explique cada corrección en una línea. Ejecute la
    verificación nativa y luego haga commit.
    ```

#### Por qué

Cada uno de ellos es un riesgo real o un error real: una llamada HTTP que puede quedarse colgada para
siempre, un cargador YAML que ejecuta código, un bucket que cualquiera puede leer, un contenedor con
root en el nodo, una entrada de workflow pegada en un shell. La guía de corrección de cada linter,
cargada por la skill, indica cómo corregir en lugar de silenciar.

#### Lo que debería ver ahora

Un commit que modifica `api/patchwork/`, `infra/`, `kubernetes/`, `.github/workflows/release-notes.yml` y `docs/`.

### 2. Configure lo que no encaja

Objetivo: los falsos positivos tratados mediante configuración, con un motivo.

#### Qué hacer

1. Envíe:

    ```text title="Pídale a su agente"
    Dos hallazgos son falsos positivos para este proyecto. Los nombres del equipo en
    config/team.yml no son faltas de ortografía: añádalos al diccionario cspell del
    proyecto. random.choice en github_client.py elige un revisor de reserva, no se usa
    para seguridad: justifíquelo donde bandit lo reporta. Cada supresión o ajuste debe
    decir por qué, en un comentario. Haga commit.
    ```

#### Por qué

Una entrada de diccionario es una configuración: enseña a cspell su vocabulario para todos los
archivos. Una supresión en línea justificada es local y visible para quien lee esa línea. Ambas son
correctas; un `DISABLE_LINTERS: [SPELL_CSPELL]` sería un error, porque cspell encontró faltas reales en
el Nivel 1.

#### Lo que debería ver ahora

`.cspell.json` lista los nombres, y la línea de `random.choice` lleva un `# nosec B311` seguido de un
motivo.

### 3. Revise cada excepción

Objetivo: ninguna desactivación sin motivo, en ninguna parte.

#### Qué hacer

1. Envíe:

    ```text title="Pídale a su agente"
    Liste cada excepción de este repositorio: las entradas DISABLE, DISABLE_LINTERS y
    DISABLE_ERRORS_LINTERS de .mega-linter.yml, y cada supresión en línea del código
    (noqa, nosec, eslint-disable, shellcheck disable, checkov skip...). Para cada una,
    muestre el motivo. Añada un motivo donde falte, o elimine la excepción si el problema
    se puede corregir.
    ```

#### Por qué

Las excepciones se acumulan en silencio. Una revisión en la que cada una debe decir por qué es la forma
más barata de mantener honesta una configuración, y es lo que verifica la auditoría de la insignia.

#### Lo que debería ver ahora

Una lista corta en la que cada excepción tiene un motivo.

## Si algo sale mal

- **kubeconform y checkov siguen reportando el deployment**: pida al agente que vuelva a ejecutar
  ambos sobre el archivo; una corrección de Kubernetes a menudo necesita el `securityContext` y los
  límites de recursos a la vez
- **zizmor sigue reportando el workflow**: la entrada debe pasar por una variable de entorno, no pegarse
  con `${{ }}` dentro de `run:`
- **tflint falla con `Failed to install a plugin` y `401 Bad credentials`**: MegaLinter oculta
  `GITHUB_TOKEN` a los linters, así que `tflint --init` envía un texto de reemplazo en lugar del token.
  Pida a su agente que añada `TERRAFORM_TFLINT_UNSECURED_ENV_VARIABLES: [GITHUB_TOKEN]` en
  `.mega-linter.yml`

## Verifique su trabajo

```text title="Pídale a su agente"
Verifique mi trabajo del Laboratorio 2.4 con la CLI del curso:
npx -y github:oxsecurity/megalinter-training check --lab 2.4
```

## Para profundizar

- [Configurar los linters](https://megalinter.io/latest/config-linters/)
- [Activación y desactivación](https://megalinter.io/latest/config-activation/)
