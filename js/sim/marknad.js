// Marknaden: kritikernas snitt, rimligt pris, efterfrågan per vecka, rivalernas nya modeller och världshändelser.
//   Efterfrågan/vecka = BAS(år) × TÄCKNING × ENHET × 2^((betyg − snitt)/2) × (rimligt/pris)^1,5 × RYKTE × BUZZ × DELNING × HÄNDELSER
//   BAS = 100 köpare/vecka 2007, +20 % per år
//   rimligt pris = 1 740 kr × 1,06^år × (1 + 0,25 × (betyg − snitt)) × enhetens prisfaktor (golv 15 %)
//   BUZZ = 0,977^(vecka−1) + hype × 0,90^(vecka−1) (+ viral och prissänkning)
// Kalibrerat mot förlagan: Pixel Phone 1 (6,3 / 2 120 kr) får ~22 köpare första veckan och 71 % buzz vecka 15.
// Konsolerna (docs/KONSOLPLAN.md) har en egen marknad från 1982:
//   BAS = 60 × 1,09^(år − 1982) · rimligt = 1 990 kr × 1,03^(år − 1982) × (1 + 0,25 × (betyg − snitt))
//   snitt = 6,2 → 7,4 (1982 → 2012) · BUZZ klingar av 0,7 % i veckan (en konsol säljer i åratal)
//   × BIBLIOTEK = 0,5 + spelens dragkraft (tak 3): utan spel säljer konsolen hälften
import { RIVALER, ALLA_RIVALER, REGIONER, HANDELSER, BUTIKSSTADER, BUTIKSLAGEN } from '../data/varld.js';
import { nivaAv } from '../data/delar.js';
import { K_HANDELSER } from '../data/konsol-varld.js';
import { enhetAv } from '../data/delar.js';
import { kEnhetAv, kNivaAv } from '../data/konsol.js';
import { arKonsolEnhet } from '../data/linjer.js';
import { arsdel, arAv, dagForAr, dagIAret, slump, slumpInt, klamp, kr, dec, datumAv } from './bas.js';
import { nyhet, signal, betala, arKonsolSpel, prisniva, verktygF } from './spel.js';
import { $t } from '../core/i18n.js';

const tSnitt = (dag) => 6.2 + klamp((arsdel(dag) - 2007) / 13, 0, 1) * 1.0;
export const kSnitt = (dag) => 6.2 + klamp((arsdel(dag) - 1982) / 30, 0, 1) * 1.2;
// linje: 'telefon' (förval) eller 'konsol'
export const snitt = (dag, linje) => (linje === 'konsol' ? kSnitt(dag) : tSnitt(dag));
export const marknadspris = (dag) => 1740 * Math.pow(1.06, Math.max(0, arsdel(dag) - 2007));
// 180 köpare/vecka 2007 (förlagan 100 – Carl 2026-11-25: "vi säljer inte många telefoner, det händer inte alls")
// Köparna (Carl 2026-11-25: "det händer inte alls"): 80 % fler köpare 2007, avtar till 0.2-nivån 2012. Fler köpare hela
// vägen gjorde spelet för rikt (Carl 2026-11-26: "lätt att tjäna pengar … aldrig behövt vänta"): kontoren kom 2–5 år före
// planen. Början har kvar fler köpare, mitten och slutet går som förut.
// Konsolspelets telefonavdelning har kvar 0.3.0-kurvan (180 × 1,2^år): den nya kurvan tog HK ifrån konsolroboten (frö 2).
const BAS_START = 0.8, BAS_SLUT = 2012;
export const T_EFTER = 0.6;
export const bas = (dag, G) => {
  const y = arsdel(dag), tillvaxt = Math.pow(1.2, Math.max(0, y - 2007));
  if (arKonsolSpel(G)) return 180 * tillvaxt;
  // 0.8.0 (Carl: "gör spelet svårare så man tvingas tänka"): från 2009 färre köpare, gradvis ner till T_EFTER 2011
  const svarare = 1 - (1 - T_EFTER) * Math.max(0, Math.min(1, (y - 2009) / 2));
  return 100 * (1 + BAS_START * Math.max(0, Math.min(1, (BAS_SLUT - y) / (BAS_SLUT - 2007)))) * tillvaxt * svarare;
};
export const kMarknadspris = (dag) => 1790 * Math.pow(1.03, Math.max(0, arsdel(dag) - 1982));
export const K_BAS = 26;   // köpare/vecka 1982 (0.4.0: 60 → 40, Carl 2026-12-01: "svårare att tjäna pengar")
export const kBas = (dag) => K_BAS * Math.pow(1.09, Math.max(0, arsdel(dag) - 1982));
// golv 15 %: ett betyg mer än fyra under snittet gav annars negativt pris → NaN i hela försäljningen.
// enhet: en laptop med samma betyg är värd mer än en telefon (ENHETER.pris i data/delar.js). Rivalerna är telefoner.
// Konsolernas enheter (hem, ficka, hybrid, vr) räknas på konsolmarknaden.
export const rimligtPris = (dag, betyg, enhet = 'telefon') => (arKonsolEnhet(enhet)
  ? kMarknadspris(dag) * Math.max(0.15, 1 + 0.25 * (betyg - kSnitt(dag))) * kEnhetAv(enhet).pris
  : marknadspris(dag) * Math.max(0.15, 1 + 0.25 * (betyg - tSnitt(dag))) * enhetAv(enhet).pris);
