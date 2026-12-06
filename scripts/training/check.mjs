import { audit, formatReport } from "../verify/audit.mjs";
import { hasTool, learner } from "./context.mjs";

export async function check(args) {
  const { login, universe } = await learner();
  if (!args.lab && !args.level) {
    throw new Error("Say what to check: check --lab 1.3, or check --level 1");
  }
  const level = args.level || String(args.lab).split(".")[0];
  if (!universe.levels.some((item) => item.level === Number(level))) {
    throw new Error(`There is no level ${level}`);
  }
  const report = await audit({ login, level, lab: args.lab, local: true, hasTool });
  console.log(args.json ? JSON.stringify(report, null, 2) : formatReport(report, universe));
  return report.ok ? 0 : 1;
}

export async function status(args) {
  const { login, universe } = await learner();
  const report = await audit({ login, level: 3, local: true, hasTool });
  if (args.json) {
    console.log(JSON.stringify(report, null, 2));
    return 0;
  }
  console.log(`MegaLinter training, ${login}\n`);
  for (const level of universe.levels) {
    const results = report.results.filter((result) => result.lab.startsWith(`${level.level}.`) && !result.lab.endsWith(".time"));
    const done = results.filter((result) => result.ok).length;
    console.log(`Level ${level.level}, ${level.title}: ${done}/${results.length} labs`);
    const next = results.find((result) => !result.ok);
    if (next) {
      console.log(`  next: Lab ${next.lab}, ${next.message}`);
    }
  }
  return 0;
}
