// Ses testi: M ses kapatır/açar, ses kodu hata vermez.
import { openGame } from './smoke.mjs';
const { page, errors, close } = await openGame('?hizli');
const fail = [];
await page.keyboard.press('ArrowLeft'); await page.waitForTimeout(300);
const m0 = await page.evaluate(() => window.__ada.muted);
await page.keyboard.press('m'); await page.waitForTimeout(100);
const m1 = await page.evaluate(() => window.__ada.muted);
if (m0 === m1) fail.push('M sesi değiştirmedi');
if (!(await page.evaluate(() => document.getElementById('banner').textContent)).includes(m1 ? 'kapalı' : 'açık')) fail.push('ses düğmesi yazısı yanlış');
await page.keyboard.press('m');
await page.evaluate(() => { const s = window.__ada.scene; for (const n of ['chop', 'mine', 'hit', 'hurt', 'pickup', 'chest', 'level', 'craft', 'rise', 'roll', 'shoot', 'night']) s.sfx(n); });
await page.waitForTimeout(1500);
await close();
if (errors.length) fail.push('hatalar: ' + errors.join(' | '));
console.log(fail.length ? 'FAIL ' + fail.join('; ') : 'OK');
process.exit(fail.length ? 1 : 0);
