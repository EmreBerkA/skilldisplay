// @ts-nocheck: checked in its own project, see README
// The driver. One value, `lamp`, is where the light stands along the rank (0 left .. 5 right).
// Scroll carries it, the pointer leans on it, and an idle drift keeps it moving when nobody does.
import { gsap } from 'gsap';
import { Texture, Vec2, Vec3, type OGLRenderingContext } from 'ogl';
import sets from '../data/lights.json';
import { onPage, prefersReducedMotion, isTouch } from '../engine';

type SetName = keyof typeof sets;
type U = Record<string, { value: any }>;
const live = new Map<SetName, U>();
const cache = new Map<string, Texture>();
export const state = { forest: 0, mouth: 0, bench: 0, open: 0 };
const idle = { t: 0, x: 0, y: 0 };
const aim = { x: 0, y: 0 };

export function relightUniforms(gl: OGLRenderingContext, name: string, ready: () => void): U {
  const set = sets[name as SetName] as any;
  const small = innerWidth * Math.min(devicePixelRatio, 2) < 1000 ? '-s' : '';
  let left = 4;
  const tex = (k: string) => {
    const src = `/light/${name}-${k}${small}.avif`;
    const hit = cache.get(src);
    if (hit) { if (!--left) ready(); return hit; }
    const t = new Texture(gl, { image: new Uint8Array([0, 0, 0, 255]) as any, width: 1, height: 1, generateMipmaps: false, minFilter: gl.LINEAR });
    cache.set(src, t);
    const im = new Image();
    im.src = src;
    // decode and upload ahead of time, so a picture never arrives as a black frame
    im.decode().then(() => { t.image = im; t.update(); if (!--left) ready(); }).catch(() => {});
    return t;
  };
  const u: U = {
    tA: { value: tex('a') }, tB: { value: tex('b') }, tC: { value: tex('c') }, tT: { value: tex('t') },
    uImage: { value: new Vec2(set.w, set.h) }, uFocus: { value: new Vec2(0.5, 0.5) }, uShift: { value: new Vec2() },
    uSA: { value: new Vec3(set.l0, set.l1, set.l2) }, uSB: { value: new Vec3(set.l3, set.l4, set.l5) }, uSC: { value: new Vec3(set.env, set.low, 1) },
    uWA: { value: new Vec3() }, uWB: { value: new Vec3() }, uKey: { value: new Vec3(1, 0.96, 0.9) },
    uCool: { value: new Vec3(0.72, 0.9, 1) }, uWarm: { value: new Vec3(1, 0.78, 0.5) }, uHaze: { value: new Vec3() },
    uFoot: { value: name === 'forest' ? 1 : 0 }, uEnv: { value: 0.3 }, uLow: { value: 0 }, uView: { value: innerHeight },
    uVoice: { value: Array.from({ length: 6 }, () => [0, 0.001, 0, 0]) },
  };
  live.set(name as SetName, u);
  apply();
  return u;
}

const weight = (i: number, at: number, w: number) => Math.exp(-(((i - at) / w) ** 2));
function lamps(u: U, at: number, width: number, power: number) {
  const w = [0, 1, 2, 3, 4, 5].map((i) => weight(i, at, width) * power);
  u.uWA.value.set(w[0], w[1], w[2]); u.uWB.value.set(w[3], w[4], w[5]);
}

export function apply() {
  const drift = Math.sin(idle.t * 0.35) * 0.22 + idle.x * 1.1;
  const f = live.get('forest');
  if (f) {
    const p = state.forest, o = state.open;
    lamps(f, 4.6 - 3.9 * p + drift - (1 - o) * 2.2, 0.62, (0.52 - 0.14 * p) * (0.15 + 0.85 * o));
    f.uEnv.value = 0.10 + 0.42 * o + 0.12 * p;
    f.uLow.value = 0.1 + 0.62 * gsap.utils.clamp(0, 1, (p - 0.55) / 0.45);
    f.uShift.value.set(idle.x * 0.012, idle.y * 0.004);
    f.uFocus.value.set(innerWidth < 768 ? 0.04 + 0.72 * p : 0.5, 0.5);
    f.uHaze.value.set(0.075 * o * (1 - 0.6 * p), f.__h ?? 3.4, 0);
    f.uView.value = innerHeight;
  }
  const m = live.get('mouth');
  if (m) {
    const p = state.mouth;
    lamps(m, 0.4 + 4.4 * p + drift, 0.7, 0.36);
    m.uEnv.value = 0.42;
    m.uShift.value.set(idle.x * 0.014 + (p - 0.5) * 0.03, idle.y * 0.01);
    m.uFocus.value.set(innerWidth < 768 ? 0.42 : 0.5, 0.45);
  }
  const b = live.get('bench');
  if (b) {
    lamps(b, 0.7 + 2.2 * state.bench + drift, 0.9, 0.40);
    b.uEnv.value = 0.5; b.uLow.value = 0.2;
    b.uKey.value.set(1, 0.95, 0.88);
    b.uFocus.value.set(0, 0.5);
    voices.forEach((v, i) => { b.uVoice.value[i] = [v.x, v.w, v.a * 0.75, v.a * 0.022]; });
  }
}

// ---------- the playable rank ----------
const voices = Array.from({ length: 6 }, () => ({ x: 0, w: 0.001, a: 0 }));
let next = 0;
export const KEYS = sets.keys as number[][];           // [centre, half width, length] in picture widths
let audio: AudioContext | null = null;
export const setSound = (on: boolean) => { audio = on ? new AudioContext() : (audio?.close(), null); };
export const hertz = (k: number) => 261.63 * 2 ** (k / 12);
export function speak(k: number) {
  const key = KEYS[k]; if (!key) return;
  const v = voices[next++ % voices.length];
  v.x = key[0]; v.w = key[1];
  gsap.fromTo(v, { a: Math.max(0.2, v.a) }, { a: 1, duration: 0.12, ease: 'power2.out', overwrite: true, onComplete: () => { gsap.to(v, { a: 0, duration: 0.9, ease: 'power2.out' }); } });
  if (!audio) return;
  const t = audio.currentTime, out = audio.createGain();
  out.gain.setValueAtTime(0, t); out.gain.linearRampToValueAtTime(0.09, t + 0.05); out.gain.setTargetAtTime(0, t + 0.45, 0.12); out.connect(audio.destination);
  [1, 0.42, 0.24, 0.1, 0.06].forEach((g, n) => {      // a principal: strong fundamental, falling harmonics
    const o = audio!.createOscillator(), a = audio!.createGain(); o.frequency.value = hertz(k) * (n + 1); a.gain.value = g; o.connect(a).connect(out); o.start(t); o.stop(t + 1.2);
  });
}

export function startWind() {
  if (prefersReducedMotion()) return;
  if (!isTouch()) addEventListener('pointermove', (e) => { aim.x = e.clientX / innerWidth - 0.5; aim.y = e.clientY / innerHeight - 0.5; }, { passive: true });
  gsap.ticker.add((t) => {
    const k = 1 - Math.pow(0.95, gsap.ticker.deltaRatio());
    idle.t = t; idle.x += (aim.x - idle.x) * k; idle.y += (aim.y - idle.y) * k;
    apply();
  });
  onPage(() => () => { live.clear(); });
}
