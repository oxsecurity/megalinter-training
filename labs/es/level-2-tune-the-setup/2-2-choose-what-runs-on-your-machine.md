---
id: lab-2-2
title: "Laboratorio 2.2 - Elija lo que se ejecuta en su máquina"
description: "Mantenga los linters rápidos en su máquina, deje los escáneres lentos a la CI y averigüe qué ralentiza una ejecución."
level: 2
lab: 2
lang: es
depends_on:
  variables: [NATIVE_LINTERS, MEGALINTER_FLAVOR, NATIVE_RESULTS_CACHE, LINTER_TIMEOUT_SECONDS]
  runner_options: [--native, --prerun, --native-setup, --install-linters]
  skills: [megalinter-setup#native-mode]
  linters: [TYPESCRIPT_ES, REPOSITORY_TRIVY, REPOSITORY_OSV_SCANNER, REPOSITORY_CHECKOV, SPELL_LYCHEE, COPYPASTE_JSCPD, KUBERNETES_KUBESCAPE]
  reporters: []
  ci: []
  docs: [install-native]
  hooks: []
screenshots:
  - annotated/agent/2-2-proposal
  - annotated/agent/2-2-config
source_rev: "caff8be28ee9"
---

# Laboratorio 2.2 - Elija lo que se ejecuta en su máquina

Han llegado nuevos tipos de archivo: Terraform, Kubernetes, un workflow, JavaScript. Algunos de sus
linters tienen su lugar en su máquina, otros no. Este laboratorio ajusta `NATIVE_LINTERS` para que una
verificación local siga siendo cuestión de segundos.

## La situación

Desde el Nivel 1, cada agente ejecuta la verificación nativa antes de decir que ha terminado, varias veces
para un mismo cambio. El agente de Aiko pasa ahora más tiempo esperándola que escribiendo. La verificación
debe seguir siendo cuestión de segundos, y todos deben entender que la CI sigue ejecutando más.

## Antes de empezar

- El Laboratorio 2.1 está terminado y su clon está en la rama de los compañeros de equipo

## Pasos

### 1. Pida una nueva propuesta

Objetivo: ver qué linters convienen ahora a su máquina.

#### Qué hacer

1. Envíe **(1)**:

    ```text title="Pídale a su agente"
    Esta rama trae nuevos tipos de archivo. Vuelva a ejecutar el prerun nativo de
    MegaLinter, y proponga qué linters añadir a mi máquina.
    ```

2. Se ejecuta el prerun nativo, y luego el agente dice qué archivos nuevos ya cubre su lista **(2)**, qué
   linters añadir a su máquina **(3)** y cuáles dejar a la CI, con el motivo **(4)**:

    ![Claude Code propone añadir TERRAFORM_TERRAFORM_FMT a la lista nativa, y deja a la CI los linters lentos y los escáneres del repositorio](../../_assets/annotated/agent/2-2-proposal.png)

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

Un nuevo candidato para los nuevos tipos de archivo, `TERRAFORM_TERRAFORM_FMT`, quizá un linter que quitar
porque resultó demasiado lento en su última ejecución, y en la lista de la CI `REPOSITORY_TRIVY`,
`REPOSITORY_CHECKOV`, `SPELL_CSPELL` y `COPYPASTE_JSCPD`. La skill también puede sugerir excluir el código compilado y el código
incluido en el repositorio: ese es el siguiente laboratorio.

### 2. Aplíquela

Objetivo: `NATIVE_LINTERS` actualizado y los nuevos linters instalados.

#### Qué hacer

1. Acepte la propuesta, y deje las exclusiones para el Laboratorio 2.3:

    ```text title="Pídale a su agente"
    Aplique la lista de linters, sin los escáneres que leen el repositorio completo: se
    quedan en la CI. Deje las exclusiones para más tarde.
    ```

    Algunos agentes proponen también un escáner de secretos: en su máquina, leería el repositorio completo en
    cada ejecución. Si la skill ofrece git hooks,
    responda **Sin hooks**: los añade en el Laboratorio 2.8.

    `TERRAFORM_TERRAFORM_FMT` entra en `NATIVE_LINTERS` en `.mega-linter.yml` **(5)**. El agente puede
    ofrecerle una primera ejecución nativa **(6)**: responda **no**. Los formateadores (`APPLY_FIXES: all`)
    reescribirían los archivos compilados y de terceros de la rama. Esta ejecución llega en el Laboratorio
    2.3, una vez excluidos:

    ![Claude Code añade TERRAFORM_TERRAFORM_FMT a NATIVE_LINTERS, y luego ofrece una primera ejecución nativa](../../_assets/annotated/agent/2-2-config.png)

    Si su agente ya la lanzó, el mensaje siguiente deshace lo que se reescribió.

2. Envíe:

    ```text title="Pídale a su agente"
    Deshaga los cambios de los archivos que MegaLinter reescribió, luego haga commit del
    cambio de .mega-linter.yml en esta rama y haga push.
    ```

#### Por qué

`NATIVE_LINTERS` es una lista de adhesión explícita: nada se ejecuta en modo nativo si no está en la
lista. `all` instalaría y daría confianza a todos los linters del flavor, lo cual es lento y una
decisión de seguridad que nadie debería tomar por defecto.

Ningún umbral se mueve en este laboratorio: `NATIVE_LINTERS` decide dónde se ejecuta un linter, no qué
errores acepta. Los umbrales del Laboratorio 1.4 se aplican a las ejecuciones nativas igual que en la CI.

<details markdown="1"><summary>Bajo el capó: lo que ejecutó el agente</summary>

```text title="Lo que ejecutó el agente"
npx mega-linter-runner@beta --native-setup TERRAFORM_TERRAFORM_FMT ... --json
```

Las claves se añaden a la lista. `--native-setup-replace` reemplaza la lista en su lugar, y el log nombra los
linters que quita.

</details>

#### Lo que debería ver ahora

Un commit que cambia `NATIVE_LINTERS` y, si el agente la lanzó, una ejecución nativa que lista los
linters que omitió ("not listed in NATIVE_LINTERS").

**`NATIVE_LINTERS`** recibe la clave del nuevo linter rápido, `TERRAFORM_TERRAFORM_FMT`: a partir de ahora,
las ejecuciones nativas también lo usan. Los linters que se dejan a la CI, como `REPOSITORY_CHECKOV` o
`REPOSITORY_TRIVY`, no están en la lista: siguen ejecutándose en
la CI, en cada pull request.

### 3. Averigüe qué ralentiza una ejecución

Objetivo: saber qué linters cuestan tiempo y qué hacer con cada uno.

#### Qué hacer

1. Envíe:

    ```text title="Pídale a su agente"
    ¿Cuáles son los linters más lentos, en mi máquina y en la CI? Dígame qué haría que
    cada uno fuera más rápido. No cambie nada.
    ```

#### Por qué

Un linter lento marca el ritmo de toda la ejecución, ya que MegaLinter los ejecuta en paralelo. Hay cuatro
respuestas, de la mejor al último recurso:

- **Dejarlo a la CI**: quítelo de `NATIVE_LINTERS`
- **Analizar menos**: excluya lo que no es suyo (Laboratorio 2.3), y analice solo los archivos modificados
  en las pull requests (Laboratorio 2.6)
- **Dejar que la caché trabaje**: una ejecución nativa no vuelve a analizar los archivos sin cambios que no
  tenían problemas. La primera ejecución después de un cambio de configuración es más lenta, las siguientes
  no
- **Detenerlo**: `LINTER_TIMEOUT_SECONDS` detiene cualquier linter a los 5 minutos por defecto y lo
  informa como un error

#### Lo que debería ver ahora

Los linters más lentos de ambas ejecuciones con su tiempo, leído de los informes, y una respuesta para cada
uno.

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

La verificación lee la rama de los compañeros de equipo en GitHub hasta que se fusiona: haga push de su commit antes.

```text title="Pídale a su agente"
Verifique mi trabajo del Laboratorio 2.2:
npx -y github:oxsecurity/megalinter-training check --lab 2.2
```

## Para profundizar

- [Qué linters ejecutar en modo nativo](https://megalinter.io/beta/install-native/#which-linters-to-run-natively)
- [Diferencias entre el modo nativo y Docker](https://megalinter.io/beta/install-native/#differences-with-docker)
