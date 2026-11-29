#!/usr/bin/env node
// Records tools/preview-frame/frame.html with a config to a 1280x720 VP9 WebM (and a JPEG poster).
//   node tools/preview-frame/record.mjs <config.json> --out <file.webm> [--result <clip>] [--poster <file.jpg> --poster-at <s>] [--crf 32]
// Needs: FFmpeg on PATH, Playwright with Chromium, and `npm ci` in the repo (for the IBM Plex fonts).
import { spawn, spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const here = dirname(fileURLToPath(import.meta.url));

const args = process.argv.slice(2);
const opt = (name, def) => {
  const i = args.indexOf(`--${name}`);
  return i === -1 ? def : args[i + 1];
};
const configPath = args[0];
const out = opt("out");
if (!configPath || configPath.startsWith("--") || !out) {
  console.error("usage: record.mjs <config.json> --out <file.webm> [--poster <file.jpg> --poster-at <seconds>] [--crf 32]");
  process.exit(2);
}
const config = JSON.parse(readFileSync(configPath, "utf8"));
const FPS = 30;
const W = 1280, H = 720;

// 1. the result clip as numbered stills, fitted into 1280x720 on the frame's ground (never stretched)
const work = mkdtempSync(join(tmpdir(), "preview-frame-"));
try {
  const clip = opt("result") ? resolve(opt("result")) : config.result ? resolve(dirname(configPath), config.result) : null;
  if (clip) {
    const r = spawnSync("ffmpeg", ["-v", "error", "-y", "-i", clip,
      "-vf", `fps=${FPS},scale=${W}:${H}:force_original_aspect_ratio=decrease,pad=${W}:${H}:(ow-iw)/2:(oh-ih)/2:color=0x141413`,
      "-an", join(work, "f%04d.png")], { stdio: "inherit" });
    if (r.status !== 0) throw new Error("ffmpeg could not read the result clip");
    config.filmFrames = readdirSync(work).filter((f) => f.endsWith(".png")).length;
    config.filmFps = FPS;
    config.filmPattern = pathToFileURL(work).href + "/f{frame}.png";
    console.log(`result: ${config.filmFrames} frames`);
  }

  // 2. the page, driven frame by frame
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  await page.addInitScript((c) => { window.FRAME = c; }, config);
  await page.goto(pathToFileURL(join(here, "frame.html")).href);
  await page.evaluate(() => window.frameReady);
  // the page derives the timeline (typing, hold, process, result) from the config and the clip length
  const end = await page.evaluate(() => window.FRAME_TIMING.end);
  console.log(`length: ${end}s`);

  // 3. stream PNG frames into a VP9 encode
  const crf = opt("crf", "32");
  const ff = spawn("ffmpeg", ["-v", "error", "-y", "-f", "image2pipe", "-framerate", String(FPS), "-i", "-",
    "-an", "-c:v", "libvpx-vp9", "-crf", crf, "-b:v", "0", "-row-mt", "1", "-deadline", "good", "-cpu-used", "1",
    "-vf", "scale=out_color_matrix=bt709:out_range=tv", "-pix_fmt", "yuv420p",
    "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv",
    "-r", String(FPS), out], { stdio: ["pipe", "inherit", "inherit"] });
  const done = new Promise((ok, fail) => ff.on("close", (c) => (c === 0 ? ok() : fail(new Error(`ffmpeg exited ${c}`)))));
  const total = Math.round(end * FPS);
  for (let i = 0; i < total; i++) {
    await page.evaluate((t) => window.frameAt(t), i / FPS);
    const png = await page.screenshot({ type: "png" });
    if (!ff.stdin.write(png)) await new Promise((r) => ff.stdin.once("drain", r));
    if (i % 60 === 0) console.log(`frame ${i}/${total}`);
  }
  ff.stdin.end();
  await done;
  console.log(`wrote ${out}`);

  // 4. poster: a clean still of the chosen moment (not taken from the compressed video)
  const poster = opt("poster");
  if (poster) {
    await page.evaluate((t) => window.frameAt(t), Number(opt("poster-at", String(end * 0.7))));
    writeFileSync(poster, await page.screenshot({ type: "jpeg", quality: Number(opt("poster-quality", "82")) }));
    console.log(`wrote ${poster}`);
  }
  await browser.close();
} finally {
  rmSync(work, { recursive: true, force: true });
}
