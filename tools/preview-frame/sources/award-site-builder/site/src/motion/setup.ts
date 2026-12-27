// @ts-nocheck: checked in its own project, see README
// One driver: the scroll position decides how far the shoe is open, where it is, and what the word behind it says.
import { gsap } from 'gsap';
import { onPage, isMobile, prefersReducedMotion } from '../engine';
import { setTransition } from '../engine/transition';
import { looks } from '../shoe/looks';
import type { Pose, Shoe } from '../shoe/scene';
import { drop } from '../data/site';

const INK: Record<string, [string, string, string]> = { ember: ['#fff4ec', '#ffd9c4', '#4a0a02'], moss: ['#f1f9e9', '#bfe0a8', '#04180d'], chalk: ['#2a241b', '#f7f1e4', '#2a241b'] };
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const T2 = Math.PI * 2, params = new URLSearchParams(location.search);
type K = Pose & { t: number };
const P = (t: number, open: number, yaw: number, pitch: number, roll: number, x: number, y: number, scale: number): K => ({ t, open, yaw, pitch, roll, x, y, scale });
// t is measured in sections: 0..1 the first one, 1..2 on the way to the colours, 2..3 there, 3..4 the drop
const WIDE = [P(0, 0, -0.5, 0.2, 0.1, 1.8, -3.9, 1.4), P(0.08, 0, -0.5, 0.2, 0.1, 1.8, -3.9, 1.4), P(0.42, 1, -0.5, 0.5, 0, -3.5, -1, 0.94), P(0.58, 1, -0.36, 0.44, 0.02, -3.5, -1, 0.95), P(0.8, 0, T2 * 0.62, -0.55, 0.32, 0, 0.4, 1.5), P(0.94, 0, T2 - 0.42, 0.14, 0.1, 2.4, -3.9, 1.4), P(1.1, 0, T2 - 0.42, 0.14, 0.1, 2.4, -3.9, 1.4), P(2, 0, T2 - 0.72, 0.4, 0.13, 6, -1.6, 1.3), P(3, 0, T2 - 0.72, 0.4, 0.13, 6, -1.6, 1.3), P(4, 0, T2 - 1.02, 0.5, 0.3, 17.5, 0.4, 1.5), P(5, 0, T2 - 1.02, 0.5, 0.3, 17.5, 0.4, 1.5)];
const TALL = [P(0, 0, -0.62, 0.3, 0.16, 0.2, 1.5, 0.92), P(0.08, 0, -0.62, 0.3, 0.16, 0.2, 1.5, 0.92), P(0.42, 1, -0.72, 0.5, 0, -3.2, 0, 0.66), P(0.58, 1, -0.6, 0.46, 0, -3.2, 0, 0.66), P(0.8, 0, T2 * 0.62, -0.55, 0.32, 0, 4, 0.85), P(0.94, 0, T2 - 0.5, 0.2, 0.14, 0, 1.5, 0.92), P(1.1, 0, T2 - 0.5, 0.2, 0.14, 0, 1.5, 0.92), P(2, 0, T2 - 0.8, 0.42, 0.18, 0, 2, 0.95), P(3, 0, T2 - 0.8, 0.42, 0.18, 0, 2, 0.95), P(4, 0, T2 - 1.02, 0.5, 0.3, 5.5, 5.5, 0.78), P(5, 0, T2 - 1.02, 0.5, 0.3, 5.5, 5.5, 0.78)];
function pose(t: number, ks: K[]): Pose {
  let i = 0; while (i < ks.length - 2 && t >= ks[i + 1].t) i++;
  const a = ks[i], b = ks[i + 1], k = ss(a.t, b.t, t), o = {} as any; for (const n of ['open', 'yaw', 'pitch', 'roll', 'x', 'y', 'scale'] as const) o[n] = a[n] + (b[n] - a[n]) * k; return o;
}

