// Gece testi: canavar doğuyor mu, öldürülünce ganimet sistemi çalışıyor mu, toplama çalışıyor mu?
import { openGame, placeNear } from './smoke.mjs';
const { page, errors, close } = await openGame('?hizli');
const fail = [];
// toplama: en yakın ağacın yanına ışınla ve bekle
const before = await page.evaluate(() => { const s = window.__ada.scene; const t = s.res.find(r => r.k === 'tree'); s.player.setPos(t.x + 40, t.y); return s.state.inv.odun; });
await page.waitForFunction(b => window.__ada.state.inv.odun > b, before, { timeout: 30000 }).catch(() => {});
const after = await page.evaluate(() => window.__ada.state.inv.odun);
if (!(after > before)) fail.push(`toplama çalışmadı (${before} → ${after})`);
// meşale
await page.keyboard.press('t'); await page.waitForTimeout(200); await placeNear(page);
if (!(await page.evaluate(() => window.__ada.state.torches.length))) fail.push('meşale dikilmedi');
// geceye sar
await page.evaluate(() => { const c = { day: 60, dusk: 10, night: 45 }; window.__ada.state.time = c.day + c.dusk + 1; });
await page.waitForFunction(() => window.__ada.scene.monsters.list.length > 0, null, { timeout: 20000 }).catch(() => fail.push('gece canavar doğmadı'));
const killed = await page.evaluate(() => { let n = 0; for (let i = 0; i < 40; i++) if (window.__ada.debugKillNearest()) n++; return n; });
await page.waitForTimeout(800);
const st = await page.evaluate(() => ({ kills: window.__ada.state.kills, xp: window.__ada.state.xp, level: window.__ada.state.level }));
if (!(st.kills >= 1)) fail.push('canavar öldürülemedi');
// ganimet olasılığı: 2000 sahte öldürme ile en az bir sandık ya da kaynak
const drops = await page.evaluate(async () => { const { rollMonsterDrop } = await import('/src/logic/loot.js'); const s = window.__ada.scene; const k = {}; for (let i = 0; i < 2000; i++) { const d = rollMonsterDrop('golge', s.stats, s.rng, 0); k[d.kind] = (k[d.kind] || 0) + 1; } return k; });
if (!(drops.none > 0 && drops.chest > 0 && drops.res > 0)) fail.push('ganimet dağılımı garip ' + JSON.stringify(drops));
// sabah: canavarlar kaybolur
await page.evaluate(() => { window.__ada.state.time = 115 + 2; });
await page.waitForTimeout(1200);
if (await page.evaluate(() => window.__ada.scene.monsters.list.length)) fail.push('sabah canavarlar kaybolmadı');
await close();
if (errors.length) fail.push('hatalar: ' + errors.join(' | '));
console.log(fail.length ? 'FAIL ' + fail.join('; ') : `OK (öldürülen ${killed}, seviye ${st.level})`);
process.exit(fail.length ? 1 : 0);
