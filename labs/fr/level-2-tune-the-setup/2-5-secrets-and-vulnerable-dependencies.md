---
id: lab-2-5
title: "Lab 2.5 - Secrets et dépendances vulnérables"
description: "Retirez le secret du hackathon, montez les versions vulnérables et justifiez les exclusions restantes, avec votre agent."
level: 2
lab: 5
lang: fr
depends_on:
  variables: [REPOSITORY_TRIVY_ARGUMENTS]
  runner_options: []
  skills: [megalinter-fix, megalinter-check]
  linters: [REPOSITORY_BETTERLEAKS, REPOSITORY_SECRETLINT, REPOSITORY_TRIVY, REPOSITORY_OSV_SCANNER]
  reporters: []
  ci: [gitHubActions]
  docs: [config-variables-security]
  hooks: []
screenshots:
  - annotated/agent/2-5-secrets
  - annotated/agent/2-5-deps
  - annotated/web/pr-teammate-green
  - annotated/web/pr-teammate-mergebox
source_rev: "4b75d1843102"
---

# Lab 2.5 - Secrets et dépendances vulnérables

La pull request des coéquipiers contient une clé d'API dans le code, un mot de passe dans une URL de
webhook, et des paquets avec des vulnérabilités connues. Ce lab retire les secrets, met à jour les
paquets, et merge la pull request au vert.

## La situation

Aiko a collé la clé de l'hébergeur de code dans `github_client.py` « juste pour la démo ». Tomás a mis
le mot de passe du webhook dans son URL. Et `PyYAML 5.3`, `Jinja2 2.10`, `lodash 4.17.15` et
`axios 0.21.1` étaient les versions d'un vieux tutoriel. Quatre scanners ont trouvé tout cela :
betterleaks, secretlint, trivy et osv-scanner.

## Avant de commencer

- Le Lab 2.4 est terminé, et votre clone est sur la branche des coéquipiers

## Étapes

### 1. Retirez les secrets

Objectif : plus aucun secret dans le code.

#### À faire

1. Envoyez **(1)** :

    ```text title="Demandez à votre agent"
    Retirez les secrets que MegaLinter a trouvés sur cette branche : lisez-les depuis des
    variables d'environnement, documentées dans le README.
    ```

#### Pourquoi

Un secret dans un dépôt a fuité dès qu'il est poussé : le retirer du code arrête la fuite, il ne
l'annule pas. Dans la vraie vie, vous **révoqueriez aussi la clé** et en créeriez une nouvelle, car les
anciens commits la contiennent toujours. Celle-ci est fausse, faite pour le cours, il n'y a donc rien à
révoquer.

Il n'y a aucun seuil à abaisser dans ce lab, et aucun à ajouter : un secret ou une vulnérabilité connue
n'est jamais accepté comme une dette. Le Lab 1.4 a corrigé ses résultats de sécurité le jour même, pour
la même raison.

#### Vous devriez maintenant voir

La clé de `github_client.py` disparue **(2)**, lue depuis `os.environ` à la place **(3)**, plus de mot de
passe dans `notifications.yml`, et les deux variables documentées dans le README **(4)**. L'agent vous
rappelle que les anciens commits contiennent toujours les secrets **(5)** : dans la vraie vie,
révoquez-les.

![VS Code montre le diff de github_client.py, la clé écrite en dur remplacée par une variable d'environnement, à côté du tableau de l'agent qui liste les deux secrets](../../_assets/annotated/agent/2-5-secrets.png)

### 2. Mettez à jour les paquets vulnérables

Objectif : aucune dépendance avec une vulnérabilité connue.

#### À faire

1. Envoyez **(6)** :

    ```text title="Demandez à votre agent"
    Mettez à jour les dépendances vulnérables trouvées par MegaLinter, et vérifiez que l'API
    fonctionne toujours.
    ```

#### Pourquoi

La mise à jour est la correction. Une entrée d'exclusion est réservée au cas rare où aucune version
corrigée n'existe ou où le code vulnérable est prouvé inaccessible, et elle demande alors une raison et
idéalement une date d'expiration.

#### Vous devriez maintenant voir

