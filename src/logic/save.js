import { CONFIG } from '../data/config.js';
import { newState } from './state.js';
import { migrateEquipment } from './equip.js';
// Kayıt yalnız oyun durumunu tutar; arazi parsellerden yeniden kurulur.
export function serialize(state) { return JSON.stringify({ version: CONFIG.saveVersion, state }); }
// Sürüm 2 kaydı: dünya sıfırlanır, oyuncunun ilerlemesi korunur.
function fromV2(old) {
  const s = { ...old, version: CONFIG.saveVersion, parcels: [], purchases: 0, torches: [], placed: [], resNodes: undefined, landCells: undefined };
  s.inv = { ...old.inv, altin: (old.inv?.altin || 0) + 15, mesale: (old.inv?.mesale || 0) + (old.torches?.length || 0) };
  s.pending = { ...old.pending };
  for (const p of old.placed || []) s.pending[p.id] = (s.pending[p.id] || 0) + 1;
  return s;
}
// Bozuk, eksik ya da tanınmayan kayıt için null döner (oyun yeni oyunla başlar).
export function deserialize(str) {
  try {
    if (!str) return null;
    const d = JSON.parse(str);
    if (!d || !d.state || (d.version !== CONFIG.saveVersion && d.version !== 2)) return null;
    const migrated = d.version === 2, raw = migrated ? fromV2(d.state) : d.state;
    const def = newState(raw.seed ?? 1);
    const state = { ...def, ...raw, inv: { ...def.inv, ...raw.inv }, tools: { ...def.tools, ...raw.tools }, equipped: { ...def.equipped, ...raw.equipped }, pending: { ...raw.pending }, parcels: [...(raw.parcels || [])] };
    migrateEquipment(state);
    return { state, migrated };
  } catch { return null; }
}
