// @ts-nocheck
import React from 'react';
import { Composition } from 'remotion';
import { SaggarPromo, PROMO_DURATION } from './Promo';
export const Root: React.FC = () => (
  <Composition id="SaggarPromo" component={SaggarPromo} durationInFrames={PROMO_DURATION} fps={30} width={1920} height={1080} />
);
