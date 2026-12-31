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
  - annotated/agent/1-4-report-fp
  - annotated/agent/1-4-fix-native
  - annotated/agent/1-4-fix
  - annotated/agent/1-4-justify
  - annotated/agent/1-4-justify-config
  - annotated/agent/1-4-debt-question
  - annotated/agent/1-4-debt
  - annotated/agent/1-4-green
  - annotated/web/pr-mergebox-green
  - annotated/web/pr-setup-merged
  - annotated/web/pr-setup-success
source_rev: "8a90a48c796b"
---

# Laboratorio 1.4 - Lea el informe y alcance una base en verde

La primera ejecución de MegaLinter sobre un proyecto de hackathon está en rojo, y de eso se trata. No
tiene que corregirlo todo antes de fusionar la configuración: este laboratorio corrige lo que no puede
esperar, justifica los falsos positivos y acepta el resto como una deuda que no puede crecer. El Nivel 2
salda esa deuda.

## La situación

Su pull request del Laboratorio 1.3 tiene los tests en verde y una larga lista de linters en error. La
regla de Maya es sencilla: "Corrija hoy lo que es peligroso. Anote el resto, y no deje nunca que crezca." Una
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

Los hallazgos leídos de la CI por un subagente de vigilancia **(2)**, clasificados con el motivo de cada
uno: la mayoría son problemas reales que hay que corregir en el código **(3)**: la inyección SQL, el texto
unido a un número, las dependencias vulnerables, el script de despliegue...

![Claude Code obtiene los resultados de la CI de un subagente de vigilancia y luego enumera los problemas reales en una tabla](../../_assets/annotated/agent/1-4-report.png)

Algunos son falsos positivos que hay que tratar en la configuración **(4)**, como `assert` en los tests, o
las palabras del proyecto que cspell no conoce. El agente también puede señalar problemas que ningún
linter informó.

![La segunda parte de la respuesta del agente: los probables falsos positivos, cada uno con la corrección más acotada](../../_assets/annotated/agent/1-4-report-fp.png)

### 2. Corrija lo que no puede esperar

Objetivo: los problemas peligrosos corregidos hoy.

#### Qué hacer

1. Envíe **(1)**:

    ```text title="Pídale a su agente"
    Corrija ahora los hallazgos peligrosos, en la misma pull request: problemas de
    seguridad y errores reales. Deje el resto para más adelante, y compruebe sus
    correcciones con MegaLinter en mi máquina.
    ```

2. Lea el diff que le muestra el agente. Pida una explicación de cualquier cambio que no entienda.

#### Por qué

Algunos hallazgos no pueden esperar: la consulta de `db.py` es una inyección SQL (bandit), `scoring.py`
une un texto y un número (mypy: esa función falla cuando se la llama, y ningún test la llama), el
script de despliegue falla con una ruta que contiene un espacio (shellcheck), y `settings.yml` define
`timeout` dos veces, así que uno de los dos valores se ignora en silencio (yamllint). El resto, como una variable sin usar o una falta de ortografía, es real pero no urgente. Ejecutar la verificación
nativa después de las correcciones le da una respuesta en segundos, antes de la CI.

<details markdown="1"><summary>Bajo el capó: lo que ejecutó el agente</summary>

```text title="Lo que ejecutó el agente"
npx mega-linter-runner@beta --native
```

Solo se ejecutan los linters de `NATIVE_LINTERS`, en su máquina, sin Docker.

</details>

#### Lo que debería ver ahora

Archivos modificados en `api/`, `scripts/`, `config/` y `web/`: abra uno, como `db.py`, cuya consulta
ahora recibe `repo` como parámetro **(2)**. Cuando el agente ha hecho push de las correcciones, la pestaña
**Files changed** de la pull request muestra cada diff. El agente las comprobó en nativo, en segundos **(3)**:

![Claude Code hizo push de sus correcciones en la misma pull request: las pruebas pasan, y una ejecución nativa de MegaLinter ya no señala shellcheck, ty ni yamllint](../../_assets/annotated/agent/1-4-fix-native.png)

Luego resume cada corrección **(4)**. Los agentes suelen corregir de paso algunos hallazgos fáciles: no
pasa nada.

