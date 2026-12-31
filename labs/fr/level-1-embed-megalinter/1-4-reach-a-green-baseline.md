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
  - annotated/agent/1-4-report-fp
  - annotated/agent/1-4-fix-native
  - annotated/agent/1-4-fix
  - annotated/agent/1-4-justify
  - annotated/agent/1-4-justify-config
  - annotated/agent/1-4-debt-question
  - annotated/agent/1-4-debt
  - annotated/agent/1-4-green
  - annotated/web/pr-mergebox-green
  - annotated/web/pr-setup-merged
  - annotated/web/pr-setup-success
source_rev: "8a90a48c796b"
---

# Lab 1.4 - Lisez le rapport et atteignez un état de référence au vert

La première exécution de MegaLinter sur un projet de hackathon est rouge, et c'est tout l'intérêt. Vous
n'avez pas à tout corriger avant de merger la configuration : ce lab corrige ce qui ne peut pas attendre,
justifie les faux positifs, et accepte le reste comme une dette qui ne peut pas grossir. Le Niveau 2
rembourse cette dette.

## La situation

Votre pull request du Lab 1.3 a des tests au vert et une longue liste de linters en erreur. La règle de
Maya est simple : « Corrigez aujourd'hui ce qui est dangereux. Notez le reste, et ne le laissez jamais
grossir. » Une configuration qui attend un code parfait n'est jamais mergée, et une configuration qui coupe les
vérifications cache les problèmes pour toujours.

## Avant de commencer

- Le Lab 1.3 est terminé : la pull request de configuration existe et sa vérification MegaLinter est rouge

## Étapes

### 1. Lisez le rapport

Objectif : savoir ce que MegaLinter a trouvé avant de modifier quoi que ce soit.

#### À faire

1. Envoyez **(1)** :

    ```text title="Demandez à votre agent"
    Triez les résultats de MegaLinter sur ma pull request de configuration : vrais
    problèmes, ou faux positifs pour ce projet ?
    ```

#### Pourquoi

Le skill `megalinter-check` lit les résultats de la CI au lieu de deviner, et un sous-agent garde les longs
logs hors de votre conversation quand votre agent le permet. Trier d'abord pousse l'agent à raisonner sur
les résultats avant de toucher à quoi que ce soit.

#### Vous devriez maintenant voir

Les résultats lus dans la CI par un sous-agent de surveillance **(2)**, triés avec la raison de chacun : la
plupart sont de vrais problèmes à corriger dans le code **(3)** : l'injection SQL, le texte collé à un
nombre, les dépendances vulnérables, le script de déploiement...

