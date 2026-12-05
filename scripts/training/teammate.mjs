import fs from "node:fs";
import path from "node:path";
import { CONFIG_FILES } from "../lib/megalinter-config.mjs";
import { listFiles, ROOT, toPosix } from "../lib/util.mjs";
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

function layerFiles(layer) {
  const source = path.join(ROOT, "scripts", "start-states", ...layer.split("/"), "files");
  const files = {};
  for (const file of listFiles(source)) {
    files[toPosix(path.relative(source, file))] = fs.readFileSync(file, "utf8");
  }
  return files;
}

// Lab 3.10: a teammate "speeds up" the CI and breaks the setup in two ways an agent must diagnose
export function breakConfig(text, login) {
  // A key set twice is invalid YAML: the ruff setting replaces the learner's own
  const lines = text
    .replace(/\r\n/g, "\n")
    .split("\n")
    .filter((line) => !/^PYTHON_RUFF_CONFIG_FILE\s*:/.test(line));
  const extendsIndex = lines.findIndex((line) => /^EXTENDS\s*:/.test(line));
  const wrongUrl = `https://raw.githubusercontent.com/${login}/megalinter-training-config/main/mega-linter-fast.yml`;
  if (extendsIndex >= 0) {
    let end = extendsIndex + 1;
    // List items may be indented or not ("EXTENDS:\n- url" is valid YAML too)
    while (end < lines.length && /^\s*-(\s|$)/.test(lines[end])) {
      end++;
    }
    lines.splice(extendsIndex, end - extendsIndex, `EXTENDS: ${wrongUrl}`);
  } else {
    lines.unshift(`EXTENDS: ${wrongUrl}`);
  }
  lines.push("", "# Faster: one shared ruff configuration for Patchwork and the CLI", "PYTHON_RUFF_CONFIG_FILE: .ruff-ci.toml", "");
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

  const pulls = await gh.pulls(fork.owner, fork.name, "all");
  const existing = pulls.find((pull) => pull.head.ref === spec.branch);
  if (existing) {
    console.log(`${character.name}'s pull request already exists: ${existing.html_url}`);
    return 0;
  }

  let files;
  if (spec.layer) {
    files = layerFiles(spec.layer);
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

  console.log(`${character.name} is pushing ${Object.keys(files).length} files to ${spec.branch}...`);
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
