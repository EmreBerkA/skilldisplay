// @ts-nocheck: checked in its own project, see README
import type { Look } from './scene';
// One hue per colourway, from the ground up. Only the lace steps out of it.
export const looks: Record<string, Look> = {
  ember: { ground: '#cc3310', shade: '#4a0a02', knit: '#f0532a', hole: '#7a1605', panel: '#c22a0a', lining: '#5e1206', foamA: '#ffd9c4', foamB: '#f2683a', insole: '#ff9a6b', ink: '#8f1c06', outsole: '#7d1503', lace: '#e6f2f6', fleck: '#2b5f8a' },
  moss: { ground: '#1f5b3c', shade: '#04180d', knit: '#3f9460', hole: '#0c2f1c', panel: '#256b45', lining: '#0f3320', foamA: '#dcefc9', foamB: '#5fae6b', insole: '#93cf8d', ink: '#124a2b', outsole: '#0d3a22', lace: '#ff8fb4', fleck: '#8c1f45' },
  chalk: { ground: '#cfc9bd', shade: '#4b443a', knit: '#ece6d9', hole: '#8d8576', panel: '#d8d0c0', lining: '#a59c8b', foamA: '#fffaf0', foamB: '#ddd4c2', insole: '#efe7d6', ink: '#3a352d', outsole: '#b8a988', lace: '#e8390f', fleck: '#3b0d02' },
};
