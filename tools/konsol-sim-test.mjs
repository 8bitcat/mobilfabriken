// Provkör konsolspelet i Node (docs/KONSOLPLAN.md): första konsolen 1982 med PANG! i lådan, studiornas första
// förfrågningar, ett avtal, ett eget spel och telefonavdelningen 2007.
//   node tools/konsol-sim-test.mjs   → skriver siffrorna och slutar med ✓/✗-rad
import { nyttSpel } from '../js/sim/spel.js';
import { placera } from '../js/sim/kontor.js';
import { startKandidater, anstall } from '../js/sim/personal.js';
import { nyDesign, styckkostnad, betyg as betygAv, kvalitetsMal } from '../js/sim/design.js';
import { startaUtveckling, lansera, lanseringsKalkyl, modellVinst, kampanjer, fabriksPris } from '../js/sim/projekt.js';
import { starta, status, synligaNoder } from '../js/sim/forskning.js';
import { dagTick } from '../js/sim/tick.js';
import { kSnitt, rimligtPris, bibliotek, kVeckoEfterfragan } from '../js/sim/marknad.js';
import { svara, startaEgetSpel, egnaSpelLediga, installeradBas, studioKrav, ledigaSpel, egetPagar, serieFans, remasterLediga, arkadLediga, stallUt, arkadPerDag, arkadMaskiner, taBortMaskin, ARKAD_PLATSER, retroLediga, retroKalkyl, slappRetro, egnaKonsoler, studioKontakt, slimMojlig, gorSlim, SLIM_ALDER, SLIM_DAGAR, galaResultat, natMojlig, startaNat, massaLegend, varvaLegend, legender, tillbehorFor, TILLBEHOR_GENRE } from '../js/sim/konsol.js';
import { egetSpelAv } from '../js/data/konsol-varld.js';
import { NOD, K_NODER, NODER } from '../js/data/noder.js';
import { kr, dec, datumText, dagForAr, arAv } from '../js/sim/bas.js';

const fel = [];
const ok = (villkor, text) => { console.log((villkor ? '  ✓ ' : '  ✗ ') + text); if (!villkor) fel.push(text); };
const medel = (lista, f) => lista.reduce((s, r) => s + f(r), 0) / lista.length;

