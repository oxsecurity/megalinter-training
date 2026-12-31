---
id: lab-2-3
title: "Lab 2.3 - Excluez ce qui n'est pas à vous"
description: "Excluez de MegaLinter le bundle compilé et la bibliothèque copiée dans le dépôt, sans cacher votre propre code."
level: 2
lab: 3
lang: fr
depends_on:
  variables: [FILTER_REGEX_EXCLUDE, ADDITIONAL_EXCLUDED_DIRECTORIES, EXCLUDED_DIRECTORIES, FORWARD_EXCLUDED_DIRECTORIES]
  runner_options: [--native]
  skills: [megalinter-setup]
  linters: [JAVASCRIPT_ES, JAVASCRIPT_STANDARD]
  reporters: []
  ci: []
  docs: [config-filtering]
  hooks: []
screenshots:
  - annotated/agent/2-3-exclude
  - annotated/agent/2-3-list
  - annotated/web/pr-teammate-exclude
source_rev: "08422721b257"
---

# Lab 2.3 - Excluez ce qui n'est pas à vous

Un bundle minifié et une bibliothèque copiée depuis Internet produisent des dizaines de résultats que
personne ne corrigera jamais, car personne ici ne maintient ce code. Ce lab les exclut, au plus juste.

## La situation

`web/dist/patchwork.min.js` est généré par le build, et `web/vendor/sparkline.js` vient d'un vieux
gist. Tomás a commité les deux pour la démo. Ils noient le rapport et cachent les résultats qui
comptent.

## Avant de commencer

- Le Lab 2.2 est terminé, et votre clone est sur la branche des coéquipiers

## Étapes

### 1. Excluez les deux dossiers

Objectif : MegaLinter ignore `web/dist` et `web/vendor`, et rien d'autre.

#### À faire

1. Envoyez **(1)** :

    ```text title="Demandez à votre agent"
    Avec le skill megalinter-setup, excluez web/dist et web/vendor de MegaLinter : du code
    généré et copié que nous ne maintenons pas. Gardez web/src linté.
    ```

#### Pourquoi

Le prompt nomme le skill : pour un changement d'une ligne, un agent peut modifier `.mega-linter.yml` à la
main et passer à côté de ce que sait le skill, comme les linters auxquels MegaLinter transmet les
exclusions.

Deux réglages conviennent. `ADDITIONAL_EXCLUDED_DIRECTORIES` exclut des dossiers par leur nom, n'importe
où dans le dépôt ; `FILTER_REGEX_EXCLUDE` exclut les chemins qui correspondent à une expression
régulière. Les deux atteignent aussi les linters qui scannent tout le dépôt : MegaLinter transmet les
exclusions à leurs propres options. Une expression régulière comme `dist` seule cacherait aussi
`distribution.py` : au plus juste, c'est plus sûr.

Aucun seuil ne bouge ici non plus. Une exclusion est faite pour du code que personne ici ne maintient,
jamais pour rembourser votre propre dette : exclure `api/` ferait passer au vert le seuil ruff du Lab 1.4
en cachant le code qu'il mesure.

#### Vous devriez maintenant voir

`.mega-linter.yml` avec l'un des deux réglages **(3)** et un commentaire qui explique pourquoi **(2)**.
L'agent explique que MegaLinter transmet aussi les deux dossiers aux linters qui scannent tout le projet,
comme les scanners de sécurité **(4)** : leurs propres fichiers d'exclusion restent tels quels.

![VS Code montre FILTER_REGEX_EXCLUDE dans .mega-linter.yml, avec son commentaire, à côté de l'explication de l'agent](../../_assets/annotated/agent/2-3-exclude.png)

La clé, l'une des deux :

- **`ADDITIONAL_EXCLUDED_DIRECTORIES: [dist, vendor]`** : MegaLinter ignore chaque dossier qui porte l'un
  de ces noms, à n'importe quelle profondeur, en plus de sa liste par défaut (`node_modules`, `.git`...).
  `EXCLUDED_DIRECTORIES` remplacerait cette liste par défaut
- **`FILTER_REGEX_EXCLUDE`** avec `web/dist/` et `web/vendor/` ajoutés aux dossiers des skills exclus au
  Lab 1.5, comme `(.claude/skills/|.agents/skills/|web/dist/|web/vendor/)` : MegaLinter ignore chaque
  fichier dont le chemin correspond à l'expression régulière, pour tous les linters.
  `<LINTER_KEY>_FILTER_REGEX_EXCLUDE` fait la même chose pour un seul linter. Gardez-la sous forme d'une simple liste de chemins de dossiers écrits
  avec `/`, sous Windows aussi : MegaLinter y lit les dossiers pour les transmettre

### 2. Prouvez que votre propre code est toujours linté

Objectif : être sûr que l'exclusion n'est pas allée trop loin.

#### À faire

1. Envoyez **(5)** :

    ```text title="Demandez à votre agent"
    Listez les fichiers de web/ que MegaLinter linte maintenant, et ceux qu'il exclut.
    ```

#### Pourquoi

Une exclusion trop large est invisible : le rapport raccourcit et a meilleure allure. La seule façon de
le savoir est de regarder ce qui est encore linté.

#### Vous devriez maintenant voir

`web/src/main.ts`, `web/src/api.ts` et `web/src/drafts.ts` lintés **(6)** ; `web/dist/` et `web/vendor/`
exclus **(7)**.

![Claude Code liste les six fichiers de web/ toujours lintés, et les deux exclus par FILTER_REGEX_EXCLUDE](../../_assets/annotated/agent/2-3-list.png)

### 3. Commitez

Objectif : l'exclusion sur la branche des coéquipiers.

#### À faire

1. Envoyez :

    ```text title="Demandez à votre agent"
    Commitez et poussez.
    ```

#### Vous devriez maintenant voir

Un nouveau commit sur la pull request de Tomás, et un commentaire MegaLinter plus court à son prochain
run : ESLint **(8)** et StandardJS **(9)** ne lintent plus qu'un seul fichier, `eslint.config.js`, sans
erreur.

![Le commentaire MegaLinter après l'exclusion : les linters JavaScript lintent un seul fichier et ne trouvent aucune erreur](../../_assets/annotated/web/pr-teammate-exclude.png)

## En cas de problème

- **L'agent supprime les fichiers** : la page de démo en a besoin. Demandez-lui de les restaurer et de
  les exclure à la place
- **L'agent ajoute les dossiers à `.gitignore`** : les fichiers sont déjà commités, donc `.gitignore` ne
  change rien pour eux. Demandez un réglage MegaLinter
- **L'agent écrit une expression régulière complexe**, avec `[\\/]` pour Windows :
  MegaLinter compare des chemins écrits avec `/` sur tous les systèmes. Demandez une simple liste de dossiers,
  que MegaLinter transmet aux scanners de tout le dépôt. Les dossiers des skills doivent y rester

## Vérifiez votre travail

```text title="Demandez à votre agent"
Vérifiez mon travail sur le Lab 2.3 :
npx -y github:oxsecurity/megalinter-training check --lab 2.3
```

## Pour aller plus loin

- [Filtrer les fichiers et les dossiers](https://megalinter.io/latest/config-filtering/)
