---
id: lab-3-7
title: "Lab 3.7 - Observability with Grafana Cloud"
description: "Send every MegaLinter run to Grafana Cloud and open the dashboards."
level: 3
lab: 7
lang: en
depends_on:
  variables: [API_REPORTER, API_REPORTER_PROVIDER, API_REPORTER_URL, API_REPORTER_METRICS_URL, API_REPORTER_BASIC_AUTH_USERNAME, API_REPORTER_BASIC_AUTH_PASSWORD, API_REPORTER_METRICS_BASIC_AUTH_USERNAME, API_REPORTER_METRICS_BASIC_AUTH_PASSWORD]
  runner_options: [--upload-dashboards]
  skills: [megalinter-setup]
  linters: []
  reporters: [Api]
  ci: [gitHubActions]
  docs: [observability]
  hooks: []
---

# Lab 3.7 - Observability with Grafana Cloud

One repository's report answers "is this pull request clean?". A platform owner needs "how are all our
repositories doing, and is it getting better?". MegaLinter sends each run to an observability platform
and ships ready-made dashboards.

!!! info "When you need this"

    When somebody follows the quality of several repositories over time. For one repository, the pull request
    comment and the Security tab are enough.

## The situation

Maya presents code quality to the leadership every month. She wants one dashboard for all Patchwork
repositories: health score, errors over time, the linters that fail most.

## Before you start

- Lab 3.6 is done
- A free [Grafana Cloud](https://grafana.com/auth/sign-up/create-user) account, with a stack

## Steps

### 1. Collect the Grafana Cloud endpoints

Goal: the URLs and credentials MegaLinter sends to.

#### Do

1. In your Grafana Cloud portal, open your stack, then **Loki**, **Details**: note the user and the URL. The URL
   must end with `/loki/api/v1/push`: add it if it is missing.
2. Do the same for **Prometheus**: note the user and the URL, then change the URL, as MegaLinter sends its
   metrics in the Influx format. `prometheus-` becomes `influx-`, and everything after `.grafana.net` becomes
   `/api/v1/push/influx/write`. For example:
   `https://influx-prod-24-prod-eu-west-2.grafana.net/api/v1/push/influx/write`.
3. In the portal, **Security**, **Access Policies**, create an **access policy token** with the
   scopes `logs:write` and `metrics:write`, and copy it.
4. Create a **service account token** in your Grafana instance (**Administration**, **Users and
   access**, **Service accounts**) with the **Editor** role: it is the `GRAFANA_TOKEN`
   of step 3, used once to upload the dashboards.

#### Why

MegaLinter sends one log line per linter to Loki and metrics to Prometheus. The dashboards need both.

#### You should now see

Two URLs, two users, one access policy token, one service account token, and your Grafana URL
(`https://<stack>.grafana.net`), the `GRAFANA_URL` of step 3.

### 2. Add the secrets

Goal: the six secrets of the API reporter in your fork.

#### Do

1. In your fork, open **Settings**, **Secrets and variables**, **Actions**, and add the repository
   secrets `API_REPORTER_URL`, `API_REPORTER_BASIC_AUTH_USERNAME`, `API_REPORTER_BASIC_AUTH_PASSWORD`
   (Loki), `API_REPORTER_METRICS_URL`, `API_REPORTER_METRICS_BASIC_AUTH_USERNAME`,
   `API_REPORTER_METRICS_BASIC_AUTH_PASSWORD` (Prometheus). Both passwords are the access policy token.

#### Why

Secrets stay in GitHub: the workflow passes them to MegaLinter as environment variables, and nothing
secret is committed.

#### You should now see

The six `API_REPORTER_` secrets in the repository secrets.

### 3. Turn the reporter on and upload the dashboards

Goal: every Patchwork run reaches Grafana, and the MegaLinter dashboards are in your Grafana.

#### Do

1. Send:

    ```text title="Ask your agent"
    Send Patchwork's MegaLinter results to Grafana Cloud, dashboards included. The six
    API_REPORTER secrets are in the repository.
    ```

2. The `megalinter-setup` skill may ask you:
    - **Which observability platform**: **Grafana**
    - **`GRAFANA_URL` and `GRAFANA_TOKEN`**: paste them. The skill uses them to upload the dashboards, never
      in a file
    - **Create a pull request or run MegaLinter locally**: **Create a pull request**
3. Merge the pull request when it is green, then open Grafana, **Dashboards**, and the **MegaLinter**
   folder.

#### Why

The skill uploads the dashboards with the runner, sets `API_REPORTER` and its provider in
`.mega-linter.yml`, and passes the secrets to the MegaLinter step: the template of the workflow already
holds the lines, commented.

#### You should now see

The workflow passes the six secrets, the MegaLinter log says `Successfully posted data to` for the logs and for
the metrics, and the overview dashboard shows your fork's repository, its health score and the run you just merged.

## If it goes wrong

- **401 from Loki or Prometheus**: the access policy token lacks a scope, or the user number is wrong
- **The run is green but the dashboards are empty**: a refused post never fails the run. Look in the MegaLinter log
  for `[Grafana Logs]` and `[Grafana Metrics]`: `Error posting data to` comes with the HTTP code. Then check the
  two URLs of step 1. The dashboards only show data from the moment the reporter was on: merge one more pull
  request
- **A run on your machine says `You need to define API_REPORTER_URL`**: it is normal, only CI has the secrets

## Check your work

```text title="Ask your agent"
Check my work on Lab 3.7 with the course CLI:
npx -y github:oxsecurity/megalinter-training check --lab 3.7
```

## Go deeper

- [Observability](https://megalinter.io/latest/observability/): Grafana, Datadog, Elastic, New Relic
