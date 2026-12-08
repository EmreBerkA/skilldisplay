// @ts-nocheck
// 2.5D page camera (the skill's PageCam idea): the full-page capture is a plane, (cx, cy) is the page point at the
// centre of frame, zoom uses CSS `zoom` (layout-level, so text is rasterised at the zoomed size, rule Q2), then
// rotY/rotX/rotZ and perspective give the oblique close-ups.
import React from 'react';
import { AbsoluteFill, interpolate } from 'remotion';
import { clamp } from './lib';

export type Cam = { cx: number; cy: number; zoom: number; rotX: number; rotY: number; rotZ: number; persp: number };
export type Key = Cam & { frame: number };

export const keyedCam = (keys: Key[], ease: (t: number) => number) => (f: number): Cam => {
  let a = keys[0], b = keys[keys.length - 1];
  for (let i = 0; i < keys.length - 1; i++) if (f >= keys[i].frame && f <= keys[i + 1].frame) { a = keys[i]; b = keys[i + 1]; break; }
  const t = a.frame === b.frame ? 1 : interpolate(f, [a.frame, b.frame], [0, 1], { ...clamp, easing: ease });
  const m = (k: keyof Cam) => a[k] + (b[k] - a[k]) * t;
  return { cx: m('cx'), cy: m('cy'), zoom: m('zoom'), rotX: m('rotX'), rotY: m('rotY'), rotZ: m('rotZ'), persp: m('persp') };
};

export const PagePlane: React.FC<{ cam: Cam; width?: number; height: number; children: React.ReactNode; shiftX?: number }> = ({ cam: c, width = 1920, height, children, shiftX = 0 }) => (
  <AbsoluteFill style={{ overflow: 'hidden', pointerEvents: 'none' }}>
    <div style={{ position: 'absolute', inset: 0, transform: shiftX ? `translateX(${shiftX.toFixed(2)}px)` : undefined, perspective: `${(c.persp * c.zoom).toFixed(2)}px`, perspectiveOrigin: '960px 540px' }}>
      <div style={{
        position: 'absolute', width, height, zoom: c.zoom, transformOrigin: `${c.cx.toFixed(2)}px ${c.cy.toFixed(2)}px`, transformStyle: 'preserve-3d',
        transform: `translate(${(960 / c.zoom - c.cx).toFixed(3)}px, ${(540 / c.zoom - c.cy).toFixed(3)}px) rotateY(${c.rotY.toFixed(3)}deg) rotateX(${c.rotX.toFixed(3)}deg) rotateZ(${c.rotZ.toFixed(3)}deg)`,
      }}>
        {children}
      </div>
    </div>
  </AbsoluteFill>
);
