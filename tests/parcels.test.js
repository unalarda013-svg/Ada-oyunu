import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PARCEL, PW, PH, key, START_PARCELS, CAMP_TILE, LIGHTHOUSE, parcelFeature, buildLand, buyableParcels, parcelPrice, parcelAt } from '../src/logic/parcels.js';
import { isLand } from '../src/logic/land.js';
const count = (l, v) => l.cells.reduce((a, c) => a + (c === v ? 1 : 0), 0);
const SEED = 20261129;
test('grid sizes', () => { assert.equal(PARCEL, 4); assert.equal(PW, 40); assert.equal(PH, 30); assert.equal(START_PARCELS.length, 9); });
test('start island ~140 land tiles, rounded corners', () => {
  const l = buildLand([], SEED); const n = count(l, 1) + count(l, 2);
  assert.equal(l.w, 160); assert.equal(l.h, 120); assert.equal(n, 144 - 4, String(n)); assert.equal(count(l, 2), 1);
  assert.equal(l.cells[56 * 160 + 76], 0); // sol üst dış köşe (parsel 19,14 -> karo 76,56)
});
test('camp tile is walkable', () => assert.ok(isLand(buildLand([], SEED), CAMP_TILE.tx, CAMP_TILE.ty)));
test('start pond cells are 2 and not walkable', async () => { const l = buildLand([], SEED); const { featureTile } = await import('../src/logic/parcels.js'); const { tx, ty } = featureTile(SEED, 19, 16); assert.equal(l.cells[ty * 160 + tx], 2); assert.equal(isLand(l, tx, ty), false); });
test('corner not removed when neighbour parcel owned', () => {
  const l = buildLand(['18,14'], SEED); assert.equal(l.cells[56 * 160 + 76] !== 0, true);
});
test('buyable are 4-neighbours, never lighthouse or its neighbours', () => {
  const b = buyableParcels([]); assert.equal(b.length, 12);
  for (const p of b) assert.ok(!START_PARCELS.some(([x, y]) => x === p.px && y === p.py));
});
test('lighthouse neighbours not buyable', () => { const b = buyableParcels(['30,6']).map(p => key(p.px, p.py)); assert.ok(!b.includes('31,6')); assert.ok(!b.includes('30,5')); });
test('price grows with purchases and distance', () => {
  assert.ok(parcelPrice(22, 15, 1) > parcelPrice(22, 15, 0)); assert.ok(parcelPrice(30, 15, 0) > parcelPrice(22, 15, 0)); assert.equal(parcelPrice(22, 15, 0), 14);
});
test('parcelFeature deterministic, null for start', () => {
  assert.equal(parcelFeature(SEED, 20, 15), null); assert.equal(parcelFeature(SEED, 5, 5), parcelFeature(SEED, 5, 5));
  let n = 0; for (let x = 0; x < 40; x++) for (let y = 0; y < 30; y++) if (parcelFeature(SEED, x, y)) n++; assert.ok(n > 120 && n < 250, String(n));
});
test('lighthouse cells are 3', () => { const l = buildLand([], SEED); assert.equal(l.cells[LIGHTHOUSE.tile.ty * 160 + LIGHTHOUSE.tile.tx], 3); });
test('parcelAt', () => assert.deepEqual(parcelAt(82, 62), { px: 20, py: 15 }));
