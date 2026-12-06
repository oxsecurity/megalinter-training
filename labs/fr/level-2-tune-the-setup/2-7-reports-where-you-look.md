---
id: lab-2-7
title: "Lab 2.7 - Des rapports là où vous regardez"
description: "Envoyez les résultats de MegaLinter dans l'onglet Security de GitHub avec SARIF, et dans vos pull requests sous forme de commentaire."
level: 2
lab: 7
lang: fr
depends_on:
  variables: [SARIF_REPORTER, GITHUB_COMMENT_REPORTER]
  runner_options: []
  skills: [megalinter-setup]
  linters: []
  reporters: [Sarif, GitHubComment]
  ci: [gitHubActions]
  docs: [reporters]
  hooks: []
screenshots:
  - annotated/web/pr-sarif-files
source_rev: "1cfa1e29d496"
---

# Lab 2.7 - Des rapports là où vous regardez

Un rapport que personne n'ouvre ne change rien. MegaLinter commente déjà vos pull requests ; ce lab
envoie aussi chaque résultat dans l'onglet **Security** de GitHub, que l'équipe sécurité consulte chaque
matin.

## La situation

Chez OX Security, l'équipe sécurité lit les alertes de code scanning dans l'onglet Security de GitHub,
pas dans les logs de CI. Maya demande que les résultats de Patchwork y apparaissent, à côté des autres
outils.

## Avant de commencer

- Le Lab 2.6 est terminé

## Étapes

### 1. Activez le rapport SARIF et envoyez-le

Objectif : les résultats de MegaLinter dans l'onglet Security.

#### À faire

1. Envoyez :

    ```text title="Demandez à votre agent"
    Envoyez les résultats de MegaLinter dans l'onglet Security de GitHub. Ouvrez une pull
    request, et dites-moi quand elle est au vert.
    ```

2. Mergez-la.

#### Pourquoi

SARIF est le format standard des résultats d'analyse statique. Avec `SARIF_REPORTER: true`, MegaLinter
rassemble les résultats de tous les linters dans `megalinter-reports/megalinter-report.sarif` ;
`github/codeql-action/upload-sarif` l'envoie au code scanning. Le code scanning est gratuit pour les
dépôts publics, comme votre fork.

<details markdown="1"><summary>Sous le capot : ce que l'agent a ajouté</summary>

```yaml title="Config"
permissions:
  security-events: write
# ...
      - name: Upload MegaLinter scan results to GitHub Security tab
        if: success() || failure()
        uses: github/codeql-action/upload-sarif@v4
        with:
          sarif_file: megalinter-reports/megalinter-report.sarif
```

</details>

#### Vous devriez maintenant voir

Le workflow définit `SARIF_REPORTER: true` (ou `.mega-linter.yml` le fait) et contient une étape d'envoi.
Dans l'onglet **Files changed** de la pull request :

![Les fichiers modifiés par la pull request : la permission security-events et l'étape d'envoi dans le workflow, SARIF_REPORTER dans .mega-linter.yml](../../_assets/annotated/web/pr-sarif-files.png)

Les clés à lire :

- **`SARIF_REPORTER: true`** **(3)** : MegaLinter écrit `megalinter-reports/megalinter-report.sarif`,
  chaque résultat de chaque linter en SARIF, le format que lit le code scanning de GitHub
- **`github/codeql-action/upload-sarif`** **(2)** : l'étape qui envoie ce fichier dans l'onglet Security,
  avec `if: success() || failure()` pour qu'une exécution en rouge envoie aussi ses résultats
- **`security-events: write`** **(1)** dans les `permissions` du job : autorise l'étape à les envoyer

### 2. Lisez l'onglet Security

Objectif : voir ce qui y est arrivé.

#### À faire

1. Dans votre fork, ouvrez **Security**, puis **Code scanning**.

#### Pourquoi

Votre `main` est au vert : la liste ne montre donc que les résultats qui ne bloquent pas, la dette encore
acceptée par un seuil et les linters de `DISABLE_ERRORS_LINTERS`. C'est tout l'intérêt : la dette est
visible pour l'équipe sécurité aussi, avec son fichier, sa ligne et sa règle, et chaque résultat que vous
corrigez dans un lab suivant ferme son alerte.

#### Vous devriez maintenant voir

La page de code scanning avec **MegaLinter** parmi les outils, sous **Tool**.

### 3. Lisez les réglages du commentaire de pull request

Objectif : savoir ce que montre le commentaire de pull request, et quand.

#### À faire

1. Envoyez :

    ```text title="Demandez à votre agent"
    Quels reporters MegaLinter sont actifs ici, et qu'écrit chacun d'eux ?
    ```

#### Pourquoi

Chaque reporter sert un lecteur : la console la personne qui lit le log du job, le commentaire le
relecteur, les fichiers les outils qui s'exécutent après MegaLinter, SARIF l'équipe sécurité. Les
connaître vous dit où regarder.

#### Vous devriez maintenant voir

Au moins la console, le commentaire GitHub (un commentaire, mis à jour à chaque exécution ; le workflow de
l'installeur tourne sur `push` et sur `pull_request`, et quand les deux exécutions se terminent ensemble,
chacune peut publier le sien), les rapports fichiers dans `megalinter-reports/`, et SARIF.

## En cas de problème

- **"Resource not accessible by integration" lors de l'envoi** : il manque `security-events: write` au job
- **"No more than 25 items are allowed"** lors de l'envoi : GitHub accepte au plus 25 exécutions SARIF
  dans un même envoi, et les versions de MegaLinter antérieures à la correction de
  [#9784](https://github.com/oxsecurity/megalinter/pull/9784) écrivaient une exécution par linter.
  Utilisez l'image beta, qui écrit une seule exécution **MegaLinter**
- **"Code scanning is not enabled"** : votre fork est privé. Le cours a besoin qu'il soit public

## Vérifiez votre travail

```text title="Demandez à votre agent"
Vérifiez mon travail sur le Lab 2.7 :
npx -y github:oxsecurity/megalinter-training check --lab 2.7
```

## Pour aller plus loin

- [Reporters](https://megalinter.io/latest/reporters/)
- [Envoyer un fichier SARIF à GitHub](https://docs.github.com/en/code-security/code-scanning/integrating-with-code-scanning/uploading-a-sarif-file-to-github)
