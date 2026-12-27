// @ts-nocheck: checked in its own project, see README
import { Shoe } from '/root/S/site/src/shoe/scene';
import { looks } from '/root/S/site/src/shoe/looks';
declare const J: { overall: string; names: string[]; values: number[] };
(async () => { const c = document.querySelector('canvas')!, s = new Shoe(c, looks.ember, 1); s.size(1280, 720, 1.5); await s.env('/hdr/studio_small_08.hdr'); await document.fonts.load('800 460px Anybody'); s.print('UNDO', '900 460px Anybody');
  const cl = (x: number) => Math.min(1, Math.max(0, x)), oe = (x: number) => (x >= 1 ? 1 : 1 - 2 ** (-10 * cl(x))), io = (x: number) => (x < 0.5 ? 8 * x ** 4 : 1 - (-2 * x + 2) ** 4 / 2);
  (window as any).at = (t: number, n: number) => {
    document.querySelectorAll<HTMLElement>('#cur i').forEach((e, i) => { const a = io(cl((t - i * 0.03) / 0.36)), b = io(cl((t - 0.38 - i * 0.03) / 0.42)), d = i % 2 ? 1 : -1; e.style.transform = `translateX(${b > 0 ? -d * b * 101 : d * (1 - a) * 101}%)`; });
    document.getElementById('last')!.style.visibility = t < 0.48 ? 'visible' : 'hidden';
    document.querySelectorAll<HTMLElement>('.word__s').forEach((e, i) => { const q = 1 - oe((t - 0.4 - i * 0.05) / 0.85); e.style.transform = `translateX(${(i % 2 ? 1 : -1) * q * 112}vw)`; });
    document.querySelectorAll<HTMLElement>('[data-in]').forEach((e) => { const g = oe((t - +e.dataset.in!) / 0.8); e.style.transform = `translateX(${(1 - g) * -108}%)`; });
    const g = oe((t - 0.42) / 1.15); s.time = 9 + t; Object.assign(s.pose, { open: 0, yaw: Math.PI * 2 - 0.62 - (1 - g) * 1.5 + 0.03 * t, pitch: 0.3, roll: 0.12, x: 16.6 + (1 - g) * 10, y: -4.0 - (1 - g) * 16 + 0.2 * Math.sin(t), scale: 1.06 });
    if (n) { s.samples = n; s.render(); s.renderer.getContext().finish(); }
  }; (window as any).ok = 1; })().catch((e) => { (window as any).ok = 'ERR ' + e.stack; });
