// App Store-skärmbilderna till Mobilfabriken: spelet körs i telefonens/plattans riktiga storlek (pekskärm →
// fyller höjden, svarta band vid sidorna) och fotas rakt av, utan rubriker.
//   iphone  6,3" liggande 2622×1206 (874×402 @3x) – "iPhone with Dynamic Island (medium display)", den enda
//           iPhone-storleken App Store Connect kräver (okt 2026)
//   ipad    13"  liggande 2752×2064 (1376×1032 @2x)
//   node app/tools/skarmbilder.mjs [iphone|ipad|alla] [--bara id,id] [--vanta ms] [--lang en] [--app konsol --ppo]
//     → app/store/skarmbilder/<enhet>-<nr>-<id>.png
// Scenerna sätts upp med samma hjälpare som tools/snap.mjs (nyttTestspel, forstaKonsolen, lanseraKonsolen …).
// three.js renderas med grafikkortet (tools/webblasare.mjs).
import { createRequire } from 'node:module';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ROOT = path.resolve(APP, '..');
const args = process.argv.slice(2);
const opt = (n, d) => { const i = args.indexOf('--' + n); return i >= 0 ? args[i + 1] : d; };
const LANG = opt('lang', 'sv');   // --lang en → engelska bilder i app/store/skarmbilder/en/
const APPV0 = opt('app', 'telefon');
const OUT = path.join(APP, 'store', APPV0 === 'konsol' ? 'skarmbilder-konsol' : 'skarmbilder', ...(LANG === 'sv' ? [] : [LANG]));
const enhetVal = args.find((a) => !a.startsWith('--') && !['iphone', 'ipad', 'alla'].includes(a) === false) || 'alla';
const bara = opt('bara', '') ? opt('bara', '').split(',') : null;
const VANTA = +opt('vanta', 1800);
fs.mkdirSync(OUT, { recursive: true });

