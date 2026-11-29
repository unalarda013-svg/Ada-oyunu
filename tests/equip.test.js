import { test } from 'node:test';
import assert from 'node:assert/strict';
import { newState } from '../src/logic/state.js';
import { equipItem, unequip, migrateEquipment, bagCells, bagHasRoom, BAG_SIZE } from '../src/logic/equip.js';
const it = (id, slot) => ({ id, slot, ad: id, rarity: 'c', level: 1, stats: { armor: 1 } });
test('equip puts weapon in silah and returns old to bag', () => {
  const s = newState(1); s.bag.push(it('a', 'silah'), it('b', 'silah'));
  assert.ok(equipItem(s, 'a')); assert.equal(s.equipped.silah.id, 'a'); assert.equal(s.bag.length, 1);
  assert.ok(equipItem(s, 'b')); assert.equal(s.equipped.silah.id, 'b'); assert.deepEqual(s.bag.map(x => x.id), ['a']);
  assert.equal(equipItem(s, 'yok'), false);
});
test('two talismans fill tilsim1 then tilsim2; third replaces tilsim1', () => {
  const s = newState(1); s.bag.push(it('t1', 'tilsim'), it('t2', 'tilsim'), it('t3', 'tilsim'));
  equipItem(s, 't1'); equipItem(s, 't2'); assert.equal(s.equipped.tilsim1.id, 't1'); assert.equal(s.equipped.tilsim2.id, 't2');
  equipItem(s, 't3'); assert.equal(s.equipped.tilsim1.id, 't3'); assert.deepEqual(s.bag.map(x => x.id), ['t1']);
});
test('unequip returns item to bag', () => {
  const s = newState(1); s.bag.push(it('k', 'kask')); equipItem(s, 'k');
  assert.ok(unequip(s, 'kask')); assert.equal(s.equipped.kask, null); assert.equal(s.bag[0].id, 'k'); assert.equal(unequip(s, 'kask'), false);
});
test('migrate moves zirh->govde and tilsim->tilsim1 (equipped and bag)', () => {
  const s = newState(1); s.equipped = { silah: null, zirh: it('z', 'zirh'), tilsim: it('t', 'tilsim') }; s.bag = [it('z2', 'zirh')];
  migrateEquipment(s);
  assert.equal(s.equipped.govde.id, 'z'); assert.equal(s.equipped.govde.slot, 'govde'); assert.equal(s.equipped.tilsim1.id, 't');
  assert.ok(!('zirh' in s.equipped) && !('tilsim' in s.equipped)); assert.equal(s.equipped.kask, null); assert.equal(s.bag[0].slot, 'govde');
});
test('bagCells counts resources (non-zero), items, pending structures', () => {
  const s = newState(1); s.inv = { odun: 3, tas: 0, gem: 1 }; s.bag = [it('a', 'silah')]; s.pending = { tezgah: 2, firin: 0 };
  const c = bagCells(s);
  assert.deepEqual(c.map(x => x.kind), ['res', 'res', 'item', 'yapi']); assert.equal(c[3].n, 2);
});
test('bagHasRoom false at 40 cells', () => {
  const s = newState(1); s.inv = {}; s.bag = Array.from({ length: BAG_SIZE - 1 }, (_, i) => it('x' + i, 'silah'));
  assert.equal(BAG_SIZE, 40); assert.ok(bagHasRoom(s)); s.bag.push(it('y', 'silah')); assert.equal(bagHasRoom(s), false);
});
