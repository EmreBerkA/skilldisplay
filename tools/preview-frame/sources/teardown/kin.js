// The regulator's math: a seconds pendulum, a Graham deadbeat escapement and a 60:1 going train. No three.js here.
// One input, the clock's own time tau (seconds), poses everything: the pendulum angle is A sin(pi tau), the anchor
// rides the pendulum through the crutch, and the escape wheel's angle is solved from tooth-on-pallet contact.
// Units: metres and radians unless a name says otherwise.

export const D2R = Math.PI / 180;
export const G = 9.80665;
export const PERIOD = 2; // a seconds pendulum: one beat a second, a full swing in two
export const L_PEND = (G * PERIOD * PERIOD) / (4 * Math.PI * Math.PI); // 0.9936 m, pivot to centre of oscillation
export const AMP = 2.2 * D2R; // swing amplitude, each side
export const LIFT = 1.6 * D2R; // the impulse arc: the anchor turns this far while a tooth crosses an impulse face

// ------------------------------------------------------------ escape wheel and anchor (wheel centre at the origin)
export const N_ESC = 30;
export const PITCH = (2 * Math.PI) / N_ESC; // 12 degrees
export const R_ESC = 0.025; // tooth-tip radius
export const SPAN = 7.5; // the pallets span 7.5 teeth: 90 degrees, so the anchor pivot sits where the tangents meet
export const D_PIV = R_ESC / Math.cos((SPAN * PITCH) / 2); // wheel centre to anchor pivot, 35.4 mm
export const W_PAL = 0.0024; // pallet width along the anchor radius
export const R_IN = R_ESC - W_PAL / 2;
export const R_OUT = R_ESC + W_PAL / 2;

// where the wheel's tip circle meets a circle of radius rho round the anchor pivot; side -1 left (entry), +1 right (exit)
export const meet = (rho, side) => {
  const y = (R_ESC * R_ESC - rho * rho + D_PIV * D_PIV) / (2 * D_PIV);
  const x = side * Math.sqrt(Math.max(0, R_ESC * R_ESC - y * y));
  return {x, y, beta: Math.atan2(y - D_PIV, x), alpha: Math.atan2(y, x)};
};
const LE = meet(R_OUT, -1); // entry tooth locked on the outer face
const LEin = meet(R_IN, -1); // entry tooth leaving the impulse face
const LX = meet(R_IN, 1); // exit tooth locked on the inner face
const LXout = meet(R_OUT, 1); // exit tooth leaving the impulse face

// pallet geometry in the anchor's own frame (angles round the pivot, at anchor angle 0). The tooth's body trails its
// tip toward higher psi on the entry side and lower psi on the exit side, so each pallet sits on the far side of the
// tip and is pushed away from the tooth: the entry pallet while the anchor turns clockwise, the exit while it turns back.
export const PAL = {
  entry: {c: LE.beta - LIFT / 2, dpsi: LEin.beta - LE.beta + LIFT}, // corner on the outer arc; the face runs in and over
  exit: {c: LX.beta + LIFT / 2, dpsi: LX.beta - LXout.beta + LIFT}, // corner on the inner arc; the face runs out and over
  lock: AMP - LIFT / 2 + 0.6 * D2R, // locking-face length, enough for the whole supplementary arc
};
// the impulse faces as psi(rho)
const psiEntry = (rho) => PAL.entry.c + (PAL.entry.dpsi * (R_OUT - rho)) / W_PAL;
const psiExit = (rho) => PAL.exit.c - (PAL.exit.dpsi * (rho - R_IN)) / W_PAL;

// the tooth tip on an impulse face for anchor angle a: bisect for the radius where face and tip circle agree
const solve = (a, entry) => {
  let lo = R_IN;
  let hi = R_OUT;
  const f = entry ? (r) => meet(r, -1).beta - a - psiEntry(r) : (r) => meet(r, 1).beta - a - psiExit(r);
  const sLo = Math.sign(f(lo));
  for (let i = 0; i < 40; i++) {
    const m = (lo + hi) / 2;
    if (Math.sign(f(m)) === sLo) lo = m;
    else hi = m;
  }
  return meet((lo + hi) / 2, entry ? -1 : 1);
};

// the wheel turns clockwise (its angle falls); advance per beat, entry and exit, summing to one pitch
const wrap = (x) => ((x % PITCH) + PITCH) % PITCH;
export const ADV = {entry: wrap(LE.alpha - LX.alpha), exit: wrap(LX.alpha - LE.alpha)};
export const IMP = {entry: LE.alpha - LEin.alpha, exit: LX.alpha - LXout.alpha};
export const DROP = {entry: ADV.entry - IMP.entry, exit: ADV.exit - IMP.exit};

// ------------------------------------------------------------ the pendulum and the escapement through time
export const DELTA = Math.asin(LIFT / 2 / AMP) / Math.PI; // half the impulse window, in clock seconds
const DROP_T = 0.012; // a free wheel falls onto the next locking face in about 12 ms
export const pendAngle = (tau) => -AMP * Math.sin(Math.PI * tau);
// beat n is centred on tau = n; even beats run on the entry pallet (anchor angle falling), odd on the exit (rising)
const base = (n) => Math.ceil(n / 2) * ADV.entry + Math.floor(n / 2) * ADV.exit;

/**
 * Everything the escapement is doing at clock time tau (tau >= 0).
 * wheel: advance since tau = 0 (radians, positive = turned clockwise); phase: 'lock' | 'impulse' | 'drop';
 * pallet: 'entry' | 'exit' (the one holding or driving the wheel); tip: the contact point in wheel-centred metres.
 */
export function escapement(tau) {
  const a = pendAngle(tau);
  const n = Math.max(0, Math.round(tau));
  const entry = n % 2 === 0;
  const u = tau - n;
  let adv = base(n);
  let phase = 'lock';
  let pallet = entry ? 'entry' : 'exit'; // before the window, the pallet about to drive is the one holding the wheel
  let tip = entry ? LE : LX;
  if (u >= -DELTA && u <= DELTA) {
    phase = 'impulse';
    pallet = entry ? 'entry' : 'exit';
    tip = solve(a, entry);
    adv += entry ? LE.alpha - tip.alpha : LX.alpha - tip.alpha;
  } else if (u > DELTA) {
    const k = Math.min(1, (u - DELTA) / DROP_T);
    const kk = k * k; // falling freely: it speeds up until it lands
    if (k < 1) {
      phase = 'drop';
      pallet = entry ? 'entry' : 'exit';
      adv += entry ? IMP.entry + DROP.entry * kk : IMP.exit + DROP.exit * kk;
      tip = entry ? LEin : LXout;
    } else {
      adv += entry ? ADV.entry : ADV.exit;
      pallet = entry ? 'exit' : 'entry';
      tip = entry ? LX : LE;
    }
  }
  return {a, adv, phase, pallet, tip, beat: n};
}
// the wheel's tooth 0 angle at rest before beat 0: a tooth on the entry locking face
export const WHEEL0 = LE.alpha;

// ------------------------------------------------------------ the going train
// module 0.6 mm: escape pinion 10 <- third wheel 75; third pinion 10 <- centre wheel 80 (1 rev an hour);
// centre pinion 12 <- great wheel 96 on the weight barrel.
export const MOD = 0.0006;
export const TRAIN = {
  escPinion: 10,
  third: 75,
  thirdPinion: 10,
  centre: 80,
  centrePinion: 12,
  great: 96,
};
export const RATIO = (TRAIN.third / TRAIN.escPinion) * (TRAIN.centre / TRAIN.thirdPinion); // 60
export const pitchR = (n) => (n * MOD) / 2;
