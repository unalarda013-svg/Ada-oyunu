// Ada haritası: 0 deniz, 1 kara. Toprak satın alınınca denizden yeni parça yükselir.
export const LAND_W = 96, LAND_H = 72;
const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const idx = (tx, ty) => ty * LAND_W + tx;
const inBorder = (tx, ty) => tx >= 2 && ty >= 2 && tx <= LAND_W - 3 && ty <= LAND_H - 3;
export const isLand = (land, tx, ty) => tx >= 0 && ty >= 0 && tx < land.w && ty < land.h && land.cells[ty * land.w + tx] === 1;

export function createLand(rng) {
  const cells = new Uint8Array(LAND_W * LAND_H), cx = 48, cy = 36;
  const ph = [rng() * 6.3, rng() * 6.3, rng() * 6.3];
  for (let ty = cy - 9; ty <= cy + 9; ty++) for (let tx = cx - 9; tx <= cx + 9; tx++) {
    const dx = tx - cx, dy = (ty - cy) * 1.15, a = Math.atan2(dy, dx);
    const r = 6 + 0.7 * Math.sin(3 * a + ph[0]) + 0.5 * Math.sin(5 * a + ph[1]) + 0.3 * Math.sin(2 * a + ph[2]);
    if (Math.hypot(dx, dy) <= r) cells[idx(tx, ty)] = 1;
  }
  return { w: LAND_W, h: LAND_H, cells };
}
export function coastCandidates(land, px, py, radius = 3) {
  const out = [];
  for (let ty = Math.floor(py - radius); ty <= py + radius; ty++) for (let tx = Math.floor(px - radius); tx <= px + radius; tx++) {
    if (!inBorder(tx, ty) || isLand(land, tx, ty)) continue;
    if (N4.some(([dx, dy]) => isLand(land, tx + dx, ty + dy))) out.push({ tx, ty, d: Math.hypot(tx - px, ty - py) });
  }
  return out.sort((a, b) => a.d - b.d).map(({ tx, ty }) => ({ tx, ty }));
}
// Rastgele ama toplu bir parça büyütür: komşusu çok olan kareler tercih edilir (yuvarlak kıyı).
export function generatePlot(land, ox, oy, size, rng) {
  ox = Math.min(LAND_W - 3, Math.max(2, ox)); oy = Math.min(LAND_H - 3, Math.max(2, oy));
  const taken = new Set(), out = [], frontier = new Map();
  const key = (x, y) => x + ',' + y;
  const addFrontier = (x, y) => { const k = key(x, y); if (!taken.has(k) && inBorder(x, y) && !isLand(land, x, y)) frontier.set(k, { tx: x, ty: y }); };
  addFrontier(ox, oy);
  while (out.length < size && frontier.size) {
    const list = [...frontier.values()];
    const w = list.map(t => 0.3 + N4.filter(([dx, dy]) => taken.has(key(t.tx + dx, t.ty + dy)) || isLand(land, t.tx + dx, t.ty + dy)).length ** 2);
    let x = rng() * w.reduce((a, b) => a + b, 0), pick = list[0];
    for (let i = 0; i < list.length; i++) if ((x -= w[i]) < 0) { pick = list[i]; break; }
    const k = key(pick.tx, pick.ty); frontier.delete(k); taken.add(k); out.push({ tx: pick.tx, ty: pick.ty });
    for (const [dx, dy] of N4) addFrontier(pick.tx + dx, pick.ty + dy);
  }
  return out;
}
const COSTS = [3, 5, 8, 12, 16, 21, 27, 34, 42, 50];
export const plotCost = n => ({ gem: n < COSTS.length ? COSTS[n] : 50 + (n - COSTS.length + 1) * 10 });
export const plotSize = n => Math.min(70, 34 + n * 3);
export function applyPlot(land, tiles) { for (const t of tiles) land.cells[idx(t.tx, t.ty)] = 1; }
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
