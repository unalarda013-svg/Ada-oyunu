import { isLand } from './land.js';
import { PARCEL } from './parcels.js';
// Kaynaklar: seyrek yerleşim, başka yerde yeniden çıkma, kazma kademesi.
export const TREE_KINDS = ['tree0', 'k_town_0005', 'k_town_0016', 'k_town_0028', 'k_farm_0015', 'k_farm_0027'];
export const START_NODES = [
  { k: 'tree', tx: 78, ty: 58, v: 0 }, { k: 'tree', tx: 85, ty: 57, v: 2 }, { k: 'tree', tx: 86, ty: 64, v: 1 }, { k: 'tree', tx: 79, ty: 62, v: 4 },
  { k: 'rock', tx: 84, ty: 66 }, { k: 'rock', tx: 81, ty: 58 },
];
const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const free = (land, nodes, tx, ty) => isLand(land, tx, ty) && N4.every(([dx, dy]) => isLand(land, tx + dx, ty + dy)) && !nodes.some(o => Math.hypot(o.tx - tx, o.ty - ty) < 1.5);
export function chooseKind(rng) { const x = rng(); return x < 0.6 ? 'tree' : x < 0.9 ? 'rock' : 'copper'; }
const make = (k, tx, ty, rng) => k === 'tree' ? { k, tx, ty, v: Math.floor(rng() * TREE_KINDS.length) } : { k, tx, ty };
// Yeni parsele 0-2 kaynak; ilk alımda en az bir bakır.
export function parcelNodes(land, { px, py }, nodes, rng, purchases) {
  let n = Math.floor(rng() * 3); if (purchases === 1) n = Math.max(1, n);
  const kinds = Array.from({ length: n }, () => chooseKind(rng)); if (purchases === 1) kinds[0] = 'copper';
  const all = [...nodes], out = [];
  for (const k of kinds) for (let t = 0; t < 30; t++) {
    const tx = px * PARCEL + Math.floor(rng() * PARCEL), ty = py * PARCEL + Math.floor(rng() * PARCEL);
    if (!free(land, all, tx, ty)) continue;
    const node = make(k, tx, ty, rng); all.push(node); out.push(node); break;
  }
  return out;
}
export const RESOURCE_CAP = nParcels => 6 + Math.ceil(1.3 * nParcels);
// Yeniden çıkma yeri: sahip olunan karada, oyuncudan uzak, düğümlerden ve avoid listesinden ayrı.
export function pickRespawn(land, nodes, avoid, player, rng, tile) {
  const cand = [];
  for (let ty = 1; ty < land.h - 1; ty++) for (let tx = 1; tx < land.w - 1; tx++) {
    if (!free(land, nodes, tx, ty)) continue;
    const x = (tx + 0.5) * tile, y = (ty + 0.5) * tile;
    if (Math.hypot(x - player.x, y - player.y) < 5 * tile || avoid.some(a => Math.hypot(a.x - x, a.y - y) < a.r)) continue;
    cand.push({ tx, ty });
  }
  return cand.length ? cand[Math.floor(rng() * cand.length)] : null;
}
const NEED = { copper: [1, 'Taş kazma'] };
export function canMine(kind, tools) { const n = NEED[kind]; return !n || tools.kazma >= n[0] ? { ok: true } : { ok: false, need: n[1] }; }
// En üst kademe balta (demir) ağacı tek vuruşta keser.
export const hitDamage = (kind, tools, hp) => kind === 'tree' && tools.balta >= 3 ? hp : 1;
