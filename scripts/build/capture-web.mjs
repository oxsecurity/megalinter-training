#!/usr/bin/env node
// Takes the screenshots of the web pages a learner goes through (GitHub, the course site), and finds
// where their pills go.
//
//   CDP_URL=http://127.0.0.1:9223 FORK_OWNER=<login> node scripts/build/capture-web.mjs [name...]   # all, or the ones named
//
// {{FORK_OWNER}} in the spec is the GitHub account owning the fork whose pages are captured (FORK_OWNER).
//
// The captures live in labs/_assets/web-captures.json. Each one: the page (url), what to do on it before
// the picture (steps: click, fill, type, check, press, hover, scroll, scrollTop, wait), the area kept
// (clip: selectors whose boxes are joined, with a margin "pad" ("padTop" above) and extra height below "extend", or a
// rectangle), and the elements the pills point at
// (pills: n and a Playwright selector, or selectors whose boxes are joined, such as the rows of a diff, place "left" for a wide box; variants: other sets of pills on
// the same picture, for another step). The picture is written to
// labs/_assets/web/<name>.png and the pills to annotations.json, then scripts/build/annotate.mjs draws
// them.
//
// GitHub pages need a signed-in session: run it against a Chrome started with remote debugging and
// signed in to the account of a fork that has walked the labs (CDP_URL). It never clicks a button that
// changes anything: a form is filled to show it, never submitted. Pages showing an e-mail address or a
// token are not captured.
//
// Captures that can not be taken again (a state the fork has left, such as a brand new fork) are
// imported pictures: they are committed in labs/_assets/web/ and their pills are written by hand in
// annotations.json, with an "origin" saying where they come from. A capture whose page needs a state set up
// for it (a throwaway pull request, closed afterwards) is "frozen": skipped unless named on the command line.
import fs from "node:fs";
import path from "node:path";
import { ASSETS, pillFromBox, writePills } from "./annotate.mjs";
import { openPage } from "../lib/browser.mjs";
import { isMain } from "../lib/util.mjs";

const SPEC = path.join(ASSETS, "web-captures.json");

async function run(page, step) {
  const [action, value] = Object.entries(step)[0];
  const target = (selector) => page.locator(selector).first();
  switch (action) {
    case "click":
      return target(value).click();
    case "fill":
      return target(value[0]).fill(value[1]);
    case "check":
      return target(value).check();
    case "type":
      return page.keyboard.type(value);
    case "press":
      return page.keyboard.press(value);
    case "hover":
      return target(value).hover();
    case "scroll":
      return target(value).scrollIntoViewIfNeeded();
    // The element near the top of the window, below the sticky header GitHub shows once scrolled
    case "scrollTop":
      return target(value).evaluate((element) => window.scrollBy(0, element.getBoundingClientRect().top - 120));
    case "wait":
      return typeof value === "number" ? page.waitForTimeout(value) : target(value).waitFor();
    // Every element matching the selector removed from the page: checks of apps a learner does not have
    // (the maintainer's fork runs Socket Security) never appear in the course
    case "remove":
      return page.locator(value).evaluateAll((elements) => elements.forEach((element) => element.remove()));
    // [selector, text]: the text of an element, such as a count of checks that still counts removed ones
    case "setText":
      return target(value[0]).evaluate((element, text) => {
        element.textContent = text;
      }, value[1]);
    default:
      throw new Error(`unknown step "${action}"`);
  }
}

