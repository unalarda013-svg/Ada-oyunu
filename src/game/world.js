import { LAND_W, LAND_H } from '../logic/land.js';
import { PARCEL, LIGHTHOUSE, parcelAt, parcelFeature } from '../logic/parcels.js';
// Ekran ölçüsü: 16 piksellik kare ×3
export const S = 3, TILE = 16 * S;
export const tileToWorld = (tx, ty) => ({ x: (tx + 0.5) * TILE, y: (ty + 0.5) * TILE });
export const worldToTile = (x, y) => ({ tx: Math.floor(x / TILE), ty: Math.floor(y / TILE) });
const hash = (x, y, k = 0) => { let h = (x * 374761393 + y * 668265263 + k * 1442695041) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const N8 = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]];
const FEAT = { gol: ['#3a8fd4', '#6fbfee', '#e8cf8e'], kaya: ['#6a6a78', '#9a9aa8', '#4a4a56'], orman: ['#2c6230', '#3f8a3a', '#1f4a22'] };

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
      if (c === 2) this.drawFeature(g, tx, ty, x, y);
    }
    g.restore();
  }
  // 2x2 doğal engel: göl, kaya öbeği ya da sık orman; dış köşeleri yuvarlak.
  drawFeature(g, tx, ty, x, y) {
    const { px, py } = parcelAt(tx, ty), f = parcelFeature(this.seed, px, py) || 'kaya', [a, b, e] = FEAT[f];
    const lx = tx - px * PARCEL - 1, ly = ty - py * PARCEL - 1, cx = x + (lx ? 0 : 16), cy = y + (ly ? 0 : 16);
    g.save(); g.beginPath(); g.arc(cx, cy, 15, 0, Math.PI * 2); g.clip();
    g.fillStyle = e; g.fillRect(x, y, 16, 16);
    g.beginPath(); g.arc(cx, cy, 13, 0, Math.PI * 2); g.fillStyle = a; g.fill();
    for (let i = 0; i < 6; i++) { g.fillStyle = b; g.fillRect(x + 2 + Math.floor(hash(tx, ty, i + 50) * 11), y + 2 + Math.floor(hash(tx, ty, i + 60) * 11), f === 'gol' ? 3 : 2, f === 'gol' ? 1 : 2); }
    g.restore();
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
