// node render.cjs shots/<name>.json out.f32  -> raw float32 RGB (linear), row 0 = bottom. Renders terrain.html in tiles with SwiftShader.
const { chromium } = require("playwright");
const fs = require("fs"); const path = require("path");
(async () => {
  const P = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
  const out = process.argv[3];
  const T = P.tile || 240;
  const b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  const pg = await b.newPage({ viewport: { width: 400, height: 300 } });
  pg.on("pageerror", e => console.error("pageerror", e.message));
  await pg.goto("file://" + path.join(__dirname, "terrain.html") + "#" + encodeURIComponent(JSON.stringify(P)));
  await pg.waitForFunction(() => window.ready === true);
  const buf = Buffer.alloc(P.w * P.h * 12);
  const t0 = Date.now(); let n = 0; const tot = Math.ceil(P.w/T)*Math.ceil(P.h/T);
  for (let y = 0; y < P.h; y += T) for (let x = 0; x < P.w; x += T) {
    const tw = Math.min(T, P.w - x), th = Math.min(T, P.h - y);
    const b64 = await pg.evaluate(([x, y, tw, th]) => window.renderTile(x, y, tw, th), [x, y, tw, th]);
    const tb = Buffer.from(b64, "base64");
    for (let r = 0; r < th; r++) tb.copy(buf, ((y + r) * P.w + x) * 12, r * tw * 12, (r + 1) * tw * 12);
    if (++n % 10 === 0) process.stdout.write(`${n}/${tot} ${((Date.now()-t0)/1000).toFixed(0)}s\n`);
  }
  fs.writeFileSync(out, buf);
  console.log(`done ${P.w}x${P.h} in ${((Date.now()-t0)/1000).toFixed(1)}s`);
  await b.close();
})();
