#!/usr/bin/env node
// Records tools/preview-frame/frame.html with a config to a VP9 WebM (and a JPEG poster).
//   node tools/preview-frame/record.mjs <config.json> --out <file.webm> [--result <clip>] [--size 1920x1080]
//        [--crf 32] [--master <file.mkv>] [--poster <file.jpg> --poster-at <s>]
//   node tools/preview-frame/record.mjs --reencode <master.mkv> --out <file.webm> --crf 28 [--size 1920x1080]
//        (encodes a kept master again at another CRF, without recording the page again)
// The page is laid out in 1280x720 CSS pixels; --size renders it at a higher device scale factor, so a
// 1920x1080 film is the same layout with type, margins and line weights scaled 1.5x (never upscaled).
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
const reencode = opt("reencode");
if (reencode && !out) {
  console.error("usage: record.mjs --reencode <master.mkv> --out <file.webm> --crf 28 [--size 1920x1080]");
  process.exit(2);
}
if (!reencode && (!configPath || configPath.startsWith("--") || !out)) {
  console.error("usage: record.mjs <config.json> --out <file.webm> [--result <clip>] [--size 1920x1080] [--crf 32] [--master <file.mkv>] [--poster <file.jpg> --poster-at <seconds>]");
  process.exit(2);
}
const FPS = 30;
const W = 1280, H = 720; // the page's layout size in CSS pixels
// output size: 1280x720 (default) or any larger 16:9 size, e.g. 1920x1080
const [OW, OH] = opt("size", "1280x720").split("x").map(Number);
if (!(OW >= W) || Math.abs(OW / OH - W / H) > 1e-3 || OW % 2 || OH % 2) {
  console.error("--size must be an even 16:9 size of at least 1280x720, e.g. 1920x1080");
  process.exit(2);
}
const SCALE = OW / W;

if (reencode) {
  const tmp = mkdtempSync(join(tmpdir(), "preview-frame-"));
  try { encodeVp9(resolve(reencode), out, opt("crf", "32"), tmp); } finally { rmSync(tmp, { recursive: true, force: true }); }
  console.log(`wrote ${out}`);
  process.exit(0);
}
const config = JSON.parse(readFileSync(configPath, "utf8"));

// 1. the result clip as numbered stills, fitted into 1280x720 on the frame's ground (never stretched)
const work = mkdtempSync(join(tmpdir(), "preview-frame-"));
try {
  const clip = opt("result") ? resolve(opt("result")) : config.result ? resolve(dirname(configPath), config.result) : null;
  if (clip) {
    const r = spawnSync("ffmpeg", ["-v", "error", "-y", "-i", clip,
      "-vf", `fps=${FPS},scale=${OW}:${OH}:force_original_aspect_ratio=decrease:flags=lanczos,pad=${OW}:${OH}:(ow-iw)/2:(oh-ih)/2:color=0x141413`,
      "-an", join(work, "f%04d.png")], { stdio: "inherit" });
    if (r.status !== 0) throw new Error("ffmpeg could not read the result clip");
    config.filmFrames = readdirSync(work).filter((f) => f.endsWith(".png")).length;
    config.filmFps = FPS;
    config.filmPattern = pathToFileURL(work).href + "/f{frame}.png";
    console.log(`result: ${config.filmFrames} frames`);
  }

  // 2. the page, driven frame by frame
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: SCALE });
  await page.addInitScript((c) => { window.FRAME = c; }, config);
  await page.goto(pathToFileURL(join(here, "frame.html")).href);
  await page.evaluate(() => window.frameReady);
  // the page derives the timeline (typing, hold, process, result) from the config and the clip length
  const end = await page.evaluate(() => window.FRAME_TIMING.end);
  console.log(`length: ${end}s`);

  // 3. stream PNG frames into a lossless master (RGB, so nothing is lost before the one real encode)
  const master = opt("master") ? resolve(opt("master")) : join(work, "master.mkv");
  const ff = spawn("ffmpeg", ["-v", "error", "-y", "-f", "image2pipe", "-framerate", String(FPS), "-i", "-",
    "-an", "-c:v", "libx264rgb", "-qp", "0", "-preset", "veryfast", "-r", String(FPS), master],
    { stdio: ["pipe", "inherit", "inherit"] });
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

  // 4. two-pass VP9 from the master (two passes keep dark gradients and grain cleaner at the same size)
  encodeVp9(master, out, opt("crf", "32"), work);
  console.log(`wrote ${out}${opt("master") ? ` (master: ${master})` : ""}`);

  // 5. poster: a clean still of the chosen moment (not taken from the compressed video)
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

// VP9, BT.709 limited range, 4:2:0, 30 fps, no audio (also used by --reencode).
function encodeVp9(src, dst, crf, tmp) {
  const common = ["-v", "error", "-y", "-i", src, "-an",
    "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p",
    "-c:v", "libvpx-vp9", "-crf", String(crf), "-b:v", "0", "-row-mt", "1", "-tile-columns", OW >= 1920 ? "2" : "1",
    "-auto-alt-ref", "1", "-lag-in-frames", "25", "-g", "150", "-deadline", "good",
    "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv", "-r", String(FPS)];
  const log = join(tmp, "vp9pass");
  for (const [pass, extra, target] of [[1, ["-cpu-used", "4"], ["-f", "null", "-"]], [2, ["-cpu-used", "1"], [dst]]]) {
    const r = spawnSync("ffmpeg", [...common, ...extra, "-pass", String(pass), "-passlogfile", log, ...target], { stdio: "inherit" });
    if (r.status !== 0) throw new Error(`VP9 pass ${pass} failed`);
  }
}
