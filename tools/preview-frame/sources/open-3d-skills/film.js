// The duck's product reel, cut on the skill's reel kit (reel.js): coral box, mono studio with paint swaps, wireframe, back to solid.
import * as THREE from 'three';
import { ramp, CameraTrack, studioEnv, Mirror, studioTiles, gridLines, lightBox, solidsOf, wireframe, pointCloud, finishSweep, materialize, slabStack, drawingTexture, drawSection, reelComposer } from './reel.js';
import { buildDuck } from './duck.js';
const W = 1920, H = 1080, $ = (i) => document.getElementById(i);
await document.fonts.load('640 40px A');
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true }); renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.localClippingEnabled = true; $('s').prepend(renderer.domElement);
const scene = new THREE.Scene(); scene.background = new THREE.Color(0); const camera = new THREE.PerspectiveCamera(30, W / H, .01, 40);
const { duck, paint } = buildDuck(); scene.add(duck); const solids = solidsOf(duck);
const ENV = { coral: studioEnv(renderer, 'coral'), mono: studioEnv(renderer, 'mono') };
const key = new THREE.DirectionalLight(0xffffff, 2); key.position.set(.5, 1.7, .7); key.target.position.set(0, .1, 0); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -.6, right: .6, top: .6, bottom: -.6, near: .2, far: 4 }); key.shadow.bias = -.0003; key.shadow.normalBias = .004; scene.add(key, key.target);
const catcher = new THREE.Mesh(new THREE.PlaneGeometry(3, 3).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ opacity: .5, depthWrite: false })); catcher.position.y = .001; catcher.receiveShadow = true; scene.add(catcher);
const mirror = new Mirror(renderer);
const box = lightBox({ x0: -.62, x1: .8, z0: -.42, z1: .62, h: .62, cards: [{ wall: 'back', at: [.2, .5], size: [.16, .1] }, { wall: 'back', at: [.83, .33], size: [.13, .13] }, { wall: 'side', at: [.45, .5], size: [.15, .1] }] });
const cFloor = new THREE.Mesh(box.floorShape, mirror.material({ colorA: [.78, .13, .15], colorB: [.42, .04, .06], pool: [.05, 1.05, 0], reflect: .34 })); box.group.add(cFloor); scene.add(box.group);
const studio = new THREE.Group(); scene.add(studio);
const tFloor = new THREE.Mesh(new THREE.PlaneGeometry(12, 12).rotateX(-Math.PI / 2), mirror.material({ mode: 'texture', map: studioTiles({ text: [] }), tile: 1.2, colorA: [.55, .55, .57], pool: [.08, .9, .05], reflect: .4, blur: 1.6, fade: 3.5 }));
const grid = gridLines({ step: .4, reach: 3, posts: [[-.6, -.4], [.6, -.4], [-.6, .6], [1, -.8]], top: 1.05 }); studio.add(tFloor, grid); mirror.hide(cFloor, tFloor, grid, catcher);
const wf = wireframe(solids, { from: [0, 1, 0], axis: [1, 0, 0], dense: /tyre|body|head|beak/ }), pc = pointCloud(solids, { count: 32000, size: .5, spread: .9 }), broken = new THREE.Group(); broken.add(wf.group, pc.points); scene.add(broken); mirror.hide(broken);
const mat = materialize(solids, { axis: [1, 0, 0] });
const FIN = [['Pond yellow', '#ffc20e', .05, .3], ['Night bath', '#0c0d10', .2, .3], ['Ladybird', '#b50f16', .15, .28], ['Bubble', '#e9e7e1', .05, .3], ['Spoon', '#c9ccd0', 1, .16], ['Pond yellow', '#ffc20e', .05, .3]].map(([n, color, metalness, roughness]) => ({ n, color, metalness, roughness }));
const fin = finishSweep(paint, { axis: [1, 0, 0], width: .006 }), SW = [4.1, 4.62, 5.14, 5.66, 6.18];
const F = (g, s, w = 600) => (g.font = `${w} ${s}px A`);
const tex = [drawingTexture((g) => { F(g, 58, 700); g.fillText('Duck', 44, 96); [['Power', '1 duckpower'], ['Fuel', 'You'], ['Seats', '0'], ['Top speed', 'Downhill']].forEach(([k, v], i) => { F(g, 34, 400); g.fillStyle = 'rgba(255,255,255,.6)'; g.fillText(k, 44, 200 + i * 128); F(g, 58, 600); g.fillStyle = '#fff'; g.fillText(v, 44, 260 + i * 128); }); })];
const slabs = slabStack(tex, { size: [.36, .48], base: [.36, .26, -.36], ry: -.42, step: [.3, 0, -.16], slide: [.77, 0, -.64], distance: 1.1 }); scene.add(slabs.group); mirror.hide(slabs.group);
const post = reelComposer(renderer, scene, camera, W, H), T = 12.2;
const T0 = [.06, .215, 0], A0 = { az: 34, el: 2, d: 1.42, target: T0, fov: 30 };
const track = new CameraTrack([{ t: 0, ...A0, ease: 'lin' }, { t: 1.7, az: 50, el: 3.5, d: 1.32, target: T0, fov: 30, ease: 'in3' }, { t: 2.5, az: 22, el: 6, d: .5, target: [.17, .33, 0], fov: 30, ease: 'cut' },
  { t: 2.5, az: 88, el: 1.5, d: .8, target: [0, .14, 0], fov: 33, ease: 'out3' }, { t: 3.7, az: 47, el: 20, d: 1.55, target: [.0, .165, 0], fov: 30, ease: 'lin' }, { t: 6.9, az: 58, el: 17, d: 1.42, target: [.0, .165, 0], fov: 30, ease: 'cut' },
  { t: 6.9, az: 74, el: 4, d: .62, target: [-.02, .2, 0], fov: 38, ease: 'lin' }, { t: 8.7, az: 88, el: 6, d: .52, target: [-.03, .17, 0], fov: 38, ease: 'io3' }, { t: 9.6, az: 40, el: 3, d: 1.3, target: T0, fov: 31, ease: 'out2' }, { t: 10.4, ...A0, ease: 'lin' }, { t: T, az: 38, el: 2.4, d: 1.4, target: T0, fov: 30, ease: 'cut' }]);
