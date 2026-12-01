// Procedural meteorite slices for the Selvane lot images. No libraries; everything is seeded,
// so every render (and every film frame) is identical.
//   drawStone(canvas, kind, seed)   kind: 'pallasite' | 'iron' | 'chondrite' | 'mesosiderite'

(() => {
function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}
function hash2(x, y, s) {
  let h = (x * 374761393 + y * 668265263 + s * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function vnoise(x, y, s) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash2(xi, yi, s), b = hash2(xi + 1, yi, s), c = hash2(xi, yi + 1, s), d = hash2(xi + 1, yi + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function fbm(x, y, s, oct = 4) {
  let a = 0, f = 1, w = 0.5;
  for (let i = 0; i < oct; i++) { a += w * vnoise(x * f, y * f, s + i * 17); f *= 2.03; w *= 0.5; }
  return a / (1 - Math.pow(0.5, oct));
}
const mix = (a, b, t) => a + (b - a) * t;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };

// The slab outline: a rounded, slightly lopsided disc whose radius wanders with noise.
function slabMask(nx, ny, seed, aspect) {
  const x = nx / aspect, y = ny;
  const r = Math.hypot(x, y), a = Math.atan2(y, x);
  const wob = 0.86 + 0.08 * Math.sin(a * 2 + seed) + 0.05 * Math.sin(a * 3 + seed * 1.7)
    + 0.06 * (fbm(Math.cos(a) * 1.6 + 5, Math.sin(a) * 1.6 + 5, seed, 3) - 0.5)
    - 0.07 * smooth(0.55, 1, Math.cos(a - 0.9)) ; // one flat cut face, upper right
  return wob - r; // > 0 inside
}

function drawStone(canvas, kind, seed = 7) {
  const W = canvas.width, H = canvas.height;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(W, H);
  const d = img.data;
  const R = rng(seed);
  const aspect = W / H;
  const scale = Math.min(W, H);

  // Voronoi seeds on a jittered grid (crystals for pallasite, chondrules for chondrite)
  const cell = kind === 'pallasite' ? 0.105 : kind === 'mesosiderite' ? 0.07 : 0.06;
  const gx = Math.ceil(aspect / cell) + 4, gy = Math.ceil(1 / cell) + 4;
  const pts = new Float32Array(gx * gy * 2), meta = new Float32Array(gx * gy * 4);
  for (let j = 0; j < gy; j++) for (let i = 0; i < gx; i++) {
    const k = j * gx + i;
    pts[k * 2] = (i + 0.04 + 0.92 * R()) * cell; pts[k * 2 + 1] = (j + 0.04 + 0.92 * R()) * cell;
    meta[k * 4] = R(); meta[k * 4 + 1] = R(); meta[k * 4 + 2] = R(); meta[k * 4 + 3] = R();
  }
  // light from the upper left
  const Lx = -0.62, Ly = -0.78;

  for (let py = 0; py < H; py++) {
    for (let px = 0; px < W; px++) {
      const o = (py * W + px) * 4;
      const sx = (px / W - 0.5) * 2 * aspect / 0.92, sy = (py / H - 0.5) * 2 / 0.92;
      const m = slabMask(sx, sy, seed, aspect > 1 ? Math.min(aspect, 1.28) : 1);
      // soft shadow cast down-right by the slab
      const sh = slabMask(sx - 0.05, sy - 0.07, seed, aspect > 1 ? Math.min(aspect, 1.28) : 1);
      if (m <= 0) {
        const shadow = smooth(-0.12, 0.04, sh) * 0.75;
        d[o] = 0; d[o + 1] = 0; d[o + 2] = 0; d[o + 3] = Math.round(shadow * 255);
        continue;
      }
      // domain-warped coordinates in slab space
      const ux = px / scale, uy = py / scale;
      const wx = ux + 0.06 * (fbm(ux * 5, uy * 5, seed + 3, 3) - 0.5);
      const wy = uy + 0.06 * (fbm(ux * 5 + 9, uy * 5 + 9, seed + 5, 3) - 0.5);
      const ci = Math.floor(wx / cell) + 2, cj = Math.floor(wy / cell) + 2;
      let f1 = 9, f2 = 9, f3 = 9, k1 = 0;
      for (let j = cj - 1; j <= cj + 1; j++) for (let i = ci - 1; i <= ci + 1; i++) {
        if (i < 0 || j < 0 || i >= gx || j >= gy) continue;
        const k = j * gx + i;
        const dx = pts[k * 2] - 2 * cell - wx, dy = pts[k * 2 + 1] - 2 * cell - wy;
        const dd = dx * dx + dy * dy;
        if (dd < f1) { f3 = f2; f2 = f1; f1 = dd; k1 = k; } else if (dd < f2) { f3 = f2; f2 = dd; } else if (dd < f3) f3 = dd;
      }
      f1 = Math.sqrt(f1); f2 = Math.sqrt(f2); f3 = Math.sqrt(f3);
      // rounded crystals: near a corner (third seed close too) the metal seam widens
      const edge = Math.min(f2 - f1, (f3 - f1) * 0.62);
      const m0 = meta[k1 * 4], m1 = meta[k1 * 4 + 1], m2 = meta[k1 * 4 + 2], m3 = meta[k1 * 4 + 3];

      // normal-ish: polished flat face, slight bevel at the rim
      const grain = fbm(ux * 90, uy * 90, seed + 11, 2);
      // light falloff across the face (a pool of light from the upper left)
      const pool = clamp(1.05 - 0.38 * Math.hypot(sx + 0.55, sy + 0.6));

      let r, g, b;
      // polished iron-nickel: dark steel with one broad sheen band from the light (anisotropic)
      const band = (sx * 0.62 + sy * 0.78);
      const sheen = Math.exp(-Math.pow((band + 0.35) / 0.32, 2));
      const metalSpec = sheen * (0.75 + 0.25 * fbm(ux * 3, uy * 3, seed + 8, 2));
      const metalBase = 0.13 + 0.12 * pool + 0.72 * metalSpec * metalSpec + 0.05 * grain;
      let metal = [metalBase * 196, metalBase * 198, metalBase * 200];

      if (kind === 'pallasite') {
        const thick = 0.007 + 0.02 * m3 * m3 + 0.008 * fbm(ux * 22, uy * 22, seed + 7, 3);
        const isPool = m0 < 0.13; // some cells are all metal
        const t = smooth(thick, thick + 0.0035, edge);
        if (isPool || t <= 0) { [r, g, b] = metal; }
        else {
          // olivine, lit from behind: dark amber at the rim, glowing towards the heart
          const green = m1 > 0.62 ? (m1 - 0.62) / 0.38 : 0;
          const deep = m1 < 0.14;
          const rimC = deep ? [70, 22, 6] : [86, 44, 10];
          const midC = deep ? [160, 60, 14] : [mix(204, 150, green), mix(124, 140, green), mix(28, 34, green)];
          const hotC = deep ? [228, 128, 40] : [mix(250, 222, green), mix(206, 214, green), mix(104, 96, green)];
          // depth: dark only right at the rim, then a soft fall-off from the crystal's centre (no skeleton creases)
          const depth = smooth(0, 0.02, edge - thick) * (0.35 + 0.65 * smooth(cell * 0.8, cell * 0.05, f1));
          const cloud = 0.55 + 0.7 * fbm(ux * 11 + m2 * 40, uy * 11, seed + 4, 4);
          const opaque = m2 < 0.16 ? 0.42 : 1; // clouded crystals stay dark
          const lit = clamp((0.04 + 0.96 * depth) * cloud * opaque * (0.42 + 0.62 * pool));
          let cr, cg, cb;
          if (lit < 0.5) { const q = lit / 0.5; cr = mix(rimC[0], midC[0], q); cg = mix(rimC[1], midC[1], q); cb = mix(rimC[2], midC[2], q); }
          else { const q = (lit - 0.5) / 0.5; cr = mix(midC[0], hotC[0], q); cg = mix(midC[1], hotC[1], q); cb = mix(midC[2], hotC[2], q); }
          // hairline fractures, darker and slightly reflective
          const fr = (1 - smooth(0.002, 0.007, Math.abs(fbm(ux * 18 + m0 * 50, uy * 18, seed + 21, 3) - 0.5))) * smooth(0.4, 0.7, fbm(ux * 4, uy * 4, seed + 30, 2));
          cr += (255 - cr) * 0.22 * fr; cg += (236 - cg) * 0.22 * fr; cb += (190 - cb) * 0.22 * fr;
          // a surface glint where the polish catches the light
          const gl = 0.32 * metalSpec * (0.6 + 0.4 * grain);
          cr += 255 * gl; cg += 244 * gl; cb += 220 * gl;
          // the metal seam darkens into the crystal (shadowed contact)
          r = mix(metal[0] * 0.7, cr, t); g = mix(metal[1] * 0.7, cg, t); b = mix(metal[2] * 0.7, cb, t);
        }
      } else if (kind === 'iron') {
        // etched iron: strong Widmanstätten bands
        // three lamella directions, each owning a patch of the slice (Widmanstätten)
        const pick = fbm(ux * 3, uy * 3, seed + 40, 2);
        const ang = pick < 0.42 ? 0.5 : pick < 0.58 ? 1.55 : 2.6;
        const q = (ux * Math.cos(ang) + uy * Math.sin(ang)) * 46 + 3 * fbm(ux * 8, uy * 8, seed + 41, 2);
        const band = smooth(0.35, 0.55, Math.abs(Math.sin(q * 3.14159)) * (0.7 + 0.5 * fbm(ux * 20, uy * 2, seed + 42, 2)));
        const v = 0.22 + 0.22 * pool + 0.4 * metalSpec + 0.12 * band + 0.05 * grain;
        r = v * 190; g = v * 186; b = v * 178;
      } else if (kind === 'chondrite') {
        // grey stony matrix with round chondrules and specks of metal
        const ch = smooth(0.026, 0.02, f1) * (m0 < 0.55 ? 1 : 0);
        const v = 0.24 + 0.18 * pool + 0.1 * grain;
        r = mix(v * 150, (0.42 + 0.2 * m1) * 200 * pool, ch); g = mix(v * 142, (0.4 + 0.2 * m1) * 186 * pool, ch); b = mix(v * 128, (0.36 + 0.2 * m1) * 168 * pool, ch);
        const speck = hash2(Math.floor(px / 2), Math.floor(py / 2), seed) > 0.985 ? 1 : 0;
        if (speck) { r = g = b = 200 * pool; }
      } else { // mesosiderite: metal and dark silicate, mottled
        const n = fbm(ux * 9, uy * 9, seed + 2, 4);
        const t = smooth(0.48, 0.55, n);
        const sil = 0.2 + 0.12 * pool + 0.08 * grain;
        r = mix(sil * 140, metal[0], t); g = mix(sil * 132, metal[1], t); b = mix(sil * 122, metal[2], t);
      }
      // cut rim: a thin dark weathered band
      const rimBand = 1 - smooth(0.0, 0.018, m);
      r = mix(r, 58, rimBand * 0.85); g = mix(g, 40, rimBand * 0.85); b = mix(b, 28, rimBand * 0.85);
      // soften the very edge (anti-alias)
      const aa = smooth(0, 0.004, m);
      const sha = smooth(-0.12, 0.04, sh) * 0.75;
      d[o] = clamp(r, 0, 255); d[o + 1] = clamp(g, 0, 255); d[o + 2] = clamp(b, 0, 255);
      d[o + 3] = Math.round(255 * (aa + (1 - aa) * sha));
      if (aa < 1) { d[o] *= aa; d[o + 1] *= aa; d[o + 2] *= aa; } // premultiplied toward the shadow's black
    }
  }
  ctx.putImageData(img, 0, 0);
}

window.drawStone = drawStone;
})();
