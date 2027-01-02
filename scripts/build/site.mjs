#!/usr/bin/env node
// Builds the course site: one Zensical build per locale (English at the root, the others under
// /<locale>/), with the generated parts: level pages, the levels table of the home page, the badge
// holders, the holder pages, the badge images and the notice on translations older than English.
// Usage: node scripts/build/site.mjs [--zensical <command>] [--out site]
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import YAML from "yaml";
import { badgeSvg } from "../badges/badge-svg.mjs";
import { translationStatus } from "../i18n/check-translations.mjs";
import { pillCss } from "../lib/pills.mjs";
import { formatLab, formatPage } from "./lab-blocks.mjs";
import { ROOT, isMain, listFiles, parseArgs, readUniverse, splitFrontMatter, toPosix } from "../lib/util.mjs";

const WORK = path.join(ROOT, ".site-src");

export function readRecords() {
  const folder = path.join(ROOT, "badges");
  return listFiles(folder, (f) => f.endsWith(".json")).map((file) => JSON.parse(fs.readFileSync(file, "utf8")));
}

function format(template, values) {
  return template.replace(/\{(\w+)\}/g, (_, key) => values[key] ?? "");
}

function pageTitle(file) {
  return splitFrontMatter(fs.readFileSync(file, "utf8")).data.title;
}

function levelPage(universe, level, locale, t, docs) {
  const rows = level.labs.map((lab) => {
    const file = path.join(docs, level.slug, `${lab.slug}.md`);
    return `| [${pageTitle(file)}](${lab.slug}.md) | ${lab.time} ${t.minutes} |`;
  });
  return [
    "---",
    `title: "${t.level} ${level.level} - ${t.levels[level.level]}"`,
    "---",
    "",
    `# ${t.level} ${level.level} - ${t.levels[level.level]}`,
    "",
    `<div class="lab-meta" markdown>`,
    "",
    `<span class="lab-meta-time">${t.duration}: ${t.durations[level.level]}</span> <span class="lab-meta-count">${level.labs.length} ${t.labs.toLowerCase()}</span> <span class="lab-meta-badge">${t.badge}: ${level.badge}</span>`,
    "",
    "</div>",
    "",
    `![${level.badge}](../assets/badges/level-${level.level}.svg){ .off-glb .ml-level-badge width="120" }`,
    "",
    `| ${t.lab} | ${t.time} |`,
    "|:--|:--|",
    ...rows,
    "",
  ].join("\n");
}

// The levels of the home page: one card each, with the badge it earns
function levelsTable(universe, t) {
  return [
    `<div class="grid cards ml-levels" markdown>`,
    "",
    ...universe.levels.flatMap((level) => [
      `-   ![${level.badge}](assets/badges/level-${level.level}.svg){ .off-glb .ml-level-badge width="120" }`,
      "",
      `    [${t.level} ${level.level} - ${t.levels[level.level]}](${level.slug}/index.md){ .ml-level-title }`,
      "",
      `    <span class="lab-meta-count">${level.labs.length} ${t.labs.toLowerCase()}</span> <span class="lab-meta-time">${t.durations[level.level]}</span>`,
      "",
      `    ${t.badge}: **${level.badge}**`,
      "",
    ]),
    "</div>",
  ].join("\n");
}

// The home page opens on the OX Security hero of megalinter.io: the title, the pitch and the first step
function formatHome(body, t) {
  const lines = body.split("\n");
  const h1 = lines.findIndex((line) => line.startsWith("# "));
  let end = h1 + 1;
  while (end < lines.length && lines[end].trim() === "") end++;
  while (end < lines.length && lines[end].trim() !== "") end++;
  const button = lines.find((line) => /\{ \.md-button \.md-button--primary \}\s*$/.test(line));
  const hero = [
    `<div class="ml-hero" markdown>`,
    "",
    `<p class="ml-eyebrow">${t.hero_eyebrow}</p>`,
    "",
    lines[h1],
    "",
    ...lines.slice(h1 + 1, end).filter((line) => line.trim() !== ""),
    "",
    ...(button ? [button, ""] : []),
    `<p class="ml-hero-powered"><a href="https://www.ox.security/?ref=megalinter-training" target="_blank" rel="noopener">${t.hero_by} <img src="theme/images/ox-security-logo-white.png" alt="OX Security" class="off-glb"></a></p>`,
    "",
    "</div>",
  ];
  return [...lines.slice(0, h1), ...hero, ...lines.slice(end)].join("\n");
}

// The strip under the title of a lab: its level, its time, where it stands in the level
function labMeta(universe, data, t) {
  const level = universe.levels.find((l) => l.level === data.level);
  const lab = level.labs.find((l) => l.lab === data.lab);
  return [
    `<div class="lab-meta" markdown>`,
    "",
    `[${t.level} ${level.level} · ${t.levels[level.level]}](index.md){ .lab-meta-level } <span class="lab-meta-time">${lab.time} ${t.minutes}</span> <span class="lab-meta-count">${t.lab} ${level.level}.${lab.lab} · ${lab.lab}/${level.labs.length}</span>`,
    "",
    "</div>",
  ].join("\n");
}

