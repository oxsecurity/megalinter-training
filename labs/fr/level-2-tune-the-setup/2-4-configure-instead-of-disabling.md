---
id: lab-2-4
title: "Lab 2.4 - Configurez les linters au lieu de les désactiver"
description: "Corrigez les vrais problèmes, configurez les règles qui ne conviennent pas, et donnez une raison à chaque désactivation restante."
level: 2
lab: 4
lang: fr
depends_on:
  variables: [TERRAFORM_TFLINT_UNSECURED_ENV_VARIABLES, DISABLE_LINTERS, DISABLE_ERRORS_LINTERS, LINTER_RULES_PATH]
  runner_options: [--native]
  skills: [megalinter-fix, megalinter-check]
  linters: [PYTHON_BANDIT, PYTHON_PYLINT, PYTHON_RUFF, PYTHON_FLAKE8, TYPESCRIPT_ES, TERRAFORM_TFLINT, REPOSITORY_CHECKOV, KUBERNETES_KUBECONFORM, ACTION_ACTIONLINT, ACTION_ZIZMOR, SPELL_CSPELL, MARKDOWN_MARKDOWNLINT]
  reporters: []
  ci: [gitHubActions]
  docs: [config-linters, config-activation]
  hooks: []
source_rev: 0f5041576d68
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

1. Envoyez :

    ```text title="Demandez à votre agent"
    Corrigez les erreurs MegaLinter de cette branche. Laissez les secrets et les dépendances
    vulnérables pour plus tard.
    ```

2. Le skill `megalinter-fix` corrige ce qui est clairement réel, puis vous interroge sur le reste : passez
   à l'étape 2 avant de répondre.

#### Pourquoi

Chacun de ces problèmes est un vrai risque ou un vrai bug : un appel HTTP sans timeout qui peut rester
bloqué pour toujours, une clé de cache MD5 et un chargeur YAML qui exécute du code (bandit), une variable
Terraform inutilisée (tflint), un bucket que n'importe qui peut lire et un conteneur avec les droits root
sur le nœud (checkov), un nombre de replicas écrit comme une chaîne (kubeconform), une entrée de workflow
collée dans un shell (actionlint, zizmor). Le guide de correction de chaque linter, chargé par le skill,
explique comment corriger plutôt que faire taire. Les secrets et les dépendances attendent le Lab 2.5 :
ils demandent des décisions qui dépassent le code.

Un résultat n'atteint jamais la liste des erreurs : la liste Markdown de `docs/hackathon.md`.
`APPLY_FIXES` l'a corrigée pendant le run, donc le rapport la compte dans la colonne **Fixed**, et votre
run natif la corrige dans votre clone.

#### Vous devriez maintenant voir

Un commit qui touche `api/patchwork/`, `infra/`, `kubernetes/` et `.github/workflows/release-notes.yml`.

### 2. Répondez à ce qui n'est pas une simple correction

Objectif : les faux positifs traités par la configuration, chacun avec une raison.

#### À faire

1. Le skill vous demande votre avis avant de désactiver ou d'ignorer quoi que ce soit. Répondez :
    - les noms de l'équipe dans `config/team.yml` (cspell) : **les ajouter au dictionnaire du projet**
    - `random.choice` dans `github_client.py` (bandit B311) : **le justifier en ligne**. Il choisit un
      relecteur de secours, ce n'est pas de la sécurité
    - `import-error` sur `yaml` et `requests` (pylint) : **donner à pylint son propre fichier de
      configuration**, avec un commentaire : MegaLinter n'installe pas les dépendances de l'API. Votre
      propre fichier fait aussi disparaître l'erreur `E0015 suggestion-mode` de la configuration pylint par
      défaut de MegaLinter
    - les vérifications de durcissement de checkov sur l'infrastructure de démo (probes, limites de
      ressources, digest d'image...) : **corriger** celles qui coûtent peu, **ignorer** les autres avec une
      raison (`checkov:skip=<ID>:<reason>`)
    - tflint `Failed to install a plugin` avec `401 Bad credentials` : **laisser tflint lire le jeton**.
      MegaLinter cache `GITHUB_TOKEN` aux linters, donc `tflint --init` ne peut pas télécharger ses plugins :
      `TERRAFORM_TFLINT_UNSECURED_ENV_VARIABLES: [GITHUB_TOKEN]`, avec un commentaire

#### Pourquoi

