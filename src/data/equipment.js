export const RARITIES = [
  { id: 'c', ad: 'Sıradan', mult: 1, color: '#c9cfdb', w: 70 },
  { id: 'r', ad: 'Nadir', mult: 1.5, color: '#4fd8c4', w: 22 },
  { id: 'e', ad: 'Destansı', mult: 2.2, color: '#b57cff', w: 7 },
  { id: 'l', ad: 'Efsanevi', mult: 3.2, color: '#ffb22e', w: 1 },
];
export const RARITY = Object.fromEntries(RARITIES.map(r => [r.id, r]));
// SLOTS: eşya türleri (ganimet bunlardan seçer). EQUIP_SLOTS: kuşanma yuvaları (iki tılsım yuvası).
export const SLOTS = ['silah', 'kask', 'govde', 'cizme', 'tilsim'];
export const EQUIP_SLOTS = ['silah', 'kask', 'govde', 'cizme', 'tilsim1', 'tilsim2'];
export const SLOT_NAMES = { silah: 'Silah', kask: 'Kask', govde: 'Göğüslük', cizme: 'Çizme', tilsim: 'Tılsım', tilsim1: 'Tılsım', tilsim2: 'Tılsım' };
// Her yuva için isim parçaları ve temel değerler.
export const EQUIP_BASES = {
  silah: { names: ['Kıyı Kılıcı', 'Mercan Hançeri', 'Fırtına Pala', 'Martı Mızrağı', 'Dalga Baltası'], stats: { damage: 4 } },
  kask: { names: ['Mercan Miğfer', 'Kabuk Başlık', 'Fener Kaskı', 'Martı Tolgası', 'Tuz Bereti'], stats: { armor: 3, maxHp: 4 } },
  cizme: { names: ['Kumsal Çizmesi', 'Yosun Pabuç', 'Dalga Çizmesi', 'İskele Botu', 'Köpük Sandalet'], stats: { armor: 2, moveSpeed: 0.15 } },
  govde: { names: ['Yosun Yelek', 'Kabuk Zırh', 'Tuz Pelerini', 'Deniz Kalkanı', 'Mercan Göğüslük'], stats: { armor: 6, maxHp: 8 } },
  tilsim: { names: ['Deniz Kabuğu', 'Fener Taşı', 'Martı Tüyü', 'Gelgit Muskası', 'Rüzgâr Boncuğu'],
    options: [{ chestChance: 0.01 }, { gatherSpeed: 0.08 }, { moveSpeed: 0.25 }, { lightRadius: 0.12 }] },
};
