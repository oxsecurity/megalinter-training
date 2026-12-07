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
screenshots:
  - annotated/agent/3-11-agents
  - annotated/agent/3-11-skills
source_rev: "1db0050fecba"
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
    Escriba un AGENTS.md corto que pida a todo agente de programación verificar su trabajo
    en Patchwork con MegaLinter antes de hacer commit, y no desactivar nunca una regla sin
    una razón. Haga que el archivo de instrucciones propio de nuestro agente apunte a él.
    ```

#### Por qué

La mayoría de los agentes de programación leen `AGENTS.md`. Algunos leen primero su propio archivo: una
referencia de una línea evita mantener dos textos sincronizados.

#### Lo que debería ver ahora

`AGENTS.md` con las reglas de su configuración: verificar con MegaLinter antes de hacer commit **(1)**,
nunca desactivar una regla sin motivo **(2)**. El agente las resume **(3)**, y crea o completa su propio
archivo de instrucciones como referencia **(4)**:

![VS Code muestra AGENTS.md con sus dos reglas, junto al resumen del agente y la referencia CLAUDE.md que creó](../../_assets/annotated/agent/3-11-agents.png)

### 2. Comparta las skills con el repositorio

Objetivo: todo agente puede cargar las skills de MegaLinter, incluso sin el plugin.

#### Qué hacer

1. Envíe:

    ```text title="Pídale a su agente"
    Ponga las skills de MegaLinter a disposición de todos los agentes que trabajan en
    Patchwork (https://megalinter.io/latest/install-agent-skills/), y ponga en verde una
    pull request con esto y AGENTS.md.
    ```

2. Fusiónela.

#### Por qué

Una skill incluida en el repositorio viaja con él: un compañero que clona Patchwork obtiene las skills de
la versión que el equipo acordó. Claude Code también puede activar un plugin para un proyecto en su
`.claude/settings.json` incluido en el repositorio.

#### Lo que debería ver ahora

Las skills en el repositorio (por ejemplo `.agents/skills/megalinter-check/SKILL.md`), o el plugin
activado en `.claude/settings.json`, y la pull request fusionada. La primera ejecución puede fallar por las
skills copiadas: el agente las excluye entonces con un motivo en `.mega-linter.yml` **(5)**, explica por
qué **(6)** y señala las excepciones que un revisor debe mirar, como pide `AGENTS.md` **(7)**:

![VS Code muestra la exclusión de las skills incluidas en el repositorio en .mega-linter.yml, junto a la explicación del agente sobre la primera ejecución fallida y cada excepción](../../_assets/annotated/agent/3-11-skills.png)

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
