#!/usr/bin/env node
// Reports the translated pages that are missing (error) or older than their English page (warning:
// a translation may lag behind an English fix for a while, the site then shows the English notice).
import fs from "node:fs";
import { sourceHash } from "../build/universe.mjs";
import { isMain, readUniverse, splitFrontMatter, translationPairs } from "../lib/util.mjs";

export function translationStatus(universe = readUniverse()) {
  return translationPairs(universe).map(({ english, translated, target }) => {
    if (!fs.existsSync(translated)) return { file: target, status: "missing" };
    const { data } = splitFrontMatter(fs.readFileSync(translated, "utf8"));
    return { file: target, status: data.source_rev === sourceHash(fs.readFileSync(english, "utf8")) ? "current" : "stale" };
  });
}

if (isMain(import.meta.url)) {
  const status = translationStatus();
  const missing = status.filter((s) => s.status === "missing");
  for (const s of status.filter((s) => s.status === "stale")) {
    console.log(`::warning file=${s.file}::older than its English page: translate the change, then run node scripts/i18n/stamp-source-rev.mjs ${s.file}`);
  }
  for (const s of missing) console.error(`::error file=${s.file}::missing translation`);
  if (missing.length > 0) process.exit(1);
  console.log(`${status.length} translated pages, ${status.filter((s) => s.status === "current").length} current`);
}
