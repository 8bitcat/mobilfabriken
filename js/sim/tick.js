// Dag-ticken – allt som händer under en speldag, i den här ordningen:
//  1 dag++ · 2 världshändelser · 3 forskning · 4 FP-inkomst · 5 löner · 6 bygget · 7–9 partier, försäljning, veckoslut
//  10 rivaler · 11 moral · 12 den 1:a (månadsrapport, kandidater, låneränta) · 13 nyår · 14 mål · 15 nödlån
//  Konsolspelet: efter försäljningen (9b) rivalkonsoler, spelen, egna spel och studiornas förfrågningar (sim/konsol.js).
import { arAv, forstaIManaden, nyarsdag, kr, dec, manadText } from './bas.js';
import { betala, intakt, signal, nyhet, lana, NODLAN, SALJ_AR, startDag, startAr, arKonsolSpel, verktygN } from './spel.js';
import { T_PASS_KR_PER_KUND } from '../data/varld.js';
import { konsolDag } from './konsol.js';
import { egetSpelAv, titelNod, nyttRivalId } from '../data/konsol-varld.js';
import { handelserDag, rivalerDag, snitt, rimligtPris, butikHyra } from './marknad.js';
import { dagligForskning } from './forskning.js';
import { dagligaFP, lonPerManad, dagligMoral, manadsKandidater } from './personal.js';
import { dagligtBygge, dagligForsaljning } from './projekt.js';
import { kollaMal, kollaUtmarkelser } from './mal.js';
import { framtidDag } from './framtid.js';
import { kollaUtmaning } from './utmaning.js';
import { $t } from '../core/i18n.js';

export { NODLAN };
const NODLAN_KORT = 30;   // NÖDLÅN-kortet (helskärm + paus) högst var 30:e dag – däremellan räcker en toast

export function dagTick(G) {
  if (!lagade.has(G)) lagaSpel(G);
  G.dag++;
  handelserDag(G);
  dagligForskning(G);
  dagligaFP(G);
  if (G.personal.length) betala(G, lonPerManad(G) / 30, 'loner');
  if (G.butiker?.length) betala(G, butikHyra(G) / 30, 'butiker');   // 🏬 s6: butikernas hyra
  dagligtBygge(G);
  dagligForsaljning(G);
  if (G.k) konsolDag(G, forstaIManaden(G.dag), nyarsdag(G.dag));
  framtidDag(G);   // 🚀 kapitel 2: framtidens rivaler (sim/framtid.js)
  rivalerDag(G);
  dagligMoral(G);
  if (forstaIManaden(G.dag)) manad(G);
  if (nyarsdag(G.dag)) nyar(G);
  kollaMal(G);
  kollaUtmarkelser(G);
  kollaUtmaning(G);
  if (G.dag % 7 === 0) { G.stat.kassa.push([G.dag, Math.round(G.bolag.kassa)]); if (G.stat.kassa.length > 1100) G.stat.kassa.shift(); }
  if (G.bolag.kassa < 0) nodlan(G);
}

// Nödlånet: kassa < 0 → banken lånar ut 500 000 kr (flera på en gång om det behövs, så att kassan blir plus).
// Första gången och sedan högst var 30:e dag kommer kortet med paus och förklaring; annars en toast.
function nodlan(G) {
  const belopp = Math.ceil(-G.bolag.kassa / NODLAN) * NODLAN;
  lana(G, belopp);
  const forra = G.flaggor.nodlanDag;
  if (forra == null || G.dag - forra >= NODLAN_KORT) {
    G.flaggor.nodlanDag = G.dag;
    const lon = lonPerManad(G);
    const konsol = arKonsolSpel(G);
    const varfor = lon ? (konsol ? $t`LÖNERNA ÄR ${kr(lon)} I MÅNADEN. SÄLJ FLER KONSOLER ELLER HA FÄRRE ANSTÄLLDA.` : $t`LÖNERNA ÄR ${kr(lon)} I MÅNADEN. SÄLJ FLER TELEFONER ELLER HA FÄRRE ANSTÄLLDA.`)
      : (konsol ? $t('SÄLJ FLER KONSOLER.') : $t('SÄLJ FLER TELEFONER.'));
    signal(G, 'stor', { rubrik: $t('NÖDLÅN'), text: $t`KASSAN TOG SLUT. BANKEN LÅNADE ER ${kr(belopp)} (10 % RÄNTA OM ÅRET). ${varfor} BETALA TILLBAKA I BOLAGET NÄR DET GÅR BÄTTRE.`, paus: true });
  } else signal(G, 'toast', { text: $t`NYTT NÖDLÅN +${kr(belopp, true)} · LÅN TOTALT ${kr(G.lan, true)}`, farg: 'rod' });
}

