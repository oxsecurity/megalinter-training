import fs from "node:fs";
import path from "node:path";
import { copyLayer, readUniverse } from "../lib/util.mjs";
import { git } from "./context.mjs";

export async function scaffold(args) {
  const universe = readUniverse();
  const id = args._[1];
  const repo = universe.repos.find((item) => item.id === id && item.kind === "scaffold");
  if (!repo) {
    throw new Error(
      `Scaffold one of: ${universe.repos
        .filter((item) => item.kind === "scaffold")
        .map((item) => item.id)
        .join(", ")}`,
    );
  }
  const folder = path.resolve(args._[2] || repo.name);
  if (fs.existsSync(folder) && fs.readdirSync(folder).length > 0) {
    throw new Error(`${folder} is not empty`);
  }
  fs.mkdirSync(folder, { recursive: true });
  const state = universe.startStates.find((item) => item.repo === id);
  const files = [];
  for (const layer of state.layers) {
    files.push(...copyLayer(layer, folder));
  }
  git(["init", "-q", "-b", "main"], { cwd: folder });
  git(["add", "."], { cwd: folder });
  git(["-c", "user.name=Patchwork team (fictional)", "-c", "user.email=team@patchwork.invalid", "commit", "-q", "-m", `Import ${repo.name}`], { cwd: folder });
  console.log(`${files.length} files of ${repo.name} written to ${folder}, with a first commit on main.`);
  console.log(`Next: create the public GitHub repository ${repo.name} under your account and push main to it:`);
  console.log(`  gh repo create ${repo.name} --public --source "${folder}" --push`);
  return 0;
}
