// Gece canavarı doğma yeri: karada, oyuncuya 3.5–10 kare uzakta, her ışığın dışında. Bulamazsa null.
export function pickSpawnPoint(land, lights, player, rng, tile, attempts = 24) {
  for (let i = 0; i < attempts; i++) {
    const a = rng() * Math.PI * 2, d = tile * (3.5 + rng() * 6.5);
    const x = player.x + Math.cos(a) * d, y = player.y + Math.sin(a) * d;
    const tx = Math.floor(x / tile), ty = Math.floor(y / tile);
    if (tx < 0 || ty < 0 || tx >= land.w || ty >= land.h || land.cells[ty * land.w + tx] !== 1) continue;
    if (lights.some(l => Math.hypot(l.x - x, l.y - y) < l.r + tile * 0.3)) continue;
    return { x, y };
  }
  return null;
}
// Hangi gece hangi canavarlar: 1. gece sadece Gölge; sonra Koşucu, Sis Büyücüsü, Kaya Devi eklenir.
export function monsterTypeFor(dayIndex, rng) {
  const pool = [['golge', 5]];
  if (dayIndex >= 1) pool.push(['kosucu', 3]);
  if (dayIndex >= 2) pool.push(['buyucu', 2]);
  if (dayIndex >= 3) pool.push(['kaya', 1.5]);
  let x = rng() * pool.reduce((a, [, w]) => a + w, 0);
  for (const [k, w] of pool) if ((x -= w) < 0) return k;
  return pool[0][0];
}
