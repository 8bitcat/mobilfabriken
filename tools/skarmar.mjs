// Skärmbilder av alla skärmar i telefonens mått (kopierad från apprapportens verktyg 17 dec) och mått på varje
// tryckbar sak (U.hits). Hemlinjens marginal (21 pt) läggs på som på en iPhone.
//   node tools/skarmar.mjs <bredd> <höjd> [ny|lang|alla|kort|safe] [utmapp]   → <utmapp>/<w>-<namn>.jpg och matt-<w>-<val>.json
// Spelet körs från C:\GamesProjects\mobilfabriken med ?test&butiktest&applage=telefon (butiken syns som i appen).
// Allt nät utom den lokala servern stoppas, så att statistiken (stats.8bitcat.io) inte får provdata.
import { createRequire } from 'node:module';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = 'C:/GamesProjects/mobilfabriken';
const UT = process.argv[5] || 'C:/GamesProjects/mobilfabriken/tools/out/skarm';
const VW = +(process.argv[2] || 844), VH = +(process.argv[3] || 390), VAL = process.argv[4] || 'alla';
fs.mkdirSync(UT, { recursive: true });
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.otf': 'font/otf', '.woff2': 'font/woff2', '.json': 'application/json', '.png': 'image/png', '.mp3': 'audio/mpeg', '.m4a': 'audio/mp4', '.ogg': 'audio/ogg', '.webmanifest': 'application/manifest+json' };
const srv = http.createServer((req, res) => {
  const p = path.join(ROOT, decodeURIComponent(new URL(req.url, 'http://x').pathname.replace(/^\/$/, '/index.html')));
  if (!p.startsWith(path.normalize(ROOT)) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': MIME[path.extname(p)] || 'application/octet-stream', 'cache-control': 'no-store' });
  fs.createReadStream(p).pipe(res);
});
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const PORT = srv.address().port;
const { chromium } = createRequire('D:/GamesProjects/sifferkriget/tools/_npm/')('playwright');
const b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: VW, height: VH }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
await ctx.route('**/*', (r) => (new URL(r.request().url()).hostname === '127.0.0.1' ? r.continue() : r.abort()));
const page = await ctx.newPage();
const fel = [];
page.on('pageerror', (e) => fel.push(String(e.message)));
await page.goto(`http://127.0.0.1:${PORT}/index.html?test&butiktest&applage=telefon&lang=sv`);
await page.waitForFunction(() => window.__A && window.__A.scen, null, { timeout: 30000 });
await page.addStyleTag({ content: 'body { padding-bottom: 21px !important; }' }); await page.evaluate(() => dispatchEvent(new Event('resize')));
await page.waitForTimeout(800);

