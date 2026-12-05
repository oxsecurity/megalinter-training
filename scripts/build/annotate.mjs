#!/usr/bin/env node
// Draws the numbered pills on the screenshots, so a lab can say "click **Create fork** **(2)**" instead of
// describing where a button is.
//
//   node scripts/build/annotate.mjs             # what changed
//   node scripts/build/annotate.mjs --force     # everything
//   node scripts/build/annotate.mjs --check     # nothing is missing or stale (CI)
//
// The sources stay untouched: labs/_assets/web/ (pages, from capture-web.mjs) and labs/_assets/agent/
// (agent sessions, from render-transcript.mjs) are overwritten each time they are taken again. The
// annotated copies are written under labs/_assets/annotated/, which is what the labs reference.
//
// The pills live in labs/_assets/annotations.json, in percent of the image: a capture taken again at
// another size keeps them in place. The capture tools write the pills of the elements they found
// themselves; an image imported as is gets its pills by hand. Each pill: n (its number), x/y (the point,
// or the top left corner of the box), w/h (the box, optional), px/py (where the pill sits, when the
// corner of the box is too close to an edge, center: true when px/py is the centre of the pill).
//
// A key may carry a variant after "#", to mark one capture up twice:
//   "web/fork-home.png#branches" -> labs/_assets/annotated/web/fork-home--branches.png
//
// Drawing needs a browser, which CI does not have: the annotated images are committed, and --check
// proves they match their source and their pills. Set CDP_URL to draw in an already-running Chrome.
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { openPage, pngSize } from "../lib/browser.mjs";
import { pillColor } from "../lib/pills.mjs";
import { ROOT, isMain } from "../lib/util.mjs";

export const ASSETS = path.join(ROOT, "labs", "_assets");
export const SPEC = path.join(ASSETS, "annotations.json");
const OUT_ROOT = path.join(ASSETS, "annotated");
const STAMPS = path.join(OUT_ROOT, ".stamps.json");

export function annotatedName(key) {
  const [rel, variant] = key.split("#");
  if (!variant) {
    return rel;
  }
  const ext = path.extname(rel);
  return `${rel.slice(0, -ext.length)}--${variant}${ext}`;
}

export function readSpec() {
  return fs.existsSync(SPEC) ? JSON.parse(fs.readFileSync(SPEC, "utf8")) : { images: {} };
}

// The capture tools replace the pills of their own images and keep the others
export function writePills(key, pills, origin) {
  const spec = readSpec();
  spec.images = spec.images || {};
  spec.images[key] = { origin, pills };
  spec.images = Object.fromEntries(Object.entries(spec.images).sort(([a], [b]) => a.localeCompare(b)));
  fs.writeFileSync(SPEC, `${JSON.stringify(spec, null, 2)}\n`);
}

// The box of an element, in percent of the captured area, rounded so the spec stays readable
export function pillFromBox(n, box, area, place = "corner") {
  const pct = (value, total) => Math.round((value / total) * 1000) / 10;
  const pill = { n, x: pct(box.x - area.x, area.width), y: pct(box.y - area.y, area.height), w: pct(box.width, area.width), h: pct(box.height, area.height) };
  // The pill on the left edge of the box, at mid-height, for wide boxes whose corner sits on the frame
  if (place === "left") {
    return { ...pill, px: pill.x, py: Math.round((pill.y + pill.h / 2) * 10) / 10 };
  }
  // The pill centred just left of the box, for a field whose label sits on its corner
  if (place === "before") {
    return { ...pill, px: pct(box.x - area.x - 20, area.width), py: Math.round((pill.y + pill.h / 2) * 10) / 10, center: true };
  }
  return pill;
}

function hash(source, entry) {
  return crypto
    .createHash("sha1")
    .update(fs.readFileSync(source))
    .update(JSON.stringify(entry.pills || []))
    .digest("hex")
    .slice(0, 16);
}

