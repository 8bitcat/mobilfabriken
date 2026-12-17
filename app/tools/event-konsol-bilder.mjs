// Bilderna till Console Empires App Store-händelse «Console Wars 1982» (asc-event.mjs, händelsen konsolkriget): kortet
// 1920×1080 (kort.jpg) och sidan 1080×1920 (sida.jpg) per språk, tagna ur spelet självt med duellkortet (Konsolkriget,
// js/sim/konsol.js) på spelets eget språk. Inga rubriker: App Store skriver händelsens namn själv.
//   kortet: duellkortet (vinst) på hela bredden, kanterna fylls med samma bild mörkad
//   sidan:  tre spelbilder staplade – duellkortet (vinst), kontoret och duellkortet (förlust)
//   node app/tools/event-konsol-bilder.mjs [--sprak sv,en,…] [--ut <mapp>]  → app/store/event/konsolkriget/<mapp>/
// Allt nät utom den lokala servern stoppas, så att statistiken inte får provdata.
import { createRequire } from 'node:module';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ROOT = path.resolve(APP, '..');
const args = process.argv.slice(2);
const opt = (n, d) => { const i = args.indexOf('--' + n); return i >= 0 ? args[i + 1] : d; };
const UT = path.resolve(opt('ut', path.join(APP, 'store', 'event', 'konsolkriget')));
// bildmapp (asc-event.mjs BILDMAPP) → spelets språk
const SPRAK = { sv: 'sv', en: 'en', es: 'es', mx: 'es', de: 'de', fr: 'fr', it: 'it', br: 'pt', pt: 'pt', nl: 'nl', nb: 'nb', da: 'da', pl: 'pl', id: 'id', tr: 'tr', vi: 'vi', ar: 'ar' };
const valda = opt('sprak', '') ? opt('sprak', '').split(',') : Object.keys(SPRAK);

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

// spelet byggs upp som i apprapportens skärmbilder: tre konsoler, ett eget spel och studiokontoret 1989
const HJ = `const A = window.__A;
  const sim = await import('/js/sim/spel.js'), pers = await import('/js/sim/personal.js'), kont = await import('/js/sim/kontor.js'), tick = await import('/js/sim/tick.js'), des = await import('/js/sim/design.js'), proj = await import('/js/sim/projekt.js'), kons = await import('/js/sim/konsol.js');
  const N = await import('/js/core/notiser.js'); const rensa = () => { N.rensa(); A.G.ko = []; };
  const dagar = (n) => { for (let i = 0; i < n; i++) tick.dagTick(A.G); };
  const forstaKonsolen = (namn) => { const d = des.nyDesign(A.G, null, 'konsol'); d.namn = namn; proj.startaUtveckling(A.G, d); };
  const lanseraKonsolen = () => { let n = 0; while (A.G.projekt[0] && A.G.projekt[0].status !== 'klar' && n++ < 400) dagar(1); return proj.lansera(A.G, A.G.projekt[0].id, 'ingen'); };
  const svaraJa = () => { for (const f of [...A.G.k.forfragningar]) kons.svara(A.G, f.id, 'ja'); };`;
const BYGG = `const G = sim.nyttSpel({ namn: 'PIXELBOX AB', seed: 7, lage: 'konsol' }); pers.startKandidater(G); A.G = G; G.installningar.autopaus = false; G.handledning.av = true;
  kont.placera(G, { typ: 'bord', i: 0 }, 'fallbord'); kont.placera(G, { typ: 'bord', i: 1 }, 'fallbord'); pers.anstall(G, G.kandidater[0].id); pers.anstall(G, G.kandidater[0].id);
  forstaKonsolen('PIXELBOX 1'); lanseraKonsolen(); for (let i = 0; i < 120; i++) { dagar(1); svaraJa(); }
  kons.startaEgetSpel(A.G, 'rymdskytten', A.G.produkter[0].id);
  const BAS = await import('/js/sim/bas.js'), NOD = await import('/js/data/noder.js'), V = await import('/js/data/varld.js');
  G.dag = Math.max(G.dag, BAS.dagForAr(1989) + 150); G.bolag.kassa = 6e7; G.bolag.fp = 300;
  G.forskning.klara = [...new Set([...G.forskning.klara, ...NOD.NODER.filter((n) => n.ar <= 1989 && (!n.linje || n.linje === 'konsol' || /^k/.test(n.id))).map((n) => n.id)])];
  const niva = 'studio', KO = V.kontorAv(niva), P = sim.PLATSER[niva], ko = G.kontor; ko.niva = niva;
  const fyll = (l, m) => { const u = l.slice(0, m); while (u.length < m) u.push(null); return u; }; ko.bord = fyll(ko.bord, KO.bord); ko.golv = fyll(ko.golv, P.golv); ko.vagg = fyll(ko.vagg, P.vagg);
  for (let i = 0; i < 12; i++) { kont.placera(G, { typ: 'bord', i }, 'glasbord'); kont.placera(G, { typ: 'bord', i }, i % 3 ? 'platt' : 'dubbel'); kont.placera(G, { typ: 'bord', i }, 'ergostol'); }
  ['palm', 'arkad', 'soffa', 'kaffe', 'serverrack', 'testbank', 'hogvaxt', 'biljard', 'krukvaxt', 'golvlampa', 'varuautomat', 'bokhylla'].slice(0, P.golv).forEach((m, i) => kont.placera(G, { typ: 'golv', i }, m));
  ['whiteboard', 'neonskylt', 'tavla', 'kristallkrona', 'tavla', 'neonskylt'].slice(0, P.vagg).forEach((m, i) => kont.placera(G, { typ: 'vagg', i }, m));
  for (let i = 0; i < 10; i++) { const k = pers.nyKandidat(G); G.kandidater.push(k); pers.anstall(G, k.id); }
  forstaKonsolen('PIXELBOX 2'); lanseraKonsolen(); for (let i = 0; i < 90; i++) { dagar(1); svaraJa(); } forstaKonsolen('PIXELBOX 3'); dagar(8); rensa(); G.fart = 1;`;

