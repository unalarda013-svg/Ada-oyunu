import { TILE, S } from './world.js';
// Oyuncu: hareket (denize giremez), kaynak çarpışması, Boşluk ile yuvarlanma.
export class Player {
  constructor(scene, x, y) {
    this.scene = scene;
    this.spr = scene.add.image(x, y, 'player0').setScale(S).setOrigin(0.5, 1);
    this.walk = 0; this.face = { x: 0, y: 1 }; this.rollT = 0; this.rollCD = 0; this.moved = false; this.rolled = false;
  }
  get x() { return this.spr.x; } get y() { return this.spr.y; }
  get invulnerable() { return this.rollT > 0; }
  setPos(x, y) { this.spr.setPosition(x, y); }
  tryRoll(stats) {
    if (this.rollCD > 0 || this.rollT > 0) return false;
    this.rollT = 0.25; this.rollCD = stats.rollCooldown; this.rolled = true;
    this.scene.tweens.add({ targets: this.spr, angle: this.face.x < 0 ? -360 : 360, duration: 250, onComplete: () => this.spr.setAngle(0) });
    this.scene.sfx?.('roll');
    return true;
  }
  update(dt, dir, stats, world, obstacles) {
    this.rollCD -= dt; this.moved = false; this.rolled = false;
    let { x: vx, y: vy } = dir; const m = Math.hypot(vx, vy);
    if (m > 1) { vx /= m; vy /= m; }
    if (m > 0.1) this.face = { x: vx, y: vy };
    if (this.rollT > 0) { this.rollT -= dt; vx = this.face.x; vy = this.face.y; const k = Math.hypot(vx, vy) || 1; vx /= k; vy /= k; }
    const speed = stats.moveSpeed * TILE * (this.rollT > 0 ? 3 : 1);
    const p = this.spr;
    if (Math.hypot(vx, vy) > 0.1) {
      let nx = p.x + vx * speed * dt, ny = p.y + vy * speed * dt;
      const foot = TILE * 0.15;
      if (!world.isWalkable(nx, p.y - foot)) nx = p.x;
      if (!world.isWalkable(nx, ny - foot)) ny = p.y;
      for (const o of obstacles) {
        const dx = nx - o.x, dy = ny - o.y, d = Math.hypot(dx, dy), mn = o.r + TILE * 0.25;
        if (d < mn && d > 0) { const tx = o.x + dx / d * mn, ty = o.y + dy / d * mn; if (world.isWalkable(tx, ty - foot)) { nx = tx; ny = ty; } }
      }
      if (nx !== p.x || ny !== p.y) this.moved = true;
      p.setPosition(nx, ny);
      this.walk += dt * 8; p.setTexture('player' + (Math.floor(this.walk) % 2));
      if (Math.abs(vx) > 0.2) p.setFlipX(vx < 0);
      if (this.rollT > 0 && Math.random() < 0.6) this.scene.fx?.burst(p.x, p.y - 4, 0xe8cf8e, 1, 0.4);
    } else p.setTexture('player0');
    p.setDepth(p.y);
  }
}
