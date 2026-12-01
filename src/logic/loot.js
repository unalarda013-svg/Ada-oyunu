import { MONSTERS } from '../data/monsters.js';
import { RARITIES, RARITY, EQUIP_BASES, SLOTS } from '../data/equipment.js';
const pick = (a, rng) => a[Math.floor(rng() * a.length)];
let uid = 0;
// rarityLuck ağırlığı nadirlere kaydırır.
export function rollRarity(rng, luck = 0, min = 'c') {
  const order = RARITIES.map(r => r.id), from = order.indexOf(min);
  const ws = RARITIES.map((r, i) => i < from ? 0 : r.w * (i === 0 ? Math.max(0.2, 1 - luck) : 1 + luck * i * 2));
  let x = rng() * ws.reduce((a, b) => a + b, 0);
  for (let i = 0; i < ws.length; i++) { if ((x -= ws[i]) < 0) return order[i]; }
  return order[ws.length - 1];
}
export function makeEquipment(slot, rarityId, level, rng) {
  const b = EQUIP_BASES[slot], m = RARITY[rarityId].mult * (1 + 0.12 * (level - 1)) * (0.9 + rng() * 0.2);
  const base = b.stats || pick(b.options, rng);
  const stats = Object.fromEntries(Object.entries(base).map(([k, v]) => [k, Math.round(v * m * 100) / 100]));
  return { id: `e${Date.now().toString(36)}${(uid++).toString(36)}`, slot, ad: pick(b.names, rng), rarity: rarityId, level, stats };
}
function chestType(stats, rng) {
  const shift = Math.min(0.35, stats.rarityLuck * 0.5), x = rng();
  if (x < 0.05 + shift * 0.3) return 'altin';
  if (x < 0.30 + shift) return 'demir';
  return 'tahta';
}
// Canavar ganimeti: her canavardan düşmez. nightLevel ile ekipman seviyesi büyür.
export function rollMonsterDrop(monsterId, stats, rng, nightLevel) {
  const dm = MONSTERS[monsterId].dropMult, x = rng();
  const pEquip = 0.015 * dm, pChest = (0.06 + stats.chestChance) * dm, pGold = 0.45 * dm, pGem = (0.02 + stats.gemChance) * dm, pRes = 0.12 * dm;
  if (x < pEquip) return { kind: 'equip', item: makeEquipment(pick(SLOTS, rng), rollRarity(rng, stats.rarityLuck), 1 + nightLevel, rng) };
  if (x < pEquip + pChest) return { kind: 'chest', chest: chestType(stats, rng) };
  if (x < pEquip + pChest + pGold) return { kind: 'res', res: 'altin', n: 1 + Math.floor(rng() * 3) };
  if (x < pEquip + pChest + pGold + pGem) return { kind: 'res', res: 'gem', n: 1 };
  if (x < pEquip + pChest + pGold + pGem + pRes) return { kind: 'res', res: pick(['odun', 'tas', 'lif'], rng), n: 1 + Math.floor(rng() * 2) };
  return { kind: 'none' };
}
export function rollChest(type, stats, rng, level = 1) {
  const out = [], res = () => ({ kind: 'res', res: pick(['odun', 'tas', 'lif', 'bakir'], rng), n: 2 + Math.floor(rng() * 3) });
  const equip = min => ({ kind: 'equip', item: makeEquipment(pick(SLOTS, rng), rollRarity(rng, stats.rarityLuck, min), level, rng) });
  const gold = (lo, hi) => out.push({ kind: 'res', res: 'altin', n: lo + Math.floor(rng() * (hi - lo + 1)) });
  if (type === 'tahta') { gold(5, 10); for (let i = 0, n = 2 + Math.floor(rng() * 2); i < n; i++) out.push(res()); if (rng() < 0.25) out.push(equip('c')); }
  if (type === 'demir') { for (let i = 0, n = 3 + Math.floor(rng() * 2); i < n; i++) out.push(res()); gold(15, 25); out.push({ kind: 'res', res: 'gem', n: 1 }); if (rng() < 0.6) out.push(equip('c')); }
  if (type === 'altin') { gold(40, 60); out.push(equip('r')); }
  return out;
}
