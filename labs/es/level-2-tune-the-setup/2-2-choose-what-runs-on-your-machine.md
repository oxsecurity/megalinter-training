---
id: lab-2-2
title: "Laboratorio 2.2 - Elija lo que se ejecuta en su máquina"
description: "Mantenga los linters rápidos en su máquina y deje los escáneres lentos a la CI, con NATIVE_LINTERS."
level: 2
lab: 2
lang: es
depends_on:
  variables: [NATIVE_LINTERS, MEGALINTER_FLAVOR]
  runner_options: [--native, --prerun, --native-setup, --install-linters]
  skills: [megalinter-setup#native-mode]
  linters: [TYPESCRIPT_ES, REPOSITORY_TRIVY, REPOSITORY_GRYPE, REPOSITORY_OSV_SCANNER, REPOSITORY_CHECKOV, SPELL_LYCHEE, COPYPASTE_JSCPD, KUBERNETES_KUBESCAPE, TERRAFORM_TFLINT, KUBERNETES_KUBECONFORM]
  reporters: []
  ci: []
  docs: [install-native]
  hooks: []
screenshots:
  - annotated/agent/2-2-proposal
  - annotated/agent/2-2-proposal-ci
  - annotated/agent/2-2-config
source_rev: "66214a59b2fd"
---

# Laboratorio 2.2 - Elija lo que se ejecuta en su máquina

Han llegado nuevos tipos de archivo: Terraform, Kubernetes, un workflow, JavaScript. Algunos de sus
linters tienen su lugar en su máquina, otros no. Este laboratorio ajusta `NATIVE_LINTERS` para que una
verificación local siga siendo cuestión de segundos.

## La situación

Su verificación nativa tardaba unos segundos en el Nivel 1. Aiko pregunta si puede ejecutarla antes de
cada push. Puede, si sigue siendo rápida y si todos entienden que la CI sigue ejecutando más.

## Antes de empezar

- El Laboratorio 2.1 está terminado y su clon está en la rama de los compañeros de equipo

## Pasos

### 1. Pida una nueva propuesta

Objetivo: ver qué linters convienen ahora a su máquina.

#### Qué hacer

1. Envíe **(1)**:

    ```text title="Pídale a su agente"
    ¿Qué linters debería ejecutar MegaLinter en mi máquina, ahora que esta rama trae nuevos tipos de
    archivo?
    ```

2. La skill `megalinter-setup` ejecuta el prerun nativo y luego propone, cada linter con su motivo, los
   linters que añadir a su máquina **(2)**, y luego qué pasa con los que ya están en la lista **(3)**: un
   linter que resultó demasiado lento en su última ejecución sale de la lista:

    ![Claude Code propone añadir KUBERNETES_KUBECONFORM y TERRAFORM_TERRAFORM_FMT a NATIVE_LINTERS, y mantiene los linters que ya están en la lista](../../_assets/annotated/agent/2-2-proposal.png)

    y los linters que se dejan a la CI **(4)**:

    ![Los linters que se dejan a la CI: cspell, lychee, v8r y los verificadores de tipos son lentos, TFLint, jscpd y los escáneres del repositorio leen todo el repositorio](../../_assets/annotated/agent/2-2-proposal-ci.png)

    Le pregunta si puede continuar: vaya al paso 2 antes de responder.

#### Por qué

El prerun analiza el repositorio y los tiempos de su última ejecución sin ejecutar nada. Un linter se
deja a la CI cuando analiza todo el repositorio (secretos, vulnerabilidades, copiar y pegar), cuando es
lento, cuando no está disponible en su plataforma o cuando la CI no lo ejecuta.

<details markdown="1"><summary>Bajo el capó: lo que ejecutó el agente</summary>

```text title="Lo que ejecutó el agente"
npx mega-linter-runner@beta --native --prerun
```

Escribe `megalinter-reports/prerun-report.json`, cuya sugerencia `NATIVE_LINTERS` lista cada linter
activo con `recommended`, `reason`, `in_flavor` y `measured_seconds`.

</details>

#### Lo que debería ver ahora

Nuevos candidatos para los nuevos tipos de archivo, como `KUBERNETES_KUBECONFORM` y
`TERRAFORM_TERRAFORM_FMT`, quizá un linter que quitar porque resultó demasiado lento en su última
ejecución, y en la lista de la CI `TERRAFORM_TFLINT`, `REPOSITORY_TRIVY`, `REPOSITORY_CHECKOV`,
`SPELL_CSPELL` y `COPYPASTE_JSCPD`. La skill también puede sugerir excluir el código compilado y el código
incluido en el repositorio: ese es el siguiente laboratorio.

### 2. Aplíquela

Objetivo: `NATIVE_LINTERS` actualizado y los nuevos linters instalados.

#### Qué hacer

1. Acepte la propuesta, y deje las exclusiones para el Laboratorio 2.3:

    ```text title="Pídale a su agente"
    Aplique la lista de linters. Deje las exclusiones para más tarde.
    ```

    Todos los escáneres que leen el repositorio completo se quedan en la CI. Si la skill ofrece hooks de
    pre-commit, responda **Sin hooks**: los añade en el Laboratorio 2.8.

    Escribe `NATIVE_LINTERS`, instala los nuevos linters y ejecuta una verificación nativa. En
    `.mega-linter.yml`, `KUBERNETES_KUBECONFORM` **(5)** y `TERRAFORM_TERRAFORM_FMT` **(6)** entran en la
    lista. El agente resume lo que encontró la primera ejecución nativa **(7)**. La ejecución también aplica
    las correcciones de los formateadores (`APPLY_FIXES: all`) a los archivos de los compañeros de equipo,
    y las deja sin commit para que usted las revise **(8)**:

    ![VS Code muestra el diff de .mega-linter.yml: dos linters añadidos a NATIVE_LINTERS, junto al informe de la primera ejecución nativa](../../_assets/annotated/agent/2-2-config.png)

    Su agente puede detenerse antes de esta primera ejecución, porque los formateadores reescribirían los
    archivos compilados y de terceros de la rama: también está bien, la primera ejecución nativa llega en
    el Laboratorio 2.3, una vez excluidos.

2. Envíe:

    ```text title="Pídale a su agente"
    Haga commit del cambio en esta rama.
    ```

#### Por qué

`NATIVE_LINTERS` es una lista de adhesión explícita: nada se ejecuta en modo nativo si no está en la
lista. `all` instalaría y daría confianza a todos los linters del flavor, lo cual es lento y una
decisión de seguridad que nadie debería tomar por defecto.

Ningún umbral se mueve en este laboratorio: `NATIVE_LINTERS` decide dónde se ejecuta un linter, no qué
errores acepta. Los umbrales del Laboratorio 1.4 se aplican a las ejecuciones nativas igual que en la CI.

<details markdown="1"><summary>Bajo el capó: lo que ejecutó el agente</summary>

```text title="Lo que ejecutó el agente"
npx mega-linter-runner@beta --native-setup TERRAFORM_TFLINT KUBERNETES_KUBECONFORM ... --json
```

</details>

#### Lo que debería ver ahora

Un commit que cambia `NATIVE_LINTERS` y, si el agente la lanzó, una ejecución nativa que lista los
linters que omitió ("not listed in NATIVE_LINTERS").

**`NATIVE_LINTERS`** recibe las claves de los nuevos linters rápidos, como `KUBERNETES_KUBECONFORM` o
`TERRAFORM_TERRAFORM_FMT`: a partir de ahora, las ejecuciones nativas también los usan. Los linters que se
dejan a la CI, como `TERRAFORM_TFLINT` o `REPOSITORY_TRIVY`, no están en la lista: siguen ejecutándose en
la CI, en cada pull request.

## Si algo sale mal

- **Un linter no se instala en modo nativo**: pida a su agente que ejecute el diagnóstico (`--doctor`).
  Si la herramienta no está disponible para su plataforma, déjela a la CI: es un resultado válido
- **La ejecución nativa tarda más de un minuto**: un linter lento se coló en la lista. Pregunte qué
  linter tardó más y páselo a la CI
- **En Windows, `git status` lista muchos archivos como modificados después de una ejecución nativa**,
  sin ningún cambio en `git diff`: un formateador escribió finales de línea LF en un clon que usa CRLF
  (`core.autocrlf`). El contenido es el mismo, así que nada entra en un commit. Pida a su agente que
  restaure esos archivos si le molestan

## Verifique su trabajo

La verificación lee la rama de los compañeros de equipo hasta que se fusiona.

```text title="Pídale a su agente"
Verifique mi trabajo del Laboratorio 2.2:
npx -y github:oxsecurity/megalinter-training check --lab 2.2
```

## Para profundizar

- [Qué linters ejecutar en modo nativo](https://megalinter.io/beta/install-native/#which-linters-to-run-natively)
- [Diferencias entre el modo nativo y Docker](https://megalinter.io/beta/install-native/#differences-with-docker)
