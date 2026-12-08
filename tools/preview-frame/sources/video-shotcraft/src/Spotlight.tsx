// @ts-nocheck
// Shot 2 — the live firing as the hero, adapted from the skill's `spotlight-hero-card` card (demo SpotlightHeroCard.tsx),
// timings compressed from 172 f to 150 f:
//   0–6 lamp on (bright → 62 % flicker → steady) · 4–30 the pool searches 3 stations · 30 lock on the live card (+6 % pulse)
//   34–52 push to a left-side oblique close-up (rotY 34°, rotX 8°), 4x hi-res card texture crossfades in
//   50–60 card rises (overshoot) · hover bob · 62–75 / 80–98 two laps of the outline beam (fast-bright, slow-faint)
//   62–76 page-space note rises, 76–88 marker bar grows · 108–124 reseat with a landing glow · 124–150 still hold
// The page is the real capture of Saggar's Firings page (firings-full.png, 2x), the card is its real cutout.
import React from 'react';
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, Easing } from 'remotion';
import layout from './live-layout.json';
import { keyedCam, PagePlane, Key } from './Cam';
import { C, EASE, FONT, Grain, clamp, ramp } from './lib';

export const SPOT_DURATION = 150;
const PAGE_H = layout.firings.pageH;
const CARD = layout.firings.cutouts.find((c) => c.file === 'fc2.png')!; // Firing 217, the live one
const MCX = CARD.x + CARD.w / 2;
const MCY = CARD.y + CARD.h / 2;
const R = 14;
const LAMP = '255,226,196'; // warm, a little more kiln than tungsten
const GLOW = C.kilnHi; // beam / marker / landing light: the product's flame orange

const LOCK = 30, PUSH0 = 34, PUSH1 = 52, RISE0 = 50, RISE1 = 60, RESEAT0 = 108, LAND = 124;
const PUSH_EASE = Easing.bezier(0.35, 0, 0.2, 1);
const POP_EASE = Easing.bezier(0.2, 1.25, 0.3, 1);
const RESEAT_EASE = Easing.bezier(0.4, 0, 0.3, 1.05);
const END: Key = { frame: SPOT_DURATION, cx: MCX - 175, cy: MCY - 30, zoom: 2.2, rotX: 8, rotY: 34, rotZ: 2, persp: 1200 };
const KEYS: Key[] = [
  { frame: 0, cx: 1000, cy: 620, zoom: 1.0, rotX: 0, rotY: 0, rotZ: 0, persp: 1200 },
  { frame: PUSH0, cx: 1000, cy: 620, zoom: 1.0, rotX: 0, rotY: 0, rotZ: 0, persp: 1200 },
  { ...END, frame: PUSH1 },
  END,
];
const camAt = keyedCam(KEYS, PUSH_EASE);

// deterministic dust motes in the beam
const rnd = (i: number) => { let t = (i * 0x6d2b79f5 + 0x9e3779b9) >>> 0; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const Dust: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill>
    {Array.from({ length: 40 }, (_, i) => {
      const x = (rnd(i) * 1920 + f * (0.25 + rnd(i + 99) * 0.5)) % 1920;
      const y = (rnd(i + 7) * 1080 + f * (0.4 + rnd(i + 3) * 0.6)) % 1080;
      const s = 1.2 + rnd(i + 11) * 2.4;
      return <div key={i} style={{ position: 'absolute', left: x, top: y, width: s, height: s, borderRadius: '50%', background: '#fff0de', opacity: 0.25 + 0.5 * rnd(i + 5), filter: s > 2.6 ? 'blur(1px)' : undefined }} />;
    })}
  </AbsoluteFill>
);

