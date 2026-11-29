// Yapı ve meşale yerleştirme kuralları.
export const PLACE_RANGE = 5; // kare
export function clampToRange(tx, ty, px, py, range) {
  const dx = tx - px, dy = ty - py, d = Math.hypot(dx, dy);
  return d <= range ? { x: tx, y: ty } : { x: px + dx / d * range, y: py + dy / d * range };
}
// ctx: { walkable(x,y), obstacles:[{x,y,r}], player:{x,y}, tile }
export function checkPlacement({ x, y }, ctx) {
  const T = ctx.tile;
  if (!ctx.walkable(x, y - 0.2 * T)) return { ok: false, reason: 'deniz' };
  if (ctx.obstacles.some(o => Math.hypot(o.x - x, o.y - y) < o.r + 0.6 * T)) return { ok: false, reason: 'dolu' };
  if (Math.hypot(ctx.player.x - x, ctx.player.y - y) < 0.6 * T) return { ok: false, reason: 'oyuncu' };
  return { ok: true };
}
