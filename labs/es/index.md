---
title: "Configure MegaLinter con su agente de programación"
description: "Un curso práctico y gratuito: configure MegaLinter v11 con un agente de programación, en modo nativo y en CI, en tres niveles con una insignia cada uno."
lang: es
source_rev: dba9b812d130
---

# Configure MegaLinter con su agente de programación

Un curso práctico y gratuito. Usted configura [MegaLinter](https://megalinter.io/) en un repositorio real,
luego lo ajusta y después lo despliega en toda una plataforma. Su agente de programación escribe: usted
decide, él actúa, y usted verifica lo que hizo.

!!! info "Historia y código ficticios"

    La empresa es real. El hackathon, el equipo, Patchwork y su código son ficticios, y algunos
    problemas del código son deliberados: el curso le enseña a configurar MegaLinter para encontrarlos.

## La historia

Usted acaba de incorporarse a **OX Security**, la empresa que publica MegaLinter, cuya misión es un mundo
donde el software se protege a sí mismo. El mes pasado, un hackathon interno de 48 horas dio origen a
**Patchwork**: un prototipo que reúne en un solo lugar las pull requests abiertas de todos los repositorios
y sugiere quién debería revisar cada una. Ganó. Ahora tiene que poder mantenerse, y Maya, que dirigió el
equipo del hackathon, le da su primera misión: configurar MegaLinter en él.

En el Nivel 2, el resto del equipo sube las partes que nunca fusionó. En el Nivel 3, el equipo de Kwame
mantiene el cliente de línea de comandos de Patchwork en su propio repositorio, y el equipo de plataforma
le pide que incorpore un servicio antiguo sin bloquear a nadie.

## Los niveles

<!-- levels-table -->

## Cómo funciona

- **Usted hace un fork de este curso en GitHub.** Su agente convierte el fork en el repositorio de
  Patchwork: allí es donde usted trabaja, en público, y es lo que lee la auditoría de las insignias
- **Cada acción es una instrucción a su agente de programación**, o un clic en GitHub. Usted lee
  lo que propone el agente, lo acepta o lo corrige, y verifica el resultado. Los comandos solo aparecen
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
- Node.js, Git, la CLI de GitHub y `uv`: el [Laboratorio 1.1](level-1-setup-basics/1-1-install-your-tools.md) los instala
- Alrededor de 1 hora para el Nivel 1, 4 horas para el Nivel 2 y 8 horas y media para el Nivel 3, a su propio ritmo

[Empiece por el Laboratorio 1.1](level-1-setup-basics/1-1-install-your-tools.md){ .md-button .md-button--primary }
