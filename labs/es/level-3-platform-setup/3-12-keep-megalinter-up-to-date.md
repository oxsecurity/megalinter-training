---
id: lab-3-12
title: "Laboratorio 3.12 - Mantenga MegaLinter actualizado"
description: "Deje que Dependabot o Renovate propongan las actualizaciones de MegaLinter, y actualice con su agente."
level: 3
lab: 12
lang: es
depends_on:
  variables: [MEGALINTER_VERSION]
  runner_options: [--upgrade]
  skills: [megalinter-setup]
  linters: []
  reporters: []
  ci: [gitHubActions]
  docs: [install-version]
  hooks: [megalinter-native-incremental]
source_rev: 1f5b06019a1c
---

# Laboratorio 3.12 - Mantenga MegaLinter actualizado

Los linters mejoran cada semana: reglas nuevas, menos falsos positivos, correcciones de seguridad. Una
configuración que nunca cambia se queda atrás sin que nadie lo note. Este laboratorio hace que las
actualizaciones lleguen como pull requests, y muestra cómo el agente actualiza una configuración cuando
sale una versión mayor.

## La situación

Ravi descubrió que `reviewer-stats` ejecutaba un MegaLinter de hace dos años. Maya quiere que todos los
repositorios reciban las actualizaciones de MegaLinter sin que nadie tenga que acordarse.

## Antes de empezar

- El Laboratorio 3.11 está terminado

## Pasos

### 1. Active las actualizaciones automáticas

Objetivo: una pull request cada vez que MegaLinter (y las demás actions) tiene una versión nueva.

#### Qué hacer

1. Envíe:

    ```text title="Pídale a su agente"
    Haga que Dependabot proponga actualizaciones semanales de las GitHub Actions de
    Patchwork, MegaLinter incluido, en una pull request.
    ```

2. Fusiónela.

#### Por qué

Dependabot y Renovate leen los workflows y proponen una pull request por cada versión nueva. Su
comprobación de MegaLinter se ejecuta en esa pull request, así que usted ve si la nueva versión encuentra
algo nuevo antes de fusionar. Dependabot no actualiza el `rev` de los hooks de pre-commit: Renovate
sí lo hace, o la actualización del paso 2.

#### Lo que debería ver ahora

`.github/dependabot.yml` en `main` (o una configuración de Renovate si la prefiere).

### 2. Actualice con el agente

Objetivo: una pull request de actualización, hecha por la skill.

#### Qué hacer

1. Envíe:

    ```text title="Pídale a su agente"
    Actualice MegaLinter en Patchwork, en una pull request cuyo título nombre MegaLinter.
    ```

2. La skill `megalinter-setup` se ejecuta en modo upgrade, y puede preguntarle:
    - **Cómo se instalaron las skills de MegaLinter**: **como plugin**, en el Laboratorio 1.1, salvo que
      las haya incluido en el repositorio en el Laboratorio 3.11
    - **Una personalización suya entra en conflicto con la nueva plantilla**: conserve la suya
    - **Crear una pull request o ejecutar MegaLinter en local**: **Crear una pull request**

3. Fusiónela cuando esté en verde.

#### Por qué

Una versión mayor puede cambiar plantillas, valores por defecto y nombres de variables. El modo de
actualización ejecuta el actualizador oficial, vuelve a aplicar sus personalizaciones y renueva las skills
y los subagentes, algo que un simple cambio de versión no hace.

#### Lo que debería ver ahora

Una pull request fusionada que actualiza MegaLinter. Si no había nada que actualizar, su diff es pequeño:
también es un resultado correcto.

## Si algo sale mal

- **Dependabot no propone nada para MegaLinter**: Dependabot sigue las etiquetas de versión, y `@beta` es
  una rama móvil que nunca actualiza. Cuando se publique v11, fije `v11` y Dependabot seguirá sus
  actualizaciones

## Verifique su trabajo

```text title="Pídale a su agente"
Verifique mi trabajo del Laboratorio 3.12 con la CLI del curso:
npx -y github:oxsecurity/megalinter-training check --lab 3.12
```

## Para profundizar

- [Elegir una versión de MegaLinter](https://megalinter.io/latest/install-version/)
