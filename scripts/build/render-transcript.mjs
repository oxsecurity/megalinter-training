#!/usr/bin/env node
// Renders excerpts of real agent sessions (and real terminal sessions) as terminal pictures, for the
// "Ask your agent" steps of the labs.
//
//   node scripts/build/render-transcript.mjs            # the sessions that changed
//   node scripts/build/render-transcript.mjs --force    # every session
//   node scripts/build/render-transcript.mjs --check    # every session is rendered and current (CI)
//
// The excerpts live in labs/_assets/transcripts.json, taken from the recorded sessions of an end to end
// walk of the course (the e2e skill of the megalinter repository records them as stream-json). They are
// excerpts, never inventions: a long output is cut with an "elided" line, and local paths and logins
// are replaced by neutral ones before they are written in the spec (~/patchwork, your-login), which
// --check enforces. Each session becomes labs/_assets/agent/<name>.png, and its blocks with a "pill"
// become the pills of agent/<name>.png in labs/_assets/annotations.json: scripts/build/annotate.mjs
// then draws them, exactly on the block, whatever its height.
//
// A block: { "type": "prompt" | "tool" | "text" | "answer" | "question" | "elided" | "command" |
// "output", "text": "...", "name": "Bash" (tool), "output": "..." (tool), "pill": 2 }. "answer" and
// "question" are markdown (bold, code, links, lists, tables). "continued": true joins a block to the
// previous one, to put a pill on one part of an answer.
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { ASSETS, pillFromBox, writePills } from "./annotate.mjs";
import { openPage } from "../lib/browser.mjs";
import { isMain } from "../lib/util.mjs";

const SPEC = path.join(ASSETS, "transcripts.json");
const OUT = path.join(ASSETS, "agent");
const STAMPS = path.join(OUT, ".stamps.json");
// Bump when the look changes, so every picture is rendered again
const STYLE = 3;
const WIDTH = 980;

// What a published excerpt must never show: the machine, the account or the e-mail of whoever recorded it
export const FORBIDDEN = [
  /[A-Z]:\\Users\\/i,
  /[A-Z]:\/Users\//i,
  /\/c\/Users\//i,
  /AppData/i,
  /\/tmp\/megalinter-training-e2e/,
  /\b[\w.+-]+@(?!example\.)[\w-]+\.[\w.]+/,
  /Generated with/i,
  /Co-Authored-By/i,
];

export function readSessions() {
  return JSON.parse(fs.readFileSync(SPEC, "utf8")).sessions;
}

export function leaks(name, session, extra = []) {
  // The strings themselves, not their JSON form, where a Windows path has its backslashes doubled
  const strings = (value) => (typeof value === "string" ? [value] : value && typeof value === "object" ? Object.values(value).flatMap(strings) : []);
  const text = strings(session).join("\n");
  return [...FORBIDDEN, ...extra]
    .filter((pattern) => pattern.test(text))
    .map((pattern) => `${name}: the excerpt matches ${pattern}, replace it by a neutral value`);
}

