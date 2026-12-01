import { LAND_W, LAND_H } from './land.js';
// Dünya kare parsellere bölünür (4x4 karo). Kara, sahip olunan parsellerden kurulur.
export const PARCEL = 4, PW = LAND_W / PARCEL, PH = LAND_H / PARCEL;
export const key = (px, py) => px + ',' + py;
export const START_PARCELS = [19, 20, 21].flatMap(px => [14, 15, 16].map(py => [px, py]));
export const CAMP_TILE = { tx: 82, ty: 62 };
export const START_FEATURES = { '19,16': 'gol' };
// Fener adası: uzakta, sönük; satın alınamaz (tekneyle gidilecek, Sürüm 4).
export const LIGHTHOUSE = { parcels: [[31, 5], [32, 5], [31, 6], [32, 6]], tile: { tx: 128, ty: 24 } };
const FEATURES = ['gol', 'kaya', 'orman'];
const hash = (s, x, y, k = 0) => { let h = (s * 2654435761 + x * 374761393 + y * 668265263 + k * 1442695041) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const isStart = (px, py) => START_PARCELS.some(([x, y]) => x === px && y === py);
const isLight = (px, py) => LIGHTHOUSE.parcels.some(([x, y]) => x === px && y === py);
const nearLight = (px, py) => LIGHTHOUSE.parcels.some(([x, y]) => Math.abs(x - px) <= 1 && Math.abs(y - py) <= 1);
export const parcelAt = (tx, ty) => ({ px: Math.floor(tx / PARCEL), py: Math.floor(ty / PARCEL) });

export function parcelFeature(seed, px, py) {
  if (START_FEATURES[key(px, py)]) return START_FEATURES[key(px, py)];
  if (isStart(px, py) || isLight(px, py) || hash(seed, px, py) >= 0.15) return null;
  return FEATURES[Math.floor(hash(seed, px, py, 7) * FEATURES.length)];
}

// Parsel kümesini karoya çizer: dış köşeler yuvarlanır (iki dik komşu ve çapraz komşu yoksa köşe karosu deniz).
function stamp(cells, list, val, has) {
  for (const [px, py] of list) {
    const x0 = px * PARCEL, y0 = py * PARCEL;
    for (let y = 0; y < PARCEL; y++) for (let x = 0; x < PARCEL; x++) cells[(y0 + y) * LAND_W + x0 + x] = val;
    for (const dx of [-1, 1]) for (const dy of [-1, 1]) {
      if (has(px + dx, py) || has(px, py + dy) || has(px + dx, py + dy)) continue;
      cells[(y0 + (dy < 0 ? 0 : PARCEL - 1)) * LAND_W + x0 + (dx < 0 ? 0 : PARCEL - 1)] = 0;
    }
  }
}
export const featureTile = (seed, px, py) => ({ tx: px * PARCEL + 1 + Math.floor(hash(seed, px, py, 3) * 2), ty: py * PARCEL + 1 + Math.floor(hash(seed, px, py, 5) * 2) });
export function buildLand(owned, seed) {
  const cells = new Uint8Array(LAND_W * LAND_H);
  const all = [...START_PARCELS, ...owned.map(k => k.split(',').map(Number))], set = new Set(all.map(([x, y]) => key(x, y)));
  stamp(cells, all, 1, (x, y) => set.has(key(x, y)));
  // Doğal engel tek karedir (parselin ortasına yakın), etrafından rahatça geçilir.
  for (const [px, py] of all) if (parcelFeature(seed, px, py)) { const t = featureTile(seed, px, py); cells[t.ty * LAND_W + t.tx] = 2; }
  stamp(cells, LIGHTHOUSE.parcels, 3, isLight);
  return { w: LAND_W, h: LAND_H, cells };
}
export function buyableParcels(owned) {
  const set = new Set([...START_PARCELS.map(([x, y]) => key(x, y)), ...owned]), out = [], seen = new Set();
  for (const k of set) {
    const [px, py] = k.split(',').map(Number);
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = px + dx, y = py + dy, kk = key(x, y);
      if (set.has(kk) || seen.has(kk) || x < 1 || y < 1 || x > PW - 2 || y > PH - 2 || nearLight(x, y)) continue;
      seen.add(kk); out.push({ px: x, py: y });
    }
  }
  return out;
}
export const parcelPrice = (px, py, purchases) => 10 + purchases * 3 + 2 * Math.round(Math.hypot(px - 20, py - 15));
