import { RECIPES } from '../data/items.js';
import { has, take, add } from './inventory.js';
export const recipe = id => RECIPES.find(r => r.id === id);
export function canCraft(state, id) {
  const r = recipe(id);
  if (!r || r.locked) return { ok: false, reason: 'kilitli' };
  const g = r.gives;
  if (g.kind === 'structure' && state.structures[g.id]) return { ok: false, reason: 'zaten' };
  if (g.kind === 'tool' && state.tools[g.id] >= g.tier) return { ok: false, reason: 'zaten' };
  if (r.requires && !state.structures[r.requires]) return { ok: false, reason: 'yapi' };
  if (g.kind === 'tool' && state.tools[g.id] < g.tier - 1) return { ok: false, reason: 'onceki' };
  if (!has(state.inv, r.needs)) return { ok: false, reason: 'malzeme' };
  return { ok: true };
}
export function craft(state, id) {
  if (!canCraft(state, id).ok) return false;
  const r = recipe(id), g = r.gives;
  take(state.inv, r.needs);
  if (g.kind === 'structure') state.structures[g.id] = true;
  else if (g.kind === 'tool') state.tools[g.id] = g.tier;
  else add(state.inv, g.id, 1);
  return true;
}
