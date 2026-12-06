---
id: lab-2-2
title: "Lab 2.2 - Choisissez ce qui tourne sur votre machine"
description: "Gardez les linters rapides sur votre machine et laissez les scanners lents à la CI, avec NATIVE_LINTERS."
level: 2
lab: 2
lang: fr
depends_on:
  variables: [NATIVE_LINTERS, MEGALINTER_FLAVOR]
  runner_options: [--native, --prerun, --native-setup, --install-linters]
  skills: [megalinter-setup#native-mode]
  linters: [TYPESCRIPT_ES, REPOSITORY_TRIVY, REPOSITORY_GRYPE, REPOSITORY_OSV_SCANNER, REPOSITORY_CHECKOV, SPELL_LYCHEE, COPYPASTE_JSCPD, KUBERNETES_KUBESCAPE, TERRAFORM_TFLINT, KUBERNETES_KUBECONFORM]
  reporters: []
  ci: []
  docs: [install-native]
  hooks: []
source_rev: 6534d426a4c8
---

# Lab 2.2 - Choisissez ce qui tourne sur votre machine

De nouveaux types de fichiers sont arrivés : Terraform, Kubernetes, un workflow, du JavaScript. Certains
de leurs linters ont leur place sur votre machine, d'autres non. Ce lab règle `NATIVE_LINTERS` pour
qu'un check local reste une affaire de secondes.

## La situation

Votre check natif prenait quelques secondes au Niveau 1. Aiko demande si elle peut le lancer avant
chaque push. Elle le peut, s'il reste rapide, et si tout le monde comprend que la CI en lance davantage.

## Avant de commencer

- Le Lab 2.1 est terminé, et votre clone est sur la branche des coéquipiers

## Étapes

### 1. Demandez une nouvelle proposition

Objectif : voir quels linters conviennent maintenant à votre machine.

#### À faire

1. Envoyez :

    ```text title="Demandez à votre agent"
    Quels linters devraient tourner sur ma machine, maintenant que cette branche apporte de
    nouveaux types de fichiers ?
    ```

2. Le skill `megalinter-setup` lance le prerun natif, puis montre trois listes, chaque linter avec sa
   raison : proposés pour votre machine, laissés à la CI, et absents de la flavor de la CI. Il vous demande
   de confirmer : passez à l'étape 2 avant de répondre.

#### Pourquoi

Le prerun analyse le dépôt et les durées de votre dernier run sans rien lancer. Un linter est laissé à
la CI quand il scanne tout le dépôt (secrets, vulnérabilités, copier-coller), quand il est lent, quand
il n'est pas disponible sur votre plateforme, ou quand la CI ne le lance pas.

<details markdown="1"><summary>Sous le capot : ce que l'agent a lancé</summary>

```text title="Ce que l'agent a lancé"
npx mega-linter-runner@beta --native --prerun
```

Il écrit `megalinter-reports/prerun-report.json`, dont la suggestion `NATIVE_LINTERS` liste chaque
linter actif avec `recommended`, `reason`, `in_flavor` et `measured_seconds`.

</details>

#### Vous devriez maintenant voir

De nouveaux candidats comme `TERRAFORM_TFLINT`, `KUBERNETES_KUBECONFORM` ou `ACTION_ACTIONLINT`, et dans
la liste de la CI `REPOSITORY_TRIVY`, `REPOSITORY_CHECKOV`, `SPELL_LYCHEE`, `COPYPASTE_JSCPD`. La troisième
liste est souvent vide : elle nomme les linters que votre image de CI ne contient pas.

### 2. Appliquez-la

Objectif : `NATIVE_LINTERS` mis à jour, les nouveaux linters installés.

#### À faire

1. Répondez au skill :
    - **Les listes** : **acceptez la proposition**. Chaque scanner qui lit tout le dépôt reste en CI
    - **Hooks pre-commit**, s'il les propose : **Pas de hooks**. Vous les ajoutez au Lab 2.8

    Il écrit `NATIVE_LINTERS`, installe les nouveaux linters et lance un check natif.
2. Envoyez :

    ```text title="Demandez à votre agent"
    Commitez le changement sur cette branche.
    ```

#### Pourquoi

`NATIVE_LINTERS` est une liste opt-in : rien ne tourne en natif s'il n'y est pas listé. `all`
installerait chaque linter de la flavor et lui ferait confiance, ce qui est lent et constitue une décision
de sécurité que personne ne devrait prendre par défaut.

Aucun seuil ne bouge dans ce lab : `NATIVE_LINTERS` décide où un linter tourne, pas quelles erreurs il
accepte. Les seuils du Lab 1.4 s'appliquent aux runs natifs comme en CI.

<details markdown="1"><summary>Sous le capot : ce que l'agent a lancé</summary>

```text title="Ce que l'agent a lancé"
npx mega-linter-runner@beta --native-setup TERRAFORM_TFLINT KUBERNETES_KUBECONFORM ... --json
```

</details>

#### Vous devriez maintenant voir

Un commit qui modifie `NATIVE_LINTERS`, et un run natif qui liste les linters qu'il a ignorés
(« not listed in NATIVE_LINTERS »).

**`NATIVE_LINTERS`** reçoit les clés des nouveaux linters rapides, comme `TERRAFORM_TFLINT` ou
`KUBERNETES_KUBECONFORM` : désormais, les runs natifs les utilisent aussi. Les linters laissés à la CI,
comme `REPOSITORY_TRIVY`, ne sont pas dans la liste : ils tournent toujours en CI, sur chaque pull
request.

## En cas de problème

- **Un linter ne s'installe pas en natif** : demandez à votre agent de lancer le diagnostic
  (`--doctor`). Si l'outil n'est pas disponible pour votre plateforme, laissez-le à la CI : c'est un
  résultat valable
- **Le run natif prend plus d'une minute** : un linter lent s'est glissé dans la liste. Demandez quel
  linter a pris le plus de temps, et passez-le en CI

## Vérifiez votre travail

Le check lit la branche des coéquipiers jusqu'à ce qu'elle soit mergée.

```text title="Demandez à votre agent"
Vérifiez mon travail sur le Lab 2.2 :
npx -y github:oxsecurity/megalinter-training check --lab 2.2
```

## Pour aller plus loin

- [Quels linters lancer en natif](https://megalinter.io/beta/install-native/#which-linters-to-run-natively)
- [Différences entre le mode natif et Docker](https://megalinter.io/beta/install-native/#differences-with-docker)
