export const RARITIES = [
  { id: 'c', ad: 'Sıradan', mult: 1, color: '#c9cfdb', w: 70 },
  { id: 'r', ad: 'Nadir', mult: 1.5, color: '#4fd8c4', w: 22 },
  { id: 'e', ad: 'Destansı', mult: 2.2, color: '#b57cff', w: 7 },
  { id: 'l', ad: 'Efsanevi', mult: 3.2, color: '#ffb22e', w: 1 },
];
export const RARITY = Object.fromEntries(RARITIES.map(r => [r.id, r]));
export const SLOTS = ['silah', 'zirh', 'tilsim'];
export const SLOT_NAMES = { silah: 'Silah', zirh: 'Zırh', tilsim: 'Tılsım' };
// Her yuva için isim parçaları ve temel değerler.
export const EQUIP_BASES = {
  silah: { names: ['Kıyı Kılıcı', 'Mercan Hançeri', 'Fırtına Pala', 'Martı Mızrağı', 'Dalga Baltası'], stats: { damage: 4 } },
  zirh: { names: ['Yosun Yelek', 'Kabuk Zırh', 'Tuz Pelerini', 'Deniz Kalkanı', 'Mercan Göğüslük'], stats: { armor: 6, maxHp: 8 } },
  tilsim: { names: ['Deniz Kabuğu', 'Fener Taşı', 'Martı Tüyü', 'Gelgit Muskası', 'Rüzgâr Boncuğu'],
    options: [{ chestChance: 0.01 }, { gatherSpeed: 0.08 }, { moveSpeed: 0.25 }, { lightRadius: 0.12 }] },
};
