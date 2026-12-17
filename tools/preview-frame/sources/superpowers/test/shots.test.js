import test from 'node:test';
import assert from 'node:assert/strict';
import { planShots } from '../src/ui/shots.js';

const pts = [[200, 200], [600, 150], [900, 500], [400, 800]];
const view = [1368, 951], map = [1600, 1000];

test('a clean race (no mistakes) still gets a camera plan, on the whole course', () => {
  const { shots, whole } = planShots({ pts, mistakes: [], view, map });
  assert.ok(shots.length >= 2);
  for (const s of shots) assert.ok(Math.abs(s.scale - whole.scale) / whole.scale < 0.05);
});

test('the camera moves in on the biggest mistake', () => {
  const { shots, whole } = planShots({ pts, mistakes: [{ leg: 2, cx: 760, cy: 260, r: 50 }], view, map });
  assert.ok(Math.max(...shots.map((s) => s.scale)) > whole.scale * 1.5);
});
