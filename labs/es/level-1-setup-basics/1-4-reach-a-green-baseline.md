---
id: lab-1-4
title: "Laboratorio 1.4 - Lea el informe y alcance una base en verde"
description: "Lea el primer informe de MegaLinter con su agente, corrija lo que es real, justifique lo que no lo es y fusione una pull request en verde."
level: 1
lab: 4
lang: es
depends_on:
  variables: [DISABLE_LINTERS, DISABLE, PYTHON_BANDIT_ARGUMENTS]
  runner_options: [--native]
  skills: [megalinter-check, megalinter-fix]
  linters: [PYTHON_RUFF, PYTHON_FLAKE8, PYTHON_BLACK, PYTHON_BANDIT, PYTHON_MYPY, TYPESCRIPT_ES, COPYPASTE_JSCPD, BASH_SHELLCHECK, BASH_SHFMT, DOCKERFILE_HADOLINT, REPOSITORY_CHECKOV, MARKDOWN_MARKDOWNLINT, SPELL_CSPELL, SPELL_LYCHEE, JSON_JSONLINT, YAML_YAMLLINT, SQL_SQLFLUFF]
  reporters: [GitHubComment, Console]
  ci: [gitHubActions]
  docs: [config-linters, config-variables]
  hooks: []
screenshots:
  - annotated/agent/1-4-report
  - annotated/agent/1-4-fix
  - annotated/agent/1-4-justify
  - annotated/agent/1-4-green
  - annotated/web/pr-mergebox-green
  - annotated/web/pr-setup-merged
  - annotated/web/pr-setup-success
source_rev: b0fdfaa19027
---

# Laboratorio 1.4 - Lea el informe y alcance una base en verde

La primera ejecución de MegaLinter sobre un proyecto de hackathon está en rojo, y de eso se trata. Este
laboratorio la pone en verde de la forma correcta: problemas reales corregidos, falsos positivos
justificados, nada oculto.

## La situación

Su pull request del Laboratorio 1.3 muestra una larga lista de linters en error. La regla de Maya es
sencilla: "En verde porque el código está bien, no porque hayamos apagado las comprobaciones." Una
comprobación en verde que oculta problemas es peor que una en rojo, porque nadie vuelve a mirarla.

## Antes de empezar

- El Laboratorio 1.3 está terminado: la pull request `setup-megalinter` existe y su comprobación de
  MegaLinter está en rojo

## Pasos

### 1. Lea el informe

Objetivo: saber lo que encontró MegaLinter antes de cambiar nada.

#### Qué hacer

1. Envíe **(1)**:

    ```text title="Pídale a su agente"
    Use la skill megalinter-check en mi pull request setup-megalinter. Agrupe los errores
    por linter y, para cada linter, dígame si los hallazgos parecen problemas reales
    o falsos positivos para este proyecto.
    ```

#### Por qué

`megalinter-check` lee los resultados de la CI en lugar de adivinar, y un subagente mantiene los largos
logs fuera de su conversación cuando su agente lo permite. Pedir primero "real o falso positivo" hace
que el agente razone sobre los hallazgos antes de tocar nada.

#### Lo que debería ver ahora

Un resumen agrupado, leído de la CI por un subagente de vigilancia **(2)**: Python (ruff, bandit, mypy...),
TypeScript (eslint), shell, Dockerfile, Markdown, ortografía, JSON, YAML, SQL. La mayoría de los hallazgos son
reales **(3)**. Algunos no lo son, como `assert` en los tests **(4)**.

![Claude Code vigila el job de CI y luego clasifica los hallazgos: una tabla de problemas reales y luego una tabla de falsos positivos](../../_assets/annotated/agent/1-4-report.png)

### 2. Corrija lo que es real

Objetivo: los problemas reales corregidos en el código.

#### Qué hacer

1. Envíe **(1)**:

    ```text title="Pídale a su agente"
    Use la skill megalinter-fix para corregir los problemas reales en la rama setup-megalinter:
    los imports no usados, la consulta SQL construida con formateo de cadenas, el error de tipos
    en el scoring, el entrecomillado de shell, el Dockerfile, el JSON y el YAML rotos, las
    mayúsculas de las palabras clave SQL, las faltas de ortografía, el enlace roto y el código
    TypeScript duplicado. Ejecute la verificación nativa después de las correcciones. No
    desactive ningún linter y no añada supresiones en línea en este paso.
    ```

