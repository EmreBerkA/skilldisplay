// node film.mjs card|explainer out.rgb [step]  : renders the cut on 4 workers into one raw 640x360 master
import { Worker, isMainThread, workerData, parentPort } from 'node:worker_threads';
import { openSync, writeSync, closeSync } from 'node:fs';
const FPS = 30;
export const CUTS = {
  card: { open: 2.0, sheet: 1.65, cut: 2.05, drop: .62, yard: 2.1, town: 3.58 },
  explainer: { open: 0, sheet: 2.0, cut: 2.3, drop: .62, yard: 2.45, town: 4.2 },
};
if (isMainThread) {
  const [kind, out, step = '1', only] = process.argv.slice(2), c = CUTS[kind], N = Math.round(Object.values(c).reduce((a, b) => a + b) * FPS), fd = openSync(out, 'w'), t0 = Date.now();
  const list = only ? only.split(',').map(Number) : Array.from({ length: Math.ceil(N / +step) }, (_, i) => i * +step); let next = 0, done = 0;
  await Promise.all([0, 1, 2, 3].map(() => new Promise((ok, no) => { const w = new Worker(new URL(import.meta.url), { workerData: { kind } }); const go = () => next < list.length ? w.postMessage([next, list[next++]]) : (w.terminate(), ok()); w.on('message', ([i, b]) => { writeSync(fd, b, 0, b.length, i * 691200); done++; go(); }); w.on('error', no); go(); })));
  closeSync(fd); console.log(kind, done, 'frames of', N, ((Date.now() - t0) / 1000).toFixed(1) + 's');
} else {
  const S = await import('./scenes.mjs'), { clamp, seg, ease, lerp } = await import('./engine.mjs'); const c = CUTS[workerData.kind];
  const T = {}; let q = 0; for (const k in c) { T[k] = q; q += c[k]; } const END = q, INK = [255, 250, 238];
  const cap = (b, id, t, a, z, x = null) => { const k = Math.round(clamp(Math.min((t - a) / .2, (z - t) / .16)) * 5) / 5, X = Math.round(320 - S.labelW(id) / 2); S.plate(b, id, X, 344, k); S.text(b, id, X, 344, INK, k); };
  const frame = (t) => {
    if (t < T.sheet) return S.yardShot(t, .62 + t * 2.15, { clock: 20 + t });
    if (t < T.yard) {
      const u = t - T.sheet, k = t - T.cut, v = t - T.drop, C0 = .42, CD = c.cut - C0 - .42, FL = .34;
      const cutAt = (z) => z === -1 ? ease.io(seg(k, 0, .6)) : z === -2 ? clamp((k - C0) / CD) * 62 : clamp((k - C0 - z / 62 * CD) / FL);
      const fall = v > .1 ? ease.i2(seg(v, .1, c.drop)) : 0, tx = Math.round(lerp(486, 320, ease.io(seg(v, 0, .5))));
      const b = S.sheetShot(t, { a: seg(u, 0, .75), g: seg(k, 0, .6), cutAt, spread: () => lerp(16, 0, fall), tx, by: Math.round(lerp(280, 236, ease.io(seg(v, .05, c.drop)))), vout: seg(v, 0, .4), turn: .30 + k * .16, clock: t });
      cap(b, 'four', t, T.sheet + .3, T.cut + .12); cap(b, 'slices', t, T.cut + .3, T.drop + .25, null); return b;
    }
    if (t < T.town) {
      const u = t - T.yard, on = u < .42 ? 0 : u < .47 ? .7 : u < .53 ? .15 : 1, turn = .30 + (T.yard - T.cut) * .16 + .35 * u + 1.9 * Math.max(0, u - .35) ** 1.35;
      const b = S.yardShot(t, turn, { on, puff: u, drop: u < .07 ? 3 : u < .14 ? 1 : 0, clock: t }); cap(b, 'spin', t, T.yard + .25, T.town - .02); return b;
    }
    const u = t - T.town; return S.townShot(u, -.10 + u * .21, -.02 + .62 * u, { clock: 6 + u, fade: workerData.kind === 'card' ? 1 : 1 });
  };
  parentPort.on('message', ([i, f]) => parentPort.postMessage([i, Buffer.from(frame(f / FPS + 1e-6))]));
}
