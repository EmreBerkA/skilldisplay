#!/usr/bin/env node
// Renders scene.html frame by frame at 1920x1080 into numbered PNGs.
// Time is driven from here (frame / 30 s), never by requestAnimationFrame, so every frame is exact
// however slow software WebGL (SwiftShader) is.
//   node render.mjs --out frames [--from 0] [--to 300] [--only 0,90,240]
import { createServer } from "node:http";
import { mkdirSync, readFileSync, existsSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, extname, join, resolve, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const here = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const opt = (n, d) => { const i = args.indexOf(`--${n}`); return i === -1 ? d : args[i + 1]; };
const out = resolve(opt("out", "frames"));
const from = Number(opt("from", "0"));
const to = Number(opt("to", "300"));
const only = opt("only") ? opt("only").split(",").map(Number) : null;
mkdirSync(out, { recursive: true });

// tiny static server: ES modules and fonts do not load from file://
const types = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".woff2": "font/woff2", ".css": "text/css" };
const server = createServer((req, res) => {
  const p = normalize(join(here, decodeURIComponent(new URL(req.url, "http://x").pathname)));
  if (!p.startsWith(here) || !existsSync(p)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { "content-type": types[extname(p)] || "application/octet-stream" });
  res.end(readFileSync(p));
});
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const port = server.address().port;

const browser = await chromium.launch({
  args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"],
});
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
page.on("console", (m) => { if (m.type() === "error" || m.type() === "warning") console.log("[page]", m.text()); });
page.on("pageerror", (e) => console.log("[pageerror]", e.message));
await page.goto(`http://127.0.0.1:${port}/scene.html`);
await page.waitForFunction(() => window.ready, null, { timeout: 120000 });
await page.evaluate(() => window.ready);

const list = only ?? Array.from({ length: to - from }, (_, i) => from + i);
const t0 = Date.now();
for (const [k, f] of list.entries()) {
  await page.evaluate((fr) => window.renderFrame(fr), f);
  await page.screenshot({ path: join(out, `f${String(f).padStart(4, "0")}.png`), type: "png" });
  if (k % 10 === 0) console.log(`frame ${f} (${k + 1}/${list.length}, ${((Date.now() - t0) / 1000).toFixed(1)}s)`);
}
await browser.close();
server.close();
console.log(`wrote ${list.length} frames to ${out} in ${((Date.now() - t0) / 1000).toFixed(1)}s`);
