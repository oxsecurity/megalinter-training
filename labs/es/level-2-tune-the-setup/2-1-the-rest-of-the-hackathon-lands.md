---
id: lab-2-1
title: "Laboratorio 2.1 - Llega el resto del hackathon"
description: "Un compañero de equipo abre una pull request grande. Lea lo que MegaLinter dice de ella y planifique el trabajo con su agente."
level: 2
lab: 1
lang: es
depends_on:
  variables: []
  runner_options: []
  skills: [megalinter-check]
  linters: []
  reporters: [GitHubComment]
  ci: [gitHubActions]
  docs: [reporters]
  hooks: []
source_rev: 3fcb102daa9b
---

# Laboratorio 2.1 - Llega el resto del hackathon

El Nivel 1 cubrió el núcleo de Patchwork. Ahora el resto del equipo envía todo lo que construyó y nunca
fusionó. Su configuración se encuentra con código para el que no estaba ajustada, y es ahí donde una
configuración de MegaLinter empieza de verdad.

## La situación

Tomás abre una pull request con el trabajo de Aiko y el suyo: el cliente del alojamiento de código, una
caché, archivos de Terraform y Kubernetes, las notificaciones, un bundle compilado, una librería de
gráficos incluida en el repositorio (vendored) y un workflow de notas de versión. "Funciona en mi
portátil. ¿Su configuración de MegaLinter puede encargarse a partir de aquí?"

En este nivel, usted se hace cargo de esa pull request: los Laboratorios 2.2 a 2.5 ocurren en su rama, y
se fusiona en verde al final del Laboratorio 2.5. Por el camino, también salda la deuda que aceptó en el
Laboratorio 1.4: cada laboratorio indica qué umbral baja. Un hallazgo nuevo nunca sube ninguno.

## Antes de empezar

- El Nivel 1 está terminado: `main` está protegida y en verde

## Pasos

### 1. Reciba la pull request

Objetivo: la pull request de Tomás abierta en su fork.

#### Qué hacer

1. Envíe:

    ```text title="Pídale a su agente"
    Abra la pull request de mis compañeros de equipo:
    npx -y github:oxsecurity/megalinter-training teammate 2.1
    ```

#### Por qué

El curso hace el papel de sus compañeros de equipo: el comando envía su rama a su fork y abre la pull
request, exactamente como lo haría un colega. Su clon no se modifica. GitHub muestra la pull request como
abierta por su cuenta, ya que el curso usa su inicio de sesión: el commit que contiene es de Tomás. Su rama parte de su `main` actual: un archivo que usted modificó en el
Nivel 1, como la versión fijada de una dependencia, conserva su cambio.

#### Lo que debería ver ahora

Una pull request "The rest of the hackathon: client, cache, infra, notifications" en su fork, con el
mensaje de Tomás, y una comprobación de MegaLinter que empieza.

### 2. Lea el veredicto

Objetivo: entender lo que MegaLinter dice de un código que usted no escribió.

#### Qué hacer

1. Espere a que termine la comprobación de MegaLinter y luego envíe:

    ```text title="Pídale a su agente"
    Clasifique los hallazgos de MegaLinter de la pull request de mis compañeros de equipo en
    cuatro grupos: archivos que no analizar, ajustes que no encajan, problemas reales y
    seguridad. No cambie nada.
    ```

2. Abra la pull request en GitHub y lea usted mismo el comentario de MegaLinter.

#### Por qué

La mayor parte de un primer informe sobre código nuevo cae en esos cuatro grupos, y cada uno necesita
una respuesta distinta: excluir, configurar, corregir o tratar como un problema de seguridad. Clasificar
primero evita que el agente "corrija" un bundle minificado o desactive un linter que encontró un secreto
real.

#### Lo que debería ver ahora

Cuatro grupos, leídos de la ejecución de la CI por la skill `megalinter-check`: el bundle compilado y la
librería incluida (excluir); la ortografía de los nombres del equipo y algunas reglas (configurar);
problemas de Python, Terraform, Kubernetes y workflows (corregir); dos secretos y paquetes vulnerables
(seguridad). La pull request ejecuta MegaLinter dos veces, una por el push y otra por la pull request:
ambas encuentran los mismos errores.

### 3. Planifique el trabajo

Objetivo: un plan que corresponda a los siguientes laboratorios.

#### Qué hacer

1. Envíe:

    ```text title="Pídale a su agente"
    Haga checkout de la rama de mis compañeros de equipo, y planifique el trabajo en tres
    líneas: lo que se ejecuta en mi máquina, exclusiones, correcciones y configuración, y
    luego seguridad. No cambie nada todavía.
    ```

#### Por qué

El orden importa. Las exclusiones primero eliminan el ruido, de modo que el resto del informe muestra lo
que importa. Los problemas de seguridad van al final porque necesitan decisiones que van más allá del
código.

#### Lo que debería ver ahora

Su clon en la rama `hackathon/the-rest-of-patchwork`, y un plan de tres líneas.

## Si algo sale mal

- **El comando dice que la pull request ya está abierta o fusionada**: no hay nada que hacer. Si la cerró
  sin fusionarla, el comando la abre de nuevo, a partir de su `main` actual
- **La comprobación de MegaLinter no empieza en la pull request**: Actions está desactivado en su fork,
  vea el Laboratorio 1.2

## Verifique su trabajo

```text title="Pídale a su agente"
Verifique mi trabajo del Laboratorio 2.1:
npx -y github:oxsecurity/megalinter-training check --lab 2.1
```

## Para profundizar

- [Reporters](https://megalinter.io/latest/reporters/): dónde escribe MegaLinter sus resultados
