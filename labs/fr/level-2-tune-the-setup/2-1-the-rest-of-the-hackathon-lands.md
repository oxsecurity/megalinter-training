---
id: lab-2-1
title: "Lab 2.1 - Le reste du hackathon arrive"
description: "Un coéquipier ouvre une grosse pull request. Lisez ce que MegaLinter en dit, et planifiez le travail avec votre agent."
level: 2
lab: 1
lang: fr
depends_on:
  variables: []
  runner_options: []
  skills: [megalinter-check]
  linters: []
  reporters: [GitHubComment]
  ci: [gitHubActions]
  docs: [reporters]
  hooks: []
source_rev: 3fcb102daa9b
---

# Lab 2.1 - Le reste du hackathon arrive

Le Niveau 1 a couvert le cœur de Patchwork. Le reste de l'équipe pousse maintenant tout ce qu'elle a
construit sans jamais le merger. Votre configuration rencontre du code pour lequel elle n'a pas été
réglée : c'est là qu'une configuration MegaLinter commence vraiment.

## La situation

Tomás ouvre une pull request avec son travail et celui d'Aiko : le client de l'hébergeur de code, un
cache, des fichiers Terraform et Kubernetes, les notifications, un bundle compilé, une bibliothèque de
graphiques copiée dans le dépôt et un workflow de notes de version. « Ça marche sur mon portable. Ta
configuration MegaLinter peut prendre le relais ? »

Dans ce niveau, vous reprenez cette pull request : les labs 2.2 à 2.5 se passent sur sa branche, et elle
est mergée au vert à la fin du Lab 2.5. En chemin, vous remboursez aussi la dette acceptée au Lab 1.4 :
chaque lab indique quel seuil il abaisse. Un nouveau résultat n'en relève jamais un.

## Avant de commencer

- Le Niveau 1 est terminé : `main` est protégée et au vert

## Étapes

### 1. Recevez la pull request

Objectif : la pull request de Tomás ouverte dans votre fork.

#### À faire

1. Envoyez :

    ```text title="Demandez à votre agent"
    Ouvrez la pull request de mes coéquipiers :
    npx -y github:oxsecurity/megalinter-training teammate 2.1
    ```

#### Pourquoi

Le cours joue le rôle de vos coéquipiers : la commande pousse leur branche dans votre fork et ouvre la
pull request, exactement comme le ferait un collègue. Votre clone n'est pas modifié. GitHub montre la pull
request comme ouverte par votre compte, puisque le cours utilise votre connexion : le commit qu'elle
contient est celui de Tomás. Leur branche part de votre `main` actuel : un fichier que vous avez modifié
au Niveau 1, comme l'épinglage d'une dépendance, garde votre modification.

#### Vous devriez maintenant voir

Une pull request « The rest of the hackathon: client, cache, infra, notifications » dans votre fork, avec
le message de Tomás, et un check MegaLinter qui démarre.

### 2. Lisez le verdict

Objectif : comprendre ce que MegaLinter dit d'un code que vous n'avez pas écrit.

#### À faire

1. Attendez la fin du check MegaLinter, puis envoyez :

    ```text title="Demandez à votre agent"
    Classez les résultats de MegaLinter sur la pull request de mes coéquipiers en quatre
    groupes : fichiers à ne pas linter, réglages qui ne conviennent pas, vrais problèmes, et
    sécurité. Ne modifiez rien.
    ```

2. Ouvrez la pull request sur GitHub et lisez vous-même le commentaire de MegaLinter.

#### Pourquoi

L'essentiel d'un premier rapport sur du nouveau code tombe dans ces quatre groupes, et chacun appelle
une réponse différente : exclure, configurer, corriger, ou traiter comme un problème de sécurité. Trier
d'abord empêche l'agent de « corriger » un bundle minifié ou de désactiver un linter qui a trouvé un vrai
secret.

#### Vous devriez maintenant voir

Quatre groupes, lus dans le run de la CI par le skill `megalinter-check` : le bundle compilé et la
bibliothèque copiée dans le dépôt (exclure) ; l'orthographe des noms de l'équipe et quelques règles
(configurer) ; des problèmes Python, Terraform, Kubernetes et de workflow (corriger) ; deux secrets et des
paquets vulnérables (sécurité). La pull request lance MegaLinter deux fois, une pour le push et une pour
la pull request : les deux trouvent les mêmes erreurs.

### 3. Planifiez le travail

Objectif : un plan qui correspond aux labs suivants.

#### À faire

1. Envoyez :

    ```text title="Demandez à votre agent"
    Récupérez la branche de mes coéquipiers, et planifiez le travail en trois lignes : ce qui
    tourne sur ma machine, les exclusions, les corrections et la configuration, puis la
    sécurité. Ne modifiez rien pour l'instant.
    ```

#### Pourquoi

L'ordre compte. Les exclusions d'abord retirent le bruit, pour que le reste du rapport montre ce qui
compte. Les problèmes de sécurité viennent en dernier, car ils demandent des décisions qui dépassent le
code.

#### Vous devriez maintenant voir

Votre clone sur la branche `hackathon/the-rest-of-patchwork`, et un plan en trois lignes.

## En cas de problème

- **La commande indique que la pull request est déjà ouverte ou mergée** : rien à faire. Si vous l'avez
  fermée sans la merger, la commande l'ouvre de nouveau, à partir de votre `main` actuel
- **Le check MegaLinter ne démarre pas sur la pull request** : Actions est désactivé dans votre fork,
  voir le Lab 1.2

## Vérifiez votre travail

```text title="Demandez à votre agent"
Vérifiez mon travail sur le Lab 2.1 :
npx -y github:oxsecurity/megalinter-training check --lab 2.1
```

## Pour aller plus loin

- [Reporters](https://megalinter.io/latest/reporters/) : où MegaLinter écrit ses résultats
