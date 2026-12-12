import test from 'node:test';
import assert from 'node:assert/strict';
import { legSplits, timeLoss, resultLine } from '../src/analysis/splits.js';

test('legSplits gives leg and running times, null around a mispunch', () => {
  assert.deepEqual(legSplits([60, 150, null, 300]).map((s) => s.leg), [60, 90, null, null]);
});

test('a slow leg is a mistake measured against your normal pace', () => {
  const ref = [100, 200, 300, 400, 500];
  const you = [110, 220, 400, 510, 620]; // ratios 1.1, 1.1, 1.8, 1.1, 1.1
  const r = timeLoss(you, ref);
  assert.equal(r.median, 1.1);
  assert.equal(Math.round(r.legs[2].loss), 70);
  assert.ok(r.legs[2].mistake);
  assert.ok(!r.legs[0].mistake);
});

test("the reference runner's own mistake does not distort the others", () => {
  const ref = [100, 200, 400, 500, 600]; // ref lost time on leg 3
  const you = [110, 220, 330, 440, 550];
  const r = timeLoss(you, ref);
  assert.equal(r.median, 1.1);
  assert.ok(r.legs.every((l) => !l.mistake));
  assert.ok(r.legs[2].loss < 0);
});

test('fewer than 3 shared legs flags nothing', () => {
  const r = timeLoss([100, 400], [100, 200]);
  assert.equal(r.median, null);
  assert.ok(r.legs.every((l) => !l.mistake));
  assert.equal(r.legs[1].loss, 200);
});

test('a runner who never reaches the finish is MP, with no delta', () => {
  assert.deepEqual(resultLine(null, 1490), { time: 'MP', delta: '' });
  assert.deepEqual(resultLine(1800, 1490), { time: '30:00', delta: '+5:10' });
  assert.deepEqual(resultLine(1490, 1490), { time: '24:50', delta: '' }); // the winner's own line
});
