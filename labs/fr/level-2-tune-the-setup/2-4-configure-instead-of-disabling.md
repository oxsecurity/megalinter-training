---
id: lab-2-4
title: "Lab 2.4 - Configurez les linters au lieu de les désactiver"
description: "Corrigez les vrais problèmes, configurez les règles qui ne conviennent pas, et donnez une raison à chaque désactivation restante."
level: 2
lab: 4
lang: fr
depends_on:
  variables: [PYTHON_PYLINT_PRE_COMMANDS, PYTHON_TY_PRE_COMMANDS, DISABLE_LINTERS, DISABLE_ERRORS_LINTERS, LINTER_RULES_PATH]
  runner_options: [--native]
  skills: [megalinter-fix, megalinter-check]
  linters: [PYTHON_BANDIT, PYTHON_PYLINT, PYTHON_RUFF, PYTHON_FLAKE8, TYPESCRIPT_ES, REPOSITORY_CHECKOV, ACTION_ACTIONLINT, ACTION_ZIZMOR, SPELL_CSPELL, MARKDOWN_MARKDOWNLINT, REPOSITORY_TRIVY]
  reporters: []
  ci: [gitHubActions]
  docs: [config-linters, config-activation]
  hooks: []
screenshots:
  - annotated/agent/2-4-fixes
  - annotated/agent/2-4-question
  - annotated/agent/2-4-config
  - annotated/agent/2-4-exceptions
  - annotated/agent/2-4-trivy
  - annotated/web/pr-teammate-fixed
source_rev: "4e59fafccede"
---

# Lab 2.4 - Configurez les linters au lieu de les désactiver

Le code des coéquipiers a de vrais problèmes en Python, Terraform, Kubernetes et dans un workflow, et
quelques résultats qui sont faux pour ce projet. Ce lab traite chacun de la bonne façon, donne une raison
à chaque exception, et rembourse l'essentiel de la dette acceptée au Lab 1.4.

## La situation

Sous pression, la correction la plus rapide est `DISABLE_LINTERS`. Maya a déjà vu ça : six mois plus
tard, plus personne ne savait pourquoi bandit était désactivé, et une vraie injection est partie en
production. Sa règle du Niveau 1 tient toujours.

## Avant de commencer

- Le Lab 2.3 est terminé, et votre clone est sur la branche des coéquipiers

## Étapes

### 1. Corrigez les vrais problèmes

Objectif : les problèmes du code corrigés, dans tous les langages.

#### À faire

1. Envoyez **(1)** :

    ```text title="Demandez à votre agent"
    Corrigez les erreurs MegaLinter de cette branche. Laissez les secrets et les dépendances
    vulnérables pour plus tard.
    ```

2. Le skill `megalinter-fix` corrige ce qui est clairement réel, puis vous interroge sur le reste : passez
   à l'étape 2 avant de répondre.

#### Pourquoi

Chacun de ces problèmes est un vrai risque ou un vrai bug : un appel HTTP sans timeout qui peut rester
bloqué pour toujours, une clé de cache MD5 et un chargeur YAML qui exécute du code (bandit), un bucket que
n'importe qui peut lire et un conteneur avec les droits root sur le nœud (checkov), une entrée de workflow
collée dans un shell (actionlint, zizmor). Le guide de correction de chaque linter, chargé par le skill,
explique comment corriger plutôt que faire taire. Les secrets et les dépendances attendent le Lab 2.5 :
ils demandent des décisions qui dépassent le code.

Un résultat n'atteint jamais la liste des erreurs : la liste Markdown de `docs/hackathon.md`.
`APPLY_FIXES` l'a corrigée pendant le run, donc le rapport la compte dans la colonne **Fixed**, et votre
run natif la corrige dans votre clone.

#### Vous devriez maintenant voir

Le rapport de l'agent, et les modifications pas encore commitées : le workflow **(2)**, le déploiement
Kubernetes **(3)**, le bucket Terraform **(4)** et le code Python **(5)**, ici le timeout de la requête
GitHub **(6)** :

