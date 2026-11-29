import { isLand, applyPlot, LAND_W, LAND_H } from '../logic/land.js';
// Ekran ölçüsü: 16 piksellik kare ×3
export const S = 3, TILE = 16 * S;
export const tileToWorld = (tx, ty) => ({ x: (tx + 0.5) * TILE, y: (ty + 0.5) * TILE });
export const worldToTile = (x, y) => ({ tx: Math.floor(x / TILE), ty: Math.floor(y / TILE) });
const hash = (x, y, k = 0) => { let h = (x * 374761393 + y * 668265263 + k * 1442695041) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const N8 = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]];

// Deniz, kıyı ve çimen zemini çizer; toprak yükselme animasyonunu yönetir.
export class World {
  constructor(scene, land) {
    this.scene = scene; this.land = land;
    const pad = TILE * 12;
    this.sea = scene.add.tileSprite(-pad, -pad, LAND_W * TILE + pad * 2, LAND_H * TILE + pad * 2, 'sea0').setOrigin(0).setTileScale(S).setDepth(-60);
    this.tex = scene.textures.createCanvas('ground', LAND_W * 16, LAND_H * 16);
    this.ctx = this.tex.getContext();
    this.img = scene.add.image(0, 0, 'ground').setOrigin(0).setScale(S).setDepth(-50);
    this.redraw();
  }
  isWalkable(x, y) { const { tx, ty } = worldToTile(x, y); return isLand(this.land, tx, ty); }
  update(dt) { this.sea.tilePositionX += dt * 3; this.sea.tilePositionY = Math.sin(this.scene.time.now / 1500) * 3; }
  drawTile(g, tx, ty) {
    const x = tx * 16, y = ty * 16, land = isLand(this.land, tx, ty);
    g.clearRect(x, y, 16, 16);
    const nearSea = N8.some(([dx, dy]) => !isLand(this.land, tx + dx, ty + dy));
    const nearLand = N8.some(([dx, dy]) => isLand(this.land, tx + dx, ty + dy));
    if (!land) {
      if (!nearLand) return;
      g.fillStyle = 'rgba(140,220,240,.35)'; g.fillRect(x, y, 16, 16);
      for (let i = 0; i < 7; i++) { g.fillStyle = 'rgba(255,255,255,.75)'; g.fillRect(x + Math.floor(hash(tx, ty, i) * 15), y + Math.floor(hash(tx, ty, i + 9) * 15), 2, 1); }
      return;
    }
    if (nearSea) {
      g.fillStyle = '#e8cf8e'; g.fillRect(x, y, 16, 16);
      for (let i = 0; i < 10; i++) { g.fillStyle = hash(tx, ty, i) < 0.5 ? '#d4b874' : '#f4e2ac'; g.fillRect(x + Math.floor(hash(tx, ty, i + 3) * 16), y + Math.floor(hash(tx, ty, i + 7) * 16), 1, 1); }
      if (!isLand(this.land, tx, ty + 1)) { g.fillStyle = '#b8955a'; g.fillRect(x, y + 12, 16, 4); g.fillStyle = '#8a6a3c'; g.fillRect(x, y + 15, 16, 1); }
      return;
    }
    g.fillStyle = (tx + ty) % 2 ? '#58a84a' : '#5cad4d'; g.fillRect(x, y, 16, 16);
    for (let i = 0; i < 10; i++) { g.fillStyle = hash(tx, ty, i) < 0.5 ? '#4c973f' : '#6cbd58'; g.fillRect(x + Math.floor(hash(tx, ty, i + 20) * 16), y + Math.floor(hash(tx, ty, i + 40) * 16), 1, 2); }
    if (hash(tx, ty, 99) < 0.06) { g.fillStyle = ['#ffe14d', '#ff8ab0', '#ffffff', '#a0c8ff'][Math.floor(hash(tx, ty, 98) * 4)]; g.fillRect(x + 4 + Math.floor(hash(tx, ty, 97) * 8), y + 4 + Math.floor(hash(tx, ty, 96) * 8), 2, 2); }
  }
  redraw(x0 = 0, y0 = 0, x1 = LAND_W - 1, y1 = LAND_H - 1) {
    const g = this.ctx;
    for (let ty = Math.max(0, y0); ty <= Math.min(LAND_H - 1, y1); ty++) for (let tx = Math.max(0, x0); tx <= Math.min(LAND_W - 1, x1); tx++) this.drawTile(g, tx, ty);
    this.tex.refresh();
  }
  // Toprak denizden yükselir: önce köpük ve sarsıntı, sonra kara çizilir.
  risePlot(tiles, onDone) {
    const sc = this.scene;
    sc.cameras.main.shake(900, 0.004);
    for (const t of tiles) {
      const p = tileToWorld(t.tx, t.ty), d = Math.random() * 500;
      const f = sc.add.rectangle(p.x, p.y, TILE * 0.9, TILE * 0.9, 0xe8cf8e).setDepth(-49).setAlpha(0).setScale(0.3);
      sc.tweens.add({ targets: f, alpha: 1, scale: 1, duration: 500, delay: d, ease: 'Back.out', onComplete: () => f.destroy() });
      sc.time.delayedCall(d, () => sc.fx?.burst(p.x, p.y, 0xffffff, 3, 0.6));
    }
    sc.time.delayedCall(1000, () => {
      applyPlot(this.land, tiles);
      const xs = tiles.map(t => t.tx), ys = tiles.map(t => t.ty);
      this.redraw(Math.min(...xs) - 2, Math.min(...ys) - 2, Math.max(...xs) + 2, Math.max(...ys) + 2);
      onDone?.();
    });
  }
}
