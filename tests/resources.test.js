import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRng } from '../src/logic/rng.js';
import { isLand } from '../src/logic/land.js';
import { buildLand, CAMP_TILE } from '../src/logic/parcels.js';
import { START_NODES, TREE_KINDS, parcelNodes, RESOURCE_CAP, pickRespawn, canMine, hitDamage } from '../src/logic/resources.js';
const SEED = 20261129, T = 48;
const okTile = (l, tx, ty) => isLand(l, tx, ty) && [[1, 0], [-1, 0], [0, 1], [0, -1]].every(([dx, dy]) => isLand(l, tx + dx, ty + dy));
test('start nodes count 6 and on walkable tiles away from camp', () => {
  const l = buildLand([], SEED); assert.equal(START_NODES.length, 6);
  for (const n of START_NODES) { assert.ok(okTile(l, n.tx, n.ty), JSON.stringify(n)); assert.ok(Math.hypot(n.tx - CAMP_TILE.tx, n.ty - CAMP_TILE.ty) >= 2); }
  assert.equal(START_NODES.filter(n => n.k === 'tree').length, 4); assert.ok(TREE_KINDS.length >= 5);
});
test('parcelNodes 0-2 and first purchase has copper', () => {
  for (let s = 1; s < 40; s++) {
    const l = buildLand(['22,15'], SEED), out = parcelNodes(l, { px: 22, py: 15 }, [], makeRng(s), 1);
    assert.ok(out.length >= 1 && out.length <= 2); assert.ok(out.some(n => n.k === 'copper'));
    for (const n of out) assert.ok(okTile(l, n.tx, n.ty));
    const o2 = parcelNodes(l, { px: 22, py: 15 }, [], makeRng(s), 4); assert.ok(o2.length <= 2);
  }
});
test('cap formula', () => { assert.equal(RESOURCE_CAP(0), 6); assert.equal(RESOURCE_CAP(10), 19); });
test('pickRespawn avoids player, nodes, avoid list, water', () => {
  const l = buildLand(['22,15', '23,15'], SEED), player = { x: 82.5 * T, y: 62.5 * T };
  for (let s = 1; s < 60; s++) {
    const p = pickRespawn(l, START_NODES, [{ x: 90.5 * T, y: 62.5 * T, r: T * 2 }], player, makeRng(s), T);
    if (!p) continue;
    assert.ok(okTile(l, p.tx, p.ty)); assert.ok(Math.hypot((p.tx + 0.5) * T - player.x, (p.ty + 0.5) * T - player.y) >= 5 * T);
    assert.ok(START_NODES.every(n => Math.hypot(n.tx - p.tx, n.ty - p.ty) >= 1.5)); assert.ok(Math.hypot((p.tx + 0.5) * T - 90.5 * T, (p.ty + 0.5) * T - 62.5 * T) >= T * 2);
  }
});
test('canMine copper needs stone pickaxe', () => {
  assert.ok(canMine('rock', { kazma: 0 }).ok); assert.deepEqual(canMine('copper', { kazma: 0 }), { ok: false, need: 'Taş kazma' }); assert.ok(canMine('copper', { kazma: 1 }).ok); assert.ok(canMine('tree', { kazma: 0 }).ok);
});
test('top axe one hit', () => { assert.equal(hitDamage('tree', { balta: 3 }, 4), 4); assert.equal(hitDamage('tree', { balta: 2 }, 4), 1); assert.equal(hitDamage('rock', { balta: 3 }, 5), 1); });