// Lagar sparningar från 0.1.x där ett negativt rimligt pris gav NaN (JSON sparar NaN som null) i lager,
// sålda och veckorna. Körs en gång per laddat spel (första dagen); Spara.ladda får gärna anropa den direkt.
// Lager + sålda = tillverkade gäller alltid, så det som saknas räknas fram ur det andra. Saknas båda räknas
// veckorna som gick att läsa som sålda och resten som lager – under NaN-veckorna kom inga pengar in.
const lagade = new WeakSet();
export function lagaSpel(G) {
  if (!G || lagade.has(G)) return G;
  lagade.add(G);
  const ok = Number.isFinite, tal = (v) => (ok(v) ? Math.max(0, v) : 0);
  let summa = 0;
  for (const p of G.produkter || []) {
    for (const k of ['missade', 'veckaNu', 'forraVeckan', 'tillverkade']) p[k] = tal(p[k]);
    p.veckor = Array.isArray(p.veckor) ? p.veckor.map(tal) : [];
    if (!ok(p.salda) || !ok(p.lager)) {
      if (ok(p.lager)) p.salda = p.tillverkade - p.lager;
      else if (ok(p.salda)) p.lager = p.aktiv ? p.tillverkade - p.salda : 0;
      else { p.salda = Math.min(p.tillverkade, p.veckor.reduce((a, b) => a + b, 0)); p.lager = p.aktiv ? p.tillverkade - p.salda : 0; }
    }
    p.salda = tal(p.salda); p.lager = tal(p.lager);
    if (!ok(p.intakt)) p.intakt = p.salda * (p.pris || 0);
    // rimligt pris vid lanseringen (taket i andraPris) – nu med enhetens prisfaktor
    if (p.design && Number.isFinite(p.betyg)) p.rimligt = Math.round(rimligtPris(p.lanseradDag, p.betyg, p.design.enhet));
    summa += p.salda;
  }
  if (G.bolag && !(Number.isFinite(G.bolag.totaltSalda) && G.bolag.totaltSalda >= summa)) G.bolag.totaltSalda = summa;
  // 0.4.0: speltitlarna forskas fram. Titlar som bolaget redan gjort (eller lagt i lådan) räknas som forskade.
  if (G.k && G.forskning) {
    const gjorda = [...(G.k.spel || []).filter((s) => s.egen).map((s) => s.egetId), ...(G.projekt || []).map((p) => p.design?.packin?.id), ...(G.produkter || []).map((p) => p.design?.packin?.id)];
    for (const id of gjorda) { const e = id && egetSpelAv(id); if (e?.fp && !G.forskning.klara.includes(titelNod(id))) G.forskning.klara.push(titelNod(id)); }
  }
  // 🚀 0.24.0: ett bolag som redan är förbi 2026 får kapitel 2 lika många år senare (sim/konsolkap2.js)
  if (G.k && G.k.kap2 == null) G.k.kap2 = Math.max(0, arAv(G.dag) - 2026);
  // 2026-12-12: rivalkonsolerna fick egna namn och nya id (App Review 2.3.10)
  for (const r of G.k?.rivaler || []) { const ny = nyttRivalId(r.id); if (ny) r.id = ny; }
  return G;
}

