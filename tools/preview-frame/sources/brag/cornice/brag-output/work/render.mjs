// Renders the film frame by frame: each frame is seek(t), then a screenshot.
// usage: node render.mjs <url> <outdir> [--stills t1,t2,...] [--fps 30 --dur 11]
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
const [url, out] = process.argv.slice(2);
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const fps = +arg("--fps", 30), dur = +arg("--dur", 11);
const stills = arg("--stills", null);
mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
page.on("pageerror", (e) => console.error("pageerror", e.message));
await page.goto(url);
await page.waitForFunction(() => window.ready === true, null, { timeout: 60000 });
const times = stills ? stills.split(",").map(Number) : [...Array(Math.round(fps * dur)).keys()].map((i) => i / fps);
for (const [i, t] of times.entries()) {
  await page.evaluate((t) => window.seek(t), t);
  const name = stills ? `s-${t.toFixed(2)}.png` : `f${String(i).padStart(4, "0")}.png`;
  await page.screenshot({ path: `${out}/${name}` });
  if (!stills && i % 60 === 0) console.log(`frame ${i + 1}/${times.length}`);
}
await browser.close();
console.log(`done ${times.length} frames`);
