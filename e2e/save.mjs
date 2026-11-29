// Kayıt testi: sayfa yenilenince ilerleme kalıyor mu, bozuk kayıtta oyun açılıyor mu?
import { openGame } from './smoke.mjs';
const { page, errors, close } = await openGame('?hizli');
const fail = [];
await page.evaluate(() => { const s = window.__ada.state; s.inv.odun = 33; s.level = 4; s.skills.guc = 1; window.__ada.scene.save(); });
await page.reload();
await page.waitForFunction(() => window.__ada && window.__ada.state, null, { timeout: 15000 });
const st = await page.evaluate(() => ({ odun: window.__ada.state.inv.odun, level: window.__ada.state.level, guc: window.__ada.state.skills.guc }));
if (st.odun !== 33 || st.level !== 4 || st.guc !== 1) fail.push('kayıt geri yüklenmedi ' + JSON.stringify(st));
// bozuk kayıt
// oyun kapanırken kendi kaydını yazmasın diye bozuk kaydı sayfa yüklenmeden önce koy
await page.addInitScript(() => { if (!sessionStorage.getItem('bozdum')) { sessionStorage.setItem('bozdum', '1'); localStorage.setItem('ada-oyunu-save', '{bozuk'); } });
await page.reload();
await page.waitForFunction(() => window.__ada && window.__ada.state, null, { timeout: 15000 });
await page.waitForTimeout(300);
const b = await page.evaluate(() => ({ odun: window.__ada.state.inv.odun, banner: document.getElementById('banner').textContent }));
if (b.odun !== 4 || !b.banner.includes('Kayıt okunamadı')) fail.push('bozuk kayıt davranışı ' + JSON.stringify(b));
// otomatik kayıt: 15 sn oyun zamanı içinde kayıt yazılır
await page.evaluate(() => { window.__ada.state.inv.tas = 7; window.__ada.scene.saveT = 14.9; });
await page.waitForFunction(() => (localStorage.getItem('ada-oyunu-save') || '').includes('"tas":7'), null, { timeout: 15000 }).catch(() => fail.push('otomatik kayıt yazılmadı'));
// yeni oyun: menüden sıfırla, eski kayıt geri gelmemeli
await page.evaluate(() => { window.__ada.state.inv.odun = 55; window.__ada.scene.save(); });
await page.keyboard.press('Escape'); await page.waitForTimeout(150);
await page.click('[data-act=asknew]'); await page.click('[data-act=newgame]');
await page.waitForTimeout(500);
await page.waitForFunction(() => window.__ada && window.__ada.state, null, { timeout: 15000 });
const ng = await page.evaluate(() => window.__ada.state.inv.odun);
if (ng !== 4) fail.push('yeni oyun eski kaydı sildi mi? odun=' + ng);
await close();
if (errors.length) fail.push('hatalar: ' + errors.join(' | '));
console.log(fail.length ? 'FAIL ' + fail.join('; ') : 'OK');
process.exit(fail.length ? 1 : 0);
