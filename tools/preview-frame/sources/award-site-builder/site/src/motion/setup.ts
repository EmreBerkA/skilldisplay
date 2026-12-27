// @ts-nocheck: checked in its own project, see README
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { onPage, setLoaderExit, setLoaderFormat, setTransition, ease, prefersReducedMotion, onScroll } from '../engine';
import { state, startWind, speak, setSound, hertz, KEYS } from './wind';
import { fronts, type Pipe } from '../data/fronts';

gsap.registerPlugin(ScrollTrigger);
const clamp = gsap.utils.clamp;
// how far the stems must grow to leave the screen (the bars are 5720 units long)
const reach = () => (innerWidth < 768 ? 0.62 : 0.32);

export function setupMotion() {
  startWind();
  // loader: the stems of the name climb with real progress, then the lamps come up behind it
  setLoaderFormat((p) => {
    document.querySelectorAll<SVGElement>('#loader .stem').forEach((s, i) => { s.style.transform = `scaleY(${clamp(0, 1, p / 100 * 1.25 - i * 0.25) * reach()})`; });
    return '';
  });
  setLoaderExit((root) => gsap.timeline().to(root, { autoAlpha: 0, duration: 0.01 }));
  // page to page: a rank of sixteen pipes speaks up over the screen, then clears from the foot
  setTransition({
    leave: (c) => gsap.timeline().set(c, { autoAlpha: 1 }).set(c.children, { transformOrigin: '50% 100%' })
      .fromTo(c.children, { scaleY: 0 }, { scaleY: 1, duration: 0.6, ease: ease.inOut, stagger: { each: 0.022, from: 'start' } }),
    enter: (c) => gsap.timeline().set(c.children, { transformOrigin: '50% 0%' })
      .to(c.children, { scaleY: 0, duration: 0.7, ease: ease.inOut, stagger: { each: 0.022, from: 'start' } }).set(c, { autoAlpha: 0 }),
  });
  // the header steps aside on the way down and comes back on the way up
  let last = 0;
  onScroll(({ y }) => {
    if (Math.abs(y - last) < 4) return;
    document.querySelector('.top')?.classList.toggle('is-away', y > 160 && y > last);
    last = y;
  });
  onPage(({ intro }) => { tones(); hero(intro); voice(); index(); return bench(); });
}

// ---------- fixed UI takes the ink of the section under it ----------
function tones() {
  document.querySelectorAll<HTMLElement>('[data-tone-watch]').forEach((ui) => {
    const line = () => { const r = ui.getBoundingClientRect(); return r.top + r.height / 2; };
    document.querySelectorAll<HTMLElement>('[data-tone="light"]').forEach((s) => ScrollTrigger.create({
      trigger: s, start: () => `top ${line()}px`, end: () => `bottom ${line()}px`, toggleClass: { targets: ui, className: 'on-light' }, invalidateOnRefresh: true,
    }));
  });
  const links = [...document.querySelectorAll<HTMLElement>('[data-rank]')];
  if (!links.length) return;
  const secs = links.map((l) => document.querySelector<HTMLElement>(`[data-len="${l.dataset.rank}"]`)!);
  const fill = () => {
    const end = scrollY >= document.documentElement.scrollHeight - innerHeight - 2;
    let cur = 0;
    secs.forEach((s, i) => {
      const r = s.getBoundingClientRect(), p = end ? 1 : clamp(0, 1, (innerHeight * 0.5 - r.top) / r.height);
      (links[i].querySelector('b') as HTMLElement).style.transform = `scaleY(${p})`;
      if (p > 0) cur = i;
    });
    links.forEach((l, i) => (i === cur ? l.setAttribute('aria-current', 'true') : l.removeAttribute('aria-current')));
  };
  fill();
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: fill, onRefresh: fill });
}

