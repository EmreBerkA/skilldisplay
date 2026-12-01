// Ostra-3: launch to orbit. Every frame is a pure function of t (seconds); see SPEC.md for the motion spec.
// window.__frame(t) draws frame t; opened without ?film the page simply plays on a loop.
(() => {
  'use strict';
  const W = 1920, H = 1080, DUR = 10.5;

  // ---------- easing (the spec's palette) ----------
  function bezier(x1, y1, x2, y2) {
    const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
    const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
    const X = u => ((ax * u + bx) * u + cx) * u, Y = u => ((ay * u + by) * u + cy) * u;
    const dX = u => (3 * ax * u + 2 * bx) * u + cx;
    return p => {
      if (p <= 0) return 0; if (p >= 1) return 1;
      let u = p;
      for (let i = 0; i < 8; i++) { const e = X(u) - p, d = dX(u); if (Math.abs(e) < 1e-6 || Math.abs(d) < 1e-6) break; u -= e / d; }
      let lo = 0, hi = 1;
      if (Math.abs(X(u) - p) > 1e-5) { u = p; for (let i = 0; i < 30; i++) { if (X(u) < p) lo = u; else hi = u; u = (lo + hi) / 2; } }
      return Y(u);
    };
  }
  const SIG = bezier(0.4, 0, 0.2, 1);       // signature, ~80 % of moves
  const ENTER = bezier(0.05, 0.7, 0.1, 1);  // entrances decelerate
  const EXIT = bezier(0.3, 0, 1, 1);        // exits accelerate, 70 % of the entrance
  const EXPO = p => p <= 0 ? 0 : p >= 1 ? 1 : 1 - Math.pow(2, -10 * p);   // the one Energetic moment
  const SINE = p => 0.5 - 0.5 * Math.cos(Math.PI * p);
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, p) => a + (b - a) * p;
  const prog = (t, start, dur, ease = SIG) => ease(clamp((t - start) / dur));
  // keyframe track: [[t, value, easeIntoThisKey], ...], value a number or an array
  const track = keys => t => {
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) {
      const [t1, v1, e = SIG] = keys[i], [t0, v0] = keys[i - 1];
      if (t <= t1) { const p = e((t - t0) / (t1 - t0)); return Array.isArray(v0) ? v0.map((a, j) => a + (v1[j] - a) * p) : v0 + (v1 - v0) * p; }
    }
    return keys[keys.length - 1][1];
  };
  function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let x = Math.imul(seed ^ seed >>> 15, 1 | seed); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; }; }

  // ---------- the flight ----------
  const R = 9000, HALT = 900, TH_O = 0.32;      // planet radius, orbit height, downrange angle at orbit (world units)
  const T0 = 2.5, TO = 8.4, LAG = 0.25;          // liftoff, orbit insertion (SECO), camera lag
  const W_MIN = 0.022, TAU = 0.6;                // coasting angular speed after SECO, and how fast it settles
  const K = 1.55;   // climb profile exponent
  const sOf = t => t <= T0 ? 0 : t >= TO ? 1 : Math.pow((t - T0) / (TO - T0), K);   // a rocket: slow in, then fast
  const W0 = TH_O * 1.8 * K / (TO - T0);       // angular speed at SECO, so the coast continues it exactly
  function polar(t) {                             // [theta, r]
    if (t >= TO) { const d = t - TO; return [TH_O + W_MIN * d + (W0 - W_MIN) * TAU * (1 - Math.exp(-d / TAU)), R + HALT]; }
    const s = sOf(t);
    return [TH_O * Math.pow(s, 1.8), R + HALT * (1 - Math.pow(1 - s, 2.2))];
  }
  const xy = (th, r) => [r * Math.sin(th), R - r * Math.cos(th)];
  const posAt = t => xy(...polar(t));
  const posS = s => xy(TH_O * Math.pow(s, 1.8), R + HALT * (1 - Math.pow(1 - s, 2.2)));
  const T_MECO = 5.6, T_SEP = 5.75, T_IGN2 = 6.05;

  // mission clock: compressed during the climb, back to real time after SECO
  const mission = t => {
    if (t < T0) return 0;
    if (t < TO) return 552 * Math.pow((t - T0) / (TO - T0), 1.6);
    const d = t - TO; return 552 + d + 149 * 0.25 * (1 - Math.exp(-d / 0.25));
  };
  const hms = m => { m = Math.floor(m); const p = n => String(n).padStart(2, '0'); return `${p(Math.floor(m / 3600))}:${p(Math.floor(m / 60) % 60)}:${p(m % 60)}`; };

  const EVENTS = [
    { name: 'MAX-Q', s: 0.10 },
    { name: 'MECO · STAGE SEP', s: Math.pow((T_SEP - T0) / (TO - T0), K) },
  ].map(e => { e.t = T0 + (TO - T0) * Math.pow(e.s, 1 / K); e.clock = 'T+' + hms(mission(e.t)); return e; });

  // ---------- camera ----------
  // two pulls: a steady one that follows the climb, then the reveal (overlapping, so the camera never stops)
  const zoom = t => t < T0 ? 1 + 0.035 * prog(t, 0.3, 2.2, SINE)
    : Math.exp(Math.log(1.035) + Math.log(0.40 / 1.035) * prog(t, T0, 5.3, bezier(0.45, 0, 0.3, 1))
      + Math.log(0.105 / 0.40) * prog(t, 6.9, 2.3, bezier(0.5, 0, 0.2, 1)));
  const offset = track([[0, [220, 270]], [T0, [220, 270]], [5.0, [250, 40]], [9.2, [360, -70]]]);
  const dipY = t => t < 2.5 ? 6 * prog(t, 2.1, 0.2) : 6 * (1 - prog(t, 2.5, 0.3, ENTER));   // the wind-up before the climb

  function camera(t) {
    const [th, r] = polar(t - LAG);
    const V = xy(th, r), z = zoom(t), [ox, oy] = offset(t);
    return { V, z, roll: -th, ox, oy: oy + dipY(t), th };
  }
  function toScreen(cam, p) {
    const dx = p[0] - cam.V[0], dy = p[1] - cam.V[1], c = Math.cos(cam.roll), s = Math.sin(cam.roll);
    return [W / 2 + cam.ox + cam.z * (dx * c - dy * s), H / 2 + cam.oy + cam.z * (dx * s + dy * c)];
  }
  function applyWorld(ctx, cam) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.translate(W / 2 + cam.ox, H / 2 + cam.oy); ctx.rotate(cam.roll); ctx.scale(cam.z, cam.z); ctx.translate(-cam.V[0], -cam.V[1]);
  }

  // ---------- canvases ----------
  const cv = document.getElementById('world'), ctx = cv.getContext('2d');
  const atm = document.createElement('canvas'); atm.width = W; atm.height = H; const actx = atm.getContext('2d');
  const gcv = document.getElementById('grain'), gctx = gcv.getContext('2d');

  const STARS = (() => { const r = rng(7), a = []; for (let i = 0; i < 300; i++) a.push({ x: r() * 2600 - 1300, y: r() * 2600 - 1300, m: Math.pow(r(), 3), ph: r() * 6.28, tw: r() < 0.15 }); return a; })();
  const DUST = (() => { const r = rng(21), a = []; for (let i = 0; i < 56; i++) a.push({ dir: r() < 0.5 ? -1 : 1, v: 120 + r() * 420, up: r() * 26, d: r() * 0.12, a: 0.25 + r() * 0.5, sz: 1 + r() * 1.6 }); return a; })();

  // dawn: brightness of the atmosphere by angle around the planet (sun low, off to the right)
  const dawn = (th, t) => (0.28 + 0.72 * Math.exp(-Math.pow((th - 0.95) / 0.42, 2))) * (1 + 0.05 * Math.sin(t * 2 * Math.PI / 4.2));
  function dawnConic(c, t, k) {
    const g = c.createConicGradient(-Math.PI / 2, 0, R);
    for (let i = 0; i <= 72; i++) {
      let th = i / 72 * 2 * Math.PI; if (th > Math.PI) th -= 2 * Math.PI;
      g.addColorStop(i / 72, `rgba(255,255,255,${clamp(k(dawn(th, t)))})`);
    }
    return g;
  }

  function drawWorld(t) {
    const cam = camera(t);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    ctx.fillStyle = '#141413'; ctx.fillRect(0, 0, W, H);
    const fadeIn = prog(t, 0, 0.7, SINE);

    // stars: the slowest layer (0.2x), turning a little with the camera
    {
      const climb = (polar(t - LAG)[1] - R) / HALT, sr = cam.roll * 0.35, c = Math.cos(sr), s = Math.sin(sr), sc = Math.pow(cam.z, 0.06);
      for (const st of STARS) {
        const x0 = st.x * sc, y0 = st.y * sc + climb * 140;
        const x = W / 2 + x0 * c - y0 * s, y = H / 2 + x0 * s + y0 * c;
        if (x < -4 || x > W + 4 || y < -4 || y > H + 4) continue;
        const tw = st.tw ? 0.75 + 0.25 * Math.sin(t * 2.1 + st.ph) : 1;
        ctx.fillStyle = `rgba(236,235,232,${(0.16 + 0.55 * st.m) * tw * fadeIn})`;
        const r = 0.7 + 1.1 * st.m; ctx.fillRect(x - r / 2, y - r / 2, r, r);
      }
    }

    applyWorld(ctx, cam);
    const px = 1 / cam.z;   // one screen pixel in world units

    // atmosphere: a soft warm band over the limb, brighter towards dawn
    {
      actx.setTransform(1, 0, 0, 1, 0, 0); actx.globalCompositeOperation = 'source-over'; actx.clearRect(0, 0, W, H);
      actx.setTransform(ctx.getTransform());
      const A = 300;
      const g = actx.createRadialGradient(0, R, R, 0, R, R + A);
      g.addColorStop(0, 'rgba(246,196,140,0.55)'); g.addColorStop(0.04, 'rgba(232,164,104,0.30)');
      g.addColorStop(0.2, 'rgba(180,124,86,0.10)'); g.addColorStop(0.55, 'rgba(120,96,80,0.03)'); g.addColorStop(1, 'rgba(120,96,80,0)');
      actx.fillStyle = g; actx.beginPath(); actx.arc(0, R, R + A, 0, Math.PI * 2); actx.fill();
      actx.globalCompositeOperation = 'destination-in';
      actx.fillStyle = dawnConic(actx, t, v => v); actx.fillRect(-1e5, -1e5, 2e5, 2e5);
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = fadeIn; ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(atm, 0, 0); ctx.restore();
    }

    // the planet
    ctx.fillStyle = '#1a1917'; ctx.beginPath(); ctx.arc(0, R, R, 0, Math.PI * 2); ctx.fill();
    // a faint shading that deepens away from the limb
    {
      const g = ctx.createRadialGradient(0, R, R - 900, 0, R, R);
      g.addColorStop(0, 'rgba(20,20,19,0.9)'); g.addColorStop(1, 'rgba(20,20,19,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, R, R, 0, Math.PI * 2); ctx.fill();
    }
    // the sunlit edge just inside the limb, towards dawn (the light source of the whole film)
    {
      actx.setTransform(1, 0, 0, 1, 0, 0); actx.globalCompositeOperation = 'source-over'; actx.clearRect(0, 0, W, H);
      actx.setTransform(ctx.getTransform());
      const g = actx.createRadialGradient(0, R, R - 420, 0, R, R);
      g.addColorStop(0, 'rgba(200,140,90,0)'); g.addColorStop(0.7, 'rgba(206,146,96,0.05)'); g.addColorStop(0.93, 'rgba(226,166,110,0.22)'); g.addColorStop(1, 'rgba(240,190,136,0.42)');
      actx.fillStyle = g; actx.beginPath(); actx.arc(0, R, R, 0, Math.PI * 2); actx.fill();
      actx.globalCompositeOperation = 'destination-in';
      actx.fillStyle = dawnConic(actx, t, v => Math.pow(clamp((v - 0.3) / 0.75), 1.6)); actx.fillRect(-1e5, -1e5, 2e5, 2e5);
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = fadeIn; ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(atm, 0, 0); ctx.restore();
    }
    // the horizon line draws out from the pad, then the dawn rim on it
    {
      const a = Math.PI * prog(t, 0.15, 0.8, SIG) * 0.999;
      ctx.lineWidth = 1.4 * px; ctx.strokeStyle = 'rgba(236,235,232,0.30)';
      ctx.beginPath(); ctx.arc(0, R, R, -Math.PI / 2 - a, -Math.PI / 2 + a); ctx.stroke();
      ctx.lineWidth = 2.2 * px; ctx.strokeStyle = dawnConic(ctx, t, v => Math.pow(v, 1.8) * 0.95 * prog(t, 0.6, 1.2, SINE));
      ctx.beginPath(); ctx.arc(0, R, R, -Math.PI / 2 - a, -Math.PI / 2 + a); ctx.stroke();
    }

    // the pad: tower and a glow that builds through the countdown
    {
      const glow = 0.22 * prog(t, 0.5, 1.9, SINE) + 0.55 * Math.exp(-Math.max(0, t - 2.42) / 0.8) * (t > 2.38 ? prog(t, 2.38, 0.2, EXPO) : 0);
      if (glow > 0.002) {
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        ctx.translate(0, 0); ctx.scale(1, 0.32);
        const rr = 260 + 260 * prog(t, 2.45, 1.4, ENTER);
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rr);
        g.addColorStop(0, `rgba(240,160,80,${glow})`); g.addColorStop(0.35, `rgba(240,140,70,${glow * 0.35})`); g.addColorStop(1, 'rgba(240,140,70,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, rr, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      }
      const tw = prog(t, 0.35, 0.8, SIG);
      ctx.strokeStyle = `rgba(157,154,147,${0.75 * fadeIn})`; ctx.lineWidth = 1.5 * px;
      ctx.beginPath(); ctx.moveTo(26, 0); ctx.lineTo(26, -112 * tw);
      for (const y of [-30, -58, -86]) if (-y < 112 * tw) { ctx.moveTo(26, y); ctx.lineTo(13, y); }
      ctx.moveTo(-40, 0); ctx.lineTo(40, 0); ctx.stroke();
    }

    // ignition: one Energetic beat. A ring flashes out from the pad, dust sprays along the ground.
    if (t > 2.45 && t < 4.2) {
      const p = clamp((t - 2.5) / 0.6), e = EXPO(p);
      if (t >= 2.5 && p < 1) {
        ctx.strokeStyle = `rgba(240,160,80,${0.6 * Math.pow(1 - p, 1.6)})`; ctx.lineWidth = 2 * px;
        ctx.save(); ctx.scale(1, 0.34); ctx.beginPath(); ctx.arc(0, 0, 30 + 760 * e, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      }
      for (const d of DUST) {
        const q = clamp((t - 2.56 - d.d) / 1.5); if (q <= 0) continue;
        const e2 = 1 - Math.pow(1 - q, 3);
        ctx.fillStyle = `rgba(214,190,160,${d.a * (1 - q)})`;
        ctx.fillRect(d.dir * (18 + d.v * e2), -d.up * e2 - 2, d.sz * px, d.sz * px);
      }
    }

    // trajectory: the whole climb in a fine line, the latest stretch brighter
    const sNow = sOf(t), onOrbit = t >= TO;
    {
      const pts = [], N = 260;
      for (let i = 0; i <= N; i++) pts.push(posS(sNow * i / N));
      if (onOrbit) { const [th1] = polar(t); for (let i = 1; i <= 40; i++) pts.push(xy(TH_O + (th1 - TH_O) * i / 40, R + HALT)); }
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.strokeStyle = 'rgba(236,235,232,0.34)'; ctx.lineWidth = 1.5 * px;
      ctx.beginPath(); pts.forEach((q, i) => i ? ctx.lineTo(...q) : ctx.moveTo(...q)); ctx.stroke();
      const k = Math.floor(pts.length * 0.9);
      ctx.strokeStyle = 'rgba(236,235,232,0.7)'; ctx.lineWidth = 1.8 * px;
      ctx.beginPath(); pts.slice(k).forEach((q, i) => i ? ctx.lineTo(...q) : ctx.moveTo(...q)); ctx.stroke();
    }

    // the orbit closes ahead of the vehicle as a fine dashed ring
    if (t > 8.1) {
      const p = prog(t, 8.15, 1.5, SIG), [th1] = polar(t);
      ctx.save(); ctx.setLineDash([3 * px, 9 * px]); ctx.lineDashOffset = -t * 14 * px;
      ctx.strokeStyle = `rgba(236,235,232,${0.32 * p})`; ctx.lineWidth = 1.3 * px;
      ctx.beginPath(); ctx.arc(0, R, R + HALT, -Math.PI / 2 + th1 + 0.01, -Math.PI / 2 + th1 + 0.01 + p * (2 * Math.PI - 0.02)); ctx.stroke(); ctx.restore();
    }

    // event ticks on the trajectory
    const evScreen = [];
    for (const ev of EVENTS) {
      const P = posS(ev.s), a = prog(t, ev.t, 0.35, SIG);
      evScreen.push(toScreen(cam, P));
      if (a <= 0) continue;
      const P2 = posS(ev.s + 0.002), tx = P2[0] - P[0], ty = P2[1] - P[1], L = Math.hypot(tx, ty), nx = -ty / L, ny = tx / L;
      const len = 9 * px * a;
      ctx.strokeStyle = 'rgba(236,235,232,0.9)'; ctx.lineWidth = 1.6 * px;
      ctx.beginPath(); ctx.moveTo(P[0] - nx * len, P[1] - ny * len); ctx.lineTo(P[0] + nx * len, P[1] + ny * len); ctx.stroke();
    }

    // vehicle(s)
    const vehicle = (pos, dir, len, wid, alpha) => {
      const [dx, dy] = dir, nx = -dy, ny = dx;
      ctx.fillStyle = `rgba(236,235,232,${alpha})`;
      ctx.beginPath();
      ctx.moveTo(pos[0] + nx * wid / 2, pos[1] + ny * wid / 2);
      ctx.lineTo(pos[0] + dx * (len - wid * 1.6) + nx * wid / 2, pos[1] + dy * (len - wid * 1.6) + ny * wid / 2);
      ctx.lineTo(pos[0] + dx * len, pos[1] + dy * len);
      ctx.lineTo(pos[0] + dx * (len - wid * 1.6) - nx * wid / 2, pos[1] + dy * (len - wid * 1.6) - ny * wid / 2);
      ctx.lineTo(pos[0] - nx * wid / 2, pos[1] - ny * wid / 2);
      ctx.closePath(); ctx.fill();
    };
    const dirAt = t1 => { if (t1 <= T0 + 0.02) return [0, -1]; const a = posAt(t1 - 0.01), b = posAt(t1 + 0.01); const L = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / L, (b[1] - a[1]) / L]; };
    const P = posAt(t), D = dirAt(t);
    const staged = t >= T_SEP;

    // the spent first stage falls away behind and below (follow-through), fading
    if (staged && t < T_SEP + 2.2) {
      const d = t - T_SEP, P0 = posAt(T_SEP), D0 = dirAt(T_SEP), Pb = posAt(T_SEP + 0.02), v = Math.hypot(Pb[0] - P0[0], Pb[1] - P0[1]) / 0.02;
      const up = [P0[0] / Math.hypot(P0[0], P0[1] - R), (P0[1] - R) / Math.hypot(P0[0], P0[1] - R)];
      const q = [P0[0] + D0[0] * (v * d * 0.8 - 14) - up[0] * 110 * d * d, P0[1] + D0[1] * (v * d * 0.8 - 14) - up[1] * 110 * d * d];
      const fade = 1 - clamp(d / 2.2);
      const rot = 0.5 * d; const c = Math.cos(rot), s = Math.sin(rot);
      vehicle(q, [D0[0] * c - D0[1] * s, D0[0] * s + D0[1] * c], 64, 9, 0.55 * fade);
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createRadialGradient(q[0], q[1], 0, q[0], q[1], 10 * px);
      g.addColorStop(0, `rgba(200,160,120,${0.5 * fade})`); g.addColorStop(1, 'rgba(200,160,120,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(q[0], q[1], 10 * px, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
    vehicle(staged ? [P[0] + D[0] * 44, P[1] + D[1] * 44] : P, D, staged ? 40 : 108, 9, fadeIn);

    // engine light (drawn in screen space so it stays legible as the camera pulls back)
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const S = toScreen(cam, staged ? [P[0] + D[0] * 44, P[1] + D[1] * 44] : P);
    const sd = [D[0] * Math.cos(cam.roll) - D[1] * Math.sin(cam.roll), D[0] * Math.sin(cam.roll) + D[1] * Math.cos(cam.roll)];
    let thr = 0, pale = 0;
    if (t >= 2.38 && t < T_MECO + 0.12) thr = EXPO(clamp((t - 2.38) / 0.3)) * (1 - clamp((t - T_MECO) / 0.12));
    if (t >= T_IGN2 && t < TO + 0.2) { thr = prog(t, T_IGN2, 0.25, ENTER) * (1 - clamp((t - TO) / 0.2)) * 0.8; pale = 1; }
    ctx.globalCompositeOperation = 'lighter';
    if (thr > 0.001) {
      const L = clamp(cam.z * 120, 16, 120) * thr * (1 + 0.04 * Math.sin(t * 61)), wd = Math.max(3, L * 0.17);
      const ang = Math.atan2(sd[1], sd[0]) + Math.PI;
      ctx.save(); ctx.translate(S[0], S[1]); ctx.rotate(ang);
      const col = pale ? [244, 220, 176] : [240, 160, 80];
      const g = ctx.createLinearGradient(0, 0, L, 0);
      g.addColorStop(0, 'rgba(255,248,236,0.95)'); g.addColorStop(0.25, `rgba(${col},0.75)`); g.addColorStop(1, `rgba(${col},0)`);
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, -wd / 2); ctx.quadraticCurveTo(L * 0.35, -wd * 0.75, L, 0); ctx.quadraticCurveTo(L * 0.35, wd * 0.75, 0, wd / 2); ctx.closePath(); ctx.fill();
      ctx.restore();
      const rb = (34 + 40 * cam.z) * (0.6 + 0.4 * thr);
      const b = ctx.createRadialGradient(S[0], S[1], 0, S[0], S[1], rb);
      b.addColorStop(0, `rgba(${col},${0.55 * thr})`); b.addColorStop(0.3, `rgba(${col},${0.18 * thr})`); b.addColorStop(1, `rgba(${col},0)`);
      ctx.fillStyle = b; ctx.beginPath(); ctx.arc(S[0], S[1], rb, 0, Math.PI * 2); ctx.fill();
    }
    // once coasting, the satellite is a small sunlit point
    {
      const k = prog(t, TO - 0.1, 0.6, SIG);
      if (k > 0) {
        const b = ctx.createRadialGradient(S[0], S[1], 0, S[0], S[1], 22);
        b.addColorStop(0, `rgba(255,246,230,${0.9 * k})`); b.addColorStop(0.25, `rgba(244,220,176,${0.35 * k})`); b.addColorStop(1, 'rgba(244,220,176,0)');
        ctx.fillStyle = b; ctx.beginPath(); ctx.arc(S[0], S[1], 22, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.globalCompositeOperation = 'source-over';
    return { cam, evScreen, sNow };
  }

  // ---------- type ----------
  const $ = s => document.querySelector(s);
  const digits = [...document.querySelectorAll('#count .digit')];
  const countLabel = $('#count .mono-label'), countRule = $('#count .rule');
  const clock = $('#clock'), clockv = $('#clockv');
  const teleK = [...document.querySelectorAll('#tele .k')], teleV = [...document.querySelectorAll('#tele .v')];
  const altEl = $('#alt'), velEl = $('#vel'), rngEl = $('#rng');
  const name = $('#name'); name.innerHTML = [...'OSTRA-3'].map(c => `<span>${c}</span>`).join('');
  const letters = [...name.children], subs = [...document.querySelectorAll('#title .sub span')];
  const evHost = $('#events');
  const evEls = EVENTS.map(e => { const d = document.createElement('div'); d.className = 'ev'; d.innerHTML = `<div class="n">${e.name}</div><div class="w">${e.clock}</div>`; evHost.appendChild(d); return d; });
  const dip = $('#dip');

  // countdown: each digit rises into the mask (500 ms, emphasized), leaves upward (350 ms, accelerate)
  const DIG = [[0.30, 0.90], [1.10, 1.70], [1.90, 2.55]];
  function drawType(t, w) {
    digits.forEach((d, i) => {
      const [tin, tout] = DIG[i];
      const y = 105 * (1 - prog(t, tin, 0.5, ENTER)) - 105 * prog(t, tout, 0.35, EXIT);
      d.style.transform = `translateY(${y}%)`;
      d.style.visibility = t < tin || t > tout + 0.36 ? 'hidden' : 'visible';
    });
    const lin = prog(t, 0.2, 0.65, ENTER), lout = prog(t, 2.6, 0.35, EXIT);
    countLabel.style.opacity = lin * (1 - lout); countLabel.style.transform = `translateY(${12 * (1 - lin) - 12 * lout}px)`;
    countRule.style.transform = `scaleX(${prog(t, 0.25, 0.8, SIG) * (1 - lout)})`;
    countRule.style.transformOrigin = lout > 0 ? '100% 50%' : '0 50%';

    // the mission clock takes over from the countdown
    const cin = prog(t, 2.62, 0.65, ENTER);
    clock.style.opacity = cin; clock.style.transform = `translateY(${14 * (1 - cin)}px)`;
    clockv.textContent = hms(mission(t));

    // telemetry: three rows, 80 ms apart; leave together before the title (ease-in, 70 %)
    const tout = prog(t, 7.7, 0.35, EXIT);
    [0, 1, 2].forEach(i => {
      const p = prog(t, 2.75 + i * 0.08, 0.65, ENTER);
      for (const el of [teleK[i], teleV[i]]) { el.style.opacity = p * (1 - tout); el.style.transform = `translateX(${-16 * (1 - p) - 16 * tout}px)`; }
    });
    const [th, r] = polar(t), s = sOf(t);
    altEl.textContent = ((r - R) / HALT * 415).toFixed(1);
    velEl.textContent = (t < T0 ? 0 : t < TO ? 7.66 * Math.pow(s, 0.9) : 7.66).toFixed(2);
    rngEl.textContent = Math.round(th * 6371).toLocaleString('en-US').replace(/,/g, ' ');

    // event labels: one at a time; the newest is the hero, older ones step back to 55 %
    EVENTS.forEach((e, i) => {
      const el = evEls[i], [sx, sy] = w.evScreen[i];
      const p = prog(t, e.t + 0.08, 0.65, ENTER), next = EVENTS[i + 1];
      const dim = next ? prog(t, next.t, 0.5, SIG) : 0, out = prog(t, 7.35 - i * 0.06, 0.35, EXIT);
      el.style.opacity = p * (1 - 0.45 * dim) * (1 - out);
      el.style.transform = `translate(${sx + 34 - 14 * (1 - p)}px, ${sy + 8}px)`;
    });

    // title: letters rise into the mask 40 ms apart, then the facts
    letters.forEach((l, i) => { const p = prog(t, 8.35 + i * 0.04, 0.8, ENTER); l.style.transform = `translateY(${108 * (1 - p)}%)`; });
    subs.forEach((s2, i) => { const p = prog(t, 8.95 + i * 0.08, 0.65, ENTER); s2.style.opacity = p; s2.style.transform = `translateY(${12 * (1 - p)}px)`; });

    dip.style.opacity = clamp((t - (DUR - 0.45)) / 0.45);
  }

  // grain: subtle, a new tile every 4th frame
  let grainKey = -1;
  function drawGrain(t) {
    const key = Math.floor(Math.round(t * 30) / 4);
    if (key === grainKey) return; grainKey = key;
    const r = rng(1000 + key), tile = gctx.createImageData(256, 256);
    for (let i = 0; i < tile.data.length; i += 4) { const v = 128 + (r() + r() + r() - 1.5) * 120; tile.data[i] = tile.data[i + 1] = tile.data[i + 2] = v; tile.data[i + 3] = 255; }
    const c = document.createElement('canvas'); c.width = c.height = 256; c.getContext('2d').putImageData(tile, 0, 0);
    gctx.fillStyle = gctx.createPattern(c, 'repeat'); gctx.fillRect(0, 0, W, H);
  }

  window.__frame = t => { const w = drawWorld(t); drawType(t, w); drawGrain(t); };
  window.__duration = DUR;
  window.__events = EVENTS;

  Promise.all([document.fonts.load('800 100px "Archivo Variable"'), document.fonts.load('500 20px "DM Mono"'), document.fonts.load('400 20px "DM Mono"')])
    .then(() => document.fonts.ready).then(() => {
      window.__frame(0); window.__ready = true;
      if (!location.search.includes('film')) { const t0 = performance.now(); const loop = () => { window.__frame(((performance.now() - t0) / 1000) % DUR); requestAnimationFrame(loop); }; loop(); }
    });
})();
