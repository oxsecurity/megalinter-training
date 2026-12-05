#!/usr/bin/env node
// Audits the public repositories of a learner for a level (and every level before it).
//   node scripts/verify/audit.mjs --login <github-login> --level 2 [--gitlab <url>] [--lab 2.4] [--json] [--claim]
import { pathToFileURL } from "node:url";
import { parseArgs, readUniverse } from "../lib/util.mjs";
import { Evidence } from "./evidence.mjs";
import { labsOfLevel, rules } from "./rules.mjs";

export async function audit({ login, level, lab, gitlabUrl, claim = false, local = false, hasTool, evidence }) {
  const universe = readUniverse();
  const ev = evidence || new Evidence({ login, gitlabUrl, universe });
  const labs = lab ? [String(lab)] : universe.levels.filter((item) => item.level <= Number(level)).flatMap((item) => labsOfLevel(universe, item.level));
  const results = [];
  for (const number of labs) {
    let result;
    try {
      result = await rules[number](ev, { local, hasTool });
    } catch (error) {
      result = { ok: false, message: `The check could not run: ${error.message}`, details: [] };
    }
    results.push({ lab: number, ...result });
  }
  if (claim && !lab) {
    for (const levelInfo of universe.levels.filter((item) => item.level <= Number(level))) {
      const levelResults = results.filter((result) => result.lab.startsWith(`${levelInfo.level}.`));
      const times = levelResults.filter((result) => result.time).map((result) => new Date(result.time).getTime());
      if (times.length >= 2) {
        const minutes = (Math.max(...times) - Math.min(...times)) / 60000;
        if (minutes < levelInfo.minMinutes) {
          results.push({
            lab: `${levelInfo.level}.time`,
            ok: false,
            message: `Level ${levelInfo.level} was completed in ${Math.round(minutes)} minutes: the labs take at least ${levelInfo.minMinutes}. Do them, then claim again`,
          });
        }
      }
    }
  }
  return { login, level: Number(level), lab: lab ? String(lab) : undefined, ok: results.every((result) => result.ok), results };
}

export function formatReport(report, universe = readUniverse()) {
  const lines = [];
  for (const result of report.results) {
    const icon = result.skipped ? "⏭️" : result.ok ? "✅" : "❌";
    lines.push(`${icon} **Lab ${result.lab}**: ${result.message}`);
    for (const detail of result.details || []) {
      lines.push(`    - ${detail}`);
    }
  }
  const badge = universe.levels.find((item) => item.level === report.level)?.badge;
  lines.push("");
  // A single lab passing is not the level: name the lab, or the agent reports the badge as earned
  const passed = report.lab ? `Lab ${report.lab} passes.` : `All checks pass for **${badge}**.`;
  lines.push(report.ok ? passed : "Some checks do not pass yet. Each line above names the lab to go back to.");
  return lines.join("\n");
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = parseArgs(process.argv.slice(2));
  if (!args.login || (!args.level && !args.lab)) {
    console.error("Usage: audit.mjs --login <github-login> --level <1|2|3> [--lab N.M] [--gitlab <url>] [--json] [--claim]");
    process.exit(2);
  }
  const level = args.level || String(args.lab).split(".")[0];
  const report = await audit({ login: args.login, level, lab: args.lab, gitlabUrl: args.gitlab, claim: Boolean(args.claim) });
  console.log(args.json ? JSON.stringify(report, null, 2) : formatReport(report));
  process.exit(report.ok ? 0 : 1);
}