// ---------- 16 feet: down the front ----------
function hero(intro: gsap.core.Timeline) {
  const sec = document.querySelector<HTMLElement>('.s16');
  const stems = document.querySelectorAll('.hero__word .stem, .lost__word .stem');
  if (!prefersReducedMotion() && stems.length) {
    gsap.set(stems, { transformOrigin: '50% 100%', scaleY: document.querySelector('.lost') ? 0 : reach() });
    if (document.querySelector('.lost')) intro.to(stems, { scaleY: (i) => (i ? 0.16 : 0.2), duration: 1.6, ease: ease.out, stagger: 0.12 }, 0);
    if (document.querySelector('#main .word g path')) intro.from('#main .word g path', { yPercent: 100, duration: 1.3, ease: ease.out }, 0);
  }
  if (!sec) return;
  if (prefersReducedMotion()) { state.open = 1; return; }
  gsap.set(state, { open: 0 });
  intro.to(state, { open: 1, duration: 2, ease: 'power2.out' }, 0);
  const fig = sec.querySelector<HTMLElement>('.forest')!, stage = sec.querySelector<HTMLElement>('.stage')!, word = sec.querySelector<HTMLElement>('[data-hero]')!;
  const beats = [...sec.querySelectorAll<HTMLElement>('[data-beat]')].map((el) => ({ el, r: el.dataset.beat!.split(',').map(Number) }));
  const draw = (p: number) => {
    state.forest = p;
    document.querySelector('.rank')?.classList.toggle('is-away', p < 0.09);
    gsap.set(fig, { y: -(fig.offsetHeight - stage.offsetHeight) * p });
    gsap.set(word, { y: -scrollable() * p });
    beats.forEach(({ el, r: [a, b] }) => {
      const i = clamp(0, 1, (p - a) / 0.05), o = clamp(0, 1, (p - b) / 0.05);
      gsap.set(el, { autoAlpha: i * (1 - o), y: (1 - i) * 30 - o * 40 });
    });
  };
  const scrollable = () => sec.offsetHeight - stage.offsetHeight;
  ScrollTrigger.create({ trigger: sec, start: 'top top', end: 'bottom bottom', invalidateOnRefresh: true, onUpdate: (s) => draw(s.progress), onRefresh: (s) => draw(s.progress) });
  draw(0);
}

// ---------- 8 feet: one thing said at a time ----------
function voice() {
  const sec = document.querySelector<HTMLElement>('.s8');
  if (!sec || prefersReducedMotion()) return;
  const says = [...sec.querySelectorAll<HTMLElement>('[data-say]')];
  const draw = (p: number) => {
    state.mouth = p;
    says.forEach((el, i) => {
      const at = 0.17 + i * 0.25, k = clamp(0, 1, (p - at) / 0.09);
      const e = gsap.parseEase('power3.out')(k);
      gsap.set(el, { clipPath: `inset(${(1 - e) * 100}% 0 0 0)`, y: (1 - e) * 24 });
    });
  };
  ScrollTrigger.create({ trigger: sec, start: 'top bottom', end: 'bottom bottom', onUpdate: (s) => draw(s.progress), onRefresh: (s) => draw(s.progress) });
  draw(0);
}

