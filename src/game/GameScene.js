import { CONFIG } from '../data/config.js';
import { MONSTERS } from '../data/monsters.js';
import { RARITY } from '../data/equipment.js';
import { makeRng } from '../logic/rng.js';
import { phaseAt } from '../logic/daycycle.js';
import { newState } from '../logic/state.js';
import { isLand, LAND_W, LAND_H } from '../logic/land.js';
import { buildLand, buyableParcels, parcelPrice, parcelAt, CAMP_TILE, PARCEL, key } from '../logic/parcels.js';
import { START_NODES, TREE_KINDS, parcelNodes, RESOURCE_CAP, pickRespawn, canMine, hitDamage, chooseKind } from '../logic/resources.js';
import { computeStats, toolPower } from '../logic/stats.js';
import { addXp } from '../logic/progression.js';
import { serialize, deserialize } from '../logic/save.js';
import { rollMonsterDrop, rollChest } from '../logic/loot.js';
import { pickSpawnPoint, monsterTypeFor } from '../logic/spawn.js';
import { registerTextures } from './sprites.js';
import { World, TILE, S, tileToWorld } from './world.js';
import { Player } from './player.js';
import { Monsters } from './monsters.js';
import { Lighting } from './lighting.js';
import { makeFx } from './fx.js';
import { makeAudio } from './audio.js';
import { initHud, updateHud, banner, hotbarItems } from '../ui/hud.js';
import { Panels } from '../ui/panels.js';
import { renderMinimap } from '../ui/minimap.js';
import { LIGHTHOUSE } from '../logic/parcels.js';
import { renderGoals, markDone } from '../ui/goals.js';
import { checkGoals, tutorialAdvance } from '../logic/goals.js';
import { nearestLand } from '../logic/land.js';
import { STRUCTURES } from '../data/items.js';
import { Placer } from './placer.js';
import { nearStations } from '../logic/stations.js';
import { placeStructureState } from '../logic/crafting.js';
import { bagHasRoom } from '../logic/equip.js';

// Başlangıç adası herkes için aynı (sabit tohum); sonraki topraklar oyunun kendi tohumuyla.
export const START_SEED = 20261129;
export const RES_DEF = {
  tree: { hp: 4, r: 0.3, tool: 'balta', xp: 2, dead: 'stump' }, rock: { hp: 5, r: 0.45, tool: 'kazma', xp: 3, dead: 'rubble' },
  crystal: { hp: 6, r: 0.45, tool: 'kazma', xp: 5, dead: 'rubble' }, copper: { hp: 6, r: 0.45, tool: 'kazma', xp: 4, dead: 'rubble' },
};
const RES_NAMES = { odun: 'odun', tas: 'taş', gem: 'gök taşı', bakir: 'bakır', lif: 'lif', bakir_kulce: 'bakır külçe', altin: 'altın' };
const RES_ICON = { odun: 'odun0', tas: 'tas0', gem: 'gem0', bakir: 'bakir0', lif: 'lif0', bakir_kulce: 'bakir_kulce0', altin: 'altin0' };
const RES_COL = { odun: '#e0b070', tas: '#d0d0de', gem: '#6fd3ff', bakir: '#f0a060', lif: '#b0d878', bakir_kulce: '#ffc08a', altin: '#ffcf4a' };

export class GameScene extends Phaser.Scene {
  constructor() { super('game'); }
  // Kenney ağaç çizimleri (CC0)
  preload() { for (const k of TREE_KINDS) if (k.startsWith('k_')) { const [, pack, n] = k.split('_'); this.load.image(k, `assets/tiles/${pack}/tile_${n}.png`); } }

