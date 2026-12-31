---
id: lab-3-6
title: "Lab 3.6 - A custom flavor on ghcr.io"
description: "Build your own MegaLinter image with only the linters Patchwork needs, and use it in CI."
level: 3
lab: 6
lang: en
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
---

# Lab 3.6 - A custom flavor on ghcr.io

The full MegaLinter image holds every linter of every language. A custom flavor is your own image with
only the linters you use: smaller to download, faster to start, built and published by a workflow.

!!! info "When you need this"

    When the download of the image is a large part of your CI time, and no official flavor fits. You then own an
    image to rebuild and update.

## The situation

Lab 2.6 showed that no official flavor covers Patchwork's mix of languages. The platform team asks for
an image built for the Patchwork repositories, published on GitHub's container registry.

## Before you start

- Lab 3.5 is done
- The build of the image takes about 5 minutes: start it first, read on while it runs

## Steps

### 1. Create the flavor repository

Goal: `megalinter-custom-flavor-patchwork` with the flavor definition and its build workflow.

#### Do

1. Send:

    ```text title="Ask your agent"
    Create a custom MegaLinter flavor for Patchwork, in a new repository next to my
    Patchwork clone.
    ```

2. The `megalinter-setup` skill looks for a flavor you already own, then asks you:
    - **Owner and name of the repository**: your account, `megalinter-custom-flavor-patchwork`
    - **Linters to embed**, if it does not take them from MegaLinter's suggestions: the linters active
      in Patchwork's last MegaLinter run, plus the Go linters
    - **Where Patchwork is**, if it looks for a folder named `patchwork`: the repository you have open,
      your `megalinter-training` fork
3. When the agent has generated the files, let it commit, push and start the build of the image.
   Patchwork runs MegaLinter beta: the build of the beta image is the one to start

#### Why

The custom flavor setup writes `megalinter-custom-flavor.yml` (the list of linters), a GitHub Actions
workflow that builds the image and publishes it on ghcr.io, and an action you can call from other
repositories.

<details markdown="1"><summary>Under the hood: what the agent ran</summary>

```text title="What the agent ran"
gh repo create megalinter-custom-flavor-patchwork --public --clone
cd megalinter-custom-flavor-patchwork
npx mega-linter-runner@beta --custom-flavor-setup --no-prompt --custom-flavor-linters PYTHON_RUFF,PYTHON_BANDIT,...
```

</details>

#### You should now see

The repository with `megalinter-custom-flavor.yml`, and a workflow run building the image in its
Actions tab. The flavor holds the linters of Patchwork's last run, Go included **(1)**. The agent lists
what it generated: the list of linters **(2)** and the workflow that builds the image **(3)**. Your plugin
stays out of the image, `PLUGINS` still loads it **(4)**:

![VS Code shows megalinter-custom-flavor.yml with the Go linters, beside the agent's list of the generated files and its note about the plugin](../../_assets/annotated/agent/3-6-flavor.png)

### 2. Publish the image

Goal: a public image on ghcr.io.

#### Do

1. When the build finishes, open your GitHub profile, **Packages**, then the package
   `megalinter-custom-flavor-patchwork/megalinter-custom-flavor`.
2. If the package shows **Private**, open **Package settings**, and under **Danger Zone** click
   **Change visibility**, then **Public**.

#### Why

A package published from a public repository is usually public already; one published otherwise is
private. Patchwork's workflow could read a private image with a token, but a public image is simpler for
an open-source fork and is what the course audit checks.

#### You should now see

The package page shows **Public** **(5)**, and the command that pulls your image **(6)**:

![The package page of the custom flavor on GitHub: Public, and the docker pull command of the beta image](../../_assets/annotated/web/flavor-package.png)

### 3. Use it in Patchwork

Goal: Patchwork's CI runs your flavor.

#### Do

1. Send:

    ```text title="Ask your agent"
    Make Patchwork's CI use my custom flavor, and get the pull request green.
    ```

2. Merge it, then compare the duration of the MegaLinter job with an older run.

#### Why

Your image was built from MegaLinter beta, so it has the `beta` tag only, and the workflow must name it. The
`latest` tag of a flavor always comes from the latest released MegaLinter: it is published when you create a
release of the flavor repository for that version. In your own repositories, that is the one to use, with the
action of the flavor repository instead of its image.

<details markdown="1"><summary>Under the hood: what the agent wrote</summary>

```yaml title="Workflow"
uses: docker://ghcr.io/<you>/megalinter-custom-flavor-patchwork/megalinter-custom-flavor:beta
```

</details>

#### You should now see

The workflow uses the `beta` image of `<you>/megalinter-custom-flavor-patchwork` **(7)**, the run is green,
and it starts faster. The first run may fail on a finding of the change itself, such as cspell not knowing
your login in the `uses:` line: the agent tells the cause and the fix **(8)**, and what to know about the
image tag **(9)**:

![VS Code shows the MegaLinter step of the workflow using the custom flavor, beside the agent's cause, fix and notes](../../_assets/annotated/agent/3-6-use.png)

## If it goes wrong

- **The agent stops while it waits for its watcher of the CI job**: ask it to go on, to read why the
  checks fail and fix it
- **The agent's command creating the public repository is refused** by a permission check: approve it
  in a message, as separate commands (`gh repo create`, then the generator)
- **The build fails on permissions**: ask your agent to check that the job of
  `megalinter-custom-flavor-builder.yml` still has `packages: write`
- **`invalid reference format: repository name must be lowercase`**: write your login in lowercase in the `uses:`
  line, even when it has capital letters on GitHub
- **The push of the image says `permission_denied: write_package`**: the package already exists, from a
  flavor repository you deleted or renamed. Packages outlive their repository. In your profile, open
  **Packages**, the package, **Package settings**, then **Manage Actions access**: add your new
  repository with the **Write** role, and run the build again. Or delete the package there
- **The MegaLinter job can not find the image, `latest` not found**: the workflow calls the flavor repository
  (`uses: <you>/megalinter-custom-flavor-patchwork@main`), whose action needs a `latest` image. Ask your agent
  to use the `beta` image instead
- **A linter is missing in the new runs**: it was not in the list. Add it to
  `megalinter-custom-flavor.yml` and rebuild

## Check your work

```text title="Ask your agent"
Check my work on Lab 3.6 with the course CLI:
npx -y github:oxsecurity/megalinter-training check --lab 3.6
```

## Go deeper

- [Custom flavors](https://megalinter.io/beta/custom-flavors/)
