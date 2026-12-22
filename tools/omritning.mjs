// Före- och efterbilder till omritningen (OMRITNING.md): samma scener, samma frö, samma läge.
//   node tools/omritning.mjs fore|efter [del av scennamnet …]   → tools/out/omritning/<scen>-<fore|efter>.png (3×)
// Scenerna delas på sex flikar som kör samtidigt i en webbläsare på grafikkortet. Allt nät utom den lokala servern stoppas.
import { createRequire } from 'node:module';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const [vad = 'efter', ...filter] = process.argv.slice(2);
const UT = path.join(root, 'tools', 'out', 'omritning'); fs.mkdirSync(UT, { recursive: true });

const NIVA = (n) => `nyttTestspel(); fyll('${n}'); A.go('kontor');`;
const LANG = `nyttTestspel(); await ERA(2016); fyll('studio'); telefon(); klar(); proj.lansera(A.G, A.G.projekt[0].id, 'natet'); dagar(60); telefon(); dagar(6);`;
const EN = `nyttTestspel(); telefon(); klar(); proj.lansera(A.G, A.G.projekt[0].id, 'ingen');`;
const FILM = (ar, t) => `${EN} A.G.dag = BAS.dagForAr(${ar}) + 100; A.go('reklam', { telefon: A.G.produkter[0].id, t: ${t} });`;
const MOB = (ids, plats) => `nyttTestspel(); fyll('vaning', false); const L = ${JSON.stringify(ids)}; L.forEach((m, i) => { A.G.kontor.${plats}[i] = m; }); A.go('kontor');`;
const SCENER = {
  'kontor-garage-tomt': `nyttTestspel(); A.go('kontor');`,
  'kontor-garage-bygge': `nyttTestspel(); telefon(); dagar(5); A.go('kontor');`,
  ...Object.fromEntries(['garage', 'litet', 'vaning', 'studio', 'hk'].map((n) => ['kontor-' + n, NIVA(n)])),
  'mobler-1': MOB(['krukvaxt', 'hogvaxt', 'palm', 'bonsai', 'inomhustrad', 'kontorskatt', 'kontorshund', 'akvarium', 'robothund', 'holokatt', 'kristalltrad', 'vattenautomat'], 'golv'),
  'mobler-2': MOB(['kaffe', 'soffa', 'bokhylla', 'arkad', 'varuautomat', 'biljard', 'golvlampa', 'baglampa', 'ledpelare', 'matta', 'lyxmatta', 'arkivskap'], 'golv'),
  'mobler-3': MOB(['jordglob', 'telefonmonter', 'skulptur', 'guldtelefon', 'testbank', 'serverrack', 'skrivarlabb', 'robotarm', 'superdator', 'kvantdator', 'kaffe', 'soffa'], 'golv'),
  'rum-puts-parkett': `nyttTestspel(); fyll('litet'); A.G.kontor.vaggtyp = 'puts'; A.G.kontor.golvtyp = 'parkett'; A.go('kontor');`,
  'rum-panel-klinker': `nyttTestspel(); fyll('litet'); A.G.kontor.vaggtyp = 'panel'; A.G.kontor.golvtyp = 'klinker'; A.go('kontor');`,
  'rum-kakel-schack': `nyttTestspel(); fyll('litet'); A.G.kontor.vaggtyp = 'kakel'; A.G.kontor.golvtyp = 'schack'; A.go('kontor');`,
  'rum-glas-marmor': `nyttTestspel(); fyll('litet'); A.G.kontor.vaggtyp = 'glasvagg'; A.G.kontor.golvtyp = 'marmor'; A.go('kontor');`,
  'rum-betong-neon': `nyttTestspel(); fyll('litet'); A.G.kontor.vaggtyp = 'betongvagg'; A.G.kontor.golvtyp = 'neongolv'; A.go('kontor');`,
  'rum-stal': `nyttTestspel(); fyll('litet'); A.G.kontor.golvtyp = 'stal'; A.go('kontor');`,
  'rum-gras': `nyttTestspel(); fyll('litet'); A.G.kontor.golvtyp = 'grasmatta'; A.go('kontor');`,
  ...Object.fromEntries(['bord', 'datorer', 'stolar', 'vaxter', 'trivsel', 'lampor', 'dekor', 'labb', 'golv', 'vaggar'].map((k) => ['bygg-' + k, `nyttTestspel(); fyll('vaning', false); A.go('bygg', { kategori: '${k}' });`])),
  start: `A.go('start');`,
  handledning: `nyttTestspel({ handledning: true }); A.go('kontor');`,
  personal: `${LANG} A.go('personal');`, telefoner: `${LANG} A.go('telefoner');`, bolaget: `${LANG} A.go('bolaget');`,
  butiker: `${LANG} A.go('bolaget', { flik: 'butiker' });`, forskning: `${LANG} A.go('forskning');`, nyheter: `${LANG} A.go('nyheter');`,
  gavor: `${LANG} A.go('gavor');`, meny: `${LANG} A.go('meny');`, butik: `${LANG} A.go('butik');`, kompis: `${LANG} A.go('kompis');`, flerspel: `${LANG} A.go('flerspel');`,
  ...Object.fromEntries([0, 3, 5, 6, 8, 12].map((s) => ['design-' + String(s).padStart(2, '0'), `${LANG} A.go('design', { ny: true, steg: ${s} });`])),
  lansering: `${LANG} klar(); A.go('lansering', { projekt: A.G.projekt.find((p) => p.status === 'klar').id });`,
  'show-rida': [`${EN} A.go('show', { produkt: A.G.produkter[0].id, t: 0.6 });`, 300],
  show: [`${EN} A.go('show', { produkt: A.G.produkter[0].id, t: 7 });`, 2600],
  'film-2007': [FILM(2007, 1.2), 500], 'film-1985': [FILM(1985, 1.2), 500], 'film-1995': [FILM(1995, 1.2), 500], 'film-2003': [FILM(2003, 1.2), 500],
  'film-slut': [FILM(2007, 4.6), 900],
  'kort-klar': `nyttTestspel(); telefon(); klar(); A.go('kontor'); A.G.ko = [{ typ: 'stor', rubrik: 'PIXELFON 1 ÄR KLAR!', text: 'LANSERA NU ELLER LÅT BUGGFIXARNA PUTSA VIDARE.', knapp: 'lansera', projekt: A.G.projekt[0].id }];`,
  'kort-vd': `${EN} dagar(20); A.go('kontor'); A.G.ko = [{ typ: 'vd', id: 'pear', bolag: 'KVITTEN', modell: 'KVITTEN ONE 2', gen: 2, betyg: 7.4 }];`,
  'kort-duell': [`${EN} dagar(20); A.go('kontor'); A.G.ko = [{ typ: 'duell', id: 'motorolla', bolag: 'VEKTOR', modell: 'SLIM X 2', deras: 6.1, du: 'PIXELFON 2', duBetyg: 7.2, vinst: true }];`, 2000],
  'kort-butikskon': [`${EN} dagar(20); A.go('kontor'); A.G.ko = [{ typ: 'ko', stad: 'LONDON', lage: 'torg', antal: 240, modell: 'PIXELFON 1', bolag: A.G.bolag.namn }];`, 1500],
  'kort-nyar': `${EN} dagar(20); A.go('kontor'); A.G.ko = [{ typ: 'nyar', ar: 2016 }];`,
};
const HJ = `window.__fro(); const A = window.__A; const N = await import('/js/core/notiser.js'); N.rensa?.(); A.G = null;
  const BAS = await import('/js/sim/bas.js'), sim = await import('/js/sim/spel.js'), pers = await import('/js/sim/personal.js'), kont = await import('/js/sim/kontor.js'), tick = await import('/js/sim/tick.js'), des = await import('/js/sim/design.js'), proj = await import('/js/sim/projekt.js');
  const nyttTestspel = (o = {}) => { const G = sim.nyttSpel({ namn: 'MIKROVÅG MOBIL', seed: 7, lage: 'telefon' }); pers.startKandidater(G); A.G = G; G.installningar.autopaus = false; if (!o.handledning) { G.handledning.av = true; for (const i of [0, 1]) kont.placera(G, { typ: 'bord', i }, 'fallbord'); for (const i of [0, 1]) pers.anstall(G, G.kandidater[0].id); } return G; };
  const dagar = (n) => { for (let i = 0; i < n; i++) tick.dagTick(A.G); };
  const telefon = () => { const d = des.nyDesign(A.G); d.namn = 'PIXELFON 1'; proj.startaUtveckling(A.G, d); };
  const klar = () => { let n = 0; while (A.G.projekt.some((p) => p.status !== 'klar') && n++ < 400) dagar(1); };
  const ERA = async (ar) => { const NOD = await import('/js/data/noder.js'); A.G.dag = BAS.dagForAr(ar) + 150; A.G.bolag.kassa = 2.4e8; A.G.bolag.fp = 420; A.G.forskning.klara = NOD.NODER.filter((n) => n.ar <= ar).map((n) => n.id); };
  const fyll = (niva, mobler = true) => { const G = A.G, k0 = G.bolag.kassa; G.bolag.kassa = 1e9; G.bolag.lanseringar = Math.max(5, G.bolag.lanseringar); G.bolag.totaltSalda = 3e6; G.bolag.enhetstyper = ['telefon', 'platta', 'klocka']; G.mal.klara = Array.from({ length: 28 }, (_, i) => i + 1);
    for (const k of ['litet', 'vaning', 'studio', 'hk']) { if (niva === 'garage') break; kont.flytta(G, k); if (k === niva) break; }
    delete G.flaggor.flyttFirande;
    const bord = ['kontorsbord', 'trabord', 'glasbord', 'chefsbord', 'stridsstation', 'guldbord', 'fallbord'], dator = ['platt', 'dubbel', 'crt', 'station', 'aiterminal'], stol = ['kontorsstol', 'ergostol', 'gamingstol', 'massagestol'];
    for (let i = 0; i < G.kontor.bord.length; i++) { G.kontor.bord[i] = { bord: bord[i % 7], dator: dator[i % 5], stol: stol[i % 4] }; }
    let n = 0; while (pers.ledigaBord(G).length && n++ < 60) { if (!G.kandidater.length) pers.omrull(G); pers.anstall(G, G.kandidater[0].id); }
    if (mobler) { const golv = ['krukvaxt', 'soffa', 'serverrack', 'palm', 'biljard', 'arkad', 'vattenautomat', 'kaffe', 'bokhylla', 'hogvaxt', 'golvlampa', 'testbank', 'kontorskatt', 'akvarium', 'kontorshund', 'varuautomat', 'inomhustrad', 'robotarm'];
      G.kontor.golv.forEach((x, i) => { G.kontor.golv[i] = golv[i % golv.length]; }); G.kontor.vagg.forEach((x, i) => { G.kontor.vagg[i] = ['whiteboard', 'tavla', 'neonskylt', 'kristallkrona'][i % 4]; }); }
    G.bolag.kassa = Math.max(k0, 2e7); };`;

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.otf': 'font/otf', '.woff2': 'font/woff2', '.json': 'application/json', '.png': 'image/png', '.m4a': 'audio/mp4', '.mp3': 'audio/mpeg' };
const MINNE = new Map();   // filerna läses en gång och delas av flikarna
const srv = http.createServer((req, res) => {
  const p = path.join(root, decodeURIComponent(new URL(req.url, 'http://x').pathname.replace(/^\/$/, '/index.html')));
  if (MINNE.has(p)) { res.writeHead(200, { 'content-type': MIME[path.extname(p)] || 'application/octet-stream' }); return res.end(MINNE.get(p)); }
  if (!p.startsWith(root) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': MIME[path.extname(p)] || 'application/octet-stream', 'cache-control': 'no-store' }); const d = fs.readFileSync(p); MINNE.set(p, d); res.end(d);
});
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const { chromium } = createRequire('D:/GamesProjects/sifferkriget/tools/_npm/')('playwright');
// egen webbläsarprocess som avslutas direkt: att stänga den snällt tog 45 s
const bs = await chromium.launchServer({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1'] });
const b = await chromium.connect(bs.wsEndpoint());
const ko = Object.entries(SCENER).filter(([n]) => !filter.length || filter.some((f) => n.includes(f))), fel = [];
const t0 = Date.now(), antal = ko.length;
async function flik() {
  const ctx = await b.newContext({ viewport: { width: 1152, height: 684 }, deviceScaleFactor: 1 });
  // samma slump i varje körning, så att före och efter visar samma sak
  await ctx.addInitScript(() => { let s = 1234567; window.__fro = () => { s = 1234567; }; Math.random = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; });
  const page = await ctx.newPage(); let nu = '';
  page.on('pageerror', (e) => fel.push(nu + ': ' + e.message));
  // sidan laddas en gång per flik; varje scen börjar om med samma slump och ett nytt bolag
  await page.goto(`http://127.0.0.1:${srv.address().port}/index.html?test&butiktest&applage=${process.env.APPLAGE || 'telefon'}&lang=${process.env.SPRAK || 'sv'}`);
  await page.waitForFunction(() => window.__A && window.__A.scen, null, { timeout: 20000 });
  console.log(`  flik klar på ${Math.round((Date.now() - t0) / 100) / 10} s`);
  for (;;) {
    const s = ko.shift(); if (!s) break;
    nu = s[0]; const [kod, ms] = Array.isArray(s[1]) ? s[1] : [s[1], 350];
    const t1 = Date.now();
    try {
      await page.evaluate(new Function(`return (async () => { ${HJ} ${kod.replace(/A\.go\('/g, "if (A.G) A.G.ko = []; A.go('")} if (A.G) A.G.fart = 0; })()`));
      await page.waitForTimeout(ms);
      const t2 = Date.now();
      // bilden läses direkt ur spelets canvas (och 3D-fönstret ovanpå) i samma bildruta som den ritades
      const url = await page.evaluate(() => new Promise((klar) => requestAnimationFrame(() => {
        const c = document.querySelector('#c'), g = document.querySelector('#gl'), u = document.createElement('canvas'); u.width = c.width; u.height = c.height;
        const x = u.getContext('2d'); x.drawImage(c, 0, 0);
        if (g && getComputedStyle(g).display !== 'none') { const a = c.getBoundingClientRect(), r = g.getBoundingClientRect(), k = c.width / a.width; x.imageSmoothingEnabled = false; x.drawImage(g, (r.left - a.left) * k, (r.top - a.top) * k, r.width * k, r.height * k); }
        klar(u.toDataURL('image/png'));
      })));
      fs.writeFileSync(path.join(UT, `${nu}-${vad}.png`), Buffer.from(url.split(',')[1], 'base64'));
      if (process.env.TID) console.log(`  ${nu}: läge ${t2 - t1 - ms} ms, bild ${Date.now() - t2} ms`);
    } catch (e) { fel.push(nu + ': ' + String(e.message).split('\n')[0]); }
  }
}
await Promise.all(Array.from({ length: Math.min(6, Math.ceil(ko.length / 3)) }, flik));
console.log(`  bilderna klara på ${Math.round((Date.now() - t0) / 1000)} s`);
(await import('node:child_process')).spawn('taskkill', ['/PID', String(bs.process().pid), '/T', '/F'], { detached: true, stdio: 'ignore' }).unref();   // bara den egna webbläsaren
await new Promise((r) => setTimeout(r, 300));
console.log(`${antal} scener på ${Math.round((Date.now() - t0) / 1000)} s`);
console.log(fel.length ? 'FEL:\n' + fel.join('\n') : 'inga fel');
process.exit(fel.length ? 1 : 0);