let shoe: Shoe | null = null, scene = '', look = 'ember', prev = 'ember', word = '', part = 'lace', seen = false;
const live = { mix: 1, spin: 0, px: 0, py: 0, intro: 0, word: 1, solo: 0 };
const st = () => document.getElementById('stage')!;
const setWord = (w: string) => { if (w === word) return; word = w; const e = st().querySelector<HTMLElement>('.word')!; e.dataset.w = w; e.querySelectorAll('b').forEach((b) => (b.textContent = w)); };
/** k 0: the five bands of the word are in place. 1: they have been pulled out, left and right in turn. */
const bands = (k: number) => st().querySelectorAll<HTMLElement>('.word__s').forEach((e, i) => { const q = ss(0, 1, k * 1.5 - (4 - i) * 0.125); e.style.transform = `translateX(${(i % 2 ? 1 : -1) * q * 112}vw)`; });

let painted = -1, sections: { a: number; b: number }[] = [];
const measure = () => { sections = ['top', 'colours', 'drop'].map((id) => { const e = document.getElementById(id); return e ? { a: e.offsetTop, b: e.offsetTop + e.offsetHeight } : { a: 0, b: 0 }; }); };
function clock() {
  const y = scrollY, h = innerHeight, [u, c, d] = sections;
  const uEnd = u.b - h; if (y < uEnd) return y / uEnd;
  if (y < c.a) return 1 + (y - uEnd) / (c.a - uEnd);
  const cEnd = c.b - h; if (y < cEnd) return 2 + (y - c.a) / (cEnd - c.a);
  return 3 + clamp((y - cEnd) / (d.a - cEnd));
}
function paint(k: number) {
  const a = INK[prev], b = INK[look], m = (i: number) => gsap.utils.interpolate(a[i], b[i], k), h = document.documentElement.style;
  h.setProperty('--ground', gsap.utils.interpolate(looks[prev].ground, looks[look].ground, k)); ['--ink', '--word', '--deep'].forEach((n, i) => h.setProperty(n, m(i)));
}
let lab = 0, held = 0, fresh = true, tier = 0, slow = 0, count = 0;
const dprs = () => { const s = isMobile() ? 1.5 : 1.75; return Math.min(devicePixelRatio, s) * [1, 0.8, 0.6, 0.5][tier]; };
function tick(time: number, dt: number) {
  if (!scene) return;
  const ks = isMobile() ? TALL : WIDE; let p: Pose, wk = 0;
  if (scene === 'home') {
    const t = clock(); p = pose(t, ks);
    // the word: UNDO, pulled out while the shoe is open, back in as REDO, then the colour
    if (t < 0.5) { setWord('UNDO'); wk = ss(0.1, 0.36, t); } else if (t < 1.38) { setWord('REDO'); wk = 1 - ss(0.76, 0.92, t) + ss(1.05, 1.3, t); } else { setWord(live.mix < 0.5 ? prev.toUpperCase() : look.toUpperCase()); wk = 1 - ss(1.42, 1.8, t) + ss(3.02, 3.5, t); }
    if (t > 1.4) wk = Math.max(wk, 1 - Math.abs(live.mix * 2 - 1)); else if (t < 0.5) wk = Math.max(wk, 1 - live.word);
    lab = ss(0.36, 0.46, t) * (1 - ss(0.56, 0.62, t));
    const h = document.querySelector<HTMLElement>('.undo__hero'), r = document.querySelector<HTMLElement>('.undo__redo');
    if (h && r) { const a = ss(0.02, 0.1, t); (h.children[0] as HTMLElement).style.transform = `translateX(${-a * 60}vw)`; (h.children[1] as HTMLElement).style.transform = `translateX(${a * 60}vw)`; h.style.visibility = a > 0.99 ? 'hidden' : 'visible'; const b = 1 - ss(0.9, 0.96, t) + ss(1.02, 1.14, t); r.style.transform = `translateX(${-b * 60}vw)`; r.style.visibility = b > 0.99 ? 'hidden' : 'visible'; }
    seen = true;
  } else if (scene === 'parts') { p = { open: 1, yaw: -0.55, pitch: 0.55, roll: 0, x: isMobile() ? 0 : 12.5, y: isMobile() ? 15 : 0, scale: isMobile() ? 0.8 : 1.3 }; wk = 1; }
  else { p = { open: 1, yaw: -0.5, pitch: 0.5, roll: 0, x: 0, y: 3, scale: isMobile() ? 0.75 : 1.5 }; setWord('404'); }
  bands(clamp(wk));
  if (!shoe) return;
  const f = (window as any).__light; if (f === 0 || (!f && shoe.busy())) { held += dt; return; } // the recorder sets the light samples
  dt += held; held = 0;
  const s = shoe, e = 1 - live.intro; count++;
  s.time = time; Object.assign(s.pose, p); s.pose.yaw += live.spin + 0.05 * Math.sin(time * 0.6) + live.px * 0.16 - e * 0.9; s.pose.pitch += live.py * 0.1; s.pose.y += 0.28 * Math.sin(time * 0.85) - e * 26;
  s.solo = scene === 'parts' ? part : scene === 'lost' ? 'lace' : ''; s.ease = fresh ? 1 : 1 - Math.exp(-dt / 130); s.soloK += ((s.solo ? 1 : 0) - s.soloK) * s.ease;
  if (live.mix !== painted) { s.look(looks[prev], looks[look], live.mix); paint(live.mix); painted = live.mix; }
  if (f) s.samples = f;
  s.render(); fresh = false; if (scene === 'home') labels(lab); // after the draw, so that they sit on this frame's shoe
  if (!f) s.fence();
  if (!params.has('light') && !f && count > 12) { slow = s.cost > 26 ? slow + 1 : Math.max(0, slow - 1); if (slow > 5 && tier < 3) { tier++; slow = 0; s.size(innerWidth, st().clientHeight, dprs()); if (tier > 1) s.samples = 1; } }
}
function labels(k: number) {
  const box = document.querySelector<HTMLElement>('.labels'); if (!box || !shoe) return; box.style.visibility = k > 0.01 ? 'visible' : 'hidden'; if (k <= 0.01) return;
  const W = innerWidth, H = st().clientHeight, A: Record<string, [number, number, number]> = { lace: [40.6, 7.4, 3], upper: [28.6, isMobile() ? 3.6 : 6.4, 2], insole: [28.8, 5.0, 0], foam: [30.2, 4.2, 0], outsole: [30, 2.8, 0] }, ids = Object.keys(A);
  const xs = ids.map((id) => shoe!.at(id, A[id])), col = Math.max(...xs.slice(1).map((q) => q[0])) * W + (isMobile() ? 6 : 34);
  ids.forEach((id, i) => { const e = box.querySelector<HTMLElement>(`[data-label=${id}]`)!, q = xs[i]; e.style.setProperty('--k', String(ss(i * 0.12, 0.52 + i * 0.12, k))); e.style.transform = `translate(${isMobile() && i === 0 ? W * 0.62 : i === 0 ? q[0] * W + 14 : col}px, ${q[1] * H - (isMobile() && i === 0 ? 60 : 0)}px) translateY(-50%)`; });
}
function choose(id: string) {
  if (id === look) return; prev = look; look = id; live.mix = 0; live.spin = 0;
  document.querySelectorAll('[data-look]').forEach((b) => b.setAttribute('aria-pressed', String((b as HTMLElement).dataset.look === id)));
  const img = document.querySelector<HTMLImageElement>('.still--look'); if (img) img.src = `/stills/${id}.webp`;
  if (prefersReducedMotion() || !shoe) { live.mix = 1; paint(1); const s = st().querySelector<HTMLImageElement>('.still--stage')!; s.src = id === 'ember' ? '/stills/hero.webp' : `/stills/${id}.webp`; return; }
  gsap.killTweensOf(live, 'mix,spin'); gsap.to(live, { mix: 1, duration: 1.05, ease: 'power3.inOut' }); gsap.fromTo(live, { spin: 0 }, { spin: T2, duration: 1.7, ease: 'power3.inOut', onComplete: () => { live.spin = 0; } });
}
async function load() {
  const { Shoe } = await import('../shoe/scene');
  const c = st().querySelector('canvas')!; let s: Shoe;
  try { s = new Shoe(c, looks.ember, isMobile() ? 0.5 : 1); } catch { return; }
  await Promise.all([s.env('/env/studio.hdr'), document.fonts.load('900 460px Anybody')]); s.print('UNDO', '900 460px Anybody');
  const L = +(params.get('light') || 0); s.samples = L || 2; s.size(innerWidth, st().clientHeight, L ? devicePixelRatio : dprs());
  s.look(looks[look]); Object.assign(s.pose, pose(0, isMobile() ? TALL : WIDE)); await s.warm(); shoe = s; live.intro = 1; document.documentElement.classList.add('gl-on', 'gl-canvas'); measure();
  addEventListener('resize', () => { s.size(innerWidth, st().clientHeight, L ? devicePixelRatio : dprs()); measure(); });
  if (matchMedia('(hover: hover)').matches) { const x = gsap.quickTo(live, 'px', { duration: 1.2, ease: 'power3.out' }), y = gsap.quickTo(live, 'py', { duration: 1.2, ease: 'power3.out' }); addEventListener('pointermove', (e) => { x((e.clientX / innerWidth) * 2 - 1); y((e.clientY / innerHeight) * 2 - 1); }, { passive: true }); }
}
export function setupMotion() {
  const cur = (k: number, from: number, to: number, c: HTMLElement) => gsap.fromTo(c.querySelectorAll('i'), { xPercent: (i) => (i % 2 ? 1 : -1) * from }, { xPercent: (i) => (i % 2 ? 1 : -1) * to, duration: k, stagger: 0.045, ease: 'expo.inOut' });
  setTransition({ leave: (c) => gsap.timeline().set(c, { autoAlpha: 1 }).add(cur(0.7, 101, 0, c)), enter: (c) => gsap.timeline().add(cur(0.8, 0, -101, c)).set(c, { autoAlpha: 0 }) });
  if (!prefersReducedMotion()) { gsap.ticker.add((t, dt) => tick(t, dt)); const go = () => load(); 'requestIdleCallback' in window ? requestIdleCallback(go, { timeout: 900 }) : setTimeout(go, 300); }
  onPage(() => {
    scene = document.body.dataset.scene!; fresh = true; if (shoe) document.documentElement.classList.add('gl-on'); measure(); paint(live.mix); setWord(document.body.dataset.word!);
    if (!seen && scene === 'home') { live.word = 0; gsap.to(live, { word: 1, duration: 1.1, ease: 'power3.out' }); }
    document.querySelectorAll<HTMLElement>('[data-look]').forEach((b) => { b.setAttribute('aria-pressed', String(b.dataset.look === look)); b.addEventListener('click', () => choose(b.dataset.look!)); });
    const pick = (li: HTMLElement) => { part = li.dataset.part!; document.querySelectorAll<HTMLElement>('[data-part]').forEach((e) => { e.classList.toggle('is-on', e === li); e.querySelector('button')!.setAttribute('aria-pressed', String(e === li)); }); };
    document.querySelectorAll<HTMLElement>('[data-part]').forEach((li) => li.querySelector('button')!.addEventListener('click', () => pick(li)));
    const hash = scene === 'parts' && document.getElementById(location.hash.slice(1)); if (hash) pick(hash);
    const out = document.querySelector('[data-size]'); document.querySelectorAll<HTMLInputElement>('.sizes input').forEach((i) => i.addEventListener('change', () => { if (out) out.textContent = i.value; }));
    document.querySelector('.remind')?.addEventListener('click', () => {
      const z = (d: Date) => d.toISOString().replace(/[-:]|\.\d+/g, ''), a = new Date(drop.iso), b = new Date(+a + 9e5), size = out?.textContent;
      const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Bight//Undo//EN', 'BEGIN:VEVENT', 'UID:undo-drop@bight.example', `DTSTAMP:${z(new Date())}`, `DTSTART:${z(a)}`, `DTEND:${z(b)}`, `SUMMARY:Undo is out. Size ${size}.`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
      const l = document.createElement('a'); l.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })); l.download = 'undo.ics'; l.click();
    });
  });
}
