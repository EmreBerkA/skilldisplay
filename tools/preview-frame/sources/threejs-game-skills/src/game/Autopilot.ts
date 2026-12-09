// @ts-nocheck: the site's `astro check` covers the whole repo, where three is not installed. Type-check in the game project (see README).
import { GATES, START } from './config';
import { optimalSheet, type BoatSim, type Intents } from './BoatSim';

// Racing line through the gates and a pure-pursuit pilot that drives a BoatSim through the
// same intents a player sends (steer, sheet). Used for the ghost, the bot playtest and attract mode.

export type LinePoint = { x: number; z: number };

function catmull(p0: number, p1: number, p2: number, p3: number, t: number): number {
  const t2 = t * t;
  const t3 = t2 * t;
  return 0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3);
}

export function buildRacingLine(laps = 2, offset = 0): LinePoint[] {
  const ctrl: LinePoint[] = [{ x: START.x, z: START.z }];
  for (let lap = 0; lap < laps; lap += 1) {
    for (const g of GATES) {
      const fx = Math.sin(g.heading);
      const fz = Math.cos(g.heading);
      // offset > 0 shifts the line to the right of the crossing direction
      const ox = -fz * offset;
      const oz = fx * offset;
      ctrl.push({ x: g.x - fx * 22 - ox, z: g.z - fz * 22 - oz });
      ctrl.push({ x: g.x + fx * 22 - ox, z: g.z + fz * 22 - oz });
    }
  }
  ctrl.push({ x: GATES[0].x, z: GATES[0].z - 200 });
  // even spacing keeps the uniform Catmull-Rom from looping between close control points
  const even: LinePoint[] = [];
  for (let i = 0; i < ctrl.length - 1; i += 1) {
    const a = ctrl[i];
    const b = ctrl[i + 1];
    const n = Math.max(1, Math.round(Math.hypot(b.x - a.x, b.z - a.z) / 22));
    for (let k = 0; k < n; k += 1) even.push({ x: a.x + ((b.x - a.x) * k) / n, z: a.z + ((b.z - a.z) * k) / n });
  }
  even.push(ctrl[ctrl.length - 1]);
  ctrl.length = 0;
  ctrl.push(...even);
  const out: LinePoint[] = [];
  for (let i = 0; i < ctrl.length - 1; i += 1) {
    const p0 = ctrl[Math.max(0, i - 1)];
    const p1 = ctrl[i];
    const p2 = ctrl[i + 1];
    const p3 = ctrl[Math.min(ctrl.length - 1, i + 2)];
    const seg = Math.max(2, Math.ceil(Math.hypot(p2.x - p1.x, p2.z - p1.z) / 3));
    for (let s = 0; s < seg; s += 1) {
      const t = s / seg;
      out.push({ x: catmull(p0.x, p1.x, p2.x, p3.x, t), z: catmull(p0.z, p1.z, p2.z, p3.z, t) });
    }
  }
  return out;
}

export type PilotStyle = { sheetBias: number; lookahead: number; gain: number; easeFrom: number; easeGain: number };

export class Autopilot {
  private index = 0;
  /** metres along the line (3 m per point) */
  private frac = 0;
  get progress(): number { return (this.index + this.frac) * 3; }
  private project(boat: BoatSim): void {
    const a = this.line[this.index];
    const b = this.line[Math.min(this.line.length - 1, this.index + 1)];
    const vx = b.x - a.x;
    const vz = b.z - a.z;
    const l2 = vx * vx + vz * vz;
    this.frac = l2 > 0 ? Math.max(-0.5, Math.min(1, ((boat.x - a.x) * vx + (boat.z - a.z) * vz) / l2)) : 0;
  }
  readonly intents: Intents = { steer: 0, sheet: 0.8 };

  constructor(private readonly line: LinePoint[], private readonly style: PilotStyle) {}

  reset(): void {
    this.index = 0;
    this.frac = 0;
  }

  /** Track progress only (used for the player when a human drives). */
  track(boat: BoatSim): void {
    let best = Infinity;
    let bestI = this.index;
    for (let i = this.index; i < Math.min(this.line.length, this.index + 40); i += 1) {
      const d = (this.line[i].x - boat.x) ** 2 + (this.line[i].z - boat.z) ** 2;
      if (d < best) { best = d; bestI = i; }
    }
    this.index = bestI;
    this.project(boat);
  }

  update(boat: BoatSim): Intents {
    // advance along the line to the nearest point (monotonic, small window)
    let best = Infinity;
    let bestI = this.index;
    for (let i = this.index; i < Math.min(this.line.length, this.index + 40); i += 1) {
      const d = (this.line[i].x - boat.x) ** 2 + (this.line[i].z - boat.z) ** 2;
      if (d < best) { best = d; bestI = i; }
    }
    this.index = bestI;
    this.project(boat);
    const ahead = Math.round((this.style.lookahead + boat.speed * 0.35) / 3);
    const target = this.line[Math.min(this.line.length - 1, this.index + ahead)];
    const desired = Math.atan2(target.x - boat.x, target.z - boat.z);
    let diff = desired - boat.heading;
    diff = Math.atan2(Math.sin(diff), Math.cos(diff));
    this.intents.steer = Math.max(-1, Math.min(1, -diff * this.style.gain));

    let sheet = optimalSheet(boat.apparentAngle) + this.style.sheetBias;
    // a good skipper eases the sheet when the windward runner climbs too high
    if (boat.heel > this.style.easeFrom) sheet -= (boat.heel - this.style.easeFrom) * this.style.easeGain;
    this.intents.sheet = Math.max(0, Math.min(1, sheet));
    return this.intents;
  }
}
