// Console Empires egna ljud (0.19.0, Carl 2026-12-18 «Gör om ljudeffekterna»): i konsolappen hämtas bara
// audio/sfx-konsol/*.m4a (aldrig telefonspelets audio/sfx), alla avkodas och ljuden spelas från filerna, även de sju
// nya (avtal, massa, gala, nat, arkad, retro, slim). I telefonappen hämtas inget ur sfx-konsol. iPhone-servern
// (status 0) efterliknas som i ljudfil-test.mjs.
//   node tools/ljud-konsol-test.mjs   → sista raden ✓ eller ✗
import { createRequire } from 'node:module';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.otf': 'font/otf', '.json': 'application/json', '.png': 'image/png', '.m4a': 'audio/mp4', '.webmanifest': 'application/manifest+json' };
const srv = http.createServer((req, res) => { const p = path.join(root, decodeURIComponent(new URL(req.url, 'http://x').pathname.replace(/^\/$/, '/index.html'))); if (!p.startsWith(root) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'content-type': MIME[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(res); });
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const { chromium } = createRequire('D:/Qisy/QISYFrontend/QISYFrontend-1/package.json')('playwright');
const KFIL = fs.readdirSync(path.join(root, 'audio/sfx-konsol')).filter((f) => f.endsWith('.m4a')).map((f) => f.slice(0, -4));
const NYA = ['avtal', 'massa', 'gala', 'nat', 'arkad', 'retro', 'slim'];
const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const resultat = [];
const koll = (n, ok, info = '') => { resultat.push(ok); console.log((ok ? '✓ ' : '✗ ') + n + (info ? '  ' + info : '')); };

async function oppna(applage) {
  const p = await b.newPage({ viewport: { width: 1152, height: 648 } });
  const fel = []; p.on('pageerror', (e) => fel.push(e.message)); p.on('console', (m) => { if (m.type() === 'error' && !/deprecated with r150/.test(m.text())) fel.push(m.text()); });
  await p.addInitScript(() => {
    window.__ljud = { sfx: 0, konsol: 0, avkodade: 0, kallor: 0 };
    const f = window.fetch.bind(window);
    window.fetch = async (url, o) => {
      const r = await f(url, o), u = String(url);
      if (/audio\/sfx-konsol\/.+\.m4a/.test(u)) window.__ljud.konsol++;
      else if (/audio\/sfx\/.+\.m4a/.test(u)) window.__ljud.sfx++;
      else return r;
      return { ok: false, status: 0, statusText: '', headers: r.headers, url: u, arrayBuffer: () => r.arrayBuffer(), blob: () => r.blob() };
    };
    const filer = new WeakSet(), dec = AudioContext.prototype.decodeAudioData;
    AudioContext.prototype.decodeAudioData = function (buf, ok, fel) { return dec.call(this, buf, (x) => { window.__ljud.avkodade++; filer.add(x); ok?.(x); }, fel); };
    const st = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...a) { if (this.buffer && filer.has(this.buffer)) window.__ljud.kallor++; return st.apply(this, a); };
  });
  await p.goto(`http://127.0.0.1:${srv.address().port}/index.html?applage=${applage}`);
  await p.waitForFunction(() => window.__A && window.__A.scen, null, { timeout: 30000 });
  await p.mouse.click(5, 5);
  await p.waitForTimeout(2500);
  return { p, fel };
}

// Console Empire
{
  const { p, fel } = await oppna('konsol');
  const L = await p.evaluate(() => ({ ...window.__ljud }));
  koll(`konsolappen hämtar alla ${KFIL.length} egna ljud`, L.konsol === KFIL.length, `hämtade ${L.konsol}`);
  koll('konsolappen hämtar inga telefonljud', L.sfx === 0, `audio/sfx: ${L.sfx}`);
  koll('alla 30 ljud finns (23 gamla namn + 7 nya)', KFIL.length === 30 && NYA.every((n) => KFIL.includes(n)), KFIL.length + ' filer');
  const aac = await p.evaluate(() => new Audio().canPlayType('audio/mp4; codecs="mp4a.40.2"'));
  if (aac) {
    const st = await p.evaluate(async () => (await import('/js/core/ljud.js')).ljudStatus());
    koll('alla konsolljud avkodade', st.konsolFiler.length === KFIL.length, `${st.konsolFiler.length}/${KFIL.length}`);
    for (const n of ['klick', 'kaching', ...NYA]) {
      const fore = await p.evaluate(() => window.__ljud.kallor);
      await p.evaluate(async (n) => { const l = await import('/js/core/ljud.js'); l.sattLjud(true); l.spela(n); }, n);
      await p.waitForTimeout(80);
      koll(`${n} spelas från filen`, (await p.evaluate(() => window.__ljud.kallor)) > fore);
    }
  } else console.log('· avkodningen provas inte: Chromium här har ingen AAC (iPhone har)');
  koll('konsol: inga fel i konsolen', !fel.length, fel.slice(0, 3).join(' | '));
  await p.close();
}
// Smartphone Empire: oförändrat
{
  const { p, fel } = await oppna('telefon');
  const L = await p.evaluate(() => ({ ...window.__ljud }));
  koll('telefonappen hämtar inget ur sfx-konsol', L.konsol === 0, `sfx-konsol: ${L.konsol}`);
  koll('telefonappen hämtar sina 23 ljud', L.sfx === 23, `audio/sfx: ${L.sfx}`);
  koll('telefon: inga fel i konsolen', !fel.length, fel.slice(0, 3).join(' | '));
  await p.close();
}
await b.close(); srv.close();
const ok = resultat.every(Boolean);
console.log(ok ? '✓ ljud-konsol-test' : '✗ ljud-konsol-test');
process.exit(ok ? 0 : 1);