  create() {
    registerTextures(this);
    this.fx = makeFx(this);
    this.audio = makeAudio();
    this.sfx = n => this.audio.sfx(n);
    this.rng = makeRng(Date.now() & 0xffffffff);
    let raw = null; try { raw = localStorage.getItem(CONFIG.saveKey); } catch {}
    const loaded = deserialize(raw), saved = loaded;
    this.boot(saved);
    initHud();
    this.saveT = 0;
    document.addEventListener('visibilitychange', () => { if (document.hidden) this.save(); });
    this.keys = this.input.keyboard.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT,SPACE,T,E,C,I,K,M,ESC,ONE,TWO,THREE,FOUR,FIVE,SIX,SEVEN,EIGHT,NINE');
    this.flags = {};
    this.panels = new Panels(this);
    this.placer = new Placer(this);
    const free = () => !this.placer.active;
    this.keys.T.on('down', () => !this.paused && free() && this.startTorch());
    this.keys.C.on('down', () => free() && this.panels.toggle('uretim'));
    this.keys.I.on('down', () => free() && this.panels.toggle('canta'));
    this.keys.K.on('down', () => free() && this.panels.toggle('yetenek'));
    this.keys.ESC.on('down', () => { if (this.placer.active) return this.placer.cancel(); if (this.plotPreview) return this.cancelPlot(); this.panels.isOpen ? this.panels.close() : this.panels.open('menu'); });
    this.keys.E.on('down', () => { if (this.paused) return; if (this.placer.active) this.placer.confirm(); else this.landAction(); });
    this.keys.M.on('down', () => { this.audio.toggle(); banner(`Ses ${this.audio.muted ? 'kapalı' : 'açık'}`); if (this.panels.name === 'menu') this.panels.render(); });
    ['ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN', 'EIGHT', 'NINE'].forEach((k, i) => this.keys[k].on('down', () => !this.paused && free() && this.selectHand(i)));
    document.getElementById('hotbar').onclick = e => { const c = e.target.closest('[data-i]'); if (c && !this.paused && free()) this.selectHand(+c.dataset.i); };
    document.getElementById('goalsh').onclick = () => { const g = document.getElementById('goals'); g.classList.toggle('mini'); document.getElementById('goalsh').textContent = g.classList.contains('mini') ? 'HEDEF ▸' : 'HEDEFLER ▾'; };
    document.getElementById('invbtn').onclick = () => free() && this.panels.toggle('canta');
    this.cameras.main.setBounds(-TILE * 10, -TILE * 10, LAND_W * TILE + TILE * 20, LAND_H * TILE + TILE * 20);
    this.cameras.main.startFollow(this.player.spr, true, 0.12, 0.12);
    window.__ada = this.debugApi();
    if (raw && !saved) banner('Kayıt okunamadı, yeni oyun başladı', '#ff8a9a');
    else if (loaded?.migrated) { banner('Yeni sürüm: dünya yeniden kuruldu. İlerlemen korundu.', '#ffe08a'); this.save(); }
    else banner(saved ? 'Tekrar hoş geldin' : 'Ada', '#ffe08a');
    if (!saved && CONFIG.intro) this.playIntro();
  }

  // Giriş sahnesi oyunun üstünde oynar; bu sırada oyun ve arayüz durur.
  playIntro() {
    if (this.scene.isActive('intro')) return;
    this.paused = true; this.input.keyboard.enabled = false; this.input.enabled = false;
    document.getElementById('ui').style.visibility = 'hidden';
    this.scene.launch('intro', { onDone: () => this.endIntro() }); this.scene.bringToTop('intro');
  }
  endIntro() {
    this.scene.stop('intro');
    this.input.keyboard.enabled = true; this.input.enabled = true; this.input.keyboard.resetKeys();
    document.getElementById('ui').style.visibility = '';
    this.state.introSeen = true; this.paused = false; this.save();
  }

  save() { if (this.resetting) return; try { localStorage.setItem(CONFIG.saveKey, serialize(this.state)); } catch {} }

  boot(saved) {
    this.state = saved?.state || newState(Math.floor(Math.random() * 1e9));
    this.land = buildLand(this.state.parcels, START_SEED);
    if (!this.state.resNodes) this.state.resNodes = START_NODES.map(n => ({ ...n }));
    this.state.resNodes = this.state.resNodes.filter(n => n.k !== 'crystal' && isLand(this.land, n.tx, n.ty));
    this.world = new World(this, this.land, START_SEED);
    this.res = []; this.pickups = []; this.respawnT = 40;
    for (const n of this.state.resNodes) { const r = this.addRes(n.k, n.tx, n.ty, n); if (n.dead) { r.dead = true; r.gone = n.gone ?? 30; r.img.setTexture(RES_DEF[n.k].dead + '0'); } }
    this.refreshGhosts();
    const c = tileToWorld(CAMP_TILE.tx, CAMP_TILE.ty);
    this.camp = { x: c.x, y: c.y };
    this.fire = this.add.image(c.x, c.y + TILE * 0.3, 'fire0').setScale(S).setOrigin(0.5, 1).setDepth(c.y);
    this.placedImgs = (this.state.placed || []).map(p => this.add.image(p.x, p.y, p.id + '0').setScale(S).setOrigin(0.5, 1).setDepth(p.y));
    this.torchImgs = this.state.torches.map(t => this.add.image(t.x, t.y, 'torch0').setScale(S).setOrigin(0.5, 1).setDepth(t.y));
    this.player = new Player(this, c.x, c.y + TILE * 1.5);
    this.monsters = new Monsters(this);
    this.lighting = new Lighting(this);
    this.atkCD = 0; this.hitCD = 0; this.wasNight = false; this.warned = false;
    this.refreshStats();
    if (!(this.state.hp > 0)) this.state.hp = this.stats.maxHp;
  }

