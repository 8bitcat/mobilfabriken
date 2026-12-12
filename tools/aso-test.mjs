// App Store-delarna i spelet (appen 1.2, 2026-12-07 – steg 2: fler nedladdningar):
//   1 betygsfrågan (js/core/betyg.js): aldrig för en ny spelare, frågar efter ett glatt ögonblick, sedan inte igen på 120 dagar
//   2 showen frågar efter betyg 7+ (js/scener/show.js) – men inte vid första lanseringen
//   3 FLER SPEL FRÅN 8BITCAT (js/scener/flerspel.js): knappen på startskärmen, ikonerna laddas, appen själv visas inte,
//     Pixelskolan bara på svenska, länkarna har kampanjkoden, ett tryck öppnar App Store
//   4 djuplänkarna (js/core/djuplank.js): smartphoneempire://julhandel öppnar designern i senaste bolaget, ?lank= på webben
//   5 webbens «Hämta i App Store» syns på startskärmen (inte i testläget, inte i appen) och Smart App Banner finns
//   node tools/aso-test.mjs → sista raden ✓/✗
import { createRequire } from 'node:module';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.otf': 'font/otf', '.woff2': 'font/woff2', '.json': 'application/json', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const srv = http.createServer((req, res) => { const p = path.join(root, decodeURIComponent(new URL(req.url, 'http://x').pathname.replace(/^\/$/, '/index.html'))); if (!p.startsWith(root) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'content-type': MIME[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(res); });
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const bas = `http://127.0.0.1:${srv.address().port}`;
const { chromium } = createRequire('D:/Qisy/QISYFrontend/QISYFrontend-1/package.json')('playwright');
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const ok = [], fel = [];
const koll = (namn, v, info = '') => { (v ? ok : fel).push(namn); console.log(`${v ? '✓' : '✗'} ${namn}${info ? '  ' + info : ''}`); };

async function sida(q, fore) {
  const ctx = await b.newContext({ viewport: { width: 874, height: 402 }, deviceScaleFactor: 1 });
  const p = await ctx.newPage();
  const sidfel = []; p.on('pageerror', (e) => sidfel.push(e.message));
  if (fore) await p.addInitScript(fore);
  await p.goto(`${bas}/index.html${q}`);
  await p.waitForFunction(() => window.__A && window.__A.scen, null, { timeout: 30000 });
  return { p, ctx, sidfel };
}

