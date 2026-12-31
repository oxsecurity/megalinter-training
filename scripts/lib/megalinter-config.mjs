import YAML from "yaml";

export const CONFIG_FILES = [".mega-linter.yml", ".mega-linter.yaml", ".megalinter.yml", ".megalinter.yaml"];

export function parseConfig(text) {
  if (!text) {
    return null;
  }
  try {
    return YAML.parse(text) || {};
  } catch {
    return null;
  }
}

export function asList(value) {
  if (value === undefined || value === null || value === "") {
    return [];
  }
  if (Array.isArray(value)) {
    return value.map(String);
  }
  return String(value)
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

// Resolves EXTENDS the way MegaLinter does: extended files first, the local values win.
export async function resolveConfig(text, fetchText, depth = 0) {
  const local = parseConfig(text);
  if (!local) {
    return { config: null, extendsUrls: [], broken: ["the configuration is not valid YAML"] };
  }
  const extendsUrls = asList(local.EXTENDS);
  let merged = {};
  const broken = [];
  for (const url of extendsUrls) {
    const extendedText = depth < 3 ? await fetchText(url) : null;
    const extended = extendedText ? await resolveConfig(extendedText, fetchText, depth + 1) : null;
    if (!extended || !extended.config) {
      broken.push(`EXTENDS ${url} can not be read`);
      continue;
    }
    broken.push(...extended.broken);
    merged = { ...merged, ...extended.config };
  }
  const { EXTENDS, ...rest } = local;
  return { config: { ...merged, ...rest }, extendsUrls, broken };
}

// Every disabled linter or descriptor needs a reason: a comment on its line, or above it. One comment covers
// the items that directly follow it: Lab 1.3 gives a single reason for four linters
export function unjustifiedDisables(text) {
  if (!text) {
    return [];
  }
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  const keys = /^(DISABLE|DISABLE_LINTERS|DISABLE_ERRORS_LINTERS|[A-Z0-9_]+_DISABLE_ERRORS(?:_IF_LESS_THAN)?)\s*:\s*(.*)$/;
  const threshold = /^[A-Z0-9_]+_DISABLE_ERRORS_IF_LESS_THAN\s*:/;
  const listItem = /^\s*-\s*([A-Za-z0-9_]+)/;
  const missing = [];
  const words = (text) => text.trim().split(/\s+/).filter(Boolean).length;
  const hasReason = (index) => {
    const hash = lines[index].indexOf("#");
    if (hash >= 0 && words(lines[index].slice(hash + 1)) >= 2) {
      return true;
    }
    const above = (lines[index - 1] || "").trim();
    return above.startsWith("#") && words(above.replace(/^#+/, "")) >= 2;
  };
  for (let i = 0; i < lines.length; i++) {
    const match = lines[i].match(keys);
    if (!match) {
      continue;
    }
    const inline = match[2].replace(/#.*$/, "").trim();
    // Accepted debt: a threshold above 1 lets errors pass. One comment above a block of thresholds justifies the block
    if (/_IF_LESS_THAN$/.test(match[1])) {
      let first = i;
      while (first > 0 && threshold.test(lines[first - 1]) && lines[first - 1].indexOf("#") < 0) {
        first--;
      }
      if (Number(inline) > 1 && !hasReason(i) && !hasReason(first)) {
        missing.push(`${match[1]}: ${inline}`);
      }
      continue;
    }
    if (/_DISABLE_ERRORS$/.test(match[1])) {
      if (/^true$/i.test(inline) && !hasReason(i)) {
        missing.push(`${match[1]}: true`);
      }
      continue;
    }
    if (inline && inline !== "[]") {
      for (const item of inline
        .replace(/[[\]]/g, "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)) {
        if (!hasReason(i)) {
          missing.push(`${match[1]}: ${item}`);
        }
      }
      continue;
    }
    // A comment above the key justifies the whole list
    const listReason = hasReason(i);
    for (let j = i + 1; j < lines.length; j++) {
      const item = lines[j].match(listItem);
      if (item) {
        let first = j;
        while (first > i + 1 && listItem.test(lines[first - 1]) && !hasReason(first)) {
          first--;
        }
        if (!listReason && !hasReason(first)) {
          missing.push(`${match[1]}: ${item[1]}`);
        }
      } else if (lines[j].trim() === "" || lines[j].trim().startsWith("#")) {
        continue;
      } else {
        break;
      }
    }
  }
  return missing;
}

const SUPPRESSIONS = [
  /#\s*noqa\b(:\s*[A-Z]+\d+(,\s*[A-Z]+\d+)*)?/i,
  /#\s*nosec\b(\s+B\d+(,\s*B\d+)*)?/i,
  /#\s*type:\s*ignore(\[[^\]]*\])?/,
  /#\s*pylint:\s*disable=[\w,-]+/,
  /\/\/\s*eslint-disable(-next-line|-line)?(\s+[\w@/,-]+(,\s*[\w@/-]+)*)?/,
  /\/\*\s*eslint-disable(-next-line|-line)?(\s+[\w@/,-]+(,\s*[\w@/-]+)*)?/,
  /#\s*shellcheck\s+disable=[\w,]+/,
  /#\s*hadolint\s+ignore=[\w,]+/,
  /#\s*checkov:skip=[\w]+/,
  /checkov\.io\/skip\d+["']?\s*:\s*["']?[\w]+/,
  /\/\/\s*nolint(:[\w,]+)?/,
  /#\s*yamllint\s+disable(-line)?(\s+rule:[\w-]+)*/,
  /<!--\s*markdownlint-disable(-next-line|-line)?(\s+(MD\d{3}|[a-z]+(-[a-z]+)+))*/,
  /cspell:\s*disable(-next-line|-line)?/,
];

// An inline suppression needs a reason: words after the directive, or a comment on the line above.
export function unjustifiedSuppressions(file, text) {
  const findings = [];
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  lines.forEach((line, index) => {
    for (const pattern of SUPPRESSIONS) {
      const match = line.match(pattern);
      if (!match) {
        continue;
      }
      const after = line
        .slice(match.index + match[0].length)
        .replace(/^[:=\s-]+/, "")
        .replace(/(-->|\*\/)\s*$/, "")
        .trim();
      // A reason comment may head a block of consecutive lines carrying the same suppression
      let top = index;
      while (top > 0 && ((lines[top - 1].match(pattern) || [""])[0].trim() === match[0].trim())) {
        top--;
      }
      const above = (lines[top - 1] || "").trim();
      const aboveIsComment =
        /^(#|\/\/|\/\*|\*|<!--)/.test(above) &&
        above
          .replace(/^(#|\/\/|\/\*|\*|<!--)+/, "")
          .trim()
          .split(/\s+/).length >= 3;
      if (after.split(/\s+/).filter((word) => /[a-z]{2,}/i.test(word)).length < 2 && !aboveIsComment) {
        findings.push(`${file}:${index + 1}: ${match[0].trim()}`);
      }
      break;
    }
  });
  return findings;
}

// MegaLinter excludes a directory by its name at any level (EXCLUDED_DIRECTORIES, ADDITIONAL_EXCLUDED_DIRECTORIES)
// or a path with FILTER_REGEX_EXCLUDE (a Python regex, searched in the path relative to the workspace).
export function isExcluded(config, filePath, linterKey) {
  const directories = [...asList(config.EXCLUDED_DIRECTORIES), ...asList(config.ADDITIONAL_EXCLUDED_DIRECTORIES)];
  const parts = filePath.split("/").slice(0, -1);
  if (parts.some((part) => directories.includes(part))) {
    return true;
  }
  const regexes = [config.FILTER_REGEX_EXCLUDE];
  if (linterKey) {
    regexes.push(config[`${linterKey}_FILTER_REGEX_EXCLUDE`]);
  }
  for (const regex of regexes.filter(Boolean)) {
    try {
      if (pythonRegex(String(regex)).test(filePath)) {
        return true;
      }
    } catch {
      continue;
    }
  }
  return false;
}

export function pythonRegex(source) {
  let flags = "";
  let pattern = source;
  const inline = pattern.match(/^\(\?([aiLmsux]+)\)/);
  if (inline) {
    pattern = pattern.slice(inline[0].length);
    if (inline[1].includes("i")) {
      flags += "i";
    }
  }
  pattern = pattern.replace(/\(\?P</g, "(?<").replace(/\(\?P=(\w+)\)/g, "\\k<$1>");
  return new RegExp(pattern, flags);
}

export function megalinterActionRef(workflowText) {
  const match = String(workflowText || "").match(/uses:\s*["']?oxsecurity\/megalinter(?:\/flavors\/[\w-]+)?@([\w.\-/]+)/);
  return match ? match[1] : null;
}

export function isV11OrLater(ref) {
  if (!ref) {
    return false;
  }
  if (ref === "beta" || /^[0-9a-f]{40}$/.test(ref)) {
    return true;
  }
  const major = ref.match(/^v(\d+)/);
  return Boolean(major && Number(major[1]) >= 11);
}
