import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRng } from '../src/logic/rng.js';
import { createLand } from '../src/logic/land.js';
import { pickSpawnPoint, monsterTypeFor } from '../src/logic/spawn.js';
const T = 48;
const land = createLand(makeRng(20261129));
const player = { x: 48.5 * T, y: 36.5 * T };
test('all land lit gives null', () => { const lights = [{ x: player.x, y: player.y, r: T * 40 }]; assert.equal(pickSpawnPoint(land, lights, player, makeRng(1), T), null); });
test('dark land gives point on land, away from player and outside lights', () => {
  const lights = [{ x: player.x, y: player.y, r: T * 3 }];
  for (let s = 1; s < 20; s++) { const p = pickSpawnPoint(land, lights, player, makeRng(s), T, 200); if (!p) continue;
    const d = Math.hypot(p.x - player.x, p.y - player.y); assert.ok(d >= T * 3.5 && d <= T * 10); assert.ok(d > T * 3.3);
    assert.equal(land.cells[Math.floor(p.y / T) * land.w + Math.floor(p.x / T)], 1); }
});
test('monster mix grows with days', () => { const r = makeRng(3); const seen0 = new Set(), seen3 = new Set(); for (let i = 0; i < 500; i++) { seen0.add(monsterTypeFor(0, r)); seen3.add(monsterTypeFor(3, r)); } assert.deepEqual([...seen0], ['golge']); assert.ok(seen3.has('kaya') && seen3.has('buyucu') && seen3.has('kosucu')); });
