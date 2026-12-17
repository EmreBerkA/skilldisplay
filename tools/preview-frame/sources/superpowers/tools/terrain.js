// Harrowmoor: an invented forest terrain, made from seeded noise.
//
// makeTerrain(seed) returns field grids on a 2 m raster over a 1600 x 1000 m area (x east, y south,
// metres): height, vegetation density, wetness, open land and lake masks, plus point features
// (boulders, knolls, depressions) and cliff segments. The same seed always gives the same terrain,
// so the map page can rebuild the fields from the seed instead of shipping megabytes of rasters.
// Runs in Node (tools, tests) and in the browser (map page): no dependencies, no DOM.

export const WIDTH = 1600, HEIGHT = 1000, RES = 2;

export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// 2D gradient noise (Perlin), seeded permutation; returns about -1..1.
function makeNoise(seed) {
  const rand = rng(seed), p = new Uint8Array(512), g = new Float32Array(512);
  const perm = [...Array(256).keys()];
  for (let i = 255; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [perm[i], perm[j]] = [perm[j], perm[i]]; }
  for (let i = 0; i < 512; i++) { p[i] = perm[i & 255]; g[i] = rand() * Math.PI * 2; }
  const fade = (t) => t * t * t * (t * (t * 6 - 15) + 10);
  const dot = (h, x, y) => Math.cos(g[h]) * x + Math.sin(g[h]) * y;
  return (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    const X = xi & 255, Y = yi & 255;
    const aa = p[p[X] + Y], ab = p[p[X] + Y + 1], ba = p[p[X + 1] + Y], bb = p[p[X + 1] + Y + 1];
    const u = fade(xf), v = fade(yf);
    const x1 = dot(aa, xf, yf) + u * (dot(ba, xf - 1, yf) - dot(aa, xf, yf));
    const x2 = dot(ab, xf, yf - 1) + u * (dot(bb, xf - 1, yf - 1) - dot(ab, xf, yf - 1));
    return (x1 + v * (x2 - x1)) * 1.42;
  };
}

const fbm = (n, x, y, oct, lac = 2.03, gain = 0.5) => {
  let s = 0, a = 1, f = 1, norm = 0;
  for (let i = 0; i < oct; i++) { s += a * n(x * f + i * 17.3, y * f - i * 9.1); norm += a; a *= gain; f *= lac; }
  return s / norm;
};
const smooth = (e0, e1, x) => { const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t); };

