// @ts-nocheck: the site's `astro check` covers the whole repo, where three is not installed. Type-check in the game project (see README).
import { GATES, KNOTS, START, WIND } from '../game/config';
import type { BoatSim } from '../game/BoatSim';

// HUD reads game state; it never owns rules. Fixed-width numerals, state-driven classes,
// banner and gust alert animated from game time so a replay draws identical frames.

const $ = <T extends Element = HTMLElement>(sel: string): T => {
  const el = document.querySelector<T>(sel);
  if (!el) throw new Error(`Missing HUD element ${sel}`);
  return el;
};

export function formatTime(t: number): string {
  const m = Math.floor(t / 60);
  const s = t - m * 60;
  return `${m}:${s.toFixed(2).padStart(5, '0')}`;
}

export function formatDelta(d: number): string {
  const sign = d < 0 ? '−' : '+';
  return `${sign}${Math.abs(d).toFixed(2)}`;
}

const SPEED_SEGMENTS = 30;
const SPEED_MAX_KN = 80;

// map projection: course bounds into the 200x200 view box
const xs = [START.x, ...GATES.map((g) => g.x)];
const zs = [START.z, ...GATES.map((g) => g.z)];
const minX = Math.min(...xs) - 60;
const maxX = Math.max(...xs) + 60;
const minZ = Math.min(...zs) - 60;
const maxZ = Math.max(...zs) + 60;
const scale = 190 / Math.max(maxX - minX, maxZ - minZ);
const mx = (x: number) => 100 + (x - (minX + maxX) / 2) * scale;
const my = (z: number) => 100 + (z - (minZ + maxZ) / 2) * scale;

export class Hud {
  private readonly gateNow = $('#gate-now');
  private readonly lapNow = $('#lap-now');
  private readonly ticks: HTMLElement[] = [];
  private readonly raceTime = $('#race-time');
  private readonly delta = $('#delta');
  private readonly speed = $('#speed');
  private readonly speedBars: HTMLElement[] = [];
  private readonly heelLine = $('#heel-line');
  private readonly runnerUp = $('#runner-up');
  private readonly trimState = $('#trim-state');
  private readonly windSpeed = $('#wind-speed');
  private readonly windArrow = $<SVGElement>('#wind-arrow');
  private readonly mapBoat = $<SVGPathElement>('#map-boat');
  private readonly mapGhost = $<SVGCircleElement>('#map-ghost');
  private readonly mapGates: SVGRectElement[] = [];
  private readonly banner = $('#banner');
  private readonly bannerKicker = $('#banner-kicker');
  private readonly bannerMain = $('#banner-main');
  private readonly bannerDelta = $('#banner-delta');
  private readonly gust = $('#gust-alert');
  private bannerAt = -1e9;
  private gustAt = -1e9;
  private cache = new Map<HTMLElement | SVGElement, string>();

  constructor() {
    $('#gate-total').textContent = String(GATES.length);
    const tickRow = $('#gate-ticks');
    for (let i = 0; i < GATES.length; i += 1) {
      const t = document.createElement('i');
      tickRow.appendChild(t);
      this.ticks.push(t);
    }
    const bar = $('#speed-bar');
    for (let i = 0; i < SPEED_SEGMENTS; i += 1) {
      const s = document.createElement('i');
      bar.appendChild(s);
      this.speedBars.push(s);
    }
    const d = ['M', mx(START.x).toFixed(1), my(START.z).toFixed(1)];
    for (const g of GATES) d.push('L', mx(g.x).toFixed(1), my(g.z).toFixed(1));
    d.push('Z');
    $('#map-course').setAttribute('d', d.join(' '));
    const gatesG = $('#map-gates');
    for (const g of GATES) {
      const r = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
      r.setAttribute('width', '7');
      r.setAttribute('height', '2.4');
      r.setAttribute('x', '-3.5');
      r.setAttribute('y', '-1.2');
      r.setAttribute('transform', `translate(${mx(g.x).toFixed(1)} ${my(g.z).toFixed(1)}) rotate(${(-g.heading * 180) / Math.PI + 180})`);
      gatesG.appendChild(r);
      this.mapGates.push(r);
    }
  }

  private set(el: HTMLElement | SVGElement, text: string): void {
    if (this.cache.get(el) === text) return;
    this.cache.set(el, text);
    el.textContent = text;
  }

