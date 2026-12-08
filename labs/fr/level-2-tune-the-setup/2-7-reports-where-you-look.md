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
  - annotated/web/code-scanning
  - annotated/agent/2-7-reporters
source_rev: "a52a0b3199ee"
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

Votre `main` est au vert : la liste ne montre donc que les résultats qui ne bloquent pas, les linters de
`DISABLE_ERRORS_LINTERS` et les avertissements. C'est tout l'intérêt : la dette est
visible pour l'équipe sécurité aussi, avec son fichier, sa ligne et sa règle, et chaque résultat que vous
corrigez dans un lab suivant ferme son alerte.

#### Vous devriez maintenant voir

La page de code scanning liste les résultats envoyés par MegaLinter depuis `main` :

![Les alertes de code scanning de main, toutes détectées par MegaLinter : un lien cassé, des avertissements YAML et des contrôles d'infrastructure](../../_assets/annotated/web/code-scanning.png)

Les clés à lire :

- **Tool** **(4)** : un seul outil, **MegaLinter**. Les résultats de chaque linter arrivent dans un seul
  envoi, et la règle de chaque alerte commence par la clé du linter (`SPELL_LYCHEE/broken-link`,
  `REPOSITORY_CHECKOV/CKV_AWS_18`)
- **Le lien cassé** **(5)** : une **Error**, et pourtant `main` est au vert. lychee est dans
  `DISABLE_ERRORS_LINTERS` : il signale sans bloquer, et l'onglet Security garde le résultat en vue
- **Detected by MegaLinter** **(6)**, avec le fichier et la ligne du résultat
- **Les contrôles d'infrastructure** **(7)** : des avertissements de checkov sur `infra/terraform/main.tf`,
  qui ne bloquent pas non plus. Ouvrez-en un pour lire la règle, son aide et la ligne. Les contrôles
  ignorés avec une raison au Lab 2.4 y figurent aussi : le SARIF les marque comme supprimés, avec votre
  raison, et le code scanning les liste quand même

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

L'agent liste les reporters qui ont tourné dans la dernière exécution de CI, et ce qu'écrit chacun :

![La réponse de l'agent : un tableau des reporters actifs, à côté de .mega-linter.yml ouvert sur SARIF_REPORTER](../../_assets/annotated/agent/2-7-reporters.png)

Les clés à lire :

- **Votre question** **(8)**
- **Console** **(9)** : les résultats de chaque linter et le tableau récapitulatif, dans le log du job
- **SARIF** **(10)** : un fichier par linter, fusionnés dans `megalinter-reports/megalinter-report.sarif`, le
  fichier que le workflow envoie à l'onglet Security. Il est actif grâce à **`SARIF_REPORTER: true`** **(12)**
- **GitHub comment** **(11)** : le tableau des résultats sur la pull request, un commentaire mis à jour à
  chaque exécution. Le workflow de l'installeur tourne sur `push` et sur `pull_request` : quand les deux
  exécutions se terminent ensemble, chacune peut publier le sien

La réponse cite aussi les rapports fichiers de `megalinter-reports/` (les logs texte, le résumé Markdown
affiché comme résumé du job, la configuration de l'IDE).

## En cas de problème

- **"Resource not accessible by integration" lors de l'envoi** : il manque `security-events: write` au job
- **"No more than 25 items are allowed"** lors de l'envoi : GitHub accepte au plus 25 exécutions SARIF
  dans un même envoi, et les versions de MegaLinter antérieures à la correction de
  [#9784](https://github.com/oxsecurity/megalinter/pull/9784) écrivaient une exécution par linter.
  Utilisez l'image beta, qui écrit une seule exécution **MegaLinter**
- **Aucune alerte zizmor dans l'onglet Security**, et `[Sarif] ERROR: there is no SARIF output file found`
  pour ACTION_ZIZMOR dans le log : avec `APPLY_FIXES`, `zizmor --fix` écrit un message au milieu de son
  SARIF, et MegaLinter l'ignorait. Corrigé par [#9786](https://github.com/oxsecurity/megalinter/pull/9786) :
  utilisez l'image beta une fois la correction fusionnée. Les résultats des autres linters ne sont pas
  touchés
- **"Code scanning is not enabled"** : votre fork est privé. Le cours a besoin qu'il soit public
- **tflint échoue avec `403 API rate limit exceeded`** en téléchargeant ses plugins : MegaLinter ne lui
  donne pas votre token, et GitHub limite les téléchargements anonymes par adresse de runner. Cliquez sur
  **Re-run failed jobs** quelques minutes plus tard, ou laissez tflint utiliser le token avec
  `TERRAFORM_TFLINT_UNSECURED_ENV_VARIABLES: [GITHUB_TOKEN]` dans `.mega-linter.yml`
- **L'envoi indique `locationFromSarifResult: expected at least one location`** : un linter a échoué sans
  résultat (tflint ci-dessus, par exemple), et MegaLinter a signalé l'échec sans fichier, ce que code
  scanning refuse pour tout le rapport. Corrigé par
  [#9791](https://github.com/oxsecurity/megalinter/pull/9791) : utilisez l'image beta une fois fusionné, ou
  relancez le job une fois le linter passé

## Vérifiez votre travail

```text title="Demandez à votre agent"
Vérifiez mon travail sur le Lab 2.7 :
npx -y github:oxsecurity/megalinter-training check --lab 2.7
```

## Pour aller plus loin

- [Reporters](https://megalinter.io/latest/reporters/)
- [Envoyer un fichier SARIF à GitHub](https://docs.github.com/en/code-security/code-scanning/integrating-with-code-scanning/uploading-a-sarif-file-to-github)
