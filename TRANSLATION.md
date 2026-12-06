# Translating the course

English (`labs/en/`) is the reference. French (`labs/fr/`) and Spanish (`labs/es/`) mirror it with the
same folders and file names.

## How a translation is made

Translations are made locally by coding agents, then reviewed in the pull request. CI checks the
structure, not the words.

1. Translate the English page into the same path under `labs/<locale>/`
2. Keep the structure: same headings, code blocks, `<details>` blocks, lists, tables, HTML comments and
   front matter values (`id`, `level`, `lab`, `depends_on`). Translate `title` and `description`, set
   `lang`
3. Translate the prose, the headings and the prompts of the "Ask your agent" blocks. Never translate
   commands, code, variable names, linter keys, paths, URLs, skill names, product names, badge names,
   and the labels of GitHub and Grafana screens
4. Run `node scripts/i18n/stamp-source-rev.mjs labs/<locale>/<page>.md`: it records which English
   version the page translates
5. Run `node scripts/i18n/check-structure.mjs` and `node scripts/i18n/check-translations.mjs`

A translation older than its English page shows a notice on the site, linking to the English page,
until it is updated.

## Glossary

| English          | Français                       | Español                         |
|:-----------------|:-------------------------------|:--------------------------------|
| Lab              | Lab                            | Laboratorio                     |
| Level            | Niveau                         | Nivel                           |
| Capstone         | Défi final                     | Proyecto final                  |
| Ask your agent   | Demandez à votre agent         | Pídale a su agente              |
| Under the hood   | Sous le capot                  | Bajo el capó                    |
| badge            | badge                          | insignia                        |
| baseline         | état de référence              | línea base                      |
| legacy           | historique                     | heredado                        |
| pull request     | pull request                   | pull request                    |
