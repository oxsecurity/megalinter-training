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
  linters: [PYTHON_BANDIT, TERRAFORM_TFLINT, REPOSITORY_CHECKOV, KUBERNETES_KUBECONFORM, ACTION_ACTIONLINT, ACTION_ZIZMOR, SPELL_CSPELL, MARKDOWN_MARKDOWNLINT]
  reporters: []
  ci: [gitHubActions]
  docs: [config-linters, config-activation]
  hooks: []
source_rev: 5af259a1eda1
---

# Lab 2.4 - Configurez les linters au lieu de les désactiver

Le code des coéquipiers a de vrais problèmes en Python, Terraform, Kubernetes et dans un workflow, et
quelques résultats qui sont faux pour ce projet. Ce lab traite chacun de la bonne façon, et donne une
raison à chaque exception.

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
    Utilisez le skill megalinter-fix sur cette branche pour corriger les vrais problèmes :
    la requête sans timeout, md5 et yaml.load dans le cache, la variable Terraform
    inutilisée, le bucket S3 public, le conteneur privilégié et le type de replicas dans
    Kubernetes, la variable sans guillemets et l'injection de template dans le workflow
    de notes de version, et la liste Markdown. Expliquez chaque correction en une ligne.
    Lancez le check natif, puis commitez.
    ```

#### Pourquoi

Chacun de ces problèmes est un vrai risque ou un vrai bug : un appel HTTP qui peut rester bloqué pour
toujours, un chargeur YAML qui exécute du code, un bucket que n'importe qui peut lire, un conteneur
avec les droits root sur le nœud, une entrée de workflow collée dans un shell. Le guide de correction de
chaque linter, chargé par le skill, explique comment corriger plutôt que faire taire.

#### Vous devriez maintenant voir

Un commit qui touche `api/patchwork/`, `infra/`, `kubernetes/`, `.github/workflows/release-notes.yml` et `docs/`.

### 2. Configurez ce qui ne convient pas

Objectif : les faux positifs traités par la configuration, avec une raison.

#### À faire

1. Envoyez :

    ```text title="Demandez à votre agent"
    Deux résultats sont des faux positifs pour ce projet. Les noms de l'équipe dans
    config/team.yml ne sont pas des fautes d'orthographe : ajoutez-les au dictionnaire
    cspell du projet. random.choice dans github_client.py choisit un relecteur de
    secours, il ne sert pas à la sécurité : justifiez-le là où bandit le signale. Chaque
    suppression ou réglage doit dire pourquoi, dans un commentaire. Commitez.
    ```

#### Pourquoi

Une entrée de dictionnaire est une configuration : elle apprend à cspell votre vocabulaire pour chaque
fichier. Une suppression en ligne justifiée est locale et visible pour qui lit cette ligne. Les deux
sont correctes ; un `DISABLE_LINTERS: [SPELL_CSPELL]` serait une erreur, car cspell a trouvé de vraies
fautes au Niveau 1.

#### Vous devriez maintenant voir

`.cspell.json` liste les noms, et la ligne de `random.choice` porte un `# nosec B311` suivi d'une
raison.

### 3. Revoyez chaque exception

Objectif : aucune désactivation sans raison, nulle part.

#### À faire

1. Envoyez :

    ```text title="Demandez à votre agent"
    Listez chaque exception de ce dépôt : les entrées DISABLE, DISABLE_LINTERS et
    DISABLE_ERRORS_LINTERS de .mega-linter.yml, et chaque suppression en ligne dans le
    code (noqa, nosec, eslint-disable, shellcheck disable, checkov skip...). Pour
    chacune, montrez la raison. Ajoutez une raison là où elle manque, ou supprimez
    l'exception si le problème peut être corrigé.
    ```

#### Pourquoi

Les exceptions s'accumulent sans bruit. Une revue où chacune doit dire pourquoi est le moyen le moins
coûteux de garder une configuration honnête, et c'est ce que vérifie l'audit du badge.

#### Vous devriez maintenant voir

Une courte liste où chaque exception a une raison.

## En cas de problème

- **kubeconform et checkov signalent toujours le déploiement** : demandez à l'agent de les relancer tous les
  deux sur le fichier ; une correction Kubernetes demande souvent le `securityContext` et les limites
  de ressources ensemble
- **zizmor signale toujours le workflow** : l'entrée doit passer par une variable d'environnement, et
  non être collée avec `${{ }}` dans `run:`
- **tflint échoue avec `Failed to install a plugin` et `401 Bad credentials`** : MegaLinter cache
  `GITHUB_TOKEN` aux linters, donc `tflint --init` envoie un texte de remplacement au lieu du jeton.
  Demandez à votre agent d'ajouter `TERRAFORM_TFLINT_UNSECURED_ENV_VARIABLES: [GITHUB_TOKEN]` dans
  `.mega-linter.yml`

## Vérifiez votre travail

```text title="Demandez à votre agent"
Vérifiez mon travail sur le Lab 2.4 avec la CLI du cours :
npx -y github:oxsecurity/megalinter-training check --lab 2.4
```

## Pour aller plus loin

- [Configurer les linters](https://megalinter.io/latest/config-linters/)
- [Activation et désactivation](https://megalinter.io/latest/config-activation/)