const escapeHtml = (text) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function inline(text) {
  return escapeHtml(text)
    .replace(/`([^`]+)`/g, '<span class="code">$1</span>')
    .replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>")
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<span class="link">$1</span>');
}

// The markdown an agent answers with, as a terminal shows it
export function markdown(text) {
  const lines = text.split("\n");
  const out = [];
  for (let index = 0; index < lines.length; index++) {
    const line = lines[index];
    if (/^\s*\|/.test(line)) {
      const rows = [];
      while (index < lines.length && /^\s*\|/.test(lines[index])) {
        const cells = lines[index]
          .trim()
          .replace(/^\||\|$/g, "")
          .split("|")
          .map((cell) => cell.trim());
        if (!cells.every((cell) => /^:?-{2,}:?$/.test(cell))) rows.push(cells);
        index++;
      }
      index--;
      const [head, ...body] = rows;
      out.push(
        `<table><tr>${head.map((cell) => `<th>${inline(cell)}</th>`).join("")}</tr>${body.map((row) => `<tr>${row.map((cell) => `<td>${inline(cell)}</td>`).join("")}</tr>`).join("")}</table>`,
      );
      continue;
    }
    const heading = /^#{1,4} (.*)$/.exec(line);
    if (heading) {
      out.push(`<div class="h">${inline(heading[1])}</div>`);
      continue;
    }
    const item = /^(\s*)([-*]|\d+\.) (.*)$/.exec(line);
    if (item) {
      const bullet = /\d/.test(item[2]) ? item[2] : "-";
      out.push(`<div class="li" style="padding-left:${item[1].length * 8 + 18}px"><span class="bullet">${bullet}</span>${inline(item[3])}</div>`);
      continue;
    }
    if (/^>\s?/.test(line)) {
      out.push(`<div class="quote">${inline(line.replace(/^>\s?/, ""))}</div>`);
      continue;
    }
    out.push(line.trim() === "" ? '<div class="gap"></div>' : `<div class="p">${inline(line)}</div>`);
  }
  return out.join("");
}

function block(item, index) {
  const pill = item.pill ? ` data-pill="${item.pill}"` : "";
  const cont = item.continued ? " cont" : "";
  switch (item.type) {
    case "prompt":
      return `<div class="blk prompt"${pill}><span class="caret">&gt;</span><div class="ptext">${escapeHtml(item.text)}</div></div>`;
    case "tool": {
      const output = item.output ? `<div class="out"><span class="elbow">⎿</span><pre>${escapeHtml(item.output)}</pre></div>` : "";
      return `<div class="blk tool"${pill}><div class="call"><span class="dot green">●</span><b>${escapeHtml(item.name)}</b>(<span class="arg">${escapeHtml(item.text)}</span>)</div>${output}</div>`;
    }
    case "text":
      return `<div class="blk say${cont}"${pill}><span class="dot">●</span><div class="md">${inline(item.text)}</div></div>`;
    case "answer":
    case "question":
      return `<div class="blk say ${item.type}${cont}"${pill}>${item.continued ? "" : '<span class="dot">●</span>'}<div class="md">${markdown(item.text)}</div></div>`;
    case "elided":
      return `<div class="blk elided"${pill}>… ${escapeHtml(item.text)}</div>`;
    case "command":
      return `<div class="blk command"${pill}><span class="ps">$</span><pre>${escapeHtml(item.text)}</pre></div>`;
    case "output":
      return `<div class="blk output${cont}"${pill}><pre>${escapeHtml(item.text)}</pre></div>`;
    default:
      throw new Error(`block ${index}: unknown type "${item.type}"`);
  }
}

export function sessionHtml(session) {
  const title = session.kind === "terminal" ? `bash — ${session.cwd || "~"}` : `${session.agent || "Claude Code"} — ${session.cwd || "~/patchwork"}`;
  return `<!doctype html><html><head><meta charset="utf-8"><style>
    html,body{margin:0;padding:0;background:#fff}
    #win{width:${WIDTH}px;background:#16181d;border-radius:10px;overflow:hidden;font:14px/1.5 "Cascadia Mono","Consolas","DejaVu Sans Mono",monospace;color:#d4d4d4}
    .bar{background:#2b2e36;padding:9px 14px;display:flex;align-items:center;gap:7px;color:#a8adb7;font:13px "Segoe UI",system-ui,sans-serif}
    .bar i{width:12px;height:12px;border-radius:6px;display:inline-block}
    .bar span{margin-left:12px}
    .body{padding:14px 22px 18px}
    .blk{margin:9px 0;padding:2px 4px}
    .blk.cont{margin-top:-6px}
    .prompt{display:flex;gap:10px;background:#2a2d34;border-left:3px solid #8a8f98;border-radius:4px;padding:8px 12px;color:#f2f2f2}
    .caret{color:#9aa0aa;font-weight:bold}
    .ptext{white-space:pre-wrap}
    .call{white-space:pre-wrap;word-break:break-word}
    .call b{color:#f2f2f2}
    .arg{color:#c8c8c8}
    .dot{margin-right:10px;color:#f2f2f2}
    .dot.green{color:#3fb950}
    .say{display:flex;align-items:flex-start}
    .say.cont{padding-left:28px}
    .md{flex:1;color:#e6e6e6}
    .out{display:flex;gap:10px;margin:2px 0 0 4px;color:#9aa0aa}
    .elbow{color:#6b7079}
    pre{margin:0;font:inherit;white-space:pre-wrap;word-break:break-word}
    .elided{color:#6b7079;font-style:italic;padding-left:28px}
    .command{display:flex;gap:10px;color:#f2f2f2}
    .ps{color:#3fb950}
    .output{color:#c8c8c8}
    .code{color:#e5a46b}
    .link{color:#6cb6ff;text-decoration:underline}
    b{color:#ffffff}
    .h{font-weight:bold;color:#ffffff;margin-top:6px}
    .li{position:relative}
    .bullet{position:absolute;margin-left:-16px;color:#9aa0aa}
    .quote{border-left:3px solid #6b7079;padding-left:10px;color:#c8c8c8}
    .gap{height:8px}
    table{border-collapse:collapse;margin:6px 0;font-size:13px}
    th,td{border:1px solid #3d424b;padding:3px 9px;text-align:left;vertical-align:top}
    th{color:#ffffff}
  </style></head><body><div id="win"><div class="bar"><i style="background:#ff5f57"></i><i style="background:#febc2e"></i><i style="background:#28c840"></i><span>${escapeHtml(title)}</span></div>
  <div class="body">${session.blocks.map(block).join("")}</div></div></body></html>`;
}

function stamp(session) {
  return crypto
    .createHash("sha1")
    .update(`${STYLE}:${JSON.stringify(session)}`)
    .digest("hex")
    .slice(0, 16);
}

async function main() {
  const check = process.argv.includes("--check");
  const force = process.argv.includes("--force");
  const sessions = readSessions();
  const stamps = fs.existsSync(STAMPS) ? JSON.parse(fs.readFileSync(STAMPS, "utf8")) : {};
  const problems = Object.entries(sessions).flatMap(([name, session]) => leaks(name, session));
  if (problems.length > 0) {
    problems.forEach((problem) => console.error(problem));
    process.exit(1);
  }
  const todo = Object.entries(sessions).filter(([name, session]) => force || stamps[name] !== stamp(session) || !fs.existsSync(path.join(OUT, `${name}.png`)));
  if (check) {
    if (todo.length === 0) {
      console.log(`${Object.keys(sessions).length} agent session picture(s), all current`);
      return;
    }
    todo.forEach(([name]) => console.error(`missing or stale: labs/_assets/agent/${name}.png`));
    console.error("Run: node scripts/build/render-transcript.mjs, then node scripts/build/annotate.mjs");
    process.exit(1);
  }
  if (todo.length > 0) {
    fs.mkdirSync(OUT, { recursive: true });
    const { page, close } = await openPage({ width: WIDTH + 40, height: 900, colorScheme: "dark" });
    for (const [name, session] of todo) {
      await page.setContent(sessionHtml(session), { waitUntil: "load" });
      const win = page.locator("#win");
      const area = await win.boundingBox();
      await win.screenshot({ path: path.join(OUT, `${name}.png`), scale: "css" });
      const pills = [];
      for (const element of await page.locator("[data-pill]").all()) {
        const n = Number(await element.getAttribute("data-pill"));
        pills.push(pillFromBox(n, await element.boundingBox(), area));
      }
      writePills(`agent/${name}.png`, pills, "render-transcript");
      stamps[name] = stamp(session);
      console.log(`agent/${name}.png: ${pills.length} pill(s)`);
    }
    await close();
  }
  const kept = Object.fromEntries(Object.entries(stamps).filter(([name]) => name in sessions));
  fs.writeFileSync(STAMPS, `${JSON.stringify(kept, null, 2)}\n`);
  console.log(`${todo.length} session(s) rendered. Next: node scripts/build/annotate.mjs`);
}

if (isMain(import.meta.url)) {
  main().catch((error) => {
    console.error(error.message || error);
    process.exit(1);
  });
}
