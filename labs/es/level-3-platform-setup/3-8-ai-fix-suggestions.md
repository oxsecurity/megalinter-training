---
id: lab-3-8
title: "Laboratorio 3.8 - Sugerencias de corrección por IA en los comentarios de pull request"
description: "Active el LLM advisor con una clave gratuita de Google AI Studio y lea sus sugerencias en una pull request."
level: 3
lab: 8
lang: es
depends_on:
  variables: [LLM_ADVISOR_ENABLED, LLM_PROVIDER, LLM_MODEL_NAME, LLM_ADVISOR_LEVEL, GOOGLE_API_KEY]
  runner_options: []
  skills: [megalinter-setup]
  linters: []
  reporters: [GitHubComment]
  ci: [gitHubActions]
  docs: [llm-advisor, llm-providers]
  hooks: []
source_rev: e9eb01a3efeb
---

# Laboratorio 3.8 - Sugerencias de corrección por IA en los comentarios de pull request

No todos los compañeros trabajan con un agente de programación. El LLM advisor añade una sugerencia de
corrección para cada error directamente en el comentario de MegaLinter de la pull request, para que
cualquiera que lo lea sepa qué cambiar.

## La situación

Personas de otros equipos abren pull requests en Patchwork desde el editor web de GitHub. Ven una
comprobación en rojo y una lista de errores, y no saben por dónde empezar. Maya quiere sugerencias junto a
los errores.

## Antes de empezar

- El Laboratorio 3.7 está terminado
- Una cuenta de Google, para crear una clave gratuita en [Google AI Studio](https://aistudio.google.com/apikey)

## Pasos

### 1. Cree la clave y guárdela

Objetivo: una clave de modelo en los secretos de su fork.

#### Qué hacer

1. Cree una API key en Google AI Studio y cópiela.
2. En su fork, añada el secreto de repositorio `GOOGLE_API_KEY` con la clave.

#### Por qué

El nivel gratuito de Google AI Studio basta para algunas pull requests al día. La clave se queda en los
secretos de GitHub. El advisor omite las pull requests abiertas por bots, para ahorrar llamadas.

#### Lo que debería ver ahora

`GOOGLE_API_KEY` en los secretos del repositorio.

### 2. Active el advisor

Objetivo: sugerencias de IA en el comentario de MegaLinter de la pull request.

#### Qué hacer

1. Envíe:

    ```text title="Pídale a su agente"
    Siguiendo https://megalinter.io/latest/llm-advisor/, active el LLM advisor en
    Patchwork con un modelo Gemini rápido y nuestro secreto GOOGLE_API_KEY. No fusione
    nada todavía.
    ```

#### Por qué

`LLM_ADVISOR_ENABLED`, `LLM_PROVIDER` y `LLM_MODEL_NAME` son suficientes. `LLM_ADVISOR_LEVEL` decide
si los warnings también reciben sugerencias; el valor por defecto, solo errores, mantiene pocas llamadas.

#### Lo que debería ver ahora

Los tres ajustes en `.mega-linter.yml` o en el workflow, y el secreto pasado al paso.

### 3. Vea una sugerencia

Objetivo: un comentario de pull request con sugerencias de IA.

#### Qué hacer

1. Envíe:

    ```text title="Pídale a su agente"
    En esa rama, añada a propósito una variable sin usar en la API y abra una pull
    request. Avíseme cuando se publique el comentario de MegaLinter.
    ```

2. Lea el comentario: debajo de los errores, una sección **AI-Powered Fix Suggestions**.
3. Pida a su agente que elimine el error deliberado, espere a que esté en verde y fusione.

#### Lo que debería ver ahora

El comentario con sugerencias en la pull request, y luego la pull request fusionada en verde.

## Si algo sale mal

- **No hay sección de IA en el comentario**: revise el log del job para el advisor; allí se muestra un
  nombre de modelo incorrecto o un error de cuota
- **Errores 429**: la cuota gratuita es por minuto. Vuelva a ejecutar el job más tarde

## Verifique su trabajo

```text title="Pídale a su agente"
Verifique mi trabajo del Laboratorio 3.8 con la CLI del curso:
npx -y github:oxsecurity/megalinter-training check --lab 3.8
```

## Para profundizar

- [LLM advisor](https://megalinter.io/latest/llm-advisor/) y [proveedores de LLM](https://megalinter.io/latest/llm-providers/)
