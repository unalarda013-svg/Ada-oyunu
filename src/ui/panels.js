import { RECIPES, RESOURCES } from '../data/items.js';
import { canCraft, craft } from '../logic/crafting.js';
import { SKILLS, BRANCHES, SKILL } from '../data/skills.js';
import { canLearn, learn, rank } from '../logic/skills.js';
import { RARITY, SLOT_NAMES, RARITIES } from '../data/equipment.js';
import { iconURL } from '../game/sprites.js';

const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const REASON = { malzeme: 'Malzeme yetmiyor', yapi: 'Önce gerekli yapıyı kur', kilitli: 'Kilitli (sonraki sürümde)', zaten: 'Zaten var', onceki: 'Önce bir alt kademeyi yap' };
const REQ_NAME = { tezgah: 'Tezgâh', firin: 'Fırın' };
const STAT_TXT = { damage: 'hasar', armor: 'zırh', maxHp: 'can', chestChance: 'sandık şansı', gatherSpeed: 'toplama hızı', moveSpeed: 'hız', lightRadius: 'ışık' };
const RES_ICON = { odun: 'odun', tas: 'tas', gem: 'gem', bakir: 'bakir', lif: 'lif', bakir_kulce: 'bakir_kulce', demir_kulce: 'tas' };
const SELL = { c: 1, r: 3, e: 8, l: 20 };
const fmtStat = (k, v) => `+${['chestChance', 'gatherSpeed', 'lightRadius'].includes(k) ? Math.round(v * 100) + '%' : Math.round(v * 10) / 10} ${STAT_TXT[k] || k}`;

function recipeIcon(r) {
  const g = r.gives;
  if (g.kind === 'tool') return `${g.id}_t${g.tier}`;
  if (g.kind === 'structure') return g.id;
  return g.id === 'mesale' ? 'mesale_ic' : g.id;
}

