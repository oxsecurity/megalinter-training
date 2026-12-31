---
id: lab-3-9
title: "Laboratorio 3.9 - Proyecto final: el servicio heredado en la configuración completa de la plataforma"
description: "Ponga reviewer-stats en la configuración compartida, el flavor personalizado y los hooks, sin ningún error pendiente."
level: 3
lab: 9
lang: es
depends_on:
  variables: [EXTENDS, DISABLE_ERRORS_LINTERS, NATIVE_LINTERS]
  runner_options: [--native-setup, --install-hooks, --approve-repo, --revoke-repo]
  skills: [megalinter-setup, megalinter-check, megalinter-fix]
  linters: [PYTHON_RUFF, PYTHON_BANDIT, BASH_SHELLCHECK, DOCKERFILE_HADOLINT, SQL_SQLFLUFF, MARKDOWN_MARKDOWNLINT, SPELL_CSPELL]
  reporters: []
  ci: [gitHubActions]
  docs: [custom-flavors, install-native]
  hooks: []
screenshots:
  - annotated/agent/3-9-plan
  - annotated/agent/3-9-done
source_rev: "3c2d7d3e5447"
---

# Laboratorio 3.9 - Proyecto final: el servicio heredado en la configuración completa de la plataforma

El último laboratorio lo reúne todo en el servicio que más lo necesitaba. Usted decide los prompts: lo que
cuenta es el resultado.

!!! info "Cuándo lo necesita"

    Cuando un repositorio tiene que usarlo todo a la vez. Pocos lo hacen: este laboratorio comprueba que
    usted sabe combinar las piezas.

## La situación

El equipo de Ravi se acostumbró a MegaLinter en `reviewer-stats` durante el despliegue progresivo. Ahora
quiere que sea como Patchwork: las reglas compartidas, la imagen rápida, los hooks, y ninguna deuda pendiente.

## Antes de empezar

- Los Laboratorios 3.1 a 3.8 están terminados

## Pasos

### 1. Termine el despliegue

Objetivo: `reviewer-stats` en la configuración completa de la plataforma.

#### Qué hacer

1. Trabaje con su agente en `megalinter-training-legacy`, una pull request cada vez. Lo que debe cumplirse
   al final:
    - su `.mega-linter.yml` extiende la configuración compartida
    - su workflow ejecuta su flavor personalizado (añada al flavor los linters que necesite si falta alguno)
    - su `README.md` indica al equipo cómo instalar los git hooks de MegaLinter, y se ejecutan en su clon,
      que usted aprueba en un terminal como en el Laboratorio 2.8
    - `DISABLE_ERRORS_LINTERS` está vacío: cada error heredado está corregido, o justificado con un motivo.
      Solo `SPELL_LYCHEE`, que la configuración compartida deja como no bloqueante, puede quedarse
    - la última ejecución de MegaLinter en su rama `main` está en verde: desde el Laboratorio 3.8, los push
      a `main` analizan todo el repositorio
2. Dé estos cinco puntos a su agente y pídale primero un plan. Propone una pull request por tipo de
   corrección, con los errores que elimina cada una **(1)**, cómo comprueba cada fusión **(2)**, y las
   decisiones que necesita de usted antes de empezar, como un error que justificar o el usuario de un
   contenedor. Respóndalas y déjele avanzar por las pull requests: puede dejar que fusione cada una cuando esté en
   verde

![El plan del agente para el servicio legacy: una pull request por tipo de corrección con los errores que elimina, y cómo se comprueba cada fusión](../../_assets/annotated/agent/3-9-plan.png)

#### Por qué

Este es el trabajo del platform engineer: un único conjunto de reglas, una única imagen, una respuesta
local rápida y la CI como control final, tanto en el código antiguo como en el nuevo. Los laboratorios
anteriores le dieron todas las piezas; este le pide ensamblarlas sin prompts paso a paso.

#### Lo que debería ver ahora

Los cinco puntos cumplidos, y en verde. El agente comprueba cada uno en `main` **(3)**, enumera las
excepciones que añadió con sus motivos **(4)** y lo que el análisis no pudo probar, para que usted lo
compruebe **(5)**:

![El informe final del agente: los cinco puntos cumplidos en main, las excepciones añadidas con sus motivos y lo que no pudo verificar](../../_assets/annotated/agent/3-9-done.png)

## Ha terminado el curso

Usted hizo que MegaLinter formara parte de cómo su equipo entrega con agentes de programación, lo ajustó, y
luego fue más allá: configuración compartida, comprobaciones obligatorias en todas partes, su propia regla,
su propia imagen, observabilidad y un despliegue progresivo en código heredado. En sus propios repositorios,
empiece con el Nivel 1, ajuste con el Nivel 2 y tome del Nivel 3 solo lo que necesite.

Su máquina todavía confía en los repositorios de prácticas: abra un terminal en su clon de Patchwork, y luego en
su clon de `megalinter-training-legacy`, y ejecute en cada uno el comando de aprobación del Laboratorio 2.8 con
`--revoke-repo`.

## Si algo sale mal

- **Al flavor le falta un linter que reviewer-stats necesita**: añádalo a `megalinter-custom-flavor.yml`,
  espere a que termine la compilación y vuelva a ejecutar el workflow del proyecto heredado
- **Una comprobación de code scanning de GitHub está en rojo**: el agente añadió la subida a la pestaña
  Security, que informa de toda la deuda a la vez. No es uno de los cinco puntos: pídale que deje fuera esa
  subida
- **Una corrección en el código heredado cambia su comportamiento**: `reviewer-stats` no tiene tests. Pida
  a su agente que añada un test antes de una corrección arriesgada

## Verifique su trabajo

```text title="Pídale a su agente"
Verifique mi trabajo del Nivel 3 con la CLI del curso:
npx -y github:oxsecurity/megalinter-training check --level 3
```

Luego reclame su insignia **MegaLinter Platform Engineer**:

```text title="Pídale a su agente"
Deme el enlace para reclamar mi insignia del Nivel 3:
npx -y github:oxsecurity/megalinter-training claim --level 3
```

## Para profundizar

- [Documentación de MegaLinter](https://megalinter.io/latest/)
- Dé una estrella a [oxsecurity/megalinter](https://github.com/oxsecurity/megalinter) si el curso le ayudó
