---
id: lab-1-1
title: "Lab 1.1 - Installez votre agent et le plugin MegaLinter"
description: "Installez un agent de code, Node.js, uv, Git et la CLI GitHub, puis ajoutez le plugin MegaLinter à votre agent."
level: 1
lab: 1
lang: fr
depends_on:
  variables: []
  runner_options: []
  skills: [megalinter-setup, megalinter-check, megalinter-fix]
  linters: []
  reporters: []
  ci: []
  docs: [agent-plugins, install-native, coding-agents]
  hooks: []
screenshots:
  - annotated/agent/1-1-tools
  - annotated/agent/1-1-agent
  - annotated/agent/1-1-skills
  - annotated/agent/1-1-check
source_rev: "edb48b30418a"
---

# Lab 1.1 - Installez votre agent et le plugin MegaLinter

Tout ce que vous faites dans ce cours passe par un agent de code. Ce lab l'installe, ainsi que les quelques
outils dont il a besoin, et le plugin MegaLinter qui lui apprend à mettre MegaLinter en place. À part une
approbation au Lab 2.8, c'est le seul lab où vous tapez les commandes vous-même.

## La situation

C'est votre premier matin chez OX Security. Maya vous envoie le lien de Patchwork et une seule phrase :
« Mets MegaLinter dessus, ton agent sait comment faire. » Avant cela, votre ordinateur a besoin des outils.

## Avant de commencer

- Un compte GitHub. Créez-en un gratuitement sur [github.com/signup](https://github.com/signup) si besoin
- Un terminal : Terminal sur macOS, n'importe quel shell sur Linux, **Git Bash** sur Windows (installé à l'étape 1)

## Étapes

### 1. Installez Node.js, Git, la CLI GitHub et uv

Objectif : disposer des quatre outils sur lesquels reposent MegaLinter et le cours.

#### À faire

