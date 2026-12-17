import { test } from 'node:test';
import assert from 'node:assert/strict';
import { scoreArrow, scoreEnd, runningTotals } from '../src/score.js';

test('a line cutter scores the higher ring', () => {
  assert.equal(scoreArrow({ x: 6.1 + 0.2, y: 0 }).label, '10');
  assert.equal(scoreArrow({ x: 6.1 + 0.4, y: 0 }).label, '9');
  assert.equal(scoreArrow({ x: 12.2 + 0.4, y: 0 }).label, '8');
  assert.equal(scoreArrow({ x: 3.2, y: 0 }).label, 'X');
});

test('outside the face is a miss', () => {
  assert.deepEqual(scoreArrow({ x: 61.5, y: 0 }), { value: 0, label: 'M' });
});

test('an end is sorted high to low, X before 10', () => {
  const { scores, total } = scoreEnd([{ x: 20, y: 0 }, { x: 1, y: 0 }, { x: 4, y: 0 }]);
  assert.deepEqual(scores.map(s => s.label), ['X', '10', '7']);
  assert.equal(total, 27);
});

test('running totals add up end by end', () => {
  assert.deepEqual(runningTotals([{ arrows: [{ x: 1, y: 0 }] }, { arrows: [{ x: 20, y: 0 }] }]), [10, 17]);
});