export const tackning = (G) => G.marknad.regioner.reduce((s, id) => s + (REGIONER.find((r) => r.id === id)?.andel || 0), 0);
export const prisFaktor = (rimligt, pris) => { const f = Math.pow(Math.max(0, rimligt) / Math.max(1, pris), 1.5); return Number.isFinite(f) ? klamp(f, 0.15, 2.5) : 0.15; };
// vad en ny marknad kostar (BOLAGET → MARKNADER): i konsolspelet lägre innan 2007
export const regionPris = (G, r) => Math.round(r.pris * prisniva(G) / 10_000) * 10_000;

// ---------- 🏬 egna butiker (s6, 0.14.0) ----------
export const stadAv = (id) => BUTIKSSTADER.find((s) => s.id === id);
export const lageAv = (id) => BUTIKSLAGEN.find((l) => l.id === id) || BUTIKSLAGEN[0];
export const butikPris = (G, lage) => Math.round(lageAv(lage).pris * prisniva(G) / 10_000) * 10_000;
// hyran per månad för alla butiker (dras som lönerna, en trettiondel om dagen)
export const butikHyra = (G) => (G.butiker || []).reduce((s, b) => s + lageAv(b.lage).hyra * prisniva(G), 0);
// hur många fler som köper i en marknad tack vare butikerna där (0 = inga butiker)
export const regionBonus = (G, region) => 1 - (G.butiker || []).filter((b) => stadAv(b.stad)?.region === region).reduce((p, b) => p * (1 - lageAv(b.lage).bonus), 1);
// hela världens faktor: marknadernas andelar viktade med butikernas bonus (1 utan butiker)
export function butikF(G) {
  if (!G.butiker?.length) return 1;
  const t = tackning(G); if (!t) return 1;
  return G.marknad.regioner.reduce((s, id) => s + (REGIONER.find((r) => r.id === id)?.andel || 0) * (1 + regionBonus(G, id)), 0) / t;
}
export function oppnaButik(G, stadId, lageId) {
  const s = stadAv(stadId), l = lageAv(lageId), pris = butikPris(G, l.id);
  if (!s) return { ok: false };
  if (!G.marknad.regioner.includes(s.region)) return { ok: false, fel: $t('ÖPPNA MARKNADEN FÖRST') };
  if ((G.butiker || []).some((b) => b.stad === s.id)) return { ok: false, fel: $t('DU HAR REDAN EN BUTIK HÄR') };
  if (G.bolag.kassa < pris) return { ok: false, fel: $t('FÖR LITE PENGAR') };
  betala(G, pris, 'butiker');
  (G.butiker ||= []).push({ stad: s.id, lage: l.id, dag: G.dag });
  nyhet(G, 'DU', $t`${G.bolag.namn} ÖPPNAR EN EGEN BUTIK I ${s.namn} (${l.namn})!`);
  signal(G, 'toast', { text: $t`NY BUTIK: ${s.namn}`, farg: 'gron' });
  globalThis.stats8?.h('butik_ny:' + l.id);
  return { ok: true };
}
// den butik som köas utanför vid en lansering: den med störst bonus (först öppnad vid lika)
export const flaggButik = (G) => [...(G.butiker || [])].filter((b) => G.marknad.regioner.includes(stadAv(b.stad)?.region)).sort((a, b) => lageAv(b.lage).bonus - lageAv(a.lage).bonus)[0] || null;

