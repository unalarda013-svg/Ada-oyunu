// Paneller ve toprak satın alma testi.
import { openGame, goShore } from './smoke.mjs';
const { page, errors, close } = await openGame('?hizli');
const fail = [];
const panelOpen = () => page.evaluate(() => !document.getElementById('panel').hidden);
for (const [key, word] of [['c', 'Üretim'], ['i', 'Envanter'], ['k', 'Yetenek']]) {
  await page.keyboard.press(key); await page.waitForTimeout(150);
  const txt = await page.evaluate(() => document.getElementById('panel').textContent);
  if (!(await panelOpen()) || !txt.includes(word)) fail.push(`${key} paneli açılmadı`);
  await page.keyboard.press('Escape'); await page.waitForTimeout(150);
  if (await panelOpen()) fail.push(`${key} paneli kapanmadı`);
}
// tezgâh üret
await page.evaluate(() => { window.__ada.state.inv.odun = 20; });
await page.keyboard.press('c'); await page.waitForTimeout(150);
await page.click('[data-act=craft][data-v=tezgah]');
await page.waitForTimeout(200);
const tp = await page.evaluate(() => { const s = window.__ada.scene, c = s.cameras.main; return { x: (s.player.x - 2 * 48 - c.worldView.x) * c.zoom, y: (s.player.y - c.worldView.y) * c.zoom }; });
await page.mouse.move(tp.x, tp.y); await page.waitForTimeout(100); await page.mouse.click(tp.x, tp.y); await page.waitForTimeout(300);
const tz = await page.evaluate(() => ({ s: !!window.__ada.state.structures.tezgah, placed: window.__ada.state.placed.length, odun: window.__ada.state.inv.odun, open: !document.getElementById('panel').hidden }));
if (!tz.s || tz.placed !== 1 || tz.odun !== 10 || tz.open) fail.push('tezgâh üretimi ' + JSON.stringify(tz));
// eşya kuşan
await page.evaluate(async () => { const { makeEquipment } = await import('/src/logic/loot.js'); const { makeRng } = await import('/src/logic/rng.js'); window.__ada.state.bag.push(makeEquipment('silah', 'e', 1, makeRng(1))); });
const dmg0 = await page.evaluate(() => window.__ada.stats.damage);
await page.keyboard.press('i'); await page.waitForTimeout(150); await page.click('.cell.it'); await page.keyboard.press('Escape');
const dmg1 = await page.evaluate(() => window.__ada.stats.damage);
if (!(dmg1 > dmg0)) fail.push('kuşanınca hasar artmadı');
// yetenek öğren
await page.evaluate(() => { window.__ada.state.sp = 2; });
await page.keyboard.press('k'); await page.waitForTimeout(150); await page.click('[data-act=learn][data-v=sandik_sansi]'); await page.keyboard.press('Escape');
if ((await page.evaluate(() => window.__ada.stats.chestChance)) <= 0) fail.push('yetenek işlemedi');
// toprak satın al: kıyıya ışınla, E, E
await page.evaluate(() => { window.__ada.state.inv.altin = 50; });
const g = await goShore(page); if (!g) fail.push('kıyı bulunamadı');
await page.waitForTimeout(300);
if (!(await page.evaluate(() => !document.getElementById('prompt').hidden && document.getElementById('prompt').textContent.includes('altın')))) fail.push('kıyıda toprak yükseltme yazısı çıkmadı');
await page.keyboard.press('e'); await page.waitForTimeout(200); await page.keyboard.press('e');
await page.waitForFunction(() => window.__ada.state.parcels.length === 1 && !window.__ada.scene.rising, null, { timeout: 20000 }).catch(() => fail.push('toprak yükselmedi'));
const after = await page.evaluate(([px, py]) => ({ p: window.__ada.state.purchases, altin: window.__ada.state.inv.altin, walk: window.__ada.scene.land.cells[(py * 4 + 2) * 160 + px * 4 + 2] }), g ? [g.px, g.py] : [0, 0]);
if (g && (after.p !== 1 || after.altin !== 50 - g.price || after.walk === 0)) fail.push('satın alma kaydı ' + JSON.stringify(after));
await page.waitForTimeout(800);
const goals = await page.evaluate(() => document.getElementById('glist').textContent);
if (!goals) fail.push('hedef paneli boş');
await close();
if (errors.length) fail.push('hatalar: ' + errors.join(' | '));
console.log(fail.length ? 'FAIL ' + fail.join('; ') : 'OK');
process.exit(fail.length ? 1 : 0);