function html(dataUri, size, pills) {
  const shapes = pills
    .map((pill) => {
      const color = pillColor(pill.n);
      const box =
        pill.w && pill.h ? `<div class="box" style="left:${pill.x}%;top:${pill.y}%;width:${pill.w}%;height:${pill.h}%;border-color:${color}"></div>` : "";
      const px = pill.px ?? pill.x;
      const py = pill.py ?? pill.y;
      const center = pill.center ? "transform:translate(-50%,-50%);" : "";
      return `${box}<div class="pill" style="left:${px}%;top:${py}%;${center}background:${color}">${pill.n}</div>`;
    })
    .join("");
  return `<!doctype html><html><head><meta charset="utf-8"><style>
    html,body{margin:0;padding:0}
    #wrap{position:relative;width:${size.width}px;height:${size.height}px}
    #wrap img{display:block;width:${size.width}px;height:${size.height}px}
    .box{position:absolute;border:3px solid;border-radius:6px;box-sizing:border-box;
         box-shadow:0 0 0 2px rgba(255,255,255,.75),0 2px 10px rgba(0,0,0,.35)}
    .pill{position:absolute;transform:translate(-60%,-60%);
          min-width:28px;height:28px;padding:0 6px;border-radius:14px;box-sizing:border-box;
          display:flex;align-items:center;justify-content:center;
          font:700 17px/1 "Segoe UI",system-ui,sans-serif;color:#fff;
          border:2px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,.5)}
  </style></head><body><div id="wrap"><img src="${dataUri}">${shapes}</div></body></html>`;
}

export function plan({ force = false } = {}) {
  const entries = Object.entries(readSpec().images || {});
  const stamps = fs.existsSync(STAMPS) ? JSON.parse(fs.readFileSync(STAMPS, "utf8")) : {};
  const problems = [];
  const todo = [];
  for (const [key, entry] of entries) {
    const source = path.join(ASSETS, key.split("#")[0]);
    if (!fs.existsSync(source)) {
      problems.push(`${key}: no such screenshot (labs/_assets/${key.split("#")[0]})`);
      continue;
    }
    const out = path.join(OUT_ROOT, annotatedName(key));
    const stamp = hash(source, entry);
    if (force || !fs.existsSync(out) || stamps[key] !== stamp) {
      todo.push({ key, source, out, entry, stamp });
    }
  }
  const stale = Object.keys(stamps).filter((key) => !entries.some(([k]) => k === key));
  return { entries, stamps, problems, todo, stale };
}

async function main() {
  const check = process.argv.includes("--check");
  const { entries, stamps, problems, todo, stale } = plan({ force: process.argv.includes("--force") });
  if (problems.length > 0) {
    problems.forEach((problem) => console.error(problem));
    process.exit(1);
  }
  if (check) {
    if (todo.length === 0 && stale.length === 0) {
      console.log(`${entries.length} annotated screenshot(s), all current`);
      return;
    }
    todo.forEach((item) => console.error(`missing or stale: labs/_assets/annotated/${annotatedName(item.key)}`));
    stale.forEach((key) => console.error(`no longer in annotations.json: ${key}`));
    console.error("Run: node scripts/build/annotate.mjs");
    process.exit(1);
  }
  for (const key of stale) {
    fs.rmSync(path.join(OUT_ROOT, annotatedName(key)), { force: true });
    delete stamps[key];
  }
  if (todo.length > 0) {
    const { page, close } = await openPage();
    for (const item of todo) {
      const buffer = fs.readFileSync(item.source);
      const size = pngSize(buffer);
      await page.setViewportSize({ width: size.width, height: size.height });
      await page.setContent(html(`data:image/png;base64,${buffer.toString("base64")}`, size, item.entry.pills || []), { waitUntil: "load" });
      fs.mkdirSync(path.dirname(item.out), { recursive: true });
      await page.screenshot({ path: item.out, clip: { x: 0, y: 0, width: size.width, height: size.height }, scale: "css" });
      stamps[item.key] = item.stamp;
      console.log(`${item.key}: ${(item.entry.pills || []).length} pill(s)`);
    }
    await close();
  }
  fs.mkdirSync(OUT_ROOT, { recursive: true });
  const sorted = Object.fromEntries(Object.entries(stamps).sort(([a], [b]) => a.localeCompare(b)));
  fs.writeFileSync(STAMPS, `${JSON.stringify(sorted, null, 2)}\n`);
  console.log(`${todo.length} screenshot(s) annotated, ${entries.length - todo.length} already current`);
}

if (isMain(import.meta.url)) {
  main().catch((error) => {
    console.error(error.message || error);
    process.exit(1);
  });
}