![VS Code muestra la consulta corregida de db.py junto a la lista de correcciones de Claude Code](../../_assets/annotated/agent/1-4-fix.png)

### 3. Justifique lo que no es real

Objetivo: los falsos positivos tratados en la configuración, cada uno con un motivo.

#### Qué hacer

1. Envíe **(1)**:

    ```text title="Pídale a su agente"
    Trate los falsos positivos en la configuración, cada uno con un motivo.
    ```

2. Si la skill `megalinter-fix` le pregunta cómo tratar alguno, responda:
    - `assert` en los tests (bandit B101): **configurar bandit para la carpeta tests**. Es como funciona pytest
    - fijar la versión de cada paquete apt (hadolint DL3008): **justificarlo** (suele costar más de lo que
      aporta en una imagen de demostración), o pida al agente que fije las versiones
    - desactivar todo un linter (`DISABLE_LINTERS`), por ejemplo `standard` contra su estilo ESLint:
      **no**. El paso 4 explica por qué

#### Por qué

Un falso positivo tratado en la configuración, con su motivo, es una configuración correcta: la
siguiente persona lee el porqué. Un `# nosec` sin explicación o un linter quitado de la lista es un
agujero que nadie encontrará. La auditoría de la insignia comprueba que cada desactivación tenga un motivo.

#### Lo que debería ver ahora

Un archivo de configuración del linter para cada excepción, como `.bandit.yml` **(2)**, o
`.mega-linter.yml`, cada uno con un comentario. El agente enumera cada excepción con su motivo **(3)**. Los
tests siguen conteniendo sus `assert`.

![VS Code muestra .bandit.yml junto a la tabla de excepciones de Claude Code: eslint, bandit, yamllint, pyright, cspell](../../_assets/annotated/agent/1-4-justify.png)

Las claves que hay que leer:

- **`assert_used.skips`** **(2)** en `.bandit.yml`, como `["*/test_*.py"]` o `["*/tests/*.py"]`: bandit ya
  no informa de `assert` (B101) en los archivos de tests. Todas las demás comprobaciones de bandit siguen
  ejecutándose allí, y B101 sigue ejecutándose en el código de la aplicación. MegaLinter encuentra
  `.bandit.yml` por su nombre en la raíz del repositorio. Su agente puede en cambio terminar cada `assert`
  de los tests con `# nosec B101`, con su razón en un comentario en la línea de arriba: bandit omite
  entonces solo esa línea, lo que también vale
- **`# yamllint disable-line rule:truthy`** **(4)** en la línea `on:` del workflow o encima de ella: el
  instalador de la beta lo escribe por usted; si no, su agente lo añade con su razón. yamllint lee `on` como
  el booleano `true`, y GitHub Actions exige esta clave. El comentario desactiva una regla, en una sola línea
- **`ignored: [DL3008]`** en `.hadolint.yaml`, si el agente justifica un hallazgo de hadolint en lugar de
  corregirlo: hadolint ya no pide fijar las versiones de los paquetes `apt-get`, en ningún Dockerfile

![El comentario de yamllint y su razón añadidos encima de on: en el workflow, en la vista de diff de VS Code](../../_assets/annotated/agent/1-4-justify-config.png)

### 4. Acepte el resto como deuda

Objetivo: los hallazgos restantes anotados, y sin poder crecer.

#### Qué hacer

1. Envíe **(1)**:

    ```text title="Pídale a su agente"
    Haga que MegaLinter pase sin corregirlo todo hoy: acepte los errores restantes
    como una deuda que no puede crecer.
    ```

