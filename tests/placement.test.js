import { test } from 'node:test';
import assert from 'node:assert/strict';
import { clampToRange, checkPlacement, PLACE_RANGE } from '../src/logic/placement.js';
const T = 48;
test('clampToRange keeps point within range', () => {
  assert.equal(PLACE_RANGE, 5);
  assert.deepEqual(clampToRange(100, 0, 0, 0, 200), { x: 100, y: 0 });
  const p = clampToRange(1000, 0, 0, 0, 200); assert.ok(Math.abs(p.x - 200) < 1e-9 && p.y === 0);
});
test('checkPlacement rejects sea, obstacle overlap, player tile; accepts free land', () => {
  const ctx = { walkable: x => x < 10 * T, obstacles: [{ x: 5 * T, y: 0, r: 0.4 * T }], player: { x: 0, y: 0 }, tile: T };
  assert.deepEqual(checkPlacement({ x: 12 * T, y: 0 }, ctx), { ok: false, reason: 'deniz' });
  assert.deepEqual(checkPlacement({ x: 5.5 * T, y: 0 }, ctx), { ok: false, reason: 'dolu' });
  assert.deepEqual(checkPlacement({ x: 0.3 * T, y: 0 }, ctx), { ok: false, reason: 'oyuncu' });
  assert.deepEqual(checkPlacement({ x: 2 * T, y: 0 }, ctx), { ok: true });
});
