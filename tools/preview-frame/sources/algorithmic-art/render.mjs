#!/usr/bin/env node
// Renders render.html frame by frame at 1920x1080 into numbered PNGs.
//   node render.mjs --out frames/ [--frames 300] [--seed 137508] [--only 60,150,240]
// --only renders every frame (the piece is stateful) but writes just the listed ones (for studying stills).
import { mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const here = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const opt = (n, d) => { const i = args.indexOf(`--${n}`); return i === -1 ? d : args[i + 1]; };
const out = resolve(opt("out", "frames"));
const frames = Number(opt("frames", "300"));
const only = opt("only") ? new Set(opt("only").split(",").map(Number)) : null;
mkdirSync(out, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
const url = pathToFileURL(join(here, "render.html")).href + (opt("seed") ? `?seed=${opt("seed")}` : "");
await page.goto(url);
await page.evaluate(() => window.ready);
const t0 = Date.now();
for (let f = 0; f < frames; f++) {
  await page.evaluate(() => window.step());
  if (!only || only.has(f)) await page.screenshot({ path: join(out, `f${String(f).padStart(4, "0")}.png`), type: "png" });
  if (f % 30 === 0) console.log(`frame ${f}/${frames} (${((Date.now() - t0) / 1000).toFixed(1)}s)`);
}
await browser.close();
console.log(`wrote ${only ? only.size : frames} frames to ${out}`);
