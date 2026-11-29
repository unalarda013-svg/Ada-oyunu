import { MONSTERS } from '../data/monsters.js';
import { TILE, S } from './world.js';
import { stepToward } from '../logic/move.js';
// Canavar davranışı: oyuncuya yürür, ışıkta yavaşlar; Sis Büyücüsü uzaktan küre atar.
export class Monsters {
  constructor(scene) { this.scene = scene; this.list = []; this.orbs = []; this.spawnT = 0; }
  add(type, x, y, dayIndex) {
    const M = MONSTERS[type], hp = M.hp * (1 + 0.15 * dayIndex);
    const img = this.scene.add.image(x, y, type === 'golge' ? 'gloom0' : type + '0').setScale(S).setOrigin(0.5, 1).setAlpha(0);
    this.scene.tweens.add({ targets: img, alpha: 1, duration: 500 });
    const m = { type, x, y, hp, max: hp, img, cd: 1, flash: 0, anim: Math.random() * 6, day: dayIndex, dead: false };
    this.list.push(m); this.scene.fx.burst(x, y - TILE * 0.3, 0x6a52b0, 8); return m;
  }
  frame(m) { return (m.type === 'golge' ? 'gloom' : m.type) + (Math.floor(m.anim) % 2); }
  update(dt, player, lit, onHitPlayer, walkable = () => true) {
    const go = (m, tx, ty, dist) => { const q = stepToward(m.x, m.y, tx, ty, dist, (x, y) => walkable(x, y - TILE * 0.2)); m.x = q.x; m.y = q.y; };
    for (const m of this.list) {
      if (m.dead) continue;
      const M = MONSTERS[m.type]; m.cd -= dt; m.flash -= dt; m.anim += dt * 4;
      const dx = player.x - m.x, dy = player.y - m.y, d = Math.hypot(dx, dy) || 1;
      const sp = M.speed * TILE * (lit(m.x, m.y) ? 0.6 : 1);
      if (M.ranged) {
        const want = M.ranged * TILE;
        if (d > want + TILE * 0.5) go(m, player.x, player.y, sp * dt);
        else if (d < want - TILE) go(m, m.x - dx, m.y - dy, sp * dt * 0.7);
        if (m.cd <= 0 && d < want + TILE * 2) { m.cd = 2; this.shoot(m, player); }
      } else if (d > TILE * 0.7) go(m, player.x, player.y, sp * dt);
      else if (m.cd <= 0) { m.cd = 1; onHitPlayer(M.dmg * (1 + 0.1 * m.day), m); }
      m.img.setPosition(m.x, m.y).setDepth(m.y).setTexture(this.frame(m)).setFlipX(player.x < m.x);
      if (m.flash > 0) m.img.setTintFill(0xffffff); else m.img.clearTint();
    }
    for (const o of this.orbs) {
      o.t -= dt; o.x += o.vx * dt; o.y += o.vy * dt; o.img.setPosition(o.x, o.y);
      if (Math.hypot(o.x - player.x, o.y - (player.y - TILE * 0.5)) < TILE * 0.45) { o.t = 0; onHitPlayer(o.dmg, null); }
      if (o.t <= 0) { o.img.destroy(); o.dead = true; }
    }
    this.orbs = this.orbs.filter(o => !o.dead);
    this.list = this.list.filter(m => !m.dead);
  }
  shoot(m, player) {
    const x = m.x, y = m.y - TILE * 0.6, dx = player.x - x, dy = player.y - TILE * 0.5 - y, d = Math.hypot(dx, dy) || 1, v = TILE * 4;
    const img = this.scene.add.image(x, y, 'orb0').setScale(S).setDepth(8000);
    this.orbs.push({ x, y, vx: dx / d * v, vy: dy / d * v, t: 2.5, img, dmg: MONSTERS[m.type].dmg * (1 + 0.1 * m.day) });
    this.scene.sfx?.('shoot');
  }
  kill(m, quiet) {
    m.dead = true;
    this.scene.tweens.add({ targets: m.img, alpha: 0, scaleY: 0, duration: 300, onComplete: () => m.img.destroy() });
  }
  clearAll() { for (const m of this.list) this.kill(m, true); for (const o of this.orbs) o.img.destroy(); this.orbs = []; }
}
