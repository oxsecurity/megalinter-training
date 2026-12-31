#!/usr/bin/env node
// Checks that the pills drawn on the screenshots and the pills the labs cite are the same pills.
//
//   node scripts/verify/check-pills.mjs
//
// A screenshot carries numbered pills, and the step that shows it cites those numbers in bold: **(3)**
// or **Create fork (3)**. The two drift apart silently: nothing fails when a lab says (3) over a picture
// with two pills, or when a pill nobody mentions stays on a picture after a rewrite. For every step of
// every lab, in every locale (a translation must carry the numbers over untouched), this compares the
// pills of its pictures (labs/_assets/annotations.json) with the numbers its text cites. A step is a
// heading and what follows, down to the next heading; the blocks of a step (#### Do, Why, You should
// now see) are parts of it, since a "You should now see" often cites the picture its "Do" shows.
//
// It also fails on a pill drawn outside its picture, on a lab pointing at a raw capture instead of its
// annotated copy, on a picture no lab uses, and on a "screenshots:" front matter that is not the list of
// the pictures the lab shows.
import fs from "node:fs";
import path from "node:path";
import { LAB_WORDS } from "../build/lab-blocks.mjs";
import { annotatedName, readSpec } from "../build/annotate.mjs";
import { ROOT, isMain, listFiles, splitFrontMatter, toPosix } from "../lib/util.mjs";

const LABS = path.join(ROOT, "labs");
const IMAGE = /!\[[^\]]*\]\(([^)\s]+\.png)\)/g;
const CITED = /\*\*[^*\n]*?\((\d{1,2})\)[^*\n]*?\*\*/g;

export function checkPills() {
  const pillsByFile = new Map();
  const outside = [];
  for (const [key, entry] of Object.entries(readSpec().images || {})) {
    for (const pill of entry.pills || []) {
      if (pill.x < 0 || pill.y < 0 || pill.x >= 100 || pill.y >= 100) {
        outside.push(`labs/_assets/annotations.json: pill ${pill.n} of ${key} is outside the picture (x ${pill.x} %, y ${pill.y} %)`);
      }
    }
    pillsByFile.set(
      annotatedName(key),
      (entry.pills || []).map((pill) => Number(pill.n)),
    );
  }
  const problems = [...outside];
  const referenced = new Set();
  let checked = 0;
  const locales = fs.readdirSync(LABS, { withFileTypes: true }).filter((entry) => entry.isDirectory() && !entry.name.startsWith("_"));
  for (const locale of locales) {
    const words = LAB_WORDS[locale.name];
    const parts = new Set(words ? [words.do, words.why, words.see] : []);
    for (const file of listFiles(path.join(LABS, locale.name), (f) => f.endsWith(".md"))) {
      const rel = toPosix(path.relative(ROOT, file));
      const { data, body } = splitFrontMatter(fs.readFileSync(file, "utf8"));
      const lines = body.split("\n");
      const bounds = [];
      lines.forEach((line, index) => {
        const heading = /^(#{2,4}) (.*?)\s*$/.exec(line);
        if (heading && !(heading[1] === "####" && parts.has(heading[2]))) bounds.push(index);
      });
      bounds.push(lines.length);
      const shown = [];
      for (let b = 0; b < bounds.length - 1; b++) {
        const block = lines.slice(bounds[b], bounds[b + 1]).join("\n");
        const title = lines[bounds[b]].replace(/^#+ /, "");
        const images = [...block.matchAll(IMAGE)].map((match) => match[1]);
        const cited = new Set([...block.matchAll(CITED)].map((match) => Number(match[1])));
        const drawn = new Set();
        for (const target of images) {
          if (!target.includes("_assets/annotated/")) {
            problems.push(`${rel} "${title}": ${target} is a raw capture, use its copy under _assets/annotated/`);
            continue;
          }
          const name = target.split("_assets/annotated/")[1];
          shown.push(`annotated/${name.replace(/\.png$/, "")}`);
          referenced.add(name);
          checked++;
          const pills = pillsByFile.get(name);
          if (!pills) {
            problems.push(`${rel} "${title}": ${name} has no entry in labs/_assets/annotations.json`);
            continue;
          }
          pills.forEach((n) => drawn.add(n));
        }
        const invented = [...cited].filter((n) => !drawn.has(n)).sort((x, y) => x - y);
        const silent = [...drawn].filter((n) => !cited.has(n)).sort((x, y) => x - y);
        if (invented.length > 0) problems.push(`${rel} "${title}": cites (${invented.join("), (")}), which no picture of the step carries`);
        if (silent.length > 0) problems.push(`${rel} "${title}": its pictures carry pill(s) ${silent.join(", ")}, which the step never cites`);
      }
      const declared = Array.isArray(data.screenshots) ? data.screenshots : [];
      const unique = [...new Set(shown)];
      if (JSON.stringify(declared) !== JSON.stringify(unique)) {
        problems.push(`${rel}: front matter "screenshots" is [${declared.join(", ")}], the lab shows [${unique.join(", ")}] in this order`);
      }
    }
  }
  const orphans = [...pillsByFile.keys()].filter((name) => !referenced.has(name));
  orphans.forEach((name) => problems.push(`labs/_assets/annotated/${name}: no lab shows it`));
  return { problems, checked, images: pillsByFile.size };
}

if (isMain(import.meta.url)) {
  const { problems, checked, images } = checkPills();
  for (const problem of problems) console.error(`::error::${problem}`);
  if (problems.length > 0) process.exit(1);
  console.log(`${checked} picture reference(s) checked against ${images} annotated picture(s): every lab cites exactly the pills its pictures carry`);
}
