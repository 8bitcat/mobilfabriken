// Granskningsark för spelglimtarna: valda glimtar vid flera tider, förstorade i hela steg.
//   node tools/glimtark.mjs <ut.png> <id,id,…> [tider, t.ex. 0.4,1.7,3.1] [skala]   (SPRAK=en för ett annat språk)
import { createRequire } from 'node:module';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const [ut, ids = '', tider = '0.4,1.7,3.1', skala = '3'] = process.argv.slice(2);
const srv = http.createServer((q, r) => { const p = path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (p === path.join(root, 'tom.html')) { r.writeHead(200, { 'content-type': 'text/html' }); return r.end('<!doctype html><meta charset=utf-8>'); }
  if (!p.startsWith(root) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': p.endsWith('.js') ? 'text/javascript' : 'application/octet-stream', 'cache-control': 'no-store' }); r.end(fs.readFileSync(p)); });
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const { chromium } = createRequire('D:/GamesProjects/sifferkriget/tools/_npm/')('playwright');
// egen webbläsarprocess som avslutas direkt: att stänga den snällt tog 45 s
const bs = await chromium.launchServer({ args: ['--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1'] }), b = await chromium.connect(bs.wsEndpoint()), page = await b.newPage(), fel = [];
page.on('pageerror', (e) => fel.push(e.message));
await page.goto(`http://127.0.0.1:${srv.address().port}/tom.html?test&applage=konsol&lang=${process.env.SPRAK || 'sv'}`);
const svar = await page.evaluate(async ([ids, tider, s]) => {
  const M = await import('/js/konsol/glimtar.js'), L = ids.length ? ids : M.GLIMTAR.map((g) => g.id), fel = [], rad = [];
  let H = 0, W = 0; for (const id of L) { const g = M.GLIMT[id]; if (!g) { fel.push('okänd: ' + id); continue; } rad.push([g, H]); H += g.h * s + 18; W = Math.max(W, tider.length * (g.w * s + 6)); }
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.fillStyle = '#2a2436'; x.fillRect(0, 0, W, H); x.imageSmoothingEnabled = false; let ms = 0;
  for (const [g, y] of rad) { tider.forEach((t, i) => { try { const t0 = performance.now(); M.glimtBild(g.id, t); const bild = M.glimtBild(g.id, t); ms = Math.max(ms, (performance.now() - t0) / 2); x.drawImage(bild, i * (g.w * s + 6), y, g.w * s, g.h * s); } catch (e) { fel.push(g.id + ' t=' + t + ': ' + e.message); } }); x.fillStyle = '#fff'; x.font = '12px sans-serif'; x.fillText(g.id, 4, y + g.h * s + 13); }
  return { url: c.toDataURL('image/png'), fel, ms };
}, [ids.split(',').filter(Boolean), tider.split(',').map(Number), +skala]);
fs.mkdirSync(path.dirname(path.resolve(ut)), { recursive: true }); fs.writeFileSync(ut, Buffer.from(svar.url.split(',')[1], 'base64'));
console.log(`${ut} · långsammaste bildrutan ${svar.ms.toFixed(1)} ms · ` + ([...fel, ...svar.fel].join(' | ') || 'inga fel'));
(await import('node:child_process')).spawn('taskkill', ['/PID', String(bs.process().pid), '/T', '/F'], { detached: true, stdio: 'ignore' }).unref(); await new Promise((r) => setTimeout(r, 200));
process.exit(fel.length + svar.fel.length ? 1 : 0);
