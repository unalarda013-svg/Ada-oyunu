import { RECIPES } from '../data/items.js';
import { has, take, add } from './inventory.js';
export const recipe = id => RECIPES.find(r => r.id === id);
// near: { tezgah, firin } oyuncunun yakınındaki istasyonlar.
export function canCraft(state, id, near = {}) {
  const r = recipe(id);
  if (!r || r.locked) return { ok: false, reason: 'kilitli' };
  const g = r.gives;
  if (g.kind === 'tool' && state.tools[g.id] >= g.tier) return { ok: false, reason: 'zaten' };
  if (r.requires && !state.placed.some(p => p.id === r.requires)) return { ok: false, reason: 'yapi' };
  if (r.requires && !near[r.requires]) return { ok: false, reason: 'uzak' };
  if (g.kind === 'tool' && state.tools[g.id] < g.tier - 1) return { ok: false, reason: 'onceki' };
  if (!has(state.inv, r.needs)) return { ok: false, reason: 'malzeme' };
  return { ok: true };
}
export function craft(state, id, near = {}) {
  if (!canCraft(state, id, near).ok) return false;
  const r = recipe(id), g = r.gives;
  take(state.inv, r.needs);
  if (g.kind === 'structure') state.pending[g.id] = (state.pending[g.id] || 0) + 1;
  else if (g.kind === 'tool') state.tools[g.id] = g.tier;
  else add(state.inv, g.id, 1);
  return true;
}
// Bekleyen bir yapıyı haritaya koyar.
export function placeStructureState(state, id, x, y) {
  if (!(state.pending[id] > 0)) return false;
  state.pending[id]--; state.placed.push({ id, x, y }); state.structures[id] = true;
  return true;
}