const vanta = (ms) => page.waitForTimeout(ms);
const matt = {};
// alla tryckbara saker i senaste bildrutan: storlek i punkter och om något annat ligger ovanpå mitten
async function mat(namn) {
  matt[namn] = await page.evaluate(() => {
    const U = window.__U, c = document.querySelector('#c').getBoundingClientRect(), k = c.width / 384;
    const traff = (x, y) => { for (let i = U.hits.length - 1; i >= 0; i--) { const h = U.hits[i]; if (x >= h.x && x < h.x + h.w && y >= h.y && y < h.y + h.h && (h.klick || h.drag || h.block)) return h; } return null; };
    const namnFor = (h) => Object.entries(U.mark).find(([, m]) => m.x === h.x && m.y === h.y && m.w === h.w && m.h === h.h)?.[0] || null;
    return { k: +k.toFixed(3), canvas: { x: Math.round(c.left), y: Math.round(c.top), w: Math.round(c.width), h: Math.round(c.height) }, scen: window.__A.scenNamn,
      knappar: U.hits.filter((h) => h.klick).map((h) => { const t = traff(h.x + h.w / 2, h.y + h.h / 2); return { namn: namnFor(h), x: h.x, y: h.y, w: h.w, h: h.h, wPt: +(h.w * k).toFixed(1), hPt: +(h.h * k).toFixed(1), skymd: t !== h }; }) };
  });
}
async function bild(namn, m = true) {
  await vanta(250);
  await page.screenshot({ path: `${UT}/${VW}-${namn}.jpg`, type: 'jpeg', quality: 80 });
  if (m) await mat(namn);
  console.log('  bild', namn);
}
async function klicka(namn, timeout = 8000) {
  const t0 = Date.now();
  while (Date.now() - t0 < timeout) {
    const r = await page.evaluate((n) => { const m = window.__U.mark[n]; if (!m) return null; const c = document.querySelector('#c').getBoundingClientRect(); const k = c.width / 384; return { x: c.left + (m.x + m.w / 2) * k, y: c.top + (m.y + m.h / 2) * k }; }, namn);
    if (r) { await page.mouse.click(r.x, r.y); await vanta(150); return true; }
    await vanta(100);
  }
  throw new Error('hittade inte ' + namn + ' i ' + await page.evaluate(() => window.__A.scenNamn));
}
// kör kod i sidan med samma hjälpare som tools/snap.mjs
const HJ = `const A = window.__A;
  const sim = await import('/js/sim/spel.js'), pers = await import('/js/sim/personal.js'), kont = await import('/js/sim/kontor.js'), tick = await import('/js/sim/tick.js'), des = await import('/js/sim/design.js'), proj = await import('/js/sim/projekt.js'), forsk = await import('/js/sim/forskning.js');
  const nyttTestspel = (o = {}) => { const G = sim.nyttSpel({ namn: o.namn || 'MIKROVÅG MOBIL', seed: o.seed ?? 7, lage: 'telefon' }); pers.startKandidater(G); A.G = G; G.installningar.autopaus = false; G.handledning.av = true; kont.placera(G, { typ: 'bord', i: 0 }, 'fallbord'); kont.placera(G, { typ: 'bord', i: 1 }, 'fallbord'); pers.anstall(G, G.kandidater[0].id); pers.anstall(G, G.kandidater[0].id); return G; };
  const dagar = (n) => { for (let i = 0; i < n; i++) tick.dagTick(A.G); };
  const forstaTelefonen = () => { const d = des.nyDesign(A.G); d.namn = 'PIXELFON 1'; proj.startaUtveckling(A.G, d); };
  const tillKlar = () => { let n = 0; while (A.G.projekt[0] && A.G.projekt[0].status !== 'klar' && n++ < 300) dagar(1); };
  const ERA = async (ar) => { const BAS = await import('/js/sim/bas.js'), NOD = await import('/js/data/noder.js'); A.G.dag = BAS.dagForAr(ar) + 150; A.G.bolag.kassa = 2.4e8; A.G.bolag.fp = 420; A.G.forskning.klara = NOD.NODER.filter((n) => n.ar <= ar).map((n) => n.id); };
  const KONTORET = async (niva, n) => { const G = A.G, V = await import('/js/data/varld.js'), KO = V.kontorAv(niva), P = sim.PLATSER[niva], ko = G.kontor;
    ko.niva = niva; const fyll = (l, m) => { const u = l.slice(0, m); while (u.length < m) u.push(null); return u; }; ko.bord = fyll(ko.bord, KO.bord); ko.golv = fyll(ko.golv, P.golv); ko.vagg = fyll(ko.vagg, P.vagg);
    for (let i = 0; i < n; i++) { kont.placera(G, { typ: 'bord', i }, 'glasbord'); kont.placera(G, { typ: 'bord', i }, i % 3 ? 'platt' : 'dubbel'); kont.placera(G, { typ: 'bord', i }, 'ergostol'); }
    ['palm', 'arkad', 'soffa', 'kaffe', 'serverrack', 'testbank', 'hogvaxt', 'biljard', 'krukvaxt', 'golvlampa', 'varuautomat', 'bokhylla'].slice(0, P.golv).forEach((m, i) => kont.placera(G, { typ: 'golv', i }, m));
    ['whiteboard', 'neonskylt', 'tavla', 'kristallkrona', 'tavla', 'neonskylt'].slice(0, P.vagg).forEach((m, i) => kont.placera(G, { typ: 'vagg', i }, m));
    for (let i = 0; i < n - 2; i++) { const k = pers.nyKandidat(G); G.kandidater.push(k); pers.anstall(G, k.id); } };`;
const kor = (kod) => page.evaluate(new Function(`return (async () => { ${HJ} ${kod} })()`));

