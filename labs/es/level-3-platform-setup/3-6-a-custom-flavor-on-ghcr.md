---
id: lab-3-6
title: "Laboratorio 3.6 - Un flavor personalizado en ghcr.io"
description: "Construya su propia imagen de MegaLinter con solo los linters que Patchwork necesita, y úsela en CI."
level: 3
lab: 6
lang: es
depends_on:
  variables: [MEGALINTER_FLAVOR]
  runner_options: [--custom-flavor-setup, --custom-flavor-linters]
  skills: [megalinter-setup]
  linters: []
  reporters: []
  ci: [gitHubActions]
  docs: [custom-flavors, flavors]
  hooks: []
source_rev: 393baba924b2
---

# Laboratorio 3.6 - Un flavor personalizado en ghcr.io

La imagen completa de MegaLinter contiene todos los linters de todos los lenguajes. Un flavor personalizado
es su propia imagen con solo los linters que usa: más ligera de descargar, más rápida de arrancar,
construida y publicada por un workflow.

## La situación

El Laboratorio 2.9 mostró que ningún flavor oficial cubre la mezcla de lenguajes de Patchwork. El equipo de
plataforma pide una imagen construida para los repositorios de Patchwork, publicada en el registro de
contenedores de GitHub.

## Antes de empezar

- El Laboratorio 3.5 está terminado
- La construcción de la imagen tarda de 15 a 25 minutos: iníciela primero y siga leyendo mientras se ejecuta

## Pasos

### 1. Cree el repositorio del flavor

Objetivo: `megalinter-custom-flavor-patchwork` con la definición del flavor y su workflow de construcción.

#### Qué hacer

1. Envíe:

    ```text title="Pídale a su agente"
    Cree una flavor personalizada de MegaLinter para Patchwork, en un repositorio nuevo
    junto a mi clon de Patchwork.
    ```

2. La skill `megalinter-setup` busca una flavor que usted ya tenga y luego le pregunta:
    - **Propietario y nombre del repositorio**: su cuenta, `megalinter-custom-flavor-patchwork`
    - **Linters que incluir**, si no los toma de las sugerencias de MegaLinter: los linters activos en
      la última ejecución de MegaLinter en Patchwork, más los linters de Go

#### Por qué

La configuración de flavor personalizado escribe `megalinter-custom-flavor.yml` (la lista de linters), un
workflow de GitHub Actions que construye la imagen y la publica en ghcr.io, y una action que puede llamar
desde otros repositorios.

<details markdown="1"><summary>Bajo el capó: lo que ejecutó el agente</summary>

```text title="Lo que ejecutó el agente"
gh repo create megalinter-custom-flavor-patchwork --public --clone
cd megalinter-custom-flavor-patchwork
npx mega-linter-runner@beta --custom-flavor-setup --custom-flavor-linters PYTHON_RUFF,PYTHON_BANDIT,...
```

</details>

#### Lo que debería ver ahora

El repositorio con `megalinter-custom-flavor.yml`, y una ejecución del workflow construyendo la imagen en
su pestaña Actions.

### 2. Publique la imagen

Objetivo: una imagen pública en ghcr.io.

#### Qué hacer

1. Cuando termine la construcción, abra su perfil de GitHub, **Packages**, y luego el paquete
   `megalinter-custom-flavor-patchwork/megalinter-custom-flavor`.
2. Abra **Package settings** y, en **Danger Zone**, haga clic en **Change visibility** y luego en **Public**.

#### Por qué

Un paquete nuevo en ghcr.io es privado. El workflow de Patchwork podría leerlo con un token, pero una imagen
pública es más sencilla para un fork de código abierto y es lo que verifica la auditoría del curso.

#### Lo que debería ver ahora

La página del paquete muestra **Public**.

### 3. Úselo en Patchwork

Objetivo: la CI de Patchwork ejecuta su flavor.

#### Qué hacer

1. Envíe:

    ```text title="Pídale a su agente"
    Haga que la CI de Patchwork use mi flavor personalizada, y ponga la pull request en
    verde.
    ```

2. Fusiónela y luego compare la duración del job de MegaLinter con una ejecución anterior.

#### Lo que debería ver ahora

El workflow usa `<you>/megalinter-custom-flavor-patchwork`, la ejecución está en verde y arranca más rápido.

## Si algo sale mal

- **La construcción falla por permisos**: el repositorio del flavor necesita **Settings**, **Actions**, **General**,
  **Workflow permissions** configurado en **Read and write**, o el token descrito en la página de flavors personalizados
- **Falta un linter en las nuevas ejecuciones**: no estaba en la lista. Añádalo a
  `megalinter-custom-flavor.yml` y vuelva a construir

## Verifique su trabajo

```text title="Pídale a su agente"
Verifique mi trabajo del Laboratorio 3.6 con la CLI del curso:
npx -y github:oxsecurity/megalinter-training check --lab 3.6
```

## Para profundizar

- [Flavors personalizados](https://megalinter.io/latest/custom-flavors/)
