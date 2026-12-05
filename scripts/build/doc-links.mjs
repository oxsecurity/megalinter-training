#!/usr/bin/env node
// Writes the course blocks of the MegaLinter documentation, in the megalinter repository cloned next to
// this one (or --megalinter <path>):
// - docs/training.md, between <!-- training-showcase:start --> and <!-- training-showcase:end -->: the levels
// - any docs page holding <!-- training-links:start --> and <!-- training-links:end -->: "Learn by doing",
//   the labs whose depends_on.docs names that page. Pages opt in by holding the markers.
// --check: fails when a block is not the one the course produces (nothing is written).
import fs from "node:fs";
import path from "node:path";
import { ROOT, allLabs, fail, isMain, listFiles, parseArgs, readUniverse, splitFrontMatter } from "../lib/util.mjs";

function pad(rows) {
  const widths = rows[0].map((_, column) => Math.max(...rows.filter((row) => row !== null).map((row) => row[column].length)));
  return rows.map((row, index) =>
    index === 1
      ? `|${widths.map((width, column) => (column === 1 ? `${"-".repeat(width + 1)}:` : `:${"-".repeat(width + 1)}`)).join("|")}|`
      : `| ${row.map((cell, column) => (column === 1 ? cell.padStart(widths[column]) : cell.padEnd(widths[column]))).join(" | ")} |`,
  );
}

export function showcase(universe) {
  const header = ["Level", "Labs", "Time", "You learn to", "Badge"];
  const rows = universe.levels.map((level) => [`**${level.level}. ${level.title}**`, String(level.labs.length), level.duration, level.learn, level.badge]);
  return ["", ...pad([header, header, ...rows]), ""].join("\n");
}

export function learnByDoing(universe, slug) {
  const labs = allLabs(universe).filter((lab) => {
    const { data } = splitFrontMatter(fs.readFileSync(path.join(ROOT, "labs", "en", lab.file), "utf8"));
    return (data.depends_on?.docs || []).includes(slug);
  });
  if (labs.length === 0) return null;
  const site = universe.course.site;
  return [
    "",
    '!!! tip "Learn by doing"',
    "",
    "    Practice this in the free [MegaLinter training](training.md):",
    "",
    ...labs.map((lab) => `    - [Lab ${lab.number} - ${lab.title}](${site}${lab.file.replace(/\.md$/, "/")})`),
    "",
  ].join("\n");
}

function replaceBlock(text, name, content) {
  const pattern = new RegExp(`(<!-- ${name}:start -->)[\\s\\S]*?(<!-- ${name}:end -->)`);
  return pattern.test(text) ? text.replace(pattern, `$1\n${content}\n$2`) : null;
}

export function docLinks({ megalinter, check = false }) {
  const universe = readUniverse();
  const docs = path.join(megalinter, "docs");
  if (!fs.existsSync(docs)) fail(`${docs} not found: clone oxsecurity/megalinter next to this repository, or pass --megalinter <path>`);
  const changes = [];
  const apply = (file, updated) => {
    const current = fs.readFileSync(file, "utf8");
    if (updated !== null && updated !== current) {
      changes.push(path.relative(megalinter, file));
      if (!check) fs.writeFileSync(file, updated);
    }
  };
  const trainingPage = path.join(docs, "training.md");
  if (fs.existsSync(trainingPage)) {
    apply(trainingPage, replaceBlock(fs.readFileSync(trainingPage, "utf8"), "training-showcase", showcase(universe)));
  } else {
    console.log("::warning::docs/training.md is not in this MegaLinter version yet: no levels block to check");
  }
  for (const file of listFiles(docs, (f) => f.endsWith(".md"))) {
    const text = fs.readFileSync(file, "utf8");
    if (!text.includes("<!-- training-links:start -->")) continue;
    const slug = path.relative(docs, file).replace(/\\/g, "/").replace(/\.md$/, "");
    apply(file, replaceBlock(text, "training-links", learnByDoing(universe, slug) || ""));
  }
  return changes;
}

if (isMain(import.meta.url)) {
  const args = parseArgs(process.argv.slice(2));
  const megalinter = path.resolve(args.megalinter || path.join(ROOT, "..", "megalinter"));
  const changes = docLinks({ megalinter, check: Boolean(args.check) });
  if (args.check && changes.length > 0) {
    console.error(`::error::Outdated course blocks in the MegaLinter documentation: ${changes.join(", ")}. Run node scripts/build/doc-links.mjs`);
    process.exit(1);
  }
  console.log(changes.length > 0 ? `${args.check ? "Outdated" : "Updated"}: ${changes.join(", ")}` : "The MegaLinter documentation blocks are up to date");
}
