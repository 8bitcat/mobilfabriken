// 🚀 Konsolernas kapitel 2 (0.24.0): skärmbilder av varje ny skärm ur riktiga sparfiler från balansroboten.
//   node tools/konsolkap2-snap.mjs [--lang ar] [--bara intro,forskning] [--skala 2]  → tools/out/kap2-<vy>[-<lang>].png
// Sparfilerna (tools/out/spar/<år>.json) görs med balansagenten: SPARA=2025,2027,2034,2044,2056 SPARMAPP=… adaptrar/mobilfabriken-konsol.mjs
import { starta } from './webblasare.mjs';
import { createRequire } from 'node:module';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2), opt = (n, d) => { const i = args.indexOf('--' + n); return i >= 0 ? args[i + 1] : d; };
const lang = opt('lang', ''), bara = opt('bara', '').split(',').filter(Boolean), skala = +opt('skala', 2);
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.otf': 'font/otf', '.woff2': 'font/woff2', '.json': 'application/json', '.png': 'image/png' };
const srv = http.createServer((req, res) => {
  const p = path.join(root, decodeURIComponent(new URL(req.url, 'http://x').pathname.replace(/^\/$/, '/index.html')));
  if (!p.startsWith(root) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': MIME[path.extname(p)] || 'application/octet-stream', 'cache-control': 'no-store' }); fs.createReadStream(p).pipe(res);
});
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const { chromium } = createRequire('D:/Qisy/QISYFrontend/QISYFrontend-1/package.json')('playwright');
const browser = await starta(chromium), page = await browser.newPage({ viewport: { width: 384 * skala, height: 228 * skala } }), fel = [];
page.on('pageerror', (e) => fel.push(String(e.stack || e)));
page.on('console', (m) => { if (m.type() === 'error') fel.push(m.text()); });
await page.goto(`http://127.0.0.1:${srv.address().port}/index.html?test&applage=konsol${lang ? '&lang=' + lang : ''}`);
await page.waitForFunction(() => window.__A && window.__A.scen, null, { timeout: 20000 });
const vanta = (ms) => page.waitForTimeout(ms);
const klick = async (n) => { for (let i = 0; i < 25; i++) { const r = await page.evaluate((q) => { const m = window.__U.mark[q]; if (!m) return null; const c = document.querySelector('#c').getBoundingClientRect(), k = c.width / 384; return { x: c.left + (m.x + m.w / 2) * k, y: c.top + (m.y + m.h / 2) * k }; }, n); if (r) { await page.mouse.click(r.x, r.y); await vanta(250); return; } await vanta(100); } throw new Error('ingen knapp ' + n + ': ' + await page.evaluate(() => Object.keys(window.__U.mark).join(' '))); };
const spar = (ar, scen, o = {}) => page.evaluate(async ([ar, scen, o]) => {
  const A = window.__A, T = await import('/js/sim/tick.js'), B = await import('/js/sim/bas.js'); let G = await (await fetch(`/tools/out/spar/${ar}.json`)).json(); T.lagaSpel(G); G.handledning.av = true; G.ko = []; G.fart = 0;
  if (o.till) while (B.arAv(G.dag) < o.till) { T.dagTick(G); if (B.arAv(G.dag) < o.till) G.ko = []; }
  if (o.kod) await new Function('A', 'G', 'return (async()=>{' + o.kod + '})()')(A, G);
  A.G = G; G.installningar.autopaus = true; A.go(scen, o.o || {});
}, [ar, scen, o]);
const VY = {
  start: async () => { await page.evaluate(() => window.__A.go('start')); },
  intro: () => spar(2025, 'kontor', { till: 2027 }),
  kontor: () => spar(2034, 'kontor'),
  forskning: () => spar(2034, 'forskning'),
  kvant: () => spar(2034, 'forskning', { o: { nod: 'kdel-cpu-kvant' } }),
  holobord: () => spar(2034, 'forskning', { o: { nod: 'kenhet-holobord' } }),
  mal: () => spar(2034, 'bolaget', { o: { flik: 'mal' } }),
  malslut: () => spar(2056, 'bolaget', { o: { flik: 'mal' }, kod: 'for(let i=1;i<=38;i++)if(!G.mal.klara.includes(i))G.mal.klara.push(i)' }),
  egna: () => spar(2044, 'studios', { o: { flik: 'egna' } }),
  bibliotek: () => spar(2044, 'studios', { o: { flik: 'bibliotek' } }),
  rivaler: () => spar(2056, 'studios', { o: { flik: 'rivaler' } }),
  lana: () => spar(2044, 'studios', { o: { flik: 'lana' } }),
  nyheter: () => spar(2044, 'nyheter'),
  gavor: () => spar(2044, 'gavor'),
  konsoler: () => spar(2056, 'telefoner'),
  hederssal: async () => { await spar(2056, 'kontor', { kod: "G.ko=[{typ:'hederssal',paus:true,konfetti:true}]" }); await vanta(3500); },
  design: () => spar(2056, 'design', { o: { ny: true, linje: 'konsol' } }),
};
let n = 0;
for (const [namn, f] of Object.entries(VY)) {
  if (bara.length && !bara.includes(namn)) continue;
  const f0 = fel.length;
  try { await f(); await vanta(900); await page.locator('#spel').screenshot({ path: path.join(root, 'tools', 'out', `kap2-${namn}${lang ? '-' + lang : ''}.png`) }); n++; if (opt('mark')) console.log(namn, await page.evaluate(() => Object.keys(window.__U.mark).join(' '))); } catch (e) { fel.push(namn + ': ' + e.message); }
  console.log((fel.length > f0 ? '✗ ' : '✓ ') + namn);
}
// designern: varje flik och varje ny form
if (!bara.length || bara.includes('former')) {
  const former = await page.evaluate(async () => { const D = await import('/js/data/konsolkap2.js'); return D.K2_KAROSSER.map((k) => [k.id, k.enhet]); });
  for (const [id, enhet] of former) {
    await spar(2056, 'kontor', { kod: `const D=await import('/js/sim/design.js'),K=(await import('/js/data/linjer.js')).linjeAv('konsol');const d=D.nyDesign(G,null,'konsol');d.enhet='${enhet}';d.kaross='${id}';for(const g of K.GRUPPER){const l=K.DELAR[g.id];d.val[g.id]=l[l.length-1].id;}d.namn='${id.toUpperCase()}';G.utkast=d;` });
    await page.evaluate(() => window.__A.go('design')); await vanta(1100);
    await page.locator('#spel').screenshot({ path: path.join(root, 'tools', 'out', `kap2-form-${id}${lang ? '-' + lang : ''}.png`) }); console.log('· form ' + id);
  }
}
console.log(fel.length ? `✗ FEL: ${fel.slice(0, 6).join(' | ')}` : `✓ KAP2-BILDER: ${n} vyer utan konsolfel`);
await browser.close(); srv.close(); process.exit(fel.length ? 1 : 0);
