// Oyun ayarları. ?hizli adres parametresi test için kısa gün döngüsü verir.
const fast = typeof location !== 'undefined' && new URLSearchParams(location.search).has('hizli');
export const CONFIG = {
  day: fast ? { day: 60, dusk: 10, night: 45 } : { day: 420, dusk: 30, night: 210 },
  startTime: fast ? 30 : 300, // ilk gece erken gelsin
  intro: !(typeof location !== 'undefined' && new URLSearchParams(location.search).has('girisyok')), // test için girişi atla
  saveKey: 'ada-oyunu-save',
  saveVersion: 2,
  autosaveEvery: 15,
};