Une entrée de dictionnaire est une configuration : elle apprend à cspell votre vocabulaire pour chaque
fichier. Une suppression en ligne justifiée est locale et visible pour qui lit cette ligne. Les deux
sont correctes ; un `DISABLE_LINTERS: [SPELL_CSPELL]` serait une erreur, car cspell a trouvé de vraies
fautes au Niveau 1.

#### Vous devriez maintenant voir

`.cspell.json` liste les noms, la ligne de `random.choice` porte un `# nosec B311` suivi d'une raison, et
chaque skip de checkov dit pourquoi.

Les clés à lire :

- **`"words": [...]`** dans `.cspell.json` : cspell accepte ces mots dans tous les fichiers du dépôt
- **`# nosec B311`** en fin de ligne, suivi de sa raison : bandit ignore le contrôle B311 sur cette ligne
  seulement
- **`disable = import-error`** dans `.pylintrc` : pylint ne signale plus les modules qu'il ne peut pas
  importer. MegaLinter utilise votre `.pylintrc` à la place du sien par défaut dès que le fichier existe à
  la racine
- **`# checkov:skip=<ID>:<reason>`** dans la ressource : checkov ignore ce contrôle sur cette ressource
  seulement, et affiche la raison dans son rapport
- **`TERRAFORM_TFLINT_UNSECURED_ENV_VARIABLES: [GITHUB_TOKEN]`** : MegaLinter cache les secrets de
  l'environnement à tous les linters ; cette clé confie `GITHUB_TOKEN` à tflint seul, pour que
  `tflint --init` puisse télécharger ses plugins. `<LINTER_KEY>_UNSECURED_ENV_VARIABLES` fonctionne de la
  même façon pour n'importe quel linter

### 3. Remboursez la dette du Niveau 1

Objectif : les seuils du Lab 1.4 abaissés, ou supprimés.

#### À faire

1. Envoyez :

    ```text title="Demandez à votre agent"
    Remboursez la dette MegaLinter acceptée au Niveau 1 : corrigez ces erreurs, puis supprimez
    les seuils.
    ```

#### Pourquoi

Le même skill, les mêmes règles : l'import inutilisé et le `== None` de `app.py` (ruff, flake8), le `any`
et la variable inutilisée de `main.ts` (eslint), le titre du README (markdownlint), les fautes
d'orthographe (cspell). Chaque seuil supprimé est un linter qui bloque de nouveau dès sa première erreur.
Un seuil que vous ne pouvez pas encore supprimer descend au nouveau nombre d'erreurs plus un.

Ne relevez jamais un seuil pour du nouveau code : les résultats de Tomás sont corrigés ou justifiés,
jamais ajoutés à la dette.

#### Vous devriez maintenant voir

Moins de lignes `_DISABLE_ERRORS_IF_LESS_THAN` dans `.mega-linter.yml`, et des nombres plus bas sur celles
qui restent. Le Lab 2.6 et le capstone suppriment les dernières.

Les clés à lire :

- **`PYTHON_RUFF_DISABLE_ERRORS_IF_LESS_THAN`** supprimée : une seule erreur de ruff fait de nouveau
  échouer l'exécution. Chaque ligne supprimée est une dette remboursée
- **`TYPESCRIPT_ES_DISABLE_ERRORS_IF_LESS_THAN: 2`**, par exemple, abaissée depuis un nombre plus élevé :
  la dernière erreur d'eslint ne fait pas échouer l'exécution, une deuxième oui. Un seuil ne fait que
  descendre

### 4. Revoyez chaque exception

Objectif : aucune désactivation sans raison, nulle part.

#### À faire

1. Envoyez :

    ```text title="Demandez à votre agent"
    Listez chaque exception de ce dépôt avec sa raison : linters et règles désactivés,
    seuils, et suppressions en ligne. Corrigez celles qui n'ont pas de raison.
    ```

#### Pourquoi

Les exceptions s'accumulent sans bruit. Une revue où chacune doit dire pourquoi est le moyen le moins
coûteux de garder une configuration honnête, et c'est ce que vérifie l'audit du badge.

#### Vous devriez maintenant voir

Une courte liste où chaque exception a une raison : `DISABLE`, `DISABLE_LINTERS`, `DISABLE_ERRORS_LINTERS`,
les seuils, et les suppressions en ligne (`noqa`, `nosec`, `eslint-disable`, `checkov:skip`...).

## En cas de problème

- **kubeconform et checkov signalent toujours le déploiement** : demandez à l'agent de les relancer tous les
  deux sur le fichier ; une correction Kubernetes demande souvent le `securityContext` et les limites
  de ressources ensemble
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
