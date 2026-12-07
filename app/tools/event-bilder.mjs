// Bilderna till App Store-händelsen (app/tools/asc-event.mjs) för Smartphone Empire: kortet 1920×1080 (kort.jpg) och
// sidan 1080×1920 (sida.jpg), per språk, eftersom texten i spelbilderna följer språket. Inga rubriker: App Store skriver
// händelsens namn själv. Julhandeln: lanseringsshowen (och lanseringen) med pixelsnö och en snödriva över knapparna.
//   node app/tools/event-bilder.mjs [--kalla <app/store/skarmbilder>] [--sprak sv,en,…]  → app/store/event/julhandel/<mapp>/
import { createRequire } from 'node:module';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const opt = (n, d) => { const i = args.indexOf('--' + n); return i >= 0 ? args[i + 1] : d; };
const KALLA = path.resolve(opt('kalla', path.join(APP, 'store', 'skarmbilder')));
const UT = path.join(APP, 'store', 'event', 'julhandel');
// bildmapp → spelbildernas mapp (svenskan i roten; pt-BR och es-MX använder pt- och es-bilderna)
const MAPPAR = { sv: '', en: 'en', es: 'es', mx: 'es', de: 'de', fr: 'fr', it: 'it', br: 'pt', pt: 'pt', nl: 'nl', nb: 'nb', da: 'da', pl: 'pl', id: 'id', tr: 'tr', vi: 'vi', ar: 'ar' };
const valda = opt('sprak', '') ? opt('sprak', '').split(',') : Object.keys(MAPPAR);

const srv = http.createServer((req, res) => {
  const u = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (u === '/') { res.writeHead(200, { 'content-type': 'text/html' }); return res.end('<!doctype html><meta charset="utf-8"><body></body>'); }
  const p = path.join(KALLA, u.slice(1));
  if (!p.startsWith(KALLA) || !fs.existsSync(p)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': 'image/png' }); fs.createReadStream(p).pipe(res);
});
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const { chromium } = createRequire('D:/Qisy/QISYFrontend/QISYFrontend-1/package.json')('playwright');
const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto(`http://127.0.0.1:${srv.address().port}/`);
for (const m of valda) {
  const under = MAPPAR[m];
  const filer = ['iphone-3-show.png', 'iphone-8-lansering.png'].map((f) => (under ? under + '/' : '') + f);
  for (const f of filer) if (!fs.existsSync(path.join(KALLA, f))) throw new Error('saknas: ' + path.join(KALLA, f));
  const ut = await page.evaluate(async (filer) => {
    const ladda = (u) => new Promise((ok, fel) => { const im = new Image(); im.onload = () => ok(im); im.onerror = fel; im.src = '/' + u; });
    const [show, lans] = await Promise.all(filer.map(ladda));
    const SP = [239, 0, 2144, 1206];   // spelets yta i iPhone-bilden (utan svarta band)
    let s = 11; const slump = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    const sno = (x, W, H, P, n, y0 = 0) => {
      for (let i = 0; i < n; i++) { const sx = Math.floor(slump() * W / P) * P, sy = y0 + Math.floor(slump() * (H - y0) / P) * P, stor = slump() > 0.75; x.fillStyle = slump() > 0.3 ? '#ffffff' : '#cfe6ff'; x.fillRect(sx, sy, P * (stor ? 2 : 1), P * (stor ? 2 : 1)); }
    };
    // snödriva: en rad pixelkullar längs nederkanten
    const driva = (x, W, yTopp, H, P) => {
      for (let px = 0; px < W; px += P) { const h = Math.round((Math.sin(px / 97) * 0.5 + Math.sin(px / 41) * 0.3 + 1) * P * 3) ; const y = Math.floor((yTopp - h) / P) * P; x.fillStyle = '#e8f2ff'; x.fillRect(px, y, P, H - y); x.fillStyle = '#ffffff'; x.fillRect(px, y, P, P); x.fillStyle = '#b9cfee'; x.fillRect(px, y + P * 4, P, P); }
    };
    const bild = (W, H, rita) => { const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); rita(x); return c.toDataURL('image/jpeg', 0.92); };
    const himmel = (x, W, H, P) => { const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]; for (let py = 0; py < H; py += P) for (let px = 0; px < W; px += P) { const by = (BAY[(((py / P) & 3) << 2) | ((px / P) & 3)] + 0.5) / 16, st = Math.min(4, Math.floor((py / H) * 4 + by * 0.9)); x.fillStyle = `rgb(${[[11, 14, 28], [16, 18, 44], [22, 18, 56], [26, 18, 56], [16, 14, 40]][st]})`; x.fillRect(px, py, P, P); } };
    const kort = bild(1920, 1080, (x) => {
      x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high';
      x.drawImage(show, SP[0], SP[1], SP[2], SP[3], 0, 0, 1920, 1080);
      sno(x, 1920, 1080, 8, 150);
      driva(x, 1920, 1020, 1080, 8);
    });
    const sida = bild(1080, 1920, (x) => {
      himmel(x, 1080, 1920, 12);
      sno(x, 1080, 1920, 10, 160);
      const bw = 1000, bh = Math.round(bw * 1206 / 2144), x0 = 40;
      const rama = (im, y) => { x.fillStyle = '#05060f'; x.fillRect(x0 + 16, y + 16, bw, bh); x.fillStyle = '#e8e3d6'; x.fillRect(x0 - 8, y - 8, bw + 16, bh + 16); x.fillStyle = '#2f3a62'; x.fillRect(x0 - 3, y - 3, bw + 6, bh + 6); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.drawImage(im, SP[0], SP[1], SP[2], SP[3], x0, y, bw, bh); };
      const y1 = 330, y2 = y1 + bh + 70;
      rama(show, y1); rama(lans, y2);
      driva(x, 1080, 1830, 1920, 10);
    });
    return { kort, sida };
  }, filer);
  const dir = path.join(UT, m); fs.mkdirSync(dir, { recursive: true });
  for (const [k, v] of Object.entries(ut)) fs.writeFileSync(path.join(dir, k + '.jpg'), Buffer.from(v.split(',')[1], 'base64'));
  console.log(`✓ ${m}: ${path.relative(APP, dir)} (kort.jpg 1920×1080, sida.jpg 1080×1920)`);
}
await browser.close(); srv.close();
