import { execFileSync } from "node:child_process";

let cachedToken;

export function githubToken() {
  if (cachedToken !== undefined) {
    return cachedToken;
  }
  cachedToken = process.env.GITHUB_TOKEN || process.env.GH_TOKEN || "";
  if (!cachedToken) {
    try {
      cachedToken = execFileSync("gh", ["auth", "token"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
    } catch {
      cachedToken = "";
    }
  }
  return cachedToken;
}

export class GitHub {
  constructor(token = githubToken(), fetchImpl = globalThis.fetch) {
    this.token = token;
    this.fetch = fetchImpl;
    this.cache = new Map();
  }

  async request(apiPath, { method = "GET", body, accept = "application/vnd.github+json", allow404 = true } = {}) {
    const key = `${method} ${apiPath} ${accept}`;
    if (method === "GET" && this.cache.has(key)) {
      return this.cache.get(key);
    }
    const url = apiPath.startsWith("http") ? apiPath : `https://api.github.com${apiPath}`;
    const headers = { Accept: accept, "User-Agent": "megalinter-training", "X-GitHub-Api-Version": "2022-11-28" };
    if (this.token) {
      headers.Authorization = `Bearer ${this.token}`;
    }
    const response = await this.fetch(url, { method, headers, body: body ? JSON.stringify(body) : undefined });
    if (response.status === 404 && allow404) {
      this.cache.set(key, null);
      return null;
    }
    if (!response.ok) {
      const text = await response.text();
      throw new Error(`GitHub API ${method} ${apiPath} answered ${response.status}: ${text.slice(0, 300)}`);
    }
    const result = accept.includes("raw") ? await response.text() : response.status === 204 ? {} : await response.json();
    if (method === "GET") {
      this.cache.set(key, result);
    }
    return result;
  }

  async paginate(apiPath, max = 300) {
    const items = [];
    const separator = apiPath.includes("?") ? "&" : "?";
    for (let page = 1; items.length < max; page++) {
      const batch = await this.request(`${apiPath}${separator}per_page=100&page=${page}`);
      if (!batch) {
        break;
      }
      const list = Array.isArray(batch) ? batch : batch.workflow_runs || batch.check_runs || [];
      items.push(...list);
      if (list.length < 100) {
        break;
      }
    }
    return items;
  }

  // The successive texts of an edited comment. The history is only in the GraphQL API, which needs a token
  async commentVersions(nodeId) {
    if (!this.token) {
      return [];
    }
    const query = "query($id: ID!) { node(id: $id) { ... on IssueComment { userContentEdits(first: 100) { nodes { diff } } } } }";
    const result = await this.request("/graphql", { method: "POST", body: { query, variables: { id: nodeId } } });
    return (result?.data?.node?.userContentEdits?.nodes || []).map((edit) => edit.diff || "");
  }

  repo(owner, name) {
    return this.request(`/repos/${owner}/${name}`);
  }

  async file(owner, name, filePath, ref) {
    const query = ref ? `?ref=${encodeURIComponent(ref)}` : "";
    return this.request(`/repos/${owner}/${name}/contents/${filePath.split("/").map(encodeURIComponent).join("/")}${query}`, {
      accept: "application/vnd.github.raw+json",
    });
  }

  async tree(owner, name, ref) {
    const result = await this.request(`/repos/${owner}/${name}/git/trees/${encodeURIComponent(ref)}?recursive=1`);
    return result ? result.tree.filter((item) => item.type === "blob").map((item) => item.path) : [];
  }

  async branch(owner, name, branchName) {
    return this.request(`/repos/${owner}/${name}/branches/${encodeURIComponent(branchName)}`);
  }

  async pulls(owner, name, state = "all") {
    return this.paginate(`/repos/${owner}/${name}/pulls?state=${state}&sort=created&direction=desc`, 200);
  }

  async checkRuns(owner, name, sha) {
    const result = await this.request(`/repos/${owner}/${name}/commits/${sha}/check-runs?per_page=100`);
    return result ? result.check_runs : [];
  }

  async workflowRuns(owner, name, query = "") {
    const result = await this.request(`/repos/${owner}/${name}/actions/runs?per_page=50${query}`);
    return result ? result.workflow_runs : [];
  }
}

// The pull request of a branch that still counts: the open one, else the merged one. A pull request
// closed without merging is gone: the teammate command opens it again
export function pullOfBranch(pulls, branch) {
  const own = pulls.filter((pull) => pull.head?.ref === branch);
  return own.find((pull) => pull.state === "open") || own.find((pull) => pull.merged_at) || null;
}

export function parseRepoUrl(url) {
  const match = String(url || "")
    .trim()
    .match(/^(?:https:\/\/github\.com\/)?([A-Za-z0-9-]+)\/([A-Za-z0-9._-]+?)(?:\.git)?\/?$/);
  return match ? { owner: match[1], name: match[2] } : null;
}
