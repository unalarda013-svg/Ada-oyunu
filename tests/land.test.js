import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isLand } from '../src/logic/land.js';
import { buildLand } from '../src/logic/parcels.js';
test('out of bounds is sea', () => { const l = buildLand([], 1); assert.equal(isLand(l, -1, 5), false); assert.equal(isLand(l, 5, 999), false); });
test('only walkable land counts', () => { const l = { w: 2, h: 1, cells: Uint8Array.from([1, 2]) }; assert.ok(isLand(l, 0, 0)); assert.equal(isLand(l, 1, 0), false); });
