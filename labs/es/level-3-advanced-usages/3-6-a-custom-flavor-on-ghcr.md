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
screenshots:
  - annotated/agent/3-6-flavor
  - annotated/web/flavor-package
  - annotated/agent/3-6-use
source_rev: "f3cc3cd0b55d"
---

# Laboratorio 3.6 - Un flavor personalizado en ghcr.io

La imagen completa de MegaLinter contiene todos los linters de todos los lenguajes. Un flavor personalizado
es su propia imagen con solo los linters que usa: más ligera de descargar, más rápida de arrancar,
construida y publicada por un workflow.

!!! info "Cuándo lo necesita"

    Cuando la descarga de la imagen es una gran parte del tiempo de su CI, y ningún flavor oficial encaja.
    A cambio, usted tiene una imagen que reconstruir y actualizar.

## La situación

El Laboratorio 2.6 mostró que ningún flavor oficial cubre la mezcla de lenguajes de Patchwork. El equipo de
plataforma pide una imagen construida para los repositorios de Patchwork, publicada en el registro de
contenedores de GitHub.

## Antes de empezar

- El Laboratorio 3.5 está terminado
- La construcción de la imagen tarda unos 5 minutos: iníciela primero y siga leyendo mientras se ejecuta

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
    - **Dónde está Patchwork**, si busca una carpeta llamada `patchwork`: el repositorio que tiene
      abierto, su fork `megalinter-training`
3. Cuando el agente haya generado los archivos, déjele hacer commit, subirlos y lanzar la construcción
   de la imagen. Patchwork usa MegaLinter beta: la construcción de la imagen beta es la que hay que lanzar

#### Por qué

La configuración de flavor personalizado escribe `megalinter-custom-flavor.yml` (la lista de linters), un
workflow de GitHub Actions que construye la imagen y la publica en ghcr.io, y una action que puede llamar
desde otros repositorios.

<details markdown="1"><summary>Bajo el capó: lo que ejecutó el agente</summary>

```text title="Lo que ejecutó el agente"
gh repo create megalinter-custom-flavor-patchwork --public --clone
cd megalinter-custom-flavor-patchwork
npx mega-linter-runner@beta --custom-flavor-setup --no-prompt --custom-flavor-linters PYTHON_RUFF,PYTHON_BANDIT,...
```

</details>

#### Lo que debería ver ahora

El repositorio con `megalinter-custom-flavor.yml`, y una ejecución del workflow construyendo la imagen en
su pestaña Actions. El flavor contiene los linters de la última ejecución de Patchwork, Go incluido
**(1)**. El agente enumera lo que generó: la lista de linters **(2)** y el workflow que construye la imagen
**(3)**. Su plugin queda fuera de la imagen, `PLUGINS` sigue cargándolo **(4)**:

![VS Code muestra megalinter-custom-flavor.yml con los linters de Go, junto a la lista del agente de los archivos generados y su nota sobre el plugin](../../_assets/annotated/agent/3-6-flavor.png)

### 2. Publique la imagen

Objetivo: una imagen pública en ghcr.io.

#### Qué hacer

1. Cuando termine la construcción, abra su perfil de GitHub, **Packages**, y luego el paquete
   `megalinter-custom-flavor-patchwork/megalinter-custom-flavor`.
2. Si el paquete muestra **Private**, abra **Package settings** y, en **Danger Zone**, haga clic en
   **Change visibility** y luego en **Public**.

#### Por qué

Un paquete publicado desde un repositorio público suele ser ya público; publicado de otro modo, es
privado. El workflow de Patchwork podría leer una imagen privada con un token, pero una imagen pública es
más sencilla para un fork de código abierto y es lo que verifica la auditoría del curso.

#### Lo que debería ver ahora

La página del paquete muestra **Public** **(5)**, y el comando que descarga su imagen **(6)**:

![La página del paquete del flavor personalizado en GitHub: Public, y el comando docker pull de la imagen beta](../../_assets/annotated/web/flavor-package.png)

### 3. Úselo en Patchwork

Objetivo: la CI de Patchwork ejecuta su flavor.

#### Qué hacer

1. Envíe:

    ```text title="Pídale a su agente"
    Haga que la CI de Patchwork use mi flavor personalizada, y ponga la pull request en
    verde.
    ```

2. Fusiónela y luego compare la duración del job de MegaLinter con una ejecución anterior.

#### Por qué

Su imagen se construyó a partir de la beta de MegaLinter, así que solo tiene la etiqueta `beta`, y el workflow
debe nombrarla. La etiqueta `latest` de un flavor siempre viene de la última versión publicada de MegaLinter:
se publica cuando usted crea una release del repositorio del flavor para esa versión. En sus propios
repositorios, esa es la que debe usar, con la acción del repositorio del flavor en lugar de su imagen.

<details markdown="1"><summary>Bajo el capó: lo que escribió el agente</summary>

```yaml title="Workflow"
uses: docker://ghcr.io/<you>/megalinter-custom-flavor-patchwork/megalinter-custom-flavor:beta
```

</details>

#### Lo que debería ver ahora

El workflow usa la imagen `beta` de `<you>/megalinter-custom-flavor-patchwork` **(7)**, la ejecución está en
verde y arranca más rápido. La primera ejecución puede fallar por un hallazgo del propio cambio, como cspell,
que no conoce su login en la línea `uses:`: el agente da la causa y la corrección **(8)**, y lo que conviene
saber sobre la etiqueta de la imagen **(9)**:

![VS Code muestra el paso MegaLinter del workflow usando el flavor personalizado, junto a la causa, la corrección y las notas del agente](../../_assets/annotated/agent/3-6-use.png)

## Si algo sale mal

- **El agente se detiene mientras espera a su observador del job de CI**: pídale que continúe, que lea
  por qué fallan las comprobaciones y que lo corrija
- **Se rechaza el comando del agente que crea el repositorio público** por una comprobación de permisos:
  apruébelo en un mensaje, como comandos separados (`gh repo create` y luego el generador)
- **La construcción falla por permisos**: pida a su agente que compruebe que el job de
  `megalinter-custom-flavor-builder.yml` sigue teniendo `packages: write`
- **`invalid reference format: repository name must be lowercase`**: escriba su login en minúsculas en la línea
  `uses:`, aunque tenga mayúsculas en GitHub
- **El envío de la imagen indica `permission_denied: write_package`**: el paquete ya existe, de un
  repositorio de flavor que borró o renombró. Los paquetes sobreviven a su repositorio. En su perfil, abra
  **Packages**, el paquete, **Package settings** y luego **Manage Actions access**: añada su nuevo
  repositorio con el rol **Write** y vuelva a lanzar el build. O borre el paquete allí
- **El job de MegaLinter no encuentra la imagen, `latest` not found**: el workflow llama al repositorio del
  flavor (`uses: <you>/megalinter-custom-flavor-patchwork@main`), cuya acción necesita una imagen `latest`.
  Pida a su agente que use la imagen `beta` en su lugar
- **Falta un linter en las nuevas ejecuciones**: no estaba en la lista. Añádalo a
  `megalinter-custom-flavor.yml` y vuelva a construir

## Verifique su trabajo

```text title="Pídale a su agente"
Verifique mi trabajo del Laboratorio 3.6 con la CLI del curso:
npx -y github:oxsecurity/megalinter-training check --lab 3.6
```

## Para profundizar

- [Flavors personalizados](https://megalinter.io/beta/custom-flavors/)
