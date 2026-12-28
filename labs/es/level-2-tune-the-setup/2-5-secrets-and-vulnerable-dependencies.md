---
id: lab-2-5
title: "Laboratorio 2.5 - Secretos y dependencias vulnerables"
description: "Elimine el secreto del hackathon, actualice las versiones vulnerables y justifique las exclusiones que queden, con su agente."
level: 2
lab: 5
lang: es
depends_on:
  variables: [REPOSITORY_TRIVY_ARGUMENTS]
  runner_options: []
  skills: [megalinter-fix, megalinter-check]
  linters: [REPOSITORY_BETTERLEAKS, REPOSITORY_SECRETLINT, REPOSITORY_TRIVY, REPOSITORY_OSV_SCANNER]
  reporters: []
  ci: [gitHubActions]
  docs: [config-variables-security]
  hooks: []
screenshots:
  - annotated/agent/2-5-secrets
  - annotated/agent/2-5-deps
  - annotated/web/pr-teammate-green
  - annotated/web/pr-teammate-mergebox
source_rev: "4b75d1843102"
---

# Laboratorio 2.5 - Secretos y dependencias vulnerables

La pull request de los compañeros de equipo contiene una clave de API en el código, una contraseña en
una URL de webhook y paquetes con vulnerabilidades conocidas. Este laboratorio elimina los secretos,
actualiza los paquetes y fusiona la pull request en verde.

## La situación

Aiko pegó la clave del alojamiento de código en `github_client.py` "solo para la demo". Tomás puso la
contraseña del webhook en su URL. Y `PyYAML 5.3`, `Jinja2 2.10`, `lodash 4.17.15` y `axios 0.21.1` eran
las versiones de un viejo tutorial. Cuatro escáneres encontraron todo esto: betterleaks,
secretlint, trivy y osv-scanner.

## Antes de empezar

- El Laboratorio 2.4 está terminado y su clon está en la rama de los compañeros de equipo

## Pasos

### 1. Elimine los secretos

Objetivo: ningún secreto en el código.

#### Qué hacer

1. Envíe **(1)**:

    ```text title="Pídale a su agente"
    Elimine los secretos que MegaLinter encontró en esta rama: léalos desde variables de
    entorno, documentadas en el README.
    ```

#### Por qué

Un secreto en un repositorio queda filtrado en cuanto se hace push: eliminarlo del código detiene la
filtración, no la deshace. En la vida real también **revocaría la clave** y crearía una nueva, porque
los commits antiguos todavía la contienen. Esta es falsa, creada para el curso, así que no hay nada que
revocar.

No hay ningún umbral que bajar en este laboratorio, ni ninguno que añadir: un secreto o una
vulnerabilidad conocida nunca se acepta como deuda. El Laboratorio 1.4 corrigió sus hallazgos de
seguridad el mismo día, por la misma razón.

#### Lo que debería ver ahora

La clave de `github_client.py` eliminada **(2)**, leída desde `os.environ` en su lugar **(3)**, ninguna
contraseña en `notifications.yml` y las dos variables documentadas en el README **(4)**. El agente le
recuerda que los commits antiguos todavía contienen los secretos **(5)**: en la vida real, revóquelos.

![VS Code muestra el diff de github_client.py, la clave escrita en el código sustituida por una variable de entorno, junto a la tabla del agente con los dos secretos](../../_assets/annotated/agent/2-5-secrets.png)

### 2. Actualice los paquetes vulnerables

Objetivo: ninguna dependencia con una vulnerabilidad conocida.

#### Qué hacer

1. Envíe **(6)**:

    ```text title="Pídale a su agente"
    Actualice las dependencias vulnerables que encontró MegaLinter, y compruebe que la API
    sigue funcionando.
    ```

#### Por qué

Actualizar es la corrección. Una entrada de exclusión es para el caso raro en que no existe una versión
corregida o el código vulnerable es demostrablemente inalcanzable, y entonces necesita un motivo e,
idealmente, una fecha de caducidad.

#### Lo que debería ver ahora