// ---- 1 + 2: betygsfrågan ----
{
  const { p, ctx, sidfel } = await sida('?test&applage=telefon', () => { window.__fragor = 0; window.__betygTest = { requestReview: async () => { window.__fragor++; } }; });
  const r = await p.evaluate(async () => {
    const bild = async (n = 3) => { for (let q = 0; q < n; q++) await new Promise((r) => requestAnimationFrame(r)); };
    const B = await import('/js/core/betyg.js');
    localStorage.removeItem('mobilfabriken.betyg');
    const ut = {};
    ut.ny = B.betygOgonblick('test', { ny: true, fordrojning: 0 });             // ny spelare: aldrig
    ut.forsta = B.betygOgonblick('test', { fordrojning: 0 });                    // glatt ögonblick: frågar
    ut.igen = B.betygOgonblick('test', { fordrojning: 0 });                      // inom 120 dagar: inte igen
    const s = B.betygLage(); s.senast = Date.now() - 121 * 864e5; localStorage.setItem('mobilfabriken.betyg', JSON.stringify(s));
    ut.efter120 = B.betygOgonblick('test', { fordrojning: 0 });
    await new Promise((r) => setTimeout(r, 50));
    ut.fragor = window.__fragor;
    return ut;
  });
  // showen: första lanseringen med betyg 9 frågar inte (ny spelare), den andra gör det. Showen räknar i bildrutor
  // (dt högst 0,1 s) och SwiftShader är långsam – vänta tills betyget har visats.
  const lansera = () => p.evaluate(async () => {
    const A = window.__A, sim = await import('/js/sim/spel.js'), pers = await import('/js/sim/personal.js'), tick = await import('/js/sim/tick.js'), des = await import('/js/sim/design.js'), proj = await import('/js/sim/projekt.js'), kont = await import('/js/sim/kontor.js');
    let G = A.G;
    if (!G || G.bolag?.namn !== 'X AB') {
      localStorage.removeItem('mobilfabriken.betyg');
      G = sim.nyttSpel({ namn: 'X AB', seed: 3, lage: 'telefon' }); pers.startKandidater(G); G.handledning.av = true; G.installningar.autopaus = false; A.G = G;
      kont.placera(G, { typ: 'bord', i: 0 }, 'fallbord'); kont.placera(G, { typ: 'bord', i: 1 }, 'fallbord'); pers.anstall(G, G.kandidater[0].id); pers.anstall(G, G.kandidater[0].id);
    }
    const d = des.nyDesign(G); d.namn = 'TEST ' + G.produkter.length; proj.startaUtveckling(G, d);
    let n = 0; while (G.projekt[0] && G.projekt[0].status !== 'klar' && n++ < 400) tick.dagTick(G);
    const res = proj.lansera(G, G.projekt[0].id, 'natet'); res.produkt.betyg = 9; G.ko = [];
    A.go('show', { produkt: res.produkt.id });
  });
  const lage = () => p.evaluate(async () => (await import('/js/core/betyg.js')).betygLage());
  await lansera();
  await p.waitForFunction(() => (JSON.parse(localStorage.getItem('mobilfabriken.betyg') || '{}').glada | 0) >= 1, null, { timeout: 90000 }).catch(() => {});
  const s1 = await lage();
  r.show1 = s1.glada | 0; r.show1fragor = s1.n | 0;
  await lansera();
  await p.waitForFunction(() => (JSON.parse(localStorage.getItem('mobilfabriken.betyg') || '{}').glada | 0) >= 2, null, { timeout: 90000 }).catch(() => {});
  const s2 = await lage();
  r.show2fragor = s2.n | 0; r.orsak = s2.orsak;

  koll('betyg: ny spelare får ingen fråga', r.ny === false);
  koll('betyg: glatt ögonblick frågar', r.forsta === true);
  koll('betyg: inte igen inom 120 dagar', r.igen === false);
  koll('betyg: igen efter 120 dagar', r.efter120 === true && r.fragor === 2, `frågor ${r.fragor}`);
  koll('showen: första lanseringen räknas men frågar inte', r.show1 === 1 && r.show1fragor === 0, JSON.stringify({ glada: r.show1, n: r.show1fragor }));
  koll('showen: betyg 9 på andra lanseringen frågar', r.show2fragor === 1 && r.orsak === 'show', JSON.stringify({ n: r.show2fragor, orsak: r.orsak }));
  koll('betyg: inga sidfel', !sidfel.length, sidfel[0] || '');
  await ctx.close();
}

