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
---

# Lab 3.6 - A custom flavor on ghcr.io

The full MegaLinter image holds every linter of every language. A custom flavor is your own image with
only the linters you use: smaller to download, faster to start, built and published by a workflow.

## The situation

Lab 2.9 showed that no official flavor covers Patchwork's mix of languages. The platform team asks for
an image built for the Patchwork repositories, published on GitHub's container registry.

## Before you start

- Lab 3.5 is done
- The build of the image takes 15 to 25 minutes: start it first, read on while it runs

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

#### Why

The custom flavor setup writes `megalinter-custom-flavor.yml` (the list of linters), a GitHub Actions
workflow that builds the image and publishes it on ghcr.io, and an action you can call from other
repositories.

<details markdown="1"><summary>Under the hood: what the agent ran</summary>

```text title="What the agent ran"
gh repo create megalinter-custom-flavor-patchwork --public --clone
cd megalinter-custom-flavor-patchwork
npx mega-linter-runner@beta --custom-flavor-setup --custom-flavor-linters PYTHON_RUFF,PYTHON_BANDIT,...
```

</details>

#### You should now see

The repository with `megalinter-custom-flavor.yml`, and a workflow run building the image in its
Actions tab.

### 2. Publish the image

Goal: a public image on ghcr.io.

#### Do

1. When the build finishes, open your GitHub profile, **Packages**, then the package
   `megalinter-custom-flavor-patchwork/megalinter-custom-flavor`.
2. Open **Package settings**, and under **Danger Zone** click **Change visibility**, then **Public**.

#### Why

A new package on ghcr.io is private. Patchwork's workflow could read it with a token, but a public
image is simpler for an open-source fork and is what the course audit checks.

#### You should now see

The package page shows **Public**.

### 3. Use it in Patchwork

Goal: Patchwork's CI runs your flavor.

#### Do

1. Send:

    ```text title="Ask your agent"
    Make Patchwork's CI use my custom flavor, and get the pull request green.
    ```

2. Merge it, then compare the duration of the MegaLinter job with an older run.

#### You should now see

The workflow uses `<you>/megalinter-custom-flavor-patchwork`, the run is green, and it starts faster.

## If it goes wrong

- **The build fails on permissions**: the flavor repository needs **Settings**, **Actions**, **General**,
  **Workflow permissions** set to **Read and write**, or the token described in the custom flavor page
- **A linter is missing in the new runs**: it was not in the list. Add it to
  `megalinter-custom-flavor.yml` and rebuild

## Check your work

```text title="Ask your agent"
Check my work on Lab 3.6 with the course CLI:
npx -y github:oxsecurity/megalinter-training check --lab 3.6
```

## Go deeper

- [Custom flavors](https://megalinter.io/latest/custom-flavors/)
