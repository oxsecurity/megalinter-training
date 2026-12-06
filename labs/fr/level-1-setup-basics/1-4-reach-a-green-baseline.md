---
id: lab-1-4
title: "Lab 1.4 - Lisez le rapport et atteignez un état de référence au vert"
description: "Lisez le premier rapport MegaLinter avec votre agent, corrigez ce qui ne peut pas attendre, acceptez le reste comme une dette qui ne peut pas grossir, et mergez une pull request au vert."
level: 1
lab: 4
lang: fr
depends_on:
  variables: [DISABLE_LINTERS, DISABLE, DISABLE_ERRORS_LINTERS, PYTHON_BANDIT_ARGUMENTS]
  runner_options: [--native]
  skills: [megalinter-check, megalinter-fix]
  linters: [PYTHON_RUFF, PYTHON_FLAKE8, PYTHON_BLACK, PYTHON_BANDIT, PYTHON_MYPY, TYPESCRIPT_ES, COPYPASTE_JSCPD, BASH_SHELLCHECK, BASH_SHFMT, DOCKERFILE_HADOLINT, REPOSITORY_CHECKOV, MARKDOWN_MARKDOWNLINT, SPELL_CSPELL, SPELL_LYCHEE, JSON_JSONLINT, YAML_YAMLLINT, SQL_SQLFLUFF]
  reporters: [GitHubComment, Console]
  ci: [gitHubActions]
  docs: [config-linters, config-variables, config-activation]
  hooks: []
screenshots:
  - annotated/agent/1-4-report
  - annotated/agent/1-4-fix
  - annotated/agent/1-4-justify
  - annotated/agent/1-4-green
  - annotated/web/pr-mergebox-green
  - annotated/web/pr-setup-merged
  - annotated/web/pr-setup-success
source_rev: 39fee7c1e908
---

# Lab 1.4 - Lisez le rapport et atteignez un état de référence au vert

La première exécution de MegaLinter sur un projet de hackathon est rouge, et c'est tout l'intérêt. Vous
n'avez pas à tout corriger avant de merger la configuration : ce lab corrige ce qui ne peut pas attendre,
justifie les faux positifs, et accepte le reste comme une dette qui ne peut pas grossir. Le Niveau 2
rembourse cette dette.

## La situation

Votre pull request du Lab 1.3 affiche une longue liste de linters en erreur. La règle de Maya est simple :
« Corrigez aujourd'hui ce qui est dangereux. Notez le reste, et ne le laissez jamais grossir. » Une
configuration qui attend un code parfait n'est jamais mergée, et une configuration qui coupe les
vérifications cache les problèmes pour toujours.

## Avant de commencer

- Le Lab 1.3 est terminé : la pull request de configuration existe et sa vérification MegaLinter est rouge

## Étapes

### 1. Lisez le rapport

Objectif : savoir ce que MegaLinter a trouvé avant de modifier quoi que ce soit.

#### À faire

1. Envoyez **(1)** :

    ```text title="Demandez à votre agent"
    Triez les résultats de MegaLinter sur ma pull request de configuration : vrais problèmes, ou
    faux positifs pour ce projet ?
    ```

#### Pourquoi

Le skill `megalinter-check` lit les résultats de la CI au lieu de deviner, et un sous-agent garde les longs
logs hors de votre conversation quand votre agent le permet. Trier d'abord pousse l'agent à raisonner sur
les résultats avant de toucher à quoi que ce soit.

#### Vous devriez maintenant voir

Un résumé groupé, lu dans la CI par un sous-agent de surveillance **(2)** : Python (ruff, bandit, mypy...),
TypeScript (eslint), shell, Dockerfile, Markdown, orthographe, JSON, YAML, SQL. La plupart des résultats sont
réels **(3)**. Quelques-uns ne le sont pas, comme les `assert` dans les tests **(4)**.

![Claude Code surveille le job de CI, puis trie les résultats : un tableau des vrais problèmes, puis un tableau des faux positifs](../../_assets/annotated/agent/1-4-report.png)

### 2. Corrigez ce qui ne peut pas attendre

Objectif : les problèmes dangereux corrigés dès aujourd'hui.

#### À faire

1. Envoyez **(1)** :

    ```text title="Demandez à votre agent"
    Corrigez maintenant les résultats dangereux : problèmes de sécurité et vrais bugs. Laissez le
    reste pour plus tard.
    ```

2. Lisez le diff que l'agent vous montre. Demandez une explication pour toute modification que vous ne
   comprenez pas.

#### Pourquoi

