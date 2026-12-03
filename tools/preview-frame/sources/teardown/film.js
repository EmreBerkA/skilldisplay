// Deadbeat Regulator, the film: the clock (clock.js) on its wall (stage.js) under the overlay (console.js).
// It opens on the swinging bob and cranes up the rod to the movement; the operator opens the escapement and drops to
// a quarter speed for one beat (lock, impulse, drop on the entry pallet), then pulls back to the going train at real
// time. Clock time tau is integrated from the playback speed; everything else is a pure function of t.
import {runSim} from 'teardown-kit/runtime.js';
import {createConsole, loadFonts} from './console.js';
import {BOB_Y, POS, WEIGHT, Z} from './clock.js';
import {D2R, PAL, R_ESC, R_IN, R_OUT, escapement} from './kin.js';
import {createStage} from './stage.js';
import TIMELINE from './timeline.json';

export const ACCENT = '#2f56a6'; // blued steel
const T = TIMELINE;
export const DURATION = T.duration;
const smoother = (x) => {
  const u = Math.min(1, Math.max(0, x));
  return u * u * u * (u * (u * 6 - 15) + 10);
};
const ss = (a, b, t) => smoother((t - a) / (b - a));

// ------------------------------------------------------------ playback speed and clock time
export const speedAt = (t) => 1 - 0.75 * ss(T.slow, T.slow + 0.6, t) + 0.75 * ss(T.fast, T.fast + 0.5, t);
const DT = 1 / 600;
const TAU = [];
{
  let tau = 0;
  for (let t = 0; t <= DURATION + 1; t += DT) {
    TAU.push(tau);
    tau += speedAt(t + DT / 2) * DT;
  }
}
const tauRaw = (t) => {
  const u = Math.max(0, Math.min(TAU.length - 2, t / DT));
  const i = Math.floor(u);
  return TAU[i] + (TAU[i + 1] - TAU[i]) * (u - i);
};
// start the clock so the entry pallet's impulse (beat 6) lands on the timeline's impulse beat
const TAU0 = 6 - tauRaw(T.impulse);
export const tauAt = (t) => TAU0 + tauRaw(t);
const SECONDS0 = 34; // where the seconds hand stands at tau = 0

// ------------------------------------------------------------ camera views, each a function of u (seconds since it came on)
const VIEW_FN = {
  pendulum: (u) => {
    // hold on the bob for a moment, then crane up the rod, past the weight, to the movement
    const k = smoother((u - 0.45) / 3.0);
    return {
      tx: -0.01 * (1 - k),
      ty: BOB_Y + 0.25 + (0.108 - BOB_Y - 0.25) * k,
      tz: -0.03 + 0.03 * k,
      az: (18 + 14 * k) * D2R,
      el: (3 + 9 * k) * D2R,
      d: Math.exp(Math.log(1.75) + (Math.log(0.42) - Math.log(1.75)) * k),
      sx: -20,
      sy: 0,
    };
  },
  escapement: (u) => {
    // settle, then lean in on the entry pallet for its beat
    const k = smoother((u - 0.8) / 2.4);
    return {tx: -0.003 * k, ty: 0.1445 + 0.0015 * k, tz: 0.011, az: (15 - 2.5 * u) * D2R, el: (9 + 1.0 * u) * D2R, d: 0.14 - 0.016 * k, sx: 10, sy: -10};
  },
  train: (u) => ({tx: -0.004, ty: 0.104, tz: 0, az: (-30 + 2.4 * u) * D2R, el: (13 + 0.5 * u) * D2R, d: 0.41 - 0.006 * u, sx: -40, sy: 0}),
};
const VIEWS = [[0, 'pendulum'], [T.escape, 'escapement'], [T.train, 'train']];
const viewAt = (t) => VIEWS.filter(([a]) => a <= t).pop();
const camAt = (t) => {
  let i = 0;
  while (i < VIEWS.length - 1 && VIEWS[i + 1][0] <= t) i++;
  const cur = VIEW_FN[VIEWS[i][1]](t - VIEWS[i][0]);
  if (i === 0) return cur;
  const k = ss(VIEWS[i][0], VIEWS[i][0] + T.move, t);
  if (k >= 1) return cur;
  const prev = VIEW_FN[VIEWS[i - 1][1]](t - VIEWS[i - 1][0]);
  const o = {};
  // distance and target travel in log space, so a push in from 0.37 m to 8 cm feels even
  for (const key in cur) o[key] = key === 'd' ? Math.exp(Math.log(prev.d) + (Math.log(cur.d) - Math.log(prev.d)) * k) : prev[key] + (cur[key] - prev[key]) * k;
  return o;
};

