// Sıralı hedefler. Ödül küçük (zamanlı ödül yok; asıl ödüller canavarlardan).
const anySkill = s => Object.values(s.skills).some(v => v > 0);
export const GOALS = [
  { id: 'ilk_odun', ad: '5 odun topla', check: s => s.inv.odun >= 5, reward: { xp: 5 } },
  { id: 'tezgah', ad: 'Tezgâh kur (C)', check: s => !!s.structures.tezgah, reward: { xp: 10 } },
  { id: 'mesale', ad: 'Meşale dik (T)', check: s => s.torches.length >= 1, reward: { xp: 5 } },
  { id: 'ilk_canavar', ad: 'Bir canavar yen', check: s => s.kills >= 1, reward: { xp: 10 } },
  { id: 'ilk_gece', ad: 'İlk geceyi atlat', check: s => s.nightsSurvived >= 1, reward: { xp: 15 } },
  { id: 'toprak', ad: 'Denizden toprak yükselt (kıyıda E)', check: s => s.purchases >= 1, reward: { xp: 15 } },
  { id: 'tas_balta', ad: 'Taş balta yap', check: s => s.tools.balta >= 1, reward: { xp: 10 } },
  { id: 'ilk_sandik', ad: 'Bir sandık aç', check: s => s.chestsOpened >= 1, reward: { xp: 10 } },
  { id: 'ilk_yetenek', ad: 'Bir yetenek öğren (K)', check: anySkill, reward: { xp: 5 } },
  { id: 'firin', ad: 'Fırın kur', check: s => !!s.structures.firin, reward: { xp: 15 } },
  { id: 'bakir_kilic', ad: 'Bakır kılıç yap', check: s => s.tools.kilic >= 2, reward: { xp: 25 } },
  { id: 'uc_toprak', ad: '3 kez toprak yükselt', check: s => s.purchases >= 3, reward: { xp: 30 } },
];
// Öğretici adımları: ev (olay bayrağı) gelince bir sonrakine geçer.
export const TUTORIAL = [
  { text: 'WASD ya da ok tuşlarıyla yürü.', ev: 'moved' },
  { text: 'Bir ağacın yanında dur, karakterin kendiliğinden keser.', ev: 'gathered' },
  { text: 'C ile üretimi aç, Tezgâh yap ve fareyle yerini seç.', ev: 'crafted' },
  { text: 'T ile meşale al, fareyle yerini seç. Canavarlar ışıkta doğamaz.', ev: 'torch' },
  { text: 'Gece yaklaşınca etrafını aydınlat. Boşluk ile yuvarlanıp kaç.', ev: 'rolled' },
  { text: 'Kıyıda E: gök taşıyla denizden toprak yükselt.', ev: 'bought' },
  { text: 'I ile çantanı aç: sandıklardan çıkan eşyaları kuşan.', ev: 'bag' },
  { text: 'K ile yetenek ağacını aç, puanlarını harca.', ev: 'skills' },
];