const ENHETER = {
  iphone: { vp: [874, 402], dsf: 3 },
  ipad: { vp: [1376, 1032], dsf: 2 },
};
const BILD = 'const bild = async () => { for (let q = 0; q < 2; q++) await new Promise((r) => requestAnimationFrame(r)); };';
// bolagen i bilderna heter som bolag i landet (konsolbolaget, telefonbolaget) – 2026-12-02, 15 språk
const BOLAG = {
  sv: ['PIXELBOX AB', 'MIKROVÅG MOBIL'], en: ['PIXELBOX CO', 'MICROWAVE CO'], de: ['PIXELBOX GMBH', 'MIKROWELLE GMBH'],
  fr: ['PIXELBOX SA', 'MICRO-ONDE SA'], es: ['PIXELBOX S.A.', 'MICROONDAS S.A.'], it: ['PIXELBOX SPA', 'MICROONDE SPA'],
  pt: ['PIXELBOX LDA', 'MICRO-ONDAS LDA'], nl: ['PIXELBOX BV', 'MAGNETRON BV'], nb: ['PIXELBOX AS', 'MIKROBØLGE AS'],
  da: ['PIXELBOX APS', 'MIKROBØLGE APS'], pl: ['PIXELBOX S.A.', 'MIKROFALA S.A.'], id: ['PT PIXELBOX', 'PT MIKRO PONSEL'],
  tr: ['PIXELBOX A.Ş.', 'MİKRODALGA A.Ş.'], vi: ['PIXELBOX JSC', 'VI SÓNG JSC'], ar: ['PIXELBOX', 'MICROWAVE'],   // latinska: ett arabiskt namn krockar med datumet under i toppraden
};
const [KB, TB] = BOLAG[LANG] || BOLAG.en;
const K = `nyttTestspel({ lage: 'konsol', namn: '${KB}' });`, KLANS = K + ' forstaKonsolen(); lanseraKonsolen();';
const TILL_KLAR = " let n = 0; while (A.G.projekt[0].status !== 'klar' && n++ < 300) dagar(1);";
// Senare år (2026-12-02, Carl: "visa intressanta bilder så man får se designen"): hoppa till året med allt forskat
// fram till dess, och ett möblerat kontor med fullt team. ERA(år) först, sedan KONTORET(nivå, antal bord).
const ERA = (ar, linje) => ` const BAS = await import('/js/sim/bas.js'), NOD = await import('/js/data/noder.js'); A.G.dag = BAS.dagForAr(${ar}) + 150; A.G.bolag.kassa = 2e9; A.G.forskning.klara = NOD.${linje === 'konsol' ? 'K_NODER' : 'NODER'}.filter((n) => n.ar <= ${ar}).map((n) => n.id);`;
const KONTORET = (niva, n) => ` { const G = A.G, V = await import('/js/data/varld.js'), S = await import('/js/sim/spel.js'), KO = V.kontorAv('${niva}'), P = S.PLATSER['${niva}'], ko = G.kontor;
  ko.niva = '${niva}'; const fyll = (l, m) => { const u = l.slice(0, m); while (u.length < m) u.push(null); return u; }; ko.bord = fyll(ko.bord, KO.bord); ko.golv = fyll(ko.golv, P.golv); ko.vagg = fyll(ko.vagg, P.vagg);
  for (let i = 0; i < ${n}; i++) { kont.placera(G, { typ: 'bord', i }, 'glasbord'); kont.placera(G, { typ: 'bord', i }, i % 3 ? 'platt' : 'dubbel'); kont.placera(G, { typ: 'bord', i }, 'ergostol'); }
  ['palm', 'arkad', 'soffa', 'kaffe', 'serverrack', 'testbank', 'hogvaxt', 'biljard', 'krukvaxt', 'golvlampa', 'varuautomat', 'bokhylla', 'robotarm', 'vattenautomat', 'matta', 'jordglob', 'bonsai', 'ledpelare'].slice(0, P.golv).forEach((m, i) => kont.placera(G, { typ: 'golv', i }, m));
  ['whiteboard', 'neonskylt', 'tavla', 'kristallkrona', 'tavla', 'neonskylt', 'whiteboard', 'tavla', 'neonskylt'].slice(0, P.vagg).forEach((m, i) => kont.placera(G, { typ: 'vagg', i }, m));
  kont.placera(G, { typ: 'golvtyp' }, 'parkett'); kont.placera(G, { typ: 'vaggtyp' }, 'tegel');
  for (let i = 0; i < ${n} - 2; i++) { const k = pers.nyKandidat(G); G.kandidater.push(k); pers.anstall(G, k.id); } }`;
