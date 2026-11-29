// (x,y)'den hedefe dist kadar ilerler; yürünemeyen yere girmez, engelde serbest eksende kayar.
export function stepToward(x, y, tx, ty, dist, walkable) {
  const dx = tx - x, dy = ty - y, d = Math.hypot(dx, dy) || 1;
  const nx = x + dx / d * dist, ny = y + dy / d * dist;
  if (walkable(nx, ny)) return { x: nx, y: ny };
  if (walkable(nx, y)) return { x: nx, y };
  if (walkable(x, ny)) return { x, y: ny };
  return { x, y };
}
