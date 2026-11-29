import { CONFIG } from '../data/config.js';
import { makeRng } from '../logic/rng.js';
import { phaseAt } from '../logic/daycycle.js';
import { newState } from '../logic/state.js';
import { createLand, isLand, LAND_W, LAND_H } from '../logic/land.js';
import { computeStats } from '../logic/stats.js';
import { registerTextures } from './sprites.js';
import { World, TILE, S, tileToWorld } from './world.js';
import { Player } from './player.js';
import { makeFx } from './fx.js';
import { initHud, updateHud, banner } from '../ui/hud.js';

// Başlangıç adası herkes için aynı (sabit tohum); sonraki topraklar oyunun kendi tohumuyla.
export const START_SEED = 20261129;
export const RES_DEF = {
  tree: { hp: 4, r: 0.3, tool: 'balta' }, rock: { hp: 5, r: 0.45, tool: 'kazma' },
  crystal: { hp: 6, r: 0.45, tool: 'kazma' }, copper: { hp: 6, r: 0.45, tool: 'kazma' },
};

export class GameScene extends Phaser.Scene {
  constructor() { super('game'); }

  create() {
    registerTextures(this);
    this.fx = makeFx(this);
    this.sfx = () => {};
    this.boot();
    initHud();
    this.keys = this.input.keyboard.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT,SPACE,T,E,C,I,K,M,ESC');
    this.cameras.main.setBounds(-TILE * 10, -TILE * 10, LAND_W * TILE + TILE * 20, LAND_H * TILE + TILE * 20);
    this.cameras.main.startFollow(this.player.spr, true, 0.12, 0.12);
    window.__ada = this.debugApi();
    banner('Ada', '#ffe08a');
  }

  // Yeni oyun durumu ve dünya kurulumu (kayıttan yükleme Task 12'de eklenir).
  boot(saved) {
    this.state = saved?.state || newState(Math.floor(Math.random() * 1e9));
    this.land = saved?.land || createLand(makeRng(START_SEED));
    if (!this.state.resNodes) this.state.resNodes = this.startResources();
    this.world = new World(this, this.land);
    this.res = [];
    for (const n of this.state.resNodes) this.addRes(n.k, n.tx, n.ty);
    const c = tileToWorld(48, 36);
    this.camp = { x: c.x, y: c.y };
    this.fire = this.add.image(c.x, c.y + TILE * 0.3, 'fire0').setScale(S).setOrigin(0.5, 1).setDepth(c.y);
    this.player = new Player(this, c.x, c.y + TILE * 1.5);
    this.refreshStats();
  }

  startResources() {
    const rng = makeRng(START_SEED + 1), out = [], used = new Set();
    const want = { tree: 7, rock: 3, crystal: 1 };
    for (const [k, n] of Object.entries(want)) {
      let placed = 0, tries = 0;
      while (placed < n && tries++ < 400) {
        const tx = 40 + Math.floor(rng() * 17), ty = 29 + Math.floor(rng() * 15);
        if (!isLand(this.land, tx, ty) || used.has(tx + ',' + ty) || Math.hypot(tx - 48, ty - 36) < 2.2) continue;
        if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => !isLand(this.land, tx + dx, ty + dy))) continue;
        if (out.some(o => Math.hypot(o.tx - tx, o.ty - ty) < 1.5)) continue;
        used.add(tx + ',' + ty); out.push({ k, tx, ty }); placed++;
      }
    }
    return out;
  }

  addRes(k, tx, ty) {
    const p = tileToWorld(tx, ty), d = RES_DEF[k];
    const img = this.add.image(p.x, p.y + TILE * 0.4, k + '0').setScale(S).setOrigin(0.5, 1).setDepth(p.y + TILE * 0.4);
    const node = { k, tx, ty, x: p.x, y: p.y + TILE * 0.4, img, hp: d.hp, max: d.hp, r: d.r * TILE, dead: false, regrow: 0 };
    this.res.push(node); return node;
  }

  refreshStats() { this.stats = computeStats(this.state); this.state.hp = Math.min(this.state.hp, this.stats.maxHp); }

  inputDir() {
    const K = this.keys;
    return { x: (K.D.isDown || K.RIGHT.isDown ? 1 : 0) - (K.A.isDown || K.LEFT.isDown ? 1 : 0), y: (K.S.isDown || K.DOWN.isDown ? 1 : 0) - (K.W.isDown || K.UP.isDown ? 1 : 0) };
  }

  update(_, dms) {
    const dt = Math.min(0.05, dms / 1000);
    if (this.paused) return;
    this.state.time += dt;
    this.phase = { ...phaseAt(this.state.time, CONFIG.day), cfg: CONFIG.day };
    if (Phaser.Input.Keyboard.JustDown(this.keys.SPACE)) this.player.tryRoll(this.stats);
    this.player.update(dt, this.inputDir(), this.stats, this.world, this.res.filter(r => !r.dead));
    this.world.update(dt);
    this.fire.setTexture('fire' + (Math.floor(this.state.time * 6) % 2));
    if ((this.hudT = (this.hudT || 0) + dt) > 0.2) { this.hudT = 0; updateHud(this.state, this.stats, this.phase); }
  }

  debugApi() {
    const sc = this;
    return { get scene() { return sc; }, get state() { return sc.state; }, get land() { return sc.land; }, get stats() { return sc.stats; } };
  }
}