`PyYAML`, `Jinja2`, `lodash` et `axios` dans des versions corrigées **(7)** **(8)**, les épinglages
corrigés au Niveau 1 conservés, et `web/package-lock.json` mis à jour. L'agent montre comment il a vérifié
que l'API fonctionne toujours **(9)** :

![VS Code montre le diff de requirements.txt avec PyYAML et Jinja2 mis à jour, à côté du tableau de l'agent qui liste les mises à jour et ses vérifications](../../_assets/annotated/agent/2-5-deps.png)

### 3. Mergez la pull request des coéquipiers

Objectif : tout le hackathon sur `main`, au vert.

#### À faire

1. Envoyez :

    ```text title="Demandez à votre agent"
    Poussez, et dites-moi quand MegaLinter est au vert sur la pull request de cette branche.
    ```

2. S'il reste du rouge, en général à cause des linters qui ne tournent qu'en CI, envoyez :

    ```text title="Demandez à votre agent"
    Corrigez ce qui est encore rouge, comme au Lab 2.4 : d'abord une correction, sinon une
    configuration ou une exception avec sa raison. Les paquets qui manquent à pylint et
    ty s'installent en CI seulement, avec les PRE_COMMANDS de chaque linter : ces
    deux linters restent en CI. Poussez, et surveillez la pull request jusqu'au vert.
    ```

3. Quand l'agent dit que MegaLinter est au vert **(10)**, ouvrez la pull request sur GitHub : toutes les
   vérifications sont passées **(11)**. Cliquez sur **Merge pull request** **(12)**, puis sur
   **Confirm merge**, et dites à votre agent de revenir sur un `main` à jour.

    ![Le commentaire MegaLinter de la pull request des coéquipiers : Success with warnings](../../_assets/annotated/web/pr-teammate-green.png)

    ![Le bloc de merge de la pull request des coéquipiers : All checks have passed, et le bouton Merge pull request](../../_assets/annotated/web/pr-teammate-mergebox.png)

#### Pourquoi

C'est le moment que Tomás attendait : son code sur `main`, sans baisser la barre fixée au Niveau 1. Le
ruleset du Lab 1.6 aurait refusé toute autre chose. Ce qui est encore rouge se traite
comme aux Labs 2.3 et 2.4 : exclure, corriger, ou configurer avec une raison, jamais relever un seuil.

#### Vous devriez maintenant voir

La pull request de Tomás mergée, avec un check **MegaLinter** au vert. Il ne reste que des
avertissements, qui ne bloquent pas. Le lien cassé du README signalé par lychee reste : le Lab 1.4 l'a
accepté pour de bon, un site web peut casser sans aucun changement de votre code. Les autres, comme
bash-exec sur des scripts non exécutables, sont des corrections rapides pour plus tard.

## En cas de problème

- **GitHub ne peut pas fusionner : le check MegaLinter manque sur le dernier commit**, un commit
  `[MegaLinter] Apply linters fixes` poussé par la CI après le run vert. GitHub attend une approbation avant
  de lancer les workflows de ce commit. Demandez à l'agent de le récupérer et de pousser un commit vide :
  votre push lance le check
- **Une vulnérabilité n'a pas encore de version corrigée** : demandez à votre agent d'ignorer ce seul
  identifiant dans le fichier d'exclusions du scanner, avec un commentaire donnant la raison et une date
  pour revérifier
- **Le run local ne trouve pas les vulnérabilités** : la base de vulnérabilités d'un scanner natif peut
  être ancienne. L'agent lit alors les résultats du dernier run de CI, et le run de CI suivant confirme la
  mise à jour
- **La push protection de GitHub bloque un push** : elle a trouvé un vrai motif de secret. Retirez le
  secret du commit avant de pousser ; la clé du cours est conçue pour ne jamais la déclencher

## Vérifiez votre travail

```text title="Demandez à votre agent"
Vérifiez mon travail sur le Lab 2.5 :
npx -y github:oxsecurity/megalinter-training check --lab 2.5
```

## Pour aller plus loin

- [Variables de sécurité](https://megalinter.io/latest/config-variables-security/)
- [Retirer des données sensibles d'un dépôt](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository)