// ---------- första konsolen (30 slumpfrön) ----------
const res = [];
for (let seed = 1; seed <= 30; seed++) {
  const G = nyttSpel({ namn: 'Pixelbox AB', seed, lage: 'konsol' });
  startKandidater(G);
  const roller = G.kandidater.slice(0, 2).map((k) => k.roll).join('+');
  placera(G, { typ: 'bord', i: 0 }, 'fallbord'); placera(G, { typ: 'bord', i: 1 }, 'fallbord');
  anstall(G, G.kandidater[0].id); anstall(G, G.kandidater[0].id);
  const d = nyDesign(G, null, 'konsol'); d.namn = 'Pixelbox 1';
  const styck = styckkostnad(G, d);
  const st = startaUtveckling(G, d);
  const pr = G.projekt[0], hwDagar = pr.dagar;
  let ljudDag = null, swDagar = null;
  while (G.projekt[0].status !== 'klar') {
    dagTick(G);
    if (ljudDag == null && starta(G, 'kdel-ljud-3kan').ok) ljudDag = G.dag;
    if (swDagar == null && pr.fas === 'mjukvara') swDagar = pr.spelDagar;
    if (G.dag > G.startDag + 200) break;
  }
  const k = lanseringsKalkyl(G, pr.id, 'ingen');
  const lan = lansera(G, pr.id, 'ingen');
  const p = lan.produkt, lansDag = G.dag;
  // 26 veckor: svara JA på varje förfrågan
  let forfr = 0, avtal = 0;
  for (let i = 0; i < 7 * 26; i++) {
    dagTick(G);
    for (const f of [...G.k.forfragningar]) { forfr++; if (svara(G, f.id, 'ja').ok) avtal++; }
  }
  res.push({ seed, roller, st, styck, hwDagar, swDagar, betyg: p.betyg, packin: p.packin?.stj, buggar: p.buggar, forsta: k.forstaVeckan, fabrik: k.fabrik, parti: k.parti,
    salda26: p.salda, inst: p.installerade, vinst: modellVinst(p), kassa: G.bolag.kassa, forfr, avtal, spel: G.k.spel.length, ute: G.k.spel.filter((s) => s.status === 'ute').length,
    bib: bibliotek(G, p), lansDag, ljud: G.forskning.klara.includes('kdel-ljud-3kan'), mal: G.mal.klara.length, v1: p.veckor[0], v26: p.veckor[25], G, p });
}
const r0 = res[0];
console.log('Första konsolen 1982 (30 slumpfrön):');
console.log(`  roller ${r0.roller} · styckkostnad ${r0.styck} kr · hårdvara ${r0.hwDagar} dagar + PANG! ${r0.swDagar} dagar · lansering ${datumText(r0.lansDag)}`);
console.log(`  fabrik + parti ${kr(r0.fabrik + r0.parti)} · snitt 1982 ${dec(kSnitt(r0.lansDag), 2)} · rimligt pris ${kr(rimligtPris(r0.lansDag, r0.betyg, 'hem'))}`);
console.log(`  betyg medel ${dec(medel(res, (r) => r.betyg), 2)} (min ${Math.min(...res.map((r) => r.betyg))}, max ${Math.max(...res.map((r) => r.betyg))}) · PANG! ${dec(medel(res, (r) => r.packin), 1)} ★ · buggar ${dec(medel(res, (r) => r.buggar))}`);
console.log(`  prognos vecka 1 ${dec(medel(res, (r) => r.forsta))} · sålda vecka 1 ${dec(medel(res, (r) => r.v1 || 0))} · vecka 26 ${dec(medel(res, (r) => r.v26 || 0))} · 26 veckor ${dec(medel(res, (r) => r.salda26), 0)} · ägare ${dec(medel(res, (r) => r.inst), 0)}`);
console.log(`  förfrågningar ${dec(medel(res, (r) => r.forfr), 1)} · avtal ${dec(medel(res, (r) => r.avtal), 1)} · spel ute ${dec(medel(res, (r) => r.ute), 1)} · bibliotek ×${dec(medel(res, (r) => r.bib), 2)}`);
console.log(`  modellvinst ${kr(medel(res, (r) => r.vinst))} · kassa ${kr(medel(res, (r) => r.kassa))} · mål klara ${dec(medel(res, (r) => r.mal), 1)}`);
ok(r0.roller === 'forskare+spelutvecklare', 'Vera (forskare) och Lykke (spelutvecklare) söker jobb 1982');
ok(res.every((r) => r.st.ok), 'konsolbygget startar');
ok(r0.styck > 450 && r0.styck < 750, `styckkostnad ${r0.styck} kr (≈ telefonens 660)`);
ok(res.every((r) => r.swDagar > 0 && r.packin >= 1), 'PANG! görs efter hårdvaran och följer med i lådan');
// 0.4.0: buggjakten lagar buggarna före lanseringen och bygget är längre (fler blå prickar) – konsolen blir bättre än förr
ok(medel(res, (r) => r.betyg) - kSnitt(r0.lansDag) > 0.2 && medel(res, (r) => r.betyg) - kSnitt(r0.lansDag) < 2.4, 'första konsolen hamnar över 1982 års snitt');
ok(medel(res, (r) => r.forsta) > 8 && medel(res, (r) => r.forsta) < 40, 'första veckan 8–40 köpare');
ok(medel(res, (r) => r.forfr) >= 1, 'studios hör av sig första halvåret');
// 0.4.0: allt går långsammare – studiospelen hinner inte släppas första halvåret, men avtalen kommer
ok(medel(res, (r) => r.avtal) >= 1 && medel(res, (r) => r.ute) >= 1, 'studios gör avtal första halvåret (spelen släpps senare)');
ok(medel(res, (r) => r.kassa) > 1_500_000, 'kassan håller ett halvår efter lanseringen');
ok(res.every((r) => r.ljud), 'TRE KANALER hinner forskas');
ok(res.every((r) => Number.isFinite(r.p.salda) && Number.isFinite(r.G.bolag.kassa)), 'inga NaN');

