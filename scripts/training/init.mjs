import { execFileSync } from "node:child_process";
import { forkFromCwd, git, learner, sleep } from "./context.mjs";

const WAIT_FOR_ACTIONS_MS = 10 * 60 * 1000;
const WAIT_FOR_RENAME_MS = 2 * 60 * 1000;

async function actionsEnabled(gh, owner, name) {
  const workflows = await gh.request(`/repos/${owner}/${name}/actions/workflows?per_page=100`);
  // A new fork lists no workflow until Actions is turned on. Once it is, the scheduled workflows stay
  // disabled_fork (GitHub never runs a fork's schedules by itself): one active workflow is the signal
  const states = (workflows?.workflows || []).map((workflow) => workflow.state);
  return states.includes("active");
}

export async function init() {
  const { gh, login, universe } = await learner();
  const fork = forkFromCwd(universe);
  if (!fork) {
    throw new Error(`Run init inside a clone of your fork: gh repo clone ${login}/megalinter-training`);
  }
  if (fork.owner.toLowerCase() !== login.toLowerCase()) {
    throw new Error(`This clone is ${fork.owner}/${fork.name}, not your fork ${login}/${fork.name}`);
  }
  const repo = await gh.repo(fork.owner, fork.name);
  if (!repo?.fork || repo.parent?.full_name !== universe.course.repo) {
    throw new Error(`${fork.owner}/${fork.name} is not a fork of ${universe.course.repo}. Fork it from https://github.com/${universe.course.repo}/fork`);
  }

  const courseBranch = await gh.branch(fork.owner, fork.name, "course");
  const mainTree = await gh.tree(fork.owner, fork.name, "main");
  if (courseBranch && mainTree.includes("api/patchwork/app.py")) {
    console.log("Your fork is already initialized: main holds Patchwork, the course is on the course branch.");
    syncLocal(fork);
    return 0;
  }

  if (!(await actionsEnabled(gh, fork.owner, fork.name))) {
    console.log(`GitHub Actions is off on new forks. Open https://github.com/${fork.owner}/${fork.name}/actions`);
    console.log('and click "I understand my workflows, go ahead and enable them". Waiting for it, up to 10 minutes...');
    const start = Date.now();
    while (!(await actionsEnabled(new gh.constructor(gh.token), fork.owner, fork.name))) {
      if (Date.now() - start > WAIT_FOR_ACTIONS_MS) {
        throw new Error("Actions is still off on your fork. Click the button in the Actions tab, then run init again.");
      }
      await sleep(15000);
    }
    console.log("Actions is on.");
  }

  // Idempotent: a run interrupted after the rename finds course already there, and goes on
  if (!courseBranch) {
    console.log("Moving the course to the course branch...");
    await gh.request(`/repos/${fork.owner}/${fork.name}/branches/main/rename`, { method: "POST", body: { new_name: "course" }, allow404: false });
  }
  // GitHub renames in the background: pushing main before the old main is gone is rejected (non-fast-forward).
  // Ask git, not the API: after a rename, GET /branches/main redirects to course
  const start = Date.now();
  while (git(["ls-remote", "--heads", "origin", "main"])) {
    if (Date.now() - start > WAIT_FOR_RENAME_MS) {
      throw new Error(`main still exists next to course in ${fork.owner}/${fork.name}, and it does not hold Patchwork. Delete the fork and fork again.`);
    }
    await sleep(3000);
  }

  console.log("Creating main from the Patchwork start state...");
  const startBranch = universe.startStates.find((state) => state.id === "patchwork-1").branch;
  git(["fetch", "--no-tags", `https://github.com/${universe.course.repo}.git`, startBranch]);
  git(["push", "origin", "FETCH_HEAD:refs/heads/main"]);
  await gh.request(`/repos/${fork.owner}/${fork.name}`, { method: "PATCH", body: { default_branch: "main" }, allow404: false });

  syncLocal(fork);
  console.log(`
Done. Your fork is now the Patchwork repository:
  main    Patchwork, as the hackathon left it (no MegaLinter yet)
  course  the course itself, which you never need to touch

Open https://github.com/${fork.owner}/${fork.name} to see it.`);
  return 0;
}

function syncLocal(fork) {
  git(["fetch", "--prune", "origin"]);
  git(["checkout", "-B", "main", "origin/main"]);
  git(["branch", "--set-upstream-to=origin/main", "main"]);
  // In a fork clone, gh targets the parent repository by default: pull requests must stay in the fork
  execFileSync("gh", ["repo", "set-default", `${fork.owner}/${fork.name}`], { stdio: "ignore" });
}
