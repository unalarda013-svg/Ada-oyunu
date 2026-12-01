// Sürüm 3b: parseller, altın, fener adası, eski kayıt göçü, yeniden çıkma, kazma kademesi.
import { openGame, goShore } from './smoke.mjs';
const { page, errors, close } = await openGame('?hizli');
const fail = [];
const ev = (f, a) => page.evaluate(f, a);
const g0 = await ev(() => ({ n: window.__ada.scene.ghosts.length, texts: window.__ada.scene.world.ghostObjs.filter(o => o.type === 'Text').length, altin: window.__ada.state.inv.altin }));
if (g0.n !== 12 || g0.texts !== 12) fail.push('hayalet parseller ' + JSON.stringify(g0));
if (g0.altin !== 15) fail.push('başlangıç altını ' + g0.altin);
await page.waitForTimeout(800);
const ui = await ev(() => ({ cells: document.querySelectorAll('#hotbar .hc').length, txt: document.getElementById('hotbar').innerText.replace(/[0-9\s]/g, ''), map: getComputedStyle(document.getElementById('minimap')).display !== 'none', gold: document.getElementById('iv-altin').textContent }));
if (ui.cells < 6 || ui.txt || !ui.map || ui.gold !== '15') fail.push('arayüz ' + JSON.stringify(ui));
// satın al
const g = await goShore(page); if (!g) fail.push('kıyı yok');
await page.keyboard.press('e'); await page.waitForTimeout(150); await page.keyboard.press('e');
await page.waitForFunction(() => window.__ada.state.parcels.length === 1 && !window.__ada.scene.rising, null, { timeout: 20000 }).catch(() => fail.push('parsel yükselmedi'));
const b = await ev(([px, py]) => { const s = window.__ada.scene; return { altin: s.state.inv.altin, walk: s.world.isWalkable((px * 4 + 2.5) * 48, (py * 4 + 2.5) * 48), ghosts: s.ghosts.some(q => q.px === px && q.py === py), onLand: s.world.isWalkable(s.player.x, s.player.y - 10) }; }, [g.px, g.py]);
if (b.altin !== 15 - g.price || !b.walk || b.ghosts || !b.onLand) fail.push('satın alma sonrası ' + JSON.stringify(b));
// yükselme sürerken ikinci alım yok
await ev(() => { window.__ada.state.inv.altin = 999; });
await goShore(page); await page.keyboard.press('e'); await page.waitForTimeout(100); await page.keyboard.press('e'); await page.waitForTimeout(100);
const mid = await ev(() => ({ rising: window.__ada.scene.rising, prompt: window.__ada.scene.nearParcel() }));
if (mid.rising && mid.prompt) fail.push('yükselirken yeni alım mümkün');
await page.waitForFunction(() => !window.__ada.scene.rising, null, { timeout: 20000 });
// fener adası: yürünmez, yerleştirilemez, satın alınamaz
const lh = await ev(async () => { const { checkPlacement } = await import('/src/logic/placement.js'); const { LIGHTHOUSE } = await import('/src/logic/parcels.js'); const s = window.__ada.scene, T = 48, x = (LIGHTHOUSE.tile.tx + 0.5) * T, y = (LIGHTHOUSE.tile.ty + 0.5) * T;
  return { walk: s.world.isWalkable(x, y), place: checkPlacement({ x, y }, { walkable: (a, c) => s.world.isWalkable(a, c), obstacles: s.obstacles(), player: s.player, tile: T }).ok, buy: s.ghosts.some(q => LIGHTHOUSE.parcels.some(([a, c]) => a === q.px && c === q.py)) }; });
if (lh.walk || lh.place || lh.buy) fail.push('fener adası ' + JSON.stringify(lh));
// kazma kademesi: bakır tahta kazmayla kırılmaz, uyarı çıkar
const cu = await ev(() => { const s = window.__ada.scene; s.state.tools.kazma = 0; const n = { k: 'copper', tx: 82, ty: 60 }; s.state.resNodes.push(n); const r = s.addRes('copper', 82, 60, n); s.player.setPos(r.x + 40, r.y); return r.hp; });
await page.waitForTimeout(2500);
const cu2 = await ev(() => ({ hp: window.__ada.scene.res.find(r => r.k === 'copper' && r.tx === 82 && r.ty === 60).hp, banner: document.getElementById('banner').textContent }));
if (cu2.hp !== cu || !cu2.banner.includes('kazma')) fail.push('kazma kademesi ' + JSON.stringify(cu2));
// yeniden çıkma: kırılan kaynak kaybolur, sınırın altındaysa başka yerde yenisi çıkar
const rs = await ev(() => { const s = window.__ada.scene; const r = s.res.find(r => r.k === 'tree'); r.hp = 0; r.dead = true; r.gone = 0.1; if (r.saved) r.saved.dead = true; s.respawnT = 0.5; return { tx: r.tx, ty: r.ty, n: s.res.length }; });
await page.waitForTimeout(3000);
const rs2 = await ev(([tx, ty]) => { const s = window.__ada.scene; return { old: s.res.some(r => r.tx === tx && r.ty === ty && r.dead), alive: s.res.filter(r => !r.dead).length, saved: s.state.resNodes.length === s.res.length }; }, [rs.tx, rs.ty]);
if (rs2.old || !rs2.saved) fail.push('yeniden çıkma ' + JSON.stringify(rs2));
// eski (sürüm 2) kayıt göçü
await ev(() => { localStorage.setItem('ada-oyunu-save', JSON.stringify({ version: 2, state: { seed: 5, level: 6, inv: { odun: 3, gem: 4 }, tools: { balta: 1, kazma: 1, kilic: 1 }, placed: [{ id: 'tezgah', x: 1, y: 1 }], torches: [{ x: 1, y: 1 }], equipped: {}, bag: [], skills: {}, goalsDone: [], introSeen: true, hp: 50 }, land: { w: 1, h: 1, cells: 'AQ==' } })); window.__ada.scene.resetting = true; });
await page.reload(); await page.waitForFunction(() => window.__ada && window.__ada.state, null, { timeout: 15000 }); await page.waitForTimeout(500);
const mg = await ev(() => ({ lv: window.__ada.state.level, pend: window.__ada.state.pending.tezgah, mes: window.__ada.state.inv.mesale, altin: window.__ada.state.inv.altin, banner: document.getElementById('banner').textContent }));
if (mg.lv !== 6 || mg.pend !== 1 || mg.mes !== 1 || mg.altin !== 15 || !mg.banner.includes('Yeni sürüm')) fail.push('göç ' + JSON.stringify(mg));
await close();
if (errors.length) fail.push('hatalar: ' + errors.join(' | '));
console.log(fail.length ? 'FAIL ' + fail.join('; ') : 'OK');
process.exit(fail.length ? 1 : 0);
