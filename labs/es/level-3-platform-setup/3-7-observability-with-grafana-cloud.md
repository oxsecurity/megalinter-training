---
id: lab-3-7
title: "Laboratorio 3.7 - Observabilidad con Grafana Cloud"
description: "Envíe cada ejecución de MegaLinter a Grafana Cloud y abra los dashboards."
level: 3
lab: 7
lang: es
depends_on:
  variables: [API_REPORTER, API_REPORTER_PROVIDER, API_REPORTER_URL, API_REPORTER_METRICS_URL, API_REPORTER_BASIC_AUTH_USERNAME, API_REPORTER_BASIC_AUTH_PASSWORD, API_REPORTER_METRICS_BASIC_AUTH_USERNAME, API_REPORTER_METRICS_BASIC_AUTH_PASSWORD]
  runner_options: [--upload-dashboards]
  skills: [megalinter-setup]
  linters: []
  reporters: [Api]
  ci: [gitHubActions]
  docs: [observability]
  hooks: []
source_rev: 5616fcd50b79
---

# Laboratorio 3.7 - Observabilidad con Grafana Cloud

El informe de un repositorio responde a "¿está limpia esta pull request?". Quien gestiona una plataforma
necesita saber "¿cómo están todos nuestros repositorios, y va mejorando?". MegaLinter envía cada ejecución
a una plataforma de observabilidad e incluye dashboards listos para usar.

## La situación

Maya presenta la calidad del código a la dirección cada mes. Quiere un solo dashboard para todos los
repositorios de Patchwork: puntuación de salud, errores a lo largo del tiempo, los linters que más fallan.

## Antes de empezar

- El Laboratorio 3.6 está terminado
- Una cuenta gratuita de [Grafana Cloud](https://grafana.com/auth/sign-up/create-user), con un stack

## Pasos

### 1. Reúna los endpoints de Grafana Cloud

Objetivo: las URL y las credenciales a las que MegaLinter envía los datos.

#### Qué hacer

1. En su portal de Grafana Cloud, abra su stack, luego **Loki**, **Details**: anote la URL y el usuario.
2. Haga lo mismo con **Prometheus**: anote la URL de remote write y el usuario.
3. Cree un **access policy token** con los scopes `logs:write` y `metrics:write`, y cópielo.
4. Cree un **service account token** en su instancia de Grafana (**Administration**, **Service
   accounts**) con el rol **Editor**: es el `GRAFANA_TOKEN` del paso 3, que se usa una
   vez para subir los dashboards.

#### Por qué

MegaLinter envía una línea de log por linter a Loki y métricas a Prometheus. Los dashboards necesitan ambos.

#### Lo que debería ver ahora

Dos URL, dos usuarios, un access policy token, un service account token y la URL de su Grafana
(`https://<stack>.grafana.net`), el `GRAFANA_URL` del paso 3.

### 2. Añada los secretos

Objetivo: los seis secretos del reporter API en su fork.

#### Qué hacer

1. En su fork, abra **Settings**, **Secrets and variables**, **Actions**, y añada los secretos de
   repositorio `API_REPORTER_URL`, `API_REPORTER_BASIC_AUTH_USERNAME`, `API_REPORTER_BASIC_AUTH_PASSWORD`
   (Loki), `API_REPORTER_METRICS_URL`, `API_REPORTER_METRICS_BASIC_AUTH_USERNAME`,
   `API_REPORTER_METRICS_BASIC_AUTH_PASSWORD` (Prometheus). Las dos contraseñas son el access policy token.

#### Por qué

Los secretos se quedan en GitHub: el workflow se los pasa a MegaLinter como variables de entorno, y no se
hace commit de nada secreto.

#### Lo que debería ver ahora

Los seis secretos `API_REPORTER_` en los secretos del repositorio.

### 3. Active el reporter y suba los dashboards

Objetivo: cada ejecución de Patchwork llega a Grafana, y los dashboards de MegaLinter están en su
Grafana.

#### Qué hacer

1. Envíe:

    ```text title="Pídale a su agente"
    Envíe los resultados de MegaLinter de Patchwork a Grafana Cloud, dashboards incluidos.
    Los seis secretos API_REPORTER están en el repositorio.
    ```

2. La skill `megalinter-setup` puede preguntarle:
    - **Qué plataforma de observabilidad**: **Grafana**
    - **`GRAFANA_URL` y `GRAFANA_TOKEN`**: péguelos. La skill los usa para subir los dashboards, nunca en
      un archivo
    - **Crear una pull request o ejecutar MegaLinter en local**: **Crear una pull request**
3. Fusione la pull request cuando esté en verde, luego abra Grafana, **Dashboards**, y la carpeta
   **MegaLinter**.

#### Por qué

La skill sube los dashboards con el runner, configura `API_REPORTER` y su proveedor en
`.mega-linter.yml`, y pasa los secretos al paso de MegaLinter: la plantilla del workflow ya contiene
esas líneas, comentadas.

#### Lo que debería ver ahora

El workflow pasa los seis secretos, el log de MegaLinter indica que el reporter API envió sus datos, y
el dashboard general muestra el repositorio de su fork, su puntuación de salud y la ejecución que acaba
de fusionar.

## Si algo sale mal

- **Error 401 de Loki o de Prometheus**: al access policy token le falta un scope, o el número de usuario es incorrecto
- **Los dashboards están vacíos**: muestran datos desde el momento en que se activó el reporter. Fusione una
  pull request más

## Verifique su trabajo

```text title="Pídale a su agente"
Verifique mi trabajo del Laboratorio 3.7 con la CLI del curso:
npx -y github:oxsecurity/megalinter-training check --lab 3.7
```

## Para profundizar

- [Observabilidad](https://megalinter.io/latest/observability/): Grafana, Datadog, Elastic, New Relic