// Händelserna som kan inträffa: telefonspelet har sina, konsolspelet sina – och telefonernas (utom jul och
// komponentbrist, som konsolerna redan har) när telefonavdelningen är öppen.
export const handelseLista = (G) => (arKonsolSpel(G)
  ? (G.flaggor.mobil ? [...K_HANDELSER, ...HANDELSER.filter((h) => !h.jul && h.id !== 'brist' && !h.framtid)] : K_HANDELSER)
  : HANDELSER);
const handelseAv = (id) => HANDELSER.find((x) => x.id === id) || K_HANDELSER.find((x) => x.id === id);

export function aktivaEffekter(G) {
  const e = { kap2: G.k?.kap2 || 0, efterfragan: 1, styck: 1, vikt: {}, utanHemknapp: 1, natBonus: null, studios: 1, spelsalj: 1, media: null, delBonus: [] };
  for (const h of G.marknad.handelser) {
    const H = handelseAv(h.id); if (!H) continue;
    const f = H.effekt;
    if (f.efterfragan) e.efterfragan *= f.efterfragan;
    if (f.styck) e.styck *= f.styck;
    if (f.os) e.vikt.os = f.os;
    if (f.selfie) e.vikt.selfie = f.selfie;
    if (f.utanHemknapp) e.utanHemknapp = f.utanHemknapp;
    if (f.natBonus) e.natBonus = { min: f.natMin, faktor: f.natBonus };
    if (f.studios) e.studios *= f.studios;
    if (f.spelsalj) e.spelsalj *= f.spelsalj;
    if (f.mediaBonus) e.media = { min: f.mediaMin, faktor: f.mediaBonus };
    if (f.delBonus) e.delBonus.push(f.delBonus);   // 🚀 kapitel 2: telefoner med minst en viss del säljer mer
  }
  return e;
}

