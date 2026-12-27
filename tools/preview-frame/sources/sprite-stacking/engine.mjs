// Night lighting on top of the skill's own rasteriser: runtime.js draws every slice stack into one depth buffer,
// this file turns that buffer into world positions and lights them. Everything stays on the art-pixel grid.
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
const RT = await import(pathToFileURL(resolve(process.env.SKILL, 'scripts/runtime.js')).href);
export { RT };
export const SQ = 0.6, LIFT = 1, SINE = SQ, COSE = Math.sqrt(1 - SQ * SQ);
const META = JSON.parse(readFileSync('bin/meta.json')), cache = {};
export function raw(name) {
  const m = META[name], k = `r${name}`; if (cache[k]) return cache[k];
  const g = (e) => ({ width: m.w * m.h, height: m.l, data: new Uint8Array(readFileSync(`bin/${name}.${e}`)) });
  return cache[k] = { ...m, rgba: g('rgba'), nrm: g('nrm'), emi: g('emi') };
}
export function vol(name) {
  if (cache[name]) return cache[name]; const r = raw(name);
  return cache[name] = RT.decodeStripVolume(r.rgba, { w: r.w, l: r.l, h: r.h, name }, { normals: r.nrm, emissive: r.emi });
}
export const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, lerp = (a, b, k) => a + (b - a) * k, seg = (t, a, b) => clamp((t - a) / (b - a));
export const ease = { io: (x) => x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2, o3: (x) => 1 - (1 - x) ** 3, i3: (x) => x ** 3, i2: (x) => x * x, ioS: (x) => x * x * (3 - 2 * x) };
export function rng(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// shade hook: hand back an index, keep the attributes; the deferred pass reads them for the pixels that survive
const CAP = 1 << 23, aCol = new Uint32Array(CAP), aNrm = new Float32Array(CAP * 3); let aN = 1;
const gshade = (r, g, b, nx, ny, nz, mat, emi) => { const i = aN < CAP - 1 ? aN++ : aN; aCol[i] = r | g << 8 | b << 16 | emi << 24; aNrm[i * 3] = nx; aNrm[i * 3 + 1] = ny; aNrm[i * 3 + 2] = nz; return i; };
const lightObj = RT.makeLight([-.5, -.4, .75], SQ);

export class Scene {
  constructor(size, zmax) { this.n = size; this.zm = zmax; this.grid = new Uint8Array(size * size * zmax); this.statics = []; this.lights = []; }
  // sprite centre (x, y) on the ground plane z, turned by rot
  add(name, x, y, rot, z = 12, solid = true) { const o = { name, vol: vol(name), x, y, z, rot }; this.statics.push(o); if (solid) this.stamp(o); return o; }
  stamp(o) {
    const { w, l, h, voxId, strideZ } = o.vol, c = Math.cos(o.rot), s = Math.sin(o.rot), R = Math.ceil(Math.hypot(w, l) / 2) + 1, H = this.n / 2;
    for (let Y = -R; Y <= R; Y++) for (let X = -R; X <= R; X++) {
      const u = Math.round(c * X + s * Y + (w - 1) / 2), v = Math.round(-s * X + c * Y + (l - 1) / 2); if (u < 0 || v < 0 || u >= w || v >= l) continue;
      const gx = Math.round(o.x + X + H), gy = Math.round(o.y + Y + H); if (gx < 0 || gy < 0 || gx >= this.n || gy >= this.n) continue;
      for (let z = 0; z < h; z++) if (voxId[z * strideZ + v * w + u] && z + o.z < this.zm) this.grid[((z + o.z) * this.n + gy) * this.n + gx] = 1;
    }
  }
}
export class Renderer {
  constructor(aw, ah) { this.aw = aw; this.ah = ah; this.stage = RT.createStage(aw, ah); const n = aw * ah; this.lit = new Float32Array(n * 3); this.glow = new Float32Array(n * 3); this.out = new Uint8Array(n * 3); this.tmp = new Float32Array(n * 3); }
  // cam: {yaw, ox, oy, cx, cy}; the world point (cx, cy, 12) lands on screen pixel (ox, oy)
  render(sc, cam, movers, lights, env) {
    const { aw, ah, stage } = this, cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw);
    const ox = cam.ox, oy = cam.oy + 12 * LIFT; aN = 1; stage.clearFull(0);
    const ctx = { originX: ox, originY: oy, squash: SQ, lift: LIFT, light: lightObj, shadeFn: gshade };
    let id = 1; const all = [...sc.statics, ...movers];
    for (const o of all) {
      const X = o.x - cam.cx, Y = o.y - cam.cy, wx = cy * X - sy * Y, wy = sy * X + cy * Y, th = cam.yaw + o.rot, c = Math.cos(th), s = Math.sin(th), M = [c, -s, 0, s, c, 0, 0, 0, 1];
      const px = (o.vol.w - 1) / 2, py = (o.vol.l - 1) / 2; const pid = id++;
      const rad = Math.hypot(o.vol.w, o.vol.l) / 2; if (ox + wx + rad < 0 || ox + wx - rad > aw || oy + wy * SQ + rad < 0 || oy + wy * SQ - rad - o.vol.h - o.z > ah) continue;
      RT.drawVolumeInverse(stage, o.vol, { M, bx: wx - (c * px - s * py), by: wy - (s * px + c * py), bz: o.z, partId: o.pid ?? pid }, ctx);
    }
    if (env.lines) for (const [x, y, z, col] of env.lines) { const X = x - cam.cx, Y = y - cam.cy, wx = cy * X - sy * Y, wy = sy * X + cy * Y; stage.setPixel(Math.round(ox + wx), Math.round(oy + wy * SQ - z * LIFT), gshade(col[0], col[1], col[2], 0, 0, 1, 0, 0), wy * COSE + z * SINE, 127 << 7, 0); }
    // movers block light too: sampled in their own space
    const mv = movers.filter((o) => o.block !== false).map((o) => ({ o, c: Math.cos(o.rot), s: Math.sin(o.rot), r2: (Math.hypot(o.vol.w, o.vol.l) / 2 + 1) ** 2 }));
    const G = sc.grid, N = sc.n, HN = N / 2, ZM = sc.zm;
    const occ = (x, y, z) => {
      const zi = Math.round(z); if (zi < 0 || zi >= ZM) return 0; const gx = Math.round(x + HN), gy = Math.round(y + HN);
      if (gx >= 0 && gy >= 0 && gx < N && gy < N && G[(zi * N + gy) * N + gx]) return 1;
      for (const m of mv) { const X = x - m.o.x, Y = y - m.o.y; if (X * X + Y * Y > m.r2) continue; const v = m.o.vol, zz = zi - m.o.z; if (zz < 0 || zz >= v.h) continue; const u = Math.round(m.c * X + m.s * Y + (v.w - 1) / 2), w = Math.round(-m.s * X + m.c * Y + (v.l - 1) / 2); if (u >= 0 && w >= 0 && u < v.w && w < v.l && v.voxId[zz * v.strideZ + w * v.w + u]) return 1; }
      return 0;
    };
    const { zBuf, buf32, idBuf } = stage, L = this.lit, GL = this.glow, det = SQ * SINE + LIFT * COSE; L.fill(0); GL.fill(0);
    const md = env.moonDir, mc = env.moon, amb = env.ambient, B = RT.BAYER4, on = env.on ?? 1;
    // light list, culled to the frame
    const Ls = lights.filter((l) => { const X = l.x - cam.cx, Y = l.y - cam.cy, sx = ox + cy * X - sy * Y, syy = oy + (sy * X + cy * Y) * SQ - l.z; return l.k > 0.001 && sx > -l.r && sx < aw + l.r && syy > -l.r && syy < ah + l.r; });
    const beams = Ls.filter((l) => l.dir);
    const back = env.back;
    for (let y = 0; y < ah; y++) for (let x = 0; x < aw; x++) {
      const i = y * aw + x, i3 = i * 3, dz = zBuf[i]; const has = dz > -1e8 && idBuf[i];
      let wx, wy, wz, r = 0, g = 0, b = 0;
      if (has) {
        const A = y - oy, RY = (A * SINE + dz * LIFT) / det, RZ = (dz * SQ - A * COSE) / det, RX = x - ox;
        wx = cy * RX + sy * RY + cam.cx; wy = -sy * RX + cy * RY + cam.cy; wz = RZ;
        const a = buf32[i], col = aCol[a], cr = col & 255, cg = col >> 8 & 255, cb = col >> 16 & 255;
        if (col >>> 24) {
          const e = on * 1.08, off = 1 - on; r = cr * e + cr * .10 * off; g = cg * e + cg * .13 * off; b = cb * e + (cb * .2 + 26) * off;
          GL[i3] = cr * on; GL[i3 + 1] = cg * on; GL[i3 + 2] = cb * on;
        } else {
          const nx0 = aNrm[a * 3], ny0 = aNrm[a * 3 + 1], nz = aNrm[a * 3 + 2], nx = cy * nx0 + sy * ny0, ny = -sy * nx0 + cy * ny0;
          const sx = wx + nx * 1.6, syy = wy + ny * 1.6, sz = wz + nz * 1.6;
          // ambient, darkened in crevices
          let o = 0; o += occ(wx + nx * 3, wy + ny * 3, wz + nz * 3 + .5); o += occ(wx + nx * 6 + 2, wy + ny * 6, wz + nz * 5 + 2); o += occ(wx + nx * 6 - 2, wy + ny * 6 + 2, wz + nz * 5 + 2); o += occ(wx + nx * 4, wy + ny * 4 - 3, wz + 5); o += occ(wx + nx * 4 + 3, wy + ny * 4 + 3, wz + 5);
          const ao = 1 - o * .13, up = .72 + .28 * nz; let lr = amb[0] * ao * up, lg = amb[1] * ao * up, lb = amb[2] * ao * up;
          const nm = nx * md[0] + ny * md[1] + nz * md[2];
          if (nm > .05) { let v = 1; for (let s = 3; s < 150; s += s < 24 ? 1.6 : 3) { const z = sz + md[2] * s; if (z > ZM) break; if (occ(sx + md[0] * s, syy + md[1] * s, z)) { v = 0; break; } }
            if (v) { const q = nm > .8 ? 1 : nm > .5 ? .8 : nm > .22 ? .55 : .3; lr += mc[0] * q; lg += mc[1] * q; lb += mc[2] * q; } }
          let qr = 0, qg = 0, qb = 0;
          for (const l of Ls) {
            const dx = l.x - wx, dy = l.y - wy, dzz = l.z - wz, d2 = dx * dx + dy * dy + dzz * dzz; if (d2 > l.r * l.r) continue;
            const d = Math.sqrt(d2) + 1e-3, nl = (nx * dx + ny * dy + nz * dzz) / d; if (nl <= 0 && !l.wrap) continue;
            let k = l.k * (l.wrap ? clamp(nl * .6 + .4) : nl); const f = 1 - d2 / (l.r * l.r); k *= f * f / (1 + d2 / (l.s * l.s));
            if (l.dir) { const ca = -(dx * l.dir[0] + dy * l.dir[1] + dzz * l.dir[2]) / d; k *= RT.smoothstep((ca - l.c1) / (l.c0 - l.c1)); }
            if (k < .012) continue;
            if (l.sh) { let hit = 0; const st = 1.7, ex = l.ex ?? 6; for (let s = 1.6; s < d - ex; s += st) if (occ(sx + dx / d * s, syy + dy / d * s, sz + dzz / d * s)) { hit = 1; break; } if (hit) continue; }
            qr += k * l.col[0]; qg += k * l.col[1]; qb += k * l.col[2];
          }
          // light falls in steps, the way a pixel artist would ramp it; a 4x4 dither softens each edge
          const lum = qr * .4 + qg * .45 + qb * .15; if (lum > .004) { const th = (B[(y & 3) << 2 | x & 3] + .5) / 16, st = Math.sqrt(lum) * 6.5, fl = Math.floor(st), fr = st - fl, q = ((fl + (fr > .40 + th * .18 ? 1 : 0)) / 6.5) ** 2, m = q / lum; qr *= m; qg *= m; qb *= m; }
          lr += qr; lg += qg; lb += qb; r = cr * lr; g = cg * lg; b = cb * lb;
        }
      } else { r = back[0]; g = back[1]; b = back[2]; }
      // the headlamp beam hanging in the snow-filled air
      for (const l of beams) if (l.vol && has) {
        let base; if (has) base = [wx, wy, wz]; else { const A = y - oy, RY = A / SQ, RX = x - ox; base = [cy * RX + sy * RY + cam.cx, -sy * RX + cy * RY + cam.cy, 0]; }
        const X0 = base[0], Y0 = base[1], Z0 = base[2]; let acc = 0; const vx = sy * LIFT, vy = cy * LIFT;
        for (let s = (l.z - 34 - Z0) / SQ; s < (l.z + 30 - Z0) / SQ; s += 3) { if (s < 0) continue; const px = X0 + vx * s, py = Y0 + vy * s, pz = Z0 + SQ * s, ex = px - l.x, ey = py - l.y, ez = pz - l.z, d2 = ex * ex + ey * ey + ez * ez; if (d2 > l.r * l.r || d2 < 9) continue; const d = Math.sqrt(d2), ca = (ex * l.dir[0] + ey * l.dir[1] + ez * l.dir[2]) / d; if (ca <= l.c1) continue; const f = 1 - d / l.r; acc += RT.smoothstep((ca - l.c1) / (l.c0 - l.c1)) * f * f / (1 + d * .02); }
        if (acc > 0) { const th = (B[(y & 3) << 2 | x & 3] + .5) / 16, q = Math.floor(acc * l.vol * 9 * l.k + .3 + th * .3) / 9; r += q * l.col[0] * 120; g += q * l.col[1] * 120; b += q * l.col[2] * 120; }
      }
      L[i3] = r; L[i3 + 1] = g; L[i3 + 2] = b;
    }
    this.cam = { cy, sy, ox, oy, cx: cam.cx, cy0: cam.cy };
  }
  project(x, y, z) { const c = this.cam, X = x - c.cx, Y = y - c.cy0, wx = c.cy * X - c.sy * Y, wy = c.sy * X + c.cy * Y; return [Math.round(c.ox + wx), Math.round(c.oy + wy * SQ - z * LIFT), wy * COSE + z * SINE]; }
  // add a light speck (snow, spark) with depth test
  speck(x, y, z, col, a = 1, glow = 0) { const [sx, sy, d] = this.project(x, y, z); if (sx < 0 || sy < 0 || sx >= this.aw || sy >= this.ah) return; const i = sy * this.aw + sx; if (this.stage.zBuf[i] > d) return; for (let k = 0; k < 3; k++) { this.lit[i * 3 + k] = lerp(this.lit[i * 3 + k], col[k], a); if (glow) this.glow[i * 3 + k] += col[k] * glow; } }
  finish(env) {
    const { aw, ah, lit, glow, tmp, out } = this, n = aw * ah; const blur = (src, dst, r) => { // box blur, both ways
      const w1 = 1 / (2 * r + 1), mid = this.mid ??= new Float32Array(n * 3);
      for (let y = 0; y < ah; y++) for (let k = 0; k < 3; k++) { let s = 0; for (let x = -r; x <= r; x++) s += src[(y * aw + clamp(x, 0, aw - 1)) * 3 + k]; for (let x = 0; x < aw; x++) { mid[(y * aw + x) * 3 + k] = s * w1; s += src[(y * aw + Math.min(aw - 1, x + r + 1)) * 3 + k] - src[(y * aw + Math.max(0, x - r)) * 3 + k]; } }
      for (let x = 0; x < aw; x++) for (let k = 0; k < 3; k++) { let s = 0; for (let y = -r; y <= r; y++) s += mid[(clamp(y, 0, ah - 1) * aw + x) * 3 + k]; for (let y = 0; y < ah; y++) { dst[(y * aw + x) * 3 + k] = s * w1; s += mid[(Math.min(ah - 1, y + r + 1) * aw + x) * 3 + k] - mid[(Math.max(0, y - r) * aw + x) * 3 + k]; } } };
    const g1 = this.g1 ??= new Float32Array(n * 3), g2 = this.g2 ??= new Float32Array(n * 3); const [r1, r2, k1, k2] = env.bloom;
    blur(glow, tmp, r1); blur(tmp, g1, r1); blur(g1, tmp, r2); blur(tmp, g2, r2);
    const B = RT.BAYER4, vg = env.vig ?? .35, fade = env.fade ?? 1;
    for (let y = 0; y < ah; y++) for (let x = 0; x < aw; x++) {
      const i = (y * aw + x) * 3, th = (B[(y & 3) << 2 | x & 3] + .5) / 16 - .5, u = (x / aw - .5) * 2, v = (y / ah - .5) * 2, vv = 1 - vg * clamp((u * u * .8 + v * v * .8 - .45) / 1.1);
      for (let k = 0; k < 3; k++) { let c = lit[i + k]; const bl = g1[i + k] * k1 + g2[i + k] * k2; c += Math.round(bl / 6 + th * .3) * 6; c = c * vv * fade; c = c < 200 ? c : 200 + 55 * (1 - Math.exp(-(c - 200) / 75)); out[i + k] = clamp(Math.round(c), 0, 255); }
    }
    return out;
  }
}