  private cls(el: Element, name: string, on: boolean): void {
    el.classList.toggle(name, on);
  }

  showGate(gateNumber: number, split: number, delta: number | null, t: number): void {
    this.bannerAt = t;
    this.bannerKicker.textContent = `Gate ${gateNumber}`;
    this.bannerMain.textContent = formatTime(split);
    this.bannerDelta.textContent = delta === null ? '' : formatDelta(delta);
    this.bannerDelta.classList.toggle('behind', (delta ?? 0) > 0);
  }

  showGust(t: number): void {
    this.gustAt = t;
  }

  reset(): void {
    this.bannerAt = -1e9;
    this.gustAt = -1e9;
  }

  update(b: BoatSim, ghost: BoatSim, delta: number, sheetError: number, t: number): void {
    const gateIdx = b.nextGate;
    this.set(this.gateNow, String(gateIdx + 1));
    this.set(this.lapNow, String(Math.min(b.lap + 1, b.laps)));
    this.ticks.forEach((tick, i) => {
      this.cls(tick, 'done', i < gateIdx);
      this.cls(tick, 'next', i === gateIdx);
    });
    const pulse = 0.25 + 0.25 * Math.cos(t * Math.PI * 3);
    this.ticks[gateIdx]?.style.setProperty('--pulse', pulse.toFixed(2));
    this.mapGates.forEach((r, i) => r.classList.toggle('next', i === gateIdx));

    this.set(this.raceTime, formatTime(b.raceTime));
    this.set(this.delta, formatDelta(delta));
    this.cls(this.delta, 'ahead', delta < 0);
    this.cls(this.delta, 'behind', delta >= 0);

    const kn = b.speed * KNOTS;
    this.set(this.speed, String(Math.round(kn)));
    const lit = Math.round((kn / SPEED_MAX_KN) * SPEED_SEGMENTS);
    this.speedBars.forEach((s, i) => {
      this.cls(s, 'on', i < lit);
      this.cls(s, 'hot', i < lit && i >= SPEED_SEGMENTS - 8);
    });

    const heelDeg = b.heel * 57.3 * b.heelSide;
    this.heelLine.style.transform = `rotate(${(-heelDeg * 1.6).toFixed(2)}deg)`;
    this.cls(this.runnerUp, 'on', b.lifted);
    this.set(this.trimState, Math.abs(sheetError) < 0.08 ? 'trimmed' : sheetError > 0 ? 'over' : 'eased');

    this.set(this.windSpeed, String(Math.round(14 * b.gust)));
    // arrow points where the wind blows, relative to the bow (up = ahead)
    // arrow points where the wind blows, relative to the bow (up = ahead, clockwise = to the right)
    const wr = WIND.dirX * b.rightX + WIND.dirZ * b.rightZ;
    const wf = WIND.dirX * b.fwdX + WIND.dirZ * b.fwdZ;
    this.windArrow.style.transform = `rotate(${((Math.atan2(wr, wf) * 180) / Math.PI).toFixed(1)}deg)`;

    this.mapBoat.setAttribute('transform', `translate(${mx(b.x).toFixed(1)} ${my(b.z).toFixed(1)}) rotate(${(180 - (b.heading * 180) / Math.PI).toFixed(1)})`);
    this.mapGhost.setAttribute('cx', mx(ghost.x).toFixed(1));
    this.mapGhost.setAttribute('cy', my(ghost.z).toFixed(1));

    // banner: slide down 0.35 s, hold, fade by 2.6 s
    const ba = t - this.bannerAt;
    const inK = Math.min(1, Math.max(0, ba / 0.35));
    const ease = 1 - Math.pow(1 - inK, 3);
    const out = ba > 2.2 ? Math.max(0, 1 - (ba - 2.2) / 0.4) : 1;
    this.banner.style.setProperty('--bo', (ba >= 0 && ba < 2.6 ? ease * out : 0).toFixed(3));
    this.banner.style.setProperty('--by', ((1 - ease) * -16).toFixed(2));
    const ga = t - this.gustAt;
    const gOn = ga >= 0 && ga < 1.8 ? Math.min(1, ga / 0.2) * (ga > 1.4 ? 1 - (ga - 1.4) / 0.4 : 1) : 0;
    this.gust.style.setProperty('--go', gOn.toFixed(3));
  }
}
