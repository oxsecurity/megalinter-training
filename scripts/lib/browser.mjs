// The browser of the screenshot tools (scripts/build/annotate.mjs, render-transcript.mjs, capture-web.mjs).
// CDP_URL set: a page in a Chrome already running with remote debugging (signed in to GitHub for the web
// captures, a hidden window so nothing pops up). Otherwise: a headless Chrome of its own, enough to
// render local files.
// playwright-core is a development dependency: CI only runs the --check modes, which never open a browser.
export async function openPage({ width = 1440, height = 900, colorScheme = "light" } = {}) {
  const { chromium } = await import("playwright-core");
  if (process.env.CDP_URL) {
    const browser = await chromium.connectOverCDP(process.env.CDP_URL);
    const page = await browser.contexts()[0].newPage();
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ colorScheme });
    // Closing the page, then the connection, leaves the user's Chrome running
    return {
      page,
      close: async () => {
        await page.close();
        await browser.close();
      },
    };
  }
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  const context = await browser.newContext({ viewport: { width, height }, colorScheme });
  const page = await context.newPage();
  return { page, close: () => browser.close() };
}

// Width and height straight out of the PNG IHDR chunk, so this needs no image library
export function pngSize(buffer) {
  if (buffer.toString("ascii", 1, 4) !== "PNG") {
    throw new Error("Not a PNG");
  }
  return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
}
