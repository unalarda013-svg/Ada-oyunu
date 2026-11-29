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
export async function openGame(query = '?hizli') {
  const { srv, url } = await startServer();
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error' && !/fonts\.g|Failed to load resource/.test(m.text())) errors.push(m.text()); });
  await page.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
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
