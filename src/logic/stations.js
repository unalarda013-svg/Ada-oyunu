// İstasyona yakınlık: ileri tarifler tezgâhın, eritme fırının yanında yapılır.
export const STATION_RADIUS = 2.5; // kare
export function nearStations(placed, x, y, tile) {
  const near = { tezgah: false, firin: false };
  for (const p of placed || []) if (p.id in near && Math.hypot(p.x - x, p.y - y) <= STATION_RADIUS * tile) near[p.id] = true;
  return near;
}
