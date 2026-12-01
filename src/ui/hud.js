import { iconURL } from '../game/sprites.js';
import { xpForLevel } from '../logic/progression.js';
const $ = id => document.getElementById(id);
// Alt ikon şeridi: aletler (kademe ikonu), meşale ve kaynaklar. Hiç yazı yok; sayılar köşede.
const RES = [['mesale', 'mesale_ic', true], ['odun', 'odun', true], ['tas', 'tas', true], ['bakir', 'bakir'], ['bakir_kulce', 'bakir_kulce'], ['lif', 'lif'], ['gem', 'gem']];
export function initHud() {
  $('inv').innerHTML = `<span class="it"><img src="${iconURL('altin')}" alt="Altın"><b id="iv-altin">0</b></span>`;
}
let lastBar = '';
// Şeritteki eşyalar sırayla (1-9 tuşları bunları seçer).
export function hotbarItems(state) {
  return [...['balta', 'kazma', 'kilic'].map(k => ({ id: k, icon: `${k}_t${state.tools[k]}` })),
    ...RES.filter(([k, , always]) => always || (state.inv[k] || 0) > 0).map(([k, ic]) => ({ id: k, icon: ic, n: state.inv[k] || 0 }))];
}
function renderHotbar(state) {
  const hand = state.hand || 0;
  const html = hotbarItems(state).slice(0, 9).map((it, i) => `<div class="hc ${i === hand ? 'on' : ''}" data-i="${i}"><i>${i + 1}</i><img src="${iconURL(it.icon)}" alt="">${it.n !== undefined ? `<b>${it.n}</b>` : ''}</div>`).join('');
  if (html !== lastBar) { lastBar = html; $('hotbar').innerHTML = html; }
}
export function updateHud(state, stats, phase) {
  $('iv-altin').textContent = state.inv.altin || 0;
  renderHotbar(state);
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
