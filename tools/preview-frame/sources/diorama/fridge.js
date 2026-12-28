// A diorama of a fridge, cut open on one side. All models are ours; people, light, palette and pixel pass are the skill's templates.
import * as THREE from 'three';
import { roundedBoxGeometry as RB } from './src/core/geometry.js';
import { PixelPost } from './src/core/post.js';
import { createLighting } from './src/core/lighting.js';
import { buildPerson, setPose } from './src/scene/peopleModel.js';
import { STAND, SEATED } from './src/scene/poses.js';
import { clamp, lerp, smooth } from './src/config.js';
const R = new THREE.WebGLRenderer({ canvas: document.getElementById('c'), antialias: false, preserveDrawingBuffer: true, alpha: true }); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.toneMapping = THREE.ACESFilmicToneMapping;
const scene = new THREE.Scene(), L = createLighting(R, scene), post = new PixelPost(R, 960, 1); post.setSize(960, 540);
const M = (c, r = .6, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, ...o }), C = { shell: M('#58c4ae', .45), in: M('#b9cdd0', .8), foam: M('#f2c94c', .9), shelf: M('#b9dbe6', .25), chrome: M('#c9d2d6', .25, { metalness: .7 }), dark: M('#2b2f36', .6), red: M('#d9382b', .45), cream: M('#fbf2dc', .7), wood: M('#a8693a', .7), green: M('#4f9a45', .7), yellow: M('#f3bf2e', .55), pink: M('#f08aa0', .6), white: M('#ffffff', .5), blue: M('#3f73c4', .5), brown: M('#6b3a1f', .7) };
const add = (g, m, x, y, z, p = scene, ry = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.rotation.y = ry; o.castShadow = o.receiveShadow = true; p.add(o); return o; };
const box = (w, h, d, r, m, x, y, z, p, ry) => add(RB(w, h, d, r, 3), m, x, y, z, p, ry), cyl = (a, b, h, m, x, y, z, p, n = 28) => add(new THREE.CylinderGeometry(a, b, h, n), m, x, y, z, p), ball = (r, m, x, y, z, p, s) => { const o = add(new THREE.SphereGeometry(r, 26, 18), m, x, y, z, p); s && o.scale.set(...s); return o; };
const F = new THREE.Group(); scene.add(F);
// ---- the cabinet: inside 8 x 10.6 x 5, front at +x, cut open at +z
box(9, .55, 5.6, .08, C.shell, 0, -.275, -.3, F); box(9, .55, 5.6, .08, C.shell, 0, 10.85, -.3, F); box(.5, 10.6, 5.6, .06, C.shell, -4.25, 5.3, -.3, F); box(9, 10.6, .5, .06, C.shell, 0, 5.3, -2.85, F);
box(.12, 10.6, 5, .02, C.in, -3.95, 5.3, -.15, F); box(7.9, 10.6, .12, .02, C.in, 0, 5.3, -2.55, F); box(7.9, .1, 5, .02, C.in, 0, .03, -.15, F); box(7.9, .1, 5, .02, C.in, 0, 10.55, -.15, F);
for (const [w, h, x, y] of [[8.9, .42, 0, -.275], [8.9, .42, 0, 10.85], [.4, 10.6, -4.25, 5.3]]) box(w, h, .08, .02, C.foam, x, y, 2.5, F);
for (const x of [-3.7, 3.7]) for (const z of [-2.5, 1.9]) cyl(.22, .16, .5, C.dark, x, -.78, z, F);
const SH = [.08, 3.72, 7.3]; for (const y of [3.6, 7.18]) { box(7.7, .16, 4.7, .05, C.shelf, -.05, y + .04, -.15, F); box(7.7, .22, .12, .04, C.chrome, -.05, y + .04, 2.22, F); }
// ---- the door
const door = new THREE.Group(); door.position.set(4.5, 0, -3.1); F.add(door); box(.62, 11.6, 5.6, .16, C.shell, .31, 5.3, 2.8, door); box(.1, 10.4, 4.7, .03, C.in, -.03, 5.3, 2.75, door); box(.2, 2.6, .24, .09, C.chrome, .78, 6.2, 4.9, door);
for (const y of [1.2, 4.4, 7.6]) { box(.95, .16, 4.3, .05, C.shelf, -.5, y, 2.75, door); box(.1, .7, 4.3, .04, C.shelf, -.95, y + .35, 2.75, door); }
cyl(.34, .34, 2.1, C.red, -.5, 2.35, 1.4, door); cyl(.12, .28, .5, C.red, -.5, 3.6, 1.4, door); cyl(.15, .15, .22, C.white, -.5, 3.92, 1.4, door); cyl(.34, .34, 1.8, C.yellow, -.5, 2.2, 2.4, door); cyl(.1, .27, .45, C.yellow, -.5, 3.3, 2.4, door); cyl(.4, .4, 1.4, C.green, -.5, 2, 3.6, door); for (let i = 0; i < 5; i++) ball(.36, C.cream, -.5, 4.85, 1.1 + i * .8, door, [1, 1.25, 1]); box(.7, 1.3, 1, .08, C.blue, -.5, 8.35, 1.7, door); cyl(.3, .3, 1.5, C.cream, -.5, 8.45, 3.4, door);
// ---- food
const milk = new THREE.Group(); milk.position.set(-2.8, SH[1], -1.3); F.add(milk); box(1.35, 2, 1.35, .05, C.white, 0, 1, 0, milk); box(1.37, .55, 1.37, .05, C.blue, 0, .8, 0, milk); { const s = new THREE.Shape(); s.moveTo(-.67, 0); s.lineTo(.67, 0); s.lineTo(0, .7); s.closePath(); add(new THREE.ExtrudeGeometry(s, { depth: 1.35, bevelEnabled: false }).translate(0, 0, -.67), C.white, 0, 2, 0, milk); box(.12, .3, 1.35, .03, C.blue, 0, 2.78, 0, milk); }
const wedge = (w, h, d, m) => { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(w, -d / 2); s.lineTo(w, d / 2); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelSize: .04, bevelThickness: .04, bevelSegments: 2 }).rotateX(-Math.PI / 2); };
const cheese = add(wedge(2.6, 1.2, 1.9), C.yellow, -3.6, SH[0], -1.1, F); for (const [x, y, z, r] of [[-2.2, .7, -.48, .2], [-1.5, .45, -.2, .15], [-1.7, 1, -.32, .12], [-2.8, .35, -.72, .13]]) ball(r, M('#d99a1c', .7), x, y, z, F);
const cake = new THREE.Group(); cake.position.set(-3.5, SH[2], -.9); F.add(cake); [[0, .5, C.pink], [.52, .16, C.white], [.7, .5, C.pink], [1.22, .22, C.white]].forEach(([y, h, m]) => add(wedge(2.4, h, 1.9), m, 0, y, 0, cake)); ball(.32, C.red, 1.9, 1.72, 0, cake, [1, 1.15, 1]); cyl(.2, .05, .1, C.green, 1.9, 2.08, 0, cake);
ball(.85, C.red, 1.3, SH[0] + .75, -1.5, F, [1, .88, 1]); cyl(.32, .06, .12, C.green, 1.3, SH[0] + 1.5, -1.5, F, 5); ball(.7, C.red, 2.75, SH[0] + .6, -1.65, F, [1, .88, 1]); cyl(.28, .06, .12, C.green, 2.75, SH[0] + 1.22, -1.65, F, 5);
// the yoghurt pool
const pool = [1.6, SH[0], .75]; { const g = new THREE.CylinderGeometry(1.3, 1.02, 1.05, 36, 1, true); add(g, M('#e9eef4', .5, { side: THREE.DoubleSide }), pool[0], pool[1] + .52, pool[2], F); add(new THREE.TorusGeometry(1.3, .07, 10, 44).rotateX(Math.PI / 2), C.white, pool[0], pool[1] + 1.05, pool[2], F); } cyl(1.22, 1.22, .06, C.pink, pool[0], pool[1] + .84, pool[2], F, 36); for (const [a, r] of [[.6, .8], [2.6, .7], [4.4, .9]]) ball(.12, C.red, pool[0] + Math.cos(a) * r, pool[1] + .9, pool[2] + Math.sin(a) * r, F);
// the DJ: butter dish, two slices of salami
const desk = new THREE.Group(); desk.position.set(-.35, SH[1], -1.35); F.add(desk); box(2.6, .18, 1.3, .06, C.white, 0, .1, 0, desk); box(2.2, .85, .95, .06, C.yellow, 0, .6, 0, desk); const deck = [-.6, .6].map((x) => { const g = new THREE.Group(); g.position.set(x, 1.07, 0); desk.add(g); cyl(.42, .42, .08, M('#b03a34', .6), 0, 0, 0, g); for (let i = 0; i < 7; i++) cyl(.05, .05, .09, C.cream, Math.cos(i * 2.4) * .26 * ((i % 3 + 1) / 3 + .1), .005, Math.sin(i * 2.4) * .26 * ((i % 3 + 1) / 3 + .1), g, 8); return g; });
// the disco ball, the bulb, the lever
const disco = new THREE.Group(); disco.position.set(.9, 6.25, .5); F.add(disco); cyl(.025, .025, .9, C.dark, 0, .5, 0, disco); const db = add(new THREE.IcosahedronGeometry(.42, 2), M('#dfe8ee', .15, { metalness: .9, flatShading: true }), 0, 0, 0, disco);
const bulbM = M('#fff4cf', .4, { emissive: '#ffe9a0', emissiveIntensity: 0 }); cyl(.3, .3, .2, C.chrome, -.4, 10.42, -.2, F); ball(.42, bulbM, -.4, 10.08, -.2, F); const bulb = new THREE.PointLight('#fff0c8', 0, 26, 1.1); bulb.position.set(-.3, 9.4, .6); F.add(bulb);
const lever = new THREE.Group(); lever.position.set(2.5, SH[2], -.6); F.add(lever); box(.8, .5, .8, .08, C.dark, 0, .25, 0, lever); const arm = new THREE.Group(); arm.position.y = .45; lever.add(arm); cyl(.06, .06, 1.15, C.chrome, 0, .57, 0, arm); ball(.17, C.red, 0, 1.2, 0, arm);
const alM = M('#ff3b2a', .4, { emissive: '#ff2a18', emissiveIntensity: 0 }); cyl(.26, .3, .16, C.dark, 3.2, 7, -.9, F); ball(.24, alM, 3.2, 6.85, -.9, F); const alarm = new THREE.PointLight('#ff3a20', 0, 12, 1.3); alarm.position.set(2.9, 6.2, .4); F.add(alarm);
// a deck chair for the man at the lever
{ const g = new THREE.Group(); g.position.set(1.05, SH[2], .55); F.add(g); box(1.05, .07, .7, .03, C.red, 0, .48, 0, g); const b = box(.9, .07, .7, .03, C.white, -.72, .84, 0, g); b.rotation.z = -.95; for (const x of [-.45, .45]) for (const z of [-.32, .32]) cyl(.035, .035, .5, C.wood, x, .25, z, g, 8); }
// party lamps
const spots = ['#ff3d8b', '#38d6ff', '#ffd23a'].map((c) => { const p = new THREE.PointLight(c, 0, 11, 1.2); F.add(p); return p; });
// ---- the crew
const mats = { skinTones: ['#f0c39c', '#c98d62', '#8a5638', '#e2a980'].map((c) => M(c, .75)), hair: ['#2a1d17', '#7a3f1c', '#d9a441', '#3a3a40'].map((c) => M(c, .85)), suits: { navy: M('#26355f'), coral: M('#e8604c') }, eye: M('#16130f', .3), mouth: M('#a8433c', .6), goggle: C.dark, goggleStrap: C.dark };
const crew = [['#e8604c', '#26355f', 0], ['#3f9f9a', '#6b3a1f', 1], ['#f3bf2e', '#26355f', 2], ['#8c5fc0', '#3a3a40', 3], ['#f08aa0', '#2b5a3a', 1], ['#ffffff', '#26355f', 0], ['#4f9a45', '#6b3a1f', 2], ['#3f73c4', '#3a3a40', 3]].map(([s, l, k], i) => {
  const suit = M(s, .8), p = buildPerson(mats, { skin: mats.skinTones[k], hair: mats.hair[(i + k) % 4], suit, suitSleeve: true, suitStyle: 'onepiece', shoe: C.dark, hat: i == 5 ? null : [0, 3, 6].includes(i) ? C.cream : null, hairStyle: ['short', 'long', 'bun', 'short', 'long', 'short', 'buzz', 'short'][i], sunglasses: i == 5 || i == 0 });
  const pants = M(l, .85); for (const q of ['hipL', 'hipR']) p.joints[q].traverse((o) => { if (o.isMesh && o.material === mats.skinTones[k]) o.material = pants; }); for (const q of ['shoulderL', 'shoulderR']) p.joints[q].children.forEach((o) => { if (o.isMesh) o.material = suit; }); if (i == 6) { ['hipL', 'hipR'].forEach((q) => p.joints[q].traverse((o) => { if (o.isMesh) o.material = mats.skinTones[k]; })); }
  p.group.scale.setScalar(1.06); F.add(p.group); return p; });