// ---- 3: FLER SPEL ----
for (const [lang, app, vantade] of [['sv', 'telefon', ['6818844405', '6840295031', '6845627013', '6843512242', '6843474604', '6844266864', '6845551031', '6843678986', '6841989640', '6840662887', '6821125548', '6842198520']], ['en', 'telefon', ['6818844405', '6840295031', '6845627013', '6843512242', '6843474604', '6844266864', '6845551031', '6843678986', '6841989640', '6840662887']], ['de', 'konsol', ['6818844405', '6839119728', '6840295031', '6845627013', '6843512242', '6843474604', '6844266864', '6845551031', '6843678986', '6841989640', '6840662887']]]) {
  const { p, ctx, sidfel } = await sida(`?test&lang=${lang}&applage=${app}`, () => { window.__oppnat = []; window.__flerspelTest = (u) => window.__oppnat.push(u); });
  const r = await p.evaluate(async () => {
    const bild = async (n = 3) => { for (let q = 0; q < n; q++) await new Promise((r) => requestAnimationFrame(r)); };
    const A = window.__A; A.go('start'); await bild();
    const knapp = window.__U.mark['start-flerspel'];
    if (!knapp) return { fel: 'ingen FLER SPEL-knapp på startskärmen' };
    const UI = await import('/js/core/ui.js');
    UI.pekareNer(knapp.x + 3, knapp.y + 3); UI.pekareUpp(knapp.x + 3, knapp.y + 3); await bild();
    const scen = A.scenNamn;
    await new Promise((r) => setTimeout(r, 400)); await bild();
    // alla sidor: korten på varje sida, sedan > tills vi är tillbaka på första sidan (fyra kort per sida)
    const sidan = () => Object.keys(window.__U.mark).filter((n) => /^flerspel-\d+$/.test(n)).map((n) => n.slice(9));
    const spel = [], ryms = [];
    for (let s = 0; s < 10; s++) {
      for (const k in window.__U.mark) if (/^flerspel-\d+$/.test(k)) delete window.__U.mark[k];
      await bild();
      const ids = sidan(); if (spel.includes(ids[0])) break;
      spel.push(...ids); ryms.push(...ids.map((id) => window.__U.mark['flerspel-' + id]));
      const nasta = window.__U.mark['flerspel-nasta']; if (!nasta) break;
      UI.pekareNer(nasta.x + 3, nasta.y + 3); UI.pekareUpp(nasta.x + 3, nasta.y + 3); await bild();
    }
    for (const k in window.__U.mark) if (/^flerspel-/.test(k)) delete window.__U.mark[k];
    await bild();
    const B = await import('/js/core/betyg.js');
    const ikoner = await Promise.all(spel.map((id) => new Promise((res) => { const i = new Image(); i.onload = () => res(i.naturalWidth === 40); i.onerror = () => res(false); i.src = `icons/flerspel/${id}.png`; })));
    const kort = ryms;   // korten ryms i bredd
    const m = window.__U.mark['flerspel-oppna-' + spel[0]];
    UI.pekareNer(m.x + 3, m.y + 3); UI.pekareUpp(m.x + 3, m.y + 3); await bild();
    const t = window.__U.mark['flerspel-tillbaka']; UI.pekareNer(t.x + 3, t.y + 3); UI.pekareUpp(t.x + 3, t.y + 3); await bild();
    return { scen, spel, ikoner, oppnat: window.__oppnat, tillbaka: A.scenNamn, ryms: kort.every((k) => k && k.x >= 0 && k.x + k.w <= 384), betygLank: B.betygsattLank(), miss: [...(window.__i18nMiss || [])].filter((k) => /SPEL|TILLBAKA/.test(k)) };
  });
  const n = `${lang}/${app}`;
  if (r.fel) { koll(`flerspel ${n}`, false, r.fel); await ctx.close(); continue; }
  koll(`flerspel ${n}: knappen öppnar rutan`, r.scen === 'flerspel');
  koll(`flerspel ${n}: rätt spel (appen själv aldrig)`, JSON.stringify(r.spel) === JSON.stringify(vantade), r.spel.join(','));
  koll(`flerspel ${n}: ikonerna finns lokalt (40×40)`, r.ikoner.every(Boolean));
  koll(`flerspel ${n}: trycket öppnar App Store med kampanjkod`, r.oppnat.length === 1 && new RegExp(`^https://apps\\.apple\\.com/app/id${vantade[0]}\\?pt=129555837&ct=${app === 'konsol' ? 'consoleempire' : 'smartphoneempire'}-flerspel&mt=8$`).test(r.oppnat[0]), r.oppnat[0]);
  koll(`flerspel ${n}: TILLBAKA till startskärmen, korten ryms`, r.tillbaka === 'start' && r.ryms);
  koll(`flerspel ${n}: BETYGSÄTT öppnar appens egen sida (write-review)`, r.betygLank === `https://apps.apple.com/app/id${app === 'konsol' ? '6839358453' : '6839119728'}?action=write-review`, r.betygLank);
  koll(`flerspel ${n}: inga sidfel`, !sidfel.length, sidfel[0] || '');
  if (lang === 'de') { await p.evaluate(async () => { window.__A.go('flerspel'); await new Promise((r) => setTimeout(r, 500)); }); fs.mkdirSync(path.join(root, 'tools', 'out'), { recursive: true }); await p.screenshot({ path: path.join(root, 'tools', 'out', 'flerspel-de.png') }); }
  await ctx.close();
}

