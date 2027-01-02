import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pullOfBranch } from "../lib/github.mjs";
import { CONFIG_FILES } from "../lib/megalinter-config.mjs";
import { layerPath, listFiles, ROOT } from "../lib/util.mjs";
import { forkFromCwd, learner } from "./context.mjs";

// Commits through the API, so the learner's working copy is never touched
async function commitFiles(gh, owner, name, branch, files, message, author) {
  const main = await gh.request(`/repos/${owner}/${name}/git/ref/heads/main`, { allow404: false });
  const baseCommit = await gh.request(`/repos/${owner}/${name}/git/commits/${main.object.sha}`, { allow404: false });
  const tree = [];
  for (const [filePath, content] of Object.entries(files)) {
    const blob = await gh.request(`/repos/${owner}/${name}/git/blobs`, {
      method: "POST",
      body: { content: Buffer.from(content).toString("base64"), encoding: "base64" },
      allow404: false,
    });
    tree.push({ path: filePath, mode: filePath.endsWith(".sh") ? "100755" : "100644", type: "blob", sha: blob.sha });
  }
  const newTree = await gh.request(`/repos/${owner}/${name}/git/trees`, { method: "POST", body: { base_tree: baseCommit.tree.sha, tree }, allow404: false });
  const date = new Date().toISOString();
  const commit = await gh.request(`/repos/${owner}/${name}/git/commits`, {
    method: "POST",
    body: { message, tree: newTree.sha, parents: [main.object.sha], author: { ...author, date } },
    allow404: false,
  });
  const existing = await gh.request(`/repos/${owner}/${name}/git/ref/heads/${branch}`);
  if (existing) {
    await gh.request(`/repos/${owner}/${name}/git/refs/heads/${branch}`, { method: "PATCH", body: { sha: commit.sha, force: true }, allow404: false });
  } else {
    await gh.request(`/repos/${owner}/${name}/git/refs`, { method: "POST", body: { ref: `refs/heads/${branch}`, sha: commit.sha }, allow404: false });
  }
}

export function layerFiles(layer) {
  const source = path.join(ROOT, "scripts", "start-states", ...layer.split("/"), "files");
  const files = {};
  for (const file of listFiles(source)) {
    files[layerPath(path.relative(source, file))] = fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n");
  }
  return files;
}

// The files a layer was written on top of: the layers below it in the start state it ends
export function baseFiles(universe, layer) {
  const state = universe.startStates.find((item) => item.layers[item.layers.length - 1] === layer);
  return Object.assign({}, ...(state ? state.layers.slice(0, -1).map(layerFiles) : []));
}

const packageName = (line) => {
  const match = line.replace(/#.*$/, "").match(/^\s*([A-Za-z0-9][A-Za-z0-9._-]*)/);
  return match ? match[1].toLowerCase().replace(/[-_.]+/g, "-") : null;
};

// Three-way merge of a pip requirements file, one package per line: the teammate's change to a package
// applies only where the learner left it as it was; a pin the learner changed or added stays. A package the
// learner removed comes back: nothing used requests in Level 1, and the teammate's client imports it
export function mergeRequirements(base, ours, theirs) {
  const index = (text) => {
    const map = new Map();
    for (const line of (text || "").split("\n")) {
      const name = packageName(line);
      if (name) {
        map.set(name, line.trim());
      }
    }
    return map;
  };
  const [b, o, t] = [index(base), index(ours), index(theirs)];
  const lines = [];
  for (const line of ours ? ours.replace(/\n$/, "").split("\n") : []) {
    const name = packageName(line);
    if (!name || o.get(name) !== b.get(name)) {
      lines.push(line);
    } else if (t.has(name)) {
      lines.push(t.get(name));
    }
  }
  for (const [name, line] of t) {
    if (!o.has(name)) {
      lines.push(line);
    }
  }
  return `${lines.join("\n")}\n`;
}

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const isObject = (value) => value !== null && typeof value === "object" && !Array.isArray(value);

// Three-way merge of JSON values (package.json, package-lock.json): the learner wins a key both changed
export function mergeJsonValues(base, ours, theirs) {
  if (same(theirs, base)) {
    return ours;
  }
  if (same(ours, base) || same(ours, theirs)) {
    return theirs;
  }
  if (!isObject(ours) || !isObject(theirs)) {
    return ours;
  }
  const result = {};
  for (const key of [...new Set([...Object.keys(ours), ...Object.keys(theirs)])]) {
    const value = mergeJsonValues(isObject(base) ? base[key] : undefined, ours[key], theirs[key]);
    if (value !== undefined) {
      result[key] = value;
    }
  }
  return result;
}

// Three-way merge of any other text file, the learner's side winning a conflicting hunk
function mergeText(base, ours, theirs) {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), "megalinter-training-"));
  try {
    const paths = Object.entries({ ours, base, theirs }).map(([name, text]) => {
      const file = path.join(folder, name);
      fs.writeFileSync(file, text);
      return file;
    });
    return execFileSync("git", ["merge-file", "-p", "--ours", ...paths], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
  } finally {
    fs.rmSync(folder, { recursive: true, force: true });
  }
}