function look(n) { const solid = n !== 'wire'; solids.forEach((m) => (m.visible = solid)); catcher.visible = solid; box.group.visible = n === 'coral'; studio.visible = n === 'mono'; broken.visible = n === 'wire'; slabs.group.visible = false;
  scene.environment = n === 'coral' ? ENV.coral : ENV.mono; scene.environmentIntensity = n === 'coral' ? 1.05 : 1; key.intensity = n === 'coral' ? 1.9 : 2; catcher.material.opacity = n === 'coral' ? .42 : .6;
  if (n === 'coral') { post.set({ uSat: 1, uCon: 1.04, uVig: .25, uGrain: .012 }); Object.assign(post.bloom, { strength: .16, threshold: .95, radius: .55 }); }
  if (n === 'mono') { post.set({ uSat: 0, uCon: 1.1, uVig: .42, uGrain: .012 }); Object.assign(post.bloom, { strength: .2, threshold: .9, radius: .55 }); }
  if (n === 'wire') { post.set({ uSat: 0, uCon: 1, uVig: .2, uGrain: .012 }); Object.assign(post.bloom, { strength: .3, threshold: 0, radius: .4 }); } }
const show = (id, t, a, b) => { const k = ramp(t, a, a + .22, 'out3') * (1 - ramp(t, b - .12, b)); $(id).style.opacity = k; $(id).style.transform = `translateY(${(1 - ramp(t, a, a + .3, 'out3')) * 22}px)`; };
function render(t) {
  fin.set(FIN[0]); mat.set(null); wf.clip(null); wf.reveal(1.2); wf.opacity(.82); pc.clip(null); pc.reveal(1.2); pc.dissolve(0); pc.opacity(.3); wf.occluder.visible = false; pc.points.visible = true; box.build(1); box.bright(1);
  cFloor.material.uniforms.uGain.value = 1; tFloor.material.uniforms.uGain.value = 1; tFloor.material.uniforms.uPool.value.y = .9; slabs.place([0]); track.apply(camera, t);
  duck.userData.turn(Math.PI * 2 * (t < 6.9 ? ramp(t, 2.6, 3.9, 'io2') : ramp(t, 10.35, 11.3, 'io2'))); duck.userData.roll(1.75 * Math.pow(ramp(t, 11.35, 11.95), 2.4)); duck.updateMatrixWorld(true); let nm = '';
  if (t < 2.5) look('coral');
  else if (t < 6.9) { look('mono'); const u = tFloor.material.uniforms, hi = 1 - ramp(t, 2.5, 3.2, 'out2'), fl = ramp(t, 6.6, 6.9, 'in2'); u.uGain.value = 1 + 1.1 * hi + .9 * fl; u.uPool.value.y = .9 + 1.4 * hi + fl; post.set({ uSat: ramp(t, 3.9, 4.15) });
    let j = -1; SW.forEach((s, i) => { if (t >= s) j = i; }); if (j >= 0) { fin.sweep(FIN[j], FIN[j + 1], (t - SW[j]) / .16, [.3, -.28]); nm = FIN[j + 1].n; }
    slabs.group.visible = t > 3.7; slabs.place([0].map((k) => Math.max(1 - ramp(t, 3.8 + k * .07, 4.25 + k * .07, 'out3'), ramp(t, 6.55 + k * .04, 6.85 + k * .04, 'in3')))); }
  else if (t < 9.6) { look('wire'); const r = ramp(t, 6.9, 7.6, 'out2') * 1.15; wf.reveal(r); pc.reveal(r); const d = ramp(t, 8.35, 8.8, 'io3') * (1 - ramp(t, 8.95, 9.4, 'io3')); pc.dissolve(d); pc.opacity(.2 + .28 * d); wf.opacity(.42 - .34 * d); }
  else { look('coral'); if (t < 10) { broken.visible = true; pc.points.visible = false; wf.occluder.visible = true; const s = .32 - .62 * ramp(t, 9.6, 9.85, 'out2'); mat.set(s); wf.clip(s); if (t > 9.86) { broken.visible = false; mat.set(null); } } box.build(ramp(t, 9.6, 9.95)); box.bright(.3 + .7 * ramp(t, 9.68, 10.1, 'out2')); cFloor.material.uniforms.uGain.value = .35 + .65 * ramp(t, 9.64, 10.05, 'out2'); }
  show('a', t, .25, 2.35); show('a2', t, .55, 2.35); show('b', t, 3.1, 6.75); show('c', t, 7.2, 9.5); show('d', t, 10.1, 13); $('n').textContent = nm; $('n').style.opacity = nm && t < 6.75 ? 1 : 0;
  post.set({ uSeed: (t * 60) % 97 }); mirror.render(scene, camera); post.render();
}
window.frameAt = (f) => render(f / 30); frameAt(0); window.ready = 1;