export const veckaAv = (p, dag) => Math.floor((dag - p.lanseradDag) / 7) + 1;
export function buzz(p, dag) {
  const v = veckaAv(p, dag);
  let b = Math.pow(p.design?.linje === 'konsol' ? 0.993 : 0.977, v - 1) + p.hype * Math.pow(0.9, v - 1);
  if (p.viralDag != null) b += 0.5 * Math.pow(0.9, Math.floor((dag - p.viralDag) / 7));
  if (p.prisDag != null) b += 0.1 * Math.pow(0.9, Math.floor((dag - p.prisDag) / 7));
  if (p.slim?.klarDag != null && dag >= p.slim.klarDag) b += 0.6 * Math.pow(0.92, Math.floor((dag - p.slim.klarDag) / 7));   // s101: slim-modellen
  return b;
}
export function veckoEfterfragan(G, p, dag = G.dag, pris = p.pris) {
  if (p.design.linje === 'konsol') return kVeckoEfterfragan(G, p, dag, pris);
  const enhet = enhetAv(p.design.enhet);
  const egna = G.produkter.filter((x) => x.aktiv && x.design.enhet === p.design.enhet).length;
  const delning = 1 / (1 + 0.25 * Math.max(0, egna - 1));
  const eff = aktivaEffekter(G);
  let h = eff.efterfragan;
  if (!p.design.hemknapp) h *= eff.utanHemknapp;
  if (eff.natBonus && ['5g', '5ga'].includes(p.design.val.nat)) h *= eff.natBonus.faktor;
  for (const b of eff.delBonus) if (b.linje !== 'konsol' && nivaAv(b.grupp, p.design.val?.[b.grupp]) >= nivaAv(b.grupp, b.min)) h *= b.faktor;
  const flopp = p.betyg < 5 && veckaAv(p, dag) <= 8 ? 0.5 : 1;
  const skandal = p.skandal && veckaAv(p, dag) >= 2 && veckaAv(p, dag) <= 4 && !p.uppdaterad ? 0.8 : 1;
  return bas(dag, G) * tackning(G) * enhet.bas * Math.pow(2, (p.betyg - snitt(dag)) / 2) * prisFaktor(rimligtPris(dag, p.betyg, enhet.id), pris)
    * G.bolag.rykte * buzz(p, dag) * delning * h * flopp * skandal * verktygF(G, 'salj')   // FÖRETAGET: varumärket (0.8.0)
    * butikF(G);   // 🏬 s6: egna butiker
}

// ---------- konsolerna ----------
// Ett spels dragkraft: hur många fler som köper konsolen för spelets skull. Klingar av 20 % per år (golv 35 %).
const DRAG = [0, 0.1, 0.18, 0.28, 0.4, 0.55];
export function dragkraft(s, dag) {
  if (s.status !== 'ute') return 0;
  const ar = Math.max(0, (dag - Math.max(s.slappDag, s.banorDag ?? -1e9)) / 365);   // 🚀 nya banor: som nytt igen
  return DRAG[s.stj] * (s.ss ? 1.6 : 1) * (s.packin ? 1.3 : 1) * (s.exklusiv ? 1.5 : 1) * (s.fickaBonus || 1) * Math.max(0.35, Math.pow(0.8, ar));
}
// BIBLIOTEK = 0,5 + Σ dragkraft (tak 2,5). En bakåtkompatibel konsol får hälften av spelen på bolagets äldre
// konsoler av samma sort.
export function bibliotek(G, p, dag = G.dag) {
  if (!G.k) return 1;
  let sum = 0;
  const bakat = p.design.funktioner?.includes('bakat');
  // prognos för en konsol som inte lanserats (p.prognos = byggets id): spelet i lådan och lanseringsspelen räknas som släppta
  if (p.prognos) {
    if (p.design.packin) sum += dragkraft({ status: 'ute', slappDag: dag, stj: p.packinStj || 2, packin: true }, dag);
    for (const s of G.k.spel) if (s.konsol === p.prognos) sum += dragkraft({ ...s, status: 'ute', slappDag: dag }, dag);
  }
  for (const s of G.k.spel) {
    if (s.konsol === p.id) sum += dragkraft(s, dag);
    else if (bakat) { const q = G.produkter.find((x) => x.id === s.konsol); if (q && q !== p && q.design.enhet === p.design.enhet && q.lanseradDag < p.lanseradDag) sum += 0.5 * dragkraft(s, dag); }
  }
  return 0.5 + Math.min(2.5, sum);
}
export function kVeckoEfterfragan(G, p, dag = G.dag, pris = p.pris) {
  const enhet = kEnhetAv(p.design.enhet);
  const egna = G.produkter.filter((x) => x.aktiv && x.design.enhet === p.design.enhet).length;
  const delning = 1 / (1 + 0.25 * Math.max(0, egna - 1));
  const eff = aktivaEffekter(G);
  let h = eff.efterfragan;
  if (eff.media && kNivaAv('media', p.design.val.media) >= kNivaAv('media', eff.media.min)) h *= eff.media.faktor;
  for (const b of eff.delBonus) if (b.linje === 'konsol' && kNivaAv(b.grupp, p.design.val[b.grupp]) >= kNivaAv(b.grupp, b.min)) h *= b.faktor;   // 🚀 kapitel 2
  const flopp = p.betyg < 5 && veckaAv(p, dag) <= 8 ? 0.5 : 1;
  const skandal = p.skandal && veckaAv(p, dag) >= 2 && veckaAv(p, dag) <= 4 && !p.uppdaterad ? 0.8 : 1;
  return kBas(dag) * tackning(G) * enhet.bas * Math.pow(2, (p.betyg - kSnitt(dag)) / 2) * prisFaktor(rimligtPris(dag, p.betyg, enhet.id), pris)
    * G.bolag.rykte * buzz(p, dag) * delning * bibliotek(G, p, dag) * h * flopp * skandal * verktygF(G, 'salj');   // varumärket (0.6.0)
}

