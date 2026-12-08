// @ts-nocheck
// Shot 3 — the glaze library, adapted from the skill's `deck-deal-flyin` card (demo DeckDealFlyin.tsx), 150 f → 138 f:
//   0–26  orbit around a physical pile of the 24 real tile cards on a dark brushed-graphite bench, top light on the pile
//   18–28 anticipation: the pile presses down 48 px, the top card pulls back 30 px
//   28–~90 deal: card k leaves at 28 + 3.6k − 0.07k(k−1) (gaps shrink from 3.6 f to ~0.5 f), 8 f dive with an arc
//         and 1.06 peak scale, 4 f overshoot settle, 2 f press; a blurred ghost trails each card
//   30–58 a soft light opens from the pile across the page board · 54–100 the camera chases the deal, rises and
//         tilts into a runway view of the full board · 100–138 hold (1.5 % creep) with the sign-off lower left
// Board = the real capture of Saggar's Glaze tests page with the tiles hidden (glazes-empty.png); cards = real cutouts.
import React from 'react';
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, Easing } from 'remotion';
import layout from './live-layout.json';
import { PagePlane } from './Cam';
import { C, EASE, FONT, Mark, Grain, clamp, ramp } from './lib';

export const DEAL_DURATION = 138;
const PAGE_H = layout.glazes.pageH;
const TILES = layout.glazes.cutouts;
const BOARD = { x: 420, w: 1328 };
const CW = TILES[0].w, CH = TILES[0].h;
const PILE = { x: 1810, y: 230 };
const PILE_CX = PILE.x + CW / 2, PILE_CY = PILE.y + CH / 2;
const N = TILES.length, STEP = 3, START = 28;
const ANT = { from: 18, to: 28, down: 48, pull: 30 };

// deck-deal-flyin: 24 real tile cutouts dealt into the page grid
const grid = TILES.map((c, k) => ({
  ...c,
  cue: START + 3.6 * k - 0.07 * k * (k - 1),
  px: PILE.x + (((k * 7) % 9) - 4) * 2,
  py: PILE.y + (((k * 5) % 7) - 3) * 2,
  pr: ((k * 11) % 7) - 3,
  pz: (N - k) * STEP,
}));
const DIVE = Easing.bezier(0.3, 0, 0.2, 1);
const SETTLE = Easing.bezier(0.3, 0, 0.25, 1.15);

type Cam = { cx: number; cy: number; zoom: number; rotX: number; rotY: number; rotZ: number; persp: number; sx: number };
const A: (Cam & { frame: number })[] = [
  { frame: 0, cx: PILE_CX - 40, cy: PILE_CY + 60, zoom: 1.9, rotX: 48, rotY: -30, rotZ: 9, persp: 1100, sx: 0 },
  { frame: 26, cx: PILE_CX + 20, cy: PILE_CY + 40, zoom: 1.8, rotX: 42, rotY: 24, rotZ: -6, persp: 1100, sx: 0 },
  { frame: 54, cx: 1180, cy: 640, zoom: 0.8, rotX: 22, rotY: 0, rotZ: 2, persp: 1700, sx: 0 },
  { frame: 76, cx: 1100, cy: 1200, zoom: 0.6, rotX: 38, rotY: -4, rotZ: -10, persp: 2500, sx: 120 },
  { frame: 100, cx: 1084, cy: 1420, zoom: 0.54, rotX: 50, rotY: -6, rotZ: -24, persp: 3300, sx: 300 },
  { frame: 138, cx: 1084, cy: 1430, zoom: 0.548, rotX: 50, rotY: -6, rotZ: -24, persp: 3300, sx: 300 },
];
const P: (keyof Cam)[] = ['cx', 'cy', 'zoom', 'rotX', 'rotY', 'rotZ', 'persp', 'sx'];
// monotone cubic Hermite per parameter: velocity is continuous through every anchor
const hermite = (xs: number[], ys: number[]) => {
  const n = xs.length;
  const d = xs.slice(0, -1).map((x, i) => (ys[i + 1] - ys[i]) / (xs[i + 1] - x));
  const m = xs.map((_, i) => (i === 0 ? d[0] : i === n - 1 ? 0 : d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2));
  for (let i = 0; i < n - 1; i++) {
    if (d[i] === 0) { m[i] = 0; m[i + 1] = 0; continue; }
    const a = m[i] / d[i], b = m[i + 1] / d[i], h = a * a + b * b;
    if (h > 9) { const k = 3 / Math.sqrt(h); m[i] = k * a * d[i]; m[i + 1] = k * b * d[i]; }
  }
  return (x: number) => {
    if (x <= xs[0]) return ys[0];
    if (x >= xs[n - 1]) return ys[n - 1];
    let i = 0; while (i < n - 2 && x > xs[i + 1]) i++;
    const h = xs[i + 1] - xs[i], t = (x - xs[i]) / h, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * ys[i] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * ys[i + 1] + (t3 - t2) * h * m[i + 1];
  };
};
const CURVES = Object.fromEntries(P.map((p) => [p, hermite(A.map((k) => k.frame), A.map((k) => k[p]))])) as Record<keyof Cam, (x: number) => number>;
const camAt = (f: number) => Object.fromEntries(P.map((p) => [p, CURVES[p](f)])) as Cam;

