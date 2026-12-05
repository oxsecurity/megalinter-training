#!/usr/bin/env node
// Checks the links of every course page: relative links resolve to a page of the same locale, and
// megalinter.io links name an existing documentation page. With the megalinter repository cloned next
// to this one, the pages are read from ../megalinter/docs; without it, megalinter.io is asked.
// Also checks the docs slugs listed in depends_on.docs.
import fs from "node:fs";
import path from "node:path";
import { ROOT, isMain, listFiles, readUniverse, splitFrontMatter, toPosix } from "../lib/util.mjs";

const LINK = /\[[^\]]*\]\(([^)\s]+)\)/g;
// The local docs folder is the development (beta) documentation: a page that exists there may not be
// released yet, and /latest/ then answers 404 to the learner. Link pages new in v11 with /beta/ until the
// v11 release (agentic-engineering, install-native)
const MEGALINTER_DOC = /^https:\/\/megalinter\.io\/(latest|beta)\/([^#?]*)/;

function docsFolder() {
  const folder = path.resolve(ROOT, "..", "megalinter", "docs");
  return fs.existsSync(folder) ? folder : null;
}

async function docExists(slug, folder, cache, channel = "latest") {
  const clean = slug.replace(/\/$/, "");
  if (clean === "") return true;
  if (cache.has(`${channel}/${clean}`)) return cache.get(`${channel}/${clean}`);
  let exists;
  if (folder) {
    exists = fs.existsSync(path.join(folder, `${clean}.md`)) || fs.existsSync(path.join(folder, clean, "index.md"));
  } else {
    const response = await fetch(`https://megalinter.io/${channel}/${clean}/`, { method: "HEAD" });
    exists = response.ok;
  }
  cache.set(`${channel}/${clean}`, exists);
  return exists;
}

export async function checkLinks() {
  const universe = readUniverse();
  const folder = docsFolder();
  const cache = new Map();
  const errors = [];
  for (const locale of universe.course.locales) {
    const base = path.join(ROOT, "labs", locale);
    for (const file of listFiles(base, (f) => f.endsWith(".md"))) {
      const relativeFile = toPosix(path.relative(ROOT, file));
      const text = fs.readFileSync(file, "utf8");
      const { data, body } = splitFrontMatter(text);
      for (const slug of data.depends_on?.docs || []) {
        if (!(await docExists(slug, folder, cache))) errors.push(`${relativeFile}: depends_on.docs "${slug}" is not a MegaLinter documentation page`);
      }
      for (const match of body.matchAll(LINK)) {
        const target = match[1];
        const doc = MEGALINTER_DOC.exec(target);
        if (doc) {
          if (!(await docExists(doc[2], folder, cache, doc[1]))) errors.push(`${relativeFile}: ${target} is not a MegaLinter documentation page`);
        } else if (!/^[a-z]+:/.test(target) && !target.startsWith("#")) {
          const resolved = path.resolve(path.dirname(file), target.split("#")[0]);
          if (!fs.existsSync(resolved)) errors.push(`${relativeFile}: ${target} does not exist`);
        }
      }
    }
  }
  return errors;
}

if (isMain(import.meta.url)) {
  const errors = await checkLinks();
  for (const error of errors) console.error(`::error::${error}`);
  if (errors.length > 0) process.exit(1);
  console.log("Every link resolves");
}