  addRes(k, tx, ty, saved = null) {
    const p = tileToWorld(tx, ty), d = RES_DEF[k];
    const tex = k === 'tree' ? TREE_KINDS[saved?.v || 0] : k + '0';
    const img = this.add.image(p.x, p.y + TILE * 0.4, tex).setScale(S).setOrigin(0.5, 1).setDepth(p.y + TILE * 0.4);
    const node = { k, tx, ty, x: p.x, y: p.y + TILE * 0.4, img, hp: d.hp, max: d.hp, r: d.r * TILE, dead: false, gone: 0, saved };
    this.res.push(node); return node;
  }

  refreshStats() { this.stats = computeStats(this.state); this.state.hp = Math.min(this.state.hp, this.stats.maxHp); }

  // ---------- ödüller ----------
  gainXp(n) {
    const lv = addXp(this.state, n);
    if (lv) { this.save(); banner(`Seviye ${this.state.level}! +${lv} yetenek puanı (K)`, '#7fe08a'); this.fx.burst(this.player.x, this.player.y - TILE, 0x7fe08a, 24, 1.3); this.sfx('level'); }
  }
  give(res, n, x, y) {
    if (n <= 0) return;
    for (let i = 0; i < Math.min(n, 6); i++) {
      const it = this.add.image(x, y - TILE * 0.5, RES_ICON[res]).setScale(S * 0.8).setDepth(8200);
      const a = Math.random() * Math.PI * 2;
      this.tweens.add({ targets: it, x: x + Math.cos(a) * TILE * 0.7, y: y - TILE * 0.3 + Math.sin(a) * TILE * 0.4, duration: 250, ease: 'Quad.out', onComplete: () =>
        this.tweens.add({ targets: it, x: { getEnd: () => this.player.x }, y: { getEnd: () => this.player.y - TILE * 0.6 }, scale: S * 0.4, duration: 350, delay: 120 + i * 60, ease: 'Quad.in', onComplete: () => it.destroy() }) });
    }
    this.state.inv[res] = (this.state.inv[res] || 0) + n;
    this.fx.text(x, y - TILE * 1.2, `+${n} ${RES_NAMES[res]}`, RES_COL[res]);
    this.sfx('pickup');
  }
  dropChest(x, y, type) {
    const img = this.add.image(x, y, 'chest_' + type + '0').setScale(S).setOrigin(0.5, 1).setDepth(y);
    this.tweens.add({ targets: img, y: y - TILE * 0.5, duration: 250, yoyo: true, ease: 'Quad.out' });
    this.pickups.push({ kind: 'chest', type, x, y, img });
    this.fx.text(x, y - TILE * 1.2, { tahta: 'Sandık!', demir: 'Demir sandık!', altin: 'Altın sandık!' }[type], { tahta: '#ffcf4a', demir: '#c8f2ff', altin: '#ffe08a' }[type]);
    this.fx.burst(x, y - TILE * 0.3, { tahta: 0xffcf4a, demir: 0x6fd3ff, altin: 0xffe08a }[type], 18);
  }
  dropEquip(x, y, item) {
    const col = RARITY[item.rarity].color;
    const img = this.add.image(x, y, item.slot + '0').setScale(S).setOrigin(0.5, 1).setDepth(y).setTint(Phaser.Display.Color.HexStringToColor(col).color);
    this.tweens.add({ targets: img, y: y - TILE * 0.3, duration: 600, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    this.pickups.push({ kind: 'equip', item, x, y, img });
    this.fx.text(x, y - TILE * 1.2, item.ad, col);
  }
  applyDrop(d, x, y) {
    ({ x, y } = nearestLand(this.land, x, y - TILE * 0.2, TILE)); y += TILE * 0.2;
    if (d.kind === 'res') this.give(d.res, d.n, x, y);
    else if (d.kind === 'chest') this.dropChest(x, y, d.chest);
    else if (d.kind === 'equip') { const q = this.world.isWalkable(x + TILE * 0.4, y - TILE * 0.2) ? x + TILE * 0.4 : x; this.dropEquip(q, y, d.item); }
  }
  bagFullWarn() { const t = this.time.now; if (t - (this.bagWarnT || -1e9) > 3000) { this.bagWarnT = t; banner('Çanta dolu! Eşya yerde kaldı.', '#ff8a9a'); } }
  collect(p) {
    p.dead = true; if (p.kind === 'chest') p.img.destroy();
    if (p.kind === 'chest') {
      this.state.chestsOpened++; this.cameras.main.shake(120, 0.003); this.sfx('chest');
      const day = this.phase?.dayIndex || 0;
      rollChest(p.type, this.stats, this.rng, 1 + day).forEach((d, i) => this.time.delayedCall(i * 150, () => this.applyDrop(d, p.x, p.y)));
      banner({ tahta: 'Sandık açıldı', demir: 'Demir sandık açıldı!', altin: 'Altın sandık açıldı!' }[p.type], '#ffcf4a');
    } else {
      if (!bagHasRoom(this.state)) { p.dead = false; this.bagFullWarn(); return; }
      p.img.destroy(); this.state.bag.push(p.item); this.sfx('chest');
      banner(`${RARITY[p.item.rarity].ad}: ${p.item.ad} (I ile kuşan)`, RARITY[p.item.rarity].color);
    }
  }

  // ---------- meşale ----------
  // Şeritten eşya seç: elde görünür; meşale seçilince yerleştirme başlar.
  selectHand(i) {
    const it = hotbarItems(this.state)[i]; if (!it) return;
    this.state.hand = i; this.sfx('click');
    if (it.id === 'mesale') this.startTorch();
  }
  updateHand() {
    const it = hotbarItems(this.state)[this.state.hand || 0] || hotbarItems(this.state)[0], p = this.player;
    if (!this.handImg) this.handImg = this.add.image(0, 0, it.icon + '0').setScale(S * 0.75).setOrigin(0.2, 0.9);
    const left = p.face && p.face.x < 0;
    this.handImg.setTexture(it.icon + '0').setFlipX(left).setPosition(p.x + (left ? -1 : 1) * TILE * 0.32, p.y - TILE * 0.28).setDepth(p.y + 1).setVisible(!p.invulnerable);
  }
  // T: meşale önizlemesi; malzeme yerleştirince harcanır.
  startTorch() {
    const inv = this.state.inv;
    if (!((inv.mesale || 0) > 0 || inv.odun >= 2)) { banner('Meşale için 2 odun gerekli', '#e0b070'); return; }
    this.placer.start('torch', (x, y) => this.placeTorch(x, y));
  }
  placeTorch(x, y) {
    const inv = this.state.inv;
    if ((inv.mesale || 0) > 0) inv.mesale--; else if (inv.odun >= 2) inv.odun -= 2; else { banner('Meşale için 2 odun gerekli', '#e0b070'); return; }
    this.state.torches.push({ x, y });
    this.torchImgs.push(this.add.image(x, y, 'torch0').setScale(S).setOrigin(0.5, 1).setDepth(y));
    this.fx.burst(x, y - TILE * 0.8, 0xffb02e, 10); this.sfx('craft'); this.torchPlaced = true;
  }
  // Yerleştirmeyi engelleyen şeyler.
  obstacles() {
    return [...this.res.map(r => ({ x: r.x, y: r.y, r: r.r })), ...this.state.placed.map(p => ({ x: p.x, y: p.y, r: TILE * 0.5 })),
      ...this.state.torches.map(t => ({ x: t.x, y: t.y, r: TILE * 0.2 })), { x: this.camp.x, y: this.camp.y + TILE * 0.3, r: TILE * 0.5 }];
  }
  near() { return nearStations(this.state.placed, this.player.x, this.player.y, TILE); }
  getLights() {
    const k = this.stats.lightRadius;
    return [
      { x: this.camp.x, y: this.camp.y, r: TILE * 3 * k, warm: 1 },
      ...this.state.torches.map(t => ({ x: t.x, y: t.y - TILE * 0.6, r: TILE * 3.3 * k, warm: 1 })),
      ...(this.state.placed || []).filter(p => p.id === 'firin').map(p => ({ x: p.x, y: p.y - TILE * 0.4, r: TILE * 1.8 * k, warm: 1 })),
    ];
  }
  lit(x, y) { return this.getLights().some(l => Math.hypot(l.x - x, l.y - y) < l.r); }

  // ---------- savaş ----------
  hurtPlayer(dmg) {
    if (this.player.invulnerable || this.state.hp <= 0) return;
    const real = dmg * (1 - this.stats.armor / (this.stats.armor + 50));
    this.state.hp -= real; this.cameras.main.shake(100, 0.006); this.sfx('hurt');
    this.player.spr.setTint(0xff8080); this.time.delayedCall(120, () => this.player.spr.clearTint());
    if (this.state.hp <= 0) this.die();
  }
  die() {
    banner('Bayıldın! Kampta uyandın, biraz eşya kaybettin.', '#ff8a9a');
    this.state.inv.odun = Math.floor(this.state.inv.odun * 0.7); this.state.inv.tas = Math.floor(this.state.inv.tas * 0.7);
    this.state.hp = this.stats.maxHp; this.player.rollT = 0.6; // hemen iyileş, kısa süre dokunulmaz (kayıt asla 0 canla yazılmaz)
    this.cameras.main.fadeOut(400, 0, 0, 0);
    this.time.delayedCall(450, () => { this.player.setPos(this.camp.x, this.camp.y + TILE * 1.5); this.cameras.main.fadeIn(500); });
  }
  killMonster(m) {
    this.monsters.kill(m); this.state.kills++;
    this.fx.burst(m.x, m.y - TILE * 0.4, 0x8a6fd0, 14);
    this.gainXp(MONSTERS[m.type].xp);
    this.applyDrop(rollMonsterDrop(m.type, this.stats, this.rng, m.day), m.x, m.y);
  }

  inputDir() {
    const K = this.keys;
    return { x: (K.D.isDown || K.RIGHT.isDown ? 1 : 0) - (K.A.isDown || K.LEFT.isDown ? 1 : 0), y: (K.S.isDown || K.DOWN.isDown ? 1 : 0) - (K.W.isDown || K.UP.isDown ? 1 : 0) };
  }

  update(_, dms) {
    const dt = Math.min(0.05, dms / 1000);
    if (this.paused) return;
    const st = this.state, p = this.player;
    st.time += dt;
    const ph = this.phase = { ...phaseAt(st.time, CONFIG.day), cfg: CONFIG.day };
    if (Phaser.Input.Keyboard.JustDown(this.keys.SPACE)) p.tryRoll(this.stats);
    p.update(dt, this.inputDir(), this.stats, this.world, this.res.filter(r => !r.dead));
    this.world.update(dt);

    // saldırı önceliği canavarda, yoksa toplama
    this.atkCD -= dt; this.hitCD -= dt;
    const foe = this.monsters.list.filter(m => !m.dead).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0];
    if (foe && Math.hypot(foe.x - p.x, foe.y - p.y) < TILE * 1.5) {
      if (this.atkCD <= 0) {
        this.atkCD = 0.45 / this.stats.attackSpeed;
        const dmg = this.stats.damage * toolPower(st, 'kilic');
        foe.hp -= dmg; foe.flash = 0.1; this.sfx('hit');
        const a = Math.atan2(foe.y - p.y, foe.x - p.x), kx = foe.x + Math.cos(a) * TILE * 0.3, ky = foe.y + Math.sin(a) * TILE * 0.3; if (this.world.isWalkable(kx, ky - TILE * 0.2)) { foe.x = kx; foe.y = ky; }
        this.slash(p.x, p.y - TILE * 0.5, a); this.fx.text(foe.x, foe.y - TILE * 1.1, String(Math.round(dmg)), '#ffffff', 14);
        if (foe.hp <= 0) this.killMonster(foe);
      }
    } else if (this.hitCD <= 0) this.gatherTick();
    this.resourceTick(dt);
    for (const q of this.pickups) if (!q.dead && Math.hypot(q.x - p.x, q.y - p.y) < TILE * 0.8) this.collect(q);
    this.pickups = this.pickups.filter(q => !q.dead);

    // gece ve gündüz
    if (ph.name === 'gece') {
      this.monsters.spawnT -= dt;
      if (this.monsters.spawnT <= 0 && this.monsters.list.length < 10 + ph.dayIndex) {
        this.monsters.spawnT = 2.2;
        const pt = pickSpawnPoint(this.land, this.getLights(), p, this.rng, TILE);
        if (pt) this.monsters.add(monsterTypeFor(ph.dayIndex, this.rng), pt.x, pt.y, ph.dayIndex);
      }
      if (!this.wasNight) { banner('Gece çöktü, karanlıkta canavarlar doğuyor!', '#c9a6ff'); this.sfx('night'); }
    }
    if (ph.name === 'gun' && this.wasNight) { this.monsters.clearAll(); st.nightsSurvived++; banner('Sabah oldu', '#ffe08a'); this.warned = false; }
    if (ph.name === 'gun' && !this.warned && ph.cycleT > CONFIG.day.day - 20) { this.warned = true; banner('Akşam yaklaşıyor, meşale dik!', '#ffb02e'); }
    this.wasNight = ph.name === 'gece';
    this.monsters.update(dt, p, (x, y) => this.lit(x, y), d => this.hurtPlayer(d), (x, y) => this.world.isWalkable(x, y));
    if (ph.name === 'gun' && st.hp > 0 && st.hp < this.stats.maxHp) st.hp = Math.min(this.stats.maxHp, st.hp + dt * 2);

    const fr = Math.floor(st.time * 6) % 2;
    this.fire.setTexture('fire' + fr); this.torchImgs.forEach((t, i) => t.setTexture('torch' + ((fr + i) % 2)));
    this.lighting.render(ph, [...this.getLights(), { x: p.x, y: p.y - TILE * 0.5, r: TILE * 2.2 * this.stats.lightRadius }], st.time);
    // öğretici ve hedefler
    Object.assign(this.flags, { moved: this.flags.moved || p.moved, rolled: this.flags.rolled || p.rolled, gathered: this.flags.gathered || this.gathered, torch: this.flags.torch || this.torchPlaced });
    if (tutorialAdvance(st, this.flags)) this.sfx('pickup');
    this.gathered = this.torchPlaced = false;
    if ((this.goalT = (this.goalT || 0) + dt) > 0.5) {
      this.goalT = 0; const done = checkGoals(st);
      if (done.length) { markDone(done); banner('Hedef tamamlandı: ' + done[0].ad, '#7fe08a'); this.sfx('level'); }
      renderGoals(st);
    }
    this.placer.update(); this.updateHand();
    this.updatePrompt();
    if ((this.saveT += dt) >= CONFIG.autosaveEvery) { this.saveT = 0; this.save(); }
    this.audio.setMode(ph.name); this.audio.tick();
    if ((this.hudT = (this.hudT || 0) + dt) > 0.2) { this.hudT = 0; updateHud(st, this.stats, ph); }
    if ((this.mapT = (this.mapT || 0) + dt) > 0.5) { this.mapT = 0; renderMinimap(document.getElementById('minimap'), this.land, this.ghosts || [], this.player, LIGHTHOUSE.tile, TILE); }
  }

  // ---------- üretim sonrası ----------
  onCrafted(id) {
    this.flags.crafted = true; this.sfx('craft');
    this.save();
    if (STRUCTURES[id]) { this.panels.close(); this.startStructure(id); }
    if (id.includes('_')) this.refreshStats();
  }
  // Bekleyen yapıyı fareyle yerleştir; vazgeçilirse çantada "kurulacak" olarak kalır.
  startStructure(id) {
    if (!(this.state.pending[id] > 0)) return;
    banner(STRUCTURES[id].ad + ': fareyle yerini seç', '#ffe08a');
    this.placer.start(id, (x, y) => this.placeStructure(id, x, y));
  }
  placeStructure(id, x, y) {
    if (!placeStructureState(this.state, id, x, y)) return;
    const img = this.add.image(x, y, id + '0').setScale(S).setOrigin(0.5, 1).setDepth(y).setAlpha(0);
    this.tweens.add({ targets: img, alpha: 1, y: { from: y - TILE, to: y }, duration: 400, ease: 'Bounce.out' });
    this.placedImgs.push(img); this.fx.burst(x, y - TILE * 0.3, 0xe0b070, 14); this.sfx('craft');
    banner(STRUCTURES[id].ad + ' kuruldu!', '#ffe08a'); this.save();
  }

  // ---------- kaynakların yeniden çıkması ----------
  // Kırılan kaynağın kütüğü 30 sn sonra kaybolur; her 40 sn'de sınırın altındaysa başka bir yerde yenisi çıkar.
  resourceTick(dt) {
    const st = this.state;
    for (const r of this.res) if (r.dead && (r.gone -= dt) <= 0) {
      r.removed = true; this.tweens.add({ targets: r.img, alpha: 0, duration: 500, onComplete: () => r.img.destroy() });
    }
    if (this.res.some(r => r.removed)) { this.res = this.res.filter(r => !r.removed); st.resNodes = this.res.map(r => r.saved); }
    for (const r of this.res) if (r.dead && r.saved) r.saved.gone = r.gone;
    if ((this.respawnT -= dt) > 0) return;
    this.respawnT = 40;
    if (this.res.filter(r => !r.dead).length >= RESOURCE_CAP(st.parcels.length)) return;
    const avoid = this.obstacles().map(o => ({ x: o.x, y: o.y, r: o.r + TILE }));
    const t = pickRespawn(this.land, st.resNodes, avoid, this.player, this.rng, TILE); if (!t) return;
    const k = chooseKind(this.rng), n = k === 'tree' ? { k, tx: t.tx, ty: t.ty, v: Math.floor(this.rng() * TREE_KINDS.length) } : { k, tx: t.tx, ty: t.ty };
    st.resNodes.push(n); const node = this.addRes(n.k, n.tx, n.ty, n);
    node.img.setAlpha(0); this.tweens.add({ targets: node.img, alpha: 1, duration: 1200 });
  }

  // ---------- parsel satın alma ----------
  ghostList() { return buyableParcels(this.state.parcels).map(q => ({ ...q, price: parcelPrice(q.px, q.py, this.state.purchases) })); }
  refreshGhosts() { this.ghosts = this.ghostList(); this.world.drawGhosts(this.ghosts, this.plotPreview); }
  // Oyuncunun 1,5 kare yakınındaki deniz karesi alınabilir bir parsele aitse o parsel.
  nearParcel() {
    if (this.rising) return null;
    const p = this.player, cx = p.x / TILE, cy = (p.y - TILE * 0.2) / TILE;
    let best = null;
    for (let ty = Math.floor(cy - 2); ty <= cy + 2; ty++) for (let tx = Math.floor(cx - 2); tx <= cx + 2; tx++) {
      if (this.land.cells[ty * this.land.w + tx] !== 0) continue;
      const d = Math.hypot(tx + 0.5 - cx, ty + 0.5 - cy); if (d > 1.6 || (best && best.d <= d)) continue;
      const { px, py } = parcelAt(tx, ty), g = this.ghosts.find(q => q.px === px && q.py === py);
      if (g) best = { ...g, d };
    }
    return best;
  }
  updatePrompt() {
    const el = document.getElementById('prompt'); let txt = '';
    const gold = this.state.inv.altin || 0;
    if (this.plotPreview) txt = `<b>E</b>: onayla (${this.plotPreview.price} altın) · <b>Esc</b>: vazgeç`;
    else if (!this.paused && !this.placer?.active) { const q = this.nearParcel(); if (q) txt = `<b>E</b>: Toprak yükselt (${q.price} altın, sende ${gold})`; }
    el.hidden = !txt; if (txt && el.innerHTML !== txt) el.innerHTML = txt;
  }
  landAction() {
    if (this.plotPreview) return this.confirmPlot();
    const q = this.nearParcel(); if (!q) return;
    this.plotPreview = { px: q.px, py: q.py, price: q.price }; this.world.drawGhosts(this.ghosts, this.plotPreview);
  }
  cancelPlot() { this.plotPreview = null; this.world.drawGhosts(this.ghosts || [], null); }
  confirmPlot() {
    const st = this.state, pv = this.plotPreview;
    if ((st.inv.altin || 0) < pv.price) { banner(`${pv.price} altın gerekli (sende ${st.inv.altin || 0})`, '#ffcf4a'); return; }
    st.inv.altin -= pv.price; st.purchases++; st.parcels.push(key(pv.px, pv.py)); this.plotPreview = null; this.flags.bought = true; this.sfx('rise');
    this.rising = true; this.ghosts = this.ghosts.filter(q => q.px !== pv.px || q.py !== pv.py); this.world.drawGhosts(this.ghosts, null);
    banner('Toprak denizden yükseliyor!', '#c8f2ff');
    this.world.riseParcel(pv, buildLand(st.parcels, START_SEED), () => {
      this.rising = false; this.populateParcel(pv); this.refreshGhosts(); this.save();
    });
  }
  populateParcel(pv) {
    const p = this.player, rng = makeRng(this.state.seed + this.state.purchases * 7919);
    parcelNodes(this.land, pv, this.state.resNodes, rng, this.state.purchases).forEach((n, i) => {
      const w = tileToWorld(n.tx, n.ty); if (Math.hypot(w.x - p.x, w.y - p.y) < TILE * 1.2) return;
      this.state.resNodes.push(n); const node = this.addRes(n.k, n.tx, n.ty, n);
      node.img.setAlpha(0); this.tweens.add({ targets: node.img, alpha: 1, duration: 500, delay: i * 60 });
    });
  }
  newGame() { this.resetting = true; try { localStorage.removeItem(CONFIG.saveKey); } catch {} location.reload(); }

  gatherTick() {
    const p = this.player, st = this.state;
    const near = this.res.filter(o => !o.dead && Math.hypot(o.x - p.x, o.y - p.y) <= TILE * 1.25).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y));
    const r = near.find(o => canMine(o.k, st.tools).ok);
    if (!r) {
      if (near.length) { this.hitCD = 1; const t = this.time.now; if (t - (this.mineWarnT || -1e9) > 3000) { this.mineWarnT = t; banner(`Daha iyi kazma gerekli: ${canMine(near[0].k, st.tools).need}`, '#f0a060'); } }
      return;
    }
    const def = RES_DEF[r.k];
    this.hitCD = 0.42 / (this.stats.gatherSpeed * toolPower(st, def.tool));
    r.hp -= hitDamage(r.k, st.tools, r.hp); this.sfx(r.k === 'tree' ? 'chop' : 'mine'); this.gathered = true;
    this.tweens.add({ targets: r.img, x: r.x + (Math.random() < 0.5 ? -1 : 1) * S * 2, duration: 50, yoyo: true });
    this.fx.burst(r.x, r.y - TILE * (r.k === 'tree' ? 0.8 : 0.4), { tree: 0x5bb04a, crystal: 0x6fd3ff, copper: 0xf0a060, rock: 0xb8b8c6 }[r.k], 4);
    if (r.hp > 0) return;
    r.dead = true; r.gone = 30; r.img.setTexture(def.dead + '0'); if (r.saved) { r.saved.dead = true; r.saved.gone = 30; }
    const extra = n => n + (this.rng() < this.stats.extraYield % 1 ? 1 : 0) + Math.floor(this.stats.extraYield);
    if (r.k === 'tree') { this.give('odun', extra(3), r.x, r.y); if (this.rng() < 0.02 + this.stats.gemChance) this.give('gem', 1, r.x, r.y); if (this.rng() < 0.3) this.give('lif', 1, r.x, r.y); }
    if (r.k === 'rock') this.give('tas', extra(2), r.x, r.y);
    if (r.k === 'crystal') { this.give('gem', 2 + (this.rng() < 0.5 ? 1 : 0), r.x, r.y); this.give('tas', 1, r.x, r.y); }
    if (r.k === 'copper') { this.give('bakir', extra(2), r.x, r.y); this.give('tas', 1, r.x, r.y); }
    this.gainXp(def.xp);
  }

  slash(x, y, a) {
    const g = this.add.graphics().setDepth(8100); g.lineStyle(S * 2, 0xffffff, 0.9); g.beginPath(); g.arc(x, y, TILE * 0.9, a - 0.9, a + 0.9); g.strokePath();
    this.tweens.add({ targets: g, alpha: 0, duration: 180, onComplete: () => g.destroy() });
  }

  debugApi() {
    const sc = this;
    return {
      get scene() { return sc; }, get state() { return sc.state; }, get land() { return sc.land; }, get stats() { return sc.stats; },
      get muted() { return sc.audio.muted; },
      debugKillNearest() { const m = sc.monsters.list[0]; if (m) sc.killMonster(m); return !!m; },
    };
  }
}
