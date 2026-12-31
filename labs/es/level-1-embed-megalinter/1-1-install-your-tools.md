---
id: lab-1-1
title: "Laboratorio 1.1 - Instale su agente y el plugin de MegaLinter"
description: "Instale un agente de programación, Node.js, uv, Git y la CLI de GitHub, y luego añada el plugin de MegaLinter a su agente."
level: 1
lab: 1
lang: es
depends_on:
  variables: []
  runner_options: []
  skills: [megalinter-setup, megalinter-check, megalinter-fix]
  linters: []
  reporters: []
  ci: []
  docs: [agent-plugins, install-native, coding-agents]
  hooks: []
screenshots:
  - annotated/agent/1-1-tools
  - annotated/agent/1-1-agent
  - annotated/agent/1-1-skills
  - annotated/agent/1-1-check
source_rev: "edb48b30418a"
---

# Laboratorio 1.1 - Instale su agente y el plugin de MegaLinter

Todo lo que hace en este curso pasa por un agente de programación. Este laboratorio lo instala, junto con
las pocas herramientas que necesita y el plugin de MegaLinter, que le enseña a configurar MegaLinter. Salvo
una aprobación en el Laboratorio 2.8, es el único laboratorio en el que usted escribe los comandos.

## La situación

Es su primera mañana en OX Security. Maya le envía el enlace a Patchwork y una sola frase: "Ponle
MegaLinter, tu agente sabe cómo." Antes de eso, su portátil necesita las herramientas.

## Antes de empezar

