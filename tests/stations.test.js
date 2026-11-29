import { test } from 'node:test';
import assert from 'node:assert/strict';
import { nearStations, STATION_RADIUS } from '../src/logic/stations.js';
test('nearStations true at 2.4 tiles, false at 2.6 tiles', () => {
  const T = 48, placed = [{ id: 'tezgah', x: 0, y: 0 }];
  assert.equal(STATION_RADIUS, 2.5);
  assert.deepEqual(nearStations(placed, 2.4 * T, 0, T), { tezgah: true, firin: false });
  assert.deepEqual(nearStations(placed, 2.6 * T, 0, T), { tezgah: false, firin: false });
});
