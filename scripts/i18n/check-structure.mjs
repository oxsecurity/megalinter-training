#!/usr/bin/env node
// Checks every translated page keeps the structure of its English page: the same headings at the same
// levels, code blocks, details blocks, list items, table rows and HTML comments, and the same
// non-text front matter. The text itself is not compared: English is the reference, translations
// are made by agents locally and reviewed in the Pull Request.
import fs from "node:fs";
import { fences, headings } from "../lib/lab-template.mjs";
import { isMain, splitFrontMatter, translationPairs } from "../lib/util.mjs";

const KEPT_FRONT_MATTER = ["id", "level", "lab", "depends_on", "screenshots"];

export function shape(text) {
  const { data, body } = splitFrontMatter(text);
  const lines = body.split("\n");
  let fence = false;
  const counts = { bullets: 0, numbered: 0, tableRows: 0, details: 0 };
  for (const line of lines) {
    if (/^\s*(```|~~~)/.test(line)) {
      fence = !fence;
      continue;
    }
    if (fence) continue;
    if (/^\s*[-*] /.test(line)) counts.bullets++;
    if (/^\s*\d+\. /.test(line)) counts.numbered++;
    if (/^\s*\|/.test(line)) counts.tableRows++;
    if (/<details/.test(line)) counts.details++;
  }
  return {
    frontMatter: JSON.stringify(Object.fromEntries(KEPT_FRONT_MATTER.map((key) => [key, data[key]]))),
    headings: headings(body)
      .map((h) => h.level)
      .join(""),
    fences: fences(body)
      .map((f) => `${f.indent}:${f.content.length > 0 ? "x" : ""}`)
      .join(","),
    comments: (body.match(/<!--[\s\S]*?-->/g) || []).join("|"),
    ...counts,
  };
}

export function compare(source, translated) {
  const a = shape(source);
  const b = shape(translated);
  return Object.keys(a)
    .filter((key) => a[key] !== b[key])
    .map((key) => `${key} differs (English: ${a[key]}, translation: ${b[key]})`);
}

if (isMain(import.meta.url)) {
  let count = 0;
  for (const { english, translated, target } of translationPairs()) {
    if (!fs.existsSync(translated)) continue;
    for (const error of compare(fs.readFileSync(english, "utf8"), fs.readFileSync(translated, "utf8"))) {
      console.error(`::error file=${target}::${error}`);
      count++;
    }
  }
  if (count > 0) process.exit(1);
  console.log("Every translation keeps the structure of its English page");
}
