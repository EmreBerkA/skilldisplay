// @ts-nocheck: the site's `astro check` covers the whole repo, where three is not installed. Type-check in the game project (see README).
import { GATES, GUSTS, RIDGES, SIM_DT, TUNING, WIND, type Gate } from './config';

// Iceboat physics: apparent wind on a trimmed sail, runner grip, heel and hiking.
// Pure data, no Three.js, so the same code drives the player, the ghost and the tests.

export type Intents = { steer: number; sheet: number }; // steer -1..1 (right +), sheet 0..1 (eased..hard in)

export type GameEvent =
  | { type: 'gate'; boat: number; gate: number; split: number; t: number }
  | { type: 'gust'; boat: number; strength: number; t: number }
  | { type: 'lift'; boat: number; t: number }
  | { type: 'touchdown'; boat: number; t: number }
  | { type: 'spin'; boat: number; t: number }
  | { type: 'finish'; boat: number; t: number };

const GUST_SPEED = 1.35; // gusts move a little faster than the mean wind
const GUST_WRAP = 1500;
const windLen = Math.hypot(WIND.dirX, WIND.dirZ);
export const WIND_X = WIND.dirX / windLen;
export const WIND_Z = WIND.dirZ / windLen;

/** Gust multiplier on the true wind at a point and time (1 = no gust). */
export function gustAt(x: number, z: number, t: number): number {
  let g = 1;
  for (const b of GUSTS) {
    const travel = ((b.t0 + t) * WIND.speed * GUST_SPEED) % GUST_WRAP;
    const cx = b.x0 + WIND_X * travel;
    const cz = b.z0 + WIND_Z * travel;
    const dx = x - cx;
    const dz = z - cz;
    const along = dx * WIND_X + dz * WIND_Z;
    const perp = -dx * WIND_Z + dz * WIND_X;
    const a = along / b.depth;
    const p = Math.max(0, Math.abs(perp) - b.length * 0.5) / 30;
    g += b.strength * Math.exp(-a * a * 2.2) * Math.exp(-p * p);
  }
  return g;
}