`PyYAML`, `Jinja2`, `lodash` y `axios` en versiones corregidas **(7)** **(8)**, las versiones fijadas que
corrigió en el Nivel 1 conservadas, y `web/package-lock.json` actualizado. El agente muestra cómo
comprobó que la API sigue funcionando **(9)**:

![VS Code muestra el diff de requirements.txt con PyYAML y Jinja2 actualizados, junto a la tabla del agente con las actualizaciones y sus comprobaciones](../../_assets/annotated/agent/2-5-deps.png)

### 3. Fusione la pull request de los compañeros de equipo

Objetivo: todo el hackathon en `main`, en verde.

#### Qué hacer

1. Envíe:

    ```text title="Pídale a su agente"
    Haga push, y avíseme cuando MegaLinter esté en verde en la pull request de esta rama.
    ```

2. Si algo sigue en rojo, normalmente por los linters que solo se ejecutan en la CI, envíe:

    ```text title="Pídale a su agente"
    Corrija lo que sigue en rojo, como en el Laboratorio 2.4: primero una corrección, si no
    una configuración o una excepción con su motivo. Los paquetes que les faltan a pylint y
    ty se instalan solo en la CI, con los PRE_COMMANDS de cada linter: estos dos
    linters se quedan en la CI. Haga push, y vigile la pull request hasta que esté
    en verde.
    ```

3. Cuando el agente diga que MegaLinter está en verde **(10)**, abra la pull request en GitHub: todas las
   comprobaciones han pasado **(11)**. Haga clic en **Merge pull request** **(12)**, luego en
   **Confirm merge**, y pida a su agente que vuelva a un `main` actualizado.

    ![El comentario de MegaLinter de la pull request de los compañeros de equipo: Success with warnings](../../_assets/annotated/web/pr-teammate-green.png)

    ![El bloque de merge de la pull request de los compañeros de equipo: All checks have passed, y el botón Merge pull request](../../_assets/annotated/web/pr-teammate-mergebox.png)

#### Por qué

Este es el momento que Tomás pedía: su código en `main`, sin bajar el listón fijado en el Nivel 1. El
ruleset del Laboratorio 1.6 habría rechazado cualquier otra cosa. Lo que sigue en rojo se
trata como en los Laboratorios 2.3 y 2.4: excluir, corregir o configurar con un motivo, nunca un umbral
más alto.

#### Lo que debería ver ahora

La pull request de Tomás fusionada, con una comprobación **MegaLinter** en verde. Solo quedan
advertencias, que no bloquean. El enlace roto del README que señala lychee se queda: el Laboratorio 1.4
lo aceptó de forma definitiva, un sitio web puede romperse sin ningún cambio en su código. Las demás,
como bash-exec en scripts que no son ejecutables, son correcciones rápidas para más tarde.

## Si algo sale mal

- **GitHub no puede fusionar: falta el check de MegaLinter en el último commit**, un commit
  `[MegaLinter] Apply linters fixes` que la CI empujó después de la ejecución verde. GitHub espera una
  aprobación antes de ejecutar los workflows de ese commit. Pida al agente que lo traiga y empuje un commit
  vacío: su push ejecuta el check
- **Una vulnerabilidad todavía no tiene versión corregida**: pida a su agente que ignore ese único
  identificador en el archivo de exclusiones del escáner, con un comentario que dé el motivo y una fecha
  para volver a revisarlo
- **La ejecución local no encuentra las vulnerabilidades**: la base de datos de vulnerabilidades de un
  escáner nativo puede estar desactualizada. El agente lee entonces los hallazgos de la última ejecución
  de CI, y la siguiente ejecución de CI confirma la actualización
- **La protección de push de GitHub bloquea un push**: encontró un patrón de secreto real. Elimine el
  secreto del commit antes de hacer push; la clave del curso está diseñada para no activarla nunca

## Verifique su trabajo

```text title="Pídale a su agente"
Verifique mi trabajo del Laboratorio 2.5:
npx -y github:oxsecurity/megalinter-training check --lab 2.5
```

## Para profundizar

- [Variables de seguridad](https://megalinter.io/latest/config-variables-security/)
- [Eliminar datos sensibles de un repositorio](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository)
