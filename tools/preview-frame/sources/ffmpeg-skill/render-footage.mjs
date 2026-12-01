#!/usr/bin/env node
// Renders one shot of footage.html frame by frame and writes it as a flat, ungraded "camera" clip
// (lifted blacks, low contrast and saturation, a slight green cast) for the skill to grade.
//   node render-footage.mjs harbour 12 raw/harbour.mp4
//   node render-footage.mjs bokeh 6 raw/bokeh.mp4 --graded   (no flattening, for comparison)
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const here = dirname(fileURLToPath(import.meta.url));
const [shot, seconds, out] = process.argv.slice(2);
const graded = process.argv.includes("--graded");
const frames = Math.round(Number(seconds) * 30);

const flat = "eq=contrast=0.74:brightness=0.055:saturation=0.62:gamma=1.08,colorbalance=gm=0.035:gs=0.02";
const ff = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", "30", "-c:v", "png", "-i", "-",
  "-vf", (graded ? "" : flat + ",") + "format=yuv420p", "-c:v", "libx264", "-preset", "slow", "-crf", "14",
  "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-movflags", "+faststart", out], { stdio: ["pipe", "inherit", "inherit"] });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
await page.goto(pathToFileURL(join(here, "footage.html")).href);
await page.waitForFunction(() => window.ready);
for (let f = 0; f < frames; f++) {
  await page.evaluate(([s, t]) => window.draw(s, t), [shot, f / 30]);
  const png = await page.locator("canvas").screenshot({ type: "png" });
  if (!ff.stdin.write(png)) await new Promise(r => ff.stdin.once("drain", r));
  if (f % 60 === 0) console.log(`${shot} ${f}/${frames}`);
}
ff.stdin.end();
await new Promise(r => ff.on("close", r));
await browser.close();
console.log(`wrote ${out}`);
