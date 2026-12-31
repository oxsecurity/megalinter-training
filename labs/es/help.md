---
title: "Ayuda"
description: "Qué hacer cuando un laboratorio no sale como está escrito: las causas habituales, cómo volver a empezar y dónde preguntar."
lang: es
source_rev: "da481c489b0d"
---

# Ayuda

## Las causas habituales

- **No se ejecuta nada en su fork**: GitHub desactiva Actions en los forks nuevos. Abra la pestaña
  **Actions** de su fork y haga clic en **I understand my workflows, go ahead and enable them**
- **Su agente hace algo distinto de lo que dice el laboratorio**: los agentes varían de una ejecución a
  otra. Dígale lo que esperaba, con sus propias palabras, e indíquele el paso. Los laboratorios describen
  resultados, no una salida exacta
- **Su agente hace una pregunta para la que el laboratorio no lo preparó**: responda teniendo en cuenta
  el objetivo del paso. Si no está seguro, dígalo en la página del laboratorio (comentarios al final):
  ayuda al siguiente participante
- **Una verificación falla aunque el trabajo parece hecho**: lea el mensaje, indica qué se buscó y
  dónde. La mayoría de las verificaciones leen la rama `main`: fusione primero
- **Un límite de un servicio gratuito**: la clave de Google AI Studio tiene una cuota por minuto y por
  día. Espere y vuelva a intentarlo
- **Su agente no puede fusionar**: su modo de permisos puede rechazar `gh pr merge` como una acción
  arriesgada (el modo auto de Claude Code lo hace). Pulse usted mismo **Merge pull request** en GitHub, y
  luego dígaselo al agente

## Volver a empezar

- **Un laboratorio**: pida a su agente que revierta los commits de ese laboratorio en una rama, y vuelva a
  hacerlo
- **Todo**: elimine su fork en GitHub (**Settings**, **Danger Zone**) y su carpeta en su máquina, vuelva
  a hacer un fork y empiece de nuevo en el [Laboratorio 1.2](level-1-embed-megalinter/1-2-fork-and-meet-patchwork.md). Las insignias ya
  obtenidas siguen siendo suyas

## Preguntar

- Comente al final de la página del laboratorio: los comentarios son GitHub Discussions del repositorio
  del curso
- Informe de un error en un laboratorio con el formulario de issue **Lab error** de
  [oxsecurity/megalinter-training](https://github.com/oxsecurity/megalinter-training/issues/new/choose)
- Un problema con MegaLinter en sí va a
  [oxsecurity/megalinter](https://github.com/oxsecurity/megalinter/issues)

## El comando del curso

Su agente ejecuta el comando del curso por usted. Lo que hace:

| Comando                    | Lo que hace                                                                   |
|:---------------------------|:------------------------------------------------------------------------------|
| `init`                     | Convierte su fork en el repositorio de Patchwork (Laboratorio 1.2)            |
| `check --lab N.M`          | Verifica un laboratorio, a partir de sus repositorios públicos                |
| `check --level N`          | Verifica todos los laboratorios de un nivel                                   |
| `status`                   | Muestra cuánto ha avanzado                                                    |
| `teammate N.M`             | Abre la pull request de un compañero (Laboratorios 2.1, 2.13, 2.12)           |
| `scaffold cli` o `legacy`  | Escribe un proyecto del Nivel 3 en una carpeta nueva                          |
| `claim --level N`          | Da el enlace del formulario de reclamación de la insignia                     |

Cada uno se ejecuta como `npx -y github:oxsecurity/megalinter-training <command>`.
