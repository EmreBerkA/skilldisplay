const P = require('./codixel/core/pixel.js'); const a = P.trim(P.load('plain2.png'), 2), H = 132, w = Math.round(a.w * H / a.h);
const mode = P.resize(P.quantize(a, 28).buf, w, H, { mode: true }); let s = P.smoothEdge(P.cleanup(P.quantize(P.resize(a, w, H), 28, { dither: true }).buf, { tol: 20 }));
for (let y = 42; y < 51; y++) for (let x = 24; x < 42; x++) { const c = mode.get(x, y); if (c) s.pset(x, y, c); }                 // the eyes from the colour-keeping version: averaging had greyed them
P.save(s, 'sprite.png'); const rig = require('./rig.cjs')(P, s), g = P.ruler(rig.ownerMap(), 6, { step: 8 }); rig.drawBones(g, 0, 0, {}, { scale: 6 });
const t = new P.Buf(110, 170); rig.draw(t, 26, 30, { lantern: { a: .2, dx: -8, dy: -14 }, head: .1, armR: -.4, body: { a: 0, dy: -6 }, legL: .25, legR: -.15 }); P.save(P.sheet([{ buf: s, scale: 6, label: 'SPRITE' }, g, rig.legend(), { buf: t, scale: 5, label: 'POSE' }]), 'step2.png');
