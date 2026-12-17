import test from 'node:test';
import assert from 'node:assert/strict';
import { cameraAt } from '../src/ui/camera.js';

test('cameraAt eases between shots and holds outside them', () => {
  const shots = [{ t: 0, cx: 0, cy: 0, scale: 1 }, { t: 2, cx: 100, cy: 0, scale: 2 }];
  assert.deepEqual(cameraAt(-1, shots), { cx: 0, cy: 0, scale: 1 });
  assert.deepEqual(cameraAt(5, shots), { cx: 100, cy: 0, scale: 2 });
  const mid = cameraAt(1, shots);
  assert.equal(mid.cx, 50);
  assert.ok(Math.abs(mid.scale - Math.SQRT2) < 1e-9);
});