// en konsol från ett senare år i designern: formen (karossen) och dess enhet
const KONSOLFORM = (kaross, enhet) => ` A.G.utkast = des.nyDesign(A.G, null, 'konsol'); A.G.utkast.kaross = '${kaross}'; A.G.utkast.enhet = '${enhet}';`;
// ordningen är ordningen i App Store (högst tio)
const SCENER_ALLA = [
  ['startval', BILD + " A.go('start'); await bild(); const m = window.__U.mark['start-nytt']; const UI = await import('/js/core/ui.js'); UI.pekareNer(m.x + 2, m.y + 2); UI.pekareUpp(m.x + 2, m.y + 2);"],
  ['konsol-design', K + " A.go('design', { steg: " + opt('ksteg', 6) + " });"],
  ['show', K + ' forstaKonsolen();' + TILL_KLAR + " A.G.bolag.kassa += 2e7; const r = proj.lansera(A.G, A.G.projekt[0].id, 'tv'); A.G.ko = []; A.go('show', { produkt: r.produkt.id, t: 30 });"],
  ['studios', KLANS + " dagar(40); A.G.ko = []; A.go('studios');"],
  ['reklam', KLANS + " A.G.ko = []; A.go('reklam', { konsol: A.G.produkter[0].id, t: 5 });"],
  ['kontor', K + " forstaKonsolen(); dagar(5); A.G.ko = []; A.go('kontor');"],
  ['telefon-design', `nyttTestspel({ namn: '${TB}' }); A.go('design', { steg: ${opt('tsteg', 12)} });`],
  ['forskning', K + " A.go('forskning', { nod: 'k-mobil' });"],
  ['telefoner', KLANS + " dagar(60); A.G.ko = []; A.go('telefoner');"],
];
// Smartphone Empire (--app telefon, standard sedan 2026-11-25): bara telefonspelet från 2007, appläget ?applage=telefon
const TB2 = TB;
const T = `nyttTestspel({ namn: '${TB2}' });`, TKLAR = " let n = 0; while (A.G.projekt[0].status !== 'klar' && n++ < 300) dagar(1);";
const SCENER_TELEFON = [
  ['start', BILD + " A.go('start'); await bild(); const m = window.__U.mark['start-nytt']; const UI = await import('/js/core/ui.js'); UI.pekareNer(m.x + 2, m.y + 2); UI.pekareUpp(m.x + 2, m.y + 2);"],
  ['design', T + ` A.go('design', { steg: ${opt('tsteg', 12)}, vinkel: 0.55 });`],
  ['show', T + ' forstaTelefonen();' + TKLAR + " const r = proj.lansera(A.G, A.G.projekt[0].id, 'natet'); A.G.ko = []; A.go('show', { produkt: r.produkt.id, t: 30 });"],
  ['kontor', T + ERA(2016, 'telefon') + KONTORET('studio', 14) + " forstaTelefonen(); dagar(4); A.G.ko = []; A.go('kontor');"],
  ['telefoner', T + ' forstaTelefonen();' + TKLAR + " proj.lansera(A.G, A.G.projekt[0].id, 'natet'); dagar(70); A.G.ko = []; A.go('telefoner', { vinkel: 0.55 });"],
  // en modern telefon 2020: hela framsidan skärm, tre linser, mörkblå
  ['design-2020', T + ERA(2020, 'telefon') + " const u = des.nyDesign(A.G); u.hemknapp = false; u.linser = 3; u.form = { ...u.form, hojd: 1.2, ram: 0.02, haka: 0.02, radie: 0.12 }; u.farg = '#2b3a55'; A.G.utkast = u; A.go('design', { steg: 10, vinkel: 0.55 });"],
  ['forskning', T + " dagar(40); A.G.ko = []; A.go('forskning', { nod: 'funk-gps' });"],
  ['lansering', T + ' forstaTelefonen();' + TKLAR + " A.G.ko = []; A.go('lansering', { projekt: A.G.projekt[0].id, vinkel: 0.55 });"],
  ['bolaget', T + ' forstaTelefonen();' + TKLAR + " proj.lansera(A.G, A.G.projekt[0].id, 'natet'); dagar(120); A.G.ko = []; A.go('bolaget');"],
];
// Console Empire (--app konsol): bara konsolspelet, ?applage=konsol (ingen telefonavdelning)
const SCENER_KONSOL = [
  ['start', BILD + " A.go('start'); await bild(); const m = window.__U.mark['start-nytt']; const UI = await import('/js/core/ui.js'); UI.pekareNer(m.x + 2, m.y + 2); UI.pekareUpp(m.x + 2, m.y + 2);"],
  ['design', K + " A.go('design', { steg: " + opt('ksteg', 6) + ", vinkel: 0.55 });"],
  ['design-1996', K + ERA(1996, 'konsol') + KONSOLFORM('tretand', 'hem') + " A.go('design', { steg: 1, vinkel: 0.55 });"],
  ['show', K + ' forstaKonsolen();' + TILL_KLAR + " A.G.bolag.kassa += 2e7; const r = proj.lansera(A.G, A.G.projekt[0].id, 'tv'); A.G.ko = []; A.go('show', { produkt: r.produkt.id, t: 30 });"],
  ['kontor', K + ERA(2005, 'konsol') + KONTORET('studio', 14) + " forstaKonsolen(); dagar(4); A.G.ko = []; A.go('kontor');"],
  ['studios', KLANS + " for (let i = 0; i < 120 && !A.G.k.forfragningar.length; i++) dagar(1); A.G.ko = []; A.go('studios');"],
  ['design-2017', K + ERA(2017, 'konsol') + KONSOLFORM('hybridform', 'hybrid') + " A.go('design', { steg: 12, vinkel: 0.45 });"],
  ['reklam', K + ERA(1991, 'konsol') + " A.G.ko = []; A.go('reklam', { titel: 'BLIXTIGELKOTTEN', glimt: 'sonny', stj: 5, t: 1.4 });"],
  ['forskning', K + ERA(1994, 'konsol') + " A.go('forskning', { nod: 'kspel-blixtbollen' });"],
  ['konsoler', KLANS + " dagar(60); A.G.ko = []; A.go('telefoner', { vinkel: 0.55 });"],
];
// Bilder som bara behövs i PPO-testet (--ppo, asc-ppo.mjs --app konsol), inte i butiksordningen: duellkortet mot
// rivalens vd när din konsol vinner (konsol.js konsolDuell), ovanpå kontoret.
const SCENER_PPO_KONSOL = [
  ['duell', KLANS + " const KV = await import('/js/data/konsol-varld.js'), S = await import('/js/sim/spel.js'); const R = KV.K_RIVALER.find((x) => x.id === 'tango'), p = A.G.produkter[0]; dagar(1); A.G.ko = []; S.signal(A.G, 'duell', { id: kons.konsolVdId(R), bolag: R.bolag, modell: R.namn, deras: 7.1, du: p.namn, duBetyg: 8.6, vinst: true, konsol: true, ljud: 'mal', konfetti: false, t0: -99 }); A.go('kontor');"],
];
const PPO = args.includes('--ppo');
const APPV = opt('app', 'telefon');   // telefon = Smartphone Empire, konsol = Console Empire, alla = webbens båda lägen
const SCENER = PPO ? SCENER_PPO_KONSOL : APPV === 'telefon' ? SCENER_TELEFON : APPV === 'konsol' ? SCENER_KONSOL : SCENER_ALLA;

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.otf': 'font/otf', '.json': 'application/json', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const srv = http.createServer((req, res) => {
  const p = path.join(ROOT, decodeURIComponent(new URL(req.url, 'http://x').pathname.replace(/^\/$/, '/index.html')));
  if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': MIME[path.extname(p)] || 'application/octet-stream', 'cache-control': 'no-store' });
  fs.createReadStream(p).pipe(res);
});
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const bas = `http://127.0.0.1:${srv.address().port}`;
const { chromium } = createRequire('D:/Qisy/QISYFrontend/QISYFrontend-1/package.json')('playwright');
const { starta } = await import('../../tools/webblasare.mjs');
const browser = await starta(chromium);   // grafikkortet, snabb stängning (2026-12-23)