function manad(G) {
  manadsKandidater(G);
  // FÖRETAGET → TJÄNSTER (0.8.0): appbutiken m.fl. ger en intäkt varje månad från kunderna, alltså de telefoner som
  // sålts av modellerna som säljs nu
  const pass = arKonsolSpel(G) ? 0 : verktygN(G, 'pass');
  if (pass) { const kunder = G.produkter.filter((p) => p.aktiv && p.design.linje !== 'konsol').reduce((s, p) => s + (p.salda || 0), 0), belopp = Math.round(kunder * T_PASS_KR_PER_KUND * pass); if (belopp > 0) intakt(G, belopp, 'forsaljning'); }
  if (G.lan > 0) betala(G, G.lan * 0.1 / 12, 'ranta');
  // månadsrapport (förra månaden)
  const a = arAv(G.dag - 1), s = G.stat.ar[a] || { intakt: 0, kostnad: 0 };
  const forra = G.stat.manad || { intakt: 0, kostnad: 0 };
  const m = { intakt: s.intakt - (forra.ar === a ? forra.intakt : 0), kostnad: s.kostnad - (forra.ar === a ? forra.kostnad : 0) };
  G.stat.manad = { ar: a, intakt: s.intakt, kostnad: s.kostnad };
  // 0.13.0 (apprapporten m14): ett minus den månad en ny modells fabrik betalades får en rad som förklarar det –
  // fabriken betalas en gång, och försäljningen tar igen det
  const res = m.intakt - m.kostnad;
  const fabrik = res < 0 ? G.produkter.filter((p) => p.lanseradDag > G.dag - 32 && p.lanseradDag <= G.dag).reduce((sum, p) => sum + (p.kostnader?.fabrik || 0), 0) : 0;
  const forklaring = fabrik > 0 && fabrik >= -res * 0.5 ? $t`FABRIKEN (${kr(fabrik)}) BETALAS EN GÅNG. FÖRSÄLJNINGEN TAR IGEN DET.` : undefined;
  if (G.dag > startDag(G) + 1 && (m.intakt || m.kostnad)) signal(G, 'toast', { text: `${manadText(G.dag - 1)}: ${res >= 0 ? '+' : ''}${kr(res)}`, farg: m.intakt >= m.kostnad ? 'gron' : 'rod', ljud: 'mynt', forklaring });
  // 💰 p4 (0.14.0): första månaden med minus föreslår butiken INVESTERARE – en gång per bolag (bara där butiken finns).
  // Inte den månad minuset bara är den nya fabriken: då går det bra för bolaget och raden ovan förklarar det.
  if (G.dag > startDag(G) + 1 && res < 0 && !forklaring && !G.flaggor.erbjudInv) { G.flaggor.erbjudInv = true; signal(G, 'brist', { vad: 'manad' }); }
}

function nyar(G) {
  const a = arAv(G.dag) - 1, s = G.stat.ar[a] || { intakt: 0, kostnad: 0 };
  const basta = [...G.produkter].filter((p) => arAv(p.lanseradDag) === a).sort((x, y) => y.betyg - x.betyg)[0];
  // 1 jan 2027 (tills Slutgalan finns): rapporten säger att bolaget nu går att sälja
  const salj = a + 1 === SALJ_AR;
  G.flaggor.nyarsrapport = { ar: a, intakt: s.intakt, kostnad: s.kostnad, vinst: s.intakt - s.kostnad, basta: basta ? { namn: basta.namn, betyg: basta.betyg } : null, snitt: snitt(G.dag, arKonsolSpel(G) ? 'konsol' : 'telefon'), salj };
  nyhet(G, 'VÄRLD', $t`GOTT NYTT ${a + 1}! KRITIKERNA HÖJER KRAVEN – SNITTET ÄR NU ${dec(snitt(G.dag, arKonsolSpel(G) ? 'konsol' : 'telefon'))}.`);
  if (salj) nyhet(G, 'DU', $t`${SALJ_AR - startAr(G)} ÅR I BRANSCHEN! NU KAN DU SÄLJA ${G.bolag.namn} (BOLAGET > SÄLJ BOLAGET) ELLER SPELA VIDARE.`);
  // 🚀 s5 (0.14.0): efter 2026 fortsätter spelet med påhittad teknik (data/delar.js) – fram till 2035
  if (salj && !arKonsolSpel(G)) { nyhet(G, 'VÄRLD', $t('FRAMTIDEN ÄR HÄR! LABBET KAN NU FORSKA FRAM PÅHITTAD TEKNIK: RULLBARA SKÄRMAR, 6G, KVANTCHIP …')); signal(G, 'banner', { text: $t('FRAMTIDEN 2027–2035: NY TEKNIK I FORSKNINGEN'), farg: 'lila' }); }
  signal(G, 'nyar', { ar: a + 1, paus: true });
}

// kör n dagar i ett svep (tester och "hoppa fram")
export function koraDagar(G, n) { for (let i = 0; i < n; i++) dagTick(G); }
