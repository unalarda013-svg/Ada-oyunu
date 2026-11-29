// Gün döngüsü: gündüz → akşam → gece. dark: ekranın ne kadar karardığı (0..0.82).
export const MAX_DARK = 0.82;
const DAWN = 10;
export function phaseAt(t, cfg) {
  const cycle = cfg.day + cfg.dusk + cfg.night;
  const dayIndex = Math.floor(t / cycle);
  const cycleT = t - dayIndex * cycle;
  if (cycleT < cfg.day) return { name: 'gun', dark: 0, cycleT, dayIndex };
  if (cycleT < cfg.day + cfg.dusk) return { name: 'aksam', dark: (cycleT - cfg.day) / cfg.dusk * MAX_DARK, cycleT, dayIndex };
  const left = cycle - cycleT;
  return { name: 'gece', dark: left < DAWN ? MAX_DARK * left / DAWN : MAX_DARK, cycleT, dayIndex };
}
