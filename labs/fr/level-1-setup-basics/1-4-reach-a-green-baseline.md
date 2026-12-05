---
id: lab-1-4
title: "Lab 1.4 - Lisez le rapport et atteignez un état de référence au vert"
description: "Lisez le premier rapport MegaLinter avec votre agent, corrigez ce qui est réel, justifiez ce qui ne l'est pas, et mergez une pull request au vert."
level: 1
lab: 4
lang: fr
depends_on:
  variables: [DISABLE_LINTERS, DISABLE, PYTHON_BANDIT_ARGUMENTS]
  runner_options: [--native]
  skills: [megalinter-check, megalinter-fix]
  linters: [PYTHON_RUFF, PYTHON_FLAKE8, PYTHON_BLACK, PYTHON_BANDIT, PYTHON_MYPY, TYPESCRIPT_ES, COPYPASTE_JSCPD, BASH_SHELLCHECK, BASH_SHFMT, DOCKERFILE_HADOLINT, REPOSITORY_CHECKOV, MARKDOWN_MARKDOWNLINT, SPELL_CSPELL, SPELL_LYCHEE, JSON_JSONLINT, YAML_YAMLLINT, SQL_SQLFLUFF]
  reporters: [GitHubComment, Console]
  ci: [gitHubActions]
  docs: [config-linters, config-variables]
  hooks: []
screenshots:
  - annotated/agent/1-4-report
  - annotated/agent/1-4-fix
  - annotated/agent/1-4-justify
  - annotated/agent/1-4-green
  - annotated/web/pr-mergebox-green
  - annotated/web/pr-setup-merged
  - annotated/web/pr-setup-success
source_rev: b0fdfaa19027
---

# Lab 1.4 - Lisez le rapport et atteignez un état de référence au vert

La première exécution de MegaLinter sur un projet de hackathon est rouge, et c'est tout l'intérêt. Ce lab
la passe au vert de la bonne façon : les vrais problèmes corrigés, les faux positifs justifiés, rien de
caché.

## La situation

Votre pull request du Lab 1.3 affiche une longue liste de linters en erreur. La règle de Maya est simple :
« Au vert parce que le code est correct, pas parce qu'on a coupé les vérifications. » Une vérification
verte qui cache des problèmes est pire qu'une rouge, car plus personne ne la regarde.

## Avant de commencer

- Le Lab 1.3 est terminé : la pull request `setup-megalinter` existe et sa vérification MegaLinter est rouge

## Étapes

### 1. Lisez le rapport

Objectif : savoir ce que MegaLinter a trouvé avant de modifier quoi que ce soit.

#### À faire

1. Envoyez **(1)** :

    ```text title="Demandez à votre agent"
    Utilisez le skill megalinter-check sur ma pull request setup-megalinter. Regroupez les erreurs
    par linter, et pour chaque linter dites-moi si les résultats ressemblent à de vrais problèmes
    ou à des faux positifs pour ce projet.
    ```

#### Pourquoi

`megalinter-check` lit les résultats de la CI au lieu de deviner, et un sous-agent garde les longs logs
hors de votre conversation quand votre agent le permet. Demander d'abord « réel ou faux positif » pousse
l'agent à raisonner sur les résultats avant de toucher à quoi que ce soit.

#### Vous devriez maintenant voir

Un résumé groupé, lu dans la CI par un sous-agent de surveillance **(2)** : Python (ruff, bandit, mypy...),
TypeScript (eslint), shell, Dockerfile, Markdown, orthographe, JSON, YAML, SQL. La plupart des résultats sont
réels **(3)**. Quelques-uns ne le sont pas, comme les `assert` dans les tests **(4)**.

![Claude Code surveille le job de CI, puis trie les résultats : un tableau des vrais problèmes, puis un tableau des faux positifs](../../_assets/annotated/agent/1-4-report.png)

### 2. Corrigez ce qui est réel

Objectif : les vrais problèmes corrigés dans le code.

#### À faire

1. Envoyez **(1)** :

    ```text title="Demandez à votre agent"
    Utilisez le skill megalinter-fix pour corriger les vrais problèmes sur la branche setup-megalinter :
    les imports inutilisés, la requête SQL construite par formatage de chaîne, l'erreur de type dans le
    scoring, les guillemets du shell, le Dockerfile, le JSON et le YAML cassés, la casse des mots-clés
    SQL, les fautes d'orthographe, le lien mort et le code TypeScript dupliqué. Lancez la
    vérification native après les corrections. Ne désactivez aucun linter et n'ajoutez pas de
    suppressions inline dans cette étape.
    ```

2. Lisez le diff que l'agent vous montre. Demandez une explication pour toute modification que vous ne
   comprenez pas.

#### Pourquoi

Ce sont des bugs, pas du style : la requête de `db.py` est une injection SQL, `scoring.py` additionne une
chaîne et un nombre, le script de déploiement casse sur un chemin contenant une espace. Lancer la
vérification native après les corrections vous donne une réponse en quelques secondes, avant la CI.

<details markdown="1"><summary>Sous le capot : ce que l'agent a lancé</summary>

```text title="Ce que l'agent a lancé"
npx mega-linter-runner@beta --native
```

Seuls les linters de `NATIVE_LINTERS` tournent, sur votre machine, sans Docker.

</details>

#### Vous devriez maintenant voir

Un diff qui touche `api/`, `web/src/`, `scripts/`, `config/`, `db/`, `README.md` et `api/Dockerfile` **(2)**,
une exécution native avec beaucoup moins d'erreurs **(3)**, et un résumé de chaque correction **(4)**.

