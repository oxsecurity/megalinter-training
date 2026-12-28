---
id: lab-2-8
title: "Laboratorio 2.8 - Git hooks con el modo nativo"
description: "Compruebe cada commit y cada push en modo nativo con los git hooks de MegaLinter, los haga quien los haga."
level: 2
lab: 8
lang: es
depends_on:
  variables: [NATIVE_LINTERS]
  runner_options: [--install-hooks, --approve-repo, --always-approve-repo, --revoke-repo, --native]
  skills: [megalinter-setup#native-mode]
  linters: [BASH_SHELLCHECK]
  reporters: []
  ci: []
  docs: [install-native]
  hooks: []
screenshots:
  - annotated/agent/2-8-approve
  - annotated/agent/2-8-always
  - annotated/agent/2-8-refused
  - annotated/web/pr-hooks-green
source_rev: "d90732785b80"
---

# Laboratorio 2.8 - Git hooks con el modo nativo

`AGENTS.md` pide a cada agente que compruebe su trabajo. Un git hook lo garantiza: MegaLinter se ejecuta en
cada commit, tanto para las personas como para los agentes, y un error detiene el commit.

## La situación

El agente de Ravi se saltó la comprobación "para ahorrar tiempo", y Aiko hace commit a mano cuando tiene
prisa. Ambos se enteraron en la CI, diez minutos después. Maya: "Las instrucciones se pueden olvidar.
Póngalo donde nadie pueda olvidarlo".

## Antes de empezar

- El Laboratorio 2.7 está terminado

## Pasos

### 1. Instale los hooks

Objetivo: MegaLinter en cada commit y cada push de su clon, y un equipo que sabe cómo hacer lo mismo.

#### Qué hacer

1. Envíe:

    ```text title="Pídale a su agente"
    Instale los git hooks de MegaLinter en esta máquina, en el commit y en el push.
    Explique a mis compañeros en el README cómo instalarlos, en una rama nueva.
    ```

2. La skill `megalinter-setup` instala los hooks en su clon. Indica que algunos linters se omiten hasta que
   usted apruebe el repositorio: es el paso 2.

#### Por qué

Dos hooks, para dos momentos:

| Hook         | Lo que comprueba                                                                    |
|:-------------|:------------------------------------------------------------------------------------|
| `pre-commit` | Los archivos del commit, con `NATIVE_LINTERS`. Las correcciones entran en el commit |
| `pre-push`   | Todo el repositorio, con cada linter de `NATIVE_LINTERS`. No se corrige nada        |

Git nunca instala un hook desde un repositorio que usted clona, por su seguridad: cada compañero de equipo
ejecuta el comando una vez. Por eso el README debe indicarlo.

<details markdown="1"><summary>Bajo el capó: lo que ejecutó el agente</summary>

```text title="Lo que ejecutó el agente"
npx mega-linter-runner@beta --install-hooks pre-commit pre-push
```

Los hooks se escriben en `.git/hooks`, que nunca entra en un commit. No se necesita ninguna otra
herramienta. Un repositorio que ya usa el framework pre-commit puede declarar los hooks de MegaLinter en su
`.pre-commit-config.yaml`.

</details>

#### Lo que debería ver ahora

El agente dice que los dos hooks están instalados, y el README explica cómo los instala un compañero de
equipo.

### 2. Apruebe el repositorio

Objetivo: todos los linters de `NATIVE_LINTERS` se ejecutan en sus hooks.

#### Qué hacer

1. Abra un terminal en su clon y ejecute el comando que le da su agente, que termina en `--approve-repo`.
2. Le pregunta si aprueba el repositorio **(1)**, y enumera los archivos que pueden ejecutar código **(2)** y
   los comandos de la configuración **(3)**. Léalos y luego responda `y` **(4)**. Un comando después de
   `PYTHON_PYLINT_PRE_COMMANDS` solo se ejecuta con pylint, que se queda en la CI. Si ve un `pip install`
   después de un `PRE_COMMANDS` solo, responda `N`: cambiaría los paquetes de su máquina. Pida a su agente
   que lo asocie al linter que lo necesita.
3. Los siguientes laboratorios cambian la configuración muchas veces, y cada cambio le preguntaría de nuevo.
   Este repositorio es su propio fork, donde solo usted y su agente hacen push: ejecute el mismo comando con
   `--always-approve-repo` en lugar de `--approve-repo`, lea la advertencia y luego escriba `always`.

#### Por qué

Un hook se ejecuta solo, también cuando usted cambia a la rama de otra persona. Algunos linters cargan
código del repositorio, como `eslint.config.js` o un plugin de pylint: hasta que usted lo apruebe, los
hooks omiten esos linters y lo indican.

Esta decisión es suya, así que el agente no puede tomarla: el comando solo responde en un terminal.

| Opción                  | Cuando la configuración cambia                                                   | Úsela para                                           |
|:------------------------|:---------------------------------------------------------------------------------|:-----------------------------------------------------|
| `--approve-repo`        | Usted lee el cambio y aprueba de nuevo                                           | Un repositorio que comparte con un equipo            |
| `--always-approve-repo` | No se pregunta nada: cualquier commit futuro puede ejecutar código en su máquina | Un repositorio donde solo usted hace push, como este |

Con `--approve-repo`, un cambio que no puede ejecutar nada, como un comentario, un tiempo límite o un umbral de
errores, conserva la aprobación. `--revoke-repo` quita las dos: ejecútela cuando termine el curso.

#### Lo que debería ver ahora

El terminal confirma que el repositorio está aprobado **(5)**:

![El terminal pide la aprobación, enumera los archivos de configuración y los comandos pip de pylint y ty, y luego muestra la respuesta "y" y el mensaje Approved](../../_assets/annotated/agent/2-8-approve.png)

Luego `--always-approve-repo` dice lo que usted acepta, y espera la palabra `always`:

![El terminal avisa de que cualquier commit futuro en esta carpeta puede ejecutar código en esta máquina, dice que --approve-repo es más seguro, y luego muestra la respuesta always y el mensaje Always approved](../../_assets/annotated/agent/2-8-always.png)

### 3. Vea cómo el hook rechaza un commit incorrecto

Objetivo: ver funcionar el hook, una vez, de verdad.

#### Qué hacer

1. Envíe **(6)**:

    ```text title="Pídale a su agente"
    He aprobado el repositorio. En la misma rama, añada un script scripts/hello.sh que
    ejecute echo $1, y haga commit enseguida. Muéstreme lo que dice el hook, luego
    corríjalo y vuelva a hacer commit.
    ```

#### Por qué

Un hook que nunca ha visto fallar es un hook en el que no confía. Este ejecuta shellcheck sobre el nuevo
script y rechaza el commit, en segundos, antes de que nada llegue a la CI.

El hook solo ve los archivos del commit. Un nuevo error en un linter que todavía tiene un umbral del
Laboratorio 1.4 puede quedar por debajo de él ahí, y la CI, que cuenta todo el repositorio, lo rechaza:
una razón más para saldar la deuda.

#### Lo que debería ver ahora

Un primer commit rechazado por el hook, con el hallazgo de shellcheck **(7)**. El agente pone el argumento
entre comillas **(8)**, y el segundo commit pasa el hook.

![VS Code muestra scripts/hello.sh con el argumento entre comillas, junto al hallazgo de shellcheck que rechazó el primer commit](../../_assets/annotated/agent/2-8-refused.png)

### 4. Fusione

Objetivo: las instrucciones para sus compañeros en `main`.

#### Qué hacer

1. Envíe:

    ```text title="Pídale a su agente"
    Haga push, vigile la pull request hasta que esté en verde y luego fusiónela.
    ```

    El hook de push se ejecuta primero, y luego la CI de la pull request. Los hooks solo ejecutan los
    linters de `NATIVE_LINTERS`: la CI todavía puede encontrar algo, y el agente lo corrige antes de
    fusionar.

#### Por qué

Ahora tiene tres capas, de la más rápida a la más completa: el agente comprueba porque `AGENTS.md` lo pide,
el hook comprueba porque git lo ejecuta, la CI comprueba porque `main` lo exige. Un hook se puede saltar con
`git commit --no-verify`: solo la CI no se puede saltar.

#### Lo que debería ver ahora

El comentario de MegaLinter de la pull request **(9)**, y luego el README en `main`.

![El comentario de MegaLinter de la pull request de los hooks](../../_assets/annotated/web/pr-hooks-green.png)

## Si algo sale mal

- **El hook dice que un linter no está instalado**: un hook nunca instala nada. Pida a su agente que vuelva
  a instalar los hooks, lo que instala los linters que faltan
- **El hook dice que se omitieron linters, porque el repositorio no está aprobado con su configuración
  actual**: usted lo aprobó con `--approve-repo`, y cambió la configuración de MegaLinter, o un archivo que
  puede cargar código. Lea el cambio, luego repita el paso 2 y dígaselo a su agente. Mientras tanto, esos
  linters se siguen ejecutando en la CI
- **Su agente quiere aprobar el repositorio por su cuenta**: no puede, y no debe. El comando es para usted
- **Ya existe un hook**: MegaLinter no lo reemplaza. Diga a su agente si debe conservarlo
- **`ty` no encuentra `requests` en su máquina**: su `PYTHON_TY_PRE_COMMANDS` lo instala, en el entorno del
  linter y no en su Python, una vez que usted aprobó el repositorio
- **Un linter falla en su máquina y pasa en la CI**, como ESLint que no puede cargar los
  paquetes que requiere `eslint.config.js`: la imagen Docker los tiene, su máquina no. Pida a su agente que
  deje ese linter solo en la CI, fuera de `NATIVE_LINTERS`
- **El agente hace commit con `--no-verify`**: niéguese, y añada a `AGENTS.md` que los hooks nunca se saltan

## Verifique su trabajo

La verificación lee el README, o el `.pre-commit-config.yaml` de un repositorio que usa el framework
pre-commit.

```text title="Pídale a su agente"
Verifique mi trabajo del Laboratorio 2.8:
npx -y github:oxsecurity/megalinter-training check --lab 2.8
```

## Para profundizar

- [Git hooks del modo nativo](https://megalinter.io/beta/install-native/#git-hooks)
- [Seguridad de los hooks](https://megalinter.io/beta/install-native/#security-of-the-hooks)
- [Aprobar siempre un repositorio](https://megalinter.io/beta/install-native/#always-approve-a-repository), y lo que usted acepta con esa opción
