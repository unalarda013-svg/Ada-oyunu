import { CONFIG } from '../data/config.js';
import { newState } from './state.js';
import { migrateEquipment } from './equip.js';
// Uint8Array <-> base64 (tarayıcı ve Node'da çalışır)
const toB64 = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 4096) s += String.fromCharCode(...u8.subarray(i, i + 4096)); return btoa(s); };
const fromB64 = b => Uint8Array.from(atob(b), c => c.charCodeAt(0));
export function serialize(state, land) {
  return JSON.stringify({ version: CONFIG.saveVersion, state, land: { w: land.w, h: land.h, cells: toB64(land.cells) } });
}
// Bozuk, eksik ya da eski sürüm kayıt için null döner (oyun yeni oyunla başlar).
export function deserialize(str) {
  try {
    if (!str) return null;
    const d = JSON.parse(str);
    if (!d || d.version !== CONFIG.saveVersion || !d.state || !d.land || typeof d.land.cells !== 'string') return null;
    const cells = fromB64(d.land.cells);
    if (cells.length !== d.land.w * d.land.h) return null;
    const def = newState(d.state.seed ?? 1);
    const state = { ...def, ...d.state, inv: { ...def.inv, ...d.state.inv }, tools: { ...def.tools, ...d.state.tools }, equipped: { ...def.equipped, ...d.state.equipped }, pending: { ...d.state.pending } };
    migrateEquipment(state);
    return { state, land: { w: d.land.w, h: d.land.h, cells } };
  } catch { return null; }
}
