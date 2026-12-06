#!/usr/bin/env node
// Records in a translated page which version of its English page it translates: source_rev is a hash
// of the English file. Run it after translating or reviewing a translation.
// Usage: node scripts/i18n/stamp-source-rev.mjs [labs/fr/path.md ...]   (default: every translated page)
import fs from "node:fs";
import path from "node:path";
import { sourceHash } from "../build/universe.mjs";
import { ROOT, isMain, listFiles, readUniverse, toPosix } from "../lib/util.mjs";

export function stamp(file) {
  const relative = toPosix(path.relative(ROOT, path.resolve(file)));
  const match = /^labs\/([a-z]{2})\/(.+)$/.exec(relative);
  if (!match || match[1] === "en") throw new Error(`${relative} is not a translated page`);
  const english = path.join(ROOT, "labs", "en", match[2]);
  const hash = sourceHash(fs.readFileSync(english, "utf8"));
  const text = fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n");
  const end = text.indexOf("\n---\n", 4);
  if (!text.startsWith("---\n") || end < 0) throw new Error(`${relative} has no front matter: copy the one of its English page first`);
  let front = text.slice(4, end).replace(/^source_rev: .*\n?/m, "");
  // Quoted: a hash such as 3524079180e4 is a number in YAML, and never equals the hash again
  front = `${front.replace(/\n$/, "")}\nsource_rev: "${hash}"`;
  fs.writeFileSync(file, `---\n${front}${text.slice(end)}`);
  return { file: relative, hash };
}

if (isMain(import.meta.url)) {
  const universe = readUniverse();
  const files = process.argv.slice(2);
  const targets =
    files.length > 0
      ? files
      : universe.course.locales.filter((l) => l !== "en").flatMap((locale) => listFiles(path.join(ROOT, "labs", locale), (f) => f.endsWith(".md")));
  for (const file of targets) {
    const { file: relative, hash } = stamp(file);
    console.log(`${relative}: source_rev ${hash}`);
  }
}
