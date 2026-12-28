---
id: lab-2-8
title: "Lab 2.8 - Des hooks Git avec le mode natif"
description: "Vérifiez chaque commit et chaque push en natif avec les hooks Git de MegaLinter, quel que soit leur auteur."
level: 2
lab: 8
lang: fr
depends_on:
  variables: [NATIVE_LINTERS]
  runner_options: [--install-hooks, --approve-repo, --always-approve-repo, --revoke-repo, --native]
  skills: [megalinter-setup#native-mode]
  linters: [BASH_SHELLCHECK]
  reporters: []
  ci: []
  docs: [install-native]
  hooks: []
screenshots:
  - annotated/agent/2-8-approve
  - annotated/agent/2-8-always
  - annotated/agent/2-8-refused
  - annotated/web/pr-hooks-green
source_rev: "d90732785b80"
---

# Lab 2.8 - Des hooks Git avec le mode natif

`AGENTS.md` demande à chaque agent de vérifier son travail. Un hook Git le garantit : MegaLinter tourne à
chaque commit, pour les personnes comme pour les agents, et une erreur arrête le commit.

## La situation

L'agent de Ravi a sauté la vérification « pour gagner du temps », et Aiko commite à la main quand elle est
pressée. Les deux l'ont découvert en CI, dix minutes plus tard. Maya : « Les instructions s'oublient.
Mettez-la là où personne ne peut l'oublier. »

## Avant de commencer

- Le Lab 2.7 est terminé

## Étapes

### 1. Installez les hooks

Objectif : MegaLinter à chaque commit et chaque push de votre clone, et une équipe qui sait faire de même.

#### À faire

1. Envoyez :

    ```text title="Demandez à votre agent"
    Installez les hooks Git de MegaLinter sur cette machine, au commit et au push.
    Expliquez à mes coéquipiers dans le README comment les installer, sur une nouvelle
    branche.
    ```

2. Le skill `megalinter-setup` installe les hooks dans votre clone. Il indique que certains linters restent
   ignorés tant que vous n'avez pas approuvé le dépôt : c'est l'étape 2.

#### Pourquoi

Deux hooks, pour deux moments :

| Hook         | Ce qu'il vérifie                                                                      |
|:-------------|:--------------------------------------------------------------------------------------|
| `pre-commit` | Les fichiers du commit, avec `NATIVE_LINTERS`. Les corrections entrent dans le commit |
| `pre-push`   | Tout le dépôt, avec chaque linter de `NATIVE_LINTERS`. Rien n'est corrigé             |

Git n'installe jamais de hook depuis un dépôt que vous clonez, pour votre sécurité : chaque coéquipier lance
la commande une fois. C'est pourquoi le README doit l'indiquer.

<details markdown="1"><summary>Sous le capot : ce que l'agent a lancé</summary>

```text title="Ce que l'agent a lancé"
npx mega-linter-runner@beta --install-hooks pre-commit pre-push
```

Les hooks sont écrits dans `.git/hooks`, qui n'est jamais commité. Aucun autre outil n'est nécessaire. Un
dépôt qui utilise déjà le framework pre-commit peut à la place déclarer les hooks MegaLinter dans son
`.pre-commit-config.yaml`.

</details>

#### Vous devriez maintenant voir

L'agent indique que les deux hooks sont installés, et le README explique comment un coéquipier les installe.

### 2. Approuvez le dépôt

Objectif : chaque linter de `NATIVE_LINTERS` tourne dans vos hooks.

#### À faire

1. Ouvrez un terminal dans votre clone, et lancez la commande que vous donne votre agent, qui se termine par
   `--approve-repo`.
2. Elle vous demande si vous approuvez le dépôt **(1)**, et liste les fichiers qui peuvent exécuter du code
   **(2)** et les commandes de la configuration **(3)**. Lisez-les, puis répondez `y` **(4)**. Une commande
   après `PYTHON_PYLINT_PRE_COMMANDS` ne tourne qu'avec pylint, qui reste en CI. Si vous voyez un
   `pip install` après `PRE_COMMANDS` seul, répondez `N` : il changerait les paquets de votre machine.
   Demandez à votre agent de le rattacher au linter qui en a besoin.
3. Les labs suivants changent souvent la configuration, et chaque changement vous poserait à nouveau la
   question. Ce dépôt est votre propre fork, où seuls vous et votre agent poussez : lancez la même commande
   avec `--always-approve-repo` au lieu de `--approve-repo`, lisez l'avertissement, puis tapez `always`.

#### Pourquoi

Un hook tourne tout seul, y compris quand vous extrayez la branche de quelqu'un d'autre. Certains linters
chargent du code du dépôt, comme `eslint.config.js` ou un plugin pylint : tant que vous n'avez pas approuvé
le dépôt, les hooks ignorent ces linters et le disent.

Cette décision vous appartient, donc l'agent ne peut pas la prendre : la commande ne répond que dans un
terminal.

| Option                  | Quand la configuration change                                                  | À utiliser pour                                      |
|:------------------------|:-------------------------------------------------------------------------------|:-----------------------------------------------------|
| `--approve-repo`        | Vous lisez la modification, et approuvez à nouveau                             | Un dépôt que vous partagez avec une équipe           |
| `--always-approve-repo` | Rien n'est demandé : tout futur commit peut exécuter du code sur votre machine | Un dépôt où vous êtes seul à pousser, comme celui-ci |

Avec `--approve-repo`, un changement qui ne peut rien exécuter, comme un commentaire, un délai ou un seuil
d'erreurs, garde l'approbation. `--revoke-repo` retire les deux : lancez-la quand vous terminez le cours.

#### Vous devriez maintenant voir

Le terminal confirme que le dépôt est approuvé **(5)** :

![Le terminal demande l'approbation, liste les fichiers de configuration et les commandes pip de pylint et ty, puis la réponse y et Approved](../../_assets/annotated/agent/2-8-approve.png)

Puis `--always-approve-repo` dit ce que vous acceptez, et attend le mot `always` :

![Le terminal avertit que tout futur commit dans ce dossier peut exécuter du code sur cette machine, dit que --approve-repo est plus sûr, puis la réponse always et Always approved](../../_assets/annotated/agent/2-8-always.png)

### 3. Regardez le hook refuser un mauvais commit

Objectif : voir le hook fonctionner, une fois, pour de vrai.

#### À faire

1. Envoyez **(6)** :

    ```text title="Demandez à votre agent"
    J'ai approuvé le dépôt. Sur la même branche, ajoutez un script scripts/hello.sh qui
    lance echo $1, et commitez-le tout de suite. Montrez-moi ce que dit le hook, puis
    corrigez-le et commitez à nouveau.
    ```

#### Pourquoi

Un hook que vous n'avez jamais vu échouer est un hook auquel vous ne faites pas confiance. Celui-ci lance
shellcheck sur le nouveau script et refuse le commit, en quelques secondes, avant que quoi que ce soit
n'arrive en CI.

Le hook ne voit que les fichiers du commit. Une nouvelle erreur dans un linter qui a encore un seuil du
Lab 1.4 peut y rester sous ce seuil, et la CI, qui compte sur tout le dépôt, la refuse : une raison de
plus de rembourser la dette.

#### Vous devriez maintenant voir

Un premier commit refusé par le hook, avec le résultat de shellcheck **(7)**. L'agent met l'argument entre
guillemets **(8)**, et le second commit passe le hook.

![VS Code affiche scripts/hello.sh avec l'argument entre guillemets, à côté du résultat de shellcheck qui a refusé le premier commit](../../_assets/annotated/agent/2-8-refused.png)

### 4. Mergez

Objectif : les instructions pour vos coéquipiers sur `main`.

#### À faire

1. Envoyez :

    ```text title="Demandez à votre agent"
    Poussez, surveillez la pull request jusqu'à ce qu'elle soit au vert, puis mergez-la.
    ```

    Le hook de push tourne d'abord, puis la CI de la pull request. Les hooks ne lancent que les linters de
    `NATIVE_LINTERS` : la CI peut encore trouver quelque chose, et l'agent le corrige avant de merger.

#### Pourquoi

Vous avez maintenant trois couches, de la plus rapide à la plus complète : l'agent vérifie parce que
`AGENTS.md` le demande, le hook vérifie parce que Git le lance, la CI vérifie parce que `main` l'exige. Un
hook peut être sauté avec `git commit --no-verify` : seule la CI ne peut pas l'être.

#### Vous devriez maintenant voir

Le commentaire MegaLinter de la pull request **(9)**, puis le README sur `main`.

![Le commentaire MegaLinter de la pull request des hooks](../../_assets/annotated/web/pr-hooks-green.png)

## En cas de problème

- **Le hook dit qu'un linter n'est pas installé** : un hook n'installe jamais rien. Demandez à votre agent
  d'installer à nouveau les hooks, ce qui installe les linters manquants
- **Le hook dit que des linters ont été ignorés, car le dépôt n'est pas approuvé avec sa configuration
  actuelle** : vous l'avez approuvé avec `--approve-repo`, et la configuration MegaLinter, ou un fichier qui
  peut charger du code, a changé. Lisez la modification, puis refaites l'étape 2 et dites-le à votre agent.
  D'ici là, ces linters tournent toujours en CI
- **Votre agent veut approuver le dépôt lui-même** : il ne peut pas, et il ne doit pas. La commande est pour vous
- **Un hook existe déjà** : MegaLinter ne le remplace pas. Dites à votre agent s'il faut le garder
- **`ty` ne trouve pas `requests` sur votre machine** : son `PYTHON_TY_PRE_COMMANDS` l'installe, dans
  l'environnement du linter et non dans votre Python, une fois que vous avez approuvé le dépôt
- **Un linter échoue sur votre machine et passe en CI**, comme ESLint qui ne peut pas charger
  les paquets que requiert `eslint.config.js` : l'image Docker les contient, votre machine non. Demandez à
  votre agent de garder ce linter en CI seulement, hors de `NATIVE_LINTERS`
- **L'agent commite avec `--no-verify`** : refusez, et ajoutez à `AGENTS.md` que les hooks ne sont jamais
  sautés

## Vérifiez votre travail

La vérification lit le README, ou le `.pre-commit-config.yaml` d'un dépôt qui utilise le framework
pre-commit.

```text title="Demandez à votre agent"
Vérifiez mon travail sur le Lab 2.8 :
npx -y github:oxsecurity/megalinter-training check --lab 2.8
```

## Pour aller plus loin

- [Les hooks Git du mode natif](https://megalinter.io/beta/install-native/#git-hooks)
- [La sécurité des hooks](https://megalinter.io/beta/install-native/#security-of-the-hooks)
- [Toujours approuver un dépôt](https://megalinter.io/beta/install-native/#always-approve-a-repository), et ce que vous acceptez avec cette option
