// Ljudfilerna laddas även när filservern svarar status 0 (LJUDFIX 16 dec): Capacitors filserver på iPhone svarar
// ljudfiler utan HTTP-status, så fetch() ger status 0 och ok = false fast filen kom. Provet låtsas vara den servern:
// varje hämtning av audio/sfx/*.m4a får ok = false och status 0 men riktiga bytes. Spelet ska ändå läsa filerna,
// avkoda dem och spela filen (inte syntljudet) när ett ljud spelas.
//   node tools/ljudfil-test.mjs   → sista raden ✓ eller ✗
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
const ANTAL = fs.readdirSync(path.join(root, 'audio/sfx')).filter((f) => f.endsWith('.m4a')).length;
const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 1152, height: 648 } });
const fel = []; p.on('pageerror', (e) => fel.push(e.message)); p.on('console', (m) => { if (m.type() === 'error' && !/deprecated with r150/.test(m.text())) fel.push(m.text()); });
await p.addInitScript(() => {
  window.__ljud = { hamtade: 0, lasta: 0, avkodade: 0, kallor: 0 };
  // iPhone-servern: ok = false, status 0, men kroppen finns
  const f = window.fetch.bind(window);
  window.fetch = async (url, o) => {
    const r = await f(url, o);
    if (!/audio\/sfx\/.+\.m4a/.test(String(url))) return r;
    window.__ljud.hamtade++;
    return { ok: false, status: 0, statusText: '', headers: r.headers, url: String(url),
      arrayBuffer: () => { window.__ljud.lasta++; return r.arrayBuffer(); }, blob: () => r.blob() };
  };
  const dec = AudioContext.prototype.decodeAudioData;
  AudioContext.prototype.decodeAudioData = function (buf, ok, fel) {
    return dec.call(this, buf, (x) => { window.__ljud.avkodade++; filer.add(x); ok?.(x); }, fel);
  };
  // räknar bara uppspelningar av en avkodad ljudfil (syntljudets brus går också genom buffertkällor)
  const filer = new WeakSet(), st = AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start = function (...a) { if (this.buffer && filer.has(this.buffer)) window.__ljud.kallor++; return st.apply(this, a); };
});
await p.goto(`http://127.0.0.1:${srv.address().port}/index.html`);
await p.waitForFunction(() => window.__A && window.__A.scen, null, { timeout: 30000 });
await p.mouse.click(5, 5);   // första trycket låser upp ljudet och startar laddningen
await p.waitForFunction((n) => window.__ljud.lasta >= n, ANTAL, { timeout: 15000 }).catch(() => {});
await p.waitForTimeout(1500);
const resultat = [];
const koll = (n, ok, info = '') => { resultat.push(ok); console.log((ok ? '✓ ' : '✗ ') + n + (info ? '  ' + info : '')); };
const L = await p.evaluate(() => ({ ...window.__ljud }));
koll(`alla ${ANTAL} ljudfiler hämtas`, L.hamtade === ANTAL, `hämtade ${L.hamtade}`);
koll('status 0 godtas: filerna läses', L.lasta === ANTAL, `lästa ${L.lasta}`);
// Playwrights Chromium saknar AAC-avkodaren på vissa datorer – då kan avkodningen inte provas här
const aac = await p.evaluate(() => new Audio().canPlayType('audio/mp4; codecs="mp4a.40.2"'));
if (aac) {
  koll('filerna avkodas', L.avkodade >= ANTAL, `avkodade ${L.avkodade} (effekterna + musiken på startskärmen, 16 dec)`);
  const fore = L.kallor;
  await p.evaluate(async () => { const l = await import('/js/core/ljud.js'); l.sattLjud(true); l.spela('kaching'); });
  await p.waitForTimeout(300);
  koll('KACHING spelas från filen', (await p.evaluate(() => window.__ljud.kallor)) > fore);
} else console.log('· avkodningen provas inte: Chromium här har ingen AAC (iPhone har)');
koll('inga fel i konsolen', !fel.length, fel.slice(0, 3).join(' | '));
await b.close(); srv.close();
const ok = resultat.every(Boolean);
console.log(ok ? '✓ ljudfil-test' : '✗ ljudfil-test');
process.exit(ok ? 0 : 1);
