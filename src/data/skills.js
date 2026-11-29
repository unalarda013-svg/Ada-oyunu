// Yetenek ağacı. effect.per: her kademe başına eklenen değer. needs: [önkoşul id, gereken kademe].
export const SKILLS = [
  { id: 'sandik_sansi', dal: 'sans', ad: 'Sandık Kokusu', desc: 'Sandık düşme şansı +%1,5', max: 5, effect: { stat: 'chestChance', per: 0.015 } },
  { id: 'nadir_sansi', dal: 'sans', ad: 'Altın Göz', desc: 'Nadir eşya şansı artar', max: 5, needs: ['sandik_sansi', 2], effect: { stat: 'rarityLuck', per: 0.04 } },
  { id: 'gok_sansi', dal: 'sans', ad: 'Gök Avcısı', desc: 'Gök taşı bulma şansı +%3', max: 3, effect: { stat: 'gemChance', per: 0.03 } },
  { id: 'hizli_toplama', dal: 'toplama', ad: 'Usta Eller', desc: 'Toplama hızı +%8', max: 5, effect: { stat: 'gatherSpeed', per: 0.08 } },
  { id: 'bereket', dal: 'toplama', ad: 'Bereket', desc: 'Fazladan malzeme şansı +%15', max: 3, needs: ['hizli_toplama', 2], effect: { stat: 'extraYield', per: 0.15 } },
  { id: 'guc', dal: 'savas', ad: 'Güç', desc: 'Hasar +%8', max: 5, effect: { stat: 'damage', per: 0.08, mult: true } },
  { id: 'dayaniklilik', dal: 'savas', ad: 'Dayanıklılık', desc: 'Can +10', max: 5, effect: { stat: 'maxHp', per: 10 } },
  { id: 'ceviklik', dal: 'savas', ad: 'Çeviklik', desc: 'Saldırı hızı +%7', max: 3, needs: ['guc', 2], effect: { stat: 'attackSpeed', per: 0.07 } },
  { id: 'yuvarlanma_ustasi', dal: 'savas', ad: 'Yuvarlanma Ustası', desc: 'Yuvarlanma bekleme süresi −0,12 sn', max: 3, needs: ['ceviklik', 1], effect: { stat: 'rollCooldown', per: -0.12 } },
  { id: 'hizli_adim', dal: 'gezgin', ad: 'Hafif Adım', desc: 'Yürüme hızı +%6', max: 3, effect: { stat: 'moveSpeed', per: 0.06, mult: true } },
  { id: 'isik_tasiyici', dal: 'gezgin', ad: 'Işık Taşıyıcı', desc: 'Işık yarıçapı +%15', max: 3, effect: { stat: 'lightRadius', per: 0.15 } },
];
export const SKILL = Object.fromEntries(SKILLS.map(s => [s.id, s]));
export const BRANCHES = { sans: 'Şans', toplama: 'Toplama', savas: 'Savaş', gezgin: 'Gezgin' };