- Una cuenta de GitHub. Si no la tiene, cree una gratis en [github.com/signup](https://github.com/signup)
- Una terminal: Terminal en macOS, cualquier shell en Linux, **Git Bash** en Windows (se instala en el paso 1)

## Pasos

### 1. Instale Node.js, Git, la CLI de GitHub y uv

Objetivo: tener las cuatro herramientas de las que dependen MegaLinter y el curso.

#### Qué hacer

1. Instálelas con su gestor de paquetes:

    === "Windows"

        ```bash title="Ejecute en una terminal"
        winget install --id OpenJS.NodeJS.LTS -e
        winget install --id Git.Git -e
        winget install --id GitHub.cli -e
        winget install --id astral-sh.uv -e
        ```

        Cierre la terminal y abra **Git Bash** desde el menú Inicio para el resto del curso.

    === "macOS"

        ```bash title="Ejecute en una terminal"
        brew install node git gh uv
        ```

    === "Linux"

        Instale Git desde su distribución, y Node.js 24 LTS (24.11 o posterior) desde
        [nodejs.org](https://nodejs.org/), porque las distribuciones suelen traer uno más antiguo. Luego:

        ```bash title="Ejecute en una terminal"
        curl -LsSf https://astral.sh/uv/install.sh | sh
        ```

        y la CLI de GitHub desde [cli.github.com](https://cli.github.com/).

2. Inicie sesión en GitHub con la CLI de GitHub:

    ```bash title="Ejecute en una terminal"
    gh auth login --web --scopes repo,workflow
    ```

#### Por qué

`mega-linter-runner` se ejecuta con Node.js. El modo nativo, que ejecuta los linters en su máquina sin
Docker, usa `uv` para instalar los de Python. El agente usa Git y la CLI de GitHub para hacer push, abrir
pull requests y leer los resultados de la CI, exactamente como lo haría usted.

#### Lo que debería ver ahora

`node --version` **(1)**, `git --version` **(2)**, `uv --version` **(3)** y `gh auth status` **(4)** responden
sin error.

![Un terminal: node, git y uv muestran su versión, y gh auth status indica Logged in to github.com](../../_assets/annotated/agent/1-1-tools.png)

### 2. Instale un agente de programación

Objetivo: tener un agente de programación funcionando en su terminal o en su editor.

#### Qué hacer

1. Elija uno. Cualquiera sirve para todo el curso:

    === "Claude Code"

        ```bash title="Ejecute en una terminal"
        npm install -g @anthropic-ai/claude-code
        claude
        ```

    === "Codex"

        ```bash title="Ejecute en una terminal"
        npm install -g @openai/codex
        codex
        ```

    === "GitHub Copilot"

        ```bash title="Ejecute en una terminal"
        npm install -g @github/copilot
        copilot
        ```

    === "Gemini CLI"

        ```bash title="Ejecute en una terminal"
        npm install -g @google/gemini-cli
        gemini
        ```

    === "Cursor"

        Descargue Cursor desde [cursor.com](https://cursor.com/) y abra su panel de agente.

2. Inicie sesión cuando el agente se lo pida y luego ciérrelo.

#### Por qué

El curso trata de configurar MegaLinter **con** un agente: usted decide lo que quiere, el agente ejecuta
el instalador, edita la configuración y corrige el código, y usted verifica su trabajo. Claude Code es la
referencia de los ejemplos; los prompts están en lenguaje natural y funcionan en los otros cuatro.

#### Lo que debería ver ahora

Su agente arranca y responde a un "hola" **(1)** en su terminal o en su editor.

![Un terminal: claude --version muestra su versión, y claude responde Hello](../../_assets/annotated/agent/1-1-agent.png)

### 3. Añada el plugin de MegaLinter a su agente

Objetivo: darle a su agente las skills de MegaLinter: configuración, verificación y corrección.

#### Qué hacer

1. Instale el plugin:

    === "Claude Code"

        Dentro de Claude Code, escriba:

        ```text title="Escriba en Claude Code"
        /plugin marketplace add oxsecurity/megalinter
        /plugin install megalinter@megalinter
        ```

    === "Codex"

        ```bash title="Ejecute en una terminal"
        codex plugin marketplace add oxsecurity/megalinter
        ```

        Luego abra `/plugins` en Codex e instale **MegaLinter**.

    === "GitHub Copilot"

        ```bash title="Ejecute en una terminal"
        copilot plugin marketplace add oxsecurity/megalinter
        copilot plugin install megalinter@megalinter
        ```

    === "Gemini CLI"

        ```bash title="Ejecute en una terminal"
        gemini extensions install https://github.com/oxsecurity/megalinter
        ```

    === "Cursor"

        Abra **Customize**, luego **Plugins**, añada `https://github.com/oxsecurity/megalinter` como
        fuente de plugins e instale **MegaLinter**.

2. Reinicie su agente.

#### Por qué

El plugin instala cuatro skills: `megalinter` (el punto de entrada), `megalinter-setup`, `megalinter-check`
y `megalinter-fix`. Una skill es un conjunto de instrucciones que su agente carga cuando una tarea
corresponde a ella: con ellas, "configurar MegaLinter" significa ejecutar el instalador oficial con las
opciones correctas, no improvisar. Claude Code, Cursor y GitHub Copilot también reciben tres
subagentes que mantienen los largos logs de la CI fuera de la conversación.

#### Lo que debería ver ahora

Pregunte a su agente "¿Qué skills de MegaLinter tiene?" **(1)**. Le muestra las cuatro skills, del punto
de entrada `megalinter` a `megalinter-fix` **(2)**, y los subagentes que lanzan las skills **(3)**.

![Claude Code enumera las cuatro skills de MegaLinter, cada una con lo que hace, y luego los tres subagentes](../../_assets/annotated/agent/1-1-skills.png)

## Si algo sale mal

- **No se encuentra `winget`**: actualice "App Installer" desde Microsoft Store, o instale cada
  herramienta desde su sitio web
- **`gh auth login` falla detrás de un proxy de empresa**: use `gh auth login --with-token` con un token
  creado en [github.com/settings/tokens](https://github.com/settings/tokens), con los scopes `repo`,
  `workflow`, `read:org` y `gist`
- **El agente no muestra las skills**: reinícielo. Con Claude Code, `/plugin` indica si
  `megalinter@megalinter` está habilitado

## Verifique su trabajo

A partir de ahora, su agente ejecuta las verificaciones del curso. Pídale:

```text title="Pídale a su agente"
Verifique mi trabajo del Laboratorio 1.1 con la CLI del curso:
npx -y github:oxsecurity/megalinter-training check --lab 1.1
```

El agente ejecuta la verificación y lee su resultado **(1)**:

![Claude Code ejecuta la verificación del curso: el Laboratorio 1.1 pasa, las cuatro herramientas están instaladas](../../_assets/annotated/agent/1-1-check.png)

## Para profundizar

- [MegaLinter para agentes de programación](https://megalinter.io/beta/agentic-engineering/)
- [Instalar el plugin para agentes](https://megalinter.io/latest/agent-plugins/) en cada agente
- [Modo nativo](https://megalinter.io/beta/install-native/), que usted configura en el Laboratorio 1.3