2. Lea el diff que le muestra el agente. Pida una explicación de cualquier cambio que no entienda.

#### Por qué

Son errores, no estilo: la consulta de `db.py` es una inyección SQL, `scoring.py` suma una cadena a un
número, el script de despliegue falla con una ruta que contiene un espacio. Ejecutar la verificación
nativa después de las correcciones le da una respuesta en segundos, antes de la CI.

<details markdown="1"><summary>Bajo el capó: lo que ejecutó el agente</summary>

```text title="Lo que ejecutó el agente"
npx mega-linter-runner@beta --native
```

Solo se ejecutan los linters de `NATIVE_LINTERS`, en su máquina, sin Docker.

</details>

#### Lo que debería ver ahora

Un diff que toca `api/`, `web/src/`, `scripts/`, `config/`, `db/`, `README.md` y `api/Dockerfile` **(2)**,
una ejecución nativa con muchos menos errores **(3)**, y un resumen de cada corrección **(4)**.

![Claude Code edita los archivos, ejecuta la comprobación nativa y luego enumera lo que corrigió](../../_assets/annotated/agent/1-4-fix.png)

### 3. Justifique lo que no es real

Objetivo: los falsos positivos tratados en la configuración, cada uno con un motivo.

#### Qué hacer

1. Envíe **(1)**:

    ```text title="Pídale a su agente"
    Para los hallazgos que son falsos positivos en este proyecto, configure el linter
    en lugar de cambiar el código: bandit debe aceptar assert en la carpeta tests, y
    decida conmigo sobre los hallazgos de hadolint que considere ruido. Cada
    ajuste o supresión en línea que añada debe llevar un comentario que explique por qué.
    ```

2. Decida con su agente. Dos casos sobre los que reflexionar:
    - `assert` en los tests (bandit B101) es como funciona pytest: configure bandit para los tests y conserve los asserts
    - fijar la versión de cada paquete apt (hadolint DL3008) suele costar más de lo que aporta en una imagen de demostración:
      puede justificarlo, o fijar las versiones

#### Por qué

Un falso positivo tratado en la configuración, con su motivo, es una configuración correcta: la
siguiente persona lee el porqué. Un `# nosec` sin explicación o un linter quitado de la lista es un
agujero que nadie encontrará. La auditoría de la insignia comprueba que cada desactivación tenga un motivo.

#### Lo que debería ver ahora

`.mega-linter.yml` (o un archivo de configuración del linter, como `.bandit.yml` **(2)**) contiene los
ajustes, cada uno con un comentario. Los tests siguen conteniendo sus `assert`. Un hallazgo que resulta
ser real se corrige en su lugar **(3)**.

![Claude Code configura bandit para la carpeta de tests con un comentario, y comprueba que los hallazgos de hadolint eran reales y ya estaban corregidos](../../_assets/annotated/agent/1-4-justify.png)

### 4. Fusione una pull request en verde

Objetivo: MegaLinter en verde en la CI, y la configuración en `main`.

#### Qué hacer

1. Envíe **(1)**:

    ```text title="Pídale a su agente"
    Haga commit y push a la rama setup-megalinter, y luego use la skill megalinter-check
    para vigilar la CI. Si MegaLinter sigue en rojo, corrija los errores restantes de la
    misma forma, primero los problemas reales. Avíseme cuando esté en verde.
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
agente vigila la pull request.

#### Lo que debería ver ahora

La pull request fusionada **(6)**, con una comprobación **MegaLinter** en verde, y el comentario de MegaLinter
indicando que no se encontró ningún error **(7)**.

![La pull request Set up MegaLinter, marcada Merged](../../_assets/annotated/web/pr-setup-merged.png)

![El comentario de MegaLinter en la pull request: MegaLinter analysis Success, cada linter con 0 errores](../../_assets/annotated/web/pr-setup-success.png)

## Si algo sale mal

- **El agente desactiva un linter para llegar al verde**: niéguese. Pregúntele qué hallazgo no pudo
  corregir y decidan juntos si es real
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
Verifique mi trabajo de los Laboratorios 1.3 y 1.4 con la CLI del curso:
npx -y github:oxsecurity/megalinter-training check --lab 1.3
npx -y github:oxsecurity/megalinter-training check --lab 1.4
```

## Para profundizar

- [Configurar los linters](https://megalinter.io/latest/config-linters/): argumentos, archivos de configuración, rutas de reglas
- [Todas las variables de configuración](https://megalinter.io/latest/config-variables/)
