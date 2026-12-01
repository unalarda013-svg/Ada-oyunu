import { LAND_W, LAND_H } from '../logic/land.js';
import { PARCEL, LIGHTHOUSE, parcelAt, parcelFeature } from '../logic/parcels.js';
// Ekran ölçüsü: 16 piksellik kare ×3
export const S = 3, TILE = 16 * S;
export const tileToWorld = (tx, ty) => ({ x: (tx + 0.5) * TILE, y: (ty + 0.5) * TILE });
export const worldToTile = (x, y) => ({ tx: Math.floor(x / TILE), ty: Math.floor(y / TILE) });
const hash = (x, y, k = 0) => { let h = (x * 374761393 + y * 668265263 + k * 1442695041) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const N8 = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]];

// Deniz, kıyı, çimen, doğal engeller ve fener adasını çizer; parsel yükselmesini ve hayalet parselleri yönetir.
export class World {
  constructor(scene, land, seed) {
    this.scene = scene; this.land = land; this.seed = seed;
    const pad = TILE * 12;
    this.sea = scene.add.tileSprite(-pad, -pad, LAND_W * TILE + pad * 2, LAND_H * TILE + pad * 2, 'sea0').setOrigin(0).setTileScale(S).setDepth(-60);
    if (scene.textures.exists('ground')) scene.textures.remove('ground');
    this.tex = scene.textures.createCanvas('ground', LAND_W * 16, LAND_H * 16);
    this.ctx = this.tex.getContext();
    this.img = scene.add.image(0, 0, 'ground').setOrigin(0).setScale(S).setDepth(-50);
    const lh = tileToWorld(LIGHTHOUSE.tile.tx, LIGHTHOUSE.tile.ty);
    this.lighthouse = scene.add.image(lh.x, lh.y + TILE * 0.5, 'fener_off0').setOrigin(0.5, 1).setScale(S * 1.4).setDepth(lh.y);
    this.ghostG = scene.add.graphics().setDepth(-45); this.ghostObjs = [];
    this.redraw();
  }
  cell(tx, ty) { return tx < 0 || ty < 0 || tx >= this.land.w || ty >= this.land.h ? 0 : this.land.cells[ty * this.land.w + tx]; }
  isWalkable(x, y) { const { tx, ty } = worldToTile(x, y); return this.cell(tx, ty) === 1; }
  update(dt) { this.sea.tilePositionX += dt * 3; this.sea.tilePositionY = Math.sin(this.scene.time.now / 1500) * 3; }
  drawTile(g, tx, ty) {
    const x = tx * 16, y = ty * 16, c = this.cell(tx, ty), solid = (a, b) => this.cell(a, b) > 0;
    g.clearRect(x, y, 16, 16);
    if (!c) {
      if (!N8.some(([dx, dy]) => solid(tx + dx, ty + dy))) return;
      g.fillStyle = 'rgba(140,220,240,.35)'; g.fillRect(x, y, 16, 16);
      for (let i = 0; i < 7; i++) { g.fillStyle = 'rgba(255,255,255,.75)'; g.fillRect(x + Math.floor(hash(tx, ty, i) * 15), y + Math.floor(hash(tx, ty, i + 9) * 15), 2, 1); }
      return;
    }
    // dış köşe: iki dik komşusu deniz olan karo çeyrek daire olarak çizilir
    const up = !solid(tx, ty - 1), dn = !solid(tx, ty + 1), lf = !solid(tx - 1, ty), rt = !solid(tx + 1, ty);
    const corner = (up && lf) ? [16, 16] : (up && rt) ? [0, 16] : (dn && lf) ? [16, 0] : (dn && rt) ? [0, 0] : null;
    g.save();
    if (corner) { g.beginPath(); g.moveTo(x + corner[0], y + corner[1]); g.arc(x + corner[0], y + corner[1], 16, 0, Math.PI * 2); g.clip(); }
    const nearSea = N8.some(([dx, dy]) => !solid(tx + dx, ty + dy));
    if (nearSea) {
      g.fillStyle = '#e8cf8e'; g.fillRect(x, y, 16, 16);
      for (let i = 0; i < 10; i++) { g.fillStyle = hash(tx, ty, i) < 0.5 ? '#d4b874' : '#f4e2ac'; g.fillRect(x + Math.floor(hash(tx, ty, i + 3) * 16), y + Math.floor(hash(tx, ty, i + 7) * 16), 1, 1); }
      if (dn) { g.fillStyle = '#b8955a'; g.fillRect(x, y + 12, 16, 4); g.fillStyle = '#8a6a3c'; g.fillRect(x, y + 15, 16, 1); }
    } else if (c === 3) {
      g.fillStyle = '#5a5a68'; g.fillRect(x, y, 16, 16);
      for (let i = 0; i < 12; i++) { g.fillStyle = hash(tx, ty, i) < 0.5 ? '#4a4a56' : '#7a7a88'; g.fillRect(x + Math.floor(hash(tx, ty, i + 3) * 15), y + Math.floor(hash(tx, ty, i + 7) * 15), 2, 2); }
    } else {
      g.fillStyle = (tx + ty) % 2 ? '#58a84a' : '#5cad4d'; g.fillRect(x, y, 16, 16);
      for (let i = 0; i < 10; i++) { g.fillStyle = hash(tx, ty, i) < 0.5 ? '#4c973f' : '#6cbd58'; g.fillRect(x + Math.floor(hash(tx, ty, i + 20) * 16), y + Math.floor(hash(tx, ty, i + 40) * 16), 1, 2); }
      if (c === 1 && hash(tx, ty, 99) < 0.05) { g.fillStyle = ['#ffe14d', '#ff8ab0', '#ffffff', '#a0c8ff'][Math.floor(hash(tx, ty, 98) * 4)]; g.fillRect(x + 4 + Math.floor(hash(tx, ty, 97) * 8), y + 4 + Math.floor(hash(tx, ty, 96) * 8), 2, 2); }
    }
    if (c === 2) this.drawFeature(g, tx, ty, x, y);
    g.restore();
  }
  // Tek karelik doğal engel: küçük göl, büyük kaya ya da sık çalı.
  drawFeature(g, tx, ty, x, y) {
    const { px, py } = parcelAt(tx, ty), f = parcelFeature(this.seed, px, py) || 'kaya', cx = x + 8, cy = y + 8;
    const disc = (r, col, ox = 0, oy = 0) => { g.beginPath(); g.arc(cx + ox, cy + oy, r, 0, Math.PI * 2); g.fillStyle = col; g.fill(); };
    if (f === 'gol') {
      disc(8, '#e8cf8e'); disc(7, '#2f7fc4'); disc(5, '#3a8fd4', -1, -1);
      g.fillStyle = '#e8fbff'; g.fillRect(cx - 4, cy - 3, 3, 1); g.fillRect(cx + 1, cy + 2, 2, 1);
      g.fillStyle = '#3f8a3a'; g.fillRect(x + 1, y + 4, 1, 4); g.fillRect(x + 14, y + 9, 1, 4);
    } else if (f === 'kaya') {
      disc(7, 'rgba(0,0,0,.25)', 1, 2); disc(7, '#3a3a46'); disc(6, '#6e6e7e'); disc(4, '#a4a4b4', -2, -2);
      g.fillStyle = '#2a2a34'; g.fillRect(cx + 1, cy - 2, 1, 5); g.fillRect(cx - 3, cy + 2, 3, 1);
    } else {
      disc(7, 'rgba(0,0,0,.25)', 1, 2);
      for (const [ox, oy, r] of [[-3, 1, 5], [3, 1, 5], [0, -3, 5]]) disc(r, '#1f4a22', ox, oy);
      for (const [ox, oy, r] of [[-3, 0, 4], [3, 0, 4], [0, -4, 4]]) disc(r, '#3f8a3a', ox, oy);
      g.fillStyle = '#8fd46a'; g.fillRect(cx - 4, cy - 2, 2, 1); g.fillRect(cx + 1, cy - 6, 2, 1);
    }
  }
  redraw(x0 = 0, y0 = 0, x1 = LAND_W - 1, y1 = LAND_H - 1) {
    const g = this.ctx;
    for (let ty = Math.max(0, y0); ty <= Math.min(LAND_H - 1, y1); ty++) for (let tx = Math.max(0, x0); tx <= Math.min(LAND_W - 1, x1); tx++) this.drawTile(g, tx, ty);
    this.tex.refresh();
  }
  // Satın alınabilir parseller: açık mavi yuvarlak köşeli kare, altın ikonu ve fiyat.
  drawGhosts(list, selected = null) {
    const g = this.ghostG; g.clear(); this.ghostObjs.forEach(o => o.destroy()); this.ghostObjs = [];
    const P = PARCEL * TILE;
    for (const q of list) {
      const x = q.px * P, y = q.py * P, sel = selected && selected.px === q.px && selected.py === q.py;
      g.fillStyle(sel ? 0xfff0a0 : 0xc8ebff, sel ? 0.45 : 0.28); g.lineStyle(3, 0xffffff, sel ? 0.95 : 0.6);
      g.fillRoundedRect(x + 8, y + 8, P - 16, P - 16, 22); g.strokeRoundedRect(x + 8, y + 8, P - 16, P - 16, 22);
      const coin = this.scene.add.image(x + P / 2 - 22, y + P / 2, 'altin0').setScale(S).setDepth(-44);
      const t = this.scene.add.text(x + P / 2 - 4, y + P / 2, String(q.price), { fontFamily: '"Pixelify Sans", monospace', fontSize: '28px', color: '#fff6e0', stroke: '#1b1430', strokeThickness: 5 }).setOrigin(0, 0.5).setDepth(-44);
      this.ghostObjs.push(coin, t);
    }
  }
  // Parsel denizden yükselir: köpük ve sarsıntı, sonra yeni arazi çizilir.
  riseParcel({ px, py }, newLand, onDone) {
    const sc = this.scene, P = PARCEL;
    sc.cameras.main.shake(900, 0.004);
    for (let ty = py * P; ty < py * P + P; ty++) for (let tx = px * P; tx < px * P + P; tx++) {
      const p = tileToWorld(tx, ty), d = Math.random() * 500;
      const f = sc.add.rectangle(p.x, p.y, TILE * 0.9, TILE * 0.9, 0xe8cf8e).setDepth(-49).setAlpha(0).setScale(0.3);
      sc.tweens.add({ targets: f, alpha: 1, scale: 1, duration: 500, delay: d, ease: 'Back.out', onComplete: () => f.destroy() });
      sc.time.delayedCall(d, () => sc.fx?.burst(p.x, p.y, 0xffffff, 3, 0.6));
    }
    sc.time.delayedCall(1000, () => {
      this.land.cells.set(newLand.cells);
      this.redraw(px * P - 3, py * P - 3, px * P + P + 2, py * P + P + 2);
      onDone?.();
    });
  }
}
