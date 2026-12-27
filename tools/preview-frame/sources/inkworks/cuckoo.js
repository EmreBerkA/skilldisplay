/* How a cuckoo knows it is three: the striking half of a cuckoo clock, from one angle (one strike = 360). */
import { HUES, D2R, clamp01, smooth } from '../kit.js';

// ---------- kinematics: everything from the strike angle a (0..360) ----------
const GO = 58, STOP = 322, C0 = 122, CALL = 66;                    // train runs GO..STOP; three calls of 66 each
const run = (a) => clamp01((a - GO) / (STOP - GO));
const call = (a) => (a < C0 || a >= STOP - 2 ? -1 : Math.min(2, Math.floor((a - C0) / CALL)));
const local = (a) => (call(a) < 0 ? 0 : (a - C0 - call(a) * CALL) / CALL);
const liftL = (a) => { const u = local(a); return smooth(0, .42, u) * (1 - smooth(.46, .56, u)); };      // pin lifts, slips off, bellows falls
const liftR = (a) => { const u = local(a); return smooth(.22, .68, u) * (1 - smooth(.72, .82, u)); };
const blowL = (a) => { const u = local(a); return smooth(.45, .49, u) * (1 - smooth(.6, .72, u)); };
const blowR = (a) => { const u = local(a); return smooth(.71, .75, u) * (1 - smooth(.88, .99, u)); };
const birdOut = (a) => smooth(68, 104, a) * (1 - smooth(324, 348, a));
const doorOpen = (a) => smooth(64, 82, a) * (1 - smooth(338, 354, a));
const lever = (a) => smooth(12, 50, a) * (1 - smooth(318, 325, a));
const hand = (a) => -6 + 6 * clamp01(a / 50) + 2 * clamp01((a - 50) / 310);

