import { GOALS, TUTORIAL } from '../data/goals.js';
import { addXp } from './progression.js';
import { add } from './inventory.js';
export const currentGoals = (state, n = 3) => GOALS.filter(g => !state.goalsDone.includes(g.id)).slice(0, n);
export function checkGoals(state) {
  const done = GOALS.filter(g => !state.goalsDone.includes(g.id) && g.check(state));
  for (const g of done) {
    state.goalsDone.push(g.id);
    if (g.reward.xp) addXp(state, g.reward.xp);
    for (const [k, n] of Object.entries(g.reward.res || {})) add(state.inv, k, n);
  }
  return done;
}
// flags: o karede olan olaylar ({moved:true} gibi). Adım ilerlerse true.
export function tutorialAdvance(state, flags) {
  const step = TUTORIAL[state.tutorialStep];
  if (!step || !flags[step.ev]) return false;
  state.tutorialStep++; return true;
}