![Claude Code obtient les résultats de la CI d'un sous-agent de surveillance, puis liste les vrais problèmes dans un tableau](../../_assets/annotated/agent/1-4-report.png)

Quelques-uns sont des faux positifs à traiter dans la configuration **(4)**, comme les `assert` dans les
tests, ou les mots du projet que cspell ne connaît pas. L'agent peut aussi signaler des problèmes qu'aucun
linter n'a remontés.

![La seconde partie de la réponse de l'agent : les faux positifs probables, chacun avec la correction la plus ciblée](../../_assets/annotated/agent/1-4-report-fp.png)

### 2. Corrigez ce qui ne peut pas attendre

Objectif : les problèmes dangereux corrigés dès aujourd'hui.

#### À faire

1. Envoyez **(1)** :

    ```text title="Demandez à votre agent"
    Corrigez maintenant les résultats dangereux, dans la même pull request : problèmes
    de sécurité et vrais bugs. Laissez le reste pour plus tard, et vérifiez vos
    corrections avec MegaLinter sur ma machine.
    ```

2. Lisez le diff que l'agent vous montre. Demandez une explication pour toute modification que vous ne
   comprenez pas.

#### Pourquoi

Certains résultats ne peuvent pas attendre : la requête de `db.py` est une injection SQL (bandit),
`scoring.py` colle un texte et un nombre (mypy : cette fonction plante quand on l'appelle, et aucun test ne l'appelle),
le script de déploiement casse sur un chemin contenant une espace (shellcheck), et
`settings.yml` définit `timeout` deux fois, donc l'une des deux valeurs est ignorée en silence (yamllint). Le reste, comme une variable inutilisée ou
une faute d'orthographe, est réel mais pas urgent. Lancer la vérification native après les corrections
vous donne une réponse en quelques secondes, avant la CI.

<details markdown="1"><summary>Sous le capot : ce que l'agent a lancé</summary>

```text title="Ce que l'agent a lancé"
npx mega-linter-runner@beta --native
```

Seuls les linters de `NATIVE_LINTERS` tournent, sur votre machine, sans Docker.

</details>

#### Vous devriez maintenant voir

Des fichiers modifiés dans `api/`, `scripts/`, `config/` et `web/` : ouvrez-en un, comme `db.py`,
dont la requête prend maintenant `repo` en paramètre **(2)**. Quand l'agent a poussé les corrections, l'onglet
**Files changed** de la pull request montre chaque diff. L'agent les a vérifiées en natif, en quelques
secondes **(3)** :

![Claude Code a poussé ses corrections dans la même pull request : les tests passent, et une exécution native de MegaLinter ne signale plus shellcheck, ty et yamllint](../../_assets/annotated/agent/1-4-fix-native.png)

Puis il résume chaque correction **(4)**. Les agents corrigent souvent au passage quelques résultats
faciles : c'est très bien.

![VS Code affiche la requête corrigée de db.py à côté de la liste des corrections de Claude Code](../../_assets/annotated/agent/1-4-fix.png)

### 3. Justifiez ce qui n'est pas réel

Objectif : les faux positifs traités dans la configuration, chacun avec une raison.

#### À faire

1. Envoyez **(1)** :

    ```text title="Demandez à votre agent"
    Traitez les faux positifs dans la configuration, chacun avec une raison.
    ```

2. Si le skill `megalinter-fix` vous demande comment en traiter un, répondez :
    - `assert` dans les tests (bandit B101) : **configurer bandit pour le dossier des tests**. C'est le
      fonctionnement normal de pytest
    - épingler la version de chaque paquet apt (hadolint DL3008) : **le justifier** (cela coûte souvent plus
      qu'il ne rapporte pour une image de démo), ou demandez à l'agent d'épingler les versions
    - désactiver tout un linter (`DISABLE_LINTERS`), par exemple `standard` contre votre style ESLint :
      **non**. L'étape 4 explique pourquoi

#### Pourquoi

Un faux positif traité dans la configuration, avec sa raison, est une configuration correcte : la personne
suivante lit pourquoi. Un `# nosec` sans explication ou un linter retiré de la liste est un trou que
personne ne trouvera. L'audit des badges vérifie que chaque désactivation a une raison.

#### Vous devriez maintenant voir

Un fichier de configuration du linter pour chaque exception, comme `.bandit.yml` **(2)**, ou
`.mega-linter.yml`, chacun avec un commentaire. L'agent liste chaque exception avec sa raison **(3)**. Les
tests contiennent toujours leurs `assert`.

![VS Code affiche .bandit.yml à côté du tableau des exceptions de Claude Code : eslint, bandit, yamllint, pyright, cspell](../../_assets/annotated/agent/1-4-justify.png)

Les clés à lire :

- **`assert_used.skips`** **(2)** dans `.bandit.yml`, comme `["*/test_*.py"]` ou `["*/tests/*.py"]` : bandit
  ne signale plus les `assert` (B101) dans les fichiers de tests. Tous les autres contrôles de bandit y
  tournent toujours, et B101 tourne toujours sur le code de l'application. MegaLinter trouve `.bandit.yml`
  par son nom à la racine du dépôt. Votre agent peut aussi terminer chaque `assert` des tests par
  `# nosec B101`, avec sa raison en commentaire sur la ligne du dessus : bandit ignore alors cette ligne
  seulement, ce qui convient aussi
- **`# yamllint disable-line rule:truthy`** **(4)** sur la ligne `on:` du workflow ou au-dessus :
  l'installeur de la beta l'écrit pour vous, sinon votre agent l'ajoute avec sa raison. yamllint lit `on`
  comme le booléen `true`, et GitHub Actions exige cette clé. Le commentaire désactive une règle, sur une
  seule ligne
- **`ignored: [DL3008]`** dans `.hadolint.yaml`, si l'agent justifie un résultat de hadolint au lieu de le
  corriger : hadolint ne demande plus de figer les versions des paquets `apt-get`, dans tous les Dockerfiles

![Le commentaire yamllint et sa raison ajoutés au-dessus de on: dans le workflow, dans la vue diff de VS Code](../../_assets/annotated/agent/1-4-justify-config.png)

### 4. Acceptez le reste comme une dette

Objectif : les résultats restants notés, et incapables de grossir.

#### À faire

1. Envoyez **(1)** :

    ```text title="Demandez à votre agent"
    Faites passer MegaLinter sans tout corriger aujourd'hui : acceptez les erreurs restantes
    comme une dette qui ne peut pas grossir.
    ```

2. L'agent vous pose ses questions avant d'écrire quoi que ce soit **(2)**, un onglet par décision :

    ![Claude Code pose deux questions : quels nombres d'erreurs utiliser, et si vous acceptez la règle de dette, qui laisse de côté tous les linters de sécurité](../../_assets/annotated/agent/1-4-debt-question.png)

    Répondez avec ces règles :
    - **Acceptez** : `<LINTER_KEY>_DISABLE_ERRORS_IF_LESS_THAN` pour chaque linter encore en erreur, réglé
      sur son nombre d'erreurs actuel plus un, avec un commentaire
    - **Acceptez, rarement** : `DISABLE_ERRORS_LINTERS` pour un linter dont le nombre d'erreurs change sans
      que votre code change, comme `SPELL_LYCHEE` (un site web peut tomber n'importe quel jour), avec un
      commentaire
    - **Refusez** : un linter de plus dans `DISABLE_LINTERS` ou `DISABLE`. Ils cachent le linter : ses
      résultats disparaissent du rapport, et personne ne rembourse cette dette
    - **Refusez** : toute dette sur un linter de sécurité (bandit, checkov, zizmor, les scanners de secrets
      et de dépendances). Un résultat de sécurité se corrige aujourd'hui, il ne s'accepte jamais : l'audit
      du badge le refuse
    - **Poussez, et utilisez les nombres de la CI** : seule la CI lance tous les linters, elle donne donc
      les nombres exacts
    - **Un résultat qui n'a pas de sens ici**, comme Trivy qui demande un `HEALTHCHECK` dans une image qui
      lance une commande et s'arrête : acceptez une exception pour cette règle seulement, avec sa raison

#### Pourquoi

`PYTHON_RUFF_DISABLE_ERRORS_IF_LESS_THAN: 3` signifie : ruff tourne toujours et signale chaque résultat,
mais moins de 3 erreurs ne font pas échouer la vérification. Avec 2 erreurs aujourd'hui, la vérification
est verte, et une troisième erreur la fait échouer : la dette est visible, et elle ne peut pas grossir.
`DISABLE_ERRORS_LINTERS` laisse un linter signaler sans jamais échouer, c'est pourquoi il est réservé au
rare linter dont vous ne maîtrisez pas le nombre d'erreurs. Le Niveau 2 abaisse ces seuils lab après lab,
puis les retire.

<details markdown="1"><summary>Sous le capot : ce que l'agent a ajouté</summary>

```yaml title="Config"
# Accepted lint debt: today's errors pass, one more fails. Lower each threshold as errors are fixed
COPYPASTE_JSCPD_DISABLE_ERRORS_IF_LESS_THAN: 2 # 1 clone today: web/src/drafts.ts copies web/src/api.ts
PYTHON_FLAKE8_DISABLE_ERRORS_IF_LESS_THAN: 3 # 2 errors today
PYTHON_RUFF_DISABLE_ERRORS_IF_LESS_THAN: 2 # 1 error today: == None in api/patchwork/app.py
SPELL_CSPELL_DISABLE_ERRORS_IF_LESS_THAN: 3 # 2 typos in README.md
TYPESCRIPT_ES_DISABLE_ERRORS_IF_LESS_THAN: 2 # 1 error today: unused refreshSeconds
# lychee checks external websites: its count changes without any code change
DISABLE_ERRORS_LINTERS:
  - SPELL_LYCHEE
```

Les linters et les nombres dépendent de ce qui reste dans votre dépôt.

</details>

#### Vous devriez maintenant voir

`.mega-linter.yml` avec un seuil par linter encore en erreur, chacun avec un commentaire, et aucun
nouveau linter dans `DISABLE_LINTERS`. L'agent commite, pousse (il peut vous le demander avant :
répondez oui), et résume la dette acceptée **(9)** : aucun seuil sur un linter de sécurité.

![VS Code affiche les seuils dans .mega-linter.yml à côté du résumé de la dette acceptée par Claude Code](../../_assets/annotated/agent/1-4-debt.png)

Les clés à lire :

- **`TYPESCRIPT_ES_DISABLE_ERRORS_IF_LESS_THAN: 2`** **(3)** : l'erreur actuelle d'eslint ne fait pas
  échouer l'exécution, une 2e oui. Chaque seuil a cette forme, `<LINTER_KEY>_DISABLE_ERRORS_IF_LESS_THAN`,
  réglé sur le nombre actuel plus un
- **`PYTHON_FLAKE8_...: 3`** **(4)**, **`PYTHON_RUFF_...: 2`** **(5)** et **`SPELL_CSPELL_...: 3`** **(6)** :
  la même chose, pour flake8, ruff et cspell, avec leurs propres nombres
- **jscpd** **(7)** : son nombre est son nombre de clones, il reçoit donc le même seuil,
  `COPYPASTE_JSCPD_DISABLE_ERRORS_IF_LESS_THAN: 2` pour 1 clone. Si votre agent a plutôt relevé le
  pourcentage `threshold` de `.jscpd.json`, demandez-lui de le remettre à 0 et d'utiliser le
  seuil de MegaLinter : un pourcentage relevé laisse la duplication grandir sans que personne ne le voie
- **`DISABLE_ERRORS_LINTERS: [SPELL_LYCHEE]`** **(8)** : lychee tourne et signale ses liens cassés, mais ne
  fait jamais échouer l'exécution, quel que soit leur nombre

Les linters et les nombres dépendent de ce qui reste dans votre dépôt.

### 5. Mergez une pull request au vert

Objectif : MegaLinter au vert en CI, et la configuration sur `main`.

#### À faire

1. Envoyez **(1)** :

    ```text title="Demandez à votre agent"
    Commitez tout, y compris les fichiers corrigés par MegaLinter, poussez, et dites-moi
    quand la vérification MegaLinter de ma pull request est au vert.
    ```

    L'agent pousse ce qui reste et surveille la CI **(2)**, corrige ce qui est encore rouge, et vous dit
    quand c'est au vert **(3)** :

    ![Claude Code surveille l'exécution de son push, corrige les dernières erreurs de cspell, puis annonce MegaLinter au vert avec les erreurs encore acceptées](../../_assets/annotated/agent/1-4-green.png)

    Si MegaLinter a corrigé des fichiers pendant une exécution en CI, il les pousse dans un commit
    « [MegaLinter] Apply linters fixes ». Sur un commit poussé par un workflow, GitHub ne lance
    aucune vérification, ou les met en attente d'une approbation que vous n'avez pas besoin de donner :
    l'agent pousse alors un commit vide, et les vérifications tournent à nouveau sur le code corrigé.

2. Quand la vérification est verte **(4)**, ouvrez la pull request sur GitHub et cliquez sur
   **Merge pull request** **(5)**.

    ![Le bloc de merge d'une pull request : All checks have passed, et le bouton vert Merge pull request](../../_assets/annotated/web/pr-mergebox-green.png)

3. Votre agent ne voit pas ce que vous faites sur GitHub. Dites-le-lui :

    ```text title="Demandez à votre agent"
    J'ai mergé la pull request : revenez sur un main à jour.
    ```

#### Pourquoi

La CI lance tous les linters, pas seulement ceux en natif : la vérification orthographique, la
vérification des liens et les scanners ne tournent que là. Une exécution native au vert n'est pas une CI
au vert, c'est pourquoi l'agent surveille la pull request. Un linter qui échoue seulement en CI se traite
de la même façon : corrigez-le s'il est dangereux, sinon acceptez ses erreurs avec un seuil.

#### Vous devriez maintenant voir

La pull request mergée **(6)**, avec une vérification **MegaLinter** verte, et le commentaire de MegaLinter
qui indique **Success with warnings** **(7)**. Un linter avec une dette acceptée affiche toujours ses
erreurs, avec son seuil dans **Max errors** et un ☑️ au lieu d'un ❌ **(8)**. Un linter ⚠️ signale sans
bloquer : lychee via `DISABLE_ERRORS_LINTERS`, et les formateurs comme markdownlint, dont MegaLinter ne
bloque pas les erreurs par défaut (`FORMATTERS_DISABLE_ERRORS`). Le Niveau 2 rembourse tout cela.

![La pull request d'installation, marquée Merged](../../_assets/annotated/web/pr-setup-merged.png)

![Le commentaire de MegaLinter sur la pull request : Success with warnings, et jscpd avec 1 erreur pour un maximum de 2](../../_assets/annotated/web/pr-setup-success.png)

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
- **zizmor signale `unpinned-uses` dans le workflow MegaLinter** : seulement avec un workflow écrit par un
  installeur plus ancien. Demandez à votre agent d'épingler chaque action sur un SHA de commit, avec la version en commentaire. `oxsecurity/megalinter` épinglé sur
  le commit de son tag `beta` lance toujours l'image `megalinter:beta` : le cours continue de suivre la beta
- **Un linter échoue sur un téléchargement, comme une erreur `503`** : un site web n'a pas répondu. Ce
  n'est pas un résultat : demandez à votre agent de relancer le job en échec
- **La pull request n'a aucune vérification après un commit « [MegaLinter] Apply linters fixes »** : GitHub
  ne lance pas les workflows sur un commit poussé par un workflow. Demandez à votre agent de pousser un
  commit vide, ou relancez le workflow depuis l'onglet Actions
- **La CI est de nouveau rouge après les seuils** : c'est normal, il faut parfois deux ou trois pushs. La
  CI compte des erreurs que votre machine ne compte pas, et l'agent ajuste les derniers linters d'après son
  rapport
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