1. Installez-les avec votre gestionnaire de paquets :

    === "Windows"

        ```bash title="Lancez dans un terminal"
        winget install --id OpenJS.NodeJS.LTS -e
        winget install --id Git.Git -e
        winget install --id GitHub.cli -e
        winget install --id astral-sh.uv -e
        ```

        Fermez le terminal, puis ouvrez **Git Bash** depuis le menu Démarrer pour la suite du cours.

    === "macOS"

        ```bash title="Lancez dans un terminal"
        brew install node git gh uv
        ```

    === "Linux"

        Installez Git depuis votre distribution, et Node.js 24 LTS (24.11 ou plus récent) depuis
        [nodejs.org](https://nodejs.org/), car les distributions en fournissent souvent un plus ancien. Puis :

        ```bash title="Lancez dans un terminal"
        curl -LsSf https://astral.sh/uv/install.sh | sh
        ```

        et la CLI GitHub depuis [cli.github.com](https://cli.github.com/).

2. Connectez-vous à GitHub avec la CLI GitHub :

    ```bash title="Lancez dans un terminal"
    gh auth login --web --scopes repo,workflow
    ```

#### Pourquoi

`mega-linter-runner` tourne sur Node.js. Le mode natif, qui exécute les linters sur votre machine sans
Docker, utilise `uv` pour installer ceux écrits en Python. L'agent utilise Git et la CLI GitHub pour
pousser, ouvrir des pull requests et lire les résultats de la CI, exactement comme vous le feriez.

#### Vous devriez maintenant voir

`node --version` **(1)**, `git --version` **(2)**, `uv --version` **(3)** et `gh auth status` **(4)** répondent
chacun sans erreur.

![Un terminal : node, git et uv affichent leur version, et gh auth status indique Logged in to github.com](../../_assets/annotated/agent/1-1-tools.png)

### 2. Installez un agent de code

Objectif : avoir un agent de code qui fonctionne dans votre terminal ou votre éditeur.

#### À faire

1. Choisissez-en un. N'importe lequel convient pour tout le cours :

    === "Claude Code"

        ```bash title="Lancez dans un terminal"
        npm install -g @anthropic-ai/claude-code
        claude
        ```

    === "Codex"

        ```bash title="Lancez dans un terminal"
        npm install -g @openai/codex
        codex
        ```

    === "GitHub Copilot"

        ```bash title="Lancez dans un terminal"
        npm install -g @github/copilot
        copilot
        ```

    === "Gemini CLI"

        ```bash title="Lancez dans un terminal"
        npm install -g @google/gemini-cli
        gemini
        ```

    === "Cursor"

        Téléchargez Cursor sur [cursor.com](https://cursor.com/) et ouvrez son panneau d'agent.

2. Connectez-vous quand l'agent le demande, puis quittez-le.

#### Pourquoi

Le cours porte sur la mise en place de MegaLinter **avec** un agent : vous décidez de ce que vous voulez,
l'agent lance l'installeur, modifie la configuration et corrige le code, et vous vérifiez son travail.
Claude Code sert de référence aux exemples ; les prompts sont écrits en langage courant et fonctionnent
avec les quatre autres.

#### Vous devriez maintenant voir

Votre agent démarre et répond à un « bonjour » **(1)** dans votre terminal ou votre éditeur.

![Un terminal : claude --version affiche sa version, et claude répond Hello](../../_assets/annotated/agent/1-1-agent.png)

### 3. Ajoutez le plugin MegaLinter à votre agent

Objectif : donner à votre agent les skills MegaLinter : mise en place, vérification et correction.

#### À faire

1. Installez le plugin :

    === "Claude Code"

        Dans Claude Code, tapez :

        ```text title="Tapez dans Claude Code"
        /plugin marketplace add oxsecurity/megalinter
        /plugin install megalinter@megalinter
        ```

    === "Codex"

        ```bash title="Lancez dans un terminal"
        codex plugin marketplace add oxsecurity/megalinter
        ```

        Puis ouvrez `/plugins` dans Codex et installez **MegaLinter**.

    === "GitHub Copilot"

        ```bash title="Lancez dans un terminal"
        copilot plugin marketplace add oxsecurity/megalinter
        copilot plugin install megalinter@megalinter
        ```

    === "Gemini CLI"

        ```bash title="Lancez dans un terminal"
        gemini extensions install https://github.com/oxsecurity/megalinter
        ```

    === "Cursor"

        Ouvrez **Customize**, puis **Plugins**, ajoutez `https://github.com/oxsecurity/megalinter` comme
        source de plugins, et installez **MegaLinter**.

2. Redémarrez votre agent.

#### Pourquoi

Le plugin installe quatre skills : `megalinter` (le point d'entrée), `megalinter-setup`, `megalinter-check`
et `megalinter-fix`. Un skill est un ensemble d'instructions que votre agent charge quand une tâche y
correspond : grâce à eux, « mettre MegaLinter en place » signifie lancer l'installeur officiel avec les
bonnes options, pas improviser. Claude Code, Cursor et GitHub Copilot reçoivent aussi trois
sous-agents qui gardent les longs logs de CI hors de la conversation.

#### Vous devriez maintenant voir

Demandez à votre agent « Quels skills MegaLinter avez-vous ? » **(1)**. Il liste les quatre skills, du point
d'entrée `megalinter` à `megalinter-fix` **(2)**, et les sous-agents que les skills lancent **(3)**.

![Claude Code liste les quatre skills MegaLinter, chacune avec ce qu'elle fait, puis les trois sous-agents](../../_assets/annotated/agent/1-1-skills.png)

## En cas de problème

- **`winget` est introuvable** : mettez à jour « App Installer » depuis le Microsoft Store, ou installez
  chaque outil depuis son site web
- **`gh auth login` échoue derrière un proxy d'entreprise** : utilisez `gh auth login --with-token` avec un
  token créé sur [github.com/settings/tokens](https://github.com/settings/tokens), avec les scopes `repo`,
  `workflow`, `read:org` et `gist`
- **L'agent ne liste pas les skills** : redémarrez-le. Avec Claude Code, `/plugin` indique si
  `megalinter@megalinter` est activé

## Vérifiez votre travail

À partir de maintenant, c'est votre agent qui lance les vérifications du cours. Demandez-lui :

```text title="Demandez à votre agent"
Vérifiez mon travail sur le Lab 1.1 avec la CLI du cours :
npx -y github:oxsecurity/megalinter-training check --lab 1.1
```

L'agent lance la vérification et lit son résultat **(1)** :

![Claude Code lance la vérification du cours : le Lab 1.1 passe, les quatre outils sont installés](../../_assets/annotated/agent/1-1-check.png)

## Pour aller plus loin

- [MegaLinter pour les agents de code](https://megalinter.io/beta/agentic-engineering/)
- [Installer le plugin pour agents](https://megalinter.io/latest/agent-plugins/) pour chaque agent
- [Le mode natif](https://megalinter.io/beta/install-native/), que vous mettez en place au Lab 1.3