![Claude Code modifie les fichiers, lance la vérification native, puis liste ce qu'il a corrigé](../../_assets/annotated/agent/1-4-fix.png)

### 3. Justifiez ce qui n'est pas réel

Objectif : les faux positifs traités dans la configuration, chacun avec une raison.

#### À faire

1. Envoyez **(1)** :

    ```text title="Demandez à votre agent"
    Pour les résultats qui sont des faux positifs pour ce projet, configurez le linter
    au lieu de modifier le code : bandit doit accepter assert dans le dossier tests, et
    décidez avec moi des résultats de hadolint que vous considérez comme du bruit.
    Chaque paramètre ou suppression inline que vous ajoutez doit avoir un commentaire qui dit pourquoi.
    ```

2. Décidez avec votre agent. Deux cas à méditer :
    - `assert` dans les tests (bandit B101) est le fonctionnement normal de pytest : configurez bandit pour les tests, gardez les assert
    - épingler la version de chaque paquet apt (hadolint DL3008) coûte souvent plus qu'il ne rapporte pour une
      image de démo : vous pouvez le justifier, ou épingler les versions

#### Pourquoi

Un faux positif traité dans la configuration, avec sa raison, est une configuration correcte : la personne
suivante lit pourquoi. Un `# nosec` sans explication ou un linter retiré de la liste est un trou que
personne ne trouvera. L'audit des badges vérifie que chaque désactivation a une raison.

#### Vous devriez maintenant voir

`.mega-linter.yml` (ou un fichier de configuration du linter, comme `.bandit.yml` **(2)**) contient les
paramètres, chacun avec un commentaire. Les tests contiennent toujours leurs `assert`. Un résultat qui
s'avère réel est corrigé à la place **(3)**.

![Claude Code configure bandit pour le dossier des tests avec un commentaire, et constate que les résultats de hadolint étaient réels et déjà corrigés](../../_assets/annotated/agent/1-4-justify.png)

### 4. Mergez une pull request au vert

Objectif : MegaLinter au vert en CI, et la configuration sur `main`.

#### À faire

1. Envoyez **(1)** :

    ```text title="Demandez à votre agent"
    Commitez et poussez sur la branche setup-megalinter, puis utilisez le skill megalinter-check
    pour surveiller la CI. Si MegaLinter est encore rouge, corrigez les erreurs restantes de la même
    façon, les vrais problèmes d'abord. Dites-moi quand c'est au vert.
    ```

    L'agent pousse, surveille la CI, corrige ce qui est encore rouge **(2)**, et vous dit quand c'est au
    vert **(3)** :

    ![Claude Code pousse, trouve 10 linters encore rouges, les corrige, et annonce MegaLinter au vert](../../_assets/annotated/agent/1-4-green.png)

2. Quand la vérification est verte **(4)**, ouvrez la pull request sur GitHub et cliquez sur
   **Merge pull request** **(5)**.

    ![Le bloc de merge d'une pull request : All checks have passed, et le bouton vert Merge pull request](../../_assets/annotated/web/pr-mergebox-green.png)

#### Pourquoi

La CI lance tous les linters, pas seulement ceux en natif : la vérification orthographique, la
vérification des liens et les scanners ne tournent que là. Une exécution native au vert n'est pas une CI
au vert, c'est pourquoi l'agent surveille la pull request.

#### Vous devriez maintenant voir

La pull request mergée **(6)**, avec une vérification **MegaLinter** verte, et le commentaire de MegaLinter
qui indique qu'aucune erreur n'a été trouvée **(7)**.

![La pull request Set up MegaLinter, marquée Merged](../../_assets/annotated/web/pr-setup-merged.png)

![Le commentaire de MegaLinter sur la pull request : MegaLinter analysis Success, chaque linter à 0 erreur](../../_assets/annotated/web/pr-setup-success.png)

## En cas de problème

- **L'agent désactive un linter pour obtenir le vert** : refusez. Demandez-lui quel résultat il n'a pas
  pu corriger, et décidez ensemble s'il est réel
- **SPELL_LYCHEE échoue sur un lien qui fonctionne dans votre navigateur** : certains sites bloquent les
  robots. Demandez à votre agent d'exclure cette URL dans un `lychee.toml`, avec un commentaire
- **zizmor échoue avec `401 Unauthorized`** : il a besoin du jeton du workflow pour ses audits en ligne.
  Demandez à votre agent d'ajouter `GITHUB_TOKEN` à `ACTION_ZIZMOR_UNSECURED_ENV_VARIABLES` dans
  `.mega-linter.yml`, avec un commentaire
- **zizmor signale `unpinned-uses` dans le workflow MegaLinter** : épinglez les autres actions sur un
  SHA de commit, mais gardez `oxsecurity/megalinter@beta` : le cours suit la beta, et un SHA la figerait.
  Autorisez ce tag dans un `zizmor.yml` (politique `unpinned-uses` `"oxsecurity/*": ref-pin`), avec un
  commentaire
- **La CI échoue sur un linter qui passait en natif** : c'est normal, la CI lance plus de linters. Lisez
  le commentaire sur la pull request

## Vérifiez votre travail

```text title="Demandez à votre agent"
Vérifiez mon travail sur les Labs 1.3 et 1.4 avec la CLI du cours :
npx -y github:oxsecurity/megalinter-training check --lab 1.3
npx -y github:oxsecurity/megalinter-training check --lab 1.4
```

## Pour aller plus loin

- [Configurer les linters](https://megalinter.io/latest/config-linters/) : arguments, fichiers de configuration, chemins des règles
- [Toutes les variables de configuration](https://megalinter.io/latest/config-variables/)