// ungefärlig efterfrågan för en design som inte lanserats än (granskningen, lanseringspanelen)
export function prognos(G, design, betyg, pris, hype = 0) {
  const p = { id: '?prognos', design, betyg, pris, hype, lanseradDag: G.dag, aktiv: true };
  const ord = G.produkter; G.produkter = [...ord, p];
  const v = veckoEfterfragan(G, p, G.dag, pris);
  G.produkter = ord; return v;
}

// ---------- rivalerna ----------
// Förlagans nio står i RIVALER; ett sålt bolag från arvet bär sin egen definition i r.egen (se nyttSpel).
// En rival som inte finns någonstans (gammal eller trasig sparning) blir en vanlig medelrival i stället för att krascha.
const rivalDef = (r) => ALLA_RIVALER.find((x) => x.id === r.id) || r.egen
  || { bolag: String(r.id || $t('RIVALEN')).toUpperCase().slice(0, 22), modell: $t('MODELL'), offset: 0, prisF: 1, dag: 180, farg: 0x8c93b4 };
export function rivalerDag(G) {
  for (const r of G.marknad.rivaler) {
    if (G.dag < r.nastaDag) continue;
    const R = rivalDef(r);
    r.gen++;
    const brus = arAv(G.dag) === 2007 ? 0 : (slump(G) - 0.5) * 0.6;
    r.betyg = Math.round(klamp(snitt(G.dag) + R.offset + brus, 1, 9.8) * 10) / 10;
    r.pris = Math.round(rimligtPris(G.dag, r.betyg) * R.prisF / 10) * 10;
    r.lanseradDag = G.dag;
    r.nastaDag = dagForAr(arAv(G.dag) + 1) + R.dag + slumpInt(G, -12, 12);
    const bolag = R.bolag, modell = R.modell;
    nyhet(G, 'RIVAL', $t`${bolag} SLÄPPER ${modell} ${r.gen}. KRITIKERNA GER DEN ${dec(r.betyg)}/10.`);
    signal(G, 'ticker', { text: $t`${bolag} SLÄPPER ${modell} ${r.gen} – ${dec(r.betyg)}/10` });
    // 👔 s4 (0.14.0): rivalens vd säger något (gränssnittet visar ansiktet), och en egen telefon från de senaste 7 dagarna
    // blir en duell
    const egen = G.bolag.lanseringar > 1 && G.produkter.filter((p) => p.design?.linje !== 'konsol' && !p.duell && G.dag - p.lanseradDag <= DUELL_DAGAR).pop();
    if (egen) duell(G, egen, r);
    else if (G.bolag.lanseringar >= 1) signal(G, 'vd', { id: r.egen ? null : r.id, bolag, modell: `${modell} ${r.gen}`, gen: r.gen, betyg: r.betyg });
  }
}
// ---------- duellen (s4): spelaren och en rival lanserar inom 7 dagar från varandra ----------
// Högst betyg vinner (lika = spelaren). Vinnaren får surr: +0,3 hype på telefonen. En duell per telefon.
export const DUELL_DAGAR = 7;
export function duell(G, prod, r) {
  const R = rivalDef(r), vinst = prod.betyg >= r.betyg;
  prod.duell = r.id;
  if (vinst) prod.hype = (prod.hype || 0) + 0.3;
  if (vinst && !r.egen) (G.flaggor.duellVunna ||= {})[r.id] = true;   // 🚀 kapitel 2: framtidsmålen 31 och 38
  nyhet(G, 'RIVAL', vinst ? $t`DUELL! ${prod.namn} (${dec(prod.betyg)}) SLÅR ${R.modell} ${r.gen} (${dec(r.betyg)}).` : $t`DUELL! ${R.modell} ${r.gen} (${dec(r.betyg)}) SLÅR ${prod.namn} (${dec(prod.betyg)}).`);
  signal(G, 'duell', { id: r.egen ? null : r.id, bolag: R.bolag, modell: `${R.modell} ${r.gen}`, deras: r.betyg, du: prod.namn, duBetyg: prod.betyg, vinst, ljud: vinst ? 'mal' : 'rival', konfetti: vinst });
}
// en nylanserad egen telefon: har en rival lanserat de senaste 7 dagarna blir det en duell (projekt.js lansera)
export function duellVidLansering(G, prod) {
  if (prod.design?.linje === 'konsol') return;
  const r = G.marknad.rivaler.filter((x) => x.lanseradDag <= G.dag && G.dag - x.lanseradDag <= DUELL_DAGAR && x.gen > 1).sort((a, b) => b.lanseradDag - a.lanseradDag)[0];
  if (r) duell(G, prod, r);
}
export const rivalModell = (r) => { const R = rivalDef(r); return { ...R, ...r, namn: `${R.modell} ${r.gen}` }; };