2. El agente pregunta antes de escribir nada **(2)**, una pestaña por decisión:

    ![Claude Code hace dos preguntas: qué recuentos de errores usar, y si usted acepta la política de deuda, que deja fuera todos los linters de seguridad](../../_assets/annotated/agent/1-4-debt-question.png)

    Responda con estas reglas:
    - **Aceptar**: `<LINTER_KEY>_DISABLE_ERRORS_IF_LESS_THAN` para cada linter todavía en error, con el valor
      de su número actual de errores más uno, con un comentario
    - **Aceptar, rara vez**: `DISABLE_ERRORS_LINTERS` para un linter cuyo recuento cambia sin ningún cambio
      en su código, como `SPELL_LYCHEE` (un sitio web puede caer cualquier día), con un comentario
    - **Rechazar**: otro linter en `DISABLE_LINTERS` o `DISABLE`. Ocultan el linter: sus hallazgos desaparecen del
      informe, y nadie salda esa deuda
    - **Rechazar**: cualquier deuda en un linter de seguridad (bandit, checkov, zizmor, los escáneres de
      secretos y de dependencias). Un hallazgo de seguridad se corrige hoy, nunca se acepta: la auditoría
      de la insignia lo rechaza
    - **Hacer push, y usar los recuentos de la CI**: solo la CI ejecuta todos los linters, así que da los
      recuentos exactos
    - **Un hallazgo que no tiene sentido aquí**, como Trivy, que pide un `HEALTHCHECK` en una imagen que
      ejecuta un comando y se detiene: acepte una excepción solo para esta regla, con su motivo

#### Por qué

`PYTHON_RUFF_DISABLE_ERRORS_IF_LESS_THAN: 3` significa: ruff sigue ejecutándose e informa de cada
hallazgo, pero menos de 3 errores no hacen fallar la comprobación. Con 2 errores hoy, la comprobación
está en verde, y un tercer error la hace fallar: la deuda es visible y no puede crecer.
`DISABLE_ERRORS_LINTERS` deja que un linter informe sin fallar nunca, por eso es para el raro linter
cuyo recuento usted no controla. El Nivel 2 baja estos umbrales laboratorio tras laboratorio, y los
elimina.

<details markdown="1"><summary>Bajo el capó: lo que añadió el agente</summary>

```yaml title="Config"
# Accepted lint debt: today's errors pass, one more fails. Lower each threshold as errors are fixed
COPYPASTE_JSCPD_DISABLE_ERRORS_IF_LESS_THAN: 2 # 1 clone today: web/src/drafts.ts copies web/src/api.ts
PYTHON_FLAKE8_DISABLE_ERRORS_IF_LESS_THAN: 3 # 2 errors today
PYTHON_RUFF_DISABLE_ERRORS_IF_LESS_THAN: 2 # 1 error today: == None in api/patchwork/app.py
SPELL_CSPELL_DISABLE_ERRORS_IF_LESS_THAN: 3 # 2 typos in README.md
TYPESCRIPT_ES_DISABLE_ERRORS_IF_LESS_THAN: 2 # 1 error today: unused refreshSeconds
# lychee checks external websites: its count changes without any code change
DISABLE_ERRORS_LINTERS:
  - SPELL_LYCHEE
```

Los linters y los números dependen de lo que quede en su repositorio.

</details>

#### Lo que debería ver ahora

`.mega-linter.yml` con un umbral por cada linter todavía en error, cada uno con un comentario, y ningún
linter nuevo en `DISABLE_LINTERS`. El agente hace commit, push (puede preguntarle antes: responda que sí), y
resume la deuda aceptada **(9)**: ningún umbral en un linter de seguridad.

![VS Code muestra los umbrales en .mega-linter.yml junto al resumen de la deuda aceptada de Claude Code](../../_assets/annotated/agent/1-4-debt.png)

Las claves que hay que leer:

- **`TYPESCRIPT_ES_DISABLE_ERRORS_IF_LESS_THAN: 2`** **(3)**: el error actual de eslint no hace
  fallar la ejecución, un segundo sí. Todos los umbrales tienen esta forma,
  `<LINTER_KEY>_DISABLE_ERRORS_IF_LESS_THAN`, con el valor del recuento actual más uno
- **`PYTHON_FLAKE8_...: 3`** **(4)**, **`PYTHON_RUFF_...: 2`** **(5)** y **`SPELL_CSPELL_...: 3`** **(6)**:
  lo mismo, para flake8, ruff y cspell, con sus propios recuentos
- **jscpd** **(7)**: su recuento es su número de clones, así que recibe el mismo umbral,
  `COPYPASTE_JSCPD_DISABLE_ERRORS_IF_LESS_THAN: 2` para 1 clon. Si su agente subió en su lugar el
  porcentaje `threshold` de `.jscpd.json`, pídale que lo vuelva a poner a 0 y que use el umbral
  de MegaLinter: un porcentaje más alto deja crecer la duplicación sin que nadie lo vea
