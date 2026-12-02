// The one picture all three pages share: a total solar eclipse over a dry lake.
// Drawn in code (no photograph exists of an invented festival), deterministic from a seed.
// During totality the whole horizon glows like a sunset; that amber band is the only colour.
//
//   const ec = Eclipse(canvas, { w, h, dpr, sun: [0.68, 0.36], r: 0.068, horizon: 0.8, seed: 7 });
//   ec.draw(t)   // t in seconds; the corona breathes and turns very slowly, stars flicker
(function () {
  function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
  // periodic 1D value noise on [0, 1), n cells
  function periodic(n, rand) {
    const v = Array.from({ length: n }, rand);
    return x => {
      x = ((x % 1) + 1) % 1 * n; const i = Math.floor(x), f = x - i;
      const a = v[i % n], b = v[(i + 1) % n], u = f * f * (3 - 2 * f);
      return a + (b - a) * u;
    };
  }
  function fbm1(rand, octaves) {
    const layers = octaves.map(([n, amp]) => [periodic(n, rand), amp]);
    const total = layers.reduce((s, [, a]) => s + a, 0);
    return x => layers.reduce((s, [f, a]) => s + f(x) * a, 0) / total;
  }
  const mix = (a, b, t) => a + (b - a) * t;
  const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

  function Eclipse(canvas, o) {
    const dpr = o.dpr || 1, W = Math.round(o.w * dpr), H = Math.round(o.h * dpr);
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext('2d');
    const rand = rng(o.seed || 7);
    const cx = o.sun[0] * W, cy = o.sun[1] * H, R = o.r * H, hy = o.horizon * H;

    // ---------- sky, horizon glow, ridge, lake ----------
    const sky = document.createElement('canvas'); sky.width = W; sky.height = H;
    const sc = sky.getContext('2d');
    const img = sc.createImageData(W, H), d = img.data;
    const ridge = fbm1(rand, [[7, 1], [19, .5], [53, .25], [131, .12]]);
    const streak = fbm1(rand, [[211, 1], [37, .6]]);
    const grain = rng(99);
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const i = (y * W + x) * 4;
        let r, g, b;
        // ridge line: low far hills, a few px above the horizon
        const ry = hy - (0.008 + 0.022 * Math.pow(ridge(x / W * 0.9 + 0.05), 2.2)) * H;
        if (y < ry) {
          // sky: deep blue-black zenith, warming into an amber band at the horizon
          const up = (hy - y) / hy;                    // 0 at horizon, 1 at top
          const glow = Math.exp(-up / 0.085), wide = Math.exp(-up / 0.32);
          r = 4 + 10 * wide + 205 * glow; g = 6 + 9 * wide + 98 * glow * glow + 20 * glow; b = 12 + 15 * wide + 16 * glow * (1 - glow);
          // the sky near the sun is a touch lighter (scattered corona light)
          const ds = Math.hypot(x - cx, y - cy) / R;
          const halo = 10 * Math.exp(-(ds - 1) / 4.5);
          r += halo * 0.8; g += halo * 0.85; b += halo;
        } else if (y < hy) {
          // hills: near black, a faint warm rim at the very top
          const rim = Math.exp(-(y - ry) / (0.0016 * H));
          r = 7 + 40 * rim; g = 6 + 18 * rim; b = 6 + 6 * rim;
        } else {
          // dry lake: a dull mirror of the glow, broken into horizontal streaks
          const dn = (y - hy) / (H - hy);
          const refl = Math.exp(-dn / 0.13) * (0.55 + 0.45 * streak(dn * 0.9 + x / W * 0.004));
          r = 8 + 120 * refl; g = 7 + 52 * refl; b = 8 + 14 * refl;
          const fade = 1 - sstep(0.35, 1, dn) * 0.6; r *= fade; g *= fade; b *= fade;
        }
        const n = (grain() - 0.5) * 3;
        d[i] = r + n; d[i + 1] = g + n; d[i + 2] = b + n; d[i + 3] = 255;
      }
    }
    sc.putImageData(img, 0, 0);

    // stars and two planets, visible only in the dark
    const stars = [];
    for (let k = 0; k < 90; k++) {
      const x = rand() * W, y = rand() * hy * 0.75;
      if (Math.hypot(x - cx, y - cy) < R * 4) continue;
      stars.push({ x, y, m: Math.pow(rand(), 5) * 0.9 + 0.1, p: rand() * 6.28, s: 0.5 + rand() * 1.4 });
    }
    stars.push({ x: cx - R * 7.5, y: cy + R * 2.2, m: 2.6, p: 0, s: 0.3, planet: true });
    stars.push({ x: cx + R * 5.2, y: cy - R * 2.9, m: 1.7, p: 1, s: 0.3, planet: true });

    // ---------- corona (transparent, drawn additively) ----------
    const ext = Math.ceil(R * 7), size = ext * 2;
    const cor = document.createElement('canvas'); cor.width = size; cor.height = size;
    const cc = cor.getContext('2d');
    const ci = cc.createImageData(size, size), cd = ci.data;
    const streamers = fbm1(rand, [[5, 1], [11, .8], [23, .5], [61, .35], [140, .25]]);
    const fine = fbm1(rand, [[180, 1], [360, .7]]);
    const tilt = 0.35;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const dx = x - ext, dy = y - ext, r = Math.hypot(dx, dy) / R;
        if (r < 0.985 || r > 7) continue;
        const th = Math.atan2(dy, dx), u = th / (Math.PI * 2) + 0.5;
        const eq = Math.pow(Math.cos(th - tilt), 2);          // streamers lie along the equator
        const twist = (r - 1) * 0.0035;
        const s = Math.pow(streamers(u + twist), 2.4) * 2.6;
        const plume = Math.pow(fine(u + twist * 0.3), 6) * 3 * (1 - eq);
        const reach = 0.26 + 0.95 * eq * Math.min(s, 1.5) + 0.3 * plume;
        let I = 1.25 * Math.exp(-(r - 1) / 0.075)            // bright inner ring
              + 0.55 * Math.exp(-(r - 1) / 0.3)              // K-corona
              + 0.62 * (0.25 + s) * Math.exp(-(r - 1) / reach);
        I *= sstep(0.985, 1.005, r) * (1 - sstep(4.2, 6.9, r));
        I = 1 - Math.exp(-I * 1.15);                         // soft shoulder, like film
        const warm = Math.exp(-(r - 1) / 0.5);
        const k = (y * size + x) * 4;
        cd[k] = 255 * I * mix(0.86, 1.0, warm);
        cd[k + 1] = 255 * I * mix(0.9, 0.96, warm);
        cd[k + 2] = 255 * I * mix(1.0, 0.88, warm);
        cd[k + 3] = 255;
      }
    }
    cc.putImageData(ci, 0, 0);
    // chromosphere: a hairline of pink at the limb, two small prominences
    cc.save(); cc.translate(ext, ext); cc.globalCompositeOperation = 'lighter';
    cc.strokeStyle = 'rgba(255,96,120,0.55)'; cc.lineWidth = Math.max(1, R * 0.012);
    cc.beginPath(); cc.arc(0, 0, R * 1.0, 0, Math.PI * 2); cc.stroke();
    for (const [a, h, w] of [[-2.3, 0.07, 0.05], [0.9, 0.045, 0.08], [2.75, 0.035, 0.04]]) {
      const g = cc.createRadialGradient(Math.cos(a) * R, Math.sin(a) * R, 0, Math.cos(a) * R, Math.sin(a) * R, R * (h + w));
      g.addColorStop(0, 'rgba(255,70,105,0.9)'); g.addColorStop(0.5, 'rgba(255,60,95,0.35)'); g.addColorStop(1, 'rgba(255,60,95,0)');
      cc.fillStyle = g; cc.beginPath(); cc.arc(Math.cos(a) * R, Math.sin(a) * R, R * (h + w), 0, Math.PI * 2); cc.fill();
    }
    cc.restore();

    function draw(t) {
      ctx.globalCompositeOperation = 'source-over';
      ctx.drawImage(sky, 0, 0);
      for (const s of stars) {
        const a = Math.min(1, s.m * (0.82 + 0.18 * Math.sin(t * s.s * 5 + s.p)));
        const rr = (s.planet ? 1.5 : 0.9) * dpr * Math.sqrt(s.m);
        ctx.fillStyle = s.planet ? `rgba(255,246,228,${Math.min(1, a / 2)})` : `rgba(225,232,255,${a * 0.8})`;
        ctx.beginPath(); ctx.arc(s.x, s.y, rr, 0, Math.PI * 2); ctx.fill();
      }
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.translate(cx, cy);
      ctx.rotate(t * 0.0045);
      const b = 1 + 0.012 * Math.sin(t * 0.9);
      ctx.scale(b, b);
      ctx.globalAlpha = 0.96;
      ctx.drawImage(cor, -ext, -ext);
      ctx.restore();
      // the moon: not quite black, so it reads as a body against the inner ring
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = '#040405';
      ctx.beginPath(); ctx.arc(cx, cy, R * 0.992, 0, Math.PI * 2); ctx.fill();
    }
    draw(0);
    return { draw, W, H, sun: [cx / dpr, cy / dpr], R: R / dpr };
  }
  window.Eclipse = Eclipse;
})();
