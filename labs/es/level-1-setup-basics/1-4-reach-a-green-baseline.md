---
id: lab-1-4
title: "Laboratorio 1.4 - Lea el informe y alcance una base en verde"
description: "Lea el primer informe de MegaLinter con su agente, corrija lo que no puede esperar, acepte el resto como una deuda que no puede crecer y fusione una pull request en verde."
level: 1
lab: 4
lang: es
depends_on:
  variables: [DISABLE_LINTERS, DISABLE, DISABLE_ERRORS_LINTERS, PYTHON_BANDIT_ARGUMENTS]
  runner_options: [--native]
  skills: [megalinter-check, megalinter-fix]
  linters: [PYTHON_RUFF, PYTHON_FLAKE8, PYTHON_BLACK, PYTHON_BANDIT, PYTHON_MYPY, TYPESCRIPT_ES, COPYPASTE_JSCPD, BASH_SHELLCHECK, BASH_SHFMT, DOCKERFILE_HADOLINT, REPOSITORY_CHECKOV, MARKDOWN_MARKDOWNLINT, SPELL_CSPELL, SPELL_LYCHEE, JSON_JSONLINT, YAML_YAMLLINT, SQL_SQLFLUFF]
  reporters: [GitHubComment, Console]
  ci: [gitHubActions]
  docs: [config-linters, config-variables, config-activation]
  hooks: []
screenshots:
  - annotated/agent/1-4-report
  - annotated/agent/1-4-fix
  - annotated/agent/1-4-justify
  - annotated/agent/1-4-green
  - annotated/web/pr-mergebox-green
  - annotated/web/pr-setup-merged
  - annotated/web/pr-setup-success
source_rev: 39fee7c1e908
---

# Laboratorio 1.4 - Lea el informe y alcance una base en verde

La primera ejecución de MegaLinter sobre un proyecto de hackathon está en rojo, y de eso se trata. No
tiene que corregirlo todo antes de fusionar la configuración: este laboratorio corrige lo que no puede
esperar, justifica los falsos positivos y acepta el resto como una deuda que no puede crecer. El Nivel 2
salda esa deuda.

## La situación

Su pull request del Laboratorio 1.3 muestra una larga lista de linters en error. La regla de Maya es
sencilla: "Corrija hoy lo que es peligroso. Anote el resto, y no deje nunca que crezca." Una
configuración que espera un código perfecto nunca se fusiona, y una que apaga las comprobaciones oculta
los problemas para siempre.

## Antes de empezar

- El Laboratorio 1.3 está terminado: la pull request de configuración existe y su comprobación de
  MegaLinter está en rojo

## Pasos

### 1. Lea el informe

Objetivo: saber lo que encontró MegaLinter antes de cambiar nada.

#### Qué hacer

1. Envíe **(1)**:

    ```text title="Pídale a su agente"
    Clasifique los hallazgos de MegaLinter de mi pull request de configuración: ¿problemas
    reales, o falsos positivos para este proyecto?
    ```

#### Por qué

La skill `megalinter-check` lee los resultados de la CI en lugar de adivinar, y un subagente mantiene los
largos logs fuera de su conversación cuando su agente lo permite. Clasificar primero hace que el agente
razone sobre los hallazgos antes de tocar nada.

#### Lo que debería ver ahora

Un resumen agrupado, leído de la CI por un subagente de vigilancia **(2)**: Python (ruff, bandit, mypy...),
TypeScript (eslint), shell, Dockerfile, Markdown, ortografía, JSON, YAML, SQL. La mayoría de los hallazgos son
reales **(3)**. Algunos no lo son, como `assert` en los tests **(4)**.

![Claude Code vigila el job de CI y luego clasifica los hallazgos: una tabla de problemas reales y luego una tabla de falsos positivos](../../_assets/annotated/agent/1-4-report.png)

### 2. Corrija lo que no puede esperar

Objetivo: los problemas peligrosos corregidos hoy.

#### Qué hacer

1. Envíe **(1)**:

    ```text title="Pídale a su agente"
    Corrija ahora los hallazgos peligrosos: problemas de seguridad y errores reales. Deje el
    resto para más adelante.
    ```

2. Lea el diff que le muestra el agente. Pida una explicación de cualquier cambio que no entienda.

#### Por qué

Algunos hallazgos no pueden esperar: la consulta de `db.py` es una inyección SQL (bandit), `scoring.py`
suma una cadena a un número (mypy), el script de despliegue falla con una ruta que contiene un espacio
(shellcheck), y un archivo JSON o YAML roto detiene la aplicación (jsonlint, yamllint). El resto, como
una variable sin usar o una falta de ortografía, es real pero no urgente. Ejecutar la verificación
nativa después de las correcciones le da una respuesta en segundos, antes de la CI.

<details markdown="1"><summary>Bajo el capó: lo que ejecutó el agente</summary>

```text title="Lo que ejecutó el agente"
npx mega-linter-runner@beta --native
```

Solo se ejecutan los linters de `NATIVE_LINTERS`, en su máquina, sin Docker.

</details>

#### Lo que debería ver ahora

