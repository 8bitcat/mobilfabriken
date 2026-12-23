// Före- och efterbilder till Console Empires omritning (OMRITNING.md): samma scener, samma frö, samma läge.
//   node tools/omritning-konsol.mjs fore|efter [del av scennamnet …]   → tools/out/omritning-konsol/<scen>-<fore|efter>.png
// ark-*: alla spelglimtar, pixelkonsoler och 3D-former på ark. Övriga scener kommer ur sparfilerna i tools/out/spar/.
import { createRequire } from 'node:module';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const [vad = 'efter', ...filter] = process.argv.slice(2);
const UT = path.join(root, 'tools', 'out', 'omritning-konsol'); fs.mkdirSync(UT, { recursive: true });
const S = (ar, go, kod = '') => `await SPAR(${ar}); ${kod} ${go}`;
const ST = (ar, flik) => S(ar, `A.go('studios', { flik: '${flik}' });`);
const FILM = (id, t) => S(2034, `A.go('reklam', { spel: '${id}', t: ${t} });`);
const SCENER = {
  ...Object.fromEntries([0, 1, 2].map((i) => ['ark-glimtar-' + i, `GLIMTARK(${i});`])),
  'ark-konsoler-2d': `KONSOLARK();`,
  ...Object.fromEntries([0, 1, 2, 3, 4, 5].map((i) => ['ark-konsoler-3d-' + i, [`await ARK3D(${i});`, 100]])),
  start: [`A.go('start');`, 900],
  ...Object.fromEntries([1985, 1995, 2005].map((ar) => ['kontor-' + ar, `A.G = null; await NYTT(${ar}); A.go('kontor');`])),
  'kontor-2034': S(2034, `A.go('kontor');`), 'kontor-2056': S(2056, `A.go('kontor');`),
  'studios-forfragningar': S(2025, `A.go('studios');`, `KNACKA();`), 'studios-tomt': S(2025, `A.go('studios');`), 'studios-bibliotek': ST(2025, 'bibliotek'), 'studios-egna': ST(2044, 'egna'),
  'studios-lana': ST(2025, 'lana'), 'studios-rivaler': ST(2056, 'rivaler'), 'studios-rivaler-2025': ST(2025, 'rivaler'),
  'studios-arkad': `await NYTT(1985); ARKAD(); A.go('studios', { flik: 'arkad' });`,
  konsoler: S(2034, `A.go('telefoner');`), museet: S(2034, `A.go('telefoner', { flik: 'museet' });`),
  forskning: S(2034, `A.go('forskning');`), nyheter: S(2034, `A.go('nyheter');`),
  ...Object.fromEntries([0, 2, 5, 8].map((s) => ['design-' + s, [S(2025, `A.go('design', { ny: true, steg: ${s}, linje: 'konsol' });`), 900]])),
  show: [S(2025, `A.go('show', { produkt: A.G.produkter.filter((p) => p.linje === 'konsol' || p.design?.linje === 'konsol').at(-1).id, t: 7 });`), 2600],
  hederssal: [S(2056, `A.go('kontor'); A.G.ko = [{ typ: 'hederssal', paus: true, konfetti: true }];`), 3600],
  'kort-avtal': [S(2025, `KORT({ typ: 'avtal', spel: 'astrobotten', studio: 'lekteamet', konsol: A.G.produkter.at(-1).id, text: 'SPELET KOMMER OM 7 MÅNADER.' });`), 1100],
  'kort-gala': [S(2025, `KORT({ typ: 'gala', ar: 2024, konsol: { namn: 'BOX 25', betyg: 8.4, du: true, bolag: 'ROBOTBOLAGET' }, spel: { titel: 'SPINDELKUNGEN', stj: 5, du: false, av: 'NIGHT OWL' } });`), 1500],
  'kort-massa': [S(2025, `KORT({ typ: 'massa', ar: 2025 });`), 2600],
  'kort-massa-visar': [S(2025, `KORT({ typ: 'massa', ar: 2025, ok: true, val: 'spel', valt: 0, resultat: 'MONTERN VAR FULL HELA DAGEN.' });`), 2600],
  'kort-retro': [S(2025, `KORT({ typ: 'retro', prod: A.G.produkter[0].id, namn: A.G.produkter[0].namn, spel: ['PANG!', 'GLUFS', 'PIPO'], kopare: 48000 });`), 2600],
  ...Object.fromEntries([['pac', 1982], ['marco', 1985], ['sonny', 1991], ['gruvkraft', 2011], ['gta6', 2026]].map(([id, ar]) => ['film-' + id, [`await SPAR(2034); A.G.dag = B.dagForAr(${ar}) + 100; A.go('reklam', { titel: '${id.toUpperCase()}', glimt: '${id}', studio: 'svamp', stj: 4, t: 1.4 });`, 600]])),
};
const HJ = `window.__fro(); const A = window.__A;
  const T = await import('/js/sim/tick.js'), B = await import('/js/sim/bas.js'), K = await import('/js/sim/konsol.js'), sim = await import('/js/sim/spel.js'), pers = await import('/js/sim/personal.js'), kont = await import('/js/sim/kontor.js');
  document.querySelector('#ark')?.remove();
  const SPAR = async (ar) => { const G = await (await fetch('/tools/out/spar/' + ar + '.json')).json(); T.lagaSpel(G); G.handledning.av = true; G.ko = []; G.fart = 0; G.installningar.autopaus = true; A.G = G; return G; };
  const NYTT = async (ar) => { const G = sim.nyttSpel({ namn: 'MIKROVÅG', seed: 7, lage: 'konsol' }); pers.startKandidater(G); A.G = G; G.handledning.av = true; G.dag = B.dagForAr(ar) + 100; G.bolag.kassa = 5e8; G.bolag.lanseringar = 6; G.bolag.totaltSalda = 9e6; G.mal.klara = Array.from({ length: 28 }, (_, i) => i + 1);
    for (const k of ['litet', 'vaning', 'studio']) { if (ar < 1990 && k !== 'litet') break; kont.flytta(G, k); } delete G.flaggor.flyttFirande; G.ko = [];
    for (let i = 0; i < G.kontor.bord.length; i++) G.kontor.bord[i] = { bord: ['kontorsbord', 'trabord'][i % 2], dator: ar < 2000 ? 'crt' : 'platt', stol: 'kontorsstol' };
    let n = 0; while (pers.ledigaBord(G).length && n++ < 40) { if (!G.kandidater.length) pers.omrull(G); pers.anstall(G, G.kandidater[0].id); }
    G.kontor.golv.forEach((x, i) => { G.kontor.golv[i] = ['krukvaxt', 'arkad', 'soffa', 'palm', 'kaffe', 'bokhylla'][i % 6]; }); return G; };
  const KNACKA = () => { const G = A.G, k = G.produkter.filter((p) => p.linje === 'konsol' && p.aktiv).at(-1) || G.produkter.at(-1); [['spindel', 'insomniak', true], ['astrobotten', 'lekteamet', false]].forEach(([spel, studio, l], i) => { const s = K.spelAv(spel); G.k.forfragningar.push({ id: 'fx' + i, spel, studio: s?.studio || studio, konsol: k.id, dag: G.dag, slutDag: G.dag + 40 - i * 34, devkit: 12e6, licens: 0.15, lanseringsspel: l }); }); };
  const ARKAD = () => { const G = A.G; G.ko = []; const L = [['PANG!', 'pang', 3], ['GRODHOPPET', null, 5], ['MASKEN', null, 4], ['TURBOBANAN', null, 2], ['ROBOTARENAN', null, 5]]; L.forEach(([titel, glimt, stj], i) => G.k.spel.push({ id: 'ark' + i, titel, glimt, stj, egen: true, status: 'ute', konsol: null, salda: 1000, intakt: 1000, startDag: G.dag - 90, slappDag: G.dag - 40 })); G.k.arkad = { maskiner: [0, 1, 2, 3].map((i) => ({ spel: 'ark' + i, dag: G.dag - 30 * i, intakt: 5e4 })), intakt: 214000 }; };
  const KORT = (k) => { A.go('kontor'); A.G.ko = [{ paus: true, ...k }]; };
  const duk = (w, h) => { const c = document.createElement('canvas'); c.id = 'ark'; c.width = w; c.height = h; document.body.appendChild(c); const x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.fillStyle = '#2a2436'; x.fillRect(0, 0, w, h); return x; };
  const GLIMTARK = async (i) => { const M = await import('/js/konsol/glimtar.js'), L = M.GLIMTAR.slice(i * 15, i * 15 + 15), x = duk(5 * 400, 3 * 250);
    L.forEach((g, n) => { const X = (n % 5) * 400, Y = Math.floor(n / 5) * 250, k = Math.max(1, Math.floor(Math.min(392 / g.w, 226 / g.h))); x.drawImage(M.glimtBild(g.id, 1.7), X + 4, Y + 4, g.w * k, g.h * k); x.fillStyle = '#fff'; x.font = '13px sans-serif'; x.fillText(g.id + ' ' + g.ar + ' ' + g.w + 'x' + g.h, X + 6, Y + 246); }); };
  const KONSOLARK = async () => { const M = await import('/js/konsol/konsoller.js'), A2 = await import('/js/konsol/konsol-art.js'), V = Object.keys(A2.ART).map((id) => ({ id, rita: (y) => y.drawImage(A2.konsolBild(id), 0, 0) })), b = document.createElement('canvas'); b.width = 40; b.height = 28; const x = duk(8 * 210, Math.ceil(V.length / 8) * 165);
    V.forEach((k, n) => { const y = b.getContext('2d'); y.clearRect(0, 0, 40, 28); k.rita(y, 0, 0); const X = (n % 8) * 210, Y = Math.floor(n / 8) * 165; x.fillStyle = '#4a4460'; x.fillRect(X + 4, Y + 4, 202, 142); x.drawImage(b, X + 5, Y + 5, 200, 140); x.fillStyle = '#fff'; x.font = '13px sans-serif'; x.fillText(k.id, X + 6, Y + 160); }); };
  const ARK3D = async (i) => { const G = await import('/js/telefon/telefon-gl.js'); const L = Object.keys(G.BYGGARE).slice(i * 12, i * 12 + 12); const x = duk(4 * 400, 3 * 320); if (!L.length) return;
    const c = document.createElement('canvas'); c.style.cssText = 'position:fixed;left:0;top:0;width:392px;height:290px;opacity:0.01'; document.body.appendChild(c); const gl = G.skapaTelefonGL(c, { kompakt: true, genomskinlig: true });
    for (const [n, id] of L.entries()) { gl.tel = { enhet: id, kropp: null, yta: 'klassisk' }; gl.vy = 'manuell'; gl.yaw = 0.5; gl.pitch = 0.32; await RITA3D(gl); const X = (n % 4) * 400, Y = Math.floor(n / 4) * 320; x.imageSmoothingEnabled = true; x.drawImage(c, X + 4, Y + 4, 392, 290); x.fillStyle = '#fff'; x.font = '13px sans-serif'; x.fillText(id, X + 6, Y + 312); } c.remove(); };
  const RITA3D = async (gl) => { for (let i = 0; i < 2; i++) { gl.rita(1.7); } };`;
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.otf': 'font/otf', '.woff2': 'font/woff2', '.json': 'application/json', '.png': 'image/png', '.m4a': 'audio/mp4' };
const srv = http.createServer((req, res) => {
  const p = path.join(root, decodeURIComponent(new URL(req.url, 'http://x').pathname.replace(/^\/$/, '/index.html')));
  if (!p.startsWith(root) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': MIME[path.extname(p)] || 'application/octet-stream', 'cache-control': 'no-store' }); res.end(fs.readFileSync(p));
});
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const { chromium } = createRequire('D:/GamesProjects/sifferkriget/tools/_npm/')('playwright');
const bs = await chromium.launchServer({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1'] });
const b = await chromium.connect(bs.wsEndpoint());
const ko = Object.entries(SCENER).filter(([n]) => !filter.length || filter.some((f) => n.includes(f))), fel = [], t0 = Date.now(), antal = ko.length;
async function flik() {
  const ctx = await b.newContext({ viewport: { width: 1152, height: 684 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(() => { let s = 1234567; window.__fro = () => { s = 1234567; }; Math.random = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; });
  await ctx.route('**/three.min.js', (r) => r.fulfill({ path: path.join(root, 'app', 'vendor', 'three.min.js'), contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' } }));
  const page = await ctx.newPage(); let nu = ''; page.on('pageerror', (e) => fel.push(nu + ': ' + e.message));
  await page.goto(`http://127.0.0.1:${srv.address().port}/index.html?test&butiktest&applage=konsol&lang=${process.env.SPRAK || 'sv'}`, { timeout: 90000 });
  await page.waitForFunction(() => window.__A && window.__A.scen, null, { timeout: 90000 });
  for (;;) {
    const s = ko.shift(); if (!s) break; nu = s[0]; const [kod, ms] = Array.isArray(s[1]) ? s[1] : [s[1], 400];
    try {
      await page.evaluate(new Function(`return (async () => { ${HJ} ${kod.replace(/(GLIMTARK|KONSOLARK)\(/g, 'await $1(')} if (A.G) A.G.fart = 0; })()`));
      await page.waitForTimeout(ms);
      const url = await page.evaluate(() => new Promise((klar) => requestAnimationFrame(() => {
        const ark = document.querySelector('#ark'); if (ark) return klar(ark.toDataURL('image/png'));
        const c = document.querySelector('#c'), g = document.querySelector('#gl'), u = document.createElement('canvas'); u.width = c.width; u.height = c.height;
        const x = u.getContext('2d'); x.drawImage(c, 0, 0);
        if (g && getComputedStyle(g).display !== 'none') { const a = c.getBoundingClientRect(), r = g.getBoundingClientRect(), k = c.width / a.width; x.imageSmoothingEnabled = false; x.drawImage(g, (r.left - a.left) * k, (r.top - a.top) * k, r.width * k, r.height * k); }
        klar(u.toDataURL('image/png'));
      })));
      fs.writeFileSync(path.join(UT, `${nu}-${vad}.png`), Buffer.from(url.split(',')[1], 'base64'));
    } catch (e) { fel.push(nu + ': ' + String(e.message).split('\n')[0]); }
  }
}
await Promise.all(Array.from({ length: Math.min(5, Math.ceil(ko.length / 3)) }, flik));
(await import('node:child_process')).spawn('taskkill', ['/PID', String(bs.process().pid), '/T', '/F'], { detached: true, stdio: 'ignore' }).unref();
await new Promise((r) => setTimeout(r, 300));
console.log(`${antal} scener på ${Math.round((Date.now() - t0) / 1000)} s\n` + (fel.length ? 'FEL:\n' + fel.join('\n') : 'inga fel'));
process.exit(fel.length ? 1 : 0);
