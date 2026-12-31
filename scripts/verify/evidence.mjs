import { GitHub, pullOfBranch } from "../lib/github.mjs";
import { CONFIG_FILES, resolveConfig } from "../lib/megalinter-config.mjs";
import { readUniverse } from "../lib/util.mjs";

const MEGALINTER_CHECK = /mega-?linter/i;

// Everything the rules read, fetched once per audit. Only public data, never anything executed.
export class Evidence {
  constructor({ login, gh = new GitHub(), universe = readUniverse(), fetchText } = {}) {
    this.login = login;
    this.universe = universe;
    this.gh = gh;
    this.memo = new Map();
    this.fetchText =
      fetchText ||
      (async (url) => {
        try {
          const response = await globalThis.fetch(url, { headers: { "User-Agent": "megalinter-training" } });
          return response.ok ? await response.text() : null;
        } catch {
          return null;
        }
      });
  }

  once(key, producer) {
    if (!this.memo.has(key)) {
      this.memo.set(key, producer());
    }
    return this.memo.get(key);
  }

  repoName(id) {
    return this.universe.repos.find((repo) => repo.id === id).name;
  }

  repo(id = "patchwork") {
    return this.once(`repo:${id}`, () => this.gh.repo(this.login, this.repoName(id)));
  }

  file(id, filePath, ref) {
    return this.once(`file:${id}:${ref}:${filePath}`, () => this.gh.file(this.login, this.repoName(id), filePath, ref));
  }

  tree(id = "patchwork", ref = "main") {
    return this.once(`tree:${id}:${ref}`, () => this.gh.tree(this.login, this.repoName(id), ref));
  }

  async configText(id = "patchwork", ref = "main") {
    for (const name of CONFIG_FILES) {
      const text = await this.file(id, name, ref);
      if (text) {
        return { name, text };
      }
    }
    return null;
  }

  // The configuration as MegaLinter sees it, EXTENDS resolved
  config(id = "patchwork", ref = "main") {
    return this.once(`config:${id}:${ref}`, async () => {
      const found = await this.configText(id, ref);
      if (!found) {
        return null;
      }
      const resolved = await resolveConfig(found.text, this.fetchText);
      return { ...resolved, name: found.name, text: found.text };
    });
  }

  workflows(id = "patchwork", ref = "main") {
    return this.once(`workflows:${id}:${ref}`, async () => {
      const files = (await this.tree(id, ref)).filter((file) => /^\.github\/workflows\/[^/]+\.ya?ml$/.test(file));
      const out = [];
      for (const file of files) {
        out.push({ path: file, text: (await this.file(id, file, ref)) || "" });
      }
      return out;
    });
  }

