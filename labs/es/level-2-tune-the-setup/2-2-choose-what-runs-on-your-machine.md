---
id: lab-2-2
title: "Laboratorio 2.2 - Elija lo que se ejecuta en su máquina"
description: "Mantenga los linters rápidos en su máquina y deje los escáneres lentos a la CI, con NATIVE_LINTERS."
level: 2
lab: 2
lang: es
depends_on:
  variables: [NATIVE_LINTERS, MEGALINTER_FLAVOR]
  runner_options: [--native, --prerun, --native-setup, --install-linters]
  skills: [megalinter-setup#native-mode]
  linters: [TYPESCRIPT_ES, REPOSITORY_TRIVY, REPOSITORY_GRYPE, REPOSITORY_OSV_SCANNER, REPOSITORY_CHECKOV, SPELL_LYCHEE, COPYPASTE_JSCPD, KUBERNETES_KUBESCAPE, TERRAFORM_TFLINT, KUBERNETES_KUBECONFORM]
  reporters: []
  ci: []
  docs: [install-native]
  hooks: []
source_rev: 6534d426a4c8
---

# Laboratorio 2.2 - Elija lo que se ejecuta en su máquina

Han llegado nuevos tipos de archivo: Terraform, Kubernetes, un workflow, JavaScript. Algunos de sus
linters tienen su lugar en su máquina, otros no. Este laboratorio ajusta `NATIVE_LINTERS` para que una
verificación local siga siendo cuestión de segundos.

## La situación

Su verificación nativa tardaba unos segundos en el Nivel 1. Aiko pregunta si puede ejecutarla antes de
cada push. Puede, si sigue siendo rápida y si todos entienden que la CI sigue ejecutando más.

## Antes de empezar

- El Laboratorio 2.1 está terminado y su clon está en la rama de los compañeros de equipo

## Pasos

### 1. Pida una nueva propuesta

Objetivo: ver qué linters convienen ahora a su máquina.

#### Qué hacer

1. Envíe:

    ```text title="Pídale a su agente"
    ¿Qué linters deberían ejecutarse en mi máquina, ahora que esta rama trae nuevos tipos de archivo?
    ```

2. La skill `megalinter-setup` ejecuta el prerun nativo y luego muestra tres listas, cada linter con su
   motivo: propuestos para su máquina, dejados a la CI y ausentes del flavor de la CI. Le pide que
   confirme: vaya al paso 2 antes de responder.

#### Por qué

El prerun analiza el repositorio y los tiempos de su última ejecución sin ejecutar nada. Un linter se
deja a la CI cuando analiza todo el repositorio (secretos, vulnerabilidades, copiar y pegar), cuando es
lento, cuando no está disponible en su plataforma o cuando la CI no lo ejecuta.

<details markdown="1"><summary>Bajo el capó: lo que ejecutó el agente</summary>

```text title="Lo que ejecutó el agente"
npx mega-linter-runner@beta --native --prerun
```

Escribe `megalinter-reports/prerun-report.json`, cuya sugerencia `NATIVE_LINTERS` lista cada linter
activo con `recommended`, `reason`, `in_flavor` y `measured_seconds`.

</details>

#### Lo que debería ver ahora

Nuevos candidatos como `TERRAFORM_TFLINT`, `KUBERNETES_KUBECONFORM` o `ACTION_ACTIONLINT`, y en la lista
de la CI `REPOSITORY_TRIVY`, `REPOSITORY_CHECKOV`, `SPELL_LYCHEE`, `COPYPASTE_JSCPD`. La tercera lista
suele estar vacía: nombra los linters que su imagen de CI no contiene.

### 2. Aplíquela

Objetivo: `NATIVE_LINTERS` actualizado y los nuevos linters instalados.

#### Qué hacer

1. Responda a la skill:
    - **Las listas**: **acepte la propuesta**. Todos los escáneres que leen el repositorio completo se
      quedan en la CI
    - **Hooks de pre-commit**, si los ofrece: **Sin hooks**. Los añade en el Laboratorio 2.8

    Escribe `NATIVE_LINTERS`, instala los nuevos linters y ejecuta una verificación nativa.
2. Envíe:

    ```text title="Pídale a su agente"
    Haga commit del cambio en esta rama.
    ```

#### Por qué

`NATIVE_LINTERS` es una lista de adhesión explícita: nada se ejecuta en modo nativo si no está en la
lista. `all` instalaría y daría confianza a todos los linters del flavor, lo cual es lento y una
decisión de seguridad que nadie debería tomar por defecto.

Ningún umbral se mueve en este laboratorio: `NATIVE_LINTERS` decide dónde se ejecuta un linter, no qué
errores acepta. Los umbrales del Laboratorio 1.4 se aplican a las ejecuciones nativas igual que en la CI.

<details markdown="1"><summary>Bajo el capó: lo que ejecutó el agente</summary>

```text title="Lo que ejecutó el agente"
npx mega-linter-runner@beta --native-setup TERRAFORM_TFLINT KUBERNETES_KUBECONFORM ... --json
```

</details>

#### Lo que debería ver ahora

Un commit que cambia `NATIVE_LINTERS`, y una ejecución nativa que lista los linters que omitió
("not listed in NATIVE_LINTERS").

**`NATIVE_LINTERS`** recibe las claves de los nuevos linters rápidos, como `TERRAFORM_TFLINT` o
`KUBERNETES_KUBECONFORM`: a partir de ahora, las ejecuciones nativas también los usan. Los linters que se
dejan a la CI, como `REPOSITORY_TRIVY`, no están en la lista: siguen ejecutándose en la CI, en cada pull
request.

## Si algo sale mal

- **Un linter no se instala en modo nativo**: pida a su agente que ejecute el diagnóstico (`--doctor`).
  Si la herramienta no está disponible para su plataforma, déjela a la CI: es un resultado válido
- **La ejecución nativa tarda más de un minuto**: un linter lento se coló en la lista. Pregunte qué
  linter tardó más y páselo a la CI

## Verifique su trabajo

La verificación lee la rama de los compañeros de equipo hasta que se fusiona.

```text title="Pídale a su agente"
Verifique mi trabajo del Laboratorio 2.2:
npx -y github:oxsecurity/megalinter-training check --lab 2.2
```

## Para profundizar

- [Qué linters ejecutar en modo nativo](https://megalinter.io/beta/install-native/#which-linters-to-run-natively)
- [Diferencias entre el modo nativo y Docker](https://megalinter.io/beta/install-native/#differences-with-docker)