// ------------------------------------------------------------ the operator's pointer
const CLICKS = [
  {t: T.escape, spot: 'escapement'},
  {t: T.slow, spot: 's4'},
  {t: T.train, spot: 'train'},
  {t: T.fast, spot: 's1'},
];
const REST = [[760, 560], [560, 690], [700, 600], [520, 700]];
function makeCursor(spots) {
  const WP = [[0, 900, 640], [CLICKS[0].t - 1.1, 900, 640]];
  CLICKS.forEach((c, i) => {
    WP.push([c.t - 0.16, ...spots[c.spot]], [c.t + 0.22, ...spots[c.spot]]);
    const next = CLICKS[i + 1];
    if (!next || next.t - c.t > 1.4) WP.push([c.t + 1.3, ...REST[i]]);
  });
  WP.push([DURATION + 1, ...REST[3]]);
  WP.sort((a, b) => a[0] - b[0]);
  return (t) => {
    let i = 0;
    while (i < WP.length - 2 && t > WP[i + 1][0]) i++;
    const [t0, x0, y0] = WP[i];
    const [t1, x1, y1] = WP[i + 1];
    const k = ss(t0, t1, t);
    const len = Math.hypot(x1 - x0, y1 - y0);
    const bow = Math.sin(Math.PI * k) * Math.min(30, len * 0.08);
    let press = false;
    let ring = 0;
    let rx = 0;
    let ry = 0;
    for (const c of CLICKS) {
      if (t >= c.t - 0.06 && t < c.t + 0.1) press = true;
      if (t >= c.t && t < c.t + 0.5) {
        ring = 1 - (t - c.t) / 0.5;
        [rx, ry] = spots[c.spot];
      }
    }
    return {
      x: x0 + (x1 - x0) * k + (len ? (-(y1 - y0) / len) * bow : 0),
      y: y0 + (y1 - y0) * k + (len ? ((x1 - x0) / len) * bow : 0),
      press, ring, ringX: rx, ringY: ry,
    };
  };
}

