// Nocturnal Phyllotaxis: a seeded, frame-driven p5.js piece for Nightbloom (an invented festival).
// Instance mode: Nightbloom.create(params) returns a sketch function for new p5(...).
// State advances exactly one frame per draw() call, so the same seed always gives the same frames.
(function () {
  const DEFAULTS = {
    seed: 137508,
    width: 1920,
    height: 1080,
    fps: 30,
    duration: 10, // seconds; the piece settles back to the ground at the end so it loops
    stalks: 430,
    bpm: 124,
    wind: 1.0,
    exposure: 0.34, // how fast the stems decay toward the ground (the "shutter")
    trailFade: 0.012, // how fast the seed threads fade
    release: 0.7, // share of a head's outer seeds the wind carries off
    palette: {
      ground: "#100e0b",
      haze: "#271d16",
      ink: "#e6dac4",
      nights: ["#ec9a52", "#efe4cf", "#9079e6"], // apricot, ivory, violet: one ink per night
    },
  };

  const GA = Math.PI * (3 - Math.sqrt(5)); // the golden angle, 137.5 degrees

  function create(userParams = {}) {
    const P = Object.assign({}, DEFAULTS, userParams);
    P.palette = Object.assign({}, DEFAULTS.palette, userParams.palette || {});

    return function (p) {
      const W = P.width, H = P.height, BEAT = 60 / P.bpm;
      let bg, stalkLayer, headLayer, trailLayer, shade, grain = [], grainAt;
      const GRAIN_HOLD = 4; // frames each grain tile is held (30 fps / 4 = 7.5 Hz)
      let stalks = [], blooms = [], seeds = [];
      let frame = 0;
      const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
      const INK = rgb(P.palette.ink), NIGHTS = P.palette.nights.map(rgb);
      const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
      const seg = (t, a, b) => clamp((t - a) / (b - a));
      const out3 = (x) => 1 - Math.pow(1 - x, 3);
      const inOut3 = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
      const mix = (a, b, k) => [0, 1, 2].map((i) => Math.round(a[i] + (b[i] - a[i]) * k));
      const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a.toFixed(3)})`;

      // ---------- wind: slow noise plus two travelling gusts, breathing on the beat ----------
      function wind(x, t) {
        let w = (p.noise(x * 0.0013, t * 0.3) - 0.5) * 1.0 + 0.1;
        const g1 = (t - 0.8) * 560 - 500, g2 = (t - 5.4) * 500 - 500;
        if (t > 0.8) w += 0.5 * Math.exp(-Math.pow((x - g1) / 460, 2));
        if (t > 5.4) w += 0.42 * Math.exp(-Math.pow((x - g2) / 420, 2));
        const ph = (t % BEAT) / BEAT;
        return w * P.wind * (1 + 0.09 * Math.exp(-ph * 5));
      }

      // ---------- one stem at time t: points from the root up ----------
      function stemPoints(s, t) {
        const g = out3(seg(t, s.delay, s.delay + 1.6));
        if (g <= 0) return null;
        const L = s.h * g, n = s.segs, dl = L / n;
        const B = (wind(s.x + s.off, t - s.h / 2400) * 0.9) / s.stiff;
        const pts = [[s.x, s.root]];
        let x = s.x, y = s.root;
        for (let k = 1; k <= n; k++) {
          const u = k / n;
          const a = -Math.PI / 2 + s.lean + s.curve * u * u + B * Math.pow(u, 1.7) +
            0.04 * Math.sin(s.phase + t * 1.2 + u * 2);
          x += Math.cos(a) * dl;
          y += Math.sin(a) * dl;
          pts.push([x, y]);
        }
        const [px, py] = pts[n - 1];
        return { pts, tip: [x, y], ang: Math.atan2(y - py, x - px), g };
      }

      p.setup = function () {
        p.pixelDensity(1);
        p.createCanvas(W, H);
        p.randomSeed(P.seed);
        p.noiseSeed(P.seed);
        p.noiseDetail(3, 0.5);
        const layer = () => { const g = p.createGraphics(W, H); g.pixelDensity(1); return g; };

        // ground: warm graphite with a low haze where the field meets the sky
        bg = layer();
        const c = bg.drawingContext;
        const lg = c.createLinearGradient(0, 0, 0, H);
        lg.addColorStop(0, P.palette.ground);
        lg.addColorStop(0.5, P.palette.ground);
        lg.addColorStop(0.8, P.palette.haze);
        lg.addColorStop(1, "#18130f");
        c.fillStyle = lg;
        c.fillRect(0, 0, W, H);

        stalkLayer = layer(); headLayer = layer(); trailLayer = layer();

        // edge shade, drawn last
        shade = layer();
        const v = shade.drawingContext;
        const rg = v.createRadialGradient(W * 0.5, H * 0.5, H * 0.3, W * 0.5, H * 0.5, H * 1.05);
        rg.addColorStop(0, "rgba(7,6,4,0)");
        rg.addColorStop(1, "rgba(7,6,4,0.6)");
        v.fillStyle = rg;
        v.fillRect(0, 0, W, H);

        // fine grain tiles, so the dark gradient does not band after compression
        for (let k = 0; k < 4; k++) {
          const gt = p.createGraphics(256, 256); gt.pixelDensity(1);
          gt.loadPixels();
          for (let i = 0; i < gt.pixels.length; i += 4) {
            gt.pixels[i] = gt.pixels[i + 1] = gt.pixels[i + 2] = p.random(255);
            gt.pixels[i + 3] = 5; // was 8: subtler, still breaks up banding in the dark gradient
          }
          gt.updatePixels();
          grain.push(gt);
        }

        // the meadow, in two depths: a dim back row and a brighter, taller front row
        for (let i = 0; i < P.stalks; i++) {
          const front = p.random() < 0.42;
          const x = p.random(-60, W + 60);
          const m = p.noise(x * 0.0019, front ? 7.3 : 2.1);
          const h = H * (front ? 0.1 : 0.08) + H * (front ? 0.5 : 0.34) * Math.pow(m, 1.35) * Math.pow(p.random(0.25, 1), 0.7);
          stalks.push({
            x, h, segs: 16, front,
            root: H + (front ? 14 : -H * 0.05),
            off: p.random(-80, 80),
            lean: p.random(-0.1, 0.1),
            curve: p.random(-0.32, 0.32),
            stiff: p.random(0.8, 1.4),
            phase: p.random(1000),
            w: front ? p.random(0.9, 1.6) : p.random(0.5, 0.9),
            a: front ? p.random(0.26, 0.5) : p.random(0.12, 0.24),
            delay: 0.1 + (x / W) * 0.35 + p.random(0.4),
          });
        }

        // three heroes (three nights) on three bars, small heads answering on the off-beats
        const heroes = [
          { band: [0.19, 0.27], beat: 3, h: 0.6, R: 96, night: 0 },
          { band: [0.5, 0.58], beat: 7, h: 0.7, R: 112, night: 1 },
          { band: [0.75, 0.82], beat: 11, h: 0.55, R: 92, night: 2 },
        ];
        for (const hz of heroes) {
          const cand = stalks.filter((s) => s.front && s.x > hz.band[0] * W && s.x < hz.band[1] * W);
          const s = cand.reduce((a, b) => (b.h > a.h ? b : a));
          Object.assign(s, { h: H * hz.h, a: 0.55, w: 1.6, stiff: 1.3, curve: s.curve * 0.4, delay: 0.05 + p.random(0.25) });
          s.bloom = { t: hz.beat * BEAT, R: hz.R, M: 520, night: hz.night, hero: true };
          blooms.push(s);
        }
        const tall = stalks.filter((s) => s.front && !s.bloom && s.h > H * 0.28 && s.x > 140 && s.x < W - 140);
        [4.5, 8.5, 9.5, 12.5, 13.5, 15].forEach((b, i) => {
          const s = tall[Math.floor(p.random(tall.length))];
          if (!s || s.bloom) return;
          s.bloom = { t: b * BEAT, R: p.random(26, 40), M: 140, night: i % 2 ? 1 : 0, hero: false };
          s.a = Math.max(s.a, 0.4);
          blooms.push(s);
        });
        for (const s of blooms) {
          s.bloom.gone = new Uint8Array(s.bloom.M);
          s.bloom.out = 0; s.bloom.budget = 0;
        }
        stalks.sort((a, b) => a.a - b.a || a.w - b.w);
        p.noLoop();
      };

      function fadeLayer(g, amount) {
        const c = g.drawingContext;
        c.globalCompositeOperation = "destination-out";
        c.fillStyle = `rgba(0,0,0,${amount})`;
        c.fillRect(0, 0, W, H);
        c.globalCompositeOperation = "source-over";
      }

      // a flower head: phyllotactic seeds at the golden angle, each on a hair-thin filament
      function drawHead(c, s, st, t) {
        const b = s.bloom;
        const open = out3(seg(t, b.t, b.t + 2.0));
        if (open <= 0) return;
        const n = Math.floor(b.M * out3(seg(t, b.t, b.t + 1.5)));
        const [tx, ty] = st.tip;
        const rot = t * 0.1 + b.t;
        const tilt = st.ang + Math.PI / 2;
        const ca = Math.cos(tilt), sa = Math.sin(tilt);
        const k = (b.R * open) / Math.sqrt(b.M);
        const col = NIGHTS[b.night];
        const age = t - b.t;
        const rim = [];
        c.lineWidth = 0.6;
        for (let i = 1; i < n; i++) {
          if (b.gone[i]) continue;
          const u = i / b.M;
          const r = k * Math.sqrt(i), a = i * GA + rot;
          const lx = Math.cos(a) * r, ly = Math.sin(a) * r * 0.86; // nearly face-on
          const x = tx + lx * ca - ly * sa, y = ty + lx * sa + ly * ca;
          const fresh = Math.min(1, (n - i) / 40 + 0.15);
          if (u > 0.3) {
            c.strokeStyle = rgba(col, 0.1 * fresh);
            c.beginPath();
            c.moveTo(tx + (x - tx) * 0.18, ty + (y - ty) * 0.18);
            c.lineTo(x, y);
            c.stroke();
          }
          const cc = mix(col, INK, Math.pow(u, 1.5) * 0.6);
          c.fillStyle = rgba(cc, (0.85 - 0.35 * u) * fresh);
          const sz = (b.hero ? 2.5 : 1.8) * (0.5 + 0.7 * u);
          c.fillRect(x - sz / 2, y - sz / 2, sz, sz);
          if (u > 0.32) rim.push([i, x, y]);
        }
        // the wind carries outer seeds off once the head is open: a steady stream, not a burst
        if (age > 1.0 && b.out < b.M * P.release * 0.68) {
          b.budget += (b.hero ? 2.4 : 0.6) * Math.min(1, (age - 1.0) / 1.5);
          while (b.budget >= 1 && rim.length) {
            b.budget -= 1;
            const [i, x, y] = rim.splice(Math.floor(p.random(rim.length)), 1)[0];
            b.gone[i] = 1; b.out++;
            const sc = mix(col, INK, p.random(0.15));
            for (let j = 0; j < (b.hero ? 3 : 2); j++) {
              seeds.push({ x: x + p.random(-3, 3), y: y + p.random(-3, 3), vx: p.random(-0.5, 1.5), vy: p.random(-1.5, 0),
                px: x, py: y, life: 0, max: p.random(4, 7.5) * P.fps, col: sc, w: p.random(0.5, 1.1),
                spd: p.random(0.6, 1.45), bx: p.random(-1.4, 1.8), by: p.random(-1.2, 0.9), head: j === 0 });
            }
          }
        }
      }

      function curl(x, y, t) {
        const s = 0.0026, e = 0.5, z = t * 0.12;
        const n1 = p.noise(x * s, y * s + e, z), n2 = p.noise(x * s, y * s - e, z);
        const n3 = p.noise(x * s + e, y * s, z), n4 = p.noise(x * s - e, y * s, z);
        return [(n1 - n2) / (2 * e), -(n3 - n4) / (2 * e)];
      }

      p.draw = function () {
        const t = frame / P.fps;

        // stems, on a decaying exposure
        fadeLayer(stalkLayer, P.exposure);
        fadeLayer(headLayer, 0.5);
        const c = stalkLayer.drawingContext;
        c.lineCap = "round";
        const tips = new Map();
        let lastKey = "";
        c.beginPath();
        for (const s of stalks) {
          const st = stemPoints(s, t);
          if (!st) continue;
          if (s.bloom) tips.set(s, st);
          const key = `${s.a.toFixed(2)}|${s.w.toFixed(1)}`;
          if (key !== lastKey) {
            c.stroke();
            c.beginPath();
            c.strokeStyle = rgba(INK, s.a * 0.5);
            c.lineWidth = s.w;
            lastKey = key;
          }
          const q = st.pts;
          c.moveTo(q[0][0], q[0][1]);
          for (let k = 1; k < q.length; k++) c.lineTo(q[k][0], q[k][1]);
        }
        c.stroke();
        const hc = headLayer.drawingContext;
        for (const s of blooms) if (tips.has(s)) drawHead(hc, s, tips.get(s), t);

        // seed threads, rising through a curl-noise field with the wind
        fadeLayer(trailLayer, P.trailFade);
        const tc = trailLayer.drawingContext;
        tc.lineCap = "round";
        const alive = [];
        for (const q of seeds) {
          const [cx, cy] = curl(q.x, q.y, t);
          const fx = (cx * 10 + 1.3 + q.bx + wind(q.x, t) * 2.4) * q.spd, fy = (cy * 10 - 3.8 + q.by) * q.spd;
          q.vx += (fx - q.vx) * 0.08;
          q.vy += (fy - q.vy) * 0.08;
          q.px = q.x; q.py = q.y;
          q.x += q.vx; q.y += q.vy;
          q.life++;
          const lf = q.life / q.max;
          q.alpha = 0.36 * Math.min(1, q.life / 8) * (1 - lf * lf);
          tc.strokeStyle = rgba(q.col, q.alpha);
          tc.lineWidth = q.w;
          tc.beginPath();
          tc.moveTo(q.px, q.py);
          tc.lineTo(q.x, q.y);
          tc.stroke();
          if (q.life < q.max && q.y > -30 && q.x > -60 && q.x < W + 60) alive.push(q);
        }
        seeds = alive;

        // composite
        const m = p.drawingContext;
        m.globalAlpha = 1;
        m.drawImage(bg.elt, 0, 0);
        m.drawImage(trailLayer.elt, 0, 0);
        m.drawImage(stalkLayer.elt, 0, 0);
        m.drawImage(headLayer.elt, 0, 0);
        // the seed itself, a small bright point at the head of its thread
        for (const q of seeds) {
          if (!q.head) continue;
          m.fillStyle = rgba(mix(q.col, [255, 248, 236], 0.4), Math.min(1, q.alpha * 2.2));
          m.fillRect(q.x - 1.1, q.y - 1.1, 2.2, 2.2);
        }
        m.drawImage(shade.elt, 0, 0);
        // grain: a new tile and offset only every GRAIN_HOLD frames (7.5 Hz), so it compresses;
        // the two random() calls still run every frame to keep the seeded stream (and the piece) identical
        const ox = Math.floor(p.random(256)), oy = Math.floor(p.random(256));
        if (frame % GRAIN_HOLD === 0) grainAt = [grain[(frame / GRAIN_HOLD) % 4], ox, oy];
        const [gt, gx, gy] = grainAt;
        for (let y = -gy; y < H; y += 256) for (let x = -gx; x < W; x += 256) m.drawImage(gt.elt, x, y);
        // settle back to the empty ground at the end, so the loop restarts cleanly
        const out = inOut3(seg(t, P.duration - 1.0, P.duration - 0.05));
        if (out > 0) {
          m.globalAlpha = out;
          m.drawImage(bg.elt, 0, 0);
          m.drawImage(shade.elt, 0, 0);
          m.globalAlpha = 1;
        }
        frame++;
      };

      p.frameIndex = () => frame;
    };
  }

  window.Nightbloom = { create, DEFAULTS };
})();
