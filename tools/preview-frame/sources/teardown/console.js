// The regulator's overlay: title and the live pendulum reading top left, the period below it, the transport and
// views bottom left, the escapement state and beat chart top right, the going train bottom right, callouts with thin
// leaders into the clock, and the operator's pointer. Fixed 1600 x 900 CSS layout; update(s) redraws it from the
// frame's state, and every number on it comes from kin.js.
import f400 from '@fontsource/fraunces/files/fraunces-latin-400-normal.woff2';
import f500 from '@fontsource/fraunces/files/fraunces-latin-500-normal.woff2';
import {AMP, D2R, L_PEND, LIFT, PERIOD, RATIO, TRAIN, pendAngle, DELTA} from './kin.js';

export const C = {ink: '#1d1c1a', mute: '#8a857c', faint: '#bdb6aa', line: '#d9d3c8', panel: 'rgba(246,243,238,.92)'};

export async function loadFonts() {
  for (const [w, b64] of [[400, f400], [500, f500]]) {
    const ff = new FontFace('Fraunces', `url(data:font/woff2;base64,${b64})`, {weight: String(w)});
    await ff.load();
    document.fonts.add(ff);
  }
  await document.fonts.load('400 12px "JetBrains Mono"');
}

const css = (A) => `
#app{font-family:'JetBrains Mono',monospace;color:${C.ink};-webkit-font-smoothing:antialiased;font-variant-numeric:tabular-nums}
.ui{position:absolute;left:0;top:0;width:1600px;height:900px;pointer-events:none;transform-origin:0 0}
.ab{position:absolute}
.lb{font-size:11.5px;font-weight:600;letter-spacing:1.9px;text-transform:uppercase;white-space:nowrap}
.mu{color:${C.mute}}
.serif{font-family:Fraunces,serif;font-weight:500;letter-spacing:-.5px}
.pn{position:absolute;background:${C.panel};border:1px solid ${C.line}}
.bt{position:absolute;height:30px;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:600;letter-spacing:1.4px;border:1px solid ${C.faint};background:#fbfaf7;color:${C.ink};white-space:nowrap}
.bt.on{background:${C.ink};border-color:${C.ink};color:#f6f3ee}
.chip{position:absolute;height:28px;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:600;letter-spacing:1.5px;border:1px solid ${C.line};color:${C.mute}}
.chip.on{background:${A};border-color:${A};color:#fff}
.call{position:absolute;white-space:nowrap;background:rgba(246,243,238,.86);padding:6px 10px 7px;border-left:2px solid ${A}}
.call b{display:block;font-family:Fraunces,serif;font-weight:500;font-size:19px;letter-spacing:-.2px}
.call span{display:block;font-size:10.5px;font-weight:600;letter-spacing:1.6px;color:${C.mute};text-transform:uppercase;margin-top:3px}
.ring{position:absolute;width:40px;height:40px;margin:-20px 0 0 -20px;border-radius:50%;border:2px solid ${A};opacity:0}
`;
const el = (h) => {
  const d = document.createElement('div');
  d.innerHTML = h.trim();
  return d.firstElementChild;
};
const fmtDeg = (r) => `${r >= 0 ? '+' : '−'}${Math.abs(r / D2R).toFixed(2)}°`;

