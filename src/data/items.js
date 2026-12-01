// Kaynaklar, alet seviyeleri, tarifler.
export const RESOURCES = {
  odun: { ad: 'Odun' }, tas: { ad: 'Taş' }, bakir: { ad: 'Bakır cevheri' }, gem: { ad: 'Gök taşı' },
  lif: { ad: 'Lif' }, bakir_kulce: { ad: 'Bakır külçe' }, altin: { ad: 'Altın' },
};
const TIER_NAMES = ['Tahta', 'Taş', 'Bakır', 'Demir'];
const POWERS = [1, 1.6, 2.4, 3.4];
const TOOL_NAMES = { balta: 'balta', kazma: 'kazma', kilic: 'kılıç' };
export const TOOLS = Object.fromEntries(Object.keys(TOOL_NAMES).map(k =>
  [k, TIER_NAMES.map((t, tier) => ({ tier, ad: `${t} ${TOOL_NAMES[k]}`, power: POWERS[tier] }))]));
const TIER_COST = [null, { odun: 5, tas: 6 }, { odun: 4, bakir_kulce: 5 }, { odun: 4, demir_kulce: 6 }];
export const RECIPES = [
  { id: 'tezgah', ad: 'Tezgâh', needs: { odun: 10 }, gives: { kind: 'structure', id: 'tezgah' } },
  { id: 'mesale', ad: 'Meşale', needs: { odun: 2 }, gives: { kind: 'item', id: 'mesale' } },
  { id: 'firin', ad: 'Fırın', needs: { tas: 12 }, gives: { kind: 'structure', id: 'firin' }, requires: 'tezgah' },
  { id: 'bakir_kulce', ad: 'Bakır külçe', needs: { bakir: 2, odun: 1 }, gives: { kind: 'item', id: 'bakir_kulce' }, requires: 'firin' },
  ...Object.keys(TOOL_NAMES).flatMap(k => [1, 2, 3].map(tier => ({
    id: `${k}_${tier}`, ad: TOOLS[k][tier].ad, needs: TIER_COST[tier], requires: 'tezgah',
    gives: { kind: 'tool', id: k, tier }, locked: tier === 3,
  }))),
];
export const STRUCTURES = { tezgah: { ad: 'Tezgâh' }, firin: { ad: 'Fırın' } };