// Pictures live in labs/_assets/, next to the locales, and are copied into each locale build as _assets/:
// a page one folder less deep in the build than in labs/ gets its relative path adjusted
function rewriteAssets(text, relative) {
  const depth = relative.split("/").length - 1;
  const prefix = depth === 0 ? "" : "../".repeat(depth);
  return text.replace(/\((?:\.\.\/)+_assets\//g, `(${prefix}_assets/`);
}

function formatSource(universe, locale, t, relative, text) {
  const end = text.startsWith("---\n") ? text.indexOf("\n---\n", 4) + 5 : 0;
  const head = text.slice(0, end);
  const { data } = splitFrontMatter(text);
  let body = rewriteAssets(text.slice(end), relative);
  if (data.lab && data.level) {
    body = formatLab(body, locale, { meta: labMeta(universe, data, t), file: `labs/${locale}/${relative}` });
  } else {
    body = formatPage(body, locale);
    if (relative === "index.md") body = formatHome(body, t);
  }
  return head + body;
}

function holdersTable(universe, records, t) {
  const rows = [];
  for (const record of records) {
    for (const [level, award] of Object.entries(record.levels || {})) {
      rows.push({ login: record.login, level: Number(level), date: award.date });
    }
  }
  rows.sort((a, b) => b.date.localeCompare(a.date) || a.login.localeCompare(b.login));
  if (rows.length === 0) return t.holders_none;
  const badgeOf = (level) => universe.levels.find((l) => l.level === level).badge;
  return [
    `| ${t.holders_columns.join(" | ")} |`,
    "|:--|:--|:--|",
    ...rows.map((row) => `| [${row.login}](holders/${row.login}.md) | ${badgeOf(row.level)} | ${row.date} |`),
  ].join("\n");
}

export function linkedinUrl(universe, record, level, award) {
  const badge = universe.levels.find((l) => l.level === level).badge;
  const [year, month] = award.date.split("-");
  const params = new URLSearchParams({
    startTask: "CERTIFICATION_NAME",
    name: badge,
    organizationName: universe.course.issuer,
    issueYear: year,
    issueMonth: String(Number(month)),
    certUrl: `${universe.course.site}holders/${record.login}/`,
    certId: `${record.login}-level-${level}`,
  });
  return `https://www.linkedin.com/profile/add?${params}`;
}

function holderPage(universe, record, t) {
  const parts = ["---", `title: "${record.login}"`, "---", "", `# ${record.login}`, ""];
  for (const [levelKey, award] of Object.entries(record.levels || {}).sort()) {
    const level = Number(levelKey);
    const badge = universe.levels.find((l) => l.level === level).badge;
    parts.push(
      `## ${format(t.holder_title, { badge })}`,
      "",
      `![${badge}](../assets/badges/level-${level}.svg){ width="120" }`,
      "",
      format(t.holder_text, { login: record.login, badge, date: award.date }),
      "",
      `[${t.holder_audit}](${award.audit}) · [${t.holder_linkedin}](${linkedinUrl(universe, record, level, award)})`,
      "",
    );
  }
  return parts.join("\n");
}

function staleNotice(t, relative, siteUrl) {
  const english = `${siteUrl}${relative.replace(/\.md$/, "/").replace(/(^|\/)index\/$/, "$1")}`;
  return `!!! note\n    ${t.stale} [${t.read_english}](${english})\n\n`;
}

export function prepareLocale(universe, siteConfig, locale, records, stale) {
  const t = siteConfig.i18n[locale];
  const source = path.join(ROOT, "labs", locale);
  const root = path.join(WORK, locale);
  const docs = path.join(root, "docs");
  fs.rmSync(root, { recursive: true, force: true });
  for (const file of listFiles(source, (f) => f.endsWith(".md"))) {
    const relative = toPosix(path.relative(source, file));
    const target = path.join(docs, relative);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    let text = fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n");
    if (stale.has(`labs/${locale}/${relative}`)) {
      const end = text.indexOf("\n---\n", 4) + 5;
      const h1 = text.indexOf("\n", text.indexOf("# ", end)) + 1;
      text = `${text.slice(0, h1)}\n${staleNotice(t, relative, siteConfig.site_url)}${text.slice(h1)}`;
    }
    text = text.replace("<!-- levels-table -->", levelsTable(universe, t)).replace("<!-- badge-holders -->", holdersTable(universe, records, t));
    fs.writeFileSync(target, formatSource(universe, locale, t, relative, text));
  }
  for (const level of universe.levels) {
    fs.writeFileSync(path.join(docs, level.slug, "index.md"), levelPage(universe, level, locale, t, docs));
  }
  fs.mkdirSync(path.join(docs, "holders"), { recursive: true });
  for (const record of records) {
    fs.writeFileSync(path.join(docs, "holders", `${record.login}.md`), holderPage(universe, record, t));
  }
  fs.mkdirSync(path.join(docs, "assets", "badges"), { recursive: true });
  for (const level of universe.levels) {
    fs.writeFileSync(path.join(docs, "assets", "badges", `level-${level.level}.svg`), badgeSvg(level.level, level.badge, universe.course.issuer));
  }

  const { i18n, ...base } = siteConfig;
  const localeUrl = (l) => (l === universe.course.defaultLocale ? siteConfig.site_url : `${siteConfig.site_url}${l}/`);
  const config = {
    ...base,
    site_url: localeUrl(locale),
    docs_dir: "docs",
    site_dir: "site",
    edit_uri: `${base.edit_uri}${locale}/`,
    theme: { ...base.theme, language: locale, custom_dir: "overrides" },
    extra: {
      ...base.extra,
      comments_title: t.comments,
      // The "work in progress" banner above the header (site-theme/overrides/main.html), until the course is released
      wip_banner: t.wip_banner,
      // The links of the header, as on megalinter.io (site-theme/overrides/partials/header.html)
      header_links: [
        ...universe.levels.map((level) => ({ name: `${t.level} ${level.level}`, link: `${level.slug}/` })),
        { name: pageTitle(path.join(source, "badges.md")), link: "badges/" },
        { name: pageTitle(path.join(source, "help.md")), link: "help/" },
        { name: "MegaLinter", link: "https://megalinter.io/beta/", external: true },
      ],
      alternate: universe.course.locales.map((l) => ({ name: siteConfig.i18n[l].language_name, link: localeUrl(l), lang: l })),
    },
    nav: [
      "index.md",
      ...universe.levels.map((level) => ({
        [`${level.level} - ${t.levels[level.level]}`]: [`${level.slug}/index.md`, ...level.labs.map((lab) => `${level.slug}/${lab.slug}.md`)],
      })),
      "badges.md",
      "help.md",
    ],
  };
  // The templates of the theme, then its stylesheets, scripts, fonts and pictures, served under theme/
  fs.cpSync(path.join(ROOT, "site-theme", "overrides"), path.join(root, "overrides"), { recursive: true });
  fs.cpSync(path.join(ROOT, "site-theme", "assets"), path.join(docs, "theme"), { recursive: true });
  fs.writeFileSync(path.join(docs, "theme", "stylesheets", "pills.css"), pillCss());
  // The screenshots of the labs, shared by every locale: the annotated copies only, not the raw captures
  // (web/, agent/) nor their specs, which the screenshot tools read (scripts/build/annotate.mjs)
  const assets = path.join(ROOT, "labs", "_assets");
  const published = (source) => {
    const relative = toPosix(path.relative(assets, source));
    return !/^(web|agent)(\/|$)/.test(relative) && !/(^|\/)[^/]*\.json$/.test(relative);
  };
  if (fs.existsSync(assets)) fs.cpSync(assets, path.join(docs, "_assets"), { recursive: true, filter: published });
  fs.writeFileSync(path.join(root, "mkdocs.yml"), YAML.stringify(config));
  return root;
}

export function buildSite({ zensical = "zensical", out = path.join(ROOT, "site"), locales } = {}) {
  const universe = readUniverse();
  const siteConfig = YAML.parse(fs.readFileSync(path.join(ROOT, "course-site.yml"), "utf8"));
  const records = readRecords();
  const stale = new Set(
    translationStatus(universe)
      .filter((s) => s.status === "stale")
      .map((s) => s.file),
  );
  fs.rmSync(out, { recursive: true, force: true });
  for (const locale of locales || universe.course.locales) {
    const root = prepareLocale(universe, siteConfig, locale, records, stale);
    const [command, ...prefix] = zensical.split(" ");
    execFileSync(command, [...prefix, "build", "--clean", "--config-file", path.join(root, "mkdocs.yml")], { stdio: "inherit", cwd: root });
    const built = path.join(root, "site");
    const pages = listFiles(built, (f) => f.endsWith(".html")).length;
    if (pages < universe.levels.reduce((sum, level) => sum + level.labs.length, 0)) {
      throw new Error(`${locale}: Zensical built ${pages} pages only`);
    }
    fs.cpSync(built, locale === universe.course.defaultLocale ? out : path.join(out, locale), { recursive: true });
    console.log(`${locale}: ${pages} pages`);
  }
}

if (isMain(import.meta.url)) {
  const args = parseArgs(process.argv.slice(2));
  buildSite({ zensical: args.zensical || "zensical", out: args.out ? path.resolve(args.out) : undefined, locales: args.locales?.split(",") });
}