let fel = 0;
for (const [enhet, E] of Object.entries(ENHETER)) {
  if (enhetVal !== 'alla' && enhetVal !== enhet) continue;
  let nr = 0, ctx = null, page = null;
  const pagefel = [];
  for (const [id, kod] of SCENER) {
    nr++;
    if (bara && !bara.includes(id)) continue;
    // en sidladdning per enhet: varje scen börjar med ett nytt testspel (2026-12-23, en omladdning per bild tog minuter)
    if (!page) {
      ctx = await browser.newContext({ viewport: { width: E.vp[0], height: E.vp[1] }, deviceScaleFactor: E.dsf, hasTouch: true, isMobile: true });
      page = await ctx.newPage();
      page.on('pageerror', (e) => pagefel.push(String(e.message || e)));
      page.on('console', (m) => { if (m.type() === 'error' && !/deprecated with r150/.test(m.text())) pagefel.push(m.text()); });
      await page.goto(`${bas}/index.html?test${LANG === 'sv' ? '' : '&lang=' + LANG}${APPV === 'telefon' || APPV === 'konsol' ? '&applage=' + APPV : ''}`, { waitUntil: 'commit', timeout: 120000 });
      await page.waitForFunction(() => window.__A && window.__A.scen, null, { timeout: 120000 });
      await page.waitForTimeout(400);
    }
    pagefel.length = 0;
    const r = await page.evaluate(async (kod) => {
      const A = window.__A;
      const sim = await import('/js/sim/spel.js'), pers = await import('/js/sim/personal.js'), kont = await import('/js/sim/kontor.js'), tick = await import('/js/sim/tick.js'), des = await import('/js/sim/design.js'), proj = await import('/js/sim/projekt.js');
      const nyttTestspel = (o = {}) => { const G = sim.nyttSpel({ namn: o.namn || (o.lage === 'konsol' ? 'PIXELBOX AB' : 'MIKROVÅG MOBIL'), seed: o.seed ?? 7, lage: o.lage || 'telefon' }); pers.startKandidater(G); A.G = G; G.installningar.autopaus = false; G.handledning.av = true; kont.placera(G, { typ: 'bord', i: 0 }, 'fallbord'); kont.placera(G, { typ: 'bord', i: 1 }, 'fallbord'); pers.anstall(G, G.kandidater[0].id); pers.anstall(G, G.kandidater[0].id); return G; };
      const dagar = (n) => { for (let i = 0; i < n; i++) tick.dagTick(A.G); };
      const forstaTelefonen = () => { const d = des.nyDesign(A.G); d.namn = proj.nastaNamn ? proj.nastaNamn(A.G, d) : 'PIXELFON 1'; proj.startaUtveckling(A.G, d); };
      const forstaKonsolen = () => { const d = des.nyDesign(A.G, null, 'konsol'); d.namn = 'PIXELBOX 1'; proj.startaUtveckling(A.G, d); };
      const lanseraKonsolen = (kamp = 'ingen') => { let n = 0; while (A.G.projekt[0] && A.G.projekt[0].status !== 'klar' && n++ < 300) tick.dagTick(A.G); return proj.lansera(A.G, A.G.projekt[0].id, kamp); };
      try { const f = new Function('A', 'nyttTestspel', 'dagar', 'forstaKonsolen', 'lanseraKonsolen', 'proj', 'des', 'tick', 'forstaTelefonen', 'kont', 'pers', 'kons', 'return (async () => {' + kod + '})()'); await f(A, nyttTestspel, dagar, forstaKonsolen, lanseraKonsolen, proj, des, tick, forstaTelefonen, kont, pers, await import('/js/sim/konsol.js')); }
      catch (e) { return { fel: String(e.stack || e) }; }
      A.G && (A.G.fart = 0);   // stilla bild
      return { ok: true, canvas: [document.getElementById('c').width, document.getElementById('c').height, document.getElementById('c').getBoundingClientRect().height] };
    }, kod);
    await page.waitForTimeout(VANTA);
    const fil = path.join(OUT, PPO ? `${enhet}-ppo-${id}.png` : `${enhet}-${nr}-${id}.png`);
    await page.screenshot({ path: fil, fullPage: false });
    const alla = [...(r.fel ? [r.fel] : []), ...pagefel];
    if (alla.length) fel++;
    console.log(`${alla.length ? '✗' : '✓'} ${enhet} ${nr} ${id}  canvas ${r.canvas ? r.canvas.join('×') : '?'}${alla.length ? '\n   ' + alla.join('\n   ') : ''}`);
  }
  if (ctx) await ctx.close();
}
await browser.close(); srv.close();
console.log(`${fel ? '✗' : '✓'} skärmbilder i ${path.relative(ROOT, OUT)}${fel ? ` – ${fel} med fel` : ''}`);
process.exit(fel ? 1 : 0);