export default {
  id: 'cuckoo',
  meta: {
    pageTitle: 'How a cuckoo knows it is three', fig: 'Fig. 03', caption: 'Cuckoo clock · striking train · cutaway',
    title: 'How a <em>cuckoo</em> knows it is three',
    lede: 'The clock does not count. A wheel with notches does it, and two small bellows do the singing.',
    titleBlock: { title: 'Cuckoo clock', dwg: 'CKO-03-000' }, alt: 'Interactive 3D cuckoo clock with the front cut away', layout: 'figure',
  },
  cycle: 360, start: 0,
  phases: [
    { name: 'The hour trips it', nick: 'trip', list: 'Trip', short: 'TRIP', key: 'Trip', color: HUES.grey, text: 'The minute hand reaches twelve. A pin behind it lifts a lever out of its notch, and the striking wheels are free to run.' },
    { name: 'Out comes the bird', nick: 'out', list: 'Door', short: 'DOOR', key: 'Door', color: HUES.red, text: 'The falling weight drives the wheels. The bird rides forward on its rail and pushes the little door open.' },
    { name: 'Cuckoo, three times', nick: 'sing', list: 'Sing', short: 'CUCKOO', key: 'Calls', color: HUES.blue, text: 'Pins on a wheel lift one bellows, then the other, and let them fall. The left one blows the high note, the right one the low note.' },
    { name: 'The notch stops it', nick: 'stop', list: 'Stop', short: 'STOP', key: 'Stop', color: HUES.ochre, text: 'After three calls the lever drops into the next deep notch. The wheels lock, the bird goes home and the door shuts.' },
  ],
  bounds: () => [0, GO, C0, STOP - 2],
  instances: { count: 1, label: 'Strike', short: 'Strike', offset: [0] },
  driver: { inputLabel: 'Weight', inputHint: 'A heavier weight runs the wheels faster.', input: 0.4, target: (x) => 3 + 9 * x, inputFormat: (x) => `${Math.round(200 + 300 * x)} g`, inertia: 2, degPerSec: (r) => r * 12 },
  speeds: [4, 2, 1], speed: 1,
  gauge: { max: 3, minor: 1, major: 1, label: 'CALLS', unit: 'calls', value: (s) => (s.phi[0] < C0 ? 0 : Math.max(0, s.phi[0] >= STOP - 2 ? 3 : call(s.phi[0]) + 1)) },
  plot: { label: 'Left bellows over one strike', x: (p) => p / 360, y: (p) => liftL(p), yUnit: 'lift', xTicks: ['trip', 'calls', 'stop'], yMin: 1 },
  chart: { label: 'One strike', note: 'Drag to scrub.', markers: [0, 1, 2].map((i) => ({ at: C0 + (i + .5) * CALL, kind: 'tick' })) },
  layers: [{ key: 'front', label: 'Front', on: false }, { key: 'case', label: 'Case', on: true }],
  view: { target: [0, -.1, 0], dir: [3.1, 1.5, 8.2], radius: 3.5, radiusFigure: 3.4, minDist: 6, maxDist: 40, box: [[-2.3, -3.9, -1], [2.3, 3.3, 1.9]] },
  compactCallouts: [1, 4, 5, 7],

  build(kit) {
    const { THREE, scene, part, ghost, M, toon, markLine, gearGeometry, lineMat, ghostLine, hull } = kit;
    const root = new THREE.Group(); scene.add(root);
    const V = (x, y, z) => new THREE.Vector3(x, y, z), zg = (g) => g.rotateX(Math.PI / 2);
    const put = (o, x, y, z, p = root) => { o.position.set(x, y, z); p.add(o); return o; };
    const box = (w, h, d) => new THREE.BoxGeometry(w, h, d), zc = (r, l, s = 40, r2 = r) => zg(new THREE.CylinderGeometry(r2, r, l, s));
    const gear = (r, n, d, hole, th) => gearGeometry(r, n, d, hole, th).rotateY(-Math.PI / 2);
    const wood = toon('#e9d9c0'), woodD = toon('#d9b98f'), bird = toon('#e9a24a'), birdD = toon('#c77b2c'), leaf = toon('#dfe7dc');
    const blue = toon('#cfe0f8'), ochre = toon('#f6e2b8');

    // ---------- the case: dashed ghost, always there; and a solid front that can be wiped away ----------
    const X = 1.75, EV = 1.75, AP = 3.05, B = -1.55, Z = 1;
    const wall = (hole) => { const s = new THREE.Shape([[-X, B], [X, B], [X, EV], [0, AP], [-X, EV]].map((p) => new THREE.Vector2(...p))); if (hole) { const h = new THREE.Path(); h.moveTo(-.42, 1.5); h.lineTo(.42, 1.5); h.lineTo(.42, 2.05); h.absarc(0, 2.05, .42, 0, Math.PI, false); h.lineTo(-.42, 1.5); s.holes.push(h); } return s; };
    const casing = ghost(new THREE.ExtrudeGeometry(wall(), { depth: 2 * Z, bevelEnabled: false }).translate(0, 0, -Z)); root.add(casing);
    const plane = new THREE.Plane(V(1, 0, 0), 99); kit.renderer.localClippingEnabled = true;
    const cm = (hex) => { const m = toon(hex); m.clippingPlanes = [plane]; m.side = THREE.DoubleSide; return m; }, cl = lineMat.clone(); cl.clippingPlanes = [plane];
    const front = new THREE.Group(); root.add(front);
    const solid = (g, m, x = 0, y = 0, z = 0, r = 0) => { const q = new THREE.Group(); q.add(new THREE.Mesh(g, m), new THREE.LineSegments(new THREE.EdgesGeometry(g, 28), cl)); q.position.set(x, y, z); q.rotation.z = r; front.add(q); return q; };
    const cWood = cm('#e9d9c0'), cRoof = cm('#c9ab84'), cLeaf = cm('#a9c0a0'), cDial = cm('#8a6a48');
    solid(new THREE.ExtrudeGeometry(wall(true), { depth: .12, bevelEnabled: false }), cWood, 0, 0, Z - .12);
    for (const s of [-1, 1]) solid(box(.1, EV - B, 2 * Z - .12), cWood, s * (X - .05), (EV + B) / 2, -.06);
    solid(box(2 * X + .3, .16, 2 * Z + .3), cRoof, 0, B - .02, 0);
    const ang = Math.atan2(AP - EV, X), len = 2.75;                                                     // shingled roof
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const d = (i + .5) * len / 6; solid(box(len / 6 + .05, .09, 2 * Z + .72), cRoof, s * d * Math.cos(ang), AP + .14 - d * Math.sin(ang) + .02, .06, -s * (ang - .07)); }
    const lf = new THREE.Shape(); lf.moveTo(0, 0); lf.bezierCurveTo(.16, .1, .2, .34, 0, .6); lf.bezierCurveTo(-.2, .34, -.16, .1, 0, 0);
    const lg = new THREE.ExtrudeGeometry(lf, { depth: .07, bevelEnabled: false, curveSegments: 10 });
    for (const s of [-1, 1]) { [[1.42, 1.3, 2.6], [1.42, 1.3, 1.9], [1.42, -1.1, .55], [1.42, -1.1, 1.25], [1.42, -1.1, -.15]].forEach(([x, y, r]) => solid(lg, cLeaf, s * x, y, Z, -s * r + (s < 0 ? 0 : 0))); }
    for (const r of [-.95, -.48, 0, .48, .95]) solid(lg, cLeaf, 0, AP - .06, Z + .4, r);
    solid(zc(1.12, .06, 64), cDial, 0, .3, Z + .03);

    // ---------- dial ring and hands (always drawn) ----------
    const dial = put(new THREE.Group(), 0, .3, Z + .08); const ringS = new THREE.Shape(); ringS.absarc(0, 0, 1.04, 0, Math.PI * 2); const rh = new THREE.Path(); rh.absarc(0, 0, .8, 0, Math.PI * 2, true); ringS.holes.push(rh);
    dial.add(part(new THREE.ExtrudeGeometry(ringS, { depth: .05, bevelEnabled: false, curveSegments: 48 }), M.ceramic, { edges: 60 }));
    const num = (t) => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#161b26'; x.font = '92px "Instrument Serif"'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, 64, 70); const m = new THREE.CanvasTexture(c); m.colorSpace = THREE.SRGBColorSpace; m.anisotropy = 8; return new THREE.Mesh(new THREE.PlaneGeometry(.25, .25), new THREE.MeshBasicMaterial({ map: m, transparent: true, depthWrite: false })); };
    ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((t, i) => { const m = num(t), a = i * Math.PI / 6; m.position.set(Math.sin(a) * .92, Math.cos(a) * .92, .058); m.rotation.z = -a; dial.add(m); });
    const handG = (l, w) => { const s = new THREE.Shape(); s.moveTo(-w * .4, -.12); s.lineTo(-w * .4, l * .5); s.bezierCurveTo(-w * 1.6, l * .62, -w * 1.2, l * .8, 0, l); s.bezierCurveTo(w * 1.2, l * .8, w * 1.6, l * .62, w * .4, l * .5); s.lineTo(w * .4, -.12); return new THREE.ExtrudeGeometry(s, { depth: .03, bevelEnabled: false }); };
    const ink = toon('#4a5263'), hourH = put(part(handG(.56, .075), ink), 0, 0, .09, dial), minH = put(part(handG(.84, .06), ink), 0, 0, .15, dial); put(part(zc(.06, .14, 20), M.copper), 0, 0, .14, dial);

    // ---------- the trip: a cam on the minute arbor lifts the lever ----------
    const arbor = put(part(zc(.045, 1.7, 16), M.steel), 0, .3, .2); const cam = put(new THREE.Group(), 0, .3, -.12); cam.add(part(gear(.3, 28, .07, .05, .03), M.alloy)); const pin = put(part(zc(.045, .2, 14), M.copper), .2, 0, .08, cam);

    // ---------- count wheel: notches 1, 2, 3 ... 12 calls apart ----------
    const AX = [0, -.62], RC = .92, cw = put(new THREE.Group(), AX[0], AX[1], -.62); const cs = new THREE.Shape(), marks = []; { let k = 0; for (let h = 1; h <= 12; h++) { marks.push(k); k += h; } }
    const N = 78 * 8; for (let i = 0; i <= N; i++) { const p = i / 8, a = Math.PI / 2 + p / 78 * Math.PI * 2, deep = marks.some((m) => Math.abs(((p - m + 39) % 78 + 78) % 78 - 39) < .3), r = deep ? RC - .17 : RC; i ? cs.lineTo(Math.cos(a) * r, Math.sin(a) * r) : cs.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
    for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2, h = new THREE.Path(); h.absarc(Math.cos(a) * .46, Math.sin(a) * .46, .19, 0, Math.PI * 2, true); cs.holes.push(h); }
    cw.add(part(new THREE.ExtrudeGeometry(cs, { depth: .08, bevelEnabled: false, curveSegments: 20 }), ochre));
    // the locking lever: pivots at the right, nose rides on the count wheel
    const lev = put(new THREE.Group(), 1.02, .62, -.58); lev.add(part(box(1.05, .09, .1).translate(-.5, 0, 0), M.steel), put(part(box(.09, .3, .1), M.steel), -1.0, -.1, 0, lev), part(zc(.075, .2, 20), M.copper)); const trip = put(part(box(.09, .09, .62), M.steel), -.72, 0, .34, lev);

    // ---------- pin wheel, lifting levers, fan ----------
    const pw = put(new THREE.Group(), AX[0], AX[1], -.12); pw.add(part(gear(.66, 48, .09, .06, .045), M.alloy)); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; put(part(zc(.05, .22, 14), M.copper), Math.cos(a) * .5, Math.sin(a) * .5, .12, pw); } const ml = markLine(.3, .1); ml.position.z = .06; pw.add(ml);
    put(part(zc(.05, 1.5, 16), M.steel), AX[0], AX[1], -.3);
    const mkL = (s) => { const g = put(new THREE.Group(), s * .62, -1.2, s > 0 ? .1 : .02); g.add(part(box(1.52, .07, .08).translate(s * .22, 0, 0), M.steel), part(zc(.06, .16, 18), M.copper)); return g; }; const levL = mkL(-1), levR = mkL(1);
    const pin2 = put(new THREE.Group(), .86, -1.0, -.12); pin2.add(part(gear(.2, 14, .09, .04, .04), M.steel)); const fly = put(new THREE.Group(), .86, -1.0, .42); fly.add(part(box(.72, .2, .03), M.valve), part(zc(.035, 1.0, 12).translate(0, 0, -.2), M.steel));

    // ---------- the two whistles and their bellows ----------
    const PX = 1.34, PT = .72, mkP = (s, h, m) => { const g = put(new THREE.Group(), s * PX, 0, .1); const y0 = PT - h; g.add(put(part(box(.44, h, .52), wood), 0, PT - h / 2, 0, g)); put(part(box(.3, .13, .02), ink), 0, PT - .32, .27, g); put(part(box(.34, .06, .05), M.copper), 0, PT - .42, .27, g);
      put(part(box(.62, .07, .86), woodD), 0, PT + .05, -.06, g); const top = put(new THREE.Group(), 0, PT + .12, -.46, g); top.add(part(box(.62, .06, .86).translate(0, .03, .4), woodD)); put(part(box(.18, .1, .18), M.dark), 0, .1, .62, top);
      const pg = new THREE.BufferGeometry(); const mesh = new THREE.Mesh(pg, m), edge = new THREE.LineSegments(new THREE.BufferGeometry(), lineMat); g.add(mesh, edge); m.side = THREE.DoubleSide;
      const wire = put(part(new THREE.CylinderGeometry(.018, .018, 1, 8), M.steel, { edges: 0 }), 0, 0, 0, g); return { g, top, pg, edge, wire, s, y0 }; };
    const PL = mkP(-1, 1.5, blue), PR = mkP(1, 1.86, ochre);
    const bellow = (p, k) => { const th = -(.03 + .5 * k); p.top.rotation.x = th; const w = .28, L = .8, y0 = PT + .085, z0 = -.46, n = 4, P = [], E = [];                      // pleats: a zigzag of side panels between two boards
      const at = (f, d, side, bulge) => { const a = -th * f; return [side * (w - bulge), y0 + .03 * f * (d > 0 ? 1 : 1) + Math.sin(a) * d + .02, z0 + Math.cos(a) * d - (d > 0 ? bulge : 0)]; };
      const quad = (a, b, c, d) => P.push(...a, ...b, ...c, ...a, ...c, ...d);
      for (let i = 0; i < n; i++) { const f0 = i / n, f1 = (i + 1) / n, b0 = i % 2 ? .06 : 0, b1 = i % 2 ? 0 : .06; for (const s of [-1, 1]) quad(at(f0, 0, s, b0), at(f0, L, s, b0), at(f1, L, s, b1), at(f1, 0, s, b1)); quad(at(f0, L, -1, b0), at(f0, L, 1, b0), at(f1, L, 1, b1), at(f1, L, -1, b1)); E.push(...at(f1, L, -1, b1), ...at(f1, L, 1, b1), ...at(f1, L, 1, b1), ...at(f1, 0, 1, b1), ...at(f1, L, -1, b1), ...at(f1, 0, -1, b1)); }
      p.pg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); p.pg.computeVertexNormals(); p.pg.computeBoundingSphere(); p.edge.geometry.setAttribute('position', new THREE.Float32BufferAttribute(E, 3)); p.edge.geometry.computeBoundingSphere(); };
    const wireTo = (p, yb, k) => { const yt = PT + .15 + Math.sin(.03 + .5 * k) * .62, h = yt - yb; p.wire.scale.y = h; p.wire.position.set(p.s * .245, yb + h / 2, p.s > 0 ? 0 : -.08); };
    const say = (t, c) => { const cv = document.createElement('canvas'); cv.width = 512; cv.height = 256; const x = cv.getContext('2d'); x.font = 'italic 190px "Instrument Serif"'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = c; x.fillText(t, 256, 128); const m = new THREE.CanvasTexture(cv); m.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: m, transparent: true, depthTest: false, opacity: 0 })); s.renderOrder = 9; root.add(s); return s; };
    const cuc = say('cuc', HUES.blue), koo = say('koo', HUES.ochre);
    const rings = (c) => [0, 1, 2].map(() => { const l = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(Array.from({ length: 48 }, (_, k) => V(Math.cos(k / 24 * Math.PI), Math.sin(k / 24 * Math.PI), 0))), new THREE.LineBasicMaterial({ color: c, transparent: true, opacity: 0, depthTest: false })); root.add(l); return l; }); const rL = rings(HUES.blue), rR = rings(HUES.ochre);

    // ---------- the bird on its rail, and the door ----------
    const rail = put(part(box(.12, .07, 1.92), M.steel), 0, 1.5, -.03); const bg = put(new THREE.Group(), 0, 1.57, 0); bg.add(put(part(box(.2, .06, .42), M.dark), 0, .03, 0, bg), put(part(new THREE.CylinderGeometry(.025, .025, .16, 10), M.steel), 0, .12, 0, bg), put(part(box(.09, .05, 1.5), M.valve), 0, .025, -.72, bg));
    const bb = put(new THREE.Group(), 0, .36, 0, bg); const sp = (r, x, y, z, sx, sy, sz, m, p = bb, e = 0) => { const g = new THREE.SphereGeometry(r, 32, 20).scale(sx, sy, sz); return put(part(g, m, { edges: e }), x, y, z, p); };
    sp(.2, 0, 0, 0, .92, .95, 1.35, bird); const tail = put(part(box(.18, .035, .42).translate(0, 0, -.2), birdD), 0, .03, -.22, bb); tail.rotation.x = .28; const head = put(new THREE.Group(), 0, .17, .19, bb); sp(.155, 0, .05, 0, 1, 1, 1, bird, head);
    for (const s of [-1, 1]) sp(.024, s * .115, .1, .09, 1, 1, 1, toon('#161b26'), head); const beak = (d) => { const g = new THREE.ConeGeometry(.055, .2, 4, 1).rotateY(Math.PI / 4).rotateX(Math.PI / 2).scale(1, .5, 1).translate(0, 0, .1); return put(part(g, toon('#e5482f')), 0, .045 + d * .016, .135, head); }; const bU = beak(1), bD = beak(-1);
    const ws = new THREE.Shape(); ws.moveTo(0, 0); ws.bezierCurveTo(.16, .1, .2, -.12, .02, -.4); ws.bezierCurveTo(-.12, -.3, -.12, -.06, 0, 0); const wg = new THREE.ExtrudeGeometry(ws, { depth: .03, bevelEnabled: false, curveSegments: 12 }).rotateY(-Math.PI / 2).rotateX(.9); const wings = [-1, 1].map((s) => { const g = put(new THREE.Group(), s * .17, .08, .05, bb); g.add(part(wg, birdD)); return g; });
    const ds = new THREE.Shape(); ds.moveTo(0, -.55); ds.lineTo(.8, -.55); ds.lineTo(.8, 0); ds.absarc(.4, 0, .4, 0, Math.PI, false); const door = put(new THREE.Group(), -.4, 2.05, Z - .03); door.add(part(new THREE.ExtrudeGeometry(ds, { depth: .06, bevelEnabled: false, curveSegments: 24 }), woodD)); put(part(new THREE.SphereGeometry(.035, 16, 10), M.copper, { edges: 0 }), .68, -.22, .09, door);

    // ---------- weight, chain, pendulum ----------
    const chain = new THREE.Group(); root.add(chain); const lk = new THREE.TorusGeometry(.052, .014, 8, 16).scale(.7, 1.25, 1); for (let i = 0; i < 24; i++) { const l = part(lk, M.steel, { edges: 0 }); l.rotation.y = i % 2 ? Math.PI / 2 : 0; l.position.y = -i * .105; chain.add(l); }
    chain.position.set(-.72, -.75, .05); const chainW = put(new THREE.Group(), -.32, -.62, .05); void chainW;
    const prof = [[0, 0], [.1, .0]]; for (let i = 0; i < 9; i++) { const t = i / 8, r = .1 + .2 * Math.sin(Math.PI * (t * .78 + .1)); prof.push([r * .72, -.1 - i * .1], [r * 1.12, -.17 - i * .1]); } prof.push([.02, -1.06]); const cone = put(part(new THREE.LatheGeometry(prof.map((p) => new THREE.Vector2(...p)).reverse(), 28), woodD, { edges: 24 }), -.72, -2.6, .05);
    const pend = put(new THREE.Group(), .5, -.2, .55); pend.add(put(part(box(.04, 2.3, .025), wood), 0, -1.15, 0, pend)); const pl = part(new THREE.ExtrudeGeometry(lf, { depth: .07, bevelEnabled: false, curveSegments: 14 }).scale(1.5, 1.25, 1).rotateZ(Math.PI).translate(0, .3, -.03), leaf); put(pl, 0, -2.3, 0, pend); 

    const sing = (p, spr, rg, b, x, y) => { const k = b.k; spr.material.opacity = clamp01(k * 1.4); const sc = 1.5 + .3 * b.t; spr.scale.set(sc * 1.25, sc * .62, 1); spr.position.set(x + (x > 0 ? 1.42 + .14 * b.t : -.98 - .14 * b.t), y + .1 + .18 * b.t, 1.3); rg.forEach((l, i) => { const q = clamp01(b.t * 1.5 - i * .22); l.position.set(Math.sign(x) * PX, y - .02, .5 + q * .5); l.scale.setScalar(.08 + .42 * q); l.material.opacity = k * (1 - q) * (q > 0 ? 1 : 0); }); };
    function pose(theta, dt, state) {
      const a = state.phi ? state.phi[0] : theta, r = run(a), c = call(a), u = local(a);
      minH.rotation.z = -hand(a) * D2R; hourH.rotation.z = -(90 + hand(a) / 12) * D2R; cam.rotation.z = -hand(a) * 4 * D2R - .3;
      const up = lever(a); lev.rotation.z = -.2 * up + .02; cw.rotation.z = -(3 + 3 * clamp01((a - GO - 10) / (STOP - GO - 12))) / 78 * Math.PI * 2;
      pw.rotation.z = r * 240 * D2R; pin2.rotation.z = -r * 240 * 3.3 * D2R; fly.rotation.z = -r * 360 * 11 * D2R;
      const l = liftL(a), k = liftR(a); bellow(PL, l); bellow(PR, k); levL.rotation.z = -.32 * l; levR.rotation.z = .32 * k;
      wireTo(PL, -1.2 + Math.sin(.32 * l) * .96, l); wireTo(PR, -1.2 + Math.sin(.32 * k) * .96, k);
      const bl = blowL(a), br = blowR(a), out = birdOut(a); sing(PL, cuc, rL, { k: bl, t: clamp01((u - .45) / .27) }, -PX, PT - .32); sing(PR, koo, rR, { k: br, t: clamp01((u - .71) / .28) }, PX, PT - .32);
      bg.position.z = -.42 + 1.95 * out; const s = Math.max(bl, br); bb.rotation.x = .16 * bl + .3 * br; head.rotation.x = .12 * s; bU.rotation.x = -.3 * s; bD.rotation.x = .34 * s; wings.forEach((w, i) => { w.rotation.z = (i ? 1 : -1) * (.08 + .95 * s); }); tail.rotation.x = .28 + .4 * s;
      door.rotation.y = -1.95 * doorOpen(a); const drop = .34 * r; cone.position.y = -2.62 - drop; chain.position.y = -.62 - (drop % .21); chain.children.forEach((x, i) => { x.visible = chain.position.y - i * .105 > cone.position.y - .02; });
      pend.rotation.z = 7 * Math.sin((state.swing ?? theta * 8) * D2R) * D2R;
    }
    return {
      root, pose, front: plane,
      setLayer(key, on) { if (key === 'case') casing.visible = on; if (key === 'front') plane.constant = on ? 99 : -99; },
      callouts: [
        { n: 1, name: 'Count wheel', at: (v) => v.set(.8, -.42, -.54) },
        { n: 2, name: 'Locking lever', at: (v) => lev.localToWorld(v.set(-.42, .04, .05)) },
        { n: 3, name: 'Pin wheel', at: (v) => v.set(-.4, -1.05, -.05) },
        { n: 4, name: 'Bellows, high note', at: (v) => v.set(-PX - .3, PT + .1, .2) },
        { n: 5, name: 'Bellows, low note', at: (v) => v.set(PX + .3, PT + .1, .2) },
        { n: 6, name: 'Fan, keeps it slow', at: (v) => v.set(.95, -1.0, .42) },
        { n: 7, name: 'Weight, does the work', at: (v) => cone.localToWorld(v.set(-.2, -.5, 0)) },
        { n: 8, name: 'Pendulum', at: (v) => pend.localToWorld(v.set(.05, -2.1, 0)) },
      ],
      readouts: [{ label: 'Calls', value: ({ phi }) => (phi < C0 ? '0 of 3' : { text: `${phi >= STOP - 2 ? 3 : call(phi) + 1} of 3`, cls: 'on' }) }, { label: 'Bellows', value: ({ phi }) => (blowL(phi) > .1 ? { text: 'cuc', cls: 'on' } : blowR(phi) > .1 ? { text: 'koo', cls: 'hot' } : 'filling') }, { label: 'Wheels', value: ({ phi }) => (run(phi) > 0 && run(phi) < 1 ? { text: 'running', cls: 'on' } : 'locked') }],
    };
  },
};
