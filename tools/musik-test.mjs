// Musiken spelas i en riktig webbläsare: startar efter första trycket, följer skärmen och epoken, inga fel,
// och MUSIK av i menyn tystar den. Räknar oscillatorer som skapas (WebAudio) i stället för att lyssna.
// 16 dec: telefonspelet spelar AI-låtarna (audio/music/*.m4a) och konsolspelet syntmusiken. Kontorsslingan kontor-1
// (js/core/miljo.js, Carls OK 18 dec) ligger i audio/miljo/; andra slingor provas med ?miljoprov=<namn>, som servern
// hämtar ur det delade biblioteket. Filerna serveras som Capacitors filserver på iPhone gör: ok = false och status 0.
//   node tools/musik-test.mjs   → sista raden ✓ eller ✗
import { createRequire } from 'node:module';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MILJO = 'D:/GamesProjects/miljoljud/inspelat';
const MIME = { '.m4a': 'audio/mp4', '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.otf': 'font/otf', '.json': 'application/json', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const srv = http.createServer((req, res) => { const u = decodeURIComponent(new URL(req.url, 'http://x').pathname); if (u.startsWith('/audio/miljo/') && !fs.existsSync(path.join(root, u)) && fs.existsSync(path.join(MILJO, path.basename(u)))) { res.writeHead(200, { 'content-type': 'audio/mp4' }); return fs.createReadStream(path.join(MILJO, path.basename(u))).pipe(res); } const p = path.join(root, decodeURIComponent(new URL(req.url, 'http://x').pathname.replace(/^\/$/, '/index.html'))); if (!p.startsWith(root) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'content-type': MIME[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(res); });
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const { chromium } = createRequire('D:/Qisy/QISYFrontend/QISYFrontend-1/package.json')('playwright');
const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 1152, height: 648 } });
const fel = []; p.on('pageerror', (e) => fel.push(e.message)); p.on('console', (m) => { if (m.type() === 'error' && !/deprecated with r150/.test(m.text())) fel.push(m.text()); });
await p.addInitScript(() => {
  const f = window.fetch.bind(window);
  window.fetch = async (url, o) => { const r = await f(url, o); if (!/audio\/(music|miljo)\/.+\.m4a/.test(String(url)) || !r.ok) return r; return { ok: false, status: 0, headers: r.headers, url: String(url), arrayBuffer: () => r.arrayBuffer() }; };
});
await p.addInitScript(() => { window.__osc = 0; const o = AudioContext.prototype.createOscillator; AudioContext.prototype.createOscillator = function () { window.__osc++; return o.call(this); }; });
await p.goto(`http://127.0.0.1:${srv.address().port}/index.html`);
await p.waitForFunction(() => window.__A && window.__A.scen, null, { timeout: 30000 });
await p.mouse.click(5, 5);   // första trycket låser upp ljudet
const mat = async (ms) => { const a = await p.evaluate(() => window.__osc); await p.waitForTimeout(ms); return (await p.evaluate(() => window.__osc)) - a; };
const resultat = [];
const koll = (n, ok, info = '') => { resultat.push(ok); console.log((ok ? '✓ ' : '✗ ') + n + (info ? '  ' + info : '')); };
const fm = () => p.evaluate(async () => (await import('/js/core/musik.js'))._filmusik());
const mj = () => p.evaluate(async () => (await import('/js/core/miljo.js'))._miljo());
const vanta = async (fn, ms = 8000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await fn()) return true; await p.waitForTimeout(200); } return false; };
koll('startsidan spelar AI-låten «tema»', await vanta(async () => (await fm()).spelar === 'tema'), JSON.stringify(await fm()));
koll('… och ingen syntmusik samtidigt', (await mat(2000)) < 4);
koll('telefonspelet har kontorsslingan (Carls OK 18 dec)', (await mj()).finns);
const fore = await p.evaluate(async () => { const sim = await import('/js/sim/spel.js'), pers = await import('/js/sim/personal.js'); const G = sim.nyttSpel({ namn: 'X AB', seed: 1, lage: 'konsol' }); pers.startKandidater(G); G.handledning.av = true; window.__A.G = G; window.__A.go('kontor'); return true; });
koll('konsolspelet 1982 spelar syntmusik (arbetsmusik)', fore && (await mat(3000)) > 5 && !(await fm()).spelar);
await p.evaluate(() => { window.__A.G.dag = 8000; window.__A.go('meny'); });
koll('konsolmenyn 2028 spelar syntmusik (temat, synthwave)', (await mat(3000)) > 10);
await p.evaluate(async () => { const sim = await import('/js/sim/spel.js'), pers = await import('/js/sim/personal.js'); const G = sim.nyttSpel({ namn: 'T AB', seed: 2, lage: 'telefon' }); pers.startKandidater(G); G.handledning.av = true; window.__A.G = G; window.__A.go('kontor'); });
koll('telefonspelets kontor spelar AI-låten «arbete»', await vanta(async () => (await fm()).spelar === 'arbete'), JSON.stringify(await fm()));
await p.evaluate(() => window.__A.go('meny'));
koll('telefonspelets meny byter till «tema»', await vanta(async () => (await fm()).spelar === 'tema'));
koll('högst två låtar i minnet', (await fm()).iMinnet.length <= 2);
await p.evaluate(async () => { const m = await import('/js/core/musik.js'); m.sattMusik(false); });
await p.waitForTimeout(800);
koll('MUSIK av tystar', (await mat(2000)) < 4 && !(await fm()).spelar);
await p.evaluate(async () => { const m = await import('/js/core/musik.js'); m.sattMusik(true); const l = await import('/js/core/ljud.js'); for (const n of ['knack', 'jubel', 'jingel', 'nyar', 'banner', 'flytt']) l.spela(n); });
koll('MUSIK på igen spelar låten', await vanta(async () => (await fm()).spelar === 'tema'));
await p.waitForTimeout(1500);
// kontorsslingan, i en ny sida utan provparameter: den godkända filen i spelet
const p2 = await b.newPage({ viewport: { width: 1152, height: 648 } });
p2.on('pageerror', (e) => fel.push(e.message)); p2.on('console', (m) => { if (m.type() === 'error' && !/deprecated with r150/.test(m.text())) fel.push(m.text()); });
await p2.goto(`http://127.0.0.1:${srv.address().port}/index.html`);
await p2.waitForFunction(() => window.__A && window.__A.scen, null, { timeout: 30000 });
await p2.mouse.click(5, 5);
const fm2 = () => p2.evaluate(async () => (await import('/js/core/musik.js'))._filmusik());
const mj2 = () => p2.evaluate(async () => (await import('/js/core/miljo.js'))._miljo());
const vanta2 = async (fn, ms = 10000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await fn()) return true; await p2.waitForTimeout(200); } return false; };
await p2.waitForTimeout(1500);
koll('slingan spelar inte på startskärmen', !(await mj2()).spelar);
await p2.evaluate(async () => { const sim = await import('/js/sim/spel.js'), pers = await import('/js/sim/personal.js'); const G = sim.nyttSpel({ namn: 'T AB', seed: 2, lage: 'telefon' }); pers.startKandidater(G); G.handledning.av = true; window.__A.G = G; window.__A.go('kontor'); });
koll('kontoret: kontorsslingan spelar (status 0 som på iPhone)', await vanta2(async () => (await mj2()).spelar), JSON.stringify(await mj2()));
await p2.waitForTimeout(3000);
const v = (await mj2()).vol;
koll('slingan på sin nivå 0,19 (≈ −40,5 LUFS)', Math.abs(v - 0.19) < 0.01, String(v));
koll('… och musiken samtidigt, oberoende', await vanta2(async () => (await fm2()).spelar === 'arbete'));
await p2.evaluate(() => window.__A.go('meny'));
koll('musiken byter låt, slingan går vidare', await vanta2(async () => (await fm2()).spelar === 'tema' && (await mj2()).spelar));
await p2.screenshot({ path: path.join(root, 'tools/out/meny-miljoljud.png') });
await p2.evaluate(async () => (await import('/js/core/musik.js')).sattMusik(false));
await p2.waitForTimeout(800);
koll('MUSIK av: slingan spelar kvar', !(await fm2()).spelar && (await mj2()).spelar);
await p2.evaluate(async () => { (await import('/js/core/musik.js')).sattMusik(true); (await import('/js/core/miljo.js')).sattMiljo(false); });
await p2.waitForTimeout(800);
koll('MILJÖLJUD av: musiken spelar kvar', !(await mj2()).spelar && await vanta2(async () => (await fm2()).spelar === 'tema'));
await p2.evaluate(async () => { (await import('/js/core/miljo.js')).sattMiljo(true); (await import('/js/core/ljud.js')).sattLjud(false); });
await p2.waitForTimeout(800);
koll('LJUD av tystar båda', !(await mj2()).spelar && !(await fm2()).spelar);
await p2.evaluate(async () => { (await import('/js/core/ljud.js')).sattLjud(true); localStorage.removeItem('mobilfabriken.miljo'); localStorage.removeItem('mobilfabriken.musik'); });
koll('inga fel i konsolen', !fel.length, fel.slice(0, 3).join(' | '));
await b.close(); srv.close();
const ok = resultat.every(Boolean);
console.log(ok ? '✓ musik-test' : '✗ musik-test');
process.exit(ok ? 0 : 1);