// ---------- krav, egna spel och avtal ----------
{
  const G = r0.G;
  const k5 = studioKrav(G, 5, 'svamp'), k3 = studioKrav(G, 3, 'namko');
  console.log(`  studiokrav 1982: ★★★ ${dec(k3.betyg)} + ${k3.bas} ägare · ★★★★★ ${dec(k5.betyg)} + ${k5.bas} ägare · lediga spel: ${ledigaSpel(G).map((s) => s.titel).join(', ') || '–'}`);
  ok(!G.k.spel.some((s) => s.stj >= 5), 'inget ★★★★★-spel till en nystartad konsol');
  // eget spel: RYMDSKYTTEN (1982) – PANG! ligger redan i lådan
  const egna = egnaSpelLediga(G).map((e) => e.id);
  const r = startaEgetSpel(G, egna[0], r0.p.id);
  ok(r.ok, `eget spel startar (${egna[0]})`);
  let n = 0; while (egetPagar(G) && n++ < 400) dagTick(G);
  const eget = G.k.spel.find((s) => s.egen && !s.packin);
  ok(eget && eget.status === 'ute' && eget.stj >= 1, `${eget?.titel} släpps med ${eget?.stj} ★ efter ${n} dagar`);
}

// ---------- telefonerna är låsta tills TELEFONAVDELNINGEN ----------
{
  const G = nyttSpel({ seed: 3, lage: 'konsol' });
  ok(status(G, NOD['funk-gps']) === 'last' && !starta(G, 'funk-gps').ok, 'telefonnoderna är låsta 1982');
  ok(synligaNoder(G).length === K_NODER.length + NODER.filter((n) => n.kat !== 'foretaget').length && K_NODER.length >= 190, `konsolspelet visar ${K_NODER.length} konsolnoder + telefonnoderna utom FÖRETAGET (0.8.0)`);
  ok(!startaUtveckling(G, nyDesign(G)).ok, 'ingen telefon utan telefonavdelningen');
  G.dag = dagForAr(2007) + 10; G.bolag.fp = 5000; G.bolag.kassa = 50_000_000;
  G.forskning.klara.push('kenhet-ficka', 'kfunk-pekskarm', 'kfunk-wifi', 'kfunk-bakat', 'kfunk-tradlos');
  const s = starta(G, 'k-mobil');
  ok(s.ok, 'TELEFONAVDELNINGEN går att forska 2007 (' + (s.fel || 'ok') + ')');
  for (let i = 0; i < 120 && !G.flaggor.mobil; i++) dagTick(G);
  ok(G.flaggor.mobil && G.marknad.rivaler.length === 9, 'telefonavdelningen öppnar och telefonrivalerna dyker upp');
  ok(status(G, NOD['funk-gps']) === 'redo', 'GPS går att forska när avdelningen är öppen');
  const T = nyttSpel({ seed: 3 });
  ok(!T.k && !T.lage && T.dag === 0 && T.marknad.rivaler.length === 9, 'snabbstarten 2007 är som förut');
  ok(synligaNoder(T).length === NODER.length && status(T, NOD['kdel-cpu-8bit3']) === 'last', 'snabbstarten ser bara telefonnoderna');
}

// ---------- marknaden över tid ----------
{
  const G = nyttSpel({ seed: 5, lage: 'konsol' });
  const rader = [];
  for (const ar of [1982, 1990, 2000, 2006, 2015, 2026]) {
    G.dag = dagForAr(ar) + 100;
    const d = nyDesign(G, null, 'konsol');
    rader.push(`${ar}: snitt ${dec(kSnitt(G.dag), 2)} · rimligt ${kr(rimligtPris(G.dag, kSnitt(G.dag), 'hem'))} · fabrik ${kr(fabriksPris(G, d))} · reklam ${kampanjer(G, d).map((k) => k.id + ' ' + kr(k.pris, true)).join(', ')}`);
  }
  console.log('  ' + rader.join('\n  '));
  ok(kampanjer(G, nyDesign(G, null, 'konsol')).some((k) => k.id === 'natet'), 'nätannonser finns 2026');
}

