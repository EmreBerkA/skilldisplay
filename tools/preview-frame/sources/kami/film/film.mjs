// node film.mjs [--credits] [--out film.mp4] [--stills 1.0,5.2] [--fps 30]
// Films film.html frame by frame (1920x1080) into a near-lossless x264 master.
import { createRequire } from "node:module";
import { spawn } from "node:child_process";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const { chromium } = createRequire(import.meta.url)("playwright");

const here = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const credits = args.includes("--credits");
const out = path.resolve(opt("--out", "film.mp4"));
const fps = Number(opt("--fps", 30));
const stills = opt("--stills", null);

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
await page.goto("file://" + path.join(here, "film.html") + (credits ? "?credits" : ""));
// the credit line is set in IBM Plex Sans (OFL), from the repo's own @fontsource package
const plex = path.resolve(opt("--plex", path.join(here, "../../../../../node_modules/@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-400-normal.woff2")));
if (fs.existsSync(plex)) await page.addStyleTag({ content: `@font-face { font-family: "IBM Plex Sans"; src: url("file://${plex}") format("woff2"); font-weight: 400; }` });
else console.warn("IBM Plex Sans not found; pass --plex <woff2>");
await page.evaluate(() => Promise.all([...document.images].map(i => i.decode())).then(() => document.fonts.ready));
const dur = await page.evaluate(() => window.__dur);

async function shot(t) {
  await page.evaluate(t => window.__frame(t), t);
  return page.screenshot({ type: "png", clip: { x: 0, y: 0, width: 1920, height: 1080 } });
}

if (stills) {
  fs.mkdirSync(out, { recursive: true });
  for (const s of stills.split(",").map(Number)) fs.writeFileSync(path.join(out, `still-${s.toFixed(2)}.png`), await shot(s));
} else {
  const n = Math.round(dur * fps);
  const ff = spawn("ffmpeg", ["-loglevel", "error", "-y", "-f", "image2pipe", "-framerate", String(fps), "-c:v", "png", "-i", "-",
    "-c:v", "libx264", "-preset", "slow", "-crf", "8", "-pix_fmt", "yuv420p",
    "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", out], { stdio: ["pipe", "inherit", "inherit"] });
  for (let f = 0; f < n; f++) {
    const buf = await shot(f / fps);
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once("drain", r));
    if (f % 60 === 0) console.log(`frame ${f + 1}/${n}`);
  }
  ff.stdin.end();
  await new Promise(r => ff.on("close", r));
  console.log(`${path.basename(out)} · ${dur.toFixed(1)} s · ${n} frames`);
}
await browser.close();