export function createConsole(app, accent) {
  const A = accent;
  const style = document.createElement('style');
  style.textContent = css(A);
  document.head.appendChild(style);
  const ui = el(`<div class="ui"></div>`);
  app.appendChild(ui);
  const add = (h) => {
    const n = el(h);
    ui.appendChild(n);
    return n;
  };
  const fit = () => {
    const k = Math.min(innerWidth / 1600, innerHeight / 900);
    ui.style.transform = `scale(${k})`;
  };
  fit();
  addEventListener('resize', fit);

  // a soft scrim behind the left column so its type reads over any shot
  add(`<div class="ab" style="left:0;top:0;width:520px;height:900px;background:linear-gradient(90deg,rgba(238,233,225,.9) 0%,rgba(238,233,225,.82) 50%,rgba(238,233,225,0) 100%)"></div>`);
  // ------------------------------------------------------------ title
  add(`<div class="ab" style="left:56px;top:52px;width:44px;height:3px;background:${A}"></div>`);
  add(`<div class="ab serif" style="left:54px;top:66px;font-size:42px;line-height:1">Deadbeat Regulator</div>`);
  add(`<div class="ab lb mu" style="left:56px;top:122px;font-weight:500">Graham escapement &nbsp;·&nbsp; seconds pendulum</div>`);

  // ------------------------------------------------------------ pendulum reading and gauge
  add(`<div class="ab lb" style="left:56px;top:196px">Pendulum</div>`);
  add(`<div class="ab lb mu" style="left:236px;top:196px;font-weight:500">Angle</div>`);
  const angBig = add(`<div class="ab serif" style="left:52px;top:214px;font-size:84px;line-height:1;letter-spacing:-2.5px"></div>`);
  const G = {x: 58, y: 330, w: 262};
  const gx = (r) => G.x + G.w / 2 + (r / (2.5 * D2R)) * (G.w / 2);
  add(`<div class="ab" style="left:${gx(-LIFT / 2)}px;top:${G.y - 9}px;width:${gx(LIFT / 2) - gx(-LIFT / 2)}px;height:18px;background:${A};opacity:.16"></div>`);
  add(`<div class="ab" style="left:${G.x}px;top:${G.y}px;width:${G.w}px;height:1px;background:${C.ink}"></div>`);
  for (const d of [-2, -1, 0, 1, 2]) {
    add(`<div class="ab" style="left:${gx(d * D2R)}px;top:${G.y - (d ? 5 : 9)}px;width:1px;height:${d ? 10 : 18}px;background:${C.ink}"></div>`);
    add(`<div class="ab mu" style="left:${gx(d * D2R) - 20}px;width:40px;text-align:center;top:${G.y + 14}px;font-size:10.5px">${d > 0 ? '+' : d < 0 ? '−' : ''}${Math.abs(d)}°</div>`);
  }
  const gMark = add(`<div class="ab" style="top:${G.y - 13}px;width:3px;height:26px;margin-left:-1.5px;background:${A}"></div>`);
  add(`<div class="ab lb mu" style="left:56px;top:${G.y + 40}px;font-weight:500;font-size:10.5px">Impulse arc <span style="color:${A}">±${(LIFT / 2 / D2R).toFixed(1)}°</span> &nbsp; swing ±${(AMP / D2R).toFixed(1)}°</div>`);

  // ------------------------------------------------------------ period
  add(`<div class="ab" style="left:56px;top:${G.y + 82}px;width:262px;height:1px;background:${C.line}"></div>`);
  add(`<div class="ab lb" style="left:56px;top:${G.y + 100}px">Period</div>`);
  add(`<div class="ab serif" style="left:55px;top:${G.y + 120}px;font-size:46px;line-height:1">${PERIOD.toFixed(3)}<span style="font-size:24px;margin-left:6px;letter-spacing:0">s</span></div>`);
  add(`<div class="ab mu" style="left:56px;top:${G.y + 178}px;font-size:12px">T = 2π √(L / g) &nbsp;·&nbsp; L <b style="color:${C.ink};font-weight:600">${(L_PEND * 1000).toFixed(1)}</b> mm</div>`);

  // ------------------------------------------------------------ transport and views
  add(`<div class="ab lb mu" style="left:56px;top:744px;font-weight:500">View</div>`);
  const btn = {};
  btn.pendulum = add(`<div class="bt" style="left:56px;top:766px;width:112px">PENDULUM</div>`);
  btn.escapement = add(`<div class="bt" style="left:174px;top:766px;width:124px">ESCAPEMENT</div>`);
  btn.train = add(`<div class="bt" style="left:304px;top:766px;width:82px">TRAIN</div>`);
  add(`<div class="ab lb mu" style="left:56px;top:814px;font-weight:500">Speed</div>`);
  btn.s1 = add(`<div class="bt" style="left:56px;top:836px;width:62px">1×</div>`);
  btn.s4 = add(`<div class="bt" style="left:124px;top:836px;width:62px">0.25×</div>`);
  const speedTxt = add(`<div class="ab mu" style="left:200px;top:844px;font-size:11px;letter-spacing:.6px"></div>`);
  const centre = (b) => {
    const l = parseFloat(b.style.left);
    const t = parseFloat(b.style.top);
    return [l + parseFloat(b.style.width) / 2, t + 15];
  };

  // ------------------------------------------------------------ escapement panel
  const RX = 1240;
  const RW = 304;
  add(`<div class="pn" style="left:${RX}px;top:52px;width:${RW}px;height:300px"></div>`);
  add(`<div class="ab lb" style="left:${RX + 18}px;top:70px">Escapement</div>`);
  const palTxt = add(`<div class="ab lb mu" style="right:${1600 - RX - RW + 18}px;top:70px;font-weight:500"></div>`);
  const chips = {};
  ['lock', 'impulse', 'drop'].forEach((k, i) => {
    chips[k] = add(`<div class="chip" style="left:${RX + 18 + i * 92}px;top:96px;width:86px">${k.toUpperCase()}</div>`);
  });
  const chart = add(`<svg class="ab" style="left:${RX + 14}px;top:140px" width="${RW - 28}" height="170"></svg>`);
  add(`<div class="ab mu" style="left:${RX + 18}px;top:318px;font-size:10.5px;letter-spacing:.4px">angle over the last 3 s · <span style="color:${A}">impulse</span></div>`);

  // ------------------------------------------------------------ train panel
  const TY = 372;
  add(`<div class="pn" style="left:${RX}px;top:${TY}px;width:${RW}px;height:300px"></div>`);
  add(`<div class="ab lb" style="left:${RX + 18}px;top:${TY + 18}px">Going train</div>`);
  add(`<div class="ab lb mu" style="right:${1600 - RX - RW + 18}px;top:${TY + 18}px;font-weight:500">${RATIO} : 1</div>`);
  const rows = [
    ['Escape wheel', `${30} teeth`, '1 rev / min'],
    ['Third wheel', `${TRAIN.third} : ${TRAIN.escPinion}`, '7.5 : 1'],
    ['Centre wheel', `${TRAIN.centre} : ${TRAIN.thirdPinion}`, '1 rev / h'],
  ];
  const rowEls = rows.map(([a, b, c], i) => {
    const y = TY + 52 + i * 34;
    return add(`<div class="ab" style="left:${RX + 18}px;top:${y}px;width:${RW - 36}px;display:flex;font-size:12.5px;border-top:1px solid ${C.line};padding-top:9px"><span style="flex:1">${a}</span><span style="width:76px;font-weight:600">${b}</span><span class="mu" style="width:92px;text-align:right">${c}</span></div>`);
  });
  add(`<div class="ab lb" style="left:${RX + 18}px;top:${TY + 172}px">Seconds hand</div>`);
  const secBig = add(`<div class="ab serif" style="left:${RX + 16}px;top:${TY + 192}px;font-size:66px;line-height:1;letter-spacing:-1.5px"></div>`);
  const secSub = add(`<div class="ab mu" style="left:${RX + 132}px;top:${TY + 214}px;font-size:12px;line-height:1.55"></div>`);

  // ------------------------------------------------------------ callouts, pointer
  const svg = add(`<svg class="ab" style="left:0;top:0" width="1600" height="900"></svg>`);
  const calls = [];
  const callEl = () => {
    const n = add(`<div class="call"><b></b><span></span></div>`);
    calls.push(n);
    return n;
  };
  const ring = add(`<div class="ring"></div>`);
  const cursor = add(`<svg class="ab" width="30" height="34" style="left:0;top:0;filter:drop-shadow(0 2px 3px rgba(0,0,0,.25))"><path d="M3 2 L3 26 L9.5 20 L14 30.5 L18.5 28.5 L14 18.5 L23 18.5 Z" fill="#fff" stroke="${C.ink}" stroke-width="1.6" stroke-linejoin="round"/></svg>`);

  const chartW = RW - 28;
  const chartH = 170;
  const cy = chartH / 2;
  const ky = (r) => cy - (r / (2.5 * D2R)) * (chartH / 2 - 8);

  const update = (s) => {
    angBig.textContent = fmtDeg(s.e.a);
    gMark.style.left = `${gx(s.e.a)}px`;
    for (const k in chips) chips[k].classList.toggle('on', s.e.phase === k);
    palTxt.textContent = `${s.e.pallet} pallet`;
    palTxt.style.color = s.e.phase === 'lock' ? C.mute : A;
    for (const k of ['pendulum', 'escapement', 'train']) btn[k].classList.toggle('on', s.view === k);
    btn.s1.classList.toggle('on', s.speed > 0.6);
    btn.s4.classList.toggle('on', s.speed <= 0.6);
    speedTxt.textContent = s.speed > 0.6 ? 'real time' : 'quarter speed';
    const sec = s.seconds;
    secBig.textContent = String(Math.floor(sec) % 60).padStart(2, '0');
    secSub.innerHTML = `one tooth, two beats<br>6° a beat · ${s.beat} beats`;

    // the beat chart: the pendulum over the last 3 s of clock time, impulse stretches in the accent
    const T0 = s.tau - 3;
    let path = '';
    let imp = '';
    const N = 150;
    for (let i = 0; i <= N; i++) {
      const tt = T0 + (3 * i) / N;
      const x = (i / N) * (chartW - 10);
      const y = ky(pendAngle(tt));
      path += `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`;
      const n = Math.round(tt);
      const inImp = Math.abs(tt - n) <= DELTA;
      if (inImp) {
        const prevIn = i > 0 && Math.abs(T0 + (3 * (i - 1)) / N - Math.round(T0 + (3 * (i - 1)) / N)) <= DELTA;
        imp += `${prevIn ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`;
      }
    }
    const lb = ky(LIFT / 2);
    const lb2 = ky(-LIFT / 2);
    chart.innerHTML =
      `<rect x="0" y="${lb}" width="${chartW - 10}" height="${lb2 - lb}" fill="${A}" opacity=".09"/>` +
      `<line x1="0" x2="${chartW - 10}" y1="${cy}" y2="${cy}" stroke="${C.line}"/>` +
      `<path d="${path}" fill="none" stroke="${C.ink}" stroke-width="1.4"/>` +
      `<path d="${imp}" fill="none" stroke="${A}" stroke-width="3.2" stroke-linecap="round"/>` +
      `<circle cx="${chartW - 10}" cy="${ky(s.e.a)}" r="4.5" fill="${A}"/>`;

    // callouts: a dot on the part, a leader, the label at an offset
    let lines = '';
    while (calls.length < s.callouts.length) callEl();
    calls.forEach((n, i) => {
      const c = s.callouts[i];
      if (!c || !c.at || c.o <= 0.01) {
        n.style.display = 'none';
        return;
      }
      n.style.display = '';
      n.style.opacity = c.o;
      n.firstChild.textContent = c.name;
      n.lastChild.textContent = c.sub;
      const [px, py] = c.at;
      const lx = px + c.dx;
      const ly = py + c.dy;
      const right = c.dx < 0;
      n.style.left = right ? '' : `${lx}px`;
      n.style.right = right ? `${1600 - lx}px` : '';
      n.style.top = `${ly - 24}px`;
      n.style.borderLeft = right ? 'none' : `2px solid ${A}`;
      n.style.borderRight = right ? `2px solid ${A}` : 'none';
      n.style.textAlign = right ? 'right' : 'left';
      const k = Math.min(1, c.o * 1.4);
      const ex = px + (lx - px) * k;
      const ey = py + (ly - py) * k;
      lines += `<g opacity="${c.o}"><line x1="${px}" y1="${py}" x2="${ex}" y2="${ey}" stroke="${C.ink}" stroke-width="1"/><circle cx="${px}" cy="${py}" r="4" fill="none" stroke="${A}" stroke-width="2"/><circle cx="${px}" cy="${py}" r="1.6" fill="${A}"/></g>`;
    });
    svg.innerHTML = lines;

    const cu = s.cursor;
    cursor.style.left = `${cu.x - 3}px`;
    cursor.style.top = `${cu.y - 2}px`;
    cursor.style.transform = cu.press ? 'scale(.9)' : '';
    ring.style.left = `${cu.ringX}px`;
    ring.style.top = `${cu.ringY}px`;
    ring.style.opacity = cu.ring;
    ring.style.transform = `scale(${1.6 - 0.6 * cu.ring})`;
  };
  return {update, spots: {pendulum: centre(btn.pendulum), escapement: centre(btn.escapement), train: centre(btn.train), s1: centre(btn.s1), s4: centre(btn.s4)}};
}