Un diff que toca al menos `api/` y `scripts/` **(2)**, una ejecución nativa con menos errores **(3)**, y un
resumen de cada corrección **(4)**. Los agentes suelen corregir de paso algunos hallazgos fáciles: no pasa
nada.

![Claude Code edita los archivos, ejecuta la comprobación nativa y luego enumera lo que corrigió](../../_assets/annotated/agent/1-4-fix.png)

### 3. Justifique lo que no es real

Objetivo: los falsos positivos tratados en la configuración, cada uno con un motivo.

#### Qué hacer

1. Envíe **(1)**:

    ```text title="Pídale a su agente"
    Trate los falsos positivos en la configuración, cada uno con un motivo.
    ```

2. La skill `megalinter-fix` le pregunta antes de desactivar nada. Responda:
    - `assert` en los tests (bandit B101): **configurar bandit para la carpeta tests**. Es como funciona pytest
    - fijar la versión de cada paquete apt (hadolint DL3008): **justificarlo** (suele costar más de lo que
      aporta en una imagen de demostración), o pida al agente que fije las versiones

#### Por qué

Un falso positivo tratado en la configuración, con su motivo, es una configuración correcta: la
siguiente persona lee el porqué. Un `# nosec` sin explicación o un linter quitado de la lista es un
agujero que nadie encontrará. La auditoría de la insignia comprueba que cada desactivación tenga un motivo.

#### Lo que debería ver ahora

`.mega-linter.yml` (o un archivo de configuración del linter, como `.bandit.yml` **(2)**) contiene los
ajustes, cada uno con un comentario. Los tests siguen conteniendo sus `assert`. Un hallazgo que resulta
ser real se corrige en su lugar **(3)**.

Las claves que hay que leer:

- **`assert_used.skips: ["*/tests/*"]`** en `.bandit.yml`: bandit ya no informa de `assert` (B101) en las
  carpetas de tests. Todas las demás comprobaciones de bandit siguen ejecutándose allí, y B101 sigue
  ejecutándose en el código de la aplicación. MegaLinter encuentra `.bandit.yml` por su nombre en la raíz
  del repositorio
- **`ignored: [DL3008]`** en `.hadolint.yaml`, si el agente justifica un hallazgo de hadolint en lugar de
  corregirlo: hadolint ya no pide fijar las versiones de los paquetes `apt-get`, en ningún Dockerfile

![Claude Code configura bandit para la carpeta de tests con un comentario, y comprueba que los hallazgos de hadolint eran reales y ya estaban corregidos](../../_assets/annotated/agent/1-4-justify.png)

### 4. Acepte el resto como deuda

Objetivo: los hallazgos restantes anotados, y sin poder crecer.

#### Qué hacer

1. Envíe:

    ```text title="Pídale a su agente"
    Haga que MegaLinter pase sin corregirlo todo hoy: acepte los errores restantes
    como una deuda que no puede crecer.
    ```

2. Revise lo que propone el agente:
    - **Aceptar**: `<LINTER_KEY>_DISABLE_ERRORS_IF_LESS_THAN` para cada linter todavía en error, con el valor
      de su número actual de errores más uno, con un comentario
    - **Aceptar, rara vez**: `DISABLE_ERRORS_LINTERS` para un linter cuyo recuento cambia sin ningún cambio
      en su código, como `SPELL_LYCHEE` (un sitio web puede caer cualquier día), con un comentario
    - **Rechazar**: `DISABLE_LINTERS` o `DISABLE`. Ocultan el linter: sus hallazgos desaparecen del
      informe, y nadie salda esa deuda
    - **Rechazar**: cualquier deuda en un linter de seguridad (bandit, checkov, zizmor, los escáneres de
      secretos y de dependencias). Un hallazgo de seguridad se corrige hoy, nunca se acepta: la auditoría
      de la insignia lo rechaza

#### Por qué

`PYTHON_RUFF_DISABLE_ERRORS_IF_LESS_THAN: 3` significa: ruff sigue ejecutándose e informa de cada
hallazgo, pero menos de 3 errores no hacen fallar la comprobación. Con 2 errores hoy, la comprobación
está en verde, y un tercer error la hace fallar: la deuda es visible y no puede crecer.
`DISABLE_ERRORS_LINTERS` deja que un linter informe sin fallar nunca, por eso es para el raro linter
cuyo recuento usted no controla. El Nivel 2 baja estos umbrales laboratorio tras laboratorio, y los
elimina.

<details markdown="1"><summary>Bajo el capó: lo que añadió el agente</summary>

```yaml title="Config"
# Accepted debt of Lab 1.4: today's errors pass, one more fails. Level 2 pays it back
PYTHON_RUFF_DISABLE_ERRORS_IF_LESS_THAN: 3
TYPESCRIPT_ES_DISABLE_ERRORS_IF_LESS_THAN: 3
MARKDOWN_MARKDOWNLINT_DISABLE_ERRORS_IF_LESS_THAN: 3
# lychee depends on websites we do not control: it reports, it does not block
DISABLE_ERRORS_LINTERS:
  - SPELL_LYCHEE
```

Los linters y los números dependen de lo que quede en su repositorio.

</details>

#### Lo que debería ver ahora

