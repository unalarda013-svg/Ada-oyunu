import { isLand } from './land.js';
const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
// Yeni toprağa kaynak yerleştirir. allowed(tx,ty): ör. oyuncuya çok yakın olmayan kareler.
export function choosePlotContent(land, tiles, nodes, rng, purchases, allowed) {
  // Nadir kaynaklar önce yerleşir ki ağaçlar yer kapmasın.
  const want = { copper: Math.floor(rng() * 3), crystal: rng() < 0.5 ? 1 : 0, rock: 2 + Math.floor(rng() * 3), tree: 4 + Math.floor(rng() * 4) };
  if (purchases === 1) want.copper = Math.max(1, want.copper);
  const all = [...nodes], out = [];
  const free = (tx, ty) => isLand(land, tx, ty) && N4.filter(([dx, dy]) => isLand(land, tx + dx, ty + dy)).length >= 3 && !all.some(o => Math.hypot(o.tx - tx, o.ty - ty) < 1.2);
  for (const [k, n] of Object.entries(want)) for (let i = 0, tries = 0; i < n && tries < 80; tries++) {
    const t = tiles[Math.floor(rng() * tiles.length)];
    if (!free(t.tx, t.ty) || !allowed(t.tx, t.ty)) continue;
    const node = { k, tx: t.tx, ty: t.ty }; all.push(node); out.push(node); i++;
  }
  return out;
}