export const Spotlight: React.FC = () => {
  const f = useCurrentFrame();
  const cam = camAt(f);
  const lamp = interpolate(f, [1, 3, 4, 6], [0, 1, 0.62, 1], clamp);

  // the pool searches (screen %), then locks on the card and follows it into the push
  const ST = [4, 9, 12, 17, 20, 25, LOCK, PUSH1];
  const spotX = interpolate(f, ST, [22, 22, 74, 74, 36, 36, 54.5, 63], { ...clamp, easing: EASE.smooth });
  const spotY = interpolate(f, ST, [58, 58, 70, 70, 80, 80, 25.5, 52], { ...clamp, easing: EASE.smooth });
  const poolBase = interpolate(f, [20, LOCK, PUSH1], [400, 290, 470], { ...clamp, easing: EASE.swift });
  const pulse = interpolate(f, [LOCK, LOCK + 4, LOCK + 10], [0, 0.06, 0], clamp);
  const poolRx = poolBase * (1 + pulse);
  const poolRy = poolBase * interpolate(f, [PUSH0, PUSH1], [0.8, 0.92], clamp) * (1 + pulse);
  const dark = interpolate(f, [0, LOCK, PUSH1], [0.9, 0.92, 0.94], clamp);
  const cardLight = ramp(f, LOCK + 4, PUSH1 - LOCK - 4, EASE.smooth);
  const holdBreath = 1 + 0.012 * Math.sin((f - LAND) / 14) * ramp(f, LAND, 20, EASE.out);

  const rise = interpolate(f, [RISE0, RISE1], [0, 1], { ...clamp, easing: POP_EASE });
  const reseat = interpolate(f, [RESEAT0, LAND], [0, 1], { ...clamp, easing: RESEAT_EASE });
  const lift = rise * (1 - reseat);
  const z = 110 * lift + Math.sin(((f - RISE1) / 40) * Math.PI * 2) * 4 * lift;
  const landed = f >= LAND;
  const press = interpolate(f, [LAND - 4, LAND - 1, LAND], [1, 0.997, 1], clamp);
  const shadow = `${-10 * lift}px ${10 * lift}px ${12 + 12 * lift}px rgba(10,8,6,${0.35 * lift}), ${-36 * lift}px ${48 * lift}px ${90 * lift}px rgba(10,8,6,${0.42 * lift})`;
  const slotVis = Math.min(1, rise * 2) * (1 - reseat);
  const landPulse = interpolate(f, [LAND - 4, LAND, LAND + 14], [0, 1, 0], clamp);
  const slotEdge = Math.min(1, 0.45 * (1 - reseat)) + landPulse * 0.5;

  const b1 = interpolate(f, [62, 75], [0, 1], clamp), b1On = f >= 61 && f <= 76;
  const b2 = interpolate(f, [80, 98], [0, 1], { ...clamp, easing: EASE.swift }), b2On = f >= 79 && f <= 99;
  const trail = interpolate(f, [98, 112], [0.4, 0], clamp);
  const bw = CARD.w + 6, bh = CARD.h + 6;
  const hires = interpolate(f, [PUSH0, PUSH0 + 6], [0, 1], clamp);
  const rim = 0.5 * Math.min(1, lift + ramp(f, PUSH0, 16, EASE.linear));

  const noteIn = ramp(f, 62, 14, EASE.out);
  const noteSettle = interpolate(f, [RESEAT0 - 4, LAND], [0, 1], { ...clamp, easing: RESEAT_EASE });
  const noteZ = 4 + (88 + Math.sin(((f - 62) / 44) * Math.PI * 2) * 3) * (1 - noteSettle);
  const hl = ramp(f, 76, 12, EASE.swift);

  const px = (spotX / 100) * 1920, py = (spotY / 100) * 1080, sx = px + 420, sy = -720, coneW = poolRx * 0.6;
  const cone = `${sx - 26}px ${sy}px, ${sx + 26}px ${sy}px, ${px + coneW}px ${py}px, ${px - coneW}px ${py}px`;
  const NOTE_X = CARD.x - 368, NOTE_Y = MCY - 64;

  return (
    <AbsoluteFill style={{ backgroundColor: C.stage }}>
      <PagePlane cam={cam} height={PAGE_H}>
        <Img src={staticFile('textures/live/firings-full.png')} style={{ position: 'absolute', width: 1920, height: PAGE_H }} />
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 8, background: 'rgba(255,236,214,0.8)', filter: 'blur(6px)', opacity: rim }} />
        {cardLight > 0.001 ? (
          <svg width={1920} height={PAGE_H} style={{ position: 'absolute', left: 0, top: 0, transform: 'translateZ(1px)', opacity: cardLight }}>
            <defs>
              <filter id="tight" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="22" /></filter>
              <filter id="wide" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="60" /></filter>
              <mask id="hole" maskUnits="userSpaceOnUse" x={0} y={0} width={1920} height={PAGE_H}>
                <rect x={0} y={0} width={1920} height={PAGE_H} fill="white" />
                <rect x={CARD.x - 60} y={CARD.y - 50} width={CARD.w + 120} height={CARD.h + 100} rx={70} fill="#6e6e6e" filter="url(#wide)" />
                <rect x={CARD.x - 14} y={CARD.y - 14} width={CARD.w + 28} height={CARD.h + 28} rx={R + 14} fill="black" filter="url(#tight)" />
              </mask>
            </defs>
            <rect x={0} y={0} width={1920} height={PAGE_H} fill="rgb(16,13,11)" fillOpacity={Math.min(0.97, 0.94 * holdBreath)} mask="url(#hole)" />
          </svg>
        ) : null}
        <div style={{ transformStyle: 'preserve-3d' }}>
          {slotVis > 0.02 || landPulse > 0.02 ? (
            <div style={{ position: 'absolute', left: CARD.x - 2, top: CARD.y - 2, width: CARD.w + 4, height: CARD.h + 4, transform: 'translateZ(1.5px)', background: slotVis > 0.02 ? C.paper : 'transparent', borderRadius: R, boxShadow: `inset 0 0 26px rgba(160,70,30,${(0.14 * slotEdge).toFixed(3)})`, opacity: Math.max(slotVis, landPulse) }}>
              <div style={{ position: 'absolute', inset: 0, borderRadius: R, border: `1.5px solid ${GLOW}`, opacity: slotEdge, boxShadow: landPulse > 0.02 ? `0 0 ${(24 * landPulse).toFixed(1)}px rgba(224,122,67,0.8)` : undefined }} />
            </div>
          ) : null}
          <div style={{ position: 'absolute', left: CARD.x, top: CARD.y, width: CARD.w, height: CARD.h, transform: `translateZ(${(z + 2).toFixed(2)}px) scale(${press})`, transformStyle: 'preserve-3d' }}>
            <div style={{ position: 'absolute', inset: 0, borderRadius: R, overflow: 'hidden', boxShadow: landed ? 'none' : shadow }}>
              <Img src={staticFile('textures/live/fc2.png')} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />
              <Img src={staticFile('textures/live/hero-hires.png')} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: hires }} />
              <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(200deg, rgba(${LAMP},0.3), rgba(${LAMP},0) 45%, rgba(20,16,10,0.08) 100%)`, opacity: lift }} />
            </div>
            <div style={{ position: 'absolute', inset: 0, borderRadius: R, boxShadow: `inset 0 0 0 1px rgba(255,255,255,${(0.7 * lift).toFixed(3)}), 0 0 0 1.5px rgba(255,226,200,${(0.7 * cardLight).toFixed(3)}), 0 0 40px rgba(255,190,140,${(0.1 * cardLight).toFixed(3)})` }} />
            {(b1On || b2On) && lift > 0.4 ? (
              <svg width={bw} height={bh} viewBox={`0 0 ${bw} ${bh}`} style={{ position: 'absolute', left: -3, top: -3, overflow: 'visible', opacity: b1On ? 1 : 0.62, filter: 'drop-shadow(0 0 6px rgba(224,122,67,0.9)) drop-shadow(0 0 18px rgba(255,220,190,0.5))' }}>
                <rect x={2} y={2} width={bw - 4} height={bh - 4} rx={R} fill="none" stroke={GLOW} strokeWidth={b1On ? 5 : 3.5} strokeLinecap="round" pathLength={1} strokeDasharray="0.16 1" strokeDashoffset={-(b1On ? b1 : b2)} />
                <rect x={2} y={2} width={bw - 4} height={bh - 4} rx={R} fill="none" stroke="rgba(255,246,234,0.98)" strokeWidth={b1On ? 2.5 : 1.75} strokeLinecap="round" pathLength={1} strokeDasharray="0.16 1" strokeDashoffset={-(b1On ? b1 : b2)} />
              </svg>
            ) : null}
            {trail > 0.01 ? <div style={{ position: 'absolute', inset: -3, borderRadius: R + 3, border: `1.5px solid ${GLOW}`, opacity: trail }} /> : null}
          </div>
        </div>
      </PagePlane>

      {/* lights, in screen space: page off outside the pool (warm black multiply), warm soft-light in the pool, a volumetric cone with dust */}
      <AbsoluteFill style={{ background: `radial-gradient(${(poolRx * 1.35).toFixed(1)}px ${(poolRy * 1.35).toFixed(1)}px at ${spotX}% ${spotY}%, rgba(16,13,11,0) 0%, rgba(16,13,11,0) 26%, rgba(16,13,11,${(dark * 0.25).toFixed(3)}) 44%, rgba(16,13,11,${(dark * 0.62).toFixed(3)}) 62%, rgba(16,13,11,${(dark * 0.9).toFixed(3)}) 80%, rgba(16,13,11,${dark.toFixed(3)}) 100%)`, mixBlendMode: 'multiply', opacity: lamp * (1 - cardLight) }} />
      <AbsoluteFill style={{ background: 'rgb(16,13,11)', mixBlendMode: 'multiply', opacity: 0.9 * (1 - lamp) }} />
      <AbsoluteFill style={{ background: `radial-gradient(${(poolRx * 1.2).toFixed(1)}px ${(poolRy * 1.2).toFixed(1)}px at ${spotX}% ${spotY}%, rgba(${LAMP},0.24) 0%, rgba(${LAMP},0.12) 50%, rgba(${LAMP},0) 80%)`, mixBlendMode: 'soft-light', opacity: lamp * (1 - cardLight) }} />
      <AbsoluteFill style={{ mixBlendMode: 'screen', opacity: lamp * (1 - 0.45 * ramp(f, PUSH0, 18, EASE.smooth)) }}>
        <div style={{ position: 'absolute', inset: 0, filter: 'blur(28px)' }}>
          <div style={{ position: 'absolute', inset: 0, clipPath: `polygon(${cone})`, background: `linear-gradient(${(Math.atan2(py - sy, px - sx) * 180 / Math.PI - 90).toFixed(1)}deg, rgba(${LAMP},0.32) 0%, rgba(${LAMP},0.15) 60%, rgba(${LAMP},0.05) 100%)` }} />
        </div>
        <div style={{ position: 'absolute', inset: 0, clipPath: `polygon(${cone})` }}><Dust f={f} /></div>
      </AbsoluteFill>

      {/* the note: same camera, drawn above the lights (it is self-lit); lands back on the page with the card */}
      <PagePlane cam={cam} height={PAGE_H}>
        {f >= 62 ? (
          <div style={{ transformStyle: 'preserve-3d' }}>
            <div style={{ position: 'absolute', left: NOTE_X - 110, top: NOTE_Y - 70, width: 440, height: 270, transform: `translateZ(${(noteZ - 1).toFixed(2)}px) translateY(${((1 - noteIn) * 26).toFixed(2)}px)`, background: 'radial-gradient(ellipse 50% 50% at 52% 50%, rgba(18,15,12,0.97) 0%, rgba(18,15,12,0.9) 60%, rgba(18,15,12,0) 100%)', filter: 'blur(6px)', opacity: noteIn }} />
            <div style={{ position: 'absolute', left: NOTE_X, top: NOTE_Y, whiteSpace: 'nowrap', transform: `translateZ(${noteZ.toFixed(2)}px) translateY(${((1 - noteIn) * 26).toFixed(2)}px)`, opacity: noteIn, filter: noteIn < 1 ? `blur(${((1 - noteIn) * 4).toFixed(2)}px)` : undefined, fontFamily: FONT.sans, letterSpacing: '-0.03em', lineHeight: 1.12 }}>
              <div style={{ fontFamily: FONT.mono, fontSize: 12, fontWeight: 500, letterSpacing: '0.14em', color: '#b3aa9e', marginBottom: 10 }}>BIG GERT · FIRING 217</div>
              <div style={{ fontSize: 30, fontWeight: 720, color: '#f6f1e8' }}>1,204 °C and climbing,</div>
              <div style={{ position: 'relative', display: 'inline-block', marginTop: 2 }}>
                <div style={{ position: 'absolute', left: -6, top: '8%', bottom: '2%', width: `calc(${hl.toFixed(4)} * (100% + 12px))`, background: GLOW, borderRadius: 4 }} />
                <div style={{ position: 'relative', fontSize: 30, fontWeight: 720, color: hl > 0.55 ? '#1a120c' : '#f6f1e8' }}>cone 6 at 11:02.</div>
              </div>
            </div>
          </div>
        ) : null}
      </PagePlane>
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse 80% 80% at 55% 50%, transparent 50%, rgba(6,5,4,0.5) 100%)' }} />
      <Grain opacity={0.035} />
    </AbsoluteFill>
  );
};
