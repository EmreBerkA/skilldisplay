import test from 'node:test';
import assert from 'node:assert/strict';
import { positionAt, trackLength, routeEfficiency } from '../src/analysis/track.js';

test('positionAt interpolates between samples', () => {
  assert.deepEqual(positionAt([[0, 0, 0], [10, 100, 0]], 2.5), [25, 0]);
});

test('positionAt clamps before the first and after the last sample', () => {
  const tr = [[5, 10, 10], [15, 20, 10]];
  assert.deepEqual(positionAt(tr, 0), [10, 10]);
  assert.deepEqual(positionAt(tr, 99), [20, 10]);
});

test('trackLength sums the path between two times, cutting partial segments', () => {
  const tr = [[0, 0, 0], [10, 100, 0], [20, 100, 100]];
  assert.equal(trackLength(tr, 5, 15), 100);
});

test('routeEfficiency is straight line over run length', () => {
  const tr = [[0, 0, 0], [10, 100, 0], [20, 100, 100]];
  assert.equal(Math.round(routeEfficiency(tr, 0, 20, [0, 0], [100, 100]) * 100), 71);
});
