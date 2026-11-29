// Sürüm 3a: sade ekran, ESC menüsü, envanter düğmesi, fareyle yerleştirme, istasyon yakınlığı.
import { openGame } from './smoke.mjs';
const { page, errors, close } = await openGame('?hizli&girisyok');
const fail = [];
const ev = (f, a) => page.evaluate(f, a);
const panelOpen = () => ev(() => !document.getElementById('panel').hidden);
// sade ekran
const gone = await ev(() => ['keys', 'mute', 'tut'].filter(id => document.getElementById(id)));
if (gone.length) fail.push('hâlâ ekranda: ' + gone.join(','));
await page.click('#invbtn').catch(() => fail.push('envanter düğmesi yok')); await page.waitForTimeout(150);
if (!(await ev(() => document.getElementById('panel').textContent.includes('Envanter')))) fail.push('düğme envanteri açmadı');
await page.keyboard.press('Escape'); await page.waitForTimeout(100);
// ESC menüsü
await page.keyboard.press('Escape'); await page.waitForTimeout(150);
const menu = await ev(() => document.getElementById('panel').textContent);
if (!/Oynanış/.test(menu) || !/Boşluk/.test(menu) || !/Fare/.test(menu)) fail.push('oynanış sekmesi eksik');
await page.click('[data-act=tab][data-v=ayarlar]').catch(() => fail.push('ayarlar sekmesi yok'));
const m0 = await ev(() => window.__ada.muted); await page.click('[data-act=mute]').catch(() => fail.push('ses düğmesi yok'));
if ((await ev(() => window.__ada.muted)) === m0) fail.push('ses değişmedi');
await page.click('[data-act=close]'); await page.waitForTimeout(100);
if (await panelOpen()) fail.push('menü kapanmadı');
// ekran koordinatı: oyuncudan (dx,dy) kare ötesi
const toScreen = (dx, dy) => ev(([dx, dy]) => { const s = window.__ada.scene, c = s.cameras.main, T = 48; return { x: (s.player.x + dx * T - c.worldView.x) * c.zoom, y: (s.player.y + dy * T - c.worldView.y) * c.zoom }; }, [dx, dy]);
// tezgâh üret ve yerleştir
await ev(() => { window.__ada.state.inv.odun = 30; window.__ada.state.inv.tas = 20; });
await page.keyboard.press('c'); await page.waitForTimeout(150);
await page.click('[data-act=craft][data-v=tezgah]'); await page.waitForTimeout(200);
if (await panelOpen()) fail.push('üretimden sonra panel açık');
if (!(await ev(() => window.__ada.scene.placer.active))) fail.push('yerleştirme başlamadı');
let pt = await toScreen(-2, 0); await page.mouse.move(pt.x, pt.y); await page.waitForTimeout(150);
// sağ tık iptal → çantada Kur
await page.mouse.click(pt.x, pt.y, { button: 'right' }); await page.waitForTimeout(150);
let st = await ev(() => ({ a: window.__ada.scene.placer.active, p: window.__ada.state.pending.tezgah, n: window.__ada.state.placed.length }));
if (st.a || st.p !== 1 || st.n !== 0) fail.push('sağ tık iptali ' + JSON.stringify(st));
await page.keyboard.press('i'); await page.waitForTimeout(150);
await page.click('[data-act=build][data-v=tezgah]').catch(() => fail.push('çantada Kur yok')); await page.waitForTimeout(200);
pt = await toScreen(-2, 0); await page.mouse.move(pt.x, pt.y); await page.waitForTimeout(150); await page.mouse.click(pt.x, pt.y); await page.waitForTimeout(300);
st = await ev(() => ({ p: window.__ada.state.pending.tezgah, n: window.__ada.state.placed.length, s: !!window.__ada.state.structures.tezgah, a: window.__ada.scene.placer.active, c: window.__ada.scene.placer.cur && [window.__ada.scene.placer.cur.ok, window.__ada.scene.placer.cur.x - window.__ada.scene.player.x, window.__ada.scene.placer.cur.y - window.__ada.scene.player.y] }));
if (st.p !== 0 || st.n !== 1 || !st.s) fail.push('tezgâh yerleşmedi ' + JSON.stringify(st));
if (st.n !== 1) { console.log("FAIL " + fail.join("; ")); await close(); process.exit(1); }
// istasyon yakınlığı
await ev(() => { const s = window.__ada.scene, t = s.state.placed[0]; s.player.setPos(t.x - 6 * 48, t.y); }); await page.waitForTimeout(100);
await page.keyboard.press('c'); await page.waitForTimeout(150);
let card = await ev(() => document.querySelector('[data-v=balta_1]').closest('.card').textContent);
if (!card.includes('Tezgâha yaklaş')) fail.push('uzakta yaklaş yazmadı: ' + card);
await page.keyboard.press('Escape');
await ev(() => { const s = window.__ada.scene, t = s.state.placed[0]; s.player.setPos(t.x - 1.5 * 48, t.y); }); await page.waitForTimeout(100);
await page.keyboard.press('c'); await page.waitForTimeout(150);
if (await ev(() => document.querySelector('[data-act=craft][data-v=balta_1]').disabled)) fail.push('yakında yapılamadı');
await page.keyboard.press('Escape'); await page.waitForTimeout(600);
// meşale: T, Esc → harcanmaz; T, tık → +1
const t0 = await ev(() => ({ o: window.__ada.state.inv.odun, n: window.__ada.state.torches.length }));
await page.keyboard.press('t'); await page.waitForTimeout(100); await page.keyboard.press('Escape'); await page.waitForTimeout(100);
let t1 = await ev(() => ({ o: window.__ada.state.inv.odun, n: window.__ada.state.torches.length, open: !document.getElementById('panel').hidden }));
if (t1.o !== t0.o || t1.n !== t0.n || t1.open) fail.push('meşale iptali ' + JSON.stringify(t1));
await page.keyboard.press('t'); await page.waitForTimeout(100);
pt = await toScreen(0, 2); await page.mouse.move(pt.x, pt.y); await page.waitForTimeout(150); await page.mouse.click(pt.x, pt.y); await page.waitForTimeout(200);
t1 = await ev(() => ({ o: window.__ada.state.inv.odun, n: window.__ada.state.torches.length }));
if (t1.n !== t0.n + 1 || t1.o !== t0.o - 2) fail.push('meşale konmadı ' + JSON.stringify({ t0, t1 }));
await close();
if (errors.length) fail.push('hatalar: ' + errors.join(' | '));
console.log(fail.length ? 'FAIL ' + fail.join('; ') : 'OK');
process.exit(fail.length ? 1 : 0);
