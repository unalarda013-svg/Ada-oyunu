export const xpForLevel = l => Math.round(20 * l ** 1.6);
// XP ekler; seviye atlarsa her seviye için 1 yetenek puanı verir. Kazanılan seviye sayısını döner.
export function addXp(state, n) {
  state.xp += n; let gained = 0;
  while (state.xp >= xpForLevel(state.level)) { state.xp -= xpForLevel(state.level); state.level++; state.sp++; gained++; }
  return gained;
}