async function area(page, clip) {
  if (!clip) {
    const size = page.viewportSize();
    return { x: 0, y: 0, width: size.width, height: size.height };
  }
  if (clip.selectors) {
    const boxes = [];
    for (const selector of clip.selectors) {
      const box = await page.locator(selector).first().boundingBox();
      if (!box) throw new Error(`clip: "${selector}" is not on the page`);
      boxes.push(box);
    }
    const pad = clip.pad ?? 12;
    const x = Math.max(0, Math.min(...boxes.map((b) => b.x)) - pad);
    const y = Math.max(0, Math.min(...boxes.map((b) => b.y)) - (clip.padTop ?? pad));
    const right = Math.max(...boxes.map((b) => b.x + b.width)) + pad;
    const bottom = Math.max(...boxes.map((b) => b.y + b.height)) + pad + (clip.extend ?? 0);
    const width = clip.width ?? right - x;
    return { x: clip.x ?? x, y, width: Math.round(width), height: Math.round(clip.maxHeight ? Math.min(bottom - y, clip.maxHeight) : bottom - y) };
  }
  return clip;
}

async function capture(page, name, entry) {
  await page.setViewportSize({ width: entry.viewport?.[0] ?? 1440, height: entry.viewport?.[1] ?? 900 });
  await page.emulateMedia({ colorScheme: entry.colorScheme ?? "light" });
  // GitHub pages never reach network idle: the load event and a short wait
  await page.goto(entry.url, { waitUntil: "load" });
  await page.waitForTimeout(entry.settle ?? 2500);
  for (const step of entry.steps || []) {
    await run(page, step);
    await page.waitForTimeout(400);
  }
  const box = await area(page, entry.clip);
  const pills = [];
  for (const pill of entry.pills || []) {
    const target = await pillTarget(page, pill);
    if (!target) throw new Error(`${name}: pill ${pill.n}, "${pill.selector || pill.selectors}" is not on the page`);
    pills.push(pillFromBox(pill.n, target, box, pill.place));
  }
  // The same picture marked up again for another step: name#variant
  const variants = {};
  for (const [variant, list] of Object.entries(entry.variants || {})) {
    variants[variant] = [];
    for (const pill of list) {
      const target = await pillTarget(page, pill);
      if (!target) throw new Error(`${name}#${variant}: pill ${pill.n}, "${pill.selector || pill.selectors}" is not on the page`);
      variants[variant].push(pillFromBox(pill.n, target, box, pill.place));
    }
  }
  const file = path.join(ASSETS, name);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  await page.screenshot({ path: file, clip: box, scale: "css" });
  writePills(name, pills, "capture-web");
  for (const [variant, list] of Object.entries(variants)) writePills(`${name}#${variant}`, list, "capture-web");
  console.log(`${name}: ${Math.round(box.width)}x${Math.round(box.height)}, ${pills.length} pill(s)`);
}

async function main() {
  const owner = process.env.FORK_OWNER;
  if (!owner) throw new Error("Set FORK_OWNER to the GitHub account owning the fork to capture");
  const spec = JSON.parse(fs.readFileSync(SPEC, "utf8").replaceAll("{{FORK_OWNER}}", owner)).captures;
  const wanted = process.argv.slice(2);
  // A frozen capture shows a state the fork has left (its "frozen" says how to bring it back): taken only when named
  const todo = Object.entries(spec).filter(([name, entry]) => (wanted.length === 0 ? !entry.frozen : wanted.some((w) => name.includes(w))));
  const { page, close } = await openPage();
  try {
    for (const [name, entry] of todo) {
      await capture(page, name, entry);
    }
  } finally {
    await close();
  }
  console.log("Next: node scripts/build/annotate.mjs");
}

if (isMain(import.meta.url)) {
  main().catch((error) => {
    console.error(error.message || error);
    process.exit(1);
  });
}

// The box a pill points at: one element, or the boxes of several joined (the rows of a diff)
async function pillTarget(page, pill) {
  const boxes = [];
  for (const selector of pill.selectors || [pill.selector]) {
    const found = await page.locator(selector).first().boundingBox();
    if (!found) return null;
    boxes.push(found);
  }
  const x = Math.min(...boxes.map((b) => b.x));
  const y = Math.min(...boxes.map((b) => b.y));
  const right = Math.max(...boxes.map((b) => b.x + b.width));
  const bottom = Math.max(...boxes.map((b) => b.y + b.height));
  return { x, y, width: right - x, height: bottom - y };
}