/** Distance from (x, z) to the nearest pressure ridge segment. */
export function ridgeDistance(x: number, z: number): number {
  let best = Infinity;
  for (const line of RIDGES) {
    for (let i = 0; i < line.length - 1; i += 1) {
      const [ax, az] = line[i];
      const [bx, bz] = line[i + 1];
      const vx = bx - ax;
      const vz = bz - az;
      const u = Math.max(0, Math.min(1, ((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz)));
      best = Math.min(best, Math.hypot(x - ax - vx * u, z - az - vz * u));
    }
  }
  return best;
}

/** Best sheet setting for an apparent-wind angle (0 = head to wind, PI = dead downwind). */
export function optimalSheet(beta: number): number {
  return Math.max(0, Math.min(1, 1.08 - (beta - 0.3) * 0.5));
}

function driveCoefficient(beta: number): number {
  if (beta < 0.11) return 0; // no-go zone: the sail luffs
  const rise = Math.min(1, (beta - 0.11) / 0.26);
  const fall = beta > 1.7 ? Math.max(0.25, 1 - (beta - 1.7) * 0.55) : 1;
  return rise * rise * (3 - 2 * rise) * fall;
}

export class BoatSim {
  x = 0;
  z = 0;
  heading = 0;
  speed = 0; // forward, m/s
  slip = 0; // lateral, m/s (+ = to the right)
  yawRate = 0;
  heel = 0; // + = heeled to leeward, windward runner lifting
  heelSide = 1; // +1: sail and leeward runner on the left (port), -1: on the right
  boom = 0.3; // boom angle out from centreline (rad)
  gust = 1;
  apparentSpeed = 0;
  apparentAngle = 0; // beta
  lifted = false;
  spinTimer = 0;
  nextGate = 0;
  lap = 0;
  raceTime = 0;
  splits: number[] = [];
  finished = false;
  distance = 0;
  private inGust = false;
  private prevSide = 0;

  constructor(readonly id: number, private readonly gates: Gate[] = GATES, readonly laps = 2) {}

  reset(x: number, z: number, heading: number, speed = 0): void {
    this.x = x;
    this.z = z;
    this.heading = heading;
    this.speed = speed;
    this.slip = 0;
    this.yawRate = 0;
    this.heel = 0;
    this.gust = 1;
    this.lifted = false;
    this.spinTimer = 0;
    this.nextGate = 0;
    this.lap = 0;
    this.raceTime = 0;
    this.splits = [];
    this.finished = false;
    this.distance = 0;
    this.inGust = false;
    this.prevSide = this.gateSide();
  }

  get fwdX(): number { return Math.sin(this.heading); }
  get fwdZ(): number { return Math.cos(this.heading); }
  get rightX(): number { return -Math.cos(this.heading); }
  get rightZ(): number { return Math.sin(this.heading); }
  get gateCount(): number { return this.gates.length; }
  get gatesPassed(): number { return this.lap * this.gates.length + this.nextGate; }

  step(input: Intents, t: number, events: GameEvent[]): void {
    const dt = SIM_DT;
    if (!this.finished) this.raceTime += dt;

    // apparent wind = true wind (with gust) minus boat velocity
    this.gust = gustAt(this.x, this.z, t);
    const ws = WIND.speed * this.gust;
    const vx = this.fwdX * this.speed + this.rightX * this.slip;
    const vz = this.fwdZ * this.speed + this.rightZ * this.slip;
    const ax = WIND_X * ws - vx;
    const az = WIND_Z * ws - vz;
    this.apparentSpeed = Math.hypot(ax, az);
    // angle between the bow and where the apparent wind comes from
    const fromX = -ax / (this.apparentSpeed + 1e-6);
    const fromZ = -az / (this.apparentSpeed + 1e-6);
    const cosB = fromX * this.fwdX + fromZ * this.fwdZ;
    this.apparentAngle = Math.acos(Math.max(-1, Math.min(1, cosB)));
    // which side the wind comes from decides the leeward side
    const fromRight = fromX * this.rightX + fromZ * this.rightZ;
    this.heelSide = fromRight >= 0 ? 1 : -1;

    const sheetError = input.sheet - optimalSheet(this.apparentAngle);
    const trim = Math.max(0, 1 - sheetError * sheetError * 3.2);
    const q = this.apparentSpeed * this.apparentSpeed;
    const spinning = this.spinTimer > 0;
    const drive = spinning ? 0 : TUNING.sailArea * q * driveCoefficient(this.apparentAngle) * trim;
    const g3 = this.gust * this.gust * this.gust;
    const side = TUNING.heelGain * q * Math.sin(Math.min(this.apparentAngle + 0.25, 1.6)) * (0.35 + 0.65 * input.sheet) * g3;

    // runners: forward drag, strong lateral grip
    let accel = drive - TUNING.linearDrag * this.speed - TUNING.quadDrag * this.speed * Math.abs(this.speed);
    if (spinning) accel -= 6 * Math.sign(this.speed);
    this.speed = Math.max(0, this.speed + accel * dt);

    const turnRate = TUNING.maxTurnRate / (1 + this.speed * TUNING.turnSpeedFalloff);
    const targetYaw = spinning ? 2.6 * this.heelSide : -input.steer * turnRate;
    this.yawRate += (targetYaw - this.yawRate) * Math.min(1, dt * (spinning ? 3 : 8));
    this.heading += this.yawRate * dt;
    // carving pushes the boat sideways; grip pulls it back
    this.slip += this.yawRate * this.speed * 0.045 * dt;
    this.slip *= Math.exp(-(spinning ? 0.8 : TUNING.grip) * dt);
    this.speed -= Math.abs(this.yawRate) * this.speed * 0.035 * dt;

    // heel: sail side force plus the carve, smoothed (runner plank flex)
    const carve = -this.yawRate * this.speed * 0.006 * this.heelSide;
    const targetHeel = spinning ? 0 : Math.max(0, side + carve);
    this.heel += (targetHeel - this.heel) * Math.min(1, dt * 4.2);

    const lifted = this.heel > TUNING.liftHeel;
    if (lifted !== this.lifted) {
      events.push({ type: lifted ? 'lift' : 'touchdown', boat: this.id, t });
      this.lifted = lifted;
    }
    if (!spinning && this.heel > TUNING.spinHeel) this.spin(t, events);

    const gusting = this.gust > 1.18;
    if (gusting && !this.inGust) events.push({ type: 'gust', boat: this.id, strength: this.gust - 1, t });
    this.inGust = gusting;

    this.boom += ((0.18 + (1 - input.sheet) * 0.9) - this.boom) * Math.min(1, dt * 3);

    const stepX = (this.fwdX * this.speed + this.rightX * this.slip) * dt;
    const stepZ = (this.fwdZ * this.speed + this.rightZ * this.slip) * dt;
    this.x += stepX;
    this.z += stepZ;
    this.distance += Math.hypot(stepX, stepZ);

    if (this.spinTimer > 0) this.spinTimer = Math.max(0, this.spinTimer - dt);
    else if (ridgeDistance(this.x, this.z) < 2.2) this.spin(t, events);

    this.checkGate(t, events);
  }

  private spin(t: number, events: GameEvent[]): void {
    this.spinTimer = 1.6;
    this.heel = 0;
    events.push({ type: 'spin', boat: this.id, t });
  }

  /** Signed distance past the next gate's line (positive = crossed). */
  private gateSide(): number {
    const g = this.gates[this.nextGate];
    return (this.x - g.x) * Math.sin(g.heading) + (this.z - g.z) * Math.cos(g.heading);
  }

  private checkGate(t: number, events: GameEvent[]): void {
    if (this.finished) return;
    const g = this.gates[this.nextGate];
    const side = this.gateSide();
    if (this.prevSide < 0 && side >= 0) {
      const lateral = Math.abs((this.x - g.x) * Math.cos(g.heading) - (this.z - g.z) * Math.sin(g.heading));
      if (lateral <= g.width * 0.5) {
        this.splits.push(this.raceTime);
        events.push({ type: 'gate', boat: this.id, gate: this.gatesPassed, split: this.raceTime, t });
        this.nextGate += 1;
        if (this.nextGate >= this.gates.length) {
          this.nextGate = 0;
          this.lap += 1;
          if (this.lap >= this.laps) {
            this.finished = true;
            events.push({ type: 'finish', boat: this.id, t });
          }
        }
      }
    }
    this.prevSide = this.gateSide();
  }
}
