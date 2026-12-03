// The regulator's geometry, all built from code: skeleton plates, crossed-out brass wheels with clock teeth, the
// Graham anchor whose pallet faces are the same curves kin.js solves contact on, the seconds ring and hand, the
// pendulum and the driving weight. update(state) poses every part from one escapement state.
import * as THREE from 'three';
import {
  D_PIV, L_PEND, MOD, N_ESC, PAL, PITCH, R_ESC, R_IN, R_OUT, TRAIN, W_PAL, WHEEL0, pitchR,
} from './kin.js';

const TAU = Math.PI * 2;

// ------------------------------------------------------------ layout (metres, movement in the xy plane, z toward us)
export const POS = {
  esc: [0, 0.13],
  third: null,
  centre: null,
  great: null,
};
POS.piv = [POS.esc[0], POS.esc[1] + D_PIV];
const at = (p, r, deg) => [p[0] + r * Math.cos(deg * Math.PI / 180), p[1] + r * Math.sin(deg * Math.PI / 180)];
POS.third = at(POS.esc, pitchR(TRAIN.third) + pitchR(TRAIN.escPinion), -125);
POS.centre = at(POS.third, pitchR(TRAIN.centre) + pitchR(TRAIN.thirdPinion), -50);
POS.great = at(POS.centre, pitchR(TRAIN.great) + pitchR(TRAIN.centrePinion), -110);
export const Z = {
  backPlate: -0.0195, frontPlate: 0.0195, plateT: 0.003,
  esc: 0.011, third: 0.003, centre: -0.005, great: -0.012,
  anchor: 0.011, anchorBody: 0.0152, ring: 0.03, hand: 0.0345, pend: -0.036,
};
export const BOB_Y = POS.piv[1] - L_PEND;
export const DRUM_R = 0.017;
export const WEIGHT = {x: POS.great[0] - DRUM_R, y: -0.3, r: 0.021, h: 0.15};

// ------------------------------------------------------------ materials
export function makeMaterials(accent) {
  const brass = new THREE.MeshPhysicalMaterial({color: '#dcc28a', metalness: 1, roughness: 0.24, envMapIntensity: 0.9, clearcoat: 0.2, clearcoatRoughness: 0.3});
  const gilt = new THREE.MeshPhysicalMaterial({color: '#d2b885', metalness: 1, roughness: 0.46, envMapIntensity: 0.7});
  const steel = new THREE.MeshStandardMaterial({color: '#e2e4e8', metalness: 1, roughness: 0.3, envMapIntensity: 1.0});
  const anchorSteel = new THREE.MeshStandardMaterial({color: '#a9adb4', metalness: 1, roughness: 0.26, envMapIntensity: 0.9});
  const blued = new THREE.MeshPhysicalMaterial({color: accent, metalness: 0.75, roughness: 0.28, envMapIntensity: 1.0, clearcoat: 0.6, clearcoatRoughness: 0.15});
  const palletOn = new THREE.MeshStandardMaterial({color: accent, metalness: 0.4, roughness: 0.35, emissive: accent, emissiveIntensity: 0.0, envMapIntensity: 0.8});
  const toothOn = new THREE.MeshStandardMaterial({color: '#9db8ea', metalness: 0.5, roughness: 0.35, emissive: '#6f93d8', emissiveIntensity: 0, envMapIntensity: 0.8});
  const silver = new THREE.MeshStandardMaterial({color: '#e4e1da', metalness: 0.15, roughness: 0.62, envMapIntensity: 0.6});
  const gut = new THREE.MeshStandardMaterial({color: '#6b5a43', roughness: 0.8});
  return {brass, gilt, steel, anchorSteel, blued, palletOn, toothOn, silver, gut};
}

// ------------------------------------------------------------ shapes
const polar = (r, a) => new THREE.Vector2(r * Math.cos(a), r * Math.sin(a));

