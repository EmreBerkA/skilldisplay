// @ts-nocheck: the site's `astro check` covers the whole repo, where Remotion is not installed. Type-check in the OpenMontage project (see README).
import React from "react";
import {
  AbsoluteFill,
  Audio,
  CalculateMetadataFunction,
  Easing,
  interpolate,
  random,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";

// The Waggle Dance — hand-authored atelier composition (see art-direction.md).
// Every state is a pure function of the frame. Layout in 1920x1080 units.

export interface Segment {
  id: string;
  text: string;
  start: number; // seconds
  duration: number; // seconds (measured from the narration wav)
  audio: string; // file in public/
}

export interface SceneProps {
  fps: number;
  durationSeconds: number;
  segments: Segment[];
}

const C = {
  ground: "#141311",
  field: "#1b1915",
  cream: "#eee3c8",
  honey: "#e9a23b",
  sun: "#f6efd9",
  muted: "#9d978a",
};

const SERIF = "WD Instrument Serif";
const SANS = "WD Atkinson";

const fontCss = `
@font-face { font-family: '${SERIF}'; src: url('${staticFile("instrument-serif-latin-400-normal.woff2")}') format('woff2'); font-style: normal; }
@font-face { font-family: '${SERIF}'; src: url('${staticFile("instrument-serif-latin-400-italic.woff2")}') format('woff2'); font-style: italic; }
@font-face { font-family: '${SANS}'; src: url('${staticFile("atkinson-hyperlegible-next-latin-400-normal.woff2")}') format('woff2'); font-weight: 400; }
@font-face { font-family: '${SANS}'; src: url('${staticFile("atkinson-hyperlegible-next-latin-600-normal.woff2")}') format('woff2'); font-weight: 600; }
`;

// ---------- easing helpers ----------
const settle = Easing.bezier(0.16, 1, 0.3, 1);
const inOut = Easing.bezier(0.65, 0, 0.35, 1);
const outCubic = Easing.out(Easing.cubic);
const ramp = (t: number, a: number, b: number, e: (x: number) => number = settle) =>
  interpolate(t, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
const mix = (a: number, b: number, k: number) => a + (b - a) * k;

type V = { x: number; y: number };
const v = (x: number, y: number): V => ({ x, y });
const add = (a: V, b: V, k = 1): V => v(a.x + b.x * k, a.y + b.y * k);
const dirDeg = (deg: number): V => v(Math.sin((deg * Math.PI) / 180), -Math.cos((deg * Math.PI) / 180));
const bez = (p0: V, p1: V, p2: V, p3: V, t: number): V => {
  const u = 1 - t;
  return v(
    u * u * u * p0.x + 3 * u * u * t * p1.x + 3 * u * t * t * p2.x + t * t * t * p3.x,
    u * u * u * p0.y + 3 * u * u * t * p1.y + 3 * u * t * t * p2.y + t * t * t * p3.y,
  );
};

// ---------- scene timing (seconds) ----------
const S1 = 0;
const S2 = 3.2;
const S3 = 6.67;
const S4 = 9.6;

// ---------- the dance geometry (scenes 1 and 2 share one world) ----------
const ANGLE = 40; // degrees clockwise from straight up
const U = dirDeg(ANGLE); // run direction
const N = v(-U.y, U.x); // perpendicular, to the right of the run... (cos, sin)
const CENTER = v(1010, 610);
const RUN = 300;
const A = add(CENTER, U, -RUN / 2); // run start
const B = add(CENTER, U, RUN / 2); // run end
const UP = v(0, -1);
const SUN = add(A, UP, 430);
const FLOWERS = add(A, U, 640);

const RUN_T = 0.65;
const LOOP_T = 0.5;
const CYCLE = 2 * (RUN_T + LOOP_T);
const DANCE_START = 0.15;

// Position of the dancer at dance time d (seconds), plus whether she is waggling.
const dancer = (d: number): { p: V; heading: number; waggling: boolean } => {
  const c = ((d % CYCLE) + CYCLE) % CYCLE;
  const side = c < RUN_T + LOOP_T ? 1 : -1;
  const k = c < RUN_T + LOOP_T ? c : c - (RUN_T + LOOP_T);
  if (k < RUN_T) {
    const s = k / RUN_T;
    const base = add(A, U, RUN * s);
    const wag = Math.sin(s * Math.PI * 2 * 7) * 9 * Math.sin(Math.PI * s);
    return { p: add(base, N, wag), heading: ANGLE + Math.cos(s * Math.PI * 2 * 7) * 14, waggling: true };
  }
  const s = inOut((k - RUN_T) / LOOP_T);
  const bulge = 230 * side;
  const p0 = B;
  const p1 = add(add(B, N, bulge), U, 70);
  const p2 = add(add(A, N, bulge), U, -70);
  const p3 = A;
  const p = bez(p0, p1, p2, p3, s);
  const q = bez(p0, p1, p2, p3, Math.min(1, s + 0.02));
  const heading = (Math.atan2(q.x - p.x, -(q.y - p.y)) * 180) / Math.PI;
  return { p, heading, waggling: false };
};

// ---------- small pieces ----------
const Grain: React.FC<{ frame: number }> = ({ frame }) => (
  <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: 0.07, mixBlendMode: "overlay" }}>
    <filter id="grain">
      <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={Math.floor(frame / 4)} stitchTiles="stitch" />
      <feColorMatrix type="saturate" values="0" />
    </filter>
    <rect width="1920" height="1080" filter="url(#grain)" />
  </svg>
);