// ---------- spelserier och remasters (0.6.0) ----------
{
  const G = nyttSpel({ namn: 'SERIE AB', seed: 3, lage: 'konsol' });
  G.dag = dagForAr(1995);
  const falsk = (egetId, stj, slappAr) => ({ id: 'egen-t' + egetId, egetId, titel: egetSpelAv(egetId).titel, egen: true, stj, status: 'ute', slappDag: dagForAr(slappAr), salda: 0, intakt: 0, veckor: [] });
  G.k.spel.push(falsk('pixelhopparen', 4, 1987));
  ok(!!serieFans(G, egetSpelAv('pixelhopparen2')), 'uppföljaren PIXELHOPPAREN 2 har fans efter en ★★★★-etta');
  ok(!serieFans(G, egetSpelAv('kubvarlden')), 'KUBLANDET 3D (en ny serie) har inga fans');
  G.k.spel.push(falsk('grodhoppet', 2, 1984));
  ok(!serieFans(G, egetSpelAv('grodficka')), 'ett ★★-spel ger inga fans');
  ok(remasterLediga(G).length === 0, 'ingen remaster utan den egna spelmotorn');
  G.forskning.klara.push('kverk-egenmotor');
  const R = remasterLediga(G);
  ok(R.length === 1 && R[0].remasterAv === 'pixelhopparen', `remaster av en ★★★★-hit som är 8 år gammal (${R.map((x) => x.titel).join(', ')})`);
  // 🕹 arkadhallen (Carls val 17 dec, rapporten s5): egna spel som arkadmaskiner 1982–1995
  G.dag = dagForAr(1988); G.bolag.kassa = 5e6;
  const lediga = arkadLediga(G);
  ok(lediga.length >= 2, `egna spel som är ute kan ställas ut (${lediga.length})`);
  const fore = G.bolag.kassa;
  ok(stallUt(G, lediga[0].id).ok && G.bolag.kassa < fore, 'STÄLL UT kostar och ger en maskin');
  ok(!arkadLediga(G).some((x) => x.id === lediga[0].id), 'samma spel kan inte stå i två maskiner');
  const m = arkadMaskiner(G)[0], forst = arkadPerDag(G, m);
  ok(forst > 0, `maskinen ger mynt varje dag (${kr(forst)})`);
  G.dag += 400; ok(arkadPerDag(G, m) < forst, 'en gammal maskin drar mindre folk');
  G.dag = dagForAr(1997); ok(arkadPerDag(G, m) < forst * 0.2, 'efter arkaderan tjänar den nästan inget');
  ok(!stallUt(G, lediga[1].id).ok, 'efter 1995 går det inte att ställa ut nya');
  ok(taBortMaskin(G, m.spel).ok && arkadMaskiner(G).length === 0, 'TA BORT plockar bort maskinen');
  ok(ARKAD_PLATSER === 6, 'hallen har sex platser');
  // 📼 retroutgåvan (Carls val 17 dec, rapporten s6): från 2016 en mini av en konsol som är minst 15 år gammal
  G.dag = dagForAr(2015); ok(retroLediga(G).length === 0, 'ingen retroutgåva före 2016');
  G.dag = dagForAr(2016) + 10; G.bolag.kassa = 5e7;
  G.produkter.push({ id: 'tretro', namn: 'TESTBOX', design: { linje: 'konsol' }, lanseradDag: dagForAr(1990), salda: 20000, betyg: 8, aktiv: false, installerade: 0 });
  for (const [e, stj] of [['pixelhopparen', 4], ['grodhoppet', 3]]) G.k.spel.push({ ...falsk(e, stj, 1991), id: 'retro-' + e, konsol: 'tretro' });
  const RL = retroLediga(G);
  ok(RL.length > 0, `en gammal konsol kan bli en mini (${RL.map((p) => p.namn).join(', ')})`);
  const rp = RL[0], RK = retroKalkyl(G, rp);
  ok(RK.spel.length > 0 && RK.kopare > 0, `minin får klassiker inbyggda och köpare (${RK.spel.length} spel, ${RK.kopare} köpare)`);
  ok(slappRetro(G, rp.id).ok && !!rp.retro, 'SLÄPP MINI ger en retroutgåva');
  ok(!retroLediga(G).some((p) => p.id === rp.id), 'samma konsol får bara en mini');
  for (let i = 0; i < 400; i++) dagTick(G);
  ok(Math.abs(rp.retro.salda - RK.kopare) <= Math.max(3, RK.kopare * 0.15), `minin säljer ungefär till köparna på ett år (${rp.retro.salda} av ${RK.kopare})`);
  // 🤝 Studiokontakt (köpet, rapporten p4): en kontakt och halva tiden kvar på det egna spelet
  G.k.spel.push({ id: 'egen-tk', egetId: 'kontakt-test', titel: 'TESTSPELET', egen: true, stj: 1, status: 'utvecklas', dagNu: 10, dagar: 50, kval: 0, mal: 6, salda: 0, intakt: 0, veckor: [] });
  const k0 = G.k.kontakt || 0, txt = studioKontakt(G), es = G.k.spel.find((x) => x.id === 'egen-tk');
  ok(G.k.kontakt === k0 + 1 && es.dagar === 30 && /TESTSPELET/.test(txt), `STUDIOKONTAKT ger en kontakt och halva tiden kvar (${es.dagar} dagar, «${txt}»)`);
  es.status = 'ute';
}

