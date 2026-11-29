import { currentGoals } from '../logic/goals.js';
import { TUTORIAL } from '../data/goals.js';
const $ = id => document.getElementById(id);
let justDone = [];
export function markDone(goals) { justDone = goals.map(g => g.ad); setTimeout(() => { justDone = []; }, 1600); }
// Hedef paneli: öğretici adımı varsa en üstte "Şimdi: ..." satırı, altında hedefler.
export function renderGoals(state) {
  const step = TUTORIAL[state.tutorialStep], n = step ? 2 : 3;
  const items = [...(step ? [`<div class="g now">Şimdi: ${step.text}</div>`] : []), ...justDone.map(ad => `<div class="g done">${ad}</div>`),
    ...currentGoals(state, n - Math.min(n - 1, justDone.length)).map(g => `<div class="g">${g.ad}</div>`)];
  const html = items.join('') || '<div class="g done">Bütün hedefler tamam!</div>';
  if ($('glist').innerHTML !== html) $('glist').innerHTML = html;
}
