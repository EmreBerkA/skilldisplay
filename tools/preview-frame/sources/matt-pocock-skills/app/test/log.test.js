import { test } from 'node:test';
import assert from 'node:assert/strict';
import { feedings, peak, clock } from '../src/log.js';

const log = {
  events: [{ t: 0, type: 'fed' }, { t: 1200, type: 'fed' }],
  samples: [[0, 50, 24], [300, 60, 24], [600, 80, 24], [900, 70, 24], [1200, 52, 24], [1500, 58, 24]],
};

test('a feeding runs until the next one', () => {
  const f = feedings(log);
  assert.equal(f.length, 2);
  assert.deepEqual(f[0].samples.map(s => s[0]), [0, 300, 600, 900]);
  assert.deepEqual(f[1].samples.map(s => s[0]), [1200, 1500]);
});

test('peak is the highest sample', () => {
  assert.deepEqual(peak(feedings(log)[0].samples), { t: 600, mm: 80 });
});

test('clock shows hh:mm', () => {
  assert.equal(clock(6 * 3600 + 5 * 60), '06:05');
});