![VS Code montre le diff de github_client.py avec le nouveau timeout, à côté du rapport de l'agent qui liste les corrections par langage](../../_assets/annotated/agent/2-4-fixes.png)

Ici, l'agent a aussi remplacé `random.choice` par `secrets.choice` : cela ne fait que faire taire bandit.
L'étape 2 le remet en place, avec sa raison.

### 2. Répondez à ce qui n'est pas une simple correction

Objectif : les faux positifs traités par la configuration, chacun avec une raison.

#### À faire

1. Le skill vous demande votre avis avant de désactiver ou d'ignorer quoi que ce soit, ou liste ce qui attend votre décision **(7)**. Pour
   l'infrastructure de démo, répondez :
    - le bucket public de `infra/terraform/main.tf` : **le rendre privé et le durcir** **(8)**, et ignorer
      les contrôles qui demandent une deuxième région, avec une raison
    - le tag et le digest d'image de `kubernetes/deployment.yaml` : **les ignorer avec une raison**, le
      cluster de démo exécute volontairement le dernier build du hackathon, tant que Patchwork n'a pas de
      pipeline de release
    - les probes du déploiement : **les ignorer avec une raison**, l'API lance une commande ponctuelle,
      sans serveur à sonder

    Pour répondre à tout en une fois :

    ```text title="Demandez à votre agent"
    Rendez le bucket privé et durcissez-le. Ignorez avec une raison : les contrôles qui
    demandent une deuxième région, le tag et le digest de l'image (la démo exécute
    volontairement le dernier build), et les probes (l'API est une commande ponctuelle, il
    n'y a pas de serveur).
    ```

    ![Claude Code liste ce qui attend votre décision : les imports de pylint, les constats checkov restants sur le bucket, les valeurs qu'il a devinées pour le déploiement](../../_assets/annotated/agent/2-4-question.png)

2. Le skill règle les autres cas tout seul, ou vous interroge à leur sujet. Les bonnes réponses :
    - les noms de l'équipe dans `config/team.yml` (cspell) : **les ajouter au dictionnaire du projet**
    - `random.choice` dans `github_client.py` (bandit B311) : **le justifier en ligne**. Il choisit un
      relecteur de secours, ce n'est pas de la sécurité
    - `import-error` sur `yaml` et `requests` (pylint, ty) : **les installer avec
      `PYTHON_PYLINT_PRE_COMMANDS` et `PYTHON_TY_PRE_COMMANDS`**, avec un commentaire : MegaLinter n'installe pas les dépendances de l'API. Refusez un `PRE_COMMANDS` seul : il
      tourne avant chaque exécution, quels que soient les linters. Si votre agent en a écrit un :

    ```text title="Demandez à votre agent"
    Utilisez PYTHON_PYLINT_PRE_COMMANDS et PYTHON_TY_PRE_COMMANDS au lieu de PRE_COMMANDS.
    ```

#### Pourquoi

Une entrée de dictionnaire est une configuration : elle apprend à cspell votre vocabulaire pour chaque
fichier. Une suppression en ligne justifiée est locale et visible pour qui lit cette ligne. Les deux
sont correctes ; un `DISABLE_LINTERS: [SPELL_CSPELL]` serait une erreur, car cspell a trouvé de vraies
fautes au Niveau 1.

#### Vous devriez maintenant voir

`.mega-linter.yml` retire les seuils du Lab 1.4 **(9)** (étape 3) et installe les bibliothèques de l'API
pour pylint, avec un commentaire qui dit pourquoi **(10)** et la commande **(11)**. L'agent l'explique **(12)** :

![VS Code montre le diff de .mega-linter.yml : les seuils supprimés et la pré-commande de pylint ajoutée, à côté du rapport de l'agent](../../_assets/annotated/agent/2-4-config.png)

`.cspell.json` liste les noms, la ligne de `random.choice` porte un `# nosec B311` suivi d'une raison, et
chaque skip de checkov dit pourquoi.

Les clés à lire :

- **`"words": [...]`** dans `.cspell.json` : cspell accepte ces mots dans tous les fichiers du dépôt
- **`# nosec B311`** en fin de ligne, suivi de sa raison : bandit ignore le contrôle B311 sur cette ligne
  seulement
- **`PYTHON_PYLINT_PRE_COMMANDS`** : une commande que MegaLinter lance avant pylint. Dans l'image
  MegaLinter, pylint a son propre environnement virtuel : la commande y installe `requests` et `PyYAML`,
  avec le `pip` de cet environnement (`/venvs/pylint/bin/pip`) ou avec `venv: pylint`, pour que pylint
  puisse lire les modules que l'API importe. Elle ne tourne qu'avec pylint, donc en CI : pylint n'est pas
  dans `NATIVE_LINTERS`
- **`# checkov:skip=<ID>:<reason>`** dans la ressource : checkov ignore ce contrôle sur cette ressource
  seulement, et affiche la raison dans son rapport. Dans un manifeste Kubernetes, c'est une annotation :
  `checkov.io/skip1: <ID>=<reason>`

### 3. Remboursez la dette du Niveau 1

Objectif : les seuils du Lab 1.4 supprimés.

#### À faire

1. Regardez `.mega-linter.yml` : l'étape 1 a aussi corrigé les erreurs que les seuils acceptaient, donc
   l'agent a supprimé les lignes `_DISABLE_ERRORS_IF_LESS_THAN`. Regardez aussi le README :
   markdownlint est un formateur, donc un titre qu'il ne sait pas corriger n'est qu'un avertissement, et
   l'exécution reste verte. S'il reste un seuil ou le titre `### What is inside`, envoyez :

    ```text title="Demandez à votre agent"
    Sur cette branche aussi, remboursez la dette MegaLinter acceptée au Niveau 1 :
    corrigez ces erreurs, puis supprimez les seuils. Corrigez aussi les avertissements
    markdownlint de README.md.
    ```

#### Pourquoi

Le même skill, les mêmes règles : l'import inutilisé et le `== None` de `app.py` (ruff, flake8), le `any`
et la variable inutilisée de `main.ts` (eslint), le titre du README (markdownlint), les fautes
d'orthographe (cspell). Chaque seuil supprimé est un linter qui bloque de nouveau dès sa première erreur.
Un seuil que vous ne pouvez pas encore supprimer descend au nouveau nombre d'erreurs plus un.

Ne relevez jamais un seuil pour du nouveau code : les résultats de Tomás sont corrigés ou justifiés,
jamais ajoutés à la dette.

#### Vous devriez maintenant voir

Plus aucune ligne `_DISABLE_ERRORS_IF_LESS_THAN` dans `.mega-linter.yml`. Seul `DISABLE_ERRORS_LINTERS:
[SPELL_LYCHEE]` reste, avec sa raison : lychee vérifie des sites web, dont l'état change sans aucun
changement de votre code.

Les clés à lire :

- **`PYTHON_RUFF_DISABLE_ERRORS_IF_LESS_THAN`** supprimée : une seule erreur de ruff fait de nouveau
  échouer l'exécution. Chaque ligne supprimée est une dette remboursée
- **`TYPESCRIPT_ES_DISABLE_ERRORS_IF_LESS_THAN: 2`**, par exemple, s'il en reste un : la dernière erreur
  d'eslint ne fait pas échouer l'exécution, une deuxième oui. Un seuil ne fait que descendre

### 4. Revoyez chaque exception

Objectif : aucune désactivation sans raison, nulle part.

#### À faire

1. Envoyez **(13)** :

    ```text title="Demandez à votre agent"
    Listez chaque exception de cette branche avec sa raison : linters et règles
    désactivés, seuils, et suppressions en ligne. Corrigez ici aussi celles qui n'ont
    pas de raison.
    ```

#### Pourquoi

Les exceptions s'accumulent sans bruit. Une revue où chacune doit dire pourquoi est le moyen le moins
coûteux de garder une configuration honnête, et c'est ce que vérifie l'audit du badge.

#### Vous devriez maintenant voir

Une courte liste où chaque exception a une raison **(14)** : `DISABLE`, `DISABLE_LINTERS`,
`DISABLE_ERRORS_LINTERS`, les seuils, et les suppressions en ligne (`noqa`, `nosec`, `eslint-disable`,
`checkov:skip`...). Celles qui n'en ont pas en reçoivent une **(15)** :

![Claude Code liste les exceptions du dépôt dans un tableau, chacune avec sa raison, et note la raison manquante d'un chemin ignoré](../../_assets/annotated/agent/2-4-exceptions.png)

### 5. Commitez et suivez la pull request

Objectif : les corrections sur la pull request de Tomás, et le run de CI qui les confirme.

#### À faire

1. Envoyez :

    ```text title="Demandez à votre agent"
    Commitez et poussez.
    ```

2. L'agent suit le job MegaLinter de la pull request. La CI lance tous les linters, y compris ceux que
   votre machine ne lance pas : quand l'un d'eux signale quelque chose de nouveau, l'agent le corrige ou
   vous interroge **(16)**. Checkov, par exemple, trouve plus à durcir sur le bucket une fois
   qu'il est privé : répondez comme à l'étape 2, avec une raison pour chaque exception **(17)**. Trivy peut
   aussi vous interroger sur ses propres contrôles : répondez de la même façon

    ![Claude Code rapporte ce que le run de CI a trouvé au-delà du run natif, pylint, cspell et devskim, puis demande comment traiter cinq autres constats checkov](../../_assets/annotated/agent/2-4-trivy.png)

#### Pourquoi

Votre run natif ne couvre que les linters de `NATIVE_LINTERS`. La CI est la vérification complète : une
correction permet souvent à un linter de voir plus loin (checkov trouve plus à durcir une fois le bucket
privé), et un deuxième scanner peut signaler ce que le premier a déjà signalé.

#### Vous devriez maintenant voir

Un commentaire MegaLinter où les linters du workflow **(18)** et de l'infrastructure **(19)** passent. Seuls
les secrets **(21)** et les dépendances vulnérables **(20)** échouent encore : c'est le Lab 2.5. DevSkim
échoue aussi, sur le commentaire `TODO` à côté de la clé écrite en dur, qui part avec la clé. Il peut rester
quelques résultats des linters qui ne tournent qu'en CI, comme pylint ou checkov : l'agent les corrige au
Lab 2.5, avant le merge.

![Le commentaire MegaLinter après les corrections : actionlint et checkov passent, les scanners de secrets et de dépendances échouent encore](../../_assets/annotated/web/pr-teammate-fixed.png)

## En cas de problème

- **La vérification dit que `docs/hackathon.md` contient encore le problème MD030** : l'agent a jeté la
  correction de votre run natif avec les changements de fins de ligne d'autres fichiers. Demandez-lui de
  garder les corrections faites par MegaLinter
- **L'agent travaille sur une nouvelle branche, ou ouvre une autre pull request** : demandez-lui de ramener ses
  commits sur la branche des coéquipiers, et de fermer l'autre pull request. Les Labs 2.2 à 2.5 se passent
  tous sur cette branche
- **`ty` signale toujours `yaml` et `requests` sur votre machine** : un run natif ignore les
  `PRE_COMMANDS` tant que vous n'avez pas approuvé le dépôt, au Lab 2.8. La CI les lance
- **L'agent remplace `random.choice` par `secrets.choice`** : cela ne fait que faire taire le linter, et la
  vérification de ce lab le signale. Demandez `# nosec B311` avec sa raison
- **cspell signale des dizaines de mots dans un fichier de configuration copié par l'agent**, comme un
  `.pylintrc` complet : demandez un fichier court avec seulement les réglages dont vous avez besoin
- **checkov signale toujours le déploiement** : demandez à l'agent de le relancer sur le fichier ; une
  correction Kubernetes demande souvent le `securityContext` et les limites de ressources ensemble
- **zizmor signale toujours le workflow** : l'entrée doit passer par une variable d'environnement, et
  non être collée avec `${{ }}` dans `run:`
- **L'agent relève un seuil pour faire passer la branche au vert** : refusez. Les nouveaux résultats sont
  corrigés ou justifiés, les seuils ne font que descendre

## Vérifiez votre travail

```text title="Demandez à votre agent"
Vérifiez mon travail sur le Lab 2.4 :
npx -y github:oxsecurity/megalinter-training check --lab 2.4
```

## Pour aller plus loin

- [Configurer les linters](https://megalinter.io/latest/config-linters/)
- [Activation et désactivation](https://megalinter.io/latest/config-activation/)
