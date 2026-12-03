// @ts-nocheck
// Small shared helpers: easing, ramps, colours, fonts, grain. Pure functions of the frame (deterministic).
import React from 'react';
import { AbsoluteFill, Easing, continueRender, delayRender, staticFile } from 'remotion';

export const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const c01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
export const EASE = {
  snappy: Easing.bezier(0.16, 1, 0.3, 1),
  out: Easing.bezier(0.22, 1, 0.36, 1),
  smooth: Easing.bezier(0.65, 0, 0.35, 1),
  swift: Easing.bezier(0.4, 0, 0.2, 1),
  linear: (t: number) => c01(t),
};
export const ramp = (f: number, start: number, dur: number, ease: (t: number) => number = EASE.snappy) => ease(c01((f - start) / Math.max(1e-6, dur)));

// Saggar's own tokens (taken from the app's CSS), reversed onto a dark stage for the film
export const C = {
  stage: '#141312', stage2: '#1b1917', paper: '#f2ede4', surface: '#fbf8f2', ink: '#1f1b17',
  bone: '#efe9de', bone2: '#a39b90', kiln: '#c4531f', kilnHi: '#e07a43', celadon: '#5f8571',
};
export const FONT = { sans: 'Bricolage, sans-serif', mono: '"Plex Mono", monospace' };

// Fonts load once per page; every render waits for them (one delayRender per mount, cleared when loaded).
let fontsPromise: Promise<unknown> | null = null;
const loadFonts = () => {
  if (!fontsPromise) {
    const faces = [
      new FontFace('Bricolage', `url(${staticFile('fonts/brico.woff2')})`, { weight: '200 800' }),
      new FontFace('Plex Mono', `url(${staticFile('fonts/plexmono-400.woff2')})`, { weight: '400' }),
      new FontFace('Plex Mono', `url(${staticFile('fonts/plexmono-500.woff2')})`, { weight: '500' }),
      new FontFace('Plex Mono', `url(${staticFile('fonts/plexmono-600.woff2')})`, { weight: '600' }),
    ];
    fontsPromise = Promise.all(faces.map((f) => f.load().then((l) => { document.fonts.add(l); })));
  }
  return fontsPromise;
};
export const useFonts = () => {
  const [handle] = React.useState(() => delayRender('fonts', { timeoutInMilliseconds: 60000 }));
  React.useEffect(() => {
    loadFonts().then(() => continueRender(handle), (e) => { console.error('font load failed', e); continueRender(handle); });
  }, [handle]);
};

// Static film grain (subtle, so the VP9 explainer stays sharp within budget)
const GRAIN = `url("data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' seed='7' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 1 0'/></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>`,
)}")`;
export const Grain: React.FC<{ opacity?: number }> = ({ opacity = 0.06 }) => (
  <AbsoluteFill style={{ backgroundImage: GRAIN, backgroundSize: '300px 300px', mixBlendMode: 'soft-light', opacity, pointerEvents: 'none' }} />
);

// Saggar's mark (same paths as the app's logo), drawn in any ink
export const Mark: React.FC<{ size: number; ink: string; fire?: string }> = ({ size, ink, fire = C.kiln }) => (
  <svg width={size} height={size} viewBox="0 0 30 30" style={{ display: 'block' }}>
    <path d="M6 25 V12 a9 9 0 0 1 18 0 V25 Z" fill="none" stroke={ink} strokeWidth={2.6} strokeLinejoin="round" />
    <path d="M11 25 v-6 a4 4 0 0 1 8 0 v6" fill={fire} />
    <path d="M3 25.5 H27" stroke={ink} strokeWidth={2.6} strokeLinecap="round" />
  </svg>
);
