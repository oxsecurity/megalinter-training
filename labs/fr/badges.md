---
title: "Badges"
description: "Un badge par niveau, décerné par un audit automatique de vos dépôts publics."
lang: fr
source_rev: "8f2900787a01"
---

# Badges

Chaque niveau a un badge. Vous le réclamez avec une issue GitHub ; un workflow audite vos dépôts publics et
répond dans l'issue en quelques minutes.

| Niveau | Badge                        |
|:-------|:-----------------------------|
| 1      | MegaLinter Setup Basics      |
| 2      | MegaLinter Setup Expert      |
| 3      | MegaLinter Platform Engineer |

## Ce que signifie un badge

Un badge atteste que vos dépôts étaient dans l'état que demande le niveau au moment de l'audit : un fork
avec Patchwork, MegaLinter en CI et en natif, des pull requests au vert, des exceptions justifiées, etc.
Ce n'est **pas une certification** : il prouve une configuration, pas les compétences d'une personne.

L'audit vérifie les résultats, jamais la façon dont vous y êtes arrivé. Rebaser, squasher, modifier sur le
web ou utiliser un autre agent : tout est accepté.

## Comment le réclamer

1. Lancez la vérification du niveau avec votre agent jusqu'à ce que tous les labs passent :

    ```text title="Demandez à votre agent"
    Vérifiez mon travail sur le Niveau 1 avec la CLI du cours :
    npx -y github:oxsecurity/megalinter-training check --level 1
    ```

2. Demandez à votre agent le lien de demande (`claim --level 1`), ouvrez-le, **choisissez le niveau dans la
   liste**, et envoyez. Ajoutez l'URL de votre profil LinkedIn pour obtenir un lien « Add to LinkedIn ».
3. L'audit commente l'issue. Quand il réussit, votre page de badge est publiée et l'issue est fermée.
   Sinon, le commentaire indique le lab à reprendre : corrigez-le, puis modifiez l'issue pour relancer
   l'audit.

## Titulaires des badges

<!-- badge-holders -->
