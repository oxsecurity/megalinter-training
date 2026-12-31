---
title: "Integre MegaLinter en su entrega con agentes"
description: "Un curso práctico y gratuito: haga que MegaLinter v11 forme parte de cómo los agentes de programación entregan su código, en CI y en modo nativo, en tres niveles con una insignia cada uno."
lang: es
source_rev: "8c8b351de970"
---

# Integre MegaLinter en su entrega con agentes

Los agentes de programación escriben más código del que nadie puede revisar línea por línea. En este curso
práctico y gratuito, usted hace que [MegaLinter](https://megalinter.io/) forme parte de cómo un equipo
entrega con agentes, en un repositorio existente:

1. **El agente escribe** el cambio, en una rama
2. **MegaLinter lo comprueba en la máquina**, en segundos, y el agente corrige lo que encuentra
3. **MegaLinter lo comprueba todo en la CI**, y escribe el resultado en la pull request
4. **Usted revisa y fusiona**: `main` solo acepta verde

Su agente de programación escribe: usted decide, él actúa, y usted verifica lo que hizo.

!!! info "Historia y código ficticios"

    La empresa es real. El hackathon, el equipo, Patchwork y su código son ficticios, y algunos
    problemas del código son deliberados: el curso le enseña a configurar MegaLinter para encontrarlos.

## La historia

Usted acaba de incorporarse a **OX Security**, la empresa que publica MegaLinter, cuya misión es un mundo
donde el software se protege a sí mismo. El mes pasado, un hackathon interno de 48 horas dio origen a
**Patchwork**: un prototipo que reúne en un solo lugar las pull requests abiertas de todos los repositorios
y sugiere quién debería revisar cada una. Ganó, y su equipo sigue construyéndolo con agentes de
programación. Ahora tiene que poder mantenerse, y Maya, que dirigió el equipo del hackathon, le da su
primera misión: hacer que MegaLinter forme parte de cómo se entrega Patchwork.

En el Nivel 2, el resto del equipo sube las partes que nunca fusionó. En el Nivel 3, el equipo de Kwame
mantiene el cliente de línea de comandos de Patchwork en su propio repositorio, y el equipo de plataforma
le pide que incorpore un servicio antiguo sin bloquear a nadie.

## Los niveles

<!-- levels-table -->

- **El Nivel 1** es para cualquier repositorio: la configuración, en CI y en la máquina
- **El Nivel 2** hace que esa configuración sea rápida, precisa y cómoda de usar
- **El Nivel 3** muestra las funciones avanzadas. Un repositorio rara vez las necesita todas: usted prueba
  cada una, para saber cuándo usarla

## Cómo funciona

- **Usted hace un fork de este curso en GitHub.** Su agente convierte el fork en el repositorio de
  Patchwork: allí es donde usted trabaja, en público, y es lo que lee la auditoría de las insignias
- **Cada acción es una instrucción a su agente de programación**, o un clic en GitHub, salvo la
  instalación de las herramientas (Laboratorio 1.1) y una aprobación (Laboratorio 2.8). Usted lee lo que
  propone el agente, lo acepta o lo corrige, y verifica el resultado. Los comandos solo aparecen
  en bloques plegados «Bajo el capó», para mostrar lo que ejecutó el agente
- **Sirve cualquiera de cinco agentes**: Claude Code, Codex, GitHub Copilot, Gemini CLI o Cursor. Las
  instrucciones están en lenguaje natural: escríbalas en su propio idioma si lo prefiere. Claude Code es la referencia de los ejemplos
- **MegaLinter v11.** El curso enseña v11, su modo nativo y sus skills para agentes. Hasta que se publique
  v11, los laboratorios usan su beta
- **Cada laboratorio termina con una verificación** que ejecuta su agente, y cada nivel con una insignia
  que usted reclama mediante un issue de GitHub. Una insignia registra que sus repositorios están en el
  estado que pide el nivel. No es una certificación

## Lo que necesita

- Una cuenta gratuita de GitHub
- Un agente de programación, con una cuenta. Algunos tienen un plan gratuito
- Node.js, Git, la CLI de GitHub y `uv`: el [Laboratorio 1.1](level-1-embed-megalinter/1-1-install-your-tools.md) los instala
- Alrededor de 1 h 35 para el Nivel 1, 4 h 55 para el Nivel 2 y 5 h 20 para el Nivel 3, a su propio ritmo

[Empiece por el Laboratorio 1.1](level-1-embed-megalinter/1-1-install-your-tools.md){ .md-button .md-button--primary }