const fel = [];
for (const m of valda) {
  const lang = SPRAK[m];
  if (!lang) throw new Error('okänd mapp: ' + m);
  // spelet ritar 384×228; 912×540 har samma form, så duken fyller hela fönstret
  const ctx = await b.newContext({ viewport: { width: 912, height: 540 }, deviceScaleFactor: 2.5, hasTouch: true, isMobile: true });
  await ctx.route('**/*', (r) => (new URL(r.request().url()).hostname === '127.0.0.1' ? r.continue() : r.abort()));
  const page = await ctx.newPage();
  page.on('pageerror', (e) => fel.push(`${m}: ${e.message}`));
  await page.addInitScript(() => { try { localStorage.clear(); } catch { /* ok */ } });
  await page.goto(`http://127.0.0.1:${PORT}/index.html?test&applage=konsol&lang=${lang}`);
  await page.waitForFunction(() => window.__A && window.__A.scen, null, { timeout: 30000 });
  const kor = (kod) => page.evaluate(new Function(`return (async () => { ${HJ} ${kod} })()`));
  const bild = async () => { await page.waitForTimeout(900); return (await page.locator('#c').screenshot({ type: 'png' })).toString('base64'); };
  await kor(`${BYGG} A.go('kontor');`);
  await page.waitForTimeout(600);
  await kor(`rensa(); A.go('kontor'); A.G.ko.push({ typ: 'duell', id: 'k-tora', bolag: 'TORA', modell: 'TORA VEKTOR', deras: 6.6, du: 'PIXELBOX 3', duBetyg: 9.3, vinst: true, konsol: true, ljud: 'mal', konfetti: true });`);
  const vinst = await bild();
  await kor(`rensa(); A.go('kontor');`);
  const kontor = await bild();
  await kor(`rensa(); A.go('kontor'); A.G.ko.push({ typ: 'duell', id: 'k-orbitek', bolag: 'ORBITEK', modell: 'ORBITEK 2', deras: 8.8, du: 'PIXELBOX 3', duBetyg: 7.1, vinst: false, konsol: true, ljud: 'rival' });`);
  const forlust = await bild();
  const ut = await page.evaluate(async ([vinst, kontor, forlust]) => {
    const ladda = (u) => new Promise((ok, f) => { const im = new Image(); im.onload = () => ok(im); im.onerror = f; im.src = 'data:image/png;base64,' + u; });
    const [V, K, F] = await Promise.all([vinst, kontor, forlust].map(ladda));
    const duk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; return [c, x]; };
    // kortet: bilden i full höjd, kanterna = samma bild förstorad och mörkad
    const [kc, kx] = duk(1920, 1080);
    kx.drawImage(V, -200, -120, 2320, 1320); kx.fillStyle = 'rgba(10,8,20,0.72)'; kx.fillRect(0, 0, 1920, 1080);
    const bw = Math.round(1080 * V.width / V.height); kx.drawImage(V, Math.round((1920 - bw) / 2), 0, bw, 1080);
    // sidan: utan spelets menyrader – duellkortet (vinst) överst, kontoret i mitten, duellkortet (förlust) nederst, på
    // mörk botten. Utsnitten i andelar av spelbilden (kortet ligger på x 65–319, y 57–175 av 384×228).
    const [sc, sx] = duk(1080, 1920);
    sx.fillStyle = '#0d0b1a'; sx.fillRect(0, 0, 1080, 1920);
    const hojd = (im, x0, y0, x1, y1, w) => Math.round(w * ((y1 - y0) * im.height) / ((x1 - x0) * im.width));
    const snitt = (im, x0, y0, x1, y1, y, w = 1080) => {
      sx.drawImage(im, x0 * im.width, y0 * im.height, (x1 - x0) * im.width, (y1 - y0) * im.height, Math.round((1080 - w) / 2), y, w, hojd(im, x0, y0, x1, y1, w));
    };
    const kortSnitt = [64 / 384, 56 / 228, 320 / 384, 176 / 228];
    const h1 = hojd(V, ...kortSnitt, 1040), kH = hojd(K, 0, 0.142, 1, 0.60, 1080);
    const lucka = Math.round((1920 - 2 * h1 - kH) / 4);
    snitt(V, ...kortSnitt, lucka, 1040);
    snitt(K, 0, 0.142, 1, 0.60, 2 * lucka + h1);
    snitt(F, ...kortSnitt, 3 * lucka + h1 + kH, 1040);
    return [kc.toDataURL('image/jpeg', 0.92).split(',')[1], sc.toDataURL('image/jpeg', 0.92).split(',')[1]];
  }, [vinst, kontor, forlust]);
  fs.mkdirSync(path.join(UT, m), { recursive: true });
  fs.writeFileSync(path.join(UT, m, 'kort.jpg'), Buffer.from(ut[0], 'base64'));
  fs.writeFileSync(path.join(UT, m, 'sida.jpg'), Buffer.from(ut[1], 'base64'));
  console.log(`✓ ${m} (${lang})`);
  await ctx.close();
}
await b.close(); srv.close();
if (fel.length) { console.log('fel på sidan:\n' + fel.join('\n')); process.exitCode = 1; }
