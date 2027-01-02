---
id: lab-2-11
title: "Laboratorio 2.11 - Mantenga MegaLinter actualizado"
description: "Deje que Dependabot o Renovate propongan las actualizaciones de MegaLinter, y actualice con su agente."
level: 2
lab: 11
lang: es
depends_on:
  variables: [MEGALINTER_VERSION]
  runner_options: [--upgrade]
  skills: [megalinter-setup]
  linters: []
  reporters: []
  ci: [gitHubActions]
  docs: [install-version]
  hooks: []
screenshots:
  - annotated/agent/2-11-dep
  - annotated/agent/2-11-up
source_rev: "c59c32610ebe"
---

# Laboratorio 2.11 - Mantenga MegaLinter actualizado

Los linters mejoran cada semana: reglas nuevas, menos falsos positivos, correcciones de seguridad. Una
configuración que nunca cambia se queda atrás sin que nadie lo note. Este laboratorio hace que las
actualizaciones lleguen como pull requests, y muestra cómo el agente actualiza una configuración cuando
sale una versión mayor.

## La situación

El equipo de Kwame encontró un MegaLinter de hace dos años en uno de sus repositorios: le faltaban las
reglas que tenían todos los demás. Maya quiere que Patchwork reciba sus actualizaciones sin que nadie tenga
que acordarse.

## Antes de empezar

- El Laboratorio 2.10 está terminado

## Pasos

### 1. Active las actualizaciones automáticas

Objetivo: una pull request cada vez que una action de los workflows tiene una versión nueva.

#### Qué hacer

1. Envíe:

    ```text title="Pídale a su agente"
    Haga que Dependabot proponga actualizaciones semanales de las GitHub Actions de
    Patchwork, en una pull request. Mantenga MegaLinter en la beta, y dígame si
    Dependabot lo actualiza.
    ```

2. Fusiónela, y dígale a su agente: la he fusionado, vuelva a un main actualizado.

#### Por qué

Dependabot y Renovate leen los workflows y proponen una pull request por cada versión nueva. Su
comprobación de MegaLinter se ejecuta en esa pull request, así que usted ve si la nueva versión encuentra
algo nuevo antes de fusionar. La actualización solo llega a la CI: los git hooks de su máquina conservan la
versión con la que se instalaron, hasta la actualización del paso 2.

#### Lo que debería ver ahora

`.github/dependabot.yml` en `main` (o una configuración de Renovate si la prefiere) **(1)**. El agente
le dice que MegaLinter en sí no está cubierto mientras el curso usa la beta: `beta` no es una versión que
Dependabot pueda seguir **(2)**:

![VS Code muestra .github/dependabot.yml con su frecuencia semanal, junto a la nota del agente sobre la beta](../../_assets/annotated/agent/2-11-dep.png)

En un fork, Dependabot puede estar desactivado: compruébelo en **Insights > Dependency graph > Dependabot**.

### 2. Actualice con el agente

Objetivo: una pull request de actualización, hecha por la skill.

#### Qué hacer

1. Envíe:

    ```text title="Pídale a su agente"
    Actualice MegaLinter en Patchwork, en una pull request cuyo título nombre MegaLinter.
    ```

2. La skill `megalinter-setup` se ejecuta en modo upgrade, y puede preguntarle:
    - **Cómo se instalaron las skills de MegaLinter**: **incluidas en el repositorio**, en el
      Laboratorio 1.5
    - **Una personalización suya entra en conflicto con la nueva plantilla**: conserve la suya
    - **Insignia de MegaLinter en el README**: **Sin insignia**, como en el Laboratorio 1.3. La skill puede
      preguntarlo aunque no haya nada que actualizar
    - **Crear una pull request o ejecutar MegaLinter en local**: **Crear una pull request**

3. Fusiónela cuando esté en verde. Si el agente no encuentra nada que actualizar, no hay nada
   que fusionar. Después de fusionar, dígale a su agente que vuelva a un `main` actualizado

#### Por qué

Una versión mayor puede cambiar plantillas, valores por defecto y nombres de variables. El modo de
actualización ejecuta el actualizador oficial, vuelve a aplicar sus personalizaciones y renueva las skills
y los git hooks, algo que un simple cambio de versión no hace.

#### Lo que debería ver ahora

Una pull request fusionada que actualiza MegaLinter. Si no había nada que actualizar, el agente lo dice
tras su prompt **(3)**, con lo que comprobó **(4)**, y no abre ninguna pull request: también es un
resultado correcto. Patchwork usa la beta, que avanza por sí sola: cada ejecución de la CI descarga la más
reciente **(5)**.

![La respuesta del agente a la actualización: nada que actualizar en Patchwork, lo que comprobó y por qué la beta avanza por sí sola](../../_assets/annotated/agent/2-11-up.png)

## Si algo sale mal

- **Dependabot no propone nada para MegaLinter**: Dependabot sigue las etiquetas de versión, y `@beta` es
  una rama móvil que nunca actualiza. Cuando se publique v11, fije `v11` y Dependabot seguirá sus
  actualizaciones
- **El agente reemplaza la beta por una versión publicada**, para que Dependabot pueda actualizarla: niéguese.
  El curso necesita la beta hasta que se publique v11

## Verifique su trabajo

```text title="Pídale a su agente"
Verifique mi trabajo del Laboratorio 2.11 con la CLI del curso:
npx -y github:oxsecurity/megalinter-training check --lab 2.11
```

## Para profundizar

- [Elegir una versión de MegaLinter](https://megalinter.io/latest/install-version/)