try {
  if (VAL === 'ny' || VAL === 'alla') {
    // ---------- ny spelare: startskärmen och hela guiden med riktiga klick ----------
    await page.evaluate(() => localStorage.clear());
    await bild('start');
    await klicka('start-nytt'); await bild('start-namn');
    await klicka('start-skapa'); await vanta(500); await bild('valkomst');
    await klicka('handledning-start'); await bild('g01-kontor');
    await klicka('flik-bygg'); await bild('g02-bygg');
    await klicka('mobel-fallbord'); await bild('g02b-fallbord');
    await klicka('plats-bord-0'); await klicka('plats-bord-1'); await bild('g03-bygg-klar');
    await klicka('bygg-klar'); await bild('g04-kontor');
    await klicka('flik-personal'); await bild('g05-personal');
    await klicka('anstall-0'); await klicka('anstall-0'); await bild('g06-anstallda');
    await klicka('flik-design'); await vanta(400); await bild('g07-design');
    await klicka('design-fortsatt'); await vanta(300); await bild('g07b-design-kaross');
    await klicka('design-hoppa'); await vanta(300); await bild('g08-granskning');
    await klicka('design-starta'); await vanta(400); await bild('g09-bygger');
    await klicka('fart-4'); await vanta(1500); await bild('g10-bygger-4x');
    await page.evaluate(() => { window.__A.sattFart(8); });
    await page.waitForFunction(() => window.__A.G.projekt[0]?.status === 'klar', null, { timeout: 180000 });
    await vanta(500); await bild('g11-klar-kort');
    await klicka('stor-lansera'); await vanta(400); await bild('g12-lansering');
    await klicka('lansera'); await vanta(900); await bild('g13-show-start');
    await vanta(2500); await bild('g13b-show');
    await vanta(4000); await bild('g13c-show-betyg');
    await page.keyboard.press('Space'); await vanta(600); await bild('g14-show-slut');
    await klicka('show-klar'); await vanta(400); await bild('g15-kontor-efter');
    await page.evaluate(() => window.__A.sattFart(8));
    for (let i = 0; i < 300; i++) {
      const s = await page.evaluate(() => ({ v: window.__A.G.produkter[0].veckor.length, ok: !!window.__U.mark['stor-ok'] }));
      if (s.ok) { await bild('g15b-kort-' + i, false); await klicka('stor-ok'); }
      if (s.v >= 1) break; await vanta(400);
    }
    await klicka('flik-telefoner'); await vanta(400); await bild('g16-telefoner');
    await klicka('flik-forskning'); await vanta(400); await bild('g17-forskning');
    await klicka('redo-funk-gps'); await vanta(300); await bild('g18-gps');
    await klicka('starta-forskning'); await vanta(400); await bild('g19-forskning-startad');
    await klicka('hud-kontor'); await vanta(400); await bild('g20-kontor-slut');
  }
  if (VAL === 'lang' || VAL === 'alla') {
    // ---------- spelare som kommit en bit: 2016, studio med 14 bord, några telefoner ute ----------
    await kor(`nyttTestspel({ namn: 'MIKROVÅG MOBIL' }); await ERA(2016); await KONTORET('studio', 14); forstaTelefonen(); tillKlar(); proj.lansera(A.G, A.G.projekt[0].id, 'natet'); dagar(60); forstaTelefonen(); dagar(6); A.G.ko = []; A.G.fart = 1; A.go('kontor');`);
    await vanta(600); await bild('l-kontor');
    for (const s of ['telefoner', 'bolaget', 'personal', 'bygg', 'forskning', 'nyheter', 'kompis', 'gavor', 'meny', 'butik', 'flerspel']) {
      await kor(`A.G.ko = []; A.go('${s}');`); await vanta(500); await bild('l-' + s);
    }
    for (let st = 0; st <= 12; st++) { await kor(`A.G.utkast = null; A.go('design', { ny: true, steg: ${st} });`); await vanta(500); await bild('l-design-' + String(st).padStart(2, '0')); }
    await kor(`forstaTelefonen(); tillKlar(); A.G.ko = []; A.go('lansering', { projekt: A.G.projekt.find((p) => p.status === 'klar').id });`); await vanta(600); await bild('l-lansering');
    // rutor: pengar fattas (butiken), nyår, 16×
    await kor(`A.G.ko = []; A.go('kontor'); A.G.ko.push({ typ: 'brist', vad: 'pengar', dag: A.G.dag });`); await vanta(700); await bild('l-brist-pengar');
    await kor(`A.G.ko = []; const N = await import('/js/core/notiser.js'); N.rensa(); A.go('kontor'); A.G.ko.push({ typ: 'nyar', ar: 2016 });`); await vanta(700); await bild('l-nyar');
    await kor(`const N = await import('/js/core/notiser.js'); N.rensa(); A.go('kontor'); A.G.ko.push({ typ: 'toast', text: '3 DAGAR I RAD! GÅVAN ÄR STÖRRE I DAG', farg: 'orange' });`); await vanta(400); await bild('l-toast-streak');
    await kor(`const N = await import('/js/core/notiser.js'); N.rensa(); A.go('kontor');`); await vanta(300);
    // startskärmen med sparade bolag
    await kor(`A.spara = () => {}; const S = await import('/js/core/spara.js'); S.spara(A.G); A.go('start');`); await vanta(500); await bild('l-start');
  }
  if (VAL === 'anim') {
    // animationerna (0.13.0): bygget med teamet som skriver och prickarna, klar-kortet, flytten och showen
    await kor(`nyttTestspel({ namn: 'MIKROVÅG MOBIL' }); forstaTelefonen(); A.G.ko = []; A.G.fart = 4; A.go('kontor');`);
    for (let i = 0; i < 6; i++) { await vanta(350); await bild('a-bygge-' + i, false); }
    await kor(`tillKlar(); const N = await import('/js/core/notiser.js'); N.rensa(); A.G.ko = []; A.G.fart = 0; const pr = A.G.projekt[0]; A.G.ko.push({ typ: 'stor', rubrik: pr.design.namn + ' ÄR KLAR!', text: 'LANSERA NU ELLER LÅT BUGGFIXARNA PUTSA VIDARE.', knapp: 'lansera', projekt: pr.id });`);
    for (const ms of [60, 150, 250, 700]) { await vanta(ms); await bild('a-klar-' + ms, false); }
    await kor(`const N = await import('/js/core/notiser.js'); N.rensa(); A.G.ko = []; const pr = A.G.projekt[0]; proj.lansera(A.G, pr.id, 'ingen'); A.go('show', { produkt: A.G.produkter[0].id });`);
    for (const ms of [3000, 1500, 1000, 700, 1500]) { await vanta(ms); await bild('a-show-' + ms, false); }
    await kor(`const N = await import('/js/core/notiser.js'); N.rensa(); A.G.ko = []; await KONTORET('studio', 4); A.G.flaggor.flyttFirande = true; A.G.fart = 0; A.go('kontor');`);
    for (let i = 0; i < 6; i++) { await vanta(600); await bild('a-flytt-' + i, false); }
    await kor(`const N = await import('/js/core/notiser.js'); N.rensa(); A.G.ko = []; A.go('telefoner');`); await vanta(400);
    await kor(`A.G.bolag.kassa += 3e6; A.G.bolag.fp += 40;`); await vanta(150); await bild('a-kassa-blink', false);
    await kor(`A.go('bolaget');`); await vanta(60); await bild('a-glid', false);
  }
  if (VAL === 'vand') {
    await bild('vand', false);
  }
  if (VAL === 'kort' || VAL === 'safe') {
    // samma spelare som 'lang'; 'safe' ritar in Dynamic Island (vänster kant) och hemlinjen så som en iPhone har dem liggande
    await kor(`nyttTestspel({ namn: 'MIKROVÅG MOBIL' }); await ERA(2016); await KONTORET('studio', 14); forstaTelefonen(); tillKlar(); proj.lansera(A.G, A.G.projekt[0].id, 'natet'); dagar(60); forstaTelefonen(); dagar(6); A.G.ko = []; A.G.fart = 1; A.go('kontor');`);
    await vanta(600);
    if (VAL === 'safe') {
      await page.evaluate(() => {
        const d = (css) => { const e = document.createElement('div'); e.style.cssText = 'position:fixed;z-index:99;pointer-events:none;' + css; document.body.appendChild(e); };
        const W = innerWidth, H = innerHeight, sid = W > 900 ? 59 : 47;
        d(`left:0;top:0;bottom:0;width:${sid}px;background:rgba(236,58,70,.22);border-right:2px dashed #ec3a46`);
        d(`right:0;top:0;bottom:0;width:${sid}px;background:rgba(236,58,70,.22);border-left:2px dashed #ec3a46`);
        d(`left:0;right:0;bottom:0;height:21px;background:rgba(236,58,70,.30);border-top:2px dashed #ec3a46`);   // hemlinjens zon
        d(`left:11px;top:${H / 2 - 63}px;width:37px;height:126px;border-radius:19px;background:#000`);
        d(`left:${W / 2 - 70}px;bottom:8px;width:140px;height:5px;border-radius:3px;background:#fff`);
      });
      await bild('safe', false);
    } else {
      await bild('k-kontor');
      for (const s of ['telefoner', 'forskning', 'butik', 'meny']) { await kor(`A.G.ko = []; A.go('${s}');`); await vanta(500); await bild('k-' + s); }
      await kor(`A.G.utkast = null; A.go('design', { ny: true, steg: 3 });`); await vanta(500); await bild('k-design');
    }
  }
} catch (e) { fel.push('SKRIPT: ' + String(e.stack || e)); }

fs.writeFileSync(`${UT}/matt-${VW}-${VAL}.json`, JSON.stringify(matt, null, 1));
console.log(fel.length ? 'FEL:\n' + [...new Set(fel)].join('\n') : 'inga sidfel');
await b.close(); srv.close();
