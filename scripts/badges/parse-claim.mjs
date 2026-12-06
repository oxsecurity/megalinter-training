// Reads a badge claim issue opened from .github/ISSUE_TEMPLATE/claim-level.yml.
// Every field is untrusted: values are validated here and refused when they do not match.
export const LABELS = {
  level: "Level",
  fork: "Your fork",
  linkedin: "LinkedIn profile URL (optional)",
};

const LINKEDIN = /^https:\/\/([a-z]{2,3}\.)?linkedin\.com\/in\/[A-Za-z0-9_-]{3,100}\/?$/;
const GITHUB_REPO = /^https:\/\/github\.com\/([A-Za-z0-9-]{1,39})\/([A-Za-z0-9._-]{1,100}?)(\.git)?\/?$/;

function sections(body) {
  const out = {};
  const parts = String(body || "")
    .replace(/\r\n/g, "\n")
    .split(/^### /m)
    .slice(1);
  for (const part of parts) {
    const newline = part.indexOf("\n");
    const label = part.slice(0, newline).trim();
    const value = part.slice(newline + 1).trim();
    out[label] = value === "_No response_" ? "" : value;
  }
  return out;
}

export function parseClaim({ body, author, courseRepo }) {
  const fields = sections(body);
  const errors = [];
  const levelText = fields[LABELS.level] || "";
  const level = Number(/Level ([123])\b/.exec(levelText)?.[1]);
  if (!level) errors.push(`Pick a level in the "${LABELS.level}" list`);

  const fork = (fields[LABELS.fork] || "").trim();
  const forkMatch = GITHUB_REPO.exec(fork);
  if (!forkMatch) {
    errors.push(`"${LABELS.fork}" must be the URL of your fork, like https://github.com/${author}/megalinter-training`);
  } else if (forkMatch[1].toLowerCase() !== String(author).toLowerCase()) {
    errors.push(`"${LABELS.fork}" belongs to ${forkMatch[1]}: a badge is claimed by the owner of the fork, from their own account`);
  } else if (`${forkMatch[1]}/${forkMatch[2]}`.toLowerCase() === String(courseRepo).toLowerCase()) {
    errors.push(`"${LABELS.fork}" is the course repository itself, not your fork`);
  }

  const linkedin = (fields[LABELS.linkedin] || "").trim();
  if (linkedin && !LINKEDIN.test(linkedin)) errors.push(`"${LABELS.linkedin}" must look like https://www.linkedin.com/in/your-name`);

  return {
    ok: errors.length === 0,
    errors,
    claim: { login: String(author), level, fork, linkedin: linkedin || null },
  };
}