export function makeTerrain(seed = 7) {
  const nH = makeNoise(seed), nR = makeNoise(seed + 1), nM = makeNoise(seed + 2), nV = makeNoise(seed + 3);
  const nW = makeNoise(seed + 4), nO = makeNoise(seed + 5), nS = makeNoise(seed + 6);
  const W = WIDTH / RES + 1, H = HEIGHT / RES + 1, N = W * H;
  const height = new Float32Array(N), veg = new Float32Array(N), wet = new Float32Array(N);
  const open = new Float32Array(N), lake = new Float32Array(N), rough = new Float32Array(N);

  // The stream: west to east across the south of the area, meandering; the lake sits on it.
  const streamY = (x) => 735 + 70 * Math.sin(x / 230 + 0.6) + 34 * nS(x / 160, 3.3);
  const lakeC = [1265, 830], lakeR = [118, 62];
  const lakeField = (x, y) => {
    const dx = (x - lakeC[0]) / lakeR[0], dy = (y - lakeC[1]) / lakeR[1];
    return 1 - Math.hypot(dx, dy) + 0.16 * nS(x / 60, y / 60);
  };

  for (let j = 0; j < H; j++) {
    for (let i = 0; i < W; i++) {
      const x = i * RES, y = j * RES, k = j * W + i;
      // big landforms, a ridged spine running NE, fine knolly relief, a tilt up to the north-east
      let h = 72 + 21 * fbm(nH, x / 560, y / 560, 4);
      h += 9 * (1 - Math.abs(fbm(nR, x / 330, y / 330, 3))) ** 2;
      h += 1.7 * fbm(nM, x / 48, y / 48, 2);
      h += 0.011 * (x - 600) - 0.017 * (y - 500);
      // the stream valley, falling to the east
      const ds = Math.abs(y - streamY(x));
      h -= 13 * Math.exp(-((ds / 85) ** 2)) + 0.004 * x * Math.exp(-((ds / 140) ** 2));
      const lf = lakeField(x, y);
      // the lake basin: the ground eases down to the water over a wide shore
      const shore = smooth(-0.7, 0, lf);
      h = h * (1 - shore) + Math.min(h, 53 + 14 * Math.max(0, -lf)) * shore;
      height[k] = h;
      lake[k] = lf;
      // wet ground: near the stream and the lake, more where the ground is low
      wet[k] = Math.exp(-((ds / 60) ** 2)) * 0.72 + smooth(-0.4, 0, lf) * 0.7 + 0.55 * fbm(nW, x / 70, y / 70, 3);
      // undergrowth density: patchy, thicker in the wet bottoms
      veg[k] = 0.5 + 0.85 * fbm(nV, x / 130, y / 130, 4) + 0.18 * wet[k];
      // farmland in the south-west corner, a clearing on the northern plateau
      const field = smooth(0, 40, 400 + 40 * nO(y / 120, 1.7) - x) * smooth(0, 40, y - (790 + 30 * nO(x / 140, 4.1)));
      const clearing = 1 - Math.hypot((x - 640) / 105, (y - 205) / 70) + 0.2 * nO(x / 50, y / 50);
      open[k] = Math.max(field, smooth(0, 0.05, clearing));
      // heath (rough open) on the highest ground in the north-east
      rough[k] = smooth(0.1, 0.16, fbm(nO, x / 170 + 5, y / 170, 3) + (h - 97) / 50);
    }
  }

  const at = (grid, x, y) => {
    const fx = Math.min(W - 1.001, Math.max(0, x / RES)), fy = Math.min(H - 1.001, Math.max(0, y / RES));
    const i = Math.floor(fx), j = Math.floor(fy), u = fx - i, v = fy - j, k = j * W + i;
    return (grid[k] * (1 - u) + grid[k + 1] * u) * (1 - v) + (grid[k + W] * (1 - u) + grid[k + W + 1] * u) * v;
  };
  const slope = (x, y) => Math.hypot(at(height, x + 2, y) - at(height, x - 2, y), at(height, x, y + 2) - at(height, x, y - 2)) / 4;

  // Point features from a seeded scatter, kept where they make sense.
  const rand = rng(seed * 31 + 5);
  const boulders = [], knolls = [], depressions = [], cliffs = [];
  const dry = (x, y) => at(lake, x, y) < -0.08 && at(open, x, y) < 0.5 && at(wet, x, y) < 0.7;
  const rocky = (x, y) => fbm(nR, x / 120 + 3, y / 120, 2);
  for (let n = 0; n < 9000 && boulders.length < 170; n++) {
    const x = 20 + rand() * (WIDTH - 40), y = 20 + rand() * (HEIGHT - 40);
    if (dry(x, y) && rocky(x, y) > 0.22 + rand() * 0.25) boulders.push([x, y, rand() < 0.18 ? 1 : 0]);
  }
  for (let n = 0; n < 6000 && knolls.length < 34; n++) {
    const x = 30 + rand() * (WIDTH - 60), y = 30 + rand() * (HEIGHT - 60);
    if (dry(x, y) && slope(x, y) < 0.08 && fbm(nM, x / 48, y / 48, 2) > 0.38) knolls.push([x, y]);
  }
  for (let n = 0; n < 6000 && depressions.length < 16; n++) {
    const x = 30 + rand() * (WIDTH - 60), y = 30 + rand() * (HEIGHT - 60);
    if (dry(x, y) && slope(x, y) < 0.1 && fbm(nM, x / 48, y / 48, 2) < -0.42) depressions.push([x, y, rand() * Math.PI]);
  }
  // Cliffs: short crags along the contour on the steepest dry slopes, tags pointing downhill.
  for (let n = 0; n < 20000 && cliffs.length < 26; n++) {
    const x = 40 + rand() * (WIDTH - 80), y = 40 + rand() * (HEIGHT - 80);
    const s = slope(x, y);
    if (!dry(x, y) || s < 0.2 || rocky(x, y) < 0.05) continue;
    if (cliffs.some((c) => Math.hypot(c.x - x, c.y - y) < 70)) continue;
    const gx = at(height, x + 2, y) - at(height, x - 2, y), gy = at(height, x, y + 2) - at(height, x, y - 2);
    const gl = Math.hypot(gx, gy) || 1;
    const down = [-gx / gl, -gy / gl], along = [-down[1], down[0]];
    const len = 14 + rand() * 30, bend = (rand() - 0.5) * 0.5;
    const pts = [];
    for (let s2 = 0; s2 <= 6; s2++) {
      const u = s2 / 6 - 0.5;
      pts.push([x + along[0] * u * len + down[0] * bend * u * u * len, y + along[1] * u * len + down[1] * bend * u * u * len]);
    }
    cliffs.push({ x, y, pts, down });
  }

  const hash = () => {
    let hsh = 2166136261;
    for (let k = 0; k < N; k += 97) { hsh ^= Math.round(height[k] * 100) + Math.round(veg[k] * 1000); hsh = Math.imul(hsh, 16777619) >>> 0; }
    return hsh.toString(16);
  };

  return { seed, W, H, res: RES, width: WIDTH, height_m: HEIGHT, height, veg, wet, open, lake, rough, at, slope, streamY, boulders, knolls, depressions, cliffs, hash };
}

// Vegetation class at a point, the map's area colours and the runner's pace factor come from this.
// 0 forest (runnable), 1 slow run, 2 walk, 3 fight; 4 open land, 5 rough open; 6 marsh; 7 lake.
export function cover(t, x, y) {
  if (t.at(t.lake, x, y) > 0) return 7;
  const o = t.at(t.open, x, y);
  if (o > 0.5) return 4;
  const w = t.at(t.wet, x, y), v = t.at(t.veg, x, y);
  if (w > 0.78) return 6;
  if (v > 0.86) return 3;
  if (v > 0.76) return 2;
  if (v > 0.665) return 1;
  if (t.at(t.rough, x, y) > 0.5) return 5;
  return 0;
}