const mix = (a, b, k) => Object.fromEntries(Object.keys(a).map((q) => [q, a[q].map((v, i) => lerp(v, (b[q] ?? a[q])[i], k))]));
const dance = (t, i) => { const w = t * Math.PI * 4 + i * 1.7, s = Math.sin(w), c = Math.cos(w), u = i % 3; return { ...STAND, torso: [.05, .25 * s, .10 * s], head: [.12 * c, .2 * s, 0], shoulderL: u == 0 ? [-2.5 + .35 * s, 0, -.35] : u == 1 ? [-.9 - .7 * s, 0, -.3] : [-2.7, 0, -.35 - .3 * s], shoulderR: u == 0 ? [-2.5 - .35 * s, 0, .35] : u == 1 ? [-.9 + .7 * s, 0, .3] : [-.3, 0, .9], elbowL: [-.6 + .3 * c, 0, 0], elbowR: [-.7 - .3 * c, 0, 0], hipL: [-.25 * Math.max(0, s), 0, .1], hipR: [-.25 * Math.max(0, -s), 0, -.1], kneeL: [.15 + .55 * Math.max(0, s), 0, 0], kneeR: [.15 + .55 * Math.max(0, -s), 0, 0], pelvis: [0, .15 * c, 0] }; };
const run = (t, i) => { const s = Math.sin(t * 24 + i); return { ...STAND, torso: [.3, 0, 0], shoulderL: [1.1 * s, 0, -.15], shoulderR: [-1.1 * s, 0, .15], elbowL: [-1.4, 0, 0], elbowR: [-1.4, 0, 0], hipL: [-.95 * s, 0, 0], hipR: [.95 * s, 0, 0], kneeL: [.35 + .8 * Math.max(0, s), 0, 0], kneeR: [.35 + .8 * Math.max(0, -s), 0, 0] }; };
const STATUE = { ...STAND, shoulderR: [-2.95, 0, .12], elbowR: [-.1, 0, 0], shoulderL: [-.35, 0, -.75], elbowL: [-1.5, 0, 0], hipL: [-.5, 0, 0], kneeL: [1.0, 0, 0], head: [-.25, 0, 0] };
// actor: place in the party, hiding place, both on its own shelf; `gone` = hidden behind food
const A = [{ p: [-1.5, SH[1], .9], h: [-2.8, SH[1], -2.05] }, { p: [.2, SH[1], 1.15], h: [-.9, SH[1], -2.15] }, { p: [1.75, SH[1], .75], h: [1.75, SH[1], .75], statue: 1 }, { p: [2.95, SH[1], -.55], h: [.4, SH[1], -2.2] }, { p: [-.4, SH[1], -2.05], h: [-.4, SH[1], -2.05], dj: 1 }, { chair: [1.0, SH[2], .55], lev: [2.0, SH[2], -.05] }, { swim: 1 }, { p: [-1.1, SH[0], 1.0], h: [-2.4, SH[0], -2.0] }];
const olive = new THREE.Group(); F.add(olive); ball(.42, C.green, 0, 0, 0, olive, [1.2, 1, 1]); ball(.14, C.red, .46, 0, 0, olive);
const T0 = 4.1, T1 = 5.25, T2 = 8.3, T3 = 9.3;      // alarm, door opens, door closes, all clear
const D = { closed: 'Fridge,\nclosed.', open: 'Fridge,\nopen.' };
const cam = new THREE.PerspectiveCamera(20.5, 16 / 9, 1, 200);
window.frameAt = (f) => {
  const t = f / 30, op = smooth((t - T1) / .6) * (1 - smooth((t - T2) / .7)), on = t > T1 && t < T2 + .55 ? 1 : 0, party = t < T0 ? 1 : t < T3 + .3 ? 0 : 1, al = t > T0 && t < T1 ? (Math.floor(t * 7) % 2 ? 1 : .15) : 0;
  door.rotation.y = 1.62 * op; bulb.intensity = on * 30; bulbM.emissiveIntensity = on * 2.6; alarm.intensity = al * 16; alM.emissiveIntensity = al * 3;
  L.sun.intensity = lerp(.85, 2.6, on); L.hemi.intensity = lerp(.16, .3, on); L.fill.intensity = lerp(.2, .5, on); scene.environmentIntensity = lerp(.05, .2, on);
  spots.forEach((p, i) => { const a = t * 2.1 + i * 2.09; p.intensity = party * (8.5 + 4.5 * Math.sin(t * 12.566 + i * 2)); p.position.set(.6 + Math.cos(a) * 2.6, 5.9, .5 + Math.sin(a) * 1.4); }); db.rotation.y = t * 1.6; deck.forEach((d, i) => (d.rotation.y = (party ? t * 4 : 0) * (i ? 1 : -1)));
  arm.rotation.z = lerp(.75, -.75, smooth((t - T1 + .12) / .16) * (1 - smooth((t - T2 - .5) / .16)));
  crew.forEach((p, i) => { const a = A[i], g = p.group; g.visible = true;
    if (a.chair) { const up = smooth((t - T0) / .5) * (1 - smooth((t - T3 - .1) / .8)); g.position.set(lerp(a.chair[0], a.lev[0], up), a.chair[1] + lerp(-.33, 0, up), lerp(a.chair[2], a.lev[2], up)); g.rotation.y = lerp(Math.PI / 2, 2.2, up); const pull = smooth((t - T1 + .12) / .16) * (1 - smooth((t - T2 - .5) / .16)); setPose(p, mix({ ...SEATED, torso: [-.55, 0, 0], shoulderL: [-2.7, 0, -.5], shoulderR: [-2.7, 0, .5], elbowL: [-1.9, 0, 0], elbowR: [-1.9, 0, 0], kneeL: [.3, 0, 0], pelvis: [0, 0, 0] }, { ...STAND, torso: [.18 + .1 * pull, 0, 0], shoulderL: [-1.25, 0, .25 - .5 * pull], shoulderR: [-1.25, 0, .25 - .5 * pull], elbowL: [-.35, 0, 0], elbowR: [-.35, 0, 0], pelvis: [0, 0, 0] }, up)); return; }
    if (a.swim) { const dn = smooth((t - T0 - .2) / .6) * (1 - smooth((t - T3) / .6)), q = t * .5; g.position.set(pool[0] + Math.cos(q) * .25, pool[1] + lerp(.78, .0, dn), pool[2] + Math.sin(q) * .2); g.rotation.set(0, q * .6, 0); g.rotation.x = lerp(-1.25, -1.25, dn); g.position.y -= .02 * Math.sin(t * 5); g.visible = dn < .55; setPose(p, { ...STAND, shoulderL: [-2.6 + .4 * Math.sin(t * 6), 0, -.6], shoulderR: [-2.6 - .4 * Math.sin(t * 6), 0, .6], hipL: [-.2 + .25 * Math.sin(t * 9), 0, .15], hipR: [-.2 - .25 * Math.sin(t * 9), 0, -.15], head: [-.35, 0, 0] }); return; }
    const d = i * .05, hide = smooth((t - T0 - .12 - d) / .75) * (1 - smooth((t - T3 - .15 - d * 2) / .8)), mv = hide > .01 && hide < .99, back = t > T2;
    if (a.dj) { g.position.set(a.p[0], a.p[1] - 0, a.p[2]); g.rotation.y = 0; const s = Math.sin(t * 12.566); setPose(p, { ...STAND, torso: [.18 + .9 * hide, 0, 0], head: [.15 + .12 * s * (1 - hide), 0, 0], shoulderL: [-1.15, 0, -.25 + .1 * s], shoulderR: [-1.15, 0, .25 + .1 * s], elbowL: [-.35, 0, 0], elbowR: [-.35, 0, 0], hipL: [-1.7 * hide, 0, 0], hipR: [-1.7 * hide, 0, 0], kneeL: [.05 + 2.1 * hide, 0, 0], kneeR: [.05 + 2.1 * hide, 0, 0], pelvis: [0, 0, 0] }); g.position.y -= .62 * hide; return; }
    const x = lerp(a.p[0], a.h[0], hide), z = lerp(a.p[2], a.h[2], hide); g.position.set(x, a.p[1], z);
    if (a.statue) { g.rotation.y = lerp(.5 + .3 * Math.sin(t * 2), .75, hide); setPose(p, mix({ ...dance(t, i) }, { ...STATUE, pelvis: [0, 0, 0] }, smooth(hide * 1.6))); return; }
    const yaw = Math.atan2(a.h[0] - a.p[0], a.h[2] - a.p[2]) + (back ? Math.PI : 0); g.rotation.y = mv ? yaw : hide > .5 ? .6 : .6 + .5 * Math.sin(t * 1.7 + i); const crouch = hide >= .99;
    setPose(p, mv ? run(t, i) : crouch ? { ...STAND, torso: [.9, 0, 0], hipL: [-1.8, 0, 0], hipR: [-1.8, 0, 0], kneeL: [2.2, 0, 0], kneeR: [2.2, 0, 0], shoulderL: [-1, 0, 0], shoulderR: [-1, 0, 0] } : dance(t, i)); if (crouch) g.position.y -= .66; else if (!mv) g.position.y += .1 * Math.abs(Math.sin(t * 6.283 + i)); });
  { const p = crew[2], v = new THREE.Vector3(); F.updateMatrixWorld(true); p.joints.wristR.getWorldPosition(v); const k = smooth((t - T0 - .3) / .4) * (1 - smooth((t - T3 - .2) / .5)); olive.position.set(lerp(3.2, v.x, k), lerp(SH[1] + .42, v.y + .5, k), lerp(1.35, v.z, k)); }
  const az = THREE.MathUtils.degToRad(57.5 + 8.5 * Math.cos(t / 12.2 * Math.PI * 2 - .15) + 1.5 * Math.sin(t / 12.2 * Math.PI * 4)), el = THREE.MathUtils.degToRad(17), d = 41, tg = new THREE.Vector3(); tg.set(.6, 4.75, 1.3);
  cam.position.set(tg.x + Math.cos(el) * Math.cos(az) * d, tg.y + Math.sin(el) * d, tg.z + Math.cos(el) * Math.sin(az) * d); cam.lookAt(tg); cam.updateMatrixWorld();
  document.getElementById('t').textContent = t > T1 + .15 && t < T2 + .45 ? D.open : D.closed;
  post.render(scene, cam);
};
await document.fonts.load('600 40px P'); frameAt(0); window.ready = 1;
