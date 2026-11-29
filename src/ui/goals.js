import { currentGoals } from '../logic/goals.js';
import { TUTORIAL } from '../data/goals.js';
const $ = id => document.getElementById(id);
let justDone = [];
export function markDone(goals) { justDone = goals.map(g => g.ad); setTimeout(() => { justDone = []; }, 1600); }
export function renderGoals(state) {
  const items = [...justDone.map(ad => `<div class="g done">${ad}</div>`), ...currentGoals(state, 3 - Math.min(2, justDone.length)).map(g => `<div class="g">${g.ad}</div>`)];
  const html = items.join('') || '<div class="g done">Bütün hedefler tamam!</div>';
  if ($('glist').innerHTML !== html) $('glist').innerHTML = html;
}
export function renderTutorial(state) {
  const step = TUTORIAL[state.tutorialStep];
  $('tut').hidden = !step;
  if (step && $('tut').textContent !== step.text) $('tut').textContent = step.text;
}
