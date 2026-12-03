// Breddkontrollen för arabiskan (tools/i18n-bredd.mjs gör de andra språken i Node). Arabiskan ritas med webbläsarens
// typsnitt (js/core/floor-pix.js, canvas fillText), så bredden kan bara mätas i en webbläsare: sidan öppnas med
// ?lang=ar och varje text i js/i18n/ar.js mäts med textW mot svenskans bredd, med samma gräns som i i18n-bredd.mjs
// (mer än 10 % + 2 pixlar bredare). Resultatet: tools/out/i18n-bredd-ar.json.
//   node tools/i18n-bredd-ar.mjs
import { createRequire } from 'node:module';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.otf': 'font/otf', '.woff2': 'font/woff2', '.json': 'application/json', '.png': 'image/png' };
const srv = http.createServer((req, res) => {
  const p = path.join(root, decodeURIComponent(new URL(req.url, 'http://x').pathname.replace(/^\/$/, '/index.html')));
  if (!p.startsWith(root) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': MIME[path.extname(p)] || 'application/octet-stream', 'cache-control': 'no-store' });
  fs.createReadStream(p).pipe(res);
});
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const { chromium } = createRequire('D:/Qisy/QISYFrontend/QISYFrontend-1/package.json')('playwright');
const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto(`http://127.0.0.1:${srv.address().port}/index.html?test&lang=ar`);
await page.waitForFunction(() => window.__A && window.__A.scen, null, { timeout: 15000 });
const KEYS = JSON.parse(fs.readFileSync(path.join(root, 'tools/out/i18n-nycklar.json'), 'utf8'));
const fileOf = {};
for (const [f, ks] of Object.entries(KEYS.byFile)) for (const k of ks) fileOf[k] ??= f;
const wide = await page.evaluate(async (keys) => {
  const fp = await import('/js/core/floor-pix.js');
  const dict = (await import('/js/i18n/ar.js')).default;
  await document.fonts.load('500 9px "Noto Kufi Arabic"', 'ب');
  const lineW = (s) => Math.max(...String(s).split('\n').map((l) => fp.textW(fp.SMALL, l.replace(/\{\d+\}/g, '00'))));
  const ut = [];
  for (const k of keys) {
    if (typeof dict[k] !== 'string') continue;
    const sv = lineW(k), tr = lineW(dict[k]);
    if (tr > sv * 1.1 + 2) ut.push({ k, tr: dict[k], svW: sv, trW: tr });
  }
  return ut;
}, KEYS.keys);
for (const w of wide) w.f = fileOf[w.k];
fs.writeFileSync(path.join(root, 'tools/out/i18n-bredd-ar.json'), JSON.stringify(wide, null, 1));
console.log(`ar: ${wide.length} skyltar bredare än svenskan`);
await browser.close(); srv.close();
