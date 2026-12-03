// @ts-nocheck
// Shot 1 — brand open, adapted from the skill's `brand-ink-open` card:
// line drawing (here the kiln-arch mark, drawn like the card's crosshair) → wordmark pressed in glyph by glyph
// (scale 1.6→1 + blur→0, an orange under-glint per glyph) → mono kicker typed with a block cursor
// → a full 1 s still hold → 6 f exit (lift + shrink + fade) into the dark of the next shot.
import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, Easing } from 'remotion';
import { C, FONT, clamp } from './lib';

export const BRAND_DURATION = 72;
const WORD = 'saggar';
const KICKER = 'Kiln firing log';
const HOLD_END = 66; // wordmark complete at f37 → still until f66 (29 f + kicker settle) → exit 66–72

export const BrandOpen: React.FC = () => {
  const f = useCurrentFrame();
  const arch = interpolate(f, [0, 14], [100, 0], { ...clamp, easing: Easing.bezier(0.3, 0, 0.2, 1) });
  const base = interpolate(f, [8, 16], [100, 0], { ...clamp, easing: Easing.linear });
  const fire = interpolate(f, [14, 22], [0, 1], { ...clamp, easing: Easing.bezier(0.22, 1, 0.36, 1) });

  const perChar = 0.8, k0 = 26;
  const chars = Math.floor(Math.max(0, f - k0) / perChar);
  const kDone = k0 + KICKER.length * perChar;
  const cursor = f >= k0 && (f < kDone || (f < 58 && Math.floor((f - kDone) / 3) % 2 === 0));

  const out = interpolate(f, [HOLD_END, BRAND_DURATION], [0, 1], { ...clamp, easing: Easing.bezier(0.4, 0, 0.5, 1) });
  return (
    <AbsoluteFill style={{ background: `radial-gradient(70% 70% at 50% 46%, ${C.stage2}, ${C.stage} 70%)`, justifyContent: 'center', alignItems: 'center' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 34, opacity: 1 - out, transform: `translateY(${-out * 40}px) scale(${1 - out * 0.12})` }}>
        <svg width={132} height={132} viewBox="0 0 30 30" style={{ display: 'block', marginTop: -6 }}>
          <path d="M6 25 V12 a9 9 0 0 1 18 0 V25" fill="none" stroke={C.bone} strokeWidth={2.2} strokeLinejoin="round" strokeLinecap="round" pathLength={100} strokeDasharray={100} strokeDashoffset={arch} />
          <path d="M11 25 v-6 a4 4 0 0 1 8 0 v6" fill={C.kiln} opacity={fire} transform={`translate(15 25) scale(${0.7 + 0.3 * fire}) translate(-15 -25)`} />
          <path d="M3 25.5 H27" stroke={C.bone} strokeWidth={2.2} strokeLinecap="round" pathLength={100} strokeDasharray={100} strokeDashoffset={base} />
        </svg>
        <div>
          <div style={{ fontFamily: FONT.sans, fontSize: 176, fontWeight: 720, color: C.bone, letterSpacing: '-0.045em', lineHeight: 0.9, display: 'flex', alignItems: 'flex-end' }}>
            {WORD.split('').map((ch, i) => {
              const d = 10 + i * 3;
              const t = interpolate(f, [d, d + 12], [0, 1], { ...clamp, easing: Easing.bezier(0.2, 0.7, 0.25, 1) });
              const g = interpolate(f, [d + 8, d + 12, d + 17], [0, 1, 0], clamp);
              return (
                <span key={i} style={{ position: 'relative', display: 'inline-block', opacity: t, transform: `scale(${1.6 - 0.6 * t})`, transformOrigin: 'center bottom', filter: `blur(${((1 - t) * 6).toFixed(2)}px)` }}>
                  {ch}
                  <span style={{ position: 'absolute', left: '50%', bottom: -14, transform: 'translateX(-50%)', width: `${g * 90}%`, height: 3, background: C.kiln, opacity: g, borderRadius: 2 }} />
                </span>
              );
            })}
          </div>
          <div style={{ fontFamily: FONT.mono, fontWeight: 500, fontSize: 30, letterSpacing: '0.16em', textTransform: 'uppercase', color: C.bone2, marginTop: 30, height: 36, display: 'flex', alignItems: 'center', paddingLeft: 8 }}>
            <span style={{ whiteSpace: 'pre' }}>{KICKER.slice(0, chars)}</span>
            <span style={{ display: 'inline-block', width: 16, height: 28, marginLeft: 6, background: C.kiln, opacity: cursor ? 0.9 : 0 }} />
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
