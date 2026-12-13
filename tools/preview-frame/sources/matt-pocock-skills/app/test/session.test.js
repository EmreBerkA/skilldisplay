import { test } from 'node:test';
import assert from 'node:assert/strict';
import { maxDepth, length, clock } from '../src/session.js';

const log = [[0, 0.3], [1, 4.2], [2, 9.8], [3, 4.0], [4, 0.2]];
test('deepest point of the session', () => assert.equal(maxDepth(log), 9.8));
test('session length in seconds', () => assert.equal(length(log), 4));
test('clock shows minutes and seconds', () => assert.equal(clock(125), '2:05'));
