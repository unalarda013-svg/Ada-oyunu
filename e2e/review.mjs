// İnceleme bulguları için tarayıcı testleri.
import { openGame } from './smoke.mjs';
const { page, errors, close } = await openGame('?hizli');
const fail = [];
const reload = async () => { await page.reload(); await page.waitForFunction(() => window.__ada && window.__ada.state, null, { timeout: 15000 }); await page.waitForTimeout(300); };
// I3: öldükten hemen sonra kayıt → yüklenince can > 0 ve hasar alınabilir
await page.evaluate(() => { const s = window.__ada.scene; s.state.hp = 5; s.hurtPlayer(500); s.save(); });
await reload();
const hp = await page.evaluate(() => { const s = window.__ada.scene; const h0 = s.state.hp; s.hurtPlayer(10); return { h0, h1: s.state.hp }; });
if (!(hp.h0 > 0 && hp.h1 < hp.h0)) fail.push('ölüm sonrası kayıt: ' + JSON.stringify(hp));
// M1: kırılan kristal yenileyince geri gelmemeli
const before = await page.evaluate(() => { const s = window.__ada.scene; const r = s.res.find(r => r.k === 'crystal'); s.player.setPos(r.x + 40, r.y); return s.state.inv.gem; });
await page.waitForFunction(() => window.__ada.scene.res.find(r => r.k === 'crystal').dead, null, { timeout: 30000 }).catch(() => fail.push('kristal kırılmadı'));
await page.evaluate(() => window.__ada.scene.save());
await reload();
if (!(await page.evaluate(() => window.__ada.scene.res.find(r => r.k === 'crystal').dead))) fail.push('yenileyince kristal geri geldi');
// I4: denizin üstünde ölen canavarın ganimeti karaya düşer; canavar denize yürümez
const r = await page.evaluate(() => { const s = window.__ada.scene, T = 48; const x = 48.5 * T + 12 * T, y = 36.5 * T;
  s.applyDrop({ kind: 'chest', chest: 'tahta' }, x, y); const p = s.pickups[s.pickups.length - 1];
  let mx = 48.5 * T; while (s.world.isWalkable(mx + T * 0.6, 36.5 * T)) mx += T * 0.25; s.monsters.add('golge', mx, 36.5 * T, 0); s.player.setPos(48.5 * T + 30 * T, 36.5 * T);
  return { onLand: s.world.isWalkable(p.x, p.y - 4) }; });
if (!r.onLand) fail.push('ganimet denizde kaldı');
await page.waitForTimeout(3000);
if (!(await page.evaluate(() => window.__ada.scene.monsters.list.every(m => window.__ada.scene.world.isWalkable(m.x, m.y - 4))))) fail.push('canavar denize yürüdü');
await close();
if (errors.length) fail.push('hatalar: ' + errors.join(' | '));
console.log(fail.length ? 'FAIL ' + fail.join('; ') : 'OK');
process.exit(fail.length ? 1 : 0);
