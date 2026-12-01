import { test } from 'node:test';
import assert from 'node:assert/strict';
import { newState } from '../src/logic/state.js';
import { serialize, deserialize } from '../src/logic/save.js';
// Sürüm 2 kaydı örneği (arazi hücreleriyle)
const v2 = (patch = {}) => JSON.stringify({ version: 2, state: { ...newState(3), version: 2, parcels: undefined, inv: { odun: 7, tas: 2, gem: 9, mesale: 1 }, level: 4, xp: 3, skills: { guc: 1 },
  tools: { balta: 1, kazma: 1, kilic: 0 }, placed: [{ id: 'tezgah', x: 1, y: 2 }], structures: { tezgah: true }, torches: [{ x: 1, y: 1 }, { x: 2, y: 2 }],
  resNodes: [{ k: 'tree', tx: 1, ty: 1 }], purchases: 3, equipped: { silah: null, zirh: { id: 'z', slot: 'zirh', stats: { armor: 2 } }, tilsim: null }, ...patch }, land: { w: 1, h: 1, cells: 'AQ==' } });
test('v3 roundtrip keeps parcels and inventory', () => { const s = newState(5); s.inv.odun = 9; s.parcels.push('22,15'); s.purchases = 1; const out = deserialize(serialize(s)); assert.equal(out.migrated, false); assert.equal(out.state.inv.odun, 9); assert.deepEqual(out.state.parcels, ['22,15']); });
test('garbage returns null', () => { for (const bad of ['{not json', '{"version":1}', '', 'null', '{"version":3}', '[]']) assert.equal(deserialize(bad), null, bad); });
test('null input returns null', () => assert.equal(deserialize(null), null));
test('missing fields filled from defaults', () => { const raw = JSON.parse(serialize(newState(3))); delete raw.state.chestsOpened; assert.equal(deserialize(JSON.stringify(raw)).state.chestsOpened, 0); });
test('new state has 15 altin and no gem money', () => { const s = newState(1); assert.equal(s.inv.altin, 15); assert.equal(s.inv.gem, 0); assert.deepEqual(s.parcels, []); });
test('v2 save migrates: world reset, progress kept', () => {
  const out = deserialize(v2()); const s = out.state;
  assert.equal(out.migrated, true); assert.equal(s.version, 3);
  assert.equal(s.level, 4); assert.equal(s.skills.guc, 1); assert.equal(s.tools.kazma, 1); assert.equal(s.inv.odun, 7); assert.equal(s.inv.gem, 9); assert.equal(s.inv.altin, 15);
  assert.deepEqual(s.parcels, []); assert.equal(s.purchases, 0); assert.equal(s.resNodes, undefined);
  assert.deepEqual(s.placed, []); assert.equal(s.pending.tezgah, 1); assert.deepEqual(s.torches, []); assert.equal(s.inv.mesale, 3);
  assert.equal(s.equipped.govde.id, 'z');
});
