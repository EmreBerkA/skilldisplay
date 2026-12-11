// node make.mjs <outdir> [only]  - renders the cloth images with headless Chromium
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { clothSpec } from "./specs.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const out = path.resolve(process.argv[2] || "out");
const only = process.argv[3];
fs.mkdirSync(out, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto("file://" + path.join(here, "cloth.html"));

async function save(name, fnBody, arg) {
  if (only && !name.startsWith(only)) return;
  const t = Date.now();
  const data = await page.evaluate(([body, a]) => { const f = new Function("a", body); return f(a).toDataURL("image/png"); }, [fnBody, arg]);
  fs.writeFileSync(path.join(out, name), Buffer.from(data.split(",")[1], "base64"));
  console.log(name, ((Date.now() - t) / 1000).toFixed(1) + "s");
}

// 1. a flat swatch of each cloth (documents, social cards)
for (const id of ["scaur", "gill", "tarn", "rigg"]) {
  await save(`swatch-${id}.png`, "return renderCloth(a)", clothSpec(id, 1400, 1400, 8, { rot: 0.0 }));
}
// 2. macro close-up of Scaur, yarn by yarn (slide cover, social cover)
await save("macro-scaur.png", "return renderCloth(a)", clothSpec("scaur", 2400, 1500, 34, { rot: 0.0, oy: 3.3 }));

// 3. the sample bunch: four pinked swatches fanned on a dark board
const bw = 2600, bh = 1500;
await save("bunch.png", `
  const S = a.sw.map(s => ({ ...s, canvas: renderCloth(s.spec) }));
  return renderBunch({ w: a.w, h: a.h, ground: ["#3a332c", "#191715"], swatches: S });
`, {
  w: bw, h: bh,
  sw: [
    { spec: clothSpec("rigg", 760, 1000, 10, { falloff: false }), x: 1650, y: 230, w: 700, h: 940, tooth: 18, r: 0.10, seed: 4, hair: "#b07a46" },
    { spec: clothSpec("tarn", 760, 1000, 10, { falloff: false }), x: 1180, y: 250, w: 700, h: 940, tooth: 18, r: 0.035, seed: 5, hair: "#c9bea6" },
    { spec: clothSpec("gill", 760, 1000, 10, { falloff: false }), x: 720, y: 270, w: 700, h: 940, tooth: 18, r: -0.03, seed: 6, hair: "#7d7448" },
    { spec: clothSpec("scaur", 760, 1000, 10, { falloff: false }), x: 250, y: 300, w: 700, h: 940, tooth: 18, r: -0.09, seed: 7, hair: "#b9a88a" },
  ],
});

// 4. the same bunch stacked tighter, close to square (social cover)
await save("bunch-stack.png", `
  const S = a.sw.map(s => ({ ...s, canvas: renderCloth(s.spec) }));
  return renderBunch({ w: a.w, h: a.h, ground: ["#3a332c", "#191715"], swatches: S });
`, {
  w: 1600, h: 1420,
  sw: [
    { spec: clothSpec("rigg", 760, 1000, 10, { falloff: false }), x: 830, y: 170, w: 620, h: 900, tooth: 16, r: 0.12, seed: 4, hair: "#b07a46" },
    { spec: clothSpec("tarn", 760, 1000, 10, { falloff: false }), x: 590, y: 200, w: 620, h: 900, tooth: 16, r: 0.05, seed: 5, hair: "#c9bea6" },
    { spec: clothSpec("gill", 760, 1000, 10, { falloff: false }), x: 350, y: 240, w: 620, h: 900, tooth: 16, r: -0.02, seed: 6, hair: "#7d7448" },
    { spec: clothSpec("scaur", 760, 1000, 10, { falloff: false }), x: 120, y: 290, w: 620, h: 900, tooth: 16, r: -0.08, seed: 7, hair: "#b9a88a" },
  ],
});
await browser.close();
