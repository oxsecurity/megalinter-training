---
id: lab-3-11
title: "Laboratorio 3.11 - Todos los agentes del equipo usan MegaLinter"
description: "Haga commit de las skills de MegaLinter y de las instrucciones para agentes, para que el agente de cada compañero verifique su propio trabajo."
level: 3
lab: 11
lang: es
depends_on:
  variables: []
  runner_options: []
  skills: [megalinter, megalinter-check, megalinter-fix, megalinter-setup]
  linters: []
  reporters: []
  ci: []
  docs: [install-agent-skills, agent-plugins, agentic-engineering]
  hooks: []
source_rev: 8c83b6f3cd70
---

# Laboratorio 3.11 - Todos los agentes del equipo usan MegaLinter

Usted instaló el plugin de MegaLinter en su propia máquina. Sus compañeros usan otros agentes, y algunos
nunca instalaron nada. Este laboratorio coloca en el propio repositorio lo que todo agente necesita.

## La situación

Aiko usa Codex, Tomás usa Copilot, Ravi usa Cursor. Sus agentes escriben código que falla en MegaLinter
en la CI, porque nada les dice que verifiquen antes. Maya: "Haga que el repositorio enseñe a los agentes."

## Antes de empezar

- Los Laboratorios 3.1 a 3.10 están terminados

## Pasos

### 1. Escriba las instrucciones para los agentes

Objetivo: un archivo que todo agente lee y que le indica usar MegaLinter.

#### Qué hacer

1. Envíe:

    ```text title="Pídale a su agente"
    Escriba un AGENTS.md en la raíz de Patchwork para todos los agentes de programación: cómo ejecutar
    la verificación nativa de MegaLinter antes de hacer commit, que la CI ejecuta más linters, que una
    desactivación siempre necesita un motivo, y que usen las skills de MegaLinter para verificar y
    corregir. Que sea breve. Si nuestro agente lee otro archivo por defecto (CLAUDE.md, GEMINI.md,
    .github/copilot-instructions.md), haga que ese archivo apunte a AGENTS.md.
    ```

#### Por qué

La mayoría de los agentes de programación leen `AGENTS.md`. Algunos leen primero su propio archivo: una
referencia de una línea evita mantener dos textos sincronizados.

#### Lo que debería ver ahora

`AGENTS.md` con las reglas de su configuración, y referencias donde su agente las necesita.

### 2. Comparta las skills con el repositorio

Objetivo: todo agente puede cargar las skills de MegaLinter, incluso sin el plugin.

#### Qué hacer

1. Envíe:

    ```text title="Pídale a su agente"
    Lea https://megalinter.io/latest/install-agent-skills/ y haga que las skills de MegaLinter
    estén disponibles para todos los agentes que trabajan en este repositorio: haga commit de ellas
    en el proyecto, o active el plugin para el proyecto donde el agente lo permita. Luego abra una
    pull request con esto y AGENTS.md, y vigílela hasta que esté en verde.
    ```

2. Fusiónela.

#### Por qué

Una skill incluida en el repositorio viaja con él: un compañero que clona Patchwork obtiene las skills de
la versión que el equipo acordó. Claude Code también puede activar un plugin para un proyecto en su
`.claude/settings.json` incluido en el repositorio.

#### Lo que debería ver ahora

Las skills en el repositorio (por ejemplo `.agents/skills/megalinter-check/SKILL.md`), o el plugin
activado en `.claude/settings.json`, y la pull request fusionada.

## Si algo sale mal

- **MegaLinter analiza las skills incluidas en el repositorio**: son Markdown y siguen las reglas de
  MegaLinter; si un linter no está de acuerdo con ellas, excluya la carpeta de las skills con un motivo
- **Dos copias de las skills**: el plugin y las skills incluidas en el repositorio cargan las skills dos
  veces. Conserve una sola

## Verifique su trabajo

```text title="Pídale a su agente"
Verifique mi trabajo del Laboratorio 3.11 con la CLI del curso:
npx -y github:oxsecurity/megalinter-training check --lab 3.11
```

## Para profundizar

- [MegaLinter para agentes de programación](https://megalinter.io/beta/agentic-engineering/)
- [Instalar las skills](https://megalinter.io/latest/install-agent-skills/)
