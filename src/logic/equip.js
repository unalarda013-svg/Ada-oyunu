import { EQUIP_SLOTS } from '../data/equipment.js';
// Kuşanma ve çanta kuralları.
export const BAG_SIZE = 40;
// Çanta ızgarası: sıfır olmayan her kaynak, her eşya ve kurulmayı bekleyen her yapı türü bir hücre.
export function bagCells(state) {
  return [
    ...Object.entries(state.inv).filter(([, n]) => n > 0).map(([id, n]) => ({ kind: 'res', id, n })),
    ...state.bag.map(item => ({ kind: 'item', id: item.id, item })),
    ...Object.entries(state.pending || {}).filter(([, n]) => n > 0).map(([id, n]) => ({ kind: 'yapi', id, n })),
  ];
}
export const bagHasRoom = state => bagCells(state).length < BAG_SIZE;
export function equipItem(state, itemId) {
  const i = state.bag.findIndex(x => x.id === itemId); if (i < 0) return false;
  const item = state.bag[i], eq = state.equipped;
  const slot = item.slot === 'tilsim' ? (!eq.tilsim1 ? 'tilsim1' : !eq.tilsim2 ? 'tilsim2' : 'tilsim1') : item.slot;
  state.bag.splice(i, 1);
  if (eq[slot]) state.bag.push(eq[slot]);
  eq[slot] = item; return true;
}
export function unequip(state, slot) {
  const item = state.equipped[slot]; if (!item) return false;
  state.bag.push(item); state.equipped[slot] = null; return true;
}
// Sürüm 2 kaydı: zirh -> govde, tilsim -> tilsim1.
export function migrateEquipment(state) {
  const old = state.equipped || {}, eq = Object.fromEntries(EQUIP_SLOTS.map(k => [k, old[k] || null]));
  if (old.zirh && !eq.govde) eq.govde = { ...old.zirh, slot: 'govde' };
  if (old.tilsim && !eq.tilsim1) eq.tilsim1 = old.tilsim;
  state.equipped = eq;
  state.bag = (state.bag || []).map(x => x.slot === 'zirh' ? { ...x, slot: 'govde' } : x);
  return state;
}
