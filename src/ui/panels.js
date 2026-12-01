import { RECIPES, RESOURCES } from '../data/items.js';
import { canCraft, craft } from '../logic/crafting.js';
import { SKILLS, BRANCHES, SKILL } from '../data/skills.js';
import { canLearn, learn, rank } from '../logic/skills.js';
import { RARITY, SLOT_NAMES, EQUIP_SLOTS } from '../data/equipment.js';
import { bagCells, BAG_SIZE, equipItem, unequip } from '../logic/equip.js';
import { iconURL } from '../game/sprites.js';

const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const REASON = { malzeme: 'Malzeme yetmiyor', kilitli: 'Kilitli (sonraki sürümde)', zaten: 'Zaten var', onceki: 'Önce bir alt kademeyi yap' };
const REQ_NAME = { tezgah: 'Tezgâh', firin: 'Fırın' };
const NEED_TXT = { yapi: { tezgah: 'Önce tezgâh kur', firin: 'Önce fırın kur' }, uzak: { tezgah: 'Tezgâha yaklaş', firin: 'Fırına yaklaş' } };
const STAT_TXT = { damage: 'hasar', armor: 'zırh', maxHp: 'can', chestChance: 'sandık şansı', gatherSpeed: 'toplama hızı', moveSpeed: 'hız', lightRadius: 'ışık' };
const RES_ICON = { odun: 'odun', tas: 'tas', gem: 'gem', bakir: 'bakir', lif: 'lif', bakir_kulce: 'bakir_kulce', demir_kulce: 'tas', mesale: 'mesale_ic', altin: 'altin' };
const RES_AD = { ...Object.fromEntries(Object.entries(RESOURCES).map(([k, v]) => [k, v.ad])), mesale: 'Meşale' };
const SELL = { c: 3, r: 9, e: 24, l: 60 };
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
    $('panel').addEventListener('mouseover', e => { const h = e.target.closest('[data-hover]'); if (h && this.name === 'canta' && this.sel !== h.dataset.hover) { this.sel = h.dataset.hover; this.render(); } });
  }
  get isOpen() { return !!this.name; }
  toggle(name) { if (this.name === name) this.close(); else this.open(name); }
  open(name) { this.name = name; this.confirmNew = false; this.sel = null; this.scene.paused = true; this.render(); $('panel').hidden = false; this.scene.flags[{ canta: 'bag', yetenek: 'skills' }[name]] = true; }
  close() { this.name = null; $('panel').hidden = true; this.scene.paused = false; }
  render() { if (this.name) $('panel').innerHTML = `<div class="pn">${this[this.name]()}</div>`; }

  uretim() {
    const s = this.scene.state;
    const cards = RECIPES.filter(r => !(r.gives.kind === 'tool' && r.gives.tier > s.tools[r.gives.id] + 1)).map(r => {
      const c = canCraft(s, r.id, this.scene.near());
      const needs = Object.entries(r.needs).map(([k, n]) => `<span class="${(s.inv[k] || 0) >= n ? 'ok' : 'no'}"><img src="${iconURL(RES_ICON[k])}" style="width:16px;height:16px;vertical-align:-3px" alt=""> ${s.inv[k] || 0}/${n}</span>`).join('');
      const why = c.ok ? (r.requires ? `${REQ_NAME[r.requires]} yanında ✓` : '') : NEED_TXT[c.reason]?.[r.requires] || REASON[c.reason];
      return `<div class="card"><div class="hd"><img src="${iconURL(recipeIcon(r))}" alt="">${esc(r.ad)}</div><div class="need">${needs}</div><div class="why">${why}</div>
        <button class="btn" data-act="craft" data-v="${r.id}" ${c.ok ? '' : 'disabled'}>${c.reason === 'zaten' ? 'Var' : 'Yap'}</button></div>`;
    }).join('');
    return `<h2>Üretim <small>Esc: kapat</small></h2><div class="cards">${cards}</div>`;
  }

  // Büyük envanter: solda kuşanma yuvaları, sağda 40 hücrelik ızgara.
  canta() {
    const s = this.scene.state, st = this.scene.stats, stats = it => Object.entries(it.stats).map(([a, v]) => fmtStat(a, v)).join(', ');
    const slots = EQUIP_SLOTS.map(k => { const it = s.equipped[k], ic = k.startsWith('tilsim') ? 'tilsim' : k;
      return it ? `<button class="slot full" data-act="unequip" data-v="${k}" title="${esc(it.ad)}: ${stats(it)} (tıkla: çıkar)"><img src="${iconURL(ic)}" alt=""><span class="r-${it.rarity}">${esc(it.ad)}</span></button>`
        : `<div class="slot empty"><img src="${iconURL(ic)}" alt="">${SLOT_NAMES[k]}</div>`; }).join('');
    const cells = bagCells(s).map(c => {
      if (c.kind === 'res') return `<div class="cell" title="${esc(RES_AD[c.id] || c.id)}"><img src="${iconURL(RES_ICON[c.id] || c.id)}" alt=""><b>${c.n}</b></div>`;
      if (c.kind === 'yapi') return `<div class="cell" title="${REQ_NAME[c.id]} (kurulacak)"><img src="${iconURL(c.id)}" alt=""><b>${c.n}</b><button class="btn kur" data-act="build" data-v="${c.id}">Kur</button></div>`;
      const it = c.item;
      return `<div class="cell it ${it.rarity}" data-act="equip" data-v="${it.id}" data-hover="${it.id}" title="${esc(it.ad)}: ${stats(it)} (tıkla: kuşan)"><img src="${iconURL(it.slot)}" alt=""><button class="btn alt kur" data-act="sell" data-v="${it.id}">Sat</button></div>`;
    });
    while (cells.length < BAG_SIZE) cells.push('<div class="cell"></div>');
    const sel = s.bag.find(x => x.id === this.sel);
    const detail = sel ? `<span class="r-${sel.rarity}">${esc(sel.ad)}</span> · ${RARITY[sel.rarity].ad} ${SLOT_NAMES[sel.slot].toLowerCase()} · ${stats(sel)} · satış: +${SELL[sel.rarity]} altın`
      : '<span class="stat">Eşyaya tıkla: kuşan. "Sat" ile sat. Kuşanılan eşyaya tıkla: çıkar.</span>';
    return `<h2>Envanter <small>${bagCells(s).length}/${BAG_SIZE} · Esc: kapat</small></h2>
      <div class="bagwrap"><div class="eqp">${slots}<div class="power">Hasar ${Math.round(st.damage)} · Zırh ${Math.round(st.armor)} · Can ${Math.round(st.maxHp)}</div></div>
      <div><div class="grid">${cells.join('')}</div><div class="detail">${detail}</div></div></div>`;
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

  // ESC menüsü: üstte düğmeler, altta Oynanış / Ayarlar sekmeleri.
  menu() {
    const tab = this.tab || 'oynanis', muted = this.scene.audio.muted;
    const body = tab === 'oynanis' ? `<p><kbd>WASD</kbd> ya da oklar: yürü · <kbd>Boşluk</kbd>: yuvarlanıp kaç<br>
      Ağaç ve taşın yanında dur: kendiliğinden toplar · canavarlara kendiliğinden vurur<br>
      <kbd>C</kbd> üretim · <kbd>I</kbd> envanter · <kbd>K</kbd> yetenekler · <kbd>T</kbd> meşale · <kbd>M</kbd> ses<br>
      Fare: yapının ya da meşalenin yerini seç · Sol tık ya da <kbd>E</kbd>: koy · Sağ tık ya da <kbd>Esc</kbd>: vazgeç<br>
      Kıyıda <kbd>E</kbd>: denizden toprak yükselt</p>
      <p>Gündüz kaynak topla ve üret. Aletleri tezgâhın, külçeyi fırının yanında yaparsın. Gece karanlıkta canavarlar doğar:
      meşale dik, ışıkta doğamazlar. Canavarlardan ve sandıklardan eşya düşer; envanterden kuşan. Oyun kendiliğinden kaydedilir.</p>`
      : `<p><button class="btn alt" data-act="mute">Ses: ${muted ? 'kapalı' : 'açık'}</button></p>`;
    return `<h2>Menü</h2><div class="menu">
      <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center"><button class="btn" data-act="close">Devam et</button>
      <button class="btn alt" data-act="intro">Girişi tekrar izle</button>
      ${this.confirmNew ? '' : '<button class="btn alt" data-act="asknew">Yeni oyun</button>'}</div>
      ${this.confirmNew ? `<p style="color:#ff8a9a">Bütün ilerleme silinecek. Emin misin?</p><div style="display:flex;gap:8px"><button class="btn" data-act="newgame">Evet, yeni oyun</button><button class="btn alt" data-act="nonew">Vazgeç</button></div>` : ''}
      <div class="tabs"><button class="btn alt ${tab === 'oynanis' ? 'on' : ''}" data-act="tab" data-v="oynanis">Oynanış</button><button class="btn alt ${tab === 'ayarlar' ? 'on' : ''}" data-act="tab" data-v="ayarlar">Ayarlar</button></div>
      ${body}</div>`;
  }

  act(a, v) {
    const sc = this.scene, s = sc.state;
    if (a === 'close') return this.close();
    if (a === 'craft') { if (craft(s, v, sc.near())) sc.onCrafted(v); }
    if (a === 'learn') { if (learn(s, v)) { sc.refreshStats(); sc.sfx('level'); } }
    if (a === 'equip') { if (equipItem(s, v)) { this.sel = null; sc.refreshStats(); sc.sfx('craft'); } }
    if (a === 'unequip') { if (unequip(s, v)) sc.refreshStats(); }
    if (a === 'sell') { const i = s.bag.findIndex(x => x.id === v); if (i >= 0) { s.inv.altin = (s.inv.altin || 0) + SELL[s.bag[i].rarity]; s.bag.splice(i, 1); this.sel = null; sc.sfx('pickup'); } }
    if (a === 'build') { this.close(); return sc.startStructure(v); }
    if (a === 'tab') this.tab = v;
    if (a === 'mute') sc.audio.toggle();
    if (a === 'intro') { this.close(); return sc.playIntro(); }
    if (a === 'asknew') this.confirmNew = true;
    if (a === 'nonew') this.confirmNew = false;
    if (a === 'newgame') return sc.newGame();
    sc.save?.(); this.render();
  }
}