// clock (cycloidal-style) teeth: straight flanks to the pitch circle, an ogival tip above it
function gearOutline(n, opts = {}) {
  const rp = pitchR(n);
  const add = (opts.add ?? 1.3) * MOD;
  const ded = (opts.ded ?? 1.6) * MOD;
  const thick = opts.thick ?? 0.5; // share of the pitch the tooth fills at the pitch circle
  const pts = [];
  for (let k = 0; k < n; k++) {
    const c = (k * TAU) / n;
    const hw = (thick * Math.PI) / n;
    const rr = rp - ded;
    pts.push(polar(rr, c - Math.PI / n), polar(rr, c - hw * 0.92), polar(rp, c - hw));
    for (let s = 1; s < 6; s++) {
      const q = (s / 6) * Math.PI;
      pts.push(polar(rp + add * Math.sin(q) * 0.98, c - hw * Math.cos(q)));
    }
    pts.push(polar(rp, c + hw), polar(rr, c + hw * 0.92));
  }
  return pts;
}
// crossings: the windows between the spokes of a clock wheel
function crossings(rimIn, hubOut, spokes, spokeW, phase = 0) {
  const holes = [];
  for (let i = 0; i < spokes; i++) {
    const a0 = phase + (i * TAU) / spokes;
    const a1 = phase + ((i + 1) * TAU) / spokes;
    const h = new THREE.Path();
    const oo = spokeW / 2 / rimIn;
    const io = spokeW / 2 / hubOut;
    const seg = 18;
    for (let s = 0; s <= seg; s++) {
      const a = a0 + oo + ((a1 - oo - (a0 + oo)) * s) / seg;
      const p = polar(rimIn, a);
      s ? h.lineTo(p.x, p.y) : h.moveTo(p.x, p.y);
    }
    for (let s = seg; s >= 0; s--) {
      const a = a0 + io + ((a1 - io - (a0 + io)) * s) / seg;
      const p = polar(hubOut, a);
      h.lineTo(p.x, p.y);
    }
    holes.push(h);
  }
  return holes;
}
const extrude = (shape, depth, bevel = 0.00012) =>
  new THREE.ExtrudeGeometry(shape, {depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 1, curveSegments: 24}).translate(0, 0, -depth / 2);

function wheelGeometry(n, {spokes = 4, rimW = 0.0028, hubR = 0.0042, spokeW = 0.0022, depth = 0.0012} = {}) {
  const s = new THREE.Shape(gearOutline(n));
  const rimIn = pitchR(n) - 1.6 * MOD - rimW;
  s.holes.push(...crossings(rimIn, hubR, spokes, spokeW, Math.PI / 4));
  return extrude(s, depth);
}
function pinionGeometry(n, len) {
  const s = new THREE.Shape(gearOutline(n, {add: 1.1, ded: 1.9, thick: 0.38}));
  return extrude(s, len, 0.00006);
}
// Graham escape wheel teeth: thin, leaning into the turn, tips on R_ESC
function escapeGeometry() {
  const rr = R_ESC - 0.0036;
  // walk round in angle order: each tooth contributes root-front, tip, tip-back, root-back
  const ordered = [];
  for (let k = 0; k < N_ESC; k++) {
    const c = k * PITCH;
    ordered.push(polar(rr, c + 0.26 * PITCH), polar(R_ESC, c), polar(R_ESC - 0.00015, c + 0.06 * PITCH), polar(rr + 0.0003, c + 0.66 * PITCH));
    for (let s = 1; s < 4; s++) ordered.push(polar(rr, c + (0.66 + (0.6 * s) / 4) * PITCH));
  }
  const s = new THREE.Shape(ordered);
  s.holes.push(...crossings(rr - 0.0024, 0.0036, 4, 0.0017, Math.PI / 4));
  return extrude(s, 0.0011, 0.00008);
}
// one tooth alone, laid over the working tooth in the accent
function toothGeometry() {
  const rr = R_ESC - 0.0036;
  const s = new THREE.Shape([polar(rr + 0.0006, 0.26 * PITCH), polar(R_ESC, 0), polar(R_ESC - 0.00015, 0.06 * PITCH), polar(rr + 0.0009, 0.66 * PITCH), polar(rr + 0.0006, 0.46 * PITCH)]);
  return extrude(s, 0.0015, 0.00004);
}

