// İlk dakikalar: topla → tezgâh → meşale → geceyi atlat → toprak yükselt. Ulaşılan hedefleri yazdırır.
import { openGame, placeNear } from './smoke.mjs';
const { page, errors, close } = await openGame('?hizli');
const fail = [];
const S = () => page.evaluate(() => ({ inv: { ...window.__ada.state.inv }, done: [...window.__ada.state.goalsDone], lv: window.__ada.state.level, nights: window.__ada.state.nightsSurvived }));
async function harvest(kind, until) {
  for (let i = 0; i < 25 && !(await page.evaluate(until)); i++) {
    const ok = await page.evaluate(k => { const s = window.__ada.scene; const r = s.res.filter(r => r.k === k && !r.dead).sort((a, b) => Math.hypot(a.x - s.player.x, a.y - s.player.y) - Math.hypot(b.x - s.player.x, b.y - s.player.y))[0]; if (!r) return false; s.player.setPos(r.x + 40, r.y); return true; }, kind);
    if (!ok) break;
    await page.waitForFunction(k => { const s = window.__ada.scene; return !s.res.some(r => r.k === k && !r.dead && Math.hypot(r.x - s.player.x, r.y - s.player.y) < 60); }, kind, { timeout: 30000 }).catch(() => {});
  }
}
await page.keyboard.down('ArrowDown'); await page.waitForTimeout(300); await page.keyboard.up('ArrowDown');
await harvest('tree', () => window.__ada.state.inv.odun >= 14);
await harvest('crystal', () => window.__ada.state.inv.gem >= 4);
await page.keyboard.press('c'); await page.waitForTimeout(150);
await page.click('[data-act=craft][data-v=tezgah]').catch(() => fail.push('tezgâh düğmesi yok'));
await page.waitForTimeout(300); if (!(await placeNear(page))) fail.push('tezgâh yeri bulunamadı');
await page.keyboard.press('t'); await page.waitForTimeout(200); await placeNear(page);
await page.keyboard.press('Space'); await page.waitForTimeout(300);
// gece: başına sar, biraz bekle, sabaha sar
await page.evaluate(() => { window.__ada.state.time = 71; });
await page.waitForTimeout(6000);
await page.evaluate(() => { window.__ada.state.hp = 100; window.__ada.state.time = 114; });
await page.waitForFunction(() => window.__ada.state.nightsSurvived >= 1, null, { timeout: 30000 }).catch(() => fail.push('gece atlatılamadı'));
// toprak yükselt
await page.evaluate(() => { const s = window.__ada.scene; const T = 48; let x = 48.5 * T, y = 36.5 * T; while (s.world.isWalkable(x, y + T * 0.5)) y += T * 0.25; s.player.setPos(x, y); });
await page.waitForTimeout(300);
await page.keyboard.press('e'); await page.waitForTimeout(200); await page.keyboard.press('e');
await page.waitForFunction(() => window.__ada.state.purchases >= 1, null, { timeout: 10000 }).catch(() => fail.push('toprak alınamadı'));
await page.waitForTimeout(3000);
const st = await S();
await close();
if (errors.length) fail.push('hatalar: ' + errors.join(' | '));
console.log('Hedefler:', st.done.join(', '), '| seviye', st.lv);
for (const g of ['ilk_odun', 'tezgah', 'mesale', 'ilk_gece', 'toprak']) if (!st.done.includes(g)) fail.push('hedef eksik: ' + g);
console.log(fail.length ? 'FAIL ' + fail.join('; ') : 'OK');
process.exit(fail.length ? 1 : 0);