// ---------- 4 feet: one front that rebuilds itself into each organ ----------
function index() {
  const svg = document.querySelector<SVGElement>('.s4__front');
  const all = document.querySelectorAll<SVGElement>('.front');
  if (!prefersReducedMotion()) all.forEach((s) => {
    const items = s.querySelectorAll('.pp'); const o = { k: 0 }; const pipes = fronts[s.dataset.front!];
    paint(s, pipes, 0, 0);
    ScrollTrigger.create({ trigger: s, start: 'top 92%', once: true, onEnter: () => gsap.to(o, { k: 1, duration: 1.7, ease: 'none', onUpdate: () => { grown.set(s, o.k); paint(s, now.get(s) ?? pipes, o.k, items.length); } }) });
  });
  const list = document.querySelector<HTMLElement>('[data-index]');
  if (!svg || !list) return;
  now.set(svg, fronts.towers.map((p) => ({ ...p })));
  const links = [...list.querySelectorAll<HTMLElement>('a')];
  let cur = 'towers';
  const show = (a: HTMLElement) => {
    const to = a.dataset.to!; if (to === cur) return; cur = to;
    links.forEach((l) => l.classList.toggle('is-on', l === a));
    const live = now.get(svg)!;
    fronts[to].forEach((t, i) => gsap.to(live[i], { ...t, duration: prefersReducedMotion() ? 0 : 1.15, delay: prefersReducedMotion() ? 0 : i * 0.011, ease: 'expo.inOut', overwrite: true, onUpdate: () => { if (i === live.length - 1 || i === 0) paint(svg, live, grown.get(svg) ?? 1, live.length); } }));
  };
  links.forEach((a) => { a.addEventListener('pointerenter', () => show(a)); a.addEventListener('focus', () => show(a)); });
}
const now = new WeakMap<Element, Pipe[]>();
const grown = new WeakMap<Element, number>();
function one(g: SVGElement, p: Pipe, k: number) {
  const f = p.f * Math.min(1, k * 1.6), h = Math.max(0.001, p.h * k);
  g.setAttribute('transform', `translate(${p.x} 400) scale(${p.w} 1)`);
  g.children[0].setAttribute('transform', `scale(1 ${f})`);
  g.children[1].setAttribute('transform', `translate(0 ${-f}) scale(1 ${h})`);
  g.children[2].setAttribute('transform', `translate(0 ${-f}) scale(1 ${p.w * Math.min(1, k * 1.6)})`);
}
function paint(s: SVGElement, pipes: Pipe[], k: number, n: number) {
  const e = gsap.parseEase('expo.out');
  pipes.forEach((p, i) => one(s.children[i] as SVGElement, p, k >= 1 ? 1 : e(clamp(0, 1, (k * 1.55 - (i / (n || 35)) * 0.55)))));
}

// ---------- 2 feet: play the rank ----------
const NOTES = ['C', 'C sharp', 'D', 'D sharp', 'E', 'F', 'F sharp', 'G', 'G sharp', 'A', 'A sharp', 'B'];
function bench() {
  const el = document.querySelector<HTMLElement>('[data-keys]');
  if (!el) return;
  const fig = document.querySelector<HTMLElement>('.bench')!, btn = document.querySelector<HTMLButtonElement>('[data-sound]')!;
  let cur = -1, val = 0;
  const say = (k: number) => {
    if (k === cur) return; cur = val = k; speak(k);
    el.setAttribute('aria-valuenow', String(k + 1));
    el.setAttribute('aria-valuetext', `Pipe ${k + 1}, ${NOTES[k % 12]}, ${Math.round(hertz(k))} hertz`);
  };
  const at = (e: PointerEvent) => {
    const r = fig.getBoundingClientRect(); // the picture is fitted from its left edge (uFocus.x = 0)
    const pr = 2000 / 633, w = Math.max(r.width, r.height * pr), x = (e.clientX - r.left) / w;
    let best = -1, d = 0.012; KEYS.forEach((k, i) => { const q = Math.abs(k[0] - x); if (q < d) { d = q; best = i; } });
    best < 0 ? (cur = -1) : say(best);
  };
  el.addEventListener('pointermove', at); el.addEventListener('pointerdown', at); el.addEventListener('pointerleave', () => { cur = -1; });
  el.addEventListener('keydown', (e) => {
    const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; const to = e.key === 'Home' ? 0 : e.key === 'End' ? 48 : d ? clamp(0, 48, val + d) : null;
    if (to === null) return; e.preventDefault(); cur = -1; say(to);
  });
  btn.addEventListener('click', () => {
    const on = btn.getAttribute('aria-pressed') !== 'true'; setSound(on); btn.setAttribute('aria-pressed', String(on));
    const s = btn.querySelector('span')!; s.textContent = on ? 'Turn sound off' : 'Turn sound on'; if (on) { cur = -1; say(0); }
  });
  if (!prefersReducedMotion()) {
    // the rank sounds itself once as it comes into view, so everyone sees that it can be played
    const run = { k: -1 };
    ScrollTrigger.create({ trigger: fig, start: 'top 55%', once: true, onEnter: () => gsap.to(run, { k: 48, duration: 1.9, ease: 'none', onUpdate: () => { const k = Math.round(run.k); if (k % 2 === 0) say(k); } }) });
    ScrollTrigger.create({ trigger: fig, start: 'top bottom', end: 'bottom top', onUpdate: (s) => { state.bench = s.progress; } });
  }
  return () => setSound(false);
}