  async megalinterWorkflow(id = "patchwork", ref = "main") {
    const flavor = `${this.login}/${this.repoName("flavor")}`.toLowerCase();
    return (await this.workflows(id, ref)).find(
      (workflow) => /oxsecurity\/megalinter|docker:\/\/[^\s"']*megalinter/i.test(workflow.text) || workflow.text.toLowerCase().includes(flavor),
    );
  }

  pulls(id = "patchwork") {
    return this.once(`pulls:${id}`, () => this.gh.pulls(this.login, this.repoName(id)));
  }

  async mergedPulls(id = "patchwork") {
    return (await this.pulls(id)).filter((pull) => pull.merged_at);
  }

  checkRuns(id, sha) {
    return this.once(`checks:${id}:${sha}`, () => this.gh.checkRuns(this.login, this.repoName(id), sha));
  }

  // "green" = MegaLinter ran on this commit and succeeded. The workflow runs twice on the commit of a pull
  // request (push and pull_request): one success proves the code, and the other run can still be running, or
  // have failed on a network error
  async megalinterStatus(id, sha) {
    const runs = (await this.checkRuns(id, sha)).filter((run) => MEGALINTER_CHECK.test(run.name));
    if (runs.length === 0) {
      return "none";
    }
    if (runs.some((run) => run.conclusion === "success")) {
      return "success";
    }
    if (runs.some((run) => run.status !== "completed")) {
      return "running";
    }
    return runs.every((run) => ["neutral", "skipped"].includes(run.conclusion)) ? "success" : "failure";
  }

  async greenMergedPulls(id = "patchwork", filter = () => true) {
    const green = [];
    for (const pull of (await this.mergedPulls(id)).filter(filter)) {
      if ((await this.megalinterStatus(id, pull.head.sha)) === "success") {
        green.push(pull);
      }
    }
    return green;
  }

  pullFiles(id, number) {
    return this.once(`pullfiles:${id}:${number}`, async () =>
      ((await this.gh.request(`/repos/${this.login}/${this.repoName(id)}/pulls/${number}/files?per_page=100`)) || []).map((file) => file.filename),
    );
  }

  // Commits of a branch that changed a file, newest first
  fileCommits(id, file, ref = "main") {
    return this.once(
      `filecommits:${id}:${ref}:${file}`,
      async () => (await this.gh.request(`/repos/${this.login}/${this.repoName(id)}/commits?path=${encodeURIComponent(file)}&sha=${ref}&per_page=100`)) || [],
    );
  }

  pullCommits(id, number) {
    return this.once(
      `pullcommits:${id}:${number}`,
      async () => (await this.gh.request(`/repos/${this.login}/${this.repoName(id)}/pulls/${number}/commits?per_page=100`)) || [],
    );
  }

  teammatePull(lab) {
    const teammate = this.universe.teammates[lab];
    return this.once(`teammate:${lab}`, async () => pullOfBranch(await this.pulls("patchwork"), teammate.branch));
  }

  // A teammate's work is read on main once merged, on its pull request branch before
  async refsFor(lab) {
    const pull = await this.teammatePull(lab);
    return pull && !pull.merged_at && pull.state === "open" ? [pull.head.sha] : ["main"];
  }

  async latestMainRun(id = "patchwork") {
    const runs = await this.once(`mainruns:${id}`, () => this.gh.workflowRuns(this.login, this.repoName(id), "&branch=main&event=push"));
    return runs.find((run) => MEGALINTER_CHECK.test(run.name)) || null;
  }

  issueComments(id = "patchwork") {
    return this.once(`comments:${id}`, () => this.gh.paginate(`/repos/${this.login}/${this.repoName(id)}/issues/comments?sort=created&direction=desc`, 300));
  }

  // A comment whose text matches, now or before an edit: MegaLinter updates the same comment on each run,
  // so what a red run said is only left in the edit history once the pull request is green
  async commentWith(pattern, id = "patchwork") {
    const comments = await this.issueComments(id);
    const current = comments.find((item) => pattern.test(item.body || ""));
    if (current) {
      return current;
    }
    for (const comment of comments.filter((item) => item.node_id && item.updated_at !== item.created_at).slice(0, 50)) {
      if ((await this.gh.commentVersions(comment.node_id)).some((text) => pattern.test(text))) {
        return comment;
      }
    }
    return undefined;
  }

  commitsTouching(id, filePath) {
    return this.once(
      `commits:${id}:${filePath}`,
      async () => (await this.gh.request(`/repos/${this.login}/${this.repoName(id)}/commits?path=${encodeURIComponent(filePath)}&per_page=50`)) || [],
    );
  }

  // The checks a branch rule (ruleset or classic protection) requires on a branch
  requiredChecks(id = "patchwork", branch = "main") {
    return this.once(`required:${id}:${branch}`, async () => {
      const rules = await this.gh.request(`/repos/${this.login}/${this.repoName(id)}/rules/branches/${encodeURIComponent(branch)}`);
      const required = (rules || [])
        .filter((rule) => rule.type === "required_status_checks")
        .flatMap((rule) => rule.parameters.required_status_checks.map((check) => check.context));
      if (required.length > 0) {
        return required;
      }
      const protection = await this.gh.branch(this.login, this.repoName(id), branch);
      return protection?.protection?.required_status_checks?.contexts || [];
    });
  }
}
