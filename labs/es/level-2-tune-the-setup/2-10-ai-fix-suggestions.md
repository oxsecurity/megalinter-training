---
id: lab-2-10
title: "Laboratorio 2.10 - Sugerencias de corrección por IA en los comentarios de pull request"
description: "Active el LLM advisor con una clave gratuita de Google AI Studio y lea sus sugerencias en una pull request."
level: 2
lab: 10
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
source_rev: "9ef1849963a7"
---

# Laboratorio 2.10 - Sugerencias de corrección por IA en los comentarios de pull request

No todos los colaboradores trabajan con un agente de programación. El LLM advisor añade una sugerencia de
corrección para cada error directamente en el comentario de MegaLinter de la pull request, para que
cualquiera que lo lea sepa qué cambiar.

## La situación

Personas de otros equipos abren pull requests en Patchwork desde el editor web de GitHub. Ven una
comprobación en rojo y una lista de errores, y no saben por dónde empezar. Maya quiere sugerencias junto a
los errores.

## Antes de empezar

- El Laboratorio 2.9 está terminado
- Una cuenta de Google, para crear una clave gratuita en [Google AI Studio](https://aistudio.google.com/apikey)

## Pasos

### 1. Cree la clave y guárdela

Objetivo: una clave de modelo en los secretos de su fork.

#### Qué hacer

1. Cree una API key en Google AI Studio y cópiela.
2. En su fork, abra **Settings**, **Secrets and variables**, **Actions** y luego **New repository secret**:
   nombre `GOOGLE_API_KEY`, valor la clave.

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
    Siguiendo https://megalinter.io/beta/llm-advisor/, active el LLM advisor en
    Patchwork con un modelo Gemini rápido y nuestro secreto GOOGLE_API_KEY. No fusione
    nada todavía.
    ```

#### Por qué

`LLM_ADVISOR_ENABLED`, `LLM_PROVIDER` y `LLM_MODEL_NAME` son suficientes. `LLM_ADVISOR_LEVEL` decide
si los warnings también reciben sugerencias; el valor por defecto, solo errores, mantiene pocas llamadas.

#### Lo que debería ver ahora

`LLM_PROVIDER: google` y `LLM_MODEL_NAME` en `.mega-linter.yml` o en el workflow, y `GOOGLE_API_KEY` pasada
al paso de MegaLinter desde el secreto. El workflow ya contiene `LLM_ADVISOR_ENABLED`, como una expresión que
omite las pull requests de los bots: consérvela, tiene prioridad sobre `.mega-linter.yml`.

### 3. Vea una sugerencia

Objetivo: un comentario de pull request con sugerencias de IA.

#### Qué hacer

1. Envíe:

    ```text title="Pídale a su agente"
    En esa rama, añada a propósito una variable sin usar en una función de la API. Omita
    los git hooks y la comprobación en mi máquina, solo por esta vez: quiero que la
    encuentre la CI. Abra una pull request, y avíseme cuando se publique el comentario de
    MegaLinter.
    ```

2. Lea el comentario: en **Detailed Issues**, despliegue un linter con errores. Debajo de su log está
   **AI-Powered Fix Suggestions**. Léala ahora: la siguiente ejecución reemplaza el texto del comentario.
3. Pida a su agente que elimine el error deliberado, espere a que esté en verde y fusione. Luego dígale que
   vuelva a un `main` actualizado.

#### Lo que debería ver ahora

El comentario con sugerencias en la pull request, y luego la pull request fusionada en verde.

## Si algo sale mal

- **No hay sección de IA en el comentario**: revise el log del job para el advisor; allí se muestra un
  nombre de modelo incorrecto o un error de cuota
- **El log del job no dice nada del advisor**: sin clave, se desactiva solo. Pida a su agente que compruebe que
  el workflow pasa `GOOGLE_API_KEY` al paso de MegaLinter
- **Errores 429**: la cuota gratuita es por minuto y por día. Vuelva a ejecutar el job más tarde

## Verifique su trabajo

```text title="Pídale a su agente"
Verifique mi trabajo del Laboratorio 2.10 con la CLI del curso:
npx -y github:oxsecurity/megalinter-training check --lab 2.10
```

## Para profundizar

- [LLM advisor](https://megalinter.io/beta/llm-advisor/) y [proveedores de LLM](https://megalinter.io/beta/llm-providers/)
