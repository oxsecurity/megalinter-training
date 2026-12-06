---
id: lab-2-9
title: "Laboratorio 2.9 - Una CI más rápida"
description: "Analice solo los archivos modificados en las pull requests, todo el repositorio en main, y cancele las ejecuciones obsoletas."
level: 2
lab: 9
lang: es
depends_on:
  variables: [VALIDATE_ALL_CODEBASE, MEGALINTER_FLAVOR]
  runner_options: []
  skills: [megalinter-setup]
  linters: []
  reporters: []
  ci: [gitHubActions]
  docs: [config-variables, flavors]
  hooks: []
source_rev: 933eee0a5b86
---

# Laboratorio 2.9 - Una CI más rápida

Por defecto, MegaLinter analiza todo el repositorio en cada ejecución. Es lo correcto en `main`. En una
pull request, lo que importa son los archivos modificados, y la ejecución de un commit que usted ya
reemplazó es tiempo perdido.

## La situación

El job de MegaLinter de Patchwork tarda ahora varios minutos, porque la imagen es grande y cada archivo
se analiza en cada push. El equipo hace push a menudo. Maya pide una respuesta más rápida sin debilitar
`main`.

## Antes de empezar

- El Laboratorio 2.8 está terminado

## Pasos

### 1. Analice los cambios en las pull requests, todo en main

Objetivo: `VALIDATE_ALL_CODEBASE` depende del evento.

#### Qué hacer

1. Envíe:

    ```text title="Pídale a su agente"
    Haga que MegaLinter analice solo los archivos modificados en las pull requests, y todo
    en main. Abra una pull request.
    ```

2. Fusiónela cuando esté en verde.

#### Por qué

`VALIDATE_ALL_CODEBASE: false` analiza los archivos del diff, lo que necesita el historial de git
completo (`fetch-depth: 0` en el checkout). Analizar todo en `main` detecta lo que un diff no puede ver,
como una regla nueva en un linter actualizado. Un grupo `concurrency` con `cancel-in-progress` detiene la
ejecución de un commit que usted reemplazó: el instalador del Laboratorio 1.3 ya lo escribió, así que el
agente solo comprueba que está ahí.

Los umbrales cuentan los errores de los archivos que se analizaron. En una pull request, eso es el diff:
una pull request que añade un error a un linter que todavía tiene deuda puede pasar, y `main`, que lo
analiza todo, se pone en rojo después de la fusión. Por eso el Laboratorio 2.10 elimina los últimos
umbrales.

<details markdown="1"><summary>Bajo el capó: lo que cambió el agente</summary>

```yaml title="Config"
concurrency:
  group: ${{ github.ref }}-${{ github.workflow }}
  cancel-in-progress: true
# ...
          VALIDATE_ALL_CODEBASE: >-
            ${{
              github.event_name == 'push' &&
              github.ref == 'refs/heads/main'
            }}
```

</details>

#### Lo que debería ver ahora

La ejecución de MegaLinter de la pull request lista solo los linters afectados por sus archivos, y tarda
menos.

**`VALIDATE_ALL_CODEBASE: ${{ github.event_name == 'push' && github.ref == 'refs/heads/main' }}`**: la
expresión vale `true` en un push a `main`, lo que analiza todo el repositorio, y `false` en cualquier otro
caso, lo que analiza solo los archivos que difieren de `main`.

### 2. Considere una imagen más pequeña

Objetivo: saber si un flavor sería más rápido.

#### Qué hacer

1. Envíe:

    ```text title="Pídale a su agente"
    ¿Hay una imagen de MegaLinter más pequeña para los linters que usamos? No cambie nada.
    ```

#### Por qué

MegaLinter muestra una sugerencia de flavor cuando una imagen más pequeña cubre todos sus linters
activos. Patchwork usa muchos lenguajes, así que ningún flavor oficial encaja: el log sugiere en su lugar
un **flavor personalizado**, con el comando que lo crea. El Laboratorio 3.6 construye uno.

#### Lo que debería ver ahora

Una respuesta que dice que ningún flavor oficial encaja, y que remite a la sugerencia de flavor
personalizado del log.

## Si algo sale mal

- **La ejecución sobre el diff no analiza nada**: el checkout solo trajo un commit. Se necesita
  `fetch-depth: 0`

## Verifique su trabajo

```text title="Pídale a su agente"
Verifique mi trabajo del Laboratorio 2.9:
npx -y github:oxsecurity/megalinter-training check --lab 2.9
```

## Para profundizar

- [Flavors](https://megalinter.io/latest/flavors/)
- [VALIDATE_ALL_CODEBASE y las demás variables comunes](https://megalinter.io/latest/config-variables/)
