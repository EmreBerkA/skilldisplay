import test from 'node:test';
import assert from 'node:assert/strict';
import { fmtClock, fmtDelta } from '../src/analysis/time.js';

test('fmtClock pads seconds and adds hours', () => {
  assert.equal(fmtClock(65), '1:05');
  assert.equal(fmtClock(3725), '1:02:05');
  assert.equal(fmtClock(59.6), '1:00');
});

test('fmtDelta signs and rounds', () => {
  assert.equal(fmtDelta(74), '+1:14');
  assert.equal(fmtDelta(-8.4), '−0:08');
  assert.equal(fmtDelta(0), '0:00');
});
