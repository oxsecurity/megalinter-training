---
title: "Insignias"
description: "Una insignia por nivel, otorgada por una auditoría automática de sus repositorios públicos."
lang: es
source_rev: "8f2900787a01"
---

# Insignias

Cada nivel tiene una insignia. Usted la reclama con un issue de GitHub; un workflow audita sus repositorios
públicos y responde en el issue en pocos minutos.

| Nivel | Insignia                     |
|:------|:-----------------------------|
| 1     | MegaLinter Setup Basics      |
| 2     | MegaLinter Setup Expert      |
| 3     | MegaLinter Platform Engineer |

## Lo que significa una insignia

Una insignia registra que sus repositorios estaban en el estado que pide el nivel cuando se ejecutó la
auditoría: un fork con Patchwork, MegaLinter en CI y en modo nativo, pull requests en verde, excepciones
justificadas, etc. **No es una certificación**: demuestra una configuración, no la habilidad de una persona.

La auditoría verifica resultados, nunca cómo llegó usted a ellos. Hacer rebase, hacer squash, editar en la
web o usar otro agente: todo es válido.

## Cómo reclamarla

1. Ejecute la verificación del nivel con su agente hasta que todos los laboratorios pasen:

    ```text title="Pídale a su agente"
    Verifique mi trabajo del Nivel 1 con la CLI del curso:
    npx -y github:oxsecurity/megalinter-training check --level 1
    ```

2. Pida a su agente el enlace de reclamación (`claim --level 1`), ábralo, **elija el nivel en la lista** y
   envíelo. Añada la URL de su perfil de LinkedIn para obtener un enlace "Add to LinkedIn".
3. La auditoría comenta el issue. Cuando pasa, se publica la página de su insignia y se cierra el issue.
   Cuando no pasa, el comentario indica el laboratorio al que debe volver: corríjalo y luego edite el issue
   para ejecutar de nuevo la auditoría.

## Titulares de insignias

<!-- badge-holders -->
