// Render card.html frame by frame (pure function of time) into a lossless master.
//   node render.mjs --out master.mkv [--scale 1.5] [--from 0] [--to T] [--still t --png out.png]
import { chromium } from "playwright";
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
const arg = (k, d) => { const i = process.argv.indexOf("--" + k); return i > 0 ? process.argv[i + 1] : d; };
const ROOT = path.dirname(new URL(import.meta.url).pathname);
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".jpg": "image/jpeg", ".woff2": "font/woff2", ".json": "application/json" };
const srv = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split("?")[0]));
  if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { "content-type": TYPES[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(r);
}).listen(0, "127.0.0.1");
await new Promise(r => srv.on("listening", r));
const url = `http://127.0.0.1:${srv.address().port}/card.html`;
const scale = Number(arg("scale", "1.5"));
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: scale });
await page.goto(url); await page.evaluate(() => window.ready());
const T = await page.evaluate(() => window.T);
const shot = async t => { await page.evaluate(t => { window.seek(t); return window.ready(); }, t); return page.screenshot({ type: "png" }); };
if (arg("still")) { fs.writeFileSync(arg("png"), await shot(Number(arg("still")))); }
else {
  const from = Number(arg("from", "0")), to = Number(arg("to", String(T)));
  const n = Math.round((to - from) * 30);
  const ff = spawn("ffmpeg", ["-v", "error", "-y", "-f", "image2pipe", "-framerate", "30", "-i", "-", "-c:v", "ffv1", "-pix_fmt", "yuv444p", arg("out")], { stdio: ["pipe", "inherit", "inherit"] });
  for (let i = 0; i < n; i++) { const b = await shot(from + i / 30); if (!ff.stdin.write(b)) await new Promise(r => ff.stdin.once("drain", r)); }
  ff.stdin.end(); await new Promise(r => ff.on("close", r));
  console.log(`${n} frames -> ${arg("out")}`);
}
await browser.close(); srv.close();
