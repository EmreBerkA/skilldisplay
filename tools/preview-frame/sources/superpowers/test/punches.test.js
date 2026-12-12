import test from 'node:test';
import assert from 'node:assert/strict';
import { detectPunches } from '../src/analysis/punches.js';

// start [0,0], control 1 at [100,0], control 2 at [100,100], finish [0,100]
const course = {
  start: [0, 0],
  controls: [{ code: 31, x: 100, y: 0 }, { code: 32, x: 100, y: 100 }],
  finish: [0, 100],
};

test('punches each control in order with interpolated times', () => {
  const tr = [[0, 0, 0], [25, 100, 0], [50, 100, 100], [75, 0, 100]];
  assert.deepEqual(detectPunches(tr, course).map(Math.round), [23, 48, 73]); // crossing into the 10 m circle
});

test('a later control passed early is not punched early', () => {
  // runs via control 2 first, then 1, then 2 again
  const tr = [[0, 0, 0], [30, 100, 100], [60, 100, 0], [90, 100, 100], [120, 0, 100]];
  const p = detectPunches(tr, course);
  assert.ok(p[0] > 50 && p[1] > p[0]);
});

test('a skipped control is null and the next is still found', () => {
  const tr = [[0, 0, 0], [30, 60, 60], [60, 100, 100], [90, 0, 100]];
  const p = detectPunches(tr, course);
  assert.equal(p[0], null);
  assert.ok(p[1] > 50 && p[1] < 60);
  assert.ok(p[2] > 80);
});

test('a sparse track that jumps over the circle still punches', () => {
  // samples 5 s apart: the segment runs straight through control 1, no sample lands inside its circle
  const tr = [[0, 0, 0], [20, 90, -12], [25, 110, 12]];
  const p = detectPunches(tr, course)[0];
  assert.ok(p > 20 && p < 25);
});
