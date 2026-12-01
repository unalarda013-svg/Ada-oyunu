// Ada haritası: 0 deniz, 1 yürünebilir kara, 2 doğal engel (göl, kaya, orman), 3 fener adası.
export const LAND_W = 160, LAND_H = 120;
export const isLand = (land, tx, ty) => tx >= 0 && ty >= 0 && tx < land.w && ty < land.h && land.cells[ty * land.w + tx] === 1;

// Dünya koordinatındaki noktayı en yakın kara karesinin ortasına taşır (zaten karadaysa aynen döner).
export function nearestLand(land, x, y, tile) {
  const tx = Math.floor(x / tile), ty = Math.floor(y / tile);
  if (isLand(land, tx, ty)) return { x, y };
  for (let r = 1; r < 12; r++) {
    let best = null;
    for (let oy = -r; oy <= r; oy++) for (let ox = -r; ox <= r; ox++) {
      if (Math.max(Math.abs(ox), Math.abs(oy)) !== r || !isLand(land, tx + ox, ty + oy)) continue;
      const c = { x: (tx + ox + 0.5) * tile, y: (ty + oy + 0.5) * tile }, d = Math.hypot(c.x - x, c.y - y);
      if (!best || d < best.d) best = { ...c, d };
    }
    if (best) return { x: best.x, y: best.y };
  }
  return { x, y };
}
