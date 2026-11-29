import { SKILLS } from '../data/skills.js';
import { TOOLS } from '../data/items.js';
const BASE = { damage: 10, attackSpeed: 1, maxHp: 100, moveSpeed: 3.4, gatherSpeed: 1, extraYield: 0, chestChance: 0, rarityLuck: 0, gemChance: 0, lightRadius: 1, rollCooldown: 1.2, armor: 0 };
export const toolPower = (state, tool) => TOOLS[tool][state.tools[tool]].power;
// Temel değerler + kuşanılan eşyalar (düz ekleme) + yetenekler (düz ya da yüzde).
export function computeStats(state) {
  const st = { ...BASE };
  for (const item of Object.values(state.equipped)) if (item) for (const [k, v] of Object.entries(item.stats)) st[k] += v;
  for (const k of SKILLS) {
    const r = state.skills[k.id] || 0; if (!r) continue;
    const { stat, per, mult } = k.effect;
    if (mult) st[stat] *= 1 + per * r; else st[stat] += per * r;
  }
  st.rollCooldown = Math.max(0.4, st.rollCooldown);
  return st;
}