- **`DISABLE_ERRORS_LINTERS: [SPELL_LYCHEE]`** **(8)**: lychee se ejecuta e informa de sus enlaces rotos,
  pero nunca hace fallar la ejecución, sea cual sea su número

Los linters y los números dependen de lo que quede en su repositorio.

### 5. Fusione una pull request en verde

Objetivo: MegaLinter en verde en la CI, y la configuración en `main`.

#### Qué hacer

1. Envíe **(1)**:

    ```text title="Pídale a su agente"
    Haga commit de todo, incluidos los archivos que MegaLinter corrigió, haga push, y
    avíseme cuando la comprobación de MegaLinter de mi pull request esté en verde.
    ```

    El agente hace push de lo que queda y vigila la CI **(2)**, corrige lo que sigue en rojo, y le avisa
    cuando está en verde **(3)**:

    ![Claude Code vigila la ejecución de su push, corrige los últimos errores de cspell, y luego anuncia MegaLinter en verde con los errores todavía aceptados](../../_assets/annotated/agent/1-4-green.png)

    Si MegaLinter corrigió archivos durante una ejecución en la CI, los sube en un commit "[MegaLinter]
    Apply linters fixes". Sobre un commit subido por un workflow, GitHub no lanza ninguna
    comprobación, o las deja a la espera de una aprobación que usted no necesita dar: el agente hace entonces
    push de un commit vacío, y las comprobaciones vuelven a ejecutarse sobre el código corregido.

2. Cuando la comprobación esté en verde **(4)**, abra la pull request en GitHub y haga clic en
   **Merge pull request** **(5)**.

    ![El bloque de fusión de una pull request: All checks have passed, y el botón verde Merge pull request](../../_assets/annotated/web/pr-mergebox-green.png)

3. Su agente no ve lo que usted hace en GitHub. Dígaselo:

    ```text title="Pídale a su agente"
    He fusionado la pull request: vuelva a un main actualizado.
    ```

#### Por qué

La CI ejecuta todos los linters, no solo los nativos: la verificación ortográfica, la de enlaces y los
escáneres solo se ejecutan allí. Una ejecución nativa en verde no es una CI en verde, y por eso el
agente vigila la pull request. Un linter que solo falla en la CI se trata de la misma forma: corríjalo
si es peligroso, si no, acepte sus errores con un umbral.

#### Lo que debería ver ahora

La pull request fusionada **(6)**, con una comprobación **MegaLinter** en verde, y el comentario de MegaLinter
indicando **Success with warnings** **(7)**. Un linter con deuda aceptada sigue mostrando sus errores, con
su umbral en **Max errors** y un ☑️ en lugar de un ❌ **(8)**. Un linter ⚠️ informa sin bloquear: lychee
por `DISABLE_ERRORS_LINTERS`, y los formateadores como markdownlint, cuyos errores MegaLinter no bloquea
por defecto (`FORMATTERS_DISABLE_ERRORS`). El Nivel 2 lo salda todo.

![La pull request de instalación, marcada Merged](../../_assets/annotated/web/pr-setup-merged.png)

![El comentario de MegaLinter en la pull request: Success with warnings, y jscpd con 1 error para un máximo de 2](../../_assets/annotated/web/pr-setup-success.png)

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
- **zizmor señala `unpinned-uses` en el workflow de MegaLinter**: solo con un workflow escrito por un
  instalador más antiguo. Pida a su agente que fije cada acción a un SHA de commit, con la versión en un comentario. `oxsecurity/megalinter` fijado al commit de su
  etiqueta `beta` sigue ejecutando la imagen `megalinter:beta`: el curso sigue la beta
- **Un linter falla en una descarga, por ejemplo con un error `503`**: un sitio web no respondió. No es un
  hallazgo: pida a su agente que vuelva a ejecutar el job fallido
- **La pull request no tiene ninguna comprobación tras un commit "[MegaLinter] Apply linters fixes"**:
  GitHub no ejecuta workflows sobre un commit subido por un workflow. Pida a su agente que haga push de un
  commit vacío, o vuelva a lanzar el workflow desde la pestaña Actions
- **La CI vuelve a estar en rojo después de los umbrales**: es normal, pueden hacer falta dos o tres push.
  La CI cuenta errores que su máquina no cuenta, y el agente ajusta los últimos linters a partir de su
  informe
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