// ---------- andra rapporten: slim, gala, nättjänst, legender, tillbehör (0.18.0) ----------
{
  const G = res[1].G, p = res[1].p;
  G.bolag.kassa = 1e9;
  // 📦 slim (s101)
  ok(!slimMojlig(G, p) || G.dag - p.lanseradDag >= SLIM_ALDER, 'slim går inte förrän konsolen är ett år');
  while (G.dag - p.lanseradDag < SLIM_ALDER) dagTick(G);
  p.aktiv = true;
  const styck0 = p.styck, pris0 = p.pris;
  ok(slimMojlig(G, p) && gorSlim(G, p.id).ok && !!p.slim, 'GÖR EN SLIM-MODELL startar bygget efter ett år');
  ok(!slimMojlig(G, p), 'bara en slim per konsol');
  for (let i = 0; i <= SLIM_DAGAR; i++) dagTick(G);
  ok(p.slim.klar && p.styck < styck0 && p.pris < pris0, `slim är ute efter ${SLIM_DAGAR} dagar: billigare (${styck0} → ${p.styck}) och lägre pris (${pris0} → ${p.pris})`);
  // 🏆 gala (s102)
  const gr = galaResultat(G, arAv(p.lanseradDag));
  ok(gr.med && !!gr.konsol, `galan för lanseringsåret har en Årets konsol (${gr.konsol?.namn}, du: ${gr.konsol?.du})`);
  // 🌐 nättjänsten (s104)
  ok(!natMojlig(G), 'ingen nättjänst före 2002');
  G.dag = dagForAr(2002) + 20; p.aktiv = true;
  ok(natMojlig(G) && startaNat(G).ok && !!G.k.nat, 'STARTA NÄTTJÄNST går från 2002');
  ok(!natMojlig(G), 'bara en nättjänst');
  const kassaN = G.bolag.kassa;
  for (let i = 0; i < 70; i++) dagTick(G);
  ok(G.k.nat.spelare > 0 && G.k.nat.intakt > 0, `nättjänsten får spelare och månadsintäkt (${G.k.nat.spelare} spelare, ${kr(G.k.nat.intakt)})`);
  // 🌟 legender (s105)
  G.k.legendAr = null; G.k.legendSedd = false;
  const l = massaLegend(G);
  ok(!!l, `en legend står på mässan (${l?.namn})`);
  const v = varvaLegend(G, l.id);
  ok(v.ok ? legender(G).length === 1 : /SPELUTVECKLARE/.test(v.fel), `VÄRVA tar in legenden eller kräver en spelutvecklare (${v.ok ? 'värvad' : v.fel})`);
  ok(!varvaLegend(G, l.id).ok, 'samma legend kan inte värvas två gånger');
  // 🎮 tillbehör (s103)
  const s = { egen: true, egetId: 'pixelhopparen' };
  const genre = egetSpelAv('pixelhopparen').genre;
  const tid = Object.keys(TILLBEHOR_GENRE).find((t) => TILLBEHOR_GENRE[t].includes(genre));
  ok(!tillbehorFor(G, s), 'inget tillbehör utan forskningen');
  if (tid) { G.forskning.klara.push('kverk-' + tid); ok(tillbehorFor(G, s)?.id === tid, `${tid} gör ett ${genre}-spel bättre`); }
}

console.log(fel.length ? `✗ konsol-sim-test: ${fel.length} fel` : '✓ konsol-sim-test: konsolspelet 1982 fungerar');
process.exit(fel.length ? 1 : 0);
