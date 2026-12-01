import { CONFIG } from '../data/config.js';
// Yeni oyunun başlangıç durumu. Kayıt dosyası bu şekli saklar.
export function newState(seed) {
  return {
    version: CONFIG.saveVersion, seed, time: CONFIG.startTime,
    inv: { odun: 4, tas: 0, bakir: 0, gem: 0, lif: 0, bakir_kulce: 0, altin: 15 },
    tools: { balta: 0, kazma: 0, kilic: 0 },
    structures: {}, placed: [], pending: {},
    equipped: { silah: null, kask: null, govde: null, cizme: null, tilsim1: null, tilsim2: null }, bag: [],
    level: 1, xp: 0, sp: 0, skills: {},
    purchases: 0, parcels: [], torches: [],
    goalsDone: [], tutorialStep: 0, introSeen: false,
    hp: 100, kills: 0, nightsSurvived: 0, chestsOpened: 0,
  };
}