// ---- 4: djuplänkar ----
{
  const { p, ctx, sidfel } = await sida('?test&applage=telefon');
  const r = await p.evaluate(async () => {
    const bild = async (n = 3) => { for (let q = 0; q < n; q++) await new Promise((r) => requestAnimationFrame(r)); };
    const A = window.__A, D = await import('/js/core/djuplank.js'), Spara = await import('/js/core/spara.js'), sim = await import('/js/sim/spel.js'), pers = await import('/js/sim/personal.js');
    const ut = {};
    A.G = null; A.go('start');
    ut.okand = D.djuplankOppna(A, 'smartphoneempire://finnsinte');
    // ett sparat bolag (testläget sparar inte via A.spara – spara direkt)
    const G = sim.nyttSpel({ namn: 'LANKBOLAGET', seed: 4, lage: 'telefon' }); pers.startKandidater(G); G.handledning.av = true; Spara.spara(G);
    ut.jul = D.djuplankOppna(A, 'smartphoneempire://julhandel'); await bild();
    ut.julScen = A.scenNamn; ut.bolag = A.G?.bolag?.namn || A.G?.namn;
    ut.fler = D.djuplankOppna(A, 'consoleempire://flerspel'); await bild(); ut.flerScen = A.scenNamn;
    ut.forsk = D.djuplankOppna(A, 'smartphoneempire://forskning'); await bild(); ut.forskScen = A.scenNamn;
    return ut;
  });
  koll('djuplänk: okänd länk gör ingenting', r.okand === null);
  koll('djuplänk: julhandel → designern i senaste bolaget', r.jul === 'design' && r.julScen === 'design', JSON.stringify(r));
  koll('djuplänk: flerspel och forskning', r.flerScen === 'flerspel' && r.forskScen === 'forskning');
  koll('djuplänk: inga sidfel', !sidfel.length, sidfel[0] || '');
  await ctx.close();
}
{
  // på webben: ?lank=design utan bolag → startskärmen (inget går sönder)
  const { p, ctx, sidfel } = await sida('?test&lank=design', () => { try { localStorage.clear(); } catch { /* ok */ } });
  await p.waitForTimeout(1500);
  const scen = await p.evaluate(() => window.__A.scenNamn);
  koll('djuplänk ?lank=design utan bolag → startskärmen', scen === 'start' && !sidfel.length, scen + (sidfel[0] || ''));
  await ctx.close();
}

// ---- 5: webbens App Store-knapp ----
{
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  koll('webben: Smart App Banner (apple-itunes-app 6839119728)', /<meta name="apple-itunes-app" content="app-id=6839119728">/.test(html));
  const { p, ctx, sidfel } = await sida('?lang=en');   // utan ?test: som en besökare
  const r = await p.evaluate(async () => {
    const a = document.getElementById('appstore'), syns = () => !!a && getComputedStyle(a).display !== 'none';
    const ut = { start: syns(), text: a?.textContent, href: a?.href };
    window.__A.go('flerspel'); ut.annan = syns(); window.__A.go('start'); ut.igen = syns();
    return ut;
  });
  koll('webben: «Download on the App Store» syns på startskärmen', r.start && r.text === 'Download on the App Store' && /id6839119728\?pt=129555837&ct=mobilfabriken-webb&mt=8/.test(r.href), JSON.stringify(r));
  koll('webben: knappen göms utanför startskärmen', r.annan === false && r.igen === true);
  koll('webben: inga sidfel', !sidfel.length, sidfel[0] || '');
  await ctx.close();
}
await b.close(); srv.close();
console.log(fel.length ? `✗ aso-test: ${fel.length} fel (${fel.join(' · ')})` : `✓ aso-test: ${ok.length} kontroller`);
process.exit(fel.length ? 1 : 0);
