---
id: lab-2-3
title: "Laboratorio 2.3 - Excluya lo que no es suyo"
description: "Excluya de MegaLinter el bundle compilado y la librería incluida en el repositorio, sin ocultar su propio código."
level: 2
lab: 3
lang: es
depends_on:
  variables: [FILTER_REGEX_EXCLUDE, ADDITIONAL_EXCLUDED_DIRECTORIES, EXCLUDED_DIRECTORIES, FORWARD_EXCLUDED_DIRECTORIES]
  runner_options: [--native]
  skills: [megalinter-setup]
  linters: [JAVASCRIPT_ES, JAVASCRIPT_STANDARD]
  reporters: []
  ci: []
  docs: [config-filtering]
  hooks: []
source_rev: d2109e95b519
---

# Laboratorio 2.3 - Excluya lo que no es suyo

Un bundle minificado y una librería copiada de internet producen decenas de hallazgos que nadie
corregirá nunca, porque nadie aquí mantiene ese código. Este laboratorio los excluye, de forma acotada.

## La situación

`web/dist/patchwork.min.js` lo genera la compilación, y `web/vendor/sparkline.js` viene de un viejo
gist. Tomás hizo commit de ambos para la demo. Inundan el informe y ocultan los hallazgos que importan.

## Antes de empezar

- El Laboratorio 2.2 está terminado y su clon está en la rama de los compañeros de equipo

## Pasos

### 1. Excluya las dos carpetas

Objetivo: MegaLinter ignora `web/dist` y `web/vendor`, y nada más.

#### Qué hacer

1. Envíe:

    ```text title="Pídale a su agente"
    Excluya web/dist y web/vendor de MegaLinter: código generado e incluido de terceros que
    no mantenemos. Mantenga web/src analizado.
    ```

#### Por qué

Hay dos ajustes que sirven. `ADDITIONAL_EXCLUDED_DIRECTORIES` excluye carpetas por nombre, en cualquier
parte del repositorio; `FILTER_REGEX_EXCLUDE` excluye las rutas que coinciden con una expresión regular.
Ambos llegan también a los linters que analizan todo el repositorio: MegaLinter transmite las exclusiones
a sus propias opciones. Una expresión regular como `dist` sola también ocultaría `distribution.py`: lo
acotado es más seguro.

Aquí tampoco se mueve ningún umbral. Una exclusión es para el código que nadie aquí mantiene, nunca una
forma de saldar su propia deuda: excluir `api/` pondría en verde el umbral de ruff del Laboratorio 1.4
ocultando el código que mide.

#### Lo que debería ver ahora

`.mega-linter.yml` con uno de los dos ajustes y un comentario que explica por qué, y una ejecución nativa
sin hallazgos en `web/dist` ni en `web/vendor`.

La clave, una de las dos:

- **`ADDITIONAL_EXCLUDED_DIRECTORIES: [dist, vendor]`**: MegaLinter omite cada carpeta que tenga uno de
  estos nombres, a cualquier profundidad, además de su lista por defecto (`node_modules`, `.git`...).
  `EXCLUDED_DIRECTORIES` sustituiría esa lista por defecto
- **`FILTER_REGEX_EXCLUDE: (web/dist/|web/vendor/)`**: MegaLinter omite cada archivo cuya ruta coincide
  con la expresión regular, para todos los linters. `<LINTER_KEY>_FILTER_REGEX_EXCLUDE` hace lo mismo
  para un solo linter

### 2. Demuestre que su propio código sigue analizándose

Objetivo: asegurarse de que la exclusión no fue demasiado lejos.

#### Qué hacer

1. Envíe:

    ```text title="Pídale a su agente"
    Liste qué archivos de web/ analiza ahora MegaLinter y cuáles excluye.
    ```

#### Por qué

Una exclusión demasiado amplia es invisible: el informe se acorta y parece mejor. La única manera de
saberlo es mirar lo que se sigue analizando.

#### Lo que debería ver ahora

`web/src/main.ts`, `web/src/api.ts` y `web/src/drafts.ts` analizados; `web/dist/` y `web/vendor/`
excluidos.

### 3. Haga commit

Objetivo: la exclusión en la rama de los compañeros de equipo.

#### Qué hacer

1. Envíe:

    ```text title="Pídale a su agente"
    Haga commit y push.
    ```

#### Lo que debería ver ahora

Un nuevo commit en la pull request de Tomás, y un comentario de MegaLinter más corto en su siguiente
ejecución.

## Si algo sale mal

- **El agente borra los archivos**: la página de demo los necesita. Pídale que los restaure y que, en
  su lugar, los excluya
- **El agente añade las carpetas a `.gitignore`**: los archivos ya están en un commit, así que
  `.gitignore` no cambia nada para ellos. Pida un ajuste de MegaLinter

## Verifique su trabajo

```text title="Pídale a su agente"
Verifique mi trabajo del Laboratorio 2.3:
npx -y github:oxsecurity/megalinter-training check --lab 2.3
```

## Para profundizar

- [Filtrar archivos y carpetas](https://megalinter.io/latest/config-filtering/)
