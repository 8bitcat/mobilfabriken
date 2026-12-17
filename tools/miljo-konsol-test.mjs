// Konsolspelets miljöslingor (Console Empire, Carl 16 dec 22:18 «Ja, lägg in»), i en riktig webbläsare:
//   designern → smaverkstad-1 · garaget → kontor_tangentbord · litet kontor och uppåt → kontor_datorer
//   + elektronik_brum ovanpå i kontoret medan en konsol byggs · ingen slinga på startskärmen och i showen
//   mjuk övergång, MILJÖLJUD-knappen, LJUD av, appen i bakgrunden, nivåerna.
// Sonniss-slingorna serveras som i App Store-bygget (ur D:\GamesProjects\ljudbibliotek) och som Capacitors filserver på
// iPhone (ok = false, status 0). Andra sidan provar webben/självuppdateringen utan dem: bara designern spelar, och
// slingor som appen sparat i IndexedDB spelas därifrån.
//   node tools/miljo-konsol-test.mjs   → sista raden ✓ eller ✗
import { createRequire } from 'node:module';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BIB = process.env.LJUDBIBLIOTEK || 'D:/GamesProjects/ljudbibliotek';
const APPS = JSON.parse(fs.readFileSync(path.join(root, 'app', 'app-slingor.json'), 'utf8')).konsol;
const MIME = { '.m4a': 'audio/mp4', '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.otf': 'font/otf', '.json': 'application/json', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const srv = http.createServer((req, res) => {
  const u = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  const n = u.startsWith('/audio/miljo/') && path.basename(u, '.m4a');
  if (n && APPS[n]) { res.writeHead(200, { 'content-type': 'audio/mp4' }); return fs.createReadStream(path.join(BIB, APPS[n], n + '.m4a')).pipe(res); }
  // app-skalets mapp miljo/ (1.2): Capacitors filserver, här /skal/miljo/
  const s = u.startsWith('/skal/miljo/') && path.basename(u, '.m4a');
  if (s && APPS[s]) { res.writeHead(200, { 'content-type': 'audio/mp4' }); return fs.createReadStream(path.join(BIB, APPS[s], s + '.m4a')).pipe(res); }
  const p = path.join(root, u.replace(/^\/$/, '/index.html'));
  if (!p.startsWith(root) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': MIME[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(res);
});
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const URL0 = `http://127.0.0.1:${srv.address().port}/index.html`;
const { chromium } = createRequire('D:/Qisy/QISYFrontend/QISYFrontend-1/package.json')('playwright');
const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const fel = [];
const resultat = [];
const koll = (n, ok, info = '') => { resultat.push(ok); console.log((ok ? '✓ ' : '✗ ') + n + (info ? '  ' + info : '')); };

async function sida({ utanApp = false, skal = false } = {}) {
  const p = await b.newPage({ viewport: { width: 1152, height: 648 } });
  p.on('pageerror', (e) => fel.push(e.message));
  p.on('console', (m) => { if (m.type() === 'error' && !/deprecated with r150/.test(m.text())) fel.push(m.text()); });
  await p.addInitScript(() => {
    const f = window.fetch.bind(window);
    window.fetch = async (url, o) => { const r = await f(url, o); if (!/audio\/(music|miljo)\/.+\.m4a/.test(String(url)) || !r.ok) return r; return { ok: false, status: 0, headers: r.headers, url: String(url), arrayBuffer: () => r.arrayBuffer() }; };
  });
  // ett 1.2-skal: pluginen Miljo pekar ut mappen och convertFileSrc gör filadressen till en webbadress
  if (skal) await p.addInitScript(() => { window.Capacitor = { Plugins: { Miljo: { sokvag: async () => ({ sokvag: '/skal/miljo/' }) } }, convertFileSrc: (u) => u.replace(/^file:\/\//, '') }; });
  const fragade = [], franSkal = [];
  p.on('request', (r) => { if (/\/skal\/miljo\//.test(r.url())) franSkal.push(r.url()); });
  p.on('request', (r) => { if (/audio\/miljo\/(kontor_|elektronik_)/.test(r.url())) fragade.push(r.url()); });
  await p.goto(utanApp ? URL0 : URL0 + '?appljud');
  await p.waitForFunction(() => window.__A && window.__A.scen, null, { timeout: 30000 });
  await p.mouse.click(5, 5);   // första trycket låser upp ljudet
  const mj = () => p.evaluate(async () => (await import('/js/core/miljo.js'))._miljo());
  const vanta = async (fn, ms = 12000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await fn(await mj())) return true; await p.waitForTimeout(200); } return false; };
  return { p, mj, vanta, fragade, franSkal };
}
const nyttKonsolspel = (p) => p.evaluate(async () => {
  const sim = await import('/js/sim/spel.js'), pers = await import('/js/sim/personal.js');
  const G = sim.nyttSpel({ namn: 'K AB', seed: 3, lage: 'konsol' }); pers.startKandidater(G); G.handledning.av = true; G.fart = 0;
  window.__A.G = G; window.__A.go('kontor');
});

// ---------- platsens val (ren funktion) ----------
{
  const { p } = await sida();
  const o = await p.evaluate(async () => {
    const { konsolOnskat } = await import('/js/core/miljo.js');
    const G = (niva, bygger) => ({ kontor: { niva }, projekt: bygger ? [{ status: 'bygger', design: { linje: 'konsol' } }] : [{ status: 'klar', design: { linje: 'konsol' } }] });
    return {
      garage: konsolOnskat(G('garage'), 'kontor'), garageBygg: konsolOnskat(G('garage', true), 'personal'),
      litet: konsolOnskat(G('litet'), 'kontor'), vaning: konsolOnskat(G('vaning', true), 'kontor'), hk: konsolOnskat(G('hk'), 'forskning'),
      design: konsolOnskat(G('garage', true), 'design'), show: konsolOnskat(G('litet', true), 'show'), start: konsolOnskat(G('garage'), 'start'),
      telefonBygg: konsolOnskat({ kontor: { niva: 'litet' }, projekt: [{ status: 'bygger', design: { linje: 'telefon' } }] }, 'kontor'),
    };
  });
  koll('garaget: tangentbordet, inget brum utan bygge', o.garage.bas === 'tangentbord' && !o.garage.lager, JSON.stringify(o.garage));
  koll('garaget medan en konsol byggs: + kretsbrum ovanpå', o.garageBygg.bas === 'tangentbord' && o.garageBygg.lager === 'brum');
  koll('litet kontor och kontorsvåning: datorerna', o.litet.bas === 'datorer' && o.vaning.bas === 'datorer' && o.vaning.lager === 'brum' && o.hk.bas === 'datorer');
  koll('designern: småverkstaden, utan brum', o.design.bas === 'smaverkstad' && !o.design.lager);
  koll('showen och startskärmen: ingen slinga', !o.show.bas && !o.show.lager && !o.start.bas);
  koll('en telefon som byggs ger inget kretsbrum', !o.telefonBygg.lager);
  await p.close();
}

// ---------- App Store-bygget: alla fyra slingorna ----------
{
  const { p, mj, vanta } = await sida();
  await p.waitForTimeout(1000);
  koll('startskärmen: ingen slinga', !(await mj()).spelar);
  await nyttKonsolspel(p);
  koll('garaget 1982: tangentbordet spelar (status 0 som på iPhone)', await vanta((m) => m.fil === 'kontor_tangentbord' && m.spelar), JSON.stringify(await mj()));
  await p.waitForTimeout(1800);
  koll('… på sin nivå 0,093 (−14 dB)', Math.abs((await mj()).vol - 0.093) < 0.005, String((await mj()).vol));
  // en konsol i labbet
  const bygg = await p.evaluate(async () => {
    const G = window.__A.G, pers = await import('/js/sim/personal.js'), des = await import('/js/sim/design.js'), pr = await import('/js/sim/projekt.js'), kont = await import('/js/sim/kontor.js');
    for (const m of ['kontorsbord', 'crt', 'kontorsstol']) kont.placera(G, { typ: 'bord', i: 0 }, m);
    pers.anstall(G, G.kandidater[0].id);
    const r = pr.startaUtveckling(G, des.nyDesign(G, null, 'konsol'));
    return { ok: r?.ok !== false, fel: r?.fel || '', bygger: G.projekt.filter((x) => x.status === 'bygger').length };
  });
  koll('en konsol börjar byggas', bygg.ok && bygg.bygger === 1, JSON.stringify(bygg));
  koll('… kretsbrummet läggs ovanpå', await vanta((m) => m.lager === 'elektronik_brum' && m.fil === 'kontor_tangentbord'));
  await p.waitForTimeout(1800);
  koll('… på sin nivå 0,082 (−16 dB)', Math.abs((await mj()).lagerVol - 0.082) < 0.005, String((await mj()).lagerVol));
  await p.evaluate(() => window.__A.go('design'));
  koll('designern: småverkstaden tar över, brummet tonas ut', await vanta((m) => m.fil === 'smaverkstad-1' && !m.lager), JSON.stringify(await mj()));
  await p.waitForTimeout(400);
  const mitt = (await mj()).vol;
  await p.waitForTimeout(1600);
  const slut = (await mj()).vol;
  koll('… mjuk övergång (1,5 s) till 0,112 (−14 dB)', mitt < 0.1 && Math.abs(slut - 0.112) < 0.005, `${mitt.toFixed(3)} → ${slut.toFixed(3)}`);
  await p.evaluate(() => window.__A.go('kontor'));
  koll('tillbaka i kontoret: tangentbord + brum igen', await vanta((m) => m.fil === 'kontor_tangentbord' && m.lager === 'elektronik_brum'));
  await p.evaluate(() => { const G = window.__A.G; G.kontor.niva = 'litet'; for (const x of G.projekt) x.status = 'klar'; });
  koll('litet kontor utan bygge: datorerna, inget brum', await vanta((m) => m.fil === 'kontor_datorer' && !m.lager), JSON.stringify(await mj()));
  await p.waitForTimeout(1800);
  koll('… på sin nivå 0,080 (−13 dB)', Math.abs((await mj()).vol - 0.08) < 0.005, String((await mj()).vol));
  koll('högst tre slingor i minnet', (await mj()).iMinnet.length <= 3, (await mj()).iMinnet.join(','));
  await p.evaluate(() => window.__A.go('meny'));
  await p.waitForTimeout(600);
  await p.screenshot({ path: path.join(root, 'tools/out/konsol-meny-miljoljud.png') });
  koll('menyn: slingan spelar vidare', (await mj()).fil === 'kontor_datorer');
  await p.evaluate(async () => (await import('/js/core/miljo.js')).sattMiljo(false));
  koll('MILJÖLJUD av tystar', await vanta((m) => !m.spelar && !m.fil));
  await p.evaluate(async () => (await import('/js/core/miljo.js')).sattMiljo(true));
  koll('MILJÖLJUD på igen', await vanta((m) => m.spelar && m.fil === 'kontor_datorer'));
  await p.evaluate(async () => (await import('/js/core/ljud.js')).sattLjud(false));
  koll('LJUD av tystar', await vanta((m) => !m.spelar));
  await p.evaluate(async () => (await import('/js/core/ljud.js')).sattLjud(true));
  koll('LJUD på igen', await vanta((m) => m.spelar));
  await p.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')); });
  koll('appen i bakgrunden: tyst', await vanta((m) => !m.spelar, 3000));
  await p.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => false }); document.dispatchEvent(new Event('visibilitychange')); });
  koll('tillbaka i appen: slingan igen', await vanta((m) => m.spelar));
  await p.evaluate(() => window.__A.go('start'));
  koll('till startskärmen: slingan tonas ut', await vanta((m) => !m.spelar && !m.fil));
  await p.evaluate(() => { localStorage.removeItem('mobilfabriken.miljo'); window.__A.G = null; window.__A.go('start'); });
  await p.close();
}

// ---------- webben / självuppdateringen: utan Sonniss-filerna ----------
{
  const { p, mj, vanta, fragade } = await sida({ utanApp: true });
  await nyttKonsolspel(p);
  koll('webben (utan Sonniss-filer): garaget tyst, utan fel', await vanta((m) => m.fel.includes('kontor_tangentbord') && !m.spelar), JSON.stringify(await mj()));
  koll('… och webben frågar aldrig efter Sonniss-filerna (inga 404)', !fragade.length, fragade.join(' '));
  await p.evaluate(() => window.__A.go('design'));
  koll('… designern spelar ändå småverkstaden (CC0, finns överallt)', await vanta((m) => m.fil === 'smaverkstad-1' && m.spelar));
  await p.close();
}
{
  // en självuppdaterad app: paketet saknar filerna, men appen sparade dem i IndexedDB när App Store-paketet körde
  const { p, mj, vanta } = await sida({ utanApp: true });
  const sparat = await p.evaluate(async () => {
    const db = await new Promise((ok, fel) => { const q = indexedDB.open('mobilfabriken-miljo', 1); q.onupgradeneeded = () => q.result.createObjectStore('filer'); q.onsuccess = () => ok(q.result); q.onerror = () => fel(q.error); });
    return db.name;
  });
  // fyll IndexedDB med den riktiga filen (som appen gör), hämtad förbi spärren
  const bytes = fs.readFileSync(path.join(BIB, APPS.kontor_tangentbord, 'kontor_tangentbord.m4a')).toString('base64');
  await p.evaluate(async (b64) => {
    const ab = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)).buffer;
    const db = await new Promise((ok) => { const q = indexedDB.open('mobilfabriken-miljo', 1); q.onsuccess = () => ok(q.result); });
    await new Promise((ok) => { const t = db.transaction('filer', 'readwrite'); t.objectStore('filer').put(ab, 'kontor_tangentbord'); t.oncomplete = ok; });
  }, bytes);
  koll('IndexedDB: slingan sparad', !!sparat && await p.evaluate(async () => (await import('/js/core/miljo.js')).appFilSparad('kontor_tangentbord')));
  await nyttKonsolspel(p);
  koll('självuppdaterad app: garaget spelar tangentbordet ur IndexedDB', await vanta((m) => m.fil === 'kontor_tangentbord' && m.spelar), JSON.stringify(await mj()));
  await p.evaluate(() => indexedDB.deleteDatabase('mobilfabriken-miljo'));
  await p.close();
}

{
  // Console Empire 1.2: filerna ligger i app-skalet, och spelpaketet (självuppdaterat) saknar dem
  const { p, mj, vanta, fragade, franSkal } = await sida({ utanApp: true, skal: true });
  await nyttKonsolspel(p);
  koll('1.2-skalet: garaget spelar tangentbordet ur skalets mapp', await vanta((m) => m.fil === 'kontor_tangentbord' && m.spelar), JSON.stringify(await mj()));
  koll('… hämtat från skalet, inte från spelpaketet', franSkal.some((u) => u.includes('kontor_tangentbord')) && !fragade.length, franSkal.concat(fragade).join(' '));
  koll('… och inget sparas i IndexedDB', !(await p.evaluate(async () => (await import('/js/core/miljo.js')).appFilSparad('kontor_tangentbord'))));
  await p.close();
}

// ---------- Smartphone Empire oförändrat: ingen slinga utan Carls OK ----------
{
  const { p, mj } = await sida();
  await p.evaluate(async () => { const sim = await import('/js/sim/spel.js'), pers = await import('/js/sim/personal.js'); const G = sim.nyttSpel({ namn: 'T AB', seed: 2, lage: 'telefon' }); pers.startKandidater(G); G.handledning.av = true; window.__A.G = G; window.__A.go('kontor'); });
  await p.waitForTimeout(3000);
  const m = await mj();
  koll('telefonspelet: ingen slinga (kontor-1/2 väntar på Carls OK)', !m.spelar && !m.fil && !(await p.evaluate(async () => (await import('/js/core/miljo.js')).miljoFinns(window.__A.G))), JSON.stringify(m));
  await p.close();
}
koll('inga fel i konsolen', !fel.length, fel.slice(0, 3).join(' | '));
await b.close(); srv.close();
const ok = resultat.every(Boolean);
console.log(ok ? '✓ miljo-konsol-test' : '✗ miljo-konsol-test');
process.exit(ok ? 0 : 1);