const BRUSH = `url("data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' width='640' height='640'><filter id='b' x='0' y='0' width='100%' height='100%' color-interpolation-filters='sRGB'><feTurbulence type='fractalNoise' baseFrequency='0.0018 0.62' numOctaves='3' seed='11' stitchTiles='stitch'/><feColorMatrix type='matrix' values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0.26 0.26 0.26 0 -0.36'/></filter><rect width='100%' height='100%' filter='url(#b)'/></svg>`,
)}")`;
const T = 4000;

export const Deal: React.FC = () => {
  const f = useCurrentFrame();
  const cam = camAt(f);
  const lightUp = interpolate(f, [30, 58], [0, 1], { ...clamp, easing: Easing.bezier(0.5, 0, 0.6, 1) });
  const holeR = 4200 * lightUp, feather = 600 + 1000 * lightUp;
  const fog = ramp(f, 72, 32, EASE.smooth);
  const antT = interpolate(f, [ANT.from, ANT.to], [0, 1], { ...clamp, easing: Easing.out(Easing.quad) });
  const landedN = grid.filter((c) => f >= c.cue + 8).length;
  const statIn = ramp(f, 80, 12, EASE.out);
  const w1 = ramp(f, 92, 16, EASE.out), w2 = ramp(f, 98, 16, EASE.out);

  const table = [
    `radial-gradient(${1100 + 1400 * lightUp}px ${800 + 1600 * lightUp}px at ${T + PILE_CX - 700 * lightUp}px ${T + PILE_CY + 700 * lightUp}px, rgba(240,226,210,${0.2 - 0.08 * lightUp}), rgba(220,206,190,0.05) 45%, transparent 70%)`,
    `linear-gradient(104deg, transparent ${T + PILE_CX - 1600}px, rgba(236,226,214,0.06) ${T + PILE_CX - 500}px, rgba(246,238,228,0.1) ${T + PILE_CX}px, rgba(236,226,214,0.04) ${T + PILE_CX + 600}px, transparent ${T + PILE_CX + 1800}px)`,
    `${BRUSH} 0 0 / 640px 640px repeat`,
    'linear-gradient(115deg, #1c1a18 0%, #262321 30%, #191715 56%, #22201d 80%, #151312 100%)',
  ].join(', ');

  return (
    <AbsoluteFill style={{ background: C.stage, overflow: 'hidden' }}>
      <PagePlane cam={cam} height={PAGE_H} shiftX={cam.sx}>
        <div style={{ position: 'absolute', left: -T, top: -T, width: 1920 + 2 * T, height: PAGE_H + 2 * T, background: table,
          WebkitMaskImage: `radial-gradient(ellipse 2600px 3400px at ${T + 1000}px ${T + PAGE_H / 2}px, #000 40%, transparent 100%)`,
          maskImage: `radial-gradient(ellipse 2600px 3400px at ${T + 1000}px ${T + PAGE_H / 2}px, #000 40%, transparent 100%)` }} />
        <div style={{ position: 'absolute', left: BOARD.x, top: 0, width: BOARD.w, height: PAGE_H, overflow: 'hidden', borderRadius: 18, background: C.paper,
          boxShadow: '0 0 0 1px rgba(255,255,255,0.08), 0 60px 160px rgba(0,0,0,0.7), 0 12px 40px rgba(0,0,0,0.5)' }}>
          <Img src={staticFile('textures/live/glazes-empty.png')} style={{ position: 'absolute', left: -BOARD.x, top: 0, width: 1920, height: PAGE_H }} />
          {lightUp < 1 && (
            <div style={{ position: 'absolute', inset: 0, background: 'rgba(16,14,12,0.88)',
              WebkitMaskImage: lightUp > 0 ? `radial-gradient(circle at ${PILE_CX - BOARD.x}px ${PILE_CY}px, transparent ${holeR.toFixed(0)}px, #000 ${(holeR + feather).toFixed(0)}px)` : undefined,
              maskImage: lightUp > 0 ? `radial-gradient(circle at ${PILE_CX - BOARD.x}px ${PILE_CY}px, transparent ${holeR.toFixed(0)}px, #000 ${(holeR + feather).toFixed(0)}px)` : undefined }} />
          )}
        </div>
        {grid.map((c, i) => {
          const dive = interpolate(f, [c.cue, c.cue + 8], [0, 1], { ...clamp, easing: DIVE });
          const settle = interpolate(f, [c.cue + 8, c.cue + 12], [0, 1], { ...clamp, easing: SETTLE });
          const dx = (c.px - c.x) * (1 - dive), dy = (c.py - c.y) * (1 - dive);
          const rot = c.pr * (1 - dive);
          const zDive = interpolate(dive, [0, 1], [c.pz, 40]) + Math.sin(dive * Math.PI) * 110;
          const z = f < c.cue ? c.pz : zDive * (1 - settle);
          const press = interpolate(f, [c.cue + 10, c.cue + 11, c.cue + 12], [1, 0.996, 1], clamp);
          const scale = (1 + Math.sin(dive * Math.PI) * 0.06) * press;
          const isLanded = f >= c.cue + 12, inPile = f < c.cue;
          const antDy = inPile ? ANT.down * antT : 0;
          const antPull = i === 0 && inPile ? ANT.pull * antT : 0;
          const transform = isLanded ? 'translate3d(0px,0px,0px)'
            : inPile ? `translate3d(${c.px - c.x - antPull}px, ${c.py - c.y + antDy}px, ${c.pz}px) rotateZ(${c.pr}deg)`
            : `translate3d(${dx}px, ${dy}px, ${z}px) rotateZ(${rot}deg) scale(${scale})`;
          const lag = interpolate(f, [c.cue + 8, c.cue + 15], [0, 1], { ...clamp, easing: EASE.out });
          const shadow = isLanded ? `0 ${(2 + 14 * (1 - lag)).toFixed(1)}px ${(6 + 30 * (1 - lag)).toFixed(1)}px rgba(40,30,20,${(0.1 + 0.12 * (1 - lag)).toFixed(3)})`
            : inPile ? (i === N - 1 ? '0 1px 3px rgba(0,0,0,.4), 0 26px 60px rgba(0,0,0,0.75)' : '0 1px 2px rgba(0,0,0,.35)')
            : `0 ${36 - 24 * settle}px ${70 - 50 * settle}px rgba(0,0,0,${(0.45 - 0.25 * settle).toFixed(3)})`;
          const ghost = dive > 0.02 && dive < 0.98;
          const dist = Math.hypot(c.x + c.w / 2 - PILE_CX, c.y + c.h / 2 - PILE_CY);
          const darkHere = Math.min(1, Math.max(0, (dist - holeR) / feather)) * 0.88 * (lightUp < 1 ? 1 : 0);
          const shade = inPile ? 0.08 * (1 - lightUp) : dive > 0.6 ? darkHere * Math.min(1, (dive - 0.6) / 0.4) : 0;
          const src = staticFile(`textures/live/${c.file}`);
          return (
            <div key={c.file} style={{ transformStyle: 'preserve-3d' }}>
              {ghost ? (
                <div style={{ position: 'absolute', left: c.x, top: c.y, width: c.w, height: c.h, transform: `translate3d(${dx + (c.px - c.x) * 0.06}px, ${dy + (c.py - c.y) * 0.06}px, ${z}px) rotateZ(${rot}deg) scale(${scale})`, opacity: 0.28 * (1 - dive), filter: 'blur(7px)', borderRadius: 14, overflow: 'hidden' }}>
                  <Img src={src} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />
                </div>
              ) : null}
              <div style={{ position: 'absolute', left: c.x, top: c.y, width: c.w, height: c.h, transform, boxShadow: shadow, borderRadius: 14, overflow: 'hidden' }}>
                <Img src={src} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />
                {shade > 0.005 && <div style={{ position: 'absolute', inset: 0, background: `rgba(12,10,9,${shade.toFixed(3)})` }} />}
              </div>
            </div>
          );
        })}
        {fog > 0 && (
          <div style={{ position: 'absolute', left: BOARD.x - 2, top: -2, width: BOARD.w + 4, height: PAGE_H + 4, borderRadius: 18, transform: 'translateZ(1px)',
            background: `linear-gradient(180deg, rgba(14,12,10,${(0.6 * fog).toFixed(3)}) 0%, rgba(14,12,10,${(0.28 * fog).toFixed(3)}) 35%, rgba(14,12,10,0) 70%)` }} />
        )}
      </PagePlane>
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse 75% 75% at 58% 46%, transparent 45%, rgba(6,5,4,0.55) 100%)' }} />
      <AbsoluteFill style={{ background: `linear-gradient(90deg, rgba(10,9,8,${(0.55 * statIn).toFixed(3)}) 0%, rgba(10,9,8,0) 42%)` }} />

      {/* sign-off, lower left: count line ticks with the cards that have landed, then the wordmark */}
      <div style={{ position: 'absolute', left: 124, top: 636, display: 'flex', alignItems: 'center', gap: 16, opacity: statIn, fontFamily: FONT.mono, fontWeight: 500, fontSize: 30, letterSpacing: '0.14em', color: C.bone2 }}>
        <span style={{ color: C.bone, fontVariantNumeric: 'tabular-nums', minWidth: '2.2ch' }}>{String(landedN).padStart(2, '0')}</span>GLAZE TESTS · Δ6 &amp; Δ10
      </div>
      <div style={{ position: 'absolute', left: 116, top: 700, display: 'flex', alignItems: 'center', gap: 26 }}>
        <div style={{ opacity: w1, transform: `translateY(${(1 - w1) * 30}px)`, filter: w1 < 1 ? `blur(${((1 - w1) * 8).toFixed(2)}px)` : undefined }}>
          <Mark size={118} ink={C.bone} />
        </div>
        <div style={{ fontFamily: FONT.sans, fontSize: 150, fontWeight: 720, letterSpacing: '-0.045em', color: C.bone, lineHeight: 1, opacity: w2, transform: `translateY(${(1 - w2) * 30}px)`, filter: w2 < 1 ? `blur(${((1 - w2) * 8).toFixed(2)}px)` : undefined }}>saggar</div>
      </div>
      <Grain opacity={0.035} />
    </AbsoluteFill>
  );
};
