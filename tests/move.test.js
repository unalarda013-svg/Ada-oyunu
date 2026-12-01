import { test } from 'node:test';
import assert from 'node:assert/strict';
import { stepToward } from '../src/logic/move.js';
import { makeRng } from '../src/logic/rng.js';
import { nearestLand, isLand } from '../src/logic/land.js';
import { buildLand } from '../src/logic/parcels.js';
const walk = (x, y) => x < 100; // x >= 100 is sea
test('step never enters sea', () => { const p = stepToward(95, 50, 200, 50, 20, walk); assert.ok(p.x < 100); });
test('slides along the free axis', () => { const p = stepToward(95, 50, 200, 80, 20, walk); assert.ok(p.y > 50 && p.x < 100); });
test('normal step moves full distance', () => { const p = stepToward(0, 0, 30, 40, 5, walk); assert.ok(Math.abs(Math.hypot(p.x, p.y) - 5) < 1e-9); });
test('nearestLand snaps sea point to land', () => { const l = buildLand([], 20261129); const T = 48; const p = nearestLand(l, 82.5 * T + 9 * T, 62.5 * T, T); const tx = Math.floor(p.x / T), ty = Math.floor(p.y / T); assert.ok(isLand(l, tx, ty)); });
test('nearestLand keeps land point', () => { const l = buildLand([], 20261129); const T = 48; assert.deepEqual(nearestLand(l, 82.5 * T, 62.5 * T, T), { x: 82.5 * T, y: 62.5 * T }); });
