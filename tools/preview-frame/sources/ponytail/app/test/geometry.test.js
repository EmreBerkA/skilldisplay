import { test } from 'node:test';
import assert from 'node:assert/strict';
import { polar, clockLabel, mean } from '../src/geometry.js';

test('clock positions read like a target', () => {
  assert.equal(clockLabel(polar({ x: 0, y: 5 }).angle), "12 o'clock");
  assert.equal(clockLabel(polar({ x: 5, y: 0 }).angle), "3 o'clock");
  assert.equal(clockLabel(polar({ x: -3, y: -3 }).angle), "8 o'clock");
});

test('mean of a list', () => {
  assert.equal(mean([1, 2, 6]), 3);
});
