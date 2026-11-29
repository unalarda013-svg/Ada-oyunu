import { SKILL } from '../data/skills.js';
export const rank = (state, id) => state.skills[id] || 0;
export function canLearn(state, id) {
  const k = SKILL[id];
  if (rank(state, id) >= k.max) return { ok: false, reason: 'max' };
  if (k.needs && rank(state, k.needs[0]) < k.needs[1]) return { ok: false, reason: 'onkosul' };
  if (state.sp < 1) return { ok: false, reason: 'puan' };
  return { ok: true };
}
export function learn(state, id) {
  if (!canLearn(state, id).ok) return false;
  state.skills[id] = rank(state, id) + 1; state.sp--; return true;
}