`.mega-linter.yml` con un umbral por cada linter todavía en error, cada uno con un comentario, y ningún
linter en `DISABLE_LINTERS`.

Las claves que hay que leer:

- **`PYTHON_RUFF_DISABLE_ERRORS_IF_LESS_THAN: 3`**: los 2 errores actuales de ruff no hacen fallar la
  ejecución, un tercero sí. Todos los umbrales tienen esta forma,
  `<LINTER_KEY>_DISABLE_ERRORS_IF_LESS_THAN`, con el valor del recuento actual más uno
- **`TYPESCRIPT_ES_DISABLE_ERRORS_IF_LESS_THAN`** y **`MARKDOWN_MARKDOWNLINT_DISABLE_ERRORS_IF_LESS_THAN`**:
  lo mismo, para eslint y markdownlint, con sus propios recuentos
- **`DISABLE_ERRORS_LINTERS: [SPELL_LYCHEE]`**: lychee se ejecuta e informa de sus enlaces rotos, pero
  nunca hace fallar la ejecución, sea cual sea su número

### 5. Fusione una pull request en verde

Objetivo: MegaLinter en verde en la CI, y la configuración en `main`.

#### Qué hacer

1. Envíe **(1)**:

    ```text title="Pídale a su agente"
    Haga commit, push, y avíseme cuando la comprobación de MegaLinter de mi pull request
    esté en verde.
    ```

    El agente hace push, vigila la CI, corrige lo que sigue en rojo **(2)**, y le avisa cuando está en verde
    **(3)**:

    ![Claude Code hace push, encuentra 10 linters todavía en rojo, los corrige y anuncia MegaLinter en verde](../../_assets/annotated/agent/1-4-green.png)

2. Cuando la comprobación esté en verde **(4)**, abra la pull request en GitHub y haga clic en
   **Merge pull request** **(5)**.

    ![El bloque de fusión de una pull request: All checks have passed, y el botón verde Merge pull request](../../_assets/annotated/web/pr-mergebox-green.png)

#### Por qué

La CI ejecuta todos los linters, no solo los nativos: la verificación ortográfica, la de enlaces y los
escáneres solo se ejecutan allí. Una ejecución nativa en verde no es una CI en verde, y por eso el
agente vigila la pull request. Un linter que solo falla en la CI se trata de la misma forma: corríjalo
si es peligroso, si no, acepte sus errores con un umbral.

#### Lo que debería ver ahora

La pull request fusionada **(6)**, con una comprobación **MegaLinter** en verde, y el comentario de MegaLinter
indicando **Success** **(7)**. Un linter con deuda aceptada sigue mostrando sus errores, marcados como no
bloqueantes.

![La pull request Set up MegaLinter, marcada Merged](../../_assets/annotated/web/pr-setup-merged.png)

![El comentario de MegaLinter en la pull request: MegaLinter analysis Success, cada linter con 0 errores](../../_assets/annotated/web/pr-setup-success.png)

## Si algo sale mal

- **El agente desactiva un linter para llegar al verde**: niéguese. Un umbral mantiene el linter en
  ejecución y sus informes; `DISABLE_LINTERS` lo oculta
- **El agente quiere corregirlo todo primero**: está permitido, pero no es necesario. Diga "acepte el
  resto como deuda, la saldamos en el Nivel 2"
- **SPELL_LYCHEE falla en un enlace que funciona en su navegador**: algunos sitios bloquean los robots.
  Pida a su agente que excluya esa URL concreta en un `lychee.toml`, con un comentario
- **zizmor falla con `401 Unauthorized`**: necesita el token del workflow para sus auditorías en línea.
  Pida a su agente que añada `GITHUB_TOKEN` a `ACTION_ZIZMOR_UNSECURED_ENV_VARIABLES` en
  `.mega-linter.yml`, con un comentario
- **zizmor señala `unpinned-uses` en el workflow de MegaLinter**: fije las demás acciones a un SHA de
  commit, pero mantenga `oxsecurity/megalinter@beta`: el curso sigue la beta, y un SHA la congelaría.
  Permita esa etiqueta en un `zizmor.yml` (política `unpinned-uses` `"oxsecurity/*": ref-pin`), con un
  comentario
- **La CI falla en un linter que pasó en nativo**: es normal, la CI ejecuta más linters. Lea el
  comentario de la pull request

## Verifique su trabajo

```text title="Pídale a su agente"
Verifique mi trabajo de los Laboratorios 1.3 y 1.4:
npx -y github:oxsecurity/megalinter-training check --lab 1.3
npx -y github:oxsecurity/megalinter-training check --lab 1.4
```

## Para profundizar

- [Configurar los linters](https://megalinter.io/latest/config-linters/): argumentos, archivos de configuración, rutas de reglas
- [Activación y desactivación](https://megalinter.io/latest/config-activation/): `DISABLE_ERRORS_LINTERS`
- [ruff en MegaLinter](https://megalinter.io/latest/descriptors/python_ruff/): la página de cada linter indica su `_DISABLE_ERRORS_IF_LESS_THAN`
- [Todas las variables de configuración](https://megalinter.io/latest/config-variables/)