// What the teammate's commit writes in a file of the learner's main, or null to leave it as it is.
// base: the file as the course shipped it, ours: the learner's main, theirs: the teammate's layer
export function mergeLayerFile(filePath, base, ours, theirs) {
  ours = ours === null || ours === undefined ? null : ours.replace(/\r\n/g, "\n");
  if (ours === null || ours === base) {
    return ours === theirs ? null : theirs;
  }
  if (theirs === (base ?? null) || ours === theirs) {
    return null;
  }
  let merged;
  if (/(^|\/)requirements[^/]*\.txt$/.test(filePath)) {
    merged = mergeRequirements(base || "", ours, theirs);
  } else if (/\.json$/.test(filePath)) {
    try {
      const parse = (text) => (text ? JSON.parse(text) : undefined);
      merged = `${JSON.stringify(mergeJsonValues(parse(base), parse(ours), parse(theirs)), null, 2)}\n`;
    } catch {
      merged = mergeText(base || "", ours, theirs);
    }
  } else {
    merged = mergeText(base || "", ours, theirs);
  }
  return merged === ours ? null : merged;
}

// The teammate's layer applied as a patch on the learner's main: files the course added are written,
// files the learner changed since the start keep the learner's changes (a dependency pin, a fix...)
export async function teammateFiles(universe, layer, readMain) {
  const base = baseFiles(universe, layer);
  const files = {};
  for (const [filePath, theirs] of Object.entries(layerFiles(layer))) {
    const content = mergeLayerFile(filePath, base[filePath] ?? null, await readMain(filePath), theirs);
    if (content !== null) {
      files[filePath] = content;
    }
  }
  return files;
}

// Lab 2.12: a teammate "speeds up" the CI. One setting is right, two break the setup in ways an agent must
// diagnose: a remote configuration that does not exist (loud), a configuration file never committed (silent)
export function breakConfig(text, login) {
  // A key set twice is invalid YAML: the ruff setting replaces the learner's own
  const lines = text
    .replace(/\r\n/g, "\n")
    .split("\n")
    .filter((line) => !/^(PYTHON_RUFF_CONFIG_FILE|LINTER_TIMEOUT_SECONDS)\s*:/.test(line));
  const extendsIndex = lines.findIndex((line) => /^EXTENDS\s*:/.test(line));
  const wrongUrl = `https://raw.githubusercontent.com/${login}/megalinter-training/main/.github/mega-linter-fast.yml`;
  if (extendsIndex >= 0) {
    let end = extendsIndex + 1;
    // List items may be indented or not ("EXTENDS:\n- url" is valid YAML too)
    while (end < lines.length && /^\s*-(\s|$)/.test(lines[end])) {
      end++;
    }
    lines.splice(extendsIndex, end - extendsIndex, `EXTENDS: ${wrongUrl}`);
  } else {
    // Below the "---" the installer writes: above it, the file holds two YAML documents, a third cause nobody planned
    lines.splice(lines.findIndex((line) => /^---\s*$/.test(line)) + 1, 0, `EXTENDS: ${wrongUrl}`);
  }
  lines.push("", "# Faster: no linter holds the CI for more than 3 minutes", "LINTER_TIMEOUT_SECONDS: 180", "# Faster: a lighter ruff configuration for the CI", "PYTHON_RUFF_CONFIG_FILE: .ruff-ci.toml", "");
  return lines.join("\n");
}

export async function teammate(args) {
  const { gh, login, universe } = await learner();
  const lab = args._[1];
  const spec = universe.teammates[lab];
  if (!spec) {
    throw new Error(`No teammate pull request for Lab ${lab}. Labs with one: ${Object.keys(universe.teammates).join(", ")}`);
  }
  const fork = forkFromCwd(universe) || { owner: login, name: "megalinter-training" };
  const character = universe.story.characters.find((item) => item.id === spec.character);
  const author = { name: `${character.name} (Patchwork team, fictional)`, email: `${character.id}@patchwork.invalid` };

  const existing = pullOfBranch(await gh.pulls(fork.owner, fork.name, "all"), spec.branch);
  if (existing?.merged_at) {
    console.log(`${character.name}'s pull request is already merged: ${existing.html_url}`);
    return 0;
  }
  if (existing) {
    console.log(`${character.name}'s pull request is already open: ${existing.html_url}`);
    return 0;
  }

  let files;
  if (spec.layer) {
    files = await teammateFiles(universe, spec.layer, (filePath) => gh.file(fork.owner, fork.name, filePath, "main"));
  } else {
    let found;
    for (const name of CONFIG_FILES) {
      const text = await gh.file(fork.owner, fork.name, name, "main");
      if (text) {
        found = { name, text };
        break;
      }
    }
    if (!found) {
      throw new Error("There is no .mega-linter.yml on main yet: finish the earlier labs first");
    }
    files = { [found.name]: breakConfig(found.text, login) };
  }

  // A pull request closed without merging is gone: the branch is pushed again from today's main
  console.log(`${character.name} is pushing ${Object.keys(files).length} files to ${spec.branch}, on top of your main...`);
  await commitFiles(gh, fork.owner, fork.name, spec.branch, files, spec.title, author);
  const pull = await gh.request(`/repos/${fork.owner}/${fork.name}/pulls`, {
    method: "POST",
    body: {
      title: spec.title,
      head: spec.branch,
      base: "main",
      body: `${spec.body}\n\n---\n_Opened by the MegaLinter training for Lab ${lab}. ${character.name} and this code are fictional._`,
    },
    allow404: false,
  });
  console.log(`Pull request opened: ${pull.html_url}`);
  return 0;
}
