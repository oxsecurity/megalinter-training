import { learner } from "./context.mjs";

export function claimUrl(universe, { login, level, gitlab }) {
  const params = new URLSearchParams({
    template: "claim-level.yml",
    title: `Badge claim: level ${level} for ${login}`,
    fork: `https://github.com/${login}/megalinter-training`,
  });
  if (gitlab) {
    params.set("gitlab", gitlab);
  }
  return `https://github.com/${universe.course.repo}/issues/new?${params.toString()}`;
}

export async function claim(args) {
  const { login, universe } = await learner();
  const level = Number(args.level);
  if (![1, 2, 3].includes(level)) {
    throw new Error("Claim which level? claim --level 1");
  }
  const badge = universe.levels.find((item) => item.level === level).badge;
  console.log(`To claim ${badge}, open this form, pick level ${level} in the list, and submit:`);
  console.log(claimUrl(universe, { login, level, gitlab: args.gitlab }));
  console.log(`\nCheck first: npx -y github:${universe.course.repo} check --level ${level}`);
  return 0;
}