Certains résultats ne peuvent pas attendre : la requête de `db.py` est une injection SQL (bandit),
`scoring.py` additionne une chaîne et un nombre (mypy), le script de déploiement casse sur un chemin
contenant une espace (shellcheck), et un fichier JSON ou YAML cassé arrête l'application (jsonlint,
yamllint). Le reste, comme une variable inutilisée ou une faute d'orthographe, est réel mais pas urgent.
Lancer la vérification native après les corrections vous donne une réponse en quelques secondes, avant
la CI.

<details markdown="1"><summary>Sous le capot : ce que l'agent a lancé</summary>

```text title="Ce que l'agent a lancé"
npx mega-linter-runner@beta --native
```

Seuls les linters de `NATIVE_LINTERS` tournent, sur votre machine, sans Docker.

</details>

#### Vous devriez maintenant voir

Un diff qui touche au moins `api/` et `scripts/` **(2)**, une exécution native avec moins d'erreurs **(3)**,
et un résumé de chaque correction **(4)**. Les agents corrigent souvent au passage quelques résultats
faciles : c'est très bien.

![Claude Code modifie les fichiers, lance la vérification native, puis liste ce qu'il a corrigé](../../_assets/annotated/agent/1-4-fix.png)

### 3. Justifiez ce qui n'est pas réel

Objectif : les faux positifs traités dans la configuration, chacun avec une raison.

#### À faire

1. Envoyez **(1)** :

    ```text title="Demandez à votre agent"
    Traitez les faux positifs dans la configuration, chacun avec une raison.
    ```

2. Le skill `megalinter-fix` vous demande votre avis avant de désactiver quoi que ce soit. Répondez :
    - `assert` dans les tests (bandit B101) : **configurer bandit pour le dossier des tests**. C'est le
      fonctionnement normal de pytest
    - épingler la version de chaque paquet apt (hadolint DL3008) : **le justifier** (cela coûte souvent plus
      qu'il ne rapporte pour une image de démo), ou demandez à l'agent d'épingler les versions

#### Pourquoi

Un faux positif traité dans la configuration, avec sa raison, est une configuration correcte : la personne
suivante lit pourquoi. Un `# nosec` sans explication ou un linter retiré de la liste est un trou que
personne ne trouvera. L'audit des badges vérifie que chaque désactivation a une raison.

#### Vous devriez maintenant voir

`.mega-linter.yml` (ou un fichier de configuration du linter, comme `.bandit.yml` **(2)**) contient les
paramètres, chacun avec un commentaire. Les tests contiennent toujours leurs `assert`. Un résultat qui
s'avère réel est corrigé à la place **(3)**.

Les clés à lire :

- **`assert_used.skips: ["*/tests/*"]`** dans `.bandit.yml` : bandit ne signale plus les `assert` (B101)
  dans les dossiers de tests. Tous les autres contrôles de bandit y tournent toujours, et B101 tourne
  toujours sur le code de l'application. MegaLinter trouve `.bandit.yml` par son nom à la racine du dépôt
- **`ignored: [DL3008]`** dans `.hadolint.yaml`, si l'agent justifie un résultat de hadolint au lieu de le
  corriger : hadolint ne demande plus de figer les versions des paquets `apt-get`, dans tous les Dockerfiles

![Claude Code configure bandit pour le dossier des tests avec un commentaire, et constate que les résultats de hadolint étaient réels et déjà corrigés](../../_assets/annotated/agent/1-4-justify.png)

### 4. Acceptez le reste comme une dette

Objectif : les résultats restants notés, et incapables de grossir.

#### À faire

1. Envoyez :

    ```text title="Demandez à votre agent"
    Faites passer MegaLinter sans tout corriger aujourd'hui : acceptez les erreurs restantes
    comme une dette qui ne peut pas grossir.
    ```

2. Vérifiez ce que l'agent propose :
    - **Acceptez** : `<LINTER_KEY>_DISABLE_ERRORS_IF_LESS_THAN` pour chaque linter encore en erreur, réglé
      sur son nombre d'erreurs actuel plus un, avec un commentaire
    - **Acceptez, rarement** : `DISABLE_ERRORS_LINTERS` pour un linter dont le nombre d'erreurs change sans
      que votre code change, comme `SPELL_LYCHEE` (un site web peut tomber n'importe quel jour), avec un
      commentaire
    - **Refusez** : `DISABLE_LINTERS` ou `DISABLE`. Ils cachent le linter : ses résultats disparaissent du
      rapport, et personne ne rembourse cette dette
    - **Refusez** : toute dette sur un linter de sécurité (bandit, checkov, zizmor, les scanners de secrets
      et de dépendances). Un résultat de sécurité se corrige aujourd'hui, il ne s'accepte jamais : l'audit
      du badge le refuse

#### Pourquoi

`PYTHON_RUFF_DISABLE_ERRORS_IF_LESS_THAN: 3` signifie : ruff tourne toujours et signale chaque résultat,
mais moins de 3 erreurs ne font pas échouer la vérification. Avec 2 erreurs aujourd'hui, la vérification
est verte, et une troisième erreur la fait échouer : la dette est visible, et elle ne peut pas grossir.
`DISABLE_ERRORS_LINTERS` laisse un linter signaler sans jamais échouer, c'est pourquoi il est réservé au
rare linter dont vous ne maîtrisez pas le nombre d'erreurs. Le Niveau 2 abaisse ces seuils lab après lab,
puis les retire.

<details markdown="1"><summary>Sous le capot : ce que l'agent a ajouté</summary>

```yaml title="Config"
# Accepted debt of Lab 1.4: today's errors pass, one more fails. Level 2 pays it back
PYTHON_RUFF_DISABLE_ERRORS_IF_LESS_THAN: 3
TYPESCRIPT_ES_DISABLE_ERRORS_IF_LESS_THAN: 3
MARKDOWN_MARKDOWNLINT_DISABLE_ERRORS_IF_LESS_THAN: 3
# lychee depends on websites we do not control: it reports, it does not block
DISABLE_ERRORS_LINTERS:
  - SPELL_LYCHEE
```

Les linters et les nombres dépendent de ce qui reste dans votre dépôt.

</details>

#### Vous devriez maintenant voir

`.mega-linter.yml` avec un seuil par linter encore en erreur, chacun avec un commentaire, et aucun linter
dans `DISABLE_LINTERS`.

Les clés à lire :

- **`PYTHON_RUFF_DISABLE_ERRORS_IF_LESS_THAN: 3`** : les 2 erreurs actuelles de ruff ne font pas échouer
  l'exécution, une 3e oui. Chaque seuil a cette forme, `<LINTER_KEY>_DISABLE_ERRORS_IF_LESS_THAN`, réglé
  sur le nombre actuel plus un
- **`TYPESCRIPT_ES_DISABLE_ERRORS_IF_LESS_THAN`** et **`MARKDOWN_MARKDOWNLINT_DISABLE_ERRORS_IF_LESS_THAN`** :
  la même chose, pour eslint et markdownlint, avec leurs propres nombres
- **`DISABLE_ERRORS_LINTERS: [SPELL_LYCHEE]`** : lychee tourne et signale ses liens cassés, mais ne fait
  jamais échouer l'exécution, quel que soit leur nombre

### 5. Mergez une pull request au vert

Objectif : MegaLinter au vert en CI, et la configuration sur `main`.

#### À faire

1. Envoyez **(1)** :

    ```text title="Demandez à votre agent"
    Commitez, poussez, et dites-moi quand la vérification MegaLinter de ma pull request est au vert.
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
au vert, c'est pourquoi l'agent surveille la pull request. Un linter qui échoue seulement en CI se traite
de la même façon : corrigez-le s'il est dangereux, sinon acceptez ses erreurs avec un seuil.

#### Vous devriez maintenant voir

La pull request mergée **(6)**, avec une vérification **MegaLinter** verte, et le commentaire de MegaLinter
qui indique **Success** **(7)**. Un linter avec une dette acceptée affiche toujours ses erreurs, marquées
comme non bloquantes.

![La pull request Set up MegaLinter, marquée Merged](../../_assets/annotated/web/pr-setup-merged.png)

![Le commentaire de MegaLinter sur la pull request : MegaLinter analysis Success, chaque linter à 0 erreur](../../_assets/annotated/web/pr-setup-success.png)

## En cas de problème

- **L'agent désactive un linter pour obtenir le vert** : refusez. Un seuil garde le linter actif et
  visible dans le rapport ; `DISABLE_LINTERS` le cache
- **L'agent veut d'abord tout corriger** : c'est permis, mais pas nécessaire. Dites « acceptez le reste
  comme une dette, nous la remboursons au Niveau 2 »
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
Vérifiez mon travail sur les Labs 1.3 et 1.4 :
npx -y github:oxsecurity/megalinter-training check --lab 1.3
npx -y github:oxsecurity/megalinter-training check --lab 1.4
```

## Pour aller plus loin

- [Configurer les linters](https://megalinter.io/latest/config-linters/) : arguments, fichiers de configuration, chemins des règles
- [Activation et désactivation](https://megalinter.io/latest/config-activation/) : `DISABLE_ERRORS_LINTERS`
- [ruff dans MegaLinter](https://megalinter.io/latest/descriptors/python_ruff/) : la page de chaque linter liste son `_DISABLE_ERRORS_IF_LESS_THAN`
- [Toutes les variables de configuration](https://megalinter.io/latest/config-variables/)