// Oyunu durduran HTML paneller. scene: GameScene (state, refreshStats, onCrafted, newGame).
export class Panels {
  constructor(scene) {
    this.scene = scene; this.name = null; this.confirmNew = false;
    $('panel').addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b) this.act(b.dataset.act, b.dataset.v); });
  }
  get isOpen() { return !!this.name; }
  toggle(name) { if (this.name === name) this.close(); else this.open(name); }
  open(name) { this.name = name; this.confirmNew = false; this.scene.paused = true; this.render(); $('panel').hidden = false; this.scene.flags[{ canta: 'bag', yetenek: 'skills' }[name]] = true; }
  close() { this.name = null; $('panel').hidden = true; this.scene.paused = false; }
  render() { if (this.name) $('panel').innerHTML = `<div class="pn">${this[this.name]()}</div>`; }

  uretim() {
    const s = this.scene.state;
    const cards = RECIPES.filter(r => !(r.gives.kind === 'tool' && r.gives.tier > s.tools[r.gives.id] + 1)).map(r => {
      const c = canCraft(s, r.id, this.scene.near());
      const needs = Object.entries(r.needs).map(([k, n]) => `<span class="${(s.inv[k] || 0) >= n ? 'ok' : 'no'}"><img src="${iconURL(RES_ICON[k])}" style="width:16px;height:16px;vertical-align:-3px" alt=""> ${s.inv[k] || 0}/${n}</span>`).join('');
      const why = c.ok ? (r.requires ? `${REQ_NAME[r.requires]} gerekir ✓` : '') : REASON[c.reason] + (c.reason === 'yapi' ? `: ${REQ_NAME[r.requires]}` : '');
      return `<div class="card"><div class="hd"><img src="${iconURL(recipeIcon(r))}" alt="">${esc(r.ad)}</div><div class="need">${needs}</div><div class="why">${why}</div>
        <button class="btn" data-act="craft" data-v="${r.id}" ${c.ok ? '' : 'disabled'}>${c.reason === 'zaten' ? 'Var' : 'Yap'}</button></div>`;
    }).join('');
    return `<h2>Üretim <small>Esc: kapat</small></h2><div class="cards">${cards}</div>`;
  }

  canta() {
    const s = this.scene.state, st = this.scene.stats;
    const slots = Object.entries(SLOT_NAMES).map(([k, ad]) => { const it = s.equipped[k];
      return `<div class="slot"><b>${ad}</b><br>${it ? `<span class="r-${it.rarity}">${esc(it.ad)}</span><div class="stat">${Object.entries(it.stats).map(([a, v]) => fmtStat(a, v)).join(', ')}</div><button class="btn alt" data-act="unequip" data-v="${k}">Çıkar</button>` : '<span class="stat">Boş</span>'}</div>`; }).join('');
    const order = Object.fromEntries(RARITIES.map((r, i) => [r.id, -i]));
    const bag = [...s.bag].sort((a, b) => order[a.rarity] - order[b.rarity]).map(it =>
      `<div class="card"><div class="hd"><img src="${iconURL(it.slot)}" alt=""><span class="r-${it.rarity}">${esc(it.ad)}</span></div>
       <div class="stat">${RARITY[it.rarity].ad} ${SLOT_NAMES[it.slot].toLowerCase()} · ${Object.entries(it.stats).map(([a, v]) => fmtStat(a, v)).join(', ')}</div>
       <div style="display:flex;gap:6px"><button class="btn" data-act="equip" data-v="${it.id}">Kuşan</button><button class="btn alt" data-act="sell" data-v="${it.id}">Sat (+${SELL[it.rarity]} gök taşı)</button></div></div>`).join('');
    return `<h2>Çanta <small>Hasar ${Math.round(st.damage)} · Zırh ${Math.round(st.armor)} · Can ${Math.round(st.maxHp)} · Esc: kapat</small></h2>
      <div class="eq">${slots}</div><div class="cards">${bag || '<p class="stat">Çantan boş. Canavarlardan ve sandıklardan eşya düşer.</p>'}</div>`;
  }

  yetenek() {
    const s = this.scene.state;
    const cols = Object.entries(BRANCHES).map(([dal, ad]) => `<div class="col"><h3>${ad}</h3>${SKILLS.filter(k => k.dal === dal).map(k => {
      const c = canLearn(s, k.id), r = rank(s, k.id), locked = c.reason === 'onkosul';
      return `<div class="node ${locked ? 'locked' : ''}"><b>${esc(k.ad)}</b> <span class="rk">${r}/${k.max}</span><div class="stat">${esc(k.desc)}</div>
        ${locked ? `<div class="why">Önce: ${esc(SKILL[k.needs[0]].ad)} ${k.needs[1]}</div>` : ''}
        ${r < k.max ? `<button class="btn" data-act="learn" data-v="${k.id}" ${c.ok ? '' : 'disabled'}>Öğren</button>` : '<span class="rk">Tamam</span>'}</div>`; }).join('')}</div>`).join('');
    return `<h2>Yetenek ağacı <small>${s.sp} puan · Seviye ${s.level} · Esc: kapat</small></h2><div class="tree">${cols}</div>`;
  }

  menu() {
    return `<h2>Menü</h2><div class="menu">
      <p><kbd>WASD</kbd> yürü · ağaç ve taşın yanında dur: kendiliğinden toplar · canavarlara kendiliğinden vurur<br>
      <kbd>Boşluk</kbd> yuvarlan · <kbd>T</kbd> meşale · <kbd>C</kbd> üretim · <kbd>I</kbd> çanta · <kbd>K</kbd> yetenekler · kıyıda <kbd>E</kbd> toprak yükselt · <kbd>M</kbd> ses</p>
      <p>Oyun otomatik kaydedilir.</p>
      <button class="btn" data-act="close">Devam et</button>
      ${this.confirmNew ? `<p style="color:#ff8a9a">Bütün ilerleme silinecek. Emin misin?</p><div style="display:flex;gap:8px"><button class="btn" data-act="newgame">Evet, yeni oyun</button><button class="btn alt" data-act="nonew">Vazgeç</button></div>`
        : '<button class="btn alt" data-act="asknew">Yeni oyun</button>'}</div>`;
  }

  act(a, v) {
    const sc = this.scene, s = sc.state;
    if (a === 'close') return this.close();
    if (a === 'craft') { if (craft(s, v, sc.near())) sc.onCrafted(v); }
    if (a === 'learn') { if (learn(s, v)) { sc.refreshStats(); sc.sfx('level'); } }
    if (a === 'equip') { const i = s.bag.findIndex(x => x.id === v); if (i >= 0) { const it = s.bag.splice(i, 1)[0]; if (s.equipped[it.slot]) s.bag.push(s.equipped[it.slot]); s.equipped[it.slot] = it; sc.refreshStats(); sc.sfx('craft'); } }
    if (a === 'unequip') { if (s.equipped[v]) { s.bag.push(s.equipped[v]); s.equipped[v] = null; sc.refreshStats(); } }
    if (a === 'sell') { const i = s.bag.findIndex(x => x.id === v); if (i >= 0) { s.inv.gem += SELL[s.bag[i].rarity]; s.bag.splice(i, 1); sc.sfx('pickup'); } }
    if (a === 'asknew') this.confirmNew = true;
    if (a === 'nonew') this.confirmNew = false;
    if (a === 'newgame') return sc.newGame();
    sc.save?.(); this.render();
  }
}
