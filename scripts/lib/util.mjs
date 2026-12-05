import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import YAML from "yaml";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");

export function readJson(file) {
  return JSON.parse(fs.readFileSync(path.join(ROOT, file), "utf8"));
}

export function readUniverse() {
  return readJson("training-universe.json");
}

export function allLabs(universe = readUniverse()) {
  const labs = [];
  for (const level of universe.levels) {
    for (const lab of level.labs) {
      labs.push({
        ...lab,
        level: level.level,
        levelSlug: level.slug,
        number: `${level.level}.${lab.lab}`,
        id: `lab-${level.level}-${lab.lab}`,
        file: `${level.slug}/${lab.slug}.md`,
      });
    }
  }
  return labs;
}

export function findLab(number, universe = readUniverse()) {
  return allLabs(universe).find((lab) => lab.number === String(number));
}

export function splitFrontMatter(text) {
  const normalized = text.replace(/\r\n/g, "\n");
  if (!normalized.startsWith("---\n")) {
    return { data: {}, body: normalized, raw: "" };
  }
  const end = normalized.indexOf("\n---\n", 4);
  if (end < 0) {
    return { data: {}, body: normalized, raw: "" };
  }
  const raw = normalized.slice(4, end);
  return { data: YAML.parse(raw) || {}, body: normalized.slice(end + 5), raw };
}

export function listFiles(dir, filter = () => true) {
  const out = [];
  if (!fs.existsSync(dir)) {
    return out;
  }
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...listFiles(full, filter));
    } else if (filter(full)) {
      out.push(full);
    }
  }
  return out.sort();
}

export function toPosix(file) {
  return file.split(path.sep).join("/");
}

export function labFilePath(locale, lab) {
  return path.join(ROOT, "labs", locale, lab.file);
}

export function copyLayer(layer, target) {
  const source = path.join(ROOT, "scripts", "start-states", ...layer.split("/"), "files");
  const written = [];
  for (const file of listFiles(source)) {
    const relative = path.relative(source, file);
    const destination = path.join(target, relative);
    fs.mkdirSync(path.dirname(destination), { recursive: true });
    fs.copyFileSync(file, destination);
    written.push(toPosix(relative));
  }
  return written;
}

export function fail(message) {
  console.error(message);
  process.exit(1);
}

export function parseArgs(argv) {
  const args = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const value = argv[i];
    if (value.startsWith("--")) {
      // Splits on the first "=" only: a value may hold "=" (a URL query)
      const option = value.slice(2);
      const equals = option.indexOf("=");
      const key = equals < 0 ? option : option.slice(0, equals);
      const inline = equals < 0 ? undefined : option.slice(equals + 1);
      if (inline !== undefined) {
        args[key] = inline;
      } else if (i + 1 < argv.length && !argv[i + 1].startsWith("--")) {
        args[key] = argv[++i];
      } else {
        args[key] = true;
      }
    } else {
      args._.push(value);
    }
  }
  return args;
}

// Every English page with its translation in each other locale ({ locale, english, translated, target })
export function translationPairs(universe = readUniverse()) {
  const english = path.join(ROOT, "labs", "en");
  const pairs = [];
  for (const locale of universe.course.locales.filter((l) => l !== "en")) {
    for (const file of listFiles(english, (f) => f.endsWith(".md"))) {
      const translated = path.join(ROOT, "labs", locale, path.relative(english, file));
      pairs.push({ locale, english: file, translated, target: toPosix(path.relative(ROOT, translated)) });
    }
  }
  return pairs;
}

export function isMain(moduleUrl) {
  return Boolean(process.argv[1]) && path.resolve(fileURLToPath(moduleUrl)) === path.resolve(process.argv[1]);
}
