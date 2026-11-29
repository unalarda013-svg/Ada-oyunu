import { TILE, S } from './world.js';
import { clampToRange, checkPlacement, PLACE_RANGE } from '../logic/placement.js';
// Yerleştirme modu: yarı saydam önizleme fareyi izler; sol tık ya da E koyar, sağ tık ya da Esc vazgeçer.
export class Placer {
  constructor(scene) {
    this.scene = scene; this.cur = null;
    scene.input.mouse?.disableContextMenu();
    scene.input.on('pointerdown', p => {
      if (!this.cur || scene.paused) return;
      if (p.rightButtonDown()) this.cancel(); else this.confirm();
    });
  }
  get active() { return !!this.cur; }
  start(id, onPlace, onCancel) {
    this.cancel();
    const img = this.scene.add.image(0, 0, (id === 'torch' ? 'torch' : id) + '0').setScale(S).setOrigin(0.5, 1).setAlpha(0.6).setDepth(9000);
    this.cur = { id, img, onPlace, onCancel, x: 0, y: 0, ok: false };
    this.update();
  }
  // Önizleme konumu: farenin bulunduğu karenin ortası, oyuncudan en fazla PLACE_RANGE kare.
  update() {
    const c = this.cur; if (!c) return;
    const sc = this.scene, ptr = sc.input.activePointer, w = sc.cameras.main.getWorldPoint(ptr.x, ptr.y), p = sc.player;
    const q = clampToRange(w.x, w.y, p.x, p.y, PLACE_RANGE * TILE);
    c.x = (Math.floor(q.x / TILE) + 0.5) * TILE; c.y = (Math.floor(q.y / TILE) + 0.5) * TILE + TILE * 0.3;
    c.ok = checkPlacement({ x: c.x, y: c.y }, { walkable: (x, y) => sc.world.isWalkable(x, y), obstacles: sc.obstacles(), player: { x: p.x, y: p.y }, tile: TILE }).ok;
    c.img.setPosition(c.x, c.y).setTint(c.ok ? 0xa0ffa0 : 0xff7070);
  }
  confirm() {
    const c = this.cur; if (!c) return false;
    this.update();
    if (!c.ok) { this.scene.sfx?.('deny'); return false; }
    c.img.destroy(); this.cur = null; c.onPlace(c.x, c.y); return true;
  }
  cancel() { const c = this.cur; if (!c) return; c.img.destroy(); this.cur = null; c.onCancel?.(); }
}
