#!/usr/bin/env node
// Processes one badge claim in .github/workflows/claim.yml. Reads the issue from environment variables
// (never from the command line: the fields are untrusted), audits the learner's public repositories,
// writes badges/<login>.json when the audit passes, and writes the issue comment in claim-comment.md.
// Prints a JSON result for the workflow: { ok, awarded, login, level }.
import fs from "node:fs";
import path from "node:path";
import { formatReport, audit } from "../verify/audit.mjs";
import { ROOT, isMain, readUniverse } from "../lib/util.mjs";
import { parseClaim } from "./parse-claim.mjs";

export function recordPath(login) {
  return path.join(ROOT, "badges", `${login.toLowerCase()}.json`);
}

export function readRecord(login) {
  const file = recordPath(login);
  return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : null;
}

export function updateRecord(previous, { claim, report, issueUrl, date, universe }) {
  const record = previous || { login: claim.login, issuer: universe.course.issuer, levels: {} };
  record.login = claim.login;
  record.issuer = universe.course.issuer;
  if (claim.linkedin) record.linkedin = claim.linkedin;
  for (let level = 1; level <= claim.level; level++) {
    if (record.levels[level]) continue;
    record.levels[level] = {
      badge: universe.levels.find((l) => l.level === level).badge,
      date,
      audit: issueUrl,
      checks: report.results.filter((r) => r.lab.startsWith(`${level}.`) && r.ok).map((r) => r.lab),
      megalinterVersion: universe.course.megalinterVersion,
    };
  }
  return record;
}

export async function processClaim({ body, author, issueUrl, date = new Date().toISOString().slice(0, 10) }) {
  const universe = readUniverse();
  const parsed = parseClaim({ body, author, courseRepo: universe.course.repo });
  if (!parsed.ok) {
    return {
      ok: false,
      awarded: false,
      login: author,
      comment: ["The claim form needs a fix before the audit can run:", "", ...parsed.errors.map((e) => `- ${e}`), "", "Edit the issue to run it again."].join(
        "\n",
      ),
    };
  }
  const { claim } = parsed;
  const report = await audit({ login: claim.login, level: claim.level, claim: true });
  const badge = universe.levels.find((l) => l.level === claim.level).badge;
  const lines = [`Audit of **${badge}** for @${claim.login}:`, "", formatReport(report, universe), ""];
  if (!report.ok) {
    lines.push("Fix what is listed, then edit this issue (any change) to run the audit again.");
    return { ok: false, awarded: false, login: claim.login, level: claim.level, comment: lines.join("\n") };
  }
  const previous = readRecord(claim.login);
  const already = Boolean(previous?.levels?.[claim.level]);
  const record = updateRecord(previous, { claim, report, issueUrl, date, universe });
  fs.mkdirSync(path.dirname(recordPath(claim.login)), { recursive: true });
  fs.writeFileSync(recordPath(claim.login), `${JSON.stringify(record, null, 2)}\n`);
  const page = `${universe.course.site}holders/${claim.login}/`;
  lines.push(
    already ? `You already hold this badge: ${page}` : `🎉 Badge awarded. Your badge page will be online in a few minutes: ${page}`,
    "",
    "From that page you can add the badge to your LinkedIn profile. A badge records that your repositories were in the state the level asks for: it is not a certification.",
    "",
    `If the course helped you, a star on [${universe.course.megalinterRepo}](https://github.com/${universe.course.megalinterRepo}) helps others find MegaLinter.`,
  );
  return { ok: true, awarded: !already, login: claim.login, level: claim.level, comment: lines.join("\n") };
}

if (isMain(import.meta.url)) {
  const result = await processClaim({ body: process.env.ISSUE_BODY, author: process.env.ISSUE_AUTHOR, issueUrl: process.env.ISSUE_URL });
  fs.writeFileSync(path.join(ROOT, "claim-comment.md"), `${result.comment}\n`);
  const { comment, ...summary } = result;
  console.log(JSON.stringify(summary));
}
