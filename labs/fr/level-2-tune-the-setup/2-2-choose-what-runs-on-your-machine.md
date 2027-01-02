---
id: lab-2-2
title: "Lab 2.2 - Choisissez ce qui tourne sur votre machine"
description: "Gardez les linters rapides sur votre machine, laissez les scanners lents à la CI, et trouvez ce qui ralentit une exécution."
level: 2
lab: 2
lang: fr
depends_on:
  variables: [NATIVE_LINTERS, MEGALINTER_FLAVOR, NATIVE_RESULTS_CACHE, LINTER_TIMEOUT_SECONDS]
  runner_options: [--native, --prerun, --native-setup, --install-linters]
  skills: [megalinter-setup#native-mode]
  linters: [TYPESCRIPT_ES, REPOSITORY_TRIVY, REPOSITORY_OSV_SCANNER, REPOSITORY_CHECKOV, SPELL_LYCHEE, COPYPASTE_JSCPD, KUBERNETES_KUBESCAPE]
  reporters: []
  ci: []
  docs: [install-native]
  hooks: []
screenshots:
  - annotated/agent/2-2-proposal
  - annotated/agent/2-2-config
source_rev: "caff8be28ee9"
---

# Lab 2.2 - Choisissez ce qui tourne sur votre machine

De nouveaux types de fichiers sont arrivés : Terraform, Kubernetes, un workflow, du JavaScript. Certains
de leurs linters ont leur place sur votre machine, d'autres non. Ce lab règle `NATIVE_LINTERS` pour
qu'un check local reste une affaire de secondes.

## La situation

Depuis le Niveau 1, chaque agent lance le check natif avant de dire qu'il a terminé, plusieurs fois pour
une même modification. L'agent d'Aiko l'attend désormais plus qu'il n'écrit. Le check doit rester une
affaire de secondes, et tout le monde doit comprendre que la CI en lance davantage.

## Avant de commencer

- Le Lab 2.1 est terminé, et votre clone est sur la branche des coéquipiers

## Étapes

### 1. Demandez une nouvelle proposition

Objectif : voir quels linters conviennent maintenant à votre machine.

#### À faire

1. Envoyez **(1)** :

    ```text title="Demandez à votre agent"
    Cette branche apporte de nouveaux types de fichiers. Relancez le prerun natif de
    MegaLinter, et proposez les linters à ajouter sur ma machine.
    ```

2. Le prerun natif tourne, puis l'agent dit quels nouveaux fichiers votre liste couvre déjà **(2)**, quels
   linters ajouter sur votre machine **(3)**, et lesquels laisser à la CI, avec la raison **(4)** :

    ![Claude Code propose d'ajouter TERRAFORM_TERRAFORM_FMT à la liste native, et laisse à la CI les linters lents et les scanners du dépôt](../../_assets/annotated/agent/2-2-proposal.png)

    Il vous demande s'il peut continuer : passez à l'étape 2 avant de répondre.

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

Un nouveau candidat pour les nouveaux types de fichiers, `TERRAFORM_TERRAFORM_FMT`, peut-être un linter à
retirer car mesuré trop lent lors de votre dernier run, et dans la liste de la CI `REPOSITORY_TRIVY`,
`REPOSITORY_CHECKOV`, `SPELL_CSPELL` et `COPYPASTE_JSCPD`. Le skill peut aussi proposer d'exclure le code
compilé et le code copié dans le dépôt : c'est le lab suivant.

### 2. Appliquez-la

Objectif : `NATIVE_LINTERS` mis à jour, les nouveaux linters installés.

#### À faire

1. Acceptez la proposition, et gardez les exclusions pour le Lab 2.3 :

    ```text title="Demandez à votre agent"
    Appliquez la liste de linters, sans les scanners qui lisent tout le dépôt : ils restent
    en CI. Laissez les exclusions pour plus tard.
    ```

    Certains agents proposent aussi un scanner de secrets : sur votre machine, il lirait tout le dépôt à
    chaque run. Si le skill propose des hooks Git, répondez
    **Pas de hooks** : vous les ajoutez au Lab 2.8.

    `TERRAFORM_TERRAFORM_FMT` entre dans `NATIVE_LINTERS`, dans `.mega-linter.yml` **(5)**. L'agent peut
    proposer un premier run natif **(6)** : répondez **non**. Les formateurs (`APPLY_FIXES: all`)
    réécriraient les fichiers compilés et vendorisés de la branche. Ce run vient au Lab 2.3, une fois ces
    fichiers exclus :

    ![Claude Code ajoute TERRAFORM_TERRAFORM_FMT à NATIVE_LINTERS, puis propose un premier run natif](../../_assets/annotated/agent/2-2-config.png)

    Si votre agent l'a déjà lancé, le message suivant annule ce qui a été réécrit.

2. Envoyez :

    ```text title="Demandez à votre agent"
    Annulez les modifications des fichiers réécrits par MegaLinter, puis commitez le
    changement de .mega-linter.yml sur cette branche et poussez-le.
    ```

#### Pourquoi

`NATIVE_LINTERS` est une liste opt-in : rien ne tourne en natif s'il n'y est pas listé. `all`
installerait chaque linter de la flavor et lui ferait confiance, ce qui est lent et constitue une décision
de sécurité que personne ne devrait prendre par défaut.

Aucun seuil ne bouge dans ce lab : `NATIVE_LINTERS` décide où un linter tourne, pas quelles erreurs il
accepte. Les seuils du Lab 1.4 s'appliquent aux runs natifs comme en CI.

<details markdown="1"><summary>Sous le capot : ce que l'agent a lancé</summary>

```text title="Ce que l'agent a lancé"
npx mega-linter-runner@beta --native-setup TERRAFORM_TERRAFORM_FMT ... --json
```

Les clés s'ajoutent à la liste. `--native-setup-replace` remplace la liste à la place, et le log nomme les
linters qu'il retire.

</details>

#### Vous devriez maintenant voir

Un commit qui modifie `NATIVE_LINTERS`, et, si l'agent l'a lancé, un run natif qui liste les linters
qu'il a ignorés (« not listed in NATIVE_LINTERS »).

**`NATIVE_LINTERS`** reçoit la clé du nouveau linter rapide, `TERRAFORM_TERRAFORM_FMT` : désormais, les
runs natifs l'utilisent aussi. Les linters laissés à la CI, comme `REPOSITORY_CHECKOV` ou
`REPOSITORY_TRIVY`, ne sont pas dans la liste : ils tournent toujours en CI, sur chaque pull request.

### 3. Trouvez ce qui ralentit une exécution

Objectif : savoir quels linters coûtent du temps, et quoi faire pour chacun.

#### À faire

1. Envoyez :

    ```text title="Demandez à votre agent"
    Quels linters sont les plus lents, sur ma machine et en CI ? Dites-moi ce qui
    rendrait chacun plus rapide. Ne changez rien.
    ```

#### Pourquoi

Un seul linter lent impose son rythme à toute l'exécution, puisque MegaLinter les lance en parallèle. Il
existe quatre réponses, de la meilleure au dernier recours :

- **Laissez-le à la CI** : retirez-le de `NATIVE_LINTERS`
- **Analysez moins** : excluez ce qui n'est pas à vous (Lab 2.3), et analysez seulement les fichiers
  modifiés sur les pull requests (Lab 2.6)
- **Laissez le cache travailler** : un run natif n'analyse pas à nouveau les fichiers inchangés qui
  n'avaient aucun problème. Le premier run après un changement de configuration est plus lent, les suivants
  non
- **Arrêtez-le** : `LINTER_TIMEOUT_SECONDS` arrête tout linter après 5 minutes par défaut, et le signale
  comme une erreur

#### Vous devriez maintenant voir

Les linters les plus lents des deux runs avec leur durée, lue dans les rapports, et une réponse pour chacun.

## En cas de problème

- **Un linter ne s'installe pas en natif** : demandez à votre agent de lancer le diagnostic
  (`--doctor`). Si l'outil n'est pas disponible pour votre plateforme, laissez-le à la CI : c'est un
  résultat valable
- **Le run natif prend plus d'une minute** : un linter lent s'est glissé dans la liste. Demandez quel
  linter a pris le plus de temps, et passez-le en CI
- **Sous Windows, `git status` liste de nombreux fichiers modifiés après un run natif**, sans aucun
  changement dans `git diff` : un formateur a écrit des fins de ligne LF dans un clone qui utilise CRLF
  (`core.autocrlf`). Le contenu est le même, donc rien n'entre dans un commit. Demandez à votre agent de
  restaurer ces fichiers s'ils vous gênent

## Vérifiez votre travail

Le check lit la branche des coéquipiers sur GitHub jusqu'à ce qu'elle soit mergée : poussez d'abord votre commit.

```text title="Demandez à votre agent"
Vérifiez mon travail sur le Lab 2.2 :
npx -y github:oxsecurity/megalinter-training check --lab 2.2
```

## Pour aller plus loin

- [Quels linters lancer en natif](https://megalinter.io/beta/install-native/#which-linters-to-run-natively)
- [Différences entre le mode natif et Docker](https://megalinter.io/beta/install-native/#differences-with-docker)
