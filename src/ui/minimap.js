import { PARCEL } from '../logic/parcels.js';
// Mini harita: her kare 1 piksel çizilir, CSS ile büyütülür. Kara yeşil, kıyı kumu, engel koyu,
// alınabilir parseller açık mavi, fener sarı nokta, oyuncu beyaz nokta.
const COL = { 1: '#5cad4d', 2: '#2c6230', 3: '#6a6a78' };
export function renderMinimap(canvas, land, ghosts, player, lighthouse, tile) {
  const g = canvas.getContext('2d'), W = land.w, H = land.h;
  if (canvas.width !== W) { canvas.width = W; canvas.height = H; }
  g.fillStyle = '#2f7fc4'; g.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(200,235,255,.45)';
  for (const q of ghosts) g.fillRect(q.px * PARCEL, q.py * PARCEL, PARCEL, PARCEL);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const c = land.cells[y * W + x]; if (!c) continue;
    g.fillStyle = COL[c]; g.fillRect(x, y, 1, 1);
  }
  g.fillStyle = '#ffcf4a'; g.fillRect(lighthouse.tx - 1, lighthouse.ty - 1, 3, 3);
  g.fillStyle = '#ffffff'; g.fillRect(Math.floor(player.x / tile) - 1, Math.floor(player.y / tile) - 1, 3, 3);
}
