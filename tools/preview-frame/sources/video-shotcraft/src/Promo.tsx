// @ts-nocheck
import React from 'react';
import { AbsoluteFill, Sequence } from 'remotion';
import { BrandOpen, BRAND_DURATION } from './BrandOpen';
import { Spotlight, SPOT_DURATION } from './Spotlight';
import { Deal, DEAL_DURATION } from './Deal';
import { C, useFonts } from './lib';

// The single timeline (SHOTS is the one source of truth for cuts)
export const SHOTS = {
  brand: { from: 0, durationInFrames: BRAND_DURATION },
  spotlight: { from: BRAND_DURATION, durationInFrames: SPOT_DURATION },
  deal: { from: BRAND_DURATION + SPOT_DURATION, durationInFrames: DEAL_DURATION },
};
export const PROMO_DURATION = BRAND_DURATION + SPOT_DURATION + DEAL_DURATION; // 360 f = 12 s

export const SaggarPromo: React.FC = () => {
  useFonts();
  return (
  <AbsoluteFill style={{ background: C.stage }}>
    <Sequence name="Brand open" {...SHOTS.brand}><BrandOpen /></Sequence>
    <Sequence name="Live firing (spotlight)" {...SHOTS.spotlight}><Spotlight /></Sequence>
    <Sequence name="Glaze library (deal)" {...SHOTS.deal}><Deal /></Sequence>
  </AbsoluteFill>
  );
};
