import { iconURL } from '../game/sprites.js';
import { xpForLevel } from '../logic/progression.js';
const $ = id => document.getElementById(id);
const INV = [['odun', 'odun'], ['tas', 'tas'], ['bakir', 'bakir'], ['bakir_kulce', 'bakir_kulce'], ['lif', 'lif'], ['gem', 'gem'], ['altin', 'altin'], ['mesale', 'mesale_ic']];
export function initHud() {
  $('inv').innerHTML = INV.map(([k, ic]) => `<span class="it" id="it-${k}"><img src="${iconURL(ic)}" alt=""><b id="iv-${k}">0</b></span>`).join('');
}
export function updateHud(state, stats, phase) {
  for (const [k] of INV) { const n = state.inv[k] || 0; $('iv-' + k).textContent = n; $('it-' + k).hidden = n === 0 && !['odun', 'tas', 'altin'].includes(k); }
  $('hpb').style.width = Math.max(0, state.hp / stats.maxHp * 100) + '%';
  $('hpt').textContent = `${Math.ceil(Math.max(0, state.hp))}/${Math.round(stats.maxHp)}`;
  $('xpb').style.width = (state.xp / xpForLevel(state.level) * 100) + '%';
  $('lvl').textContent = state.level; $('sp').hidden = !state.sp; $('sp').textContent = `+${state.sp} puan`;
  const cyc = phase.cfg.day + phase.cfg.dusk + phase.cfg.night;
  $('cd').style.left = `calc(${phase.cycleT / cyc * 100}% - 2px)`;
  $('ci').textContent = phase.name === 'gece' ? '☾' : phase.name === 'aksam' ? '◐' : '☀';
  $('ct').textContent = `${phase.name === 'gece' ? 'Gece' : phase.name === 'aksam' ? 'Akşam' : 'Gündüz'} · Gün ${phase.dayIndex + 1}`;
}
let bt = 0;
export function banner(text, color = '#fff6e0') { const b = $('banner'); b.textContent = text; b.style.color = color; b.style.opacity = 1; clearTimeout(bt); bt = setTimeout(() => b.style.opacity = 0, 2600); }