const Chapter: React.FC<{ n: string; label: string; o: number }> = ({ n, label, o }) => (
  <div
    style={{
      position: "absolute",
      left: 120,
      top: 92,
      opacity: o,
      fontFamily: SERIF,
      fontStyle: "italic",
      fontSize: 42,
      color: C.muted,
      letterSpacing: 0.5,
      transform: `translateY(${(1 - o) * 10}px)`,
    }}
  >
    <span style={{ color: C.honey, marginRight: 14 }}>{n}</span>
    {label}
  </div>
);

const Captions: React.FC<{ t: number; segments: Segment[] }> = ({ t, segments }) => {
  const seg = segments.find((s) => t >= s.start - 0.12 && t <= s.start + s.duration + 0.3);
  if (!seg) return null;
  const o = Math.min(ramp(t, seg.start - 0.12, seg.start + 0.08, outCubic), 1 - ramp(t, seg.start + seg.duration + 0.1, seg.start + seg.duration + 0.3, outCubic));
  const words = seg.text.split(" ");
  // word timing: spread the measured duration over the words by length (+1 per word for the gap)
  const weights = words.map((w) => w.replace(/[^\w']/g, "").length + 1.6);
  const total = weights.reduce((a, b) => a + b, 0);
  let acc = 0;
  return (
    <div
      style={{
        position: "absolute",
        left: 120,
        bottom: 84,
        maxWidth: 1180,
        fontFamily: SANS,
        fontWeight: 400,
        fontSize: 44,
        lineHeight: 1.25,
        color: C.cream,
        opacity: o,
      }}
    >
      {words.map((w, i) => {
        const ws = seg.start + (acc / total) * seg.duration;
        acc += weights[i];
        const on = ramp(t, ws - 0.04, ws + 0.1, outCubic);
        return (
          <span key={i} style={{ opacity: 0.32 + 0.68 * on }}>
            {w}
            {i < words.length - 1 ? " " : ""}
          </span>
        );
      })}
    </div>
  );
};

// ---------- scene 1+2 world: comb, dancer, direction diagram ----------
const combCells = (() => {
  const r = 44;
  const w = r * 1.5;
  const h = r * Math.sqrt(3);
  const cells: { x: number; y: number; fill: number; light: number }[] = [];
  for (let col = -3; col < 32; col++) {
    for (let row = -3; row < 13; row++) {
      const x = col * w;
      const y = row * h + (col % 2 === 0 ? 0 : h / 2);
      const d = Math.hypot(x - 1420, y - 80);
      const light = Math.max(0, 1 - d / 1600);
      const seed = random(`cell-${col}-${row}`);
      const fill = seed > 0.48 ? 0.25 + 0.75 * random(`fill-${col}-${row}`) : 0;
      cells.push({ x, y, fill, light });
    }
  }
  return { cells, r };
})();

const hexPath = (cx: number, cy: number, r: number) => {
  let d = "";
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 3) * i;
    d += `${i === 0 ? "M" : "L"}${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`;
  }
  return d + "Z";
};

const Bee: React.FC<{ p: V; heading: number; t: number; o: number }> = ({ p, heading, t, o }) => {
  const flutter = 0.75 + 0.25 * Math.sin(t * 60);
  return (
    <g transform={`translate(${p.x},${p.y}) rotate(${heading}) scale(2.1)`} opacity={o}>
      <ellipse cx={-7} cy={2} rx={7} ry={16 * flutter} fill={C.sun} opacity={0.16} transform="rotate(-28)" />
      <ellipse cx={7} cy={2} rx={7} ry={16 * flutter} fill={C.sun} opacity={0.16} transform="rotate(28)" />
      <ellipse cx={0} cy={10} rx={8.5} ry={14} fill={C.honey} />
      <path d="M-8,6 Q0,9 8,6 M-8.4,12 Q0,15 8.4,12 M-7,18 Q0,21 7,18" stroke="#2a1d0c" strokeWidth={2.6} fill="none" />
      <ellipse cx={0} cy={-6} rx={6.5} ry={6} fill="#3a2a12" />
      <circle cx={0} cy={-14} r={4.6} fill="#2a1d0c" />
    </g>
  );
};

const HiveWorld: React.FC<{ t: number }> = ({ t }) => {
  // camera: slow push in the comb, then an eased pull back to reveal the sky
  const push = ramp(t, 0, S2 + 0.2, Easing.inOut(Easing.sin));
  const pull = ramp(t, S2 + 0.9, S2 + 3.1, inOut);
  const scale = mix(1.0, 1.075, push) - 0.11 * pull;
  const focus = v(mix(CENTER.x, CENTER.x, push), mix(CENTER.y, CENTER.y - 120, pull));
  const tx = 960 - focus.x * scale;
  const ty = 540 - focus.y * scale + 0 * pull;

  const s2 = t - S2;
  const combO = 1 - 0.7 * ramp(s2, 0, 0.45) - 0.3 * ramp(s2, 1.4, 2.3, inOut);
  const beeO = 1 - ramp(s2, -0.05, 0.3, outCubic);
  const sky = ramp(s2, 1.4, 2.4, inOut);

  // dancer + trail
  const d = Math.max(0, t - DANCE_START);
  const now = dancer(d);
  const trail: React.ReactNode[] = [];
  const span = 1.5;
  const step = 1 / 90;
  for (let a = Math.max(0, d - span); a < d - step / 2; a += step) {
    const p0 = dancer(a).p;
    const p1 = dancer(Math.min(d, a + step)).p;
    const age = (d - a) / span;
    const isRun = dancer(a).waggling;
    trail.push(
      <line
        key={a.toFixed(4)}
        x1={p0.x}
        y1={p0.y}
        x2={p1.x}
        y2={p1.y}
        stroke={C.honey}
        strokeWidth={isRun ? 4 : 2.2}
        strokeLinecap="round"
        opacity={(1 - age) * (isRun ? 0.95 : 0.45) * beeO}
      />,
    );
  }

  // scene 2 diagram
  const runO = ramp(s2, -0.15, 0.3, outCubic);
  const upLen = mix(0, 300, ramp(s2, 0.25, 0.95)) + 110 * ramp(s2, 1.55, 2.3, inOut);
  const arcK = ramp(s2, 0.65, 1.35);
  const arcR = 128;
  const arcEnd = dirDeg(ANGLE * arcK);
  const arcPath = `M${A.x},${A.y - arcR} A${arcR},${arcR} 0 0 1 ${A.x + arcEnd.x * arcR},${A.y + arcEnd.y * arcR}`;
  const degO = ramp(s2, 1.0, 1.5);
  const lab = add(A, dirDeg(ANGLE / 2), 205);
  const upO = ramp(s2, 0.6, 1.0) * (1 - ramp(s2, 1.6, 1.95));
  const sunO = ramp(s2, 1.75, 2.35);
  const ext = ramp(s2, 1.95, 2.95, inOut);
  const runEnd = add(A, U, mix(RUN, 640, ext));
  const flowersO = ramp(s2, 2.6, 3.2);

  const flowerDots = Array.from({ length: 16 }, (_, i) => {
    const a = random(`fa${i}`) * Math.PI * 2;
    const r = 8 + 46 * Math.sqrt(random(`fr${i}`));
    return { x: FLOWERS.x + Math.cos(a) * r, y: FLOWERS.y + Math.sin(a) * r * 0.8, s: 4.5 + 5 * random(`fs${i}`), h: random(`fh${i}`) > 0.6 };
  });

  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <radialGradient id="lamp" cx="1420" cy="80" r="1700" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={C.ground} stopOpacity="0" />
          <stop offset="0.55" stopColor={C.ground} stopOpacity="0.55" />
          <stop offset="1" stopColor={C.ground} stopOpacity="0.95" />
        </radialGradient>
        <radialGradient id="sunglow" cx={SUN.x} cy={SUN.y} r="900" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={C.sun} stopOpacity="0.22" />
          <stop offset="0.25" stopColor={C.honey} stopOpacity="0.07" />
          <stop offset="1" stopColor={C.ground} stopOpacity="0" />
        </radialGradient>
        <radialGradient id="warm" cx="1380" cy="120" r="1000" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={C.honey} stopOpacity="0.14" />
          <stop offset="1" stopColor={C.honey} stopOpacity="0" />
        </radialGradient>
      </defs>
      <g transform={`translate(${tx},${ty}) scale(${scale})`}>
        {/* the comb */}
        <g opacity={combO}>
          {combCells.cells.map((c, i) => (
            <g key={i}>
              {c.fill > 0 && <path d={hexPath(c.x, c.y, combCells.r - 7)} fill={C.honey} opacity={c.fill * (0.08 + 0.42 * c.light)} />}
              <path d={hexPath(c.x, c.y, combCells.r - 3)} fill="none" stroke={C.cream} strokeWidth={2.2} opacity={0.05 + 0.2 * c.light} />
            </g>
          ))}
        </g>
        <rect x={-600} y={-600} width={3200} height={2400} fill="url(#lamp)" opacity={combO} />
        <rect x={-600} y={-600} width={3200} height={2400} fill="url(#warm)" opacity={combO} />
        {/* sky, under the diagram */}
        <rect x={-600} y={-600} width={3200} height={2400} fill="url(#sunglow)" opacity={sky} />

        {trail}
        {beeO > 0 && <Bee p={now.p} heading={now.heading} t={t} o={beeO} />}

        {/* direction diagram */}
        <line x1={A.x} y1={A.y} x2={A.x} y2={A.y - upLen} stroke={C.cream} strokeWidth={2.4} strokeDasharray="10 12" opacity={0.8 * runO} />
        <path d={arcPath} fill="none" stroke={C.cream} strokeWidth={2.4} opacity={arcK > 0 ? 0.85 : 0} />
        <line x1={A.x} y1={A.y} x2={runEnd.x} y2={runEnd.y} stroke={C.honey} strokeWidth={5} strokeLinecap="round" opacity={runO} />
        <circle cx={A.x} cy={A.y} r={7} fill={C.honey} opacity={runO} />
        <circle cx={SUN.x} cy={SUN.y} r={mix(10, 30, sunO)} fill={C.sun} opacity={sunO} />
        <circle cx={SUN.x} cy={SUN.y} r={mix(20, 52, sunO)} fill="none" stroke={C.sun} strokeWidth={1.5} opacity={0.35 * sunO} />
        <g opacity={flowersO}>
          {flowerDots.map((f, i) => (
            <circle key={i} cx={f.x} cy={f.y} r={f.s * mix(0.4, 1, ramp(t - S2, 2.6 + i * 0.02, 3.2 + i * 0.02))} fill={f.h ? C.honey : C.cream} opacity={f.h ? 0.95 : 0.8} />
          ))}
        </g>
        {/* labels live in world space so they ride with the camera */}
        <text x={lab.x + 6} y={lab.y + 8} fontFamily={SERIF} fontStyle="italic" fontSize={70} fill={C.honey} opacity={degO}>
          40°
        </text>
        <text x={A.x - 22} y={A.y - 318} textAnchor="end" fontFamily={SANS} fontSize={30} fill={C.muted} opacity={upO}>
          straight up
        </text>
        <text x={SUN.x - 64} y={SUN.y + 11} textAnchor="end" fontFamily={SANS} fontSize={32} fill={C.cream} opacity={sunO}>
          the sun
        </text>
        <text x={FLOWERS.x + 72} y={FLOWERS.y + 11} fontFamily={SANS} fontSize={32} fill={C.cream} opacity={flowersO}>
          the flowers
        </text>
      </g>
    </svg>
  );
};