// ------------------------------------------------------------ callouts per view
const wp = (p, z) => [p[0], p[1], z]; // movement point to world
const anchorPoint = (a, psi, r) => [POS.piv[0] + r * Math.cos(psi + a), POS.piv[1] + r * Math.sin(psi + a)];
function callouts(t, e, project) {
  const [t0, view] = viewAt(t);
  const u = t - t0;
  const fadeIn = (a, b) => ss(a, b, u);
  const out = view === 'pendulum' ? 1 - ss(T.escape - 0.1, T.escape + 0.3, t) : view === 'escapement' ? 1 - ss(T.train - 0.1, T.train + 0.3, t) : 1;
  const P = (p) => project(p[0], p[1], p[2]);
  const L = [];
  if (view === 'pendulum') {
    const sw = Math.sin(e.a);
    L.push({name: 'Pendulum bob', sub: '994 mm below the pivot', at: P([POS.piv[0] + sw * 0.994 + 0.06, BOB_Y + 0.03, Z.pend + 0.012]), dx: 110, dy: -70, o: fadeIn(0.15, 0.8) * (1 - ss(1.6, 2.1, u)) * out});
    L.push({name: 'Driving weight', sub: 'pulls the train round', at: P([WEIGHT.x - WEIGHT.r, -0.3, 0.004]), dx: -110, dy: -30, o: fadeIn(1.1, 1.6) * (1 - ss(2.5, 2.9, u)) * out});
  }
  if (view === 'escapement') {
    const eMid = PAL.entry.c - PAL.entry.dpsi * 0.3;
    const xMid = PAL.exit.c + PAL.exit.dpsi * 0.3;
    const ep = anchorPoint(e.a, eMid, (R_IN + R_OUT) / 2);
    const xp = anchorPoint(e.a, xMid, (R_IN + R_OUT) / 2);
    L.push({name: 'Entry pallet', sub: 'locks, then takes the push', at: P(wp(ep, Z.esc + 0.001)), dx: -50, dy: 150, o: fadeIn(0.9, 1.4) * out});
    L.push({name: 'Escape wheel', sub: '30 teeth · 6° a beat', at: P(wp([POS.esc[0] + R_ESC * 0.9, POS.esc[1] + R_ESC * 0.36], Z.esc)), dx: -60, dy: -250, o: fadeIn(1.2, 1.7) * out});
    L.push({name: 'Exit pallet', sub: 'catches the next tooth', at: P(wp(xp, Z.esc + 0.001)), dx: -40, dy: 190, o: fadeIn(1.5, 2.0) * out});
  }
  if (view === 'train') {
    const at = (p, r, deg, z) => P([p[0] + r * Math.cos(deg * D2R), p[1] + r * Math.sin(deg * D2R), z]);
    L.push({name: 'Escape wheel', sub: 'carries the seconds hand', at: at(POS.esc, 0.012, 150, Z.esc), dx: -170, dy: -90, o: fadeIn(1.2, 1.7)});
    L.push({name: 'Third wheel', sub: '75 teeth · 7.5 : 1', at: at(POS.third, 0.016, 200, Z.third), dx: -150, dy: 40, o: fadeIn(1.45, 1.95)});
    L.push({name: 'Centre wheel', sub: '80 teeth · once an hour', at: at(POS.centre, 0.017, -20, Z.centre), dx: 160, dy: 40, o: fadeIn(1.7, 2.2)});
    L.push({name: 'Great wheel', sub: 'the weight drives it', at: at(POS.great, 0.022, -30, Z.great), dx: 170, dy: 20, o: fadeIn(1.95, 2.45)});
  }
  return L;
}

export function makeFilm() {
  return async ({canvas, capture}) => {
    await loadFonts();
    const st = createStage({canvas, accent: ACCENT});
    const resize = () => st.resize(1600, 900, capture ? devicePixelRatio || 1 : Math.min(devicePixelRatio || 1, 2));
    resize();
    const ui = createConsole(document.getElementById('app'), ACCENT);
    const cursorAt = makeCursor(ui.spots);
    return {
      resize,
      render(t) {
        const tau = tauAt(t);
        const e = escapement(tau);
        const view = viewAt(t)[1];
        const iso = ss(T.escape + 0.4, T.escape + 1.2, t) * (1 - ss(T.train, T.train + 0.8, t));
        const glow = ss(T.escape + 0.6, T.escape + 1.3, t) * (1 - ss(T.train + 0.2, T.train + 1.0, t));
        st.frame(e, camAt(t), {iso, glow, handPhase: -SECONDS0 * 6 * D2R});
        ui.update({
          e, tau, view, speed: speedAt(t),
          seconds: SECONDS0 + e.adv / (6 * D2R),
          beat: e.beat,
          callouts: callouts(t, e, st.project),
          cursor: cursorAt(t),
        });
        return {};
      },
    };
  };
}

export const run = () => runSim({duration: DURATION, fps: 30, theme: 'light', hud: {enabled: false, title: 'Deadbeat Regulator', subtitle: ''}, director: {enabled: false}, watermark: ''}, makeFilm());
