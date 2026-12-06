#!/usr/bin/env node
// Re-audits every badge holder with today's rules and changes nothing: run it after a change to a
// rule and after each MegaLinter release, to see whether a holder would lose a badge today.
// A learner may have deleted or moved on from their repositories: a lost badge is a signal about the
// rules, not a reason to remove it.
import { formatReport, audit } from "../verify/audit.mjs";
import { isMain, readUniverse } from "../lib/util.mjs";
import { readRecords } from "../build/site.mjs";

if (isMain(import.meta.url)) {
  const universe = readUniverse();
  let lost = 0;
  for (const record of readRecords()) {
    const level = Math.max(...Object.keys(record.levels || {}).map(Number));
    if (!Number.isFinite(level)) continue;
    const report = await audit({ login: record.login, level });
    console.log(`${report.ok ? "✅" : "❌"} ${record.login} level ${level}`);
    if (!report.ok) {
      lost++;
      console.log(formatReport(report, universe).replace(/^/gm, "    "));
    }
  }
  console.log(lost === 0 ? "No badge would be lost with today's rules" : `${lost} holder(s) would not pass today's rules`);
}