// ---------- scene 3: distance ----------
const Distance: React.FC<{ t: number }> = ({ t }) => {
  const s = t - S3;
  const x0 = 180;
  const pxPerS = 520;
  const runS = 1.4;
  const y0 = 520;
  const prog = ramp(s, 0.25, 1.85, Easing.linear);
  const rulerO = ramp(s, 0.0, 0.45);
  let d = "";
  const n = 260;
  for (let i = 0; i <= n; i++) {
    const k = (i / n) * prog;
    const x = x0 + k * runS * pxPerS;
    const env = Math.min(1, k * runS * 8, (1 - k) * runS * 8 + (1 - prog) * 10);
    const y = y0 + Math.sin(k * runS * Math.PI * 2 * 13) * 54 * Math.max(0, env);
    d += `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
  }
  const headX = x0 + prog * runS * pxPerS;
  const value = (Math.floor(prog * 14 + 1e-6) / 10).toFixed(1);
  const kmO = ramp(s, 1.95, 2.45);
  const ticks = Array.from({ length: 21 }, (_, i) => i);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <line x1={x0} y1={y0} x2={x0 + 2 * pxPerS * rulerO} y2={y0} stroke={C.cream} strokeWidth={1.2} opacity={0.18} />
        <path d={d} fill="none" stroke={C.honey} strokeWidth={3.4} strokeLinejoin="round" strokeLinecap="round" />
        {prog > 0 && prog < 1 && <circle cx={headX} cy={y0} r={8} fill={C.honey} />}
        <g opacity={rulerO}>
          {ticks.map((i) => {
            const major = i % 10 === 0;
            const x = x0 + i * 0.1 * pxPerS;
            return <line key={i} x1={x} y1={690} x2={x} y2={major ? 718 : 704} stroke={C.cream} strokeWidth={major ? 2 : 1.4} opacity={major ? 0.75 : 0.35} />;
          })}
          <line x1={x0} y1={690} x2={x0 + 2 * pxPerS} y2={690} stroke={C.cream} strokeWidth={1.4} opacity={0.35} />
          {[0, 1, 2].map((sec) => (
            <text key={sec} x={x0 + sec * pxPerS} y={760} textAnchor="middle" fontFamily={SANS} fontSize={28} fill={C.muted}>
              {sec} s
            </text>
          ))}
        </g>
        {/* bracket over the run once it is measured */}
        <g opacity={ramp(s, 1.85, 2.2)}>
          <path d={`M${x0},${y0 - 96} L${x0},${y0 - 110} L${x0 + runS * pxPerS},${y0 - 110} L${x0 + runS * pxPerS},${y0 - 96}`} fill="none" stroke={C.cream} strokeWidth={1.8} opacity={0.6} />
        </g>
      </svg>
      <div style={{ position: "absolute", left: 1330, top: 300, fontFamily: SERIF, color: C.cream, opacity: ramp(s, 0.15, 0.5) }}>
        <div style={{ fontSize: 236, lineHeight: 1, fontVariantNumeric: "tabular-nums", letterSpacing: -2 }}>
          {value}
          <span style={{ fontSize: 120, fontStyle: "italic", color: C.muted, marginLeft: 14 }}>s</span>
        </div>
        <div
          style={{
            marginTop: 26,
            fontSize: 100,
            lineHeight: 1,
            color: C.honey,
            opacity: kmO,
            transform: `translateY(${(1 - kmO) * 18}px)`,
          }}
        >
          ≈ 1.4 <span style={{ fontStyle: "italic" }}>km</span>
        </div>
      </div>
    </>
  );
};

// ---------- scene 4: the map ----------
const HIVE = v(600, 900);
const SUN_BEARING = -10;
const FLIGHT = dirDeg(SUN_BEARING + ANGLE);
const MAP_KM = 540; // px per km
const PATCH = add(HIVE, FLIGHT, 1.4 * MAP_KM);

const contours = (() => {
  const hills = [
    { x: 1500, y: 260, n: 9, s: 70 },
    { x: 760, y: 980, n: 7, s: 64 },
    { x: 1820, y: 900, n: 6, s: 72 },
  ];
  const paths: string[] = [];
  hills.forEach((h, hi) => {
    for (let k = 1; k <= h.n; k++) {
      let d = "";
      for (let i = 0; i <= 96; i++) {
        const a = (i / 96) * Math.PI * 2;
        const wob = 1 + 0.12 * Math.sin(3 * a + hi + k * 0.4) + 0.07 * Math.sin(5 * a + hi * 2 + k * 0.7);
        const r = k * h.s * wob;
        d += `${i === 0 ? "M" : "L"}${(h.x + Math.cos(a) * r * 1.35).toFixed(1)},${(h.y + Math.sin(a) * r).toFixed(1)}`;
      }
      paths.push(d + "Z");
    }
  });
  return paths;
})();

const MapScene: React.FC<{ t: number }> = ({ t }) => {
  const s = t - S4;
  const draw = ramp(s, 0.15, 1.0, inOut);
  const end = add(HIVE, FLIGHT, 1.4 * MAP_KM * draw);
  const sunDir = dirDeg(SUN_BEARING);
  const sunEdge = add(HIVE, sunDir, 900 / Math.cos((SUN_BEARING * Math.PI) / 180));
  const arcR = 118;
  const a0 = add(HIVE, sunDir, arcR);
  const a1 = add(HIVE, FLIGHT, arcR);
  const titleO = ramp(s, 0.55, 1.15);
  const sisters = Array.from({ length: 12 }, (_, i) => {
    const k = ramp(s, 0.55 + i * 0.075, 1.75 + i * 0.075, inOut);
    const p = add(HIVE, FLIGHT, 1.4 * MAP_KM * k * 0.96);
    const side = (random(`sis${i}`) - 0.5) * 26 * Math.sin(Math.PI * k);
    const n = v(-FLIGHT.y, FLIGHT.x);
    return { p: add(p, n, side), o: k > 0 && k < 1 ? 1 : k >= 1 ? 1 - ramp(s, 1.9, 2.0) * 0 : 0, k };
  });
  const patch = Array.from({ length: 28 }, (_, i) => {
    const a = random(`pa${i}`) * Math.PI * 2;
    const r = 10 + 70 * Math.sqrt(random(`pr${i}`));
    return { x: PATCH.x + Math.cos(a) * r * 1.3, y: PATCH.y + Math.sin(a) * r, s: 3.5 + 5 * random(`ps${i}`), h: random(`ph${i}`) > 0.55 };
  });
  return (
    <>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <radialGradient id="edge-sun" cx={sunEdge.x} cy={0} r="700" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor={C.sun} stopOpacity="0.2" />
            <stop offset="1" stopColor={C.sun} stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width={1920} height={1080} fill={C.field} />
        <g opacity={0.07 + 0.03 * ramp(s, 0, 1)}>
          {contours.map((d, i) => (
            <path key={i} d={d} fill="none" stroke={C.cream} strokeWidth={1.6} />
          ))}
        </g>
        <rect width={1920} height={1080} fill="url(#edge-sun)" opacity={ramp(s, 0.1, 0.8)} />
        {/* sun bearing */}
        <line x1={HIVE.x} y1={HIVE.y} x2={sunEdge.x} y2={sunEdge.y} stroke={C.sun} strokeWidth={2} strokeDasharray="10 12" opacity={0.55 * ramp(s, 0.0, 0.5)} />
        <circle cx={sunEdge.x} cy={0} r={34} fill={C.sun} opacity={0.9 * ramp(s, 0.1, 0.6)} />
        <path d={`M${a0.x},${a0.y} A${arcR},${arcR} 0 0 1 ${a1.x},${a1.y}`} fill="none" stroke={C.cream} strokeWidth={2} opacity={0.7 * ramp(s, 0.6, 1.0)} />
        <text x={add(HIVE, dirDeg(SUN_BEARING + ANGLE / 2), 182).x - 12} y={add(HIVE, dirDeg(SUN_BEARING + ANGLE / 2), 182).y + 14} textAnchor="middle" fontFamily={SERIF} fontStyle="italic" fontSize={44} fill={C.honey} opacity={ramp(s, 0.7, 1.1)}>
          40°
        </text>
        {/* flight line */}
        <line x1={HIVE.x} y1={HIVE.y} x2={end.x} y2={end.y} stroke={C.honey} strokeWidth={3.5} strokeLinecap="round" />
        {patch.map((f, i) => (
          <circle key={i} cx={f.x} cy={f.y} r={f.s * ramp(s, 0.75 + i * 0.012, 1.25 + i * 0.012)} fill={f.h ? C.honey : C.cream} opacity={f.h ? 0.9 : 0.7} />
        ))}
        {sisters.map((b, i) => (b.k > 0 ? <circle key={i} cx={b.p.x} cy={b.p.y} r={5.6} fill={C.honey} stroke={C.field} strokeWidth={2} /> : null))}
        {/* hive */}
        <path d={hexPath(HIVE.x, HIVE.y, 20)} fill={C.field} stroke={C.honey} strokeWidth={3} />
        <text x={HIVE.x - 36} y={HIVE.y + 10} textAnchor="end" fontFamily={SANS} fontSize={28} fill={C.muted} opacity={ramp(s, 0.1, 0.5)}>
          hive
        </text>
        <text x={PATCH.x + 104} y={PATCH.y + 10} fontFamily={SANS} fontSize={28} fill={C.muted} opacity={ramp(s, 1.0, 1.4)}>
          1.4 km
        </text>
        {/* scale bar */}
        <g opacity={ramp(s, 0.3, 0.8)}>
          <line x1={1500} y1={1000} x2={1500 + MAP_KM / 2} y2={1000} stroke={C.cream} strokeWidth={2} opacity={0.6} />
          <line x1={1500} y1={990} x2={1500} y2={1010} stroke={C.cream} strokeWidth={2} opacity={0.6} />
          <line x1={1500 + MAP_KM / 2} y1={990} x2={1500 + MAP_KM / 2} y2={1010} stroke={C.cream} strokeWidth={2} opacity={0.6} />
          <text x={1500 + MAP_KM / 4} y={976} textAnchor="middle" fontFamily={SANS} fontSize={24} fill={C.muted}>
            500 m
          </text>
        </g>
      </svg>
      <div
        style={{
          position: "absolute",
          left: 1010,
          top: 430,
          fontFamily: SERIF,
          color: C.cream,
          opacity: titleO,
          transform: `translateY(${(1 - titleO) * 26}px)`,
        }}
      >
        <div style={{ fontSize: 136, lineHeight: 0.95, letterSpacing: -1 }}>
          The Waggle
          <br />
          <span style={{ fontStyle: "italic" }}>Dance</span>
        </div>
      </div>
    </>
  );
};

// ---------- the film ----------
export const Scene: React.FC<SceneProps> = ({ fps, durationSeconds, segments }) => {
  const frame = useCurrentFrame();
  const t = frame / fps;
  const fadeIn = ramp(t, 0, 0.45, outCubic);
  const fadeOut = 1 - ramp(t, durationSeconds - 0.32, durationSeconds - 0.02, Easing.in(Easing.cubic));

  // scene changes dip through the dark: out first, then in
  const worldO = 1 - ramp(t, S3 - 0.3, S3 - 0.02, inOut);
  const distO = ramp(t, S3 - 0.04, S3 + 0.3, inOut) * (1 - ramp(t, S4 - 0.28, S4 - 0.02, inOut));
  const mapO = ramp(t, S4 - 0.04, S4 + 0.3, inOut);

  const ch = (a: number, b: number) => ramp(t, a + 0.15, a + 0.6) * (1 - ramp(t, b - 0.35, b - 0.05));

  return (
    <AbsoluteFill style={{ background: C.ground }}>
      <style>{fontCss}</style>
      <AbsoluteFill style={{ opacity: fadeIn * fadeOut }}>
        {worldO > 0 && (
          <AbsoluteFill style={{ opacity: worldO }}>
            <HiveWorld t={t} />
          </AbsoluteFill>
        )}
        {distO > 0 && (
          <AbsoluteFill style={{ opacity: distO }}>
            <Distance t={t} />
          </AbsoluteFill>
        )}
        {mapO > 0 && (
          <AbsoluteFill style={{ opacity: mapO }}>
            <MapScene t={t} />
          </AbsoluteFill>
        )}
        <Chapter n="i." label="the dance" o={ch(S1, S2)} />
        <Chapter n="ii." label="direction" o={ch(S2, S3)} />
        <Chapter n="iii." label="distance" o={ch(S3, S4)} />
        <Chapter n="iv." label="the map" o={ch(S4, durationSeconds + 1)} />
        <Captions t={t} segments={segments} />
        <Grain frame={frame} />
      </AbsoluteFill>
      {segments.map((s) => (
        <AudioAt key={s.id} src={staticFile(s.audio)} from={Math.round(s.start * fps)} />
      ))}
    </AbsoluteFill>
  );
};

const AudioAt: React.FC<{ src: string; from: number }> = ({ src, from }) => {
  // Audio placed on the timeline; Remotion mixes it into the MP4.
  return (
    <Sequence from={from}>
      <Audio src={src} />
    </Sequence>
  );
};

export const calculateMetadata: CalculateMetadataFunction<SceneProps> = async ({ props }) => ({
  durationInFrames: Math.round((props.durationSeconds ?? 11.6) * (props.fps ?? 30)),
  fps: props.fps ?? 30,
  width: 1920,
  height: 1080,
});