// the pallets in the anchor's frame, centred on the pivot: locking arc, back edge, the other arc, the impulse face
function palletShape(entry) {
  const pts = [];
  const seg = 10;
  if (entry) {
    const {c, dpsi} = PAL.entry;
    for (let s = 0; s <= seg; s++) pts.push(polar(R_OUT, c - PAL.lock + (PAL.lock * s) / seg));
    for (let s = 1; s < seg; s++) {
      const rho = R_OUT - (W_PAL * s) / seg;
      pts.push(polar(rho, c + (dpsi * (R_OUT - rho)) / W_PAL));
    }
    for (let s = seg; s >= 0; s--) pts.push(polar(R_IN, c - PAL.lock + ((PAL.lock + dpsi) * s) / seg));
  } else {
    const {c, dpsi} = PAL.exit;
    for (let s = 0; s <= seg; s++) pts.push(polar(R_IN, c + PAL.lock - (PAL.lock * s) / seg));
    for (let s = 1; s < seg; s++) {
      const rho = R_IN + (W_PAL * s) / seg;
      pts.push(polar(rho, c - (dpsi * (rho - R_IN)) / W_PAL));
    }
    for (let s = seg; s >= 0; s--) pts.push(polar(R_OUT, c + PAL.lock - ((PAL.lock + dpsi) * s) / seg));
  }
  return new THREE.Shape(pts);
}
// the anchor's body, a steel plate just behind the wheel: a round hub and two tapered arms out to the pallets
function anchorArmShape(psi, rEnd, wHub, wEnd) {
  const n = [Math.cos(psi + Math.PI / 2), Math.sin(psi + Math.PI / 2)];
  const o = (r, k) => {
    const p = polar(r, psi);
    return new THREE.Vector2(p.x + n[0] * k, p.y + n[1] * k);
  };
  const pts = [o(0, -wHub / 2), o(rEnd, -wEnd / 2)];
  // a rounded end round the pallet
  for (let s = 1; s < 8; s++) {
    const q = -Math.PI / 2 + (s / 8) * Math.PI;
    const e = polar(rEnd, psi);
    pts.push(new THREE.Vector2(e.x + (Math.cos(psi) * Math.cos(q) - Math.sin(psi) * Math.sin(q)) * (wEnd / 2), e.y + (Math.sin(psi) * Math.cos(q) + Math.cos(psi) * Math.sin(q)) * (wEnd / 2)));
  }
  pts.push(o(rEnd, wEnd / 2), o(0, wHub / 2));
  return new THREE.Shape(pts);
}