// ---------- världshändelser ----------
export function handelserDag(G) {
  const a = arAv(G.dag), di = dagIAret(G.dag), d = datumAv(G.dag), lista = handelseLista(G);
  // slut
  for (const h of [...G.marknad.handelser]) if (G.dag >= h.slutDag) {
    G.marknad.handelser = G.marknad.handelser.filter((x) => x !== h);
    const H = handelseAv(h.id); if (H && !H.jul) nyhet(G, 'VÄRLD', $t`${H.namn} ÄR ÖVER.`);
  }
  const starta = (H) => {
    if (G.marknad.handelser.some((x) => x.id === H.id)) return;
    G.marknad.handelser.push({ id: H.id, startDag: G.dag, slutDag: G.dag + H.langd });
    const namn = H.namn, text = H.text;
    nyhet(G, 'VÄRLD', text);
    signal(G, 'ticker', { text: namn + ': ' + text });
    if (!H.jul) signal(G, 'banner', { text: $t`VÄRLDSHÄNDELSE: ${namn}`, farg: 'lila' });
  };
  // slumphändelserna börjar året efter starten (telefonerna 2008, konsolerna 1983)
  const slumpFran = arKonsolSpel(G) ? 1983 : 2008;
  for (const H of lista) {
    if (H.vid && H.vid.ar + (H.kap2 ? G.k?.kap2 || 0 : 0) === a && H.vid.dag === di) starta(H);
    if (H.jul && d.getUTCMonth() === 11 && d.getUTCDate() === 1) starta(H);
    if (H.slump && d.getUTCDate() === 15 && a >= slumpFran && slump(G) < H.slump) starta(H);
  }
}
export const aktivaHandelser = (G) => G.marknad.handelser.map((h) => ({ ...h, ...handelseAv(h.id) }));
export { kr };
