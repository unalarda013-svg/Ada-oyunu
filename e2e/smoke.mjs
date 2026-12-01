// Tarayıcı duman testi: oyun açılıyor mu, hata var mı? Kullanım: node e2e/smoke.mjs
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import http from 'node:http';
import fs from 'node:fs';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TYPES = { '.html': 'text/html', '.js': 'application/javascript', '.mjs': 'application/javascript', '.css': 'text/css' };

export async function startServer() {
  const srv = http.createServer((req, res) => {
    const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]).replace(/\/$/, '/index.html'));
    if (!p.startsWith(ROOT) || !fs.existsSync(p)) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'content-type': TYPES[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(res);
  });
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  return { srv, url: `http://127.0.0.1:${srv.address().port}/` };
}
// Yerleştirme modu açıkken oyuncunun yakınında geçerli bir yer bulup fareyle tıklar. Başarılıysa true.
export async function placeNear(page) {
  const pt = await page.evaluate(async () => {
    const { checkPlacement } = await import('/src/logic/placement.js'); const s = window.__ada.scene, c = s.cameras.main, T = 48, p = s.player;
    for (const [dx, dy] of [[-2, 0], [0, 2], [2, 0], [0, -2], [-2, 2], [2, 2], [-3, 0], [0, 3]]) {
      const x = (Math.floor((p.x + dx * T) / T) + 0.5) * T, y = (Math.floor((p.y + dy * T) / T) + 0.5) * T + T * 0.3;
      if (checkPlacement({ x, y }, { walkable: (a, b) => s.world.isWalkable(a, b), obstacles: s.obstacles(), player: p, tile: T }).ok)
        return { x: (p.x + dx * T - c.worldView.x) * c.zoom, y: (p.y + dy * T - c.worldView.y) * c.zoom };
    }
    return null;
  });
  if (!pt) return false;
  await page.mouse.move(pt.x, pt.y); await page.waitForTimeout(100); await page.mouse.click(pt.x, pt.y); await page.waitForTimeout(200);
  return true;
}
// Oyuncuyu alınabilir bir parselin kıyısına ışınlar. Başarılıysa o parsel ({px,py,price}).
export async function goShore(page) {
  return page.evaluate(() => {
    const s = window.__ada.scene, T = 48, P = 4, L = s.land;
    for (const g of s.ghosts) for (let ty = g.py * P - 1; ty <= g.py * P + P; ty++) for (let tx = g.px * P - 1; tx <= g.px * P + P; tx++) {
      if (L.cells[ty * L.w + tx] !== 1) continue;
      s.player.setPos((tx + 0.5) * T, (ty + 0.5) * T + T * 0.2);
      const q = s.nearParcel(); if (q && q.px === g.px && q.py === g.py) return { px: g.px, py: g.py, price: g.price };
    }
    return null;
  });
}
export async function openGame(query = '?hizli') {
  const { srv, url } = await startServer();
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error' && !/fonts\.g|Failed to load resource/.test(m.text())) errors.push(m.text()); });
  await page.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
  if (!/giris/.test(query)) query += (query ? '&' : '?') + 'girisyok'; // giriş sahnesi testleri takmasın
  await page.goto(url + query);
  await page.waitForFunction(() => window.__ada && window.__ada.state, null, { timeout: 15000 });
  await page.waitForTimeout(500);
  return { page, errors, close: async () => { await browser.close(); srv.close(); } };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { page, errors, close } = await openGame();
  const x0 = await page.evaluate(() => window.__ada.scene.player.x);
  const t0 = await page.evaluate(() => window.__ada.state.time);
  await page.keyboard.down('ArrowLeft'); await page.waitForTimeout(600); await page.keyboard.up('ArrowLeft');
  const x1 = await page.evaluate(() => window.__ada.scene.player.x);
  await page.keyboard.press('Space'); await page.waitForTimeout(400);
  const t = await page.evaluate(() => window.__ada.state.time);
  await close();
  const fail = [];
  if (!(x1 < x0)) fail.push('oyuncu sola yürümedi');
  if (!(t > t0)) fail.push('zaman ilerlemedi');
  if (errors.length) fail.push('hatalar: ' + errors.join(' | '));
  console.log(fail.length ? 'FAIL ' + fail.join('; ') : 'OK');
  process.exit(fail.length ? 1 : 0);
}