function plateGeometry() {
  // the skeleton frame: a rounded outline 6 mm wide, a spine of bars carrying the pivots, bosses round each pivot
  const geos = [];
  const x0 = -0.054;
  const x1 = 0.054;
  const y0 = 0.012;
  const y1 = 0.196;
  const r = 0.016;
  const fw = 0.0052;
  const rounded = (a, b, c, d, rr) => {
    const s = new THREE.Shape();
    s.moveTo(a + rr, b);
    s.lineTo(c - rr, b);
    s.quadraticCurveTo(c, b, c, b + rr);
    s.lineTo(c, d - rr);
    s.quadraticCurveTo(c, d, c - rr, d);
    s.lineTo(a + rr, d);
    s.quadraticCurveTo(a, d, a, d - rr);
    s.lineTo(a, b + rr);
    s.quadraticCurveTo(a, b, a + rr, b);
    return s;
  };
  const outer = rounded(x0, y0, x1, y1, r);
  const inner = rounded(x0 + fw, y0 + fw, x1 - fw, y1 - fw, r - fw * 0.6);
  outer.holes.push(inner);
  geos.push(extrude(outer, Z.plateT, 0.0003));
  const bar = (p, q, w) => {
    const dx = q[0] - p[0];
    const dy = q[1] - p[1];
    const len = Math.hypot(dx, dy);
    const g = new THREE.BoxGeometry(len, w, Z.plateT);
    g.rotateZ(Math.atan2(dy, dx));
    g.translate((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, 0);
    geos.push(g);
  };
  const boss = (p, rr) => {
    const g = new THREE.CylinderGeometry(rr, rr, Z.plateT * 1.15, 40);
    g.rotateX(Math.PI / 2);
    g.translate(p[0], p[1], 0);
    geos.push(g);
  };
  bar([0, y1 - fw / 2], POS.piv, 0.0056);
  bar(POS.piv, POS.esc, 0.005);
  bar([x0 + fw / 2, POS.third[1] + 0.012], POS.third, 0.005);
  bar(POS.third, POS.centre, 0.005);
  bar(POS.centre, [x1 - fw / 2, POS.centre[1] - 0.01], 0.005);
  bar(POS.great, [x1 - fw / 2, POS.great[1] - 0.02], 0.0055);
  bar(POS.great, [x0 + fw / 2, y0 + 0.02], 0.0055);
  for (const [p, rr] of [[POS.piv, 0.0045], [POS.esc, 0.0042], [POS.third, 0.0044], [POS.centre, 0.0048], [POS.great, 0.006]]) boss(p, rr);
  return {geos, corners: [[x0 + 0.0075, y0 + 0.0075], [x1 - 0.0075, y0 + 0.0075], [x0 + 0.0075, y1 - 0.0075], [x1 - 0.0075, y1 - 0.0075]]};
}

function ringTexture(accent) {
  const S = 1024;
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const g = c.getContext('2d');
  g.fillStyle = '#e9e6df';
  g.fillRect(0, 0, S, S);
  g.translate(S / 2, S / 2);
  const R = S / 2;
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * TAU - Math.PI / 2;
    const major = i % 5 === 0;
    g.strokeStyle = '#1d1c1a';
    g.lineWidth = major ? 5 : 2.4;
    const r0 = R * (major ? 0.885 : 0.91);
    g.beginPath();
    g.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
    g.lineTo(Math.cos(a) * R * 0.975, Math.sin(a) * R * 0.975);
    g.stroke();
  }
  g.fillStyle = '#1d1c1a';
  g.font = '500 44px Fraunces';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  for (let i = 1; i <= 6; i++) {
    const a = (i / 6) * TAU - Math.PI / 2;
    const rr = R * 0.8;
    g.save();
    g.translate(Math.cos(a) * rr, Math.sin(a) * rr);
    g.rotate(a + Math.PI / 2);
    g.fillText(String(i * 10), 0, 0);
    g.restore();
  }
  void accent;
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

// ------------------------------------------------------------ assembly
export function buildClock({accent}) {
  const M = makeMaterials(accent);
  const root = new THREE.Group();
  const add = (geo, mat, parent = root) => {
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  };
  const pivotGroup = (p, z = 0) => {
    const g = new THREE.Group();
    g.position.set(p[0], p[1], z);
    root.add(g);
    return g;
  };

  // plates and pillars
  const plate = plateGeometry();
  const front = new THREE.Group();
  const back = new THREE.Group();
  root.add(front, back);
  for (const g of plate.geos) {
    add(g, M.gilt, back);
    add(g, M.gilt, front);
  }
  back.position.z = Z.backPlate;
  front.position.z = Z.frontPlate;
  const pillarLen = Z.frontPlate - Z.backPlate;
  for (const [x, y] of plate.corners) {
    const p = add(new THREE.CylinderGeometry(0.0032, 0.0032, pillarLen, 28), M.brass);
    p.rotation.x = Math.PI / 2;
    p.position.set(x, y, 0);
    for (const z of [Z.frontPlate + Z.plateT / 2 + 0.001, Z.backPlate - Z.plateT / 2 - 0.001]) {
      const n = add(new THREE.CylinderGeometry(0.0034, 0.0034, 0.002, 6), M.blued);
      n.rotation.x = Math.PI / 2;
      n.position.set(x, y, z);
    }
  }
  const arbor = (p, len = pillarLen + 0.004, r = 0.0011, z = 0) => {
    const a = add(new THREE.CylinderGeometry(r, r, len, 16), M.steel);
    a.rotation.x = Math.PI / 2;
    a.position.set(p[0], p[1], z);
    return a;
  };

  // escape wheel arbor: wheel, pinion, seconds hand
  const esc = pivotGroup(POS.esc);
  const escWheel = add(escapeGeometry(), M.brass, esc);
  escWheel.position.z = Z.esc;
  const escPin = add(pinionGeometry(TRAIN.escPinion, 0.0045), M.steel, esc);
  escPin.position.z = Z.third;
  arbor(POS.esc, Z.hand - Z.backPlate + 0.004, 0.0011, (Z.hand + Z.backPlate) / 2);
  const tooth = add(toothGeometry(), M.toothOn, esc);
  tooth.position.z = Z.esc;
  tooth.castShadow = false;
  // seconds ring (fixed) and hand (on the escape arbor)
  const ringTex = ringTexture(accent);
  const ringGeo = new THREE.RingGeometry(0.0418, 0.0475, 128, 1);
  {
    // map the square texture onto the ring by position
    const uv = ringGeo.attributes.uv;
    const pos = ringGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) uv.setXY(i, 0.5 + pos.getX(i) / 0.095, 0.5 + pos.getY(i) / 0.095);
  }
  const ringMat = new THREE.MeshStandardMaterial({map: ringTex, metalness: 0.2, roughness: 0.55, envMapIntensity: 0.6, side: THREE.DoubleSide, transparent: true});
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.position.set(POS.esc[0], POS.esc[1], Z.ring);
  ring.receiveShadow = true;
  ring.castShadow = true;
  root.add(ring);
  // the ring's feet: three posts back to the front plate
  const ringFeet = [];
  for (const a of [Math.PI * 0.5, Math.PI * 1.17, Math.PI * 1.83]) {
    const f = add(new THREE.CylinderGeometry(0.0014, 0.0014, Z.ring - Z.frontPlate, 12), M.brass);
    f.rotation.x = Math.PI / 2;
    f.position.set(POS.esc[0] + Math.cos(a) * 0.0446, POS.esc[1] + Math.sin(a) * 0.0446, (Z.ring + Z.frontPlate) / 2);
    ringFeet.push(f);
  }
  const hand = new THREE.Group();
  hand.position.set(POS.esc[0], POS.esc[1], Z.hand);
  root.add(hand);
  {
    const s = new THREE.Shape();
    s.moveTo(-0.0007, -0.012);
    s.lineTo(-0.00035, 0.044);
    s.lineTo(0, 0.0465);
    s.lineTo(0.00035, 0.044);
    s.lineTo(0.0007, -0.012);
    s.lineTo(-0.0007, -0.012);
    add(extrude(s, 0.0006, 0.00005), M.blued, hand);
    const tail = add(new THREE.CylinderGeometry(0.0026, 0.0026, 0.0006, 32), M.blued, hand);
    tail.rotation.x = Math.PI / 2;
    tail.position.y = -0.012;
    const boss = add(new THREE.CylinderGeometry(0.0018, 0.0018, 0.0016, 24), M.blued, hand);
    boss.rotation.x = Math.PI / 2;
  }

  // third wheel and pinion, centre wheel and pinion, great wheel with its barrel
  const third = pivotGroup(POS.third);
  add(wheelGeometry(TRAIN.third, {spokes: 4}), M.brass, third).position.z = Z.third;
  add(pinionGeometry(TRAIN.thirdPinion, 0.0045), M.steel, third).position.z = Z.centre;
  arbor(POS.third);
  const centre = pivotGroup(POS.centre);
  add(wheelGeometry(TRAIN.centre, {spokes: 4, hubR: 0.0046}), M.brass, centre).position.z = Z.centre;
  add(pinionGeometry(TRAIN.centrePinion, 0.0045), M.steel, centre).position.z = Z.great;
  arbor(POS.centre, pillarLen + 0.004, 0.0013);
  const great = pivotGroup(POS.great);
  add(wheelGeometry(TRAIN.great, {spokes: 5, hubR: 0.0062, rimW: 0.0032}), M.brass, great).position.z = Z.great;
  const drum = add(new THREE.CylinderGeometry(DRUM_R, DRUM_R, 0.022, 64, 1, true), M.brass, great);
  drum.rotation.x = Math.PI / 2;
  drum.position.z = 0.0015;
  for (const z of [-0.0098, 0.0128]) {
    const fl = add(new THREE.CylinderGeometry(DRUM_R + 0.0022, DRUM_R + 0.0022, 0.0012, 64), M.brass, great);
    fl.rotation.x = Math.PI / 2;
    fl.position.z = z;
  }
  // gut line wound on the drum, a few turns
  for (let i = 0; i < 9; i++) {
    const t = add(new THREE.TorusGeometry(DRUM_R + 0.0005, 0.0005, 6, 64), M.gut, great);
    t.position.z = -0.008 + i * 0.0011;
  }
  arbor(POS.great, pillarLen + 0.012, 0.0018);
  const winding = add(new THREE.BoxGeometry(0.0034, 0.0034, 0.008), M.steel);
  winding.position.set(POS.great[0], POS.great[1], Z.frontPlate + 0.006);

  // the anchor: arbor, body plate, pallets (each its own mesh so the working one can light up)
  const anchor = pivotGroup(POS.piv);
  const bodyZ = Z.esc - 0.0042;
  const eMid = PAL.entry.c + PAL.lock * 0.45;
  const xMid = PAL.exit.c - PAL.lock * 0.45;
  for (const psi of [eMid, xMid]) {
    const arm = add(extrude(anchorArmShape(psi, R_ESC + 0.0006, 0.005, 0.0036), 0.0016, 0.0001), M.anchorSteel, anchor);
    arm.position.z = bodyZ;
  }
  const hubM = add(new THREE.CylinderGeometry(0.0052, 0.0052, 0.0016, 40), M.anchorSteel, anchor);
  hubM.rotation.x = Math.PI / 2;
  hubM.position.z = bodyZ;
  const palDepth = Z.esc + 0.0009 - (bodyZ + 0.0008);
  const palE = add(extrude(palletShape(true), palDepth, 0.00005), M.steel, anchor);
  const palX = add(extrude(palletShape(false), palDepth, 0.00005), M.steel, anchor);
  palE.position.z = palX.position.z = bodyZ + 0.0008 + palDepth / 2;
  arbor(POS.piv, Z.frontPlate - Z.pend + 0.004, 0.0011, (Z.frontPlate + Z.pend) / 2);
  const collet = add(new THREE.CylinderGeometry(0.0028, 0.0028, 0.0025, 32), M.brass, anchor);
  collet.rotation.x = Math.PI / 2;
  collet.position.z = bodyZ + 0.002;

  // the pendulum (and crutch) swing about the same axis, behind the back plate
  const pend = pivotGroup(POS.piv, Z.pend);
  {
    const cock = add(new THREE.BoxGeometry(0.014, 0.022, 0.004), M.gilt);
    cock.position.set(POS.piv[0], POS.piv[1] + 0.008, Z.pend - 0.005);
    const spring = add(new THREE.BoxGeometry(0.006, 0.012, 0.0004), M.blued, pend);
    spring.position.set(0, 0.002, 0);
    const rod = add(new THREE.CylinderGeometry(0.0024, 0.0024, L_PEND - 0.01, 20), M.steel, pend);
    rod.position.y = -(L_PEND - 0.01) / 2 - 0.004;
    const bob = add(new THREE.SphereGeometry(0.072, 96, 48), M.brass, pend);
    bob.scale.set(1, 1, 0.2);
    bob.position.y = -L_PEND;
    const nut = add(new THREE.CylinderGeometry(0.0055, 0.0055, 0.008, 24), M.blued, pend);
    nut.position.y = -L_PEND - 0.074 - 0.005;
    // crutch: down from the anchor arbor, a fork round the rod
    const crutch = add(new THREE.BoxGeometry(0.0026, 0.07, 0.0022), M.steel, pend);
    crutch.position.set(0, -0.035, 0.008);
    const fork = add(new THREE.BoxGeometry(0.009, 0.0026, 0.0022), M.steel, pend);
    fork.position.set(0, -0.07, 0.008);
    for (const s of [-1, 1]) {
      const prong = add(new THREE.BoxGeometry(0.0018, 0.0026, 0.011), M.steel, pend);
      prong.position.set(s * 0.0036, -0.07, 0.003);
    }
  }
  // the driving weight on its line
  const weight = new THREE.Group();
  root.add(weight);
  const lineTop = POS.great[1];
  const line = add(new THREE.CylinderGeometry(0.00055, 0.00055, 1, 8), M.gut, weight);
  const wcase = add(new THREE.CylinderGeometry(WEIGHT.r, WEIGHT.r, WEIGHT.h, 64), M.brass, weight);
  const wcap = add(new THREE.CylinderGeometry(WEIGHT.r * 0.35, WEIGHT.r * 0.5, 0.008, 32), M.brass, weight);
  const hook = add(new THREE.TorusGeometry(0.0035, 0.0007, 8, 24), M.steel, weight);

  const meshAt = {palE, palX, tooth, front, ring, ringFeet, hand, weight};
  const toothOver = (k) => k;

  // mesh phases: each wheel's teeth sit in the gaps of the pinion that drives it at rest
  const meshPhase = (pinPos, pinN, pinAngle, wheelPos, wheelN) => {
    const gamma = Math.atan2(wheelPos[1] - pinPos[1], wheelPos[0] - pinPos[0]);
    const s1 = ((gamma - pinAngle) * pinN) / TAU;
    return gamma + Math.PI - ((0.5 - s1) * TAU) / wheelN;
  };
  const ph = {};
  ph.esc = WHEEL0;
  ph.third = meshPhase(POS.esc, TRAIN.escPinion, ph.esc, POS.third, TRAIN.third);
  // a pinion rides its wheel's arbor, so its tooth 0 sits at the wheel's own rest angle
  ph.centre = meshPhase(POS.third, TRAIN.thirdPinion, ph.third, POS.centre, TRAIN.centre);
  ph.great = meshPhase(POS.centre, TRAIN.centrePinion, ph.centre, POS.great, TRAIN.great);

  /** Pose for one escapement state (kin.escapement) plus display options. */
  const update = (e, ops = {}) => {
    const w = -e.adv; // clockwise
    esc.rotation.z = ph.esc + w;
    hand.rotation.z = w + (ops.handPhase ?? 0);
    const wt = -w * (TRAIN.escPinion / TRAIN.third);
    third.rotation.z = ph.third + wt;
    // the third pinion rides the third arbor: its own phase moves with the wheel
    const wc = -wt * (TRAIN.thirdPinion / TRAIN.centre);
    centre.rotation.z = ph.centre + wc;
    const wg = -wc * (TRAIN.centrePinion / TRAIN.great);
    great.rotation.z = ph.great + wg;
    anchor.rotation.z = e.a;
    pend.rotation.z = e.a;
    // the weight falls as the drum pays out its line
    const wy = WEIGHT.y - wg * DRUM_R * -1;
    weight.position.set(WEIGHT.x, 0, 0);
    line.scale.y = lineTop - (wy + WEIGHT.h / 2 + 0.008);
    line.position.set(0, (lineTop + wy + WEIGHT.h / 2 + 0.008) / 2, 0);
    wcase.position.set(0, wy, 0);
    wcap.position.set(0, wy + WEIGHT.h / 2 + 0.004, 0);
    hook.position.set(0, wy + WEIGHT.h / 2 + 0.0095, 0);
    // the working tooth, laid over in the accent: the tooth at the contact point
    const tipA = Math.atan2(e.tip.y, e.tip.x);
    const k = Math.round((tipA - (ph.esc + w)) / PITCH);
    tooth.rotation.z = k * PITCH;
    const glow = ops.glow ?? 0;
    tooth.visible = glow > 0.01 && e.phase !== 'lock';
    tooth.material.emissiveIntensity = 0.35 * glow;
    palE.material = e.pallet === 'entry' && glow > 0.01 ? M.palletOn : M.steel;
    palX.material = e.pallet === 'exit' && glow > 0.01 ? M.palletOn : M.steel;
    M.palletOn.emissiveIntensity = (e.phase === 'impulse' ? 0.35 : e.phase === 'drop' ? 0.5 : 0.12) * glow;
    // isolate: the front plate and the seconds ring fade back so the escapement reads
    const iso = ops.iso ?? 0;
    setFade(front, 1 - 0.94 * iso);
    setFade(ring, 1 - 0.94 * iso);
    for (const f of ringFeet) setFade(f, 1 - 0.94 * iso);
    setFade(hand, 1 - 0.94 * iso);
    void toothOver;
  };
  // fading uses per-object material clones so shared materials stay opaque elsewhere
  const fadeMats = new Map();
  function setFade(obj, o) {
    obj.traverse((m) => {
      if (!m.isMesh) return;
      if (!fadeMats.has(m)) {
        const c = m.material.clone();
        c.transparent = true;
        fadeMats.set(m, c);
        m.material = c;
      }
      const c = m.material;
      c.opacity = o;
      c.depthWrite = o > 0.98;
      m.castShadow = o > 0.5;
    });
  }
  return {root, update, M, POS, meshAt};
}
