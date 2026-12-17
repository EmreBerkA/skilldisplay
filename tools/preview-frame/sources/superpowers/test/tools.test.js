import test from 'node:test';
import assert from 'node:assert/strict';
import { makeTerrain } from '../tools/terrain.js';
import { leastCostPath } from '../tools/routes.js';
import { buildData } from '../tools/build-data.js';
import { detectPunches } from '../src/analysis/punches.js';

test('terrain is deterministic for a seed', () => {
  assert.equal(makeTerrain(7).hash(), makeTerrain(7).hash());
  assert.notEqual(makeTerrain(7).hash(), makeTerrain(8).hash());
});

test('leastCostPath goes around an expensive block', () => {
  // 20x20 grid, cost 1, a wall of cost 50 at x = 10 for y 0..15
  const cost = new Float32Array(400).fill(1);
  for (let y = 0; y <= 15; y++) cost[y * 20 + 10] = 50;
  const p = leastCostPath(cost, 20, 20, [2, 5], [18, 5]);
  assert.deepEqual(p[0], [2, 5]);
  assert.deepEqual(p[p.length - 1], [18, 5]);
  assert.ok(p.some(([x, y]) => y >= 15));
});

test('both sample runners punch every control', () => {
  const d = buildData(7);
  assert.equal(d.runners.length, 2);
  for (const r of d.runners) assert.ok(detectPunches(r.track, d.course).every((p) => p !== null));
});
