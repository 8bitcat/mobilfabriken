// Från ritning till försäljning: utvecklingen (bygget), lanseringen och telefonerna till salu.
//   BYGGDAGAR = ⌈(10 + delar + 1 per del över förväntan) / ((Σ kraft / 2) × (1 + arbetsfart))⌉   (2 st ★ → 23 dagar)
//   KOSTNAD   = 700 kr per anställd och dag under bygget
//   Varje dag: forskare lägger en blå prick (p 0,22 × kraft × moral × forskning×), buggar uppstår
//   (p (0,15 + 0,05 × delar över förväntan) / buggfix×), buggfixare lagar (p 0,10 × kraft × moral × buggfix×).
//   +30 FP köper en prick (max halva målet), 30 FP lagar en bugg.
import { KAMPANJER, REGIONER, kontorAv } from '../data/varld.js';
// telefonbygget tar T_BYGG gånger längre (0.8.0, Carl: "gör spelet svårare så man tvingas tänka")
export const T_BYGG = 1.4;
import { K_KAMPANJER } from '../data/konsol-varld.js';
import { linjeAv } from '../data/linjer.js';
import { arAv, slump, slumpInt, slumpRund, klamp, kr, dec, datumText } from './bas.js';
import { betala, intakt, signal, nyhet, NODLAN, arKonsolSpel, prisniva, K_TEMPO, verktygF, verktygN, brist } from './spel.js';
import { HYPE_PER_EVENEMANG } from '../data/konsol-varld.js';
import { styckkostnad, betyg as betygAv, kvalitetsMal, delarOver, minDjup } from './design.js';
import { kontorsVarden } from './kontor.js';
import { moralFaktor } from './personal.js';
import { veckoEfterfragan, aktivaEffekter, snitt, rimligtPris, duellVidLansering, flaggButik, stadAv, tackning } from './marknad.js';
import { packinDagar, dagligPackin, konsolLanserad, spelMal, egnaStjarnor, klararTitel, konsolAvbruten, konsolDuellVidLansering } from './konsol.js';
import { egetSpelAv } from '../data/konsol-varld.js';
import { $t } from '../core/i18n.js';

export const FABRIK = 300_000;
export const DAGKOSTNAD = 700;
export const PRICK_FP = 30;
export const KONCEPT_MAX = 8;   // koncepthyllan (samma tak som SPARA i designern)
const FIX_P = 0.1;   // buggfixarens chans per dag att laga en bugg (× kraft × moral × buggfix)

export function byggdagar(G, d) {
  const v = kontorsVarden(G), kraft = G.personal.reduce((s, p) => s + p.kraft, 0);
  if (!kraft) return Infinity;
  const delar = linjeAv(d).GRUPPER.length + delarOver(d, arAv(G.dag), G.k?.kap2);
  // Konsolspelet (0.4.0, Carl 2026-12-01: "allt går långsammare"): ett konsolbygge tar månader. Förr räckte ett stort team
  // till 3–5 dagar; nu är grunden större, växer med åren, och ett större team kortar bygget högst 2,5 gånger.
  const gammal = Math.max(4, Math.ceil((10 + delar) / ((kraft / 2) * (1 + v.arbetsfart))));
  if (d.linje === 'konsol' && arKonsolSpel(G)) {
    const fart = Math.min(2.5, Math.sqrt(kraft / 2) * (1 + v.arbetsfart));
    return Math.max(gammal, 10, Math.ceil((20 + 2 * delar + 0.8 * Math.max(0, arAv(G.dag) - 1982)) * K_TEMPO.bygge / fart));
  }
  // telefonen: längre bygge från 2008 (handledningens första telefon som förut), FÖRETAGET → UTVECKLING kortar (0.8.0)
  return Math.max(4, Math.ceil(gammal * (arAv(G.dag) >= 2008 ? T_BYGG : 1) / verktygF(G, 'bygg')));
}
// Byggets takt: det längre konsolbygget ger lika många buggar som förut, utspridda över fler dagar (röda prickar och
// buggfixarna under bygget har chansen × takt – buggjakten tar resten). Blå prickar: forskarna jobbar längre och konsolen
// blir bättre. Telefonerna och snabbstarten: 1.
// konsolbygget tar längre tid, så forskarna hinner fler blå prickar: målet är högre (full puts kräver fler)
export const K_KVAL = 1.3;
export function byggTakt(G, d) {
  if (d.linje !== 'konsol' || !arKonsolSpel(G)) return 1;
  const v = kontorsVarden(G), kraft = G.personal.reduce((s, p) => s + p.kraft, 0); if (!kraft) return 1;
  const delar = linjeAv(d).GRUPPER.length + delarOver(d, arAv(G.dag), G.k?.kap2);
  return Math.min(1, Math.max(4, Math.ceil((10 + delar) / ((kraft / 2) * (1 + v.arbetsfart)))) / byggdagar(G, d));
}

// ---------- buggjakten (konsolspelet, 0.4.0) ----------
// Carl 2026-12-01: "när man designat och byggt en konsol ska man ha en period där man rättar buggar … den ska ta längre
// tid … man ska också då kunna skapa spel till den". När hårdvaran (och spelet i lådan) är klar testas konsolen:
// testarna hittar BUGGAR = 3 + 0,25 per år sedan 1982 + 2 per del över förväntan (÷ studions testlabb; den första konsolen
// högst 1, handledningen). Sedan lagar teamet dem, en i taget: buggfixare (p 0,05 × kraft × moral × buggfix × testlabb per dag) och
// forskarna hjälper till (p 0,012 × kraft). Utan buggfixare lagar hela teamet, även spelutvecklarna (p 0,07 × kraft).
// Med buggfixare är spelutvecklarna lediga och kan göra spel till konsolen (sim/konsol.js spelKonsoler).
// Konsolen är klar när buggarna är borta – eller när du trycker LANSERA ÄNDÅ (varje bugg kostar 0,1 i betyg).
const JAKT_FIX = 0.05, JAKT_HJALP = 0.012, JAKT_ALLA = 0.07;
export function hittadeBuggar(G, pr) {
  const forsta = !G.produkter.some((p) => p.design.linje === 'konsol');
  const n = Math.round((3 + 0.25 * Math.max(0, arAv(G.dag) - 1982) + 2 * delarOver(pr.design, pr.ar, G.k?.kap2)) / verktygF(G, 'test'));
  return forsta ? Math.min(1, n) : n;
}
export const buggjaktPerDag = (G) => {
  const v = kontorsVarden(G), mf = moralFaktor(G), test = verktygF(G, 'test');
  const fixare = G.personal.filter((p) => p.roll === 'buggfixare');
  if (!fixare.length) return G.personal.reduce((s, p) => s + JAKT_ALLA * p.kraft * mf * test, 0);
  return fixare.reduce((s, p) => s + JAKT_FIX * p.kraft * mf * v.buggfix * test, 0)
    + G.personal.filter((p) => p.roll === 'forskare').reduce((s, p) => s + JAKT_HJALP * p.kraft * mf * test, 0);
};
function startaBuggjakt(G, pr) {
  if (pr.fas === 'mjukvara') pr.packinStj = egnaStjarnor(G, pr.spelKval, pr.spelMal);
  const n = hittadeBuggar(G, pr);
  pr.fas = 'buggjakt'; pr.hittade = n; pr.buggar += n; pr.jaktDag = 0; pr.jaktStart = pr.buggar;
  if (!pr.buggar) { blirKlar(G, pr); return; }
  nyhet(G, 'DU', $t`TESTARNA HITTADE ${n} BUGGAR I ${pr.design.namn}. NU BÖRJAR BUGGJAKTEN.`);
  signal(G, 'toast', { text: $t`BUGGJAKT! ${pr.buggar} BUGGAR I ${pr.design.namn}`, farg: 'rod', projekt: pr.id, bugg: true });
}
function dagligBuggjakt(G, pr) {
  const v = kontorsVarden(G), mf = moralFaktor(G), test = verktygF(G, 'test');
  pr.jaktDag++;
  const fixare = G.personal.filter((p) => p.roll === 'buggfixare');
  const lagar = fixare.length
    ? [...fixare.map((p) => [p, JAKT_FIX * p.kraft * mf * v.buggfix * test]), ...G.personal.filter((p) => p.roll === 'forskare').map((p) => [p, JAKT_HJALP * p.kraft * mf * test])]
    : G.personal.map((p) => [p, JAKT_ALLA * p.kraft * mf * test]);
  for (const [p, chans] of lagar) if (pr.buggar > 0 && slump(G) < chans) { pr.buggar--; signal(G, 'prick', { farg: 'lagad', bord: p.bord }); }
  pr.prognosBetyg = betygAv(G, pr.design, arAv(G.dag), pr.kvalitet, pr.kvalMal, pr.buggar).betyg;
  if (pr.buggar <= 0) blirKlar(G, pr);
}
// LANSERA ÄNDÅ: avbryt buggjakten, konsolen blir klar med buggarna som finns kvar
export function slutaBuggjakt(G, prId) {
  const pr = G.projekt.find((p) => p.id === prId); if (!pr || pr.fas !== 'buggjakt' || pr.status !== 'bygger') return { ok: false };
  blirKlar(G, pr, true); return { ok: true };
}
// konsolen är klar med hårdvaran (och spelet i lådan): telefoner och snabbstarten blir klara direkt
const fardig = (G, pr) => (pr.design.linje === 'konsol' && arKonsolSpel(G) ? startaBuggjakt(G, pr) : blirKlar(G, pr));
export const byggkostnadPerDag = (G) => DAGKOSTNAD * G.personal.length;
export const labbspar = (G) => kontorAv(G.kontor.niva).labb;
export const pagaendeBygg = (G) => G.projekt.filter((p) => p.status === 'bygger');

// kan designen startas? (granskningsknappen)
export function kanStarta(G, d) {
  if (!G.personal.length) return { ok: false, fel: $t('ANSTÄLL NÅGON FÖRST') };
  if (pagaendeBygg(G).length >= labbspar(G)) return { ok: false, fel: labbspar(G) > 1 ? $t('ALLA LABBSPÅR BYGGER REDAN') : d?.linje === 'konsol' ? $t('TEAMET BYGGER REDAN EN KONSOL') : $t('TEAMET BYGGER REDAN EN TELEFON') };
  if (!linjeAv(d).ENHETER.find((e) => e.id === d.enhet)) return { ok: false, fel: $t('OKÄND ENHET') };
  // konsolspelet: telefoner först när telefonavdelningen är öppen; snabbstarten gör inga konsoler
  if (d.linje === 'konsol' && !arKonsolSpel(G)) return { ok: false, fel: $t('KONSOLER FINNS I KONSOLSPELET') };
  if (d.linje !== 'konsol' && arKonsolSpel(G) && !G.flaggor.mobil) return { ok: false, fel: $t('FORSKA FRAM TELEFONAVDELNINGEN FÖRST') };
  if (d.packin && egetSpelAv(d.packin.id) && !klararTitel(d, egetSpelAv(d.packin.id))) return { ok: false, fel: $t('KONSOLEN KLARAR INTE SPELET I LÅDAN') };
  return { ok: true };
}
export function startaUtveckling(G, design) {
  const k = kanStarta(G, design); if (!k.ok) return k;
  const d = JSON.parse(JSON.stringify(design));
  d.namn = (d.namn || '').trim().toUpperCase() || nastaNamn(G, d);
  if (d.form) d.form.djup = Math.max(d.form.djup, minDjup(d));
  const dagar = byggdagar(G, d);
  // löpnummer per bolag: 'pr' + dag + antal kunde krocka (avbryt + starta samma dag). Gamla id har '-' och krockar inte.
  G.lopnr = (G.lopnr || 0) + 1;
  const pr = { id: 'pr' + G.lopnr, design: d, startDag: G.dag, dagar, dagNu: 0, kvalitet: 0, kvalMal: Math.round(kvalitetsMal(d, arAv(G.dag)) * (d.linje === 'konsol' && arKonsolSpel(G) ? K_KVAL : 1)), buggar: 0,
    koptaPrickar: 0, kostnad: 0, status: 'bygger', ar: arAv(G.dag), takt: byggTakt(G, d) };
  // en konsol byggs i två faser: hårdvaran (som telefonerna) och sedan spelet i lådan (gröna prickar)
  if (d.linje === 'konsol') { pr.fas = 'hardvara'; if (d.packin) { pr.spelDagar = 0; pr.spelDagNu = 0; pr.spelKval = 0; pr.spelMal = spelMal(G); } }
  G.projekt.push(pr);
  G.koncept = G.koncept.filter((c) => c.id !== design.id);
  nyhet(G, 'DU', $t`TEAMET BÖRJAR BYGGA ${d.namn}. BERÄKNAD TID: ${dagar} DAGAR.`);
  G.flaggor.startatBygge = true;
  return { ok: true };
}
export function nastaNamn(G, d = null) {
  if (d?.linje === 'konsol') {
    const n = [...G.produkter, ...G.projekt].filter((p) => p.design?.linje === 'konsol').length + 1;
    return $t`PIXELBOX ${n}`;
  }
  const n = G.produkter.length + G.projekt.length + 1;
  return $t`PIXELFON ${n}`;
}

export function dagligtBygge(G) {
  const v = kontorsVarden(G), mf = moralFaktor(G);
  for (const pr of G.projekt) {
    if (pr.status === 'bygger' && pr.fas === 'mjukvara') {
      // konsolens andra fas: spelutvecklarna gör spelet i lådan
      const kost = byggkostnadPerDag(G); betala(G, kost, 'utveckling'); pr.kostnad += kost;
      if (dagligPackin(G, pr)) fardig(G, pr);
    } else if (pr.status === 'bygger' && pr.fas === 'buggjakt') {
      // konsolens sista fas: buggjakten (lönerna och byggkostnaden löper på)
      const kost = byggkostnadPerDag(G); betala(G, kost, 'utveckling'); pr.kostnad += kost;
      dagligBuggjakt(G, pr);
    } else if (pr.status === 'bygger') {
      const kost = byggkostnadPerDag(G); betala(G, kost, 'utveckling'); pr.kostnad += kost;
      pr.dagNu++;
      const over = delarOver(pr.design, pr.ar, G.k?.kap2), takt = pr.takt ?? 1;
      for (const p of G.personal) {
        if (p.roll === 'forskare' && pr.kvalitet < pr.kvalMal && slump(G) < 0.22 * p.kraft * mf * v.forskning) { pr.kvalitet++; signal(G, 'prick', { farg: 'bla', bord: p.bord }); }
      }
      // en lånad utvecklare från en studio (sim/konsol.js lanaUtvecklare) jobbar som en ★★★-forskare
      if (pr.lanad && pr.kvalitet < pr.kvalMal && slump(G) < 0.22 * pr.lanad.kraft * v.forskning) { pr.kvalitet++; signal(G, 'prick', { farg: 'bla', lanad: true }); }
      if (slump(G) < (0.15 + 0.05 * over) / v.buggfix * takt) { pr.buggar++; signal(G, 'prick', { farg: 'rod' }); }
      for (const p of G.personal) {
        if (p.roll === 'buggfixare' && pr.buggar > 0 && slump(G) < FIX_P * p.kraft * mf * v.buggfix * takt) { pr.buggar--; signal(G, 'prick', { farg: 'lagad', bord: p.bord }); }
      }
      if (pr.fas) pr.prognosBetyg = betygAv(G, pr.design, arAv(G.dag), pr.kvalitet, pr.kvalMal, pr.buggar).betyg;
      if (pr.dagNu >= pr.dagar) {
        if (pr.fas === 'hardvara' && pr.design.packin) {
          pr.fas = 'mjukvara'; pr.spelDagar = packinDagar(G);
          const titel = pr.design.packin.titel;
          nyhet(G, 'DU', $t`HÅRDVARAN TILL ${pr.design.namn} ÄR KLAR. NU GÖR SPELUTVECKLARNA ${titel}.`);
          signal(G, 'toast', { text: $t`HÅRDVARAN KLAR! NU: ${titel}`, farg: 'gron' });
        } else fardig(G, pr);
      }
    } else if (pr.status === 'klar') {
      // buggfixarna putsar vidare: ungefär en bugg var tredje dag
      for (const p of G.personal) if (p.roll === 'buggfixare' && pr.buggar > 0 && slump(G) < FIX_P / 3 * p.kraft * mf * v.buggfix) pr.buggar--;
    }
  }
}
function blirKlar(G, pr, tidigt = false) {
  const jakt = pr.fas === 'buggjakt';
  pr.status = 'klar'; pr.klarDag = G.dag;
  if (pr.fas === 'mjukvara') pr.packinStj = egnaStjarnor(G, pr.spelKval, pr.spelMal);
  // LANSERA ÄNDÅ (slutaBuggjakt) går direkt till lanseringen: inget kort
  if (tidigt) { nyhet(G, 'DU', $t`${pr.design.namn} LANSERAS MED ${pr.buggar} BUGGAR KVAR.`); return; }
  nyhet(G, 'DU', jakt ? $t`ALLA BUGGAR I ${pr.design.namn} ÄR LAGADE! KONSOLEN ÄR KLAR ATT LANSERA.` : $t`${pr.design.namn} ÄR KLAR ATT LANSERA!`);
  // konsolspelet börjar utan buggfixare (Lykke är spelutvecklare): då finns ingen som putsar vidare
  const putsar = !arKonsolSpel(G) || G.personal.some((p) => p.roll === 'buggfixare');
  const text = jakt ? $t('INGA BUGGAR KVAR. DAGS ATT LANSERA!') : putsar ? $t('LANSERA NU ELLER LÅT BUGGFIXARNA PUTSA VIDARE.') : $t('DAGS ATT LANSERA! (EN BUGGFIXARE KAN PUTSA BORT BUGGAR FÖRST.)');
  signal(G, 'stor', { rubrik: $t`${pr.design.namn} ÄR KLAR!`, text, paus: true, knapp: 'lansera', projekt: pr.id, ljud: 'klar' });
}
export function kopPrick(G, prId) {
  const pr = G.projekt.find((p) => p.id === prId); if (!pr || pr.status !== 'bygger') return { ok: false };
  if (pr.koptaPrickar >= Math.floor(pr.kvalMal / 2) || pr.kvalitet >= pr.kvalMal) return { ok: false, fel: $t('MAX KÖPTA PRICKAR') };
  if (G.bolag.fp < PRICK_FP) return brist(G, 'fp');
  G.bolag.fp -= PRICK_FP; pr.kvalitet++; pr.koptaPrickar++; return { ok: true };
}
export function lagaBugg(G, prId) {
  const pr = G.projekt.find((p) => p.id === prId); if (!pr || !pr.buggar) return { ok: false, fel: $t('INGA BUGGAR') };
  if (G.bolag.fp < PRICK_FP) return brist(G, 'fp');
  G.bolag.fp -= PRICK_FP; pr.buggar--; return { ok: true };
}
export function avbryt(G, prId) {
  const pr = G.projekt.find((p) => p.id === prId); if (!pr) return { ok: false };
  G.projekt = G.projekt.filter((p) => p !== pr);
  konsolAvbruten(G, pr.id);   // egna spel till konsolen flyttas till den nyaste som säljs
  // samma tak som SPARA i designern (8 koncept); samma design ligger aldrig två gånger på hyllan
  G.koncept = [pr.design, ...G.koncept.filter((c) => c.id !== pr.design.id)].slice(0, KONCEPT_MAX);
  nyhet(G, 'DU', $t`${pr.design.namn} LADES PÅ HYLLAN.`);
  return { ok: true };
}
// DIREKTBYGGE (gåvan 24K GULD): bygget blir klart direkt. Teamet hinner de blå prickar det i snitt
// skulle ha lagt under resten av bygget (avrundat uppåt – en gåva ska aldrig ge en sämre telefon än att vänta).
export function direktbygg(G, prId) {
  const pr = G.projekt.find((p) => p.id === prId); if (!pr || pr.status !== 'bygger' || pr.fas === 'mjukvara' || !G.inventarie.direktbygge) return { ok: false };
  const v = kontorsVarden(G), mf = moralFaktor(G), rest = Math.max(0, pr.dagar - pr.dagNu);
  const perDag = G.personal.filter((p) => p.roll === 'forskare').reduce((s, p) => s + Math.min(1, 0.22 * p.kraft * mf * v.forskning), 0);
  G.inventarie.direktbygge--;
  pr.kvalitet = Math.min(pr.kvalMal, pr.kvalitet + Math.ceil(rest * perDag - 1e-9));
  pr.dagNu = pr.dagar;
  // en konsol med spel i lådan: gåvan bygger hårdvaran, spelet görs som vanligt efteråt
  if (pr.fas === 'hardvara' && pr.design.packin) { pr.fas = 'mjukvara'; pr.spelDagar = packinDagar(G); return { ok: true }; }
  fardig(G, pr);
  return { ok: true };
}

// ---------- lansering ----------
// konsolernas fabrik: samma 300 000 kr 1982, +6 % av det per år (2007 ≈ 750 000)
export const fabriksPris = (G, d) => (d.linje === 'konsol'
  ? Math.round(FABRIK * linjeAv(d).enhetAv(d.enhet).fabrik * (1 + 0.06 * (arAv(G.dag) - 1982)))
  : Math.round(FABRIK * linjeAv(d).enhetAv(d.enhet).fabrik * (1 + 0.1 * (arAv(G.dag) - 2007))));
// reklamkampanjerna för en design: konsolerna har sina (speltidningar 1982, nätet 1998) med konsolspelets prisnivå
export const kampanjer = (G, d) => (d?.linje === 'konsol'
  ? K_KAMPANJER.filter((k) => !k.fran || k.fran <= arAv(G.dag)).map((k) => ({ ...k, pris: Math.round(k.pris * prisniva(G) / 10_000) * 10_000 }))
  : KAMPANJER);
export const FORSTA_PARTI = 100;
// 🏭 s7 (0.14.0): leverantören till delarna, vald på lanseringsdagen (från den andra lanseringen).
// BILLIG: 15 % billigare att tillverka, men 30 % risk att första partiet kommer LEV_SEN dagar sent och 10 % risk för
// en återkallelse vecka 4–12 (15 % av de sålda × styckkostnaden, rykte −0,05). PREMIUM: 15 % dyrare, +0,1 i betyg.
// BRA är som förut (förval: guiden, robotarna och konsolerna som inte väljer).
export const LEVERANTORER = [
  { id: 'billig', namn: $t('BILLIG'), styck: 0.85, betyg: 0, sen: 0.3, aterkall: 0.1 },
  { id: 'bra', namn: $t('BRA'), styck: 1, betyg: 0, sen: 0, aterkall: 0 },
  { id: 'premium', namn: $t('PREMIUM'), styck: 1.15, betyg: 0.1, sen: 0, aterkall: 0 },
];
export const levAv = (id) => LEVERANTORER.find((l) => l.id === id) || LEVERANTORER[1];
export const LEV_SEN = 10;
// Prisets inverkan på betyget: kvoten pris / rimligt pris. Upp till 15 % över rimligt kostar inget; dyrare dras hårt
// (−0,6 per 10 % över, högst −4); billigt ger plus (upp till +0,5 vid 80 % av rimligt). varde 0–1 är stapeln på showen.
export function prisVarde(dag, betygUtanPris, pris, enhet) {
  const rimligt = rimligtPris(dag, betygUtanPris, enhet), r = Math.max(0.1, pris) / Math.max(1, rimligt);
  let justering = 0;
  if (r <= 0.8) justering = 0.5;
  else if (r < 1) justering = 0.5 * (1 - r) / 0.2;
  else if (r > 1.15) justering = -Math.min(4, (r - 1.15) * 6);
  return { justering: Math.round(justering * 10) / 10, varde: klamp(1.25 - 0.75 * r, 0, 1), kvot: r, rimligt };
}
// Kritikerna jämför med året som var högst ett halvår före lanseringen: ett bygge över nyår straffas inte,
// men en färdig telefon som får ligga olanserad i åratal bedöms mot sin tid.
export const betygsAr = (G, pr) => arAv(Math.max(pr.startDag ?? G.dag, G.dag - 180));
export function lanseringsKalkyl(G, prId, kampanjId, levId = 'bra') {
  const pr = G.projekt.find((p) => p.id === prId), K = kampanjer(G, pr.design), kamp = K.find((k) => k.id === kampanjId) || K[0];
  const lev = levAv(levId), eff = aktivaEffekter(G), styck = Math.round(styckkostnad(G, pr.design, eff) * lev.styck);
  const fabrik = fabriksPris(G, pr.design), parti = FORSTA_PARTI * styck;
  const b0 = betygAv(G, pr.design, betygsAr(G, pr), pr.kvalitet, pr.kvalMal, pr.buggar, eff);
  // PRISET (Carl 2026-11-25: "pris som ett sätt att få betyg – value for price, om priset är för högt går betyget långt
  // ner"): kritikerna jämför priset med vad prylen är värd (rimligt pris för betyget utan priset).
  const v = prisVarde(G.dag, b0.betyg, pr.design.pris, pr.design.enhet);
  const b = { ...b0, betyg: Math.round(klamp(b0.betyg + v.justering + lev.betyg, 1, 10) * 10) / 10, varde: v.varde, prisJustering: v.justering };
  const hype = kamp.hype + (G.flaggor.influencer ? 0.6 : 0) + HYPE_PER_EVENEMANG * verktygN(G, 'hype') + (pr.massaHype || 0);   // evenemangen (0.6.0), 🎪 spelmässan (s4)
  const p = { id: '?' + pr.id, prognos: pr.id, packinStj: pr.packinStj, design: pr.design, betyg: b.betyg, pris: pr.design.pris, hype, lanseradDag: G.dag, aktiv: true };
  const ord = G.produkter; G.produkter = [...ord, p];
  const forsta = veckoEfterfragan(G, p);
  // reklamens vinst: extra sålda de första 12 veckorna × marginal − kampanjpris
  let extra = 0; for (let v = 0; v < 12; v++) extra += veckoEfterfragan(G, p, G.dag + v * 7) - veckoEfterfragan(G, { ...p, hype: 0 }, G.dag + v * 7);
  G.produkter = ord;
  const reklamVinst = extra * (pr.design.pris - styck) - kamp.pris;
  const total = fabrik + parti + kamp.pris, kvar = G.bolag.kassa - total;
  // räcker inte kassan: så mycket banken behöver låna ut (hela 500 000) för att lanseringen ska gå (lana() i spel.js)
  const lanBehov = kvar < 0 ? Math.ceil(-kvar / NODLAN) * NODLAN : 0;
  return { pr, kamp, lev, styck, fabrik, parti, total, kvar, lanBehov, forstaVeckan: forsta, betyg: b, extraSalda: extra, reklamVinst };
}
export function lansera(G, prId, kampanjId, levId = 'bra') {
  const k = lanseringsKalkyl(G, prId, kampanjId, levId), pr = k.pr, lev = k.lev;
  if (pr.status !== 'klar') return { ok: false, fel: $t('INTE KLAR ÄN') };
  if (k.kamp.tackningMin && G.marknad.regioner.length < 3) return { ok: false, fel: $t('GLOBAL LANSERING KRÄVER FLER MARKNADER') };
  if (k.kvar < 0) return brist(G, 'pengar');
  betala(G, k.fabrik, 'fabrik'); betala(G, k.parti, 'tillverkning'); if (k.kamp.pris) betala(G, k.kamp.pris, 'reklam');
  const d = pr.design;
  // ar = lanseringsåret (nyårsrapportens "Årets telefon"). styck = grundkostnaden UTAN tillfälliga händelser:
  // en komponentbrist gäller bara partier som beställs medan den pågår (k.styck ovan, aktivaEffekter vid nya partier).
  const prod = {
    id: 't' + G.dag + '-' + G.produkter.length, design: d, namn: d.namn, lanseradDag: G.dag, ar: arAv(G.dag),
    betyg: k.betyg.betyg, staplar: { teknik: Math.min(1, k.betyg.teknik), design: k.betyg.design, puts: k.betyg.puts, varde: k.betyg.varde, prisJustering: k.betyg.prisJustering }, buggar: pr.buggar, kvalitet: pr.kvalitet,
    pris: d.pris, styck: Math.round(styckkostnad(G, d) * lev.styck), lev: lev.id, kampanj: k.kamp.id, hype: k.kamp.hype + (G.flaggor.influencer ? 0.6 : 0) + HYPE_PER_EVENEMANG * verktygN(G, 'hype') + (pr.massaHype || 0),
    lager: FORSTA_PARTI, tillverkade: FORSTA_PARTI, bestallning: null, salda: 0, missade: 0, intakt: 0,
    kostnader: { fabrik: k.fabrik, utveckling: pr.kostnad, reklam: k.kamp.pris, tillverkning: k.parti },
    veckor: [], veckaNu: 0, forraVeckan: 0, aktiv: true, viralDag: null, prisDag: null, rimligt: Math.round(rimligtPris(G.dag, k.betyg.betyg - (k.betyg.prisJustering || 0), d.enhet)),   // värdet utan prisstraffet
    skandal: pr.buggar >= 5, uppdaterad: false,
  };
  if (d.linje === 'konsol') {
    prod.installerade = 0;
    if (d.packin) prod.packin = { ...d.packin, stj: pr.packinStj || 1 };
    if (pr.lanad) prod.lanad = pr.lanad.studio;
  }
  G.flaggor.influencer = false;
  // 🏭 s7: den billiga leverantören kan vara sen (första partiet kommer om LEV_SEN dagar) och kan få en återkallelse
  if (lev.sen && slump(G) < lev.sen) { prod.lager = 0; prod.tillverkade = 0; prod.bestallning = { antal: FORSTA_PARTI, levDag: G.dag + LEV_SEN }; prod.sen = true; }
  if (lev.aterkall && slump(G) < lev.aterkall) prod.aterkallDag = G.dag + slumpInt(G, 28, 84);
  G.produkter.push(prod);
  G.projekt = G.projekt.filter((p) => p !== pr);
  if (d.linje === 'konsol') konsolLanserad(G, pr.id, prod);
  // rykte: 80 % gammalt, 20 % hur bra lanseringen var mot snittet
  const s = snitt(G.dag, d.linje);
  G.bolag.rykte = Math.round(klamp(0.8 * G.bolag.rykte + 0.2 * (prod.betyg - 0.1 * pr.buggar) / s, 0.25, 3) * 100) / 100;
  G.bolag.lanseringar++;
  G.bolag.bastaBetyg = Math.max(G.bolag.bastaBetyg, prod.betyg);
  if (G.bolag.lanseringar > 1) { if (d.linje === 'konsol') konsolDuellVidLansering(G, prod); else duellVidLansering(G, prod); }   // 👔 s4 / ⚔️ s3: en rival som lanserat de senaste 7 dagarna
  if (!G.bolag.enhetstyper.includes(d.enhet)) G.bolag.enhetstyper.push(d.enhet);
  nyhet(G, 'DU', $t`${G.bolag.namn} LANSERAR ${d.namn}! KRITIKERNA: ${dec(prod.betyg)}/10.`);
  if (prod.betyg < 5) nyhet(G, 'DU', $t`FLOPP! ${d.namn} SÅGAS AV KRITIKERNA. FÖRSÄLJNINGEN HALVERAS DE FÖRSTA VECKORNA.`);
  if (prod.skandal) nyhet(G, 'DU', d.linje === 'konsol' ? $t`BUGGSKANDAL! ${d.namn} KOM UT MED ${pr.buggar} BUGGAR. SLÄPP UPPDATERING 1.1 I KONSOLER.`
    : $t`BUGGSKANDAL! ${d.namn} KOM UT MED ${pr.buggar} BUGGAR. SLÄPP UPPDATERING 1.1 I TELEFONER.`);
  // 🏬 s6: kö utanför den bästa egna butiken (kortet visas när showen är slut). Kön = ungefär en tredjedel av
  // första veckans köpare i butikens marknad.
  const fb = d.linje !== 'konsol' && flaggButik(G);
  if (fb) {
    const st = stadAv(fb.stad), andel = (REGIONER.find((r) => r.id === st.region)?.andel || 0) / Math.max(0.01, tackning(G));
    const antal = prod.sen ? 0 : Math.max(4, Math.round(k.forstaVeckan * andel * 0.35));
    signal(G, 'ko', { stad: st.namn, lage: fb.lage, antal, modell: d.namn, bolag: G.bolag.namn, betyg: prod.betyg });
  }
  if (prod.sen) { nyhet(G, 'DU', $t`LEVERANTÖREN ÄR SEN! FÖRSTA PARTIET AV ${d.namn} KOMMER OM ${LEV_SEN} DAGAR.`); signal(G, 'banner', { text: $t`SEN LEVERANS: ${d.namn}`, farg: 'orange' }); }
  return { ok: true, produkt: prod };
}

// ---------- telefoner till salu ----------
export function andraPris(G, prodId, pris) {
  const p = G.produkter.find((x) => x.id === prodId); if (!p || !p.aktiv || !Number.isFinite(pris)) return { ok: false };
  // taket får aldrig hamna under golvet (gamla sparningar kan ha ett trasigt eller för lågt rimligt pris)
  const rim = Number.isFinite(p.rimligt) ? p.rimligt : rimligtPris(p.lanseradDag, p.betyg, p.design.enhet);
  const golv = Math.ceil(p.styck * 0.5 / 10) * 10, tak = Math.max(golv, rim * 3);
  pris = Math.round(klamp(pris, golv, tak) / 10) * 10;
  if (pris <= p.pris * 0.9 && (p.prisDag == null || G.dag - p.prisDag >= 28)) { p.prisDag = G.dag; nyhet(G, 'DU', $t`${p.namn} SÄNKER PRISET TILL ${kr(pris)}!`); }
  p.pris = pris; return { ok: true };
}
export const VIRAL_FP = 39;
export const kanViral = (G, p) => p.aktiv && (p.viralDag == null || G.dag - p.viralDag >= 28);
export function bliViral(G, prodId) {
  const p = G.produkter.find((x) => x.id === prodId); if (!p || !kanViral(G, p)) return { ok: false, fel: $t('VÄNTA NÅGRA VECKOR') };
  if (G.bolag.fp < VIRAL_FP) return brist(G, 'fp');
  G.bolag.fp -= VIRAL_FP; p.viralDag = G.dag;
  nyhet(G, 'DU', $t`${p.namn} GÅR VIRALT! ALLA PRATAR OM DEN.`);
  return { ok: true };
}
export function uppdatering(G, prodId) {
  const p = G.produkter.find((x) => x.id === prodId); if (!p || !p.buggar) return { ok: false };
  const pris = p.buggar * PRICK_FP; if (G.bolag.fp < pris) return brist(G, 'fp');
  G.bolag.fp -= pris; p.buggar = 0; p.uppdaterad = true;
  nyhet(G, 'DU', $t`UPPDATERING 1.1 TILL ${p.namn} LAGAR ALLA BUGGAR.`);
  return { ok: true };
}
export function laggNer(G, prodId) {
  const p = G.produkter.find((x) => x.id === prodId); if (!p || !p.aktiv) return { ok: false };
  // ett parti på väg är redan betalt – det kommer fram och reas ut med resten av lagret
  if (p.bestallning) { p.lager += p.bestallning.antal; p.tillverkade += p.bestallning.antal; p.bestallning = null; }
  // rean ger halva priset – men högst halva DAGENS rimliga pris, så ett uppskruvat pris precis före rean
  // aldrig ger mer än vanlig försäljning (en gammal telefon är värd mindre än när den var ny)
  const idag = rimligtPris(G.dag, p.betyg, p.design.enhet), tak = Number.isFinite(idag) ? Math.max(0, idag) : 0;
  const rea = Math.round(p.lager * Math.min(Number.isFinite(p.pris) ? p.pris : tak, tak) * 0.5);
  intakt(G, rea, 'forsaljning'); p.intakt += rea; p.salda += p.lager; G.bolag.totaltSalda += p.lager; p.lager = 0;
  p.aktiv = false; p.nedlagdDag = G.dag;
  nyhet(G, 'DU', $t`${p.namn} SLUTAR SÄLJAS. LAGRET REAS UT FÖR ${kr(rea)}.`);
  return { ok: true };
}
export const modellVinst = (p) => p.intakt - p.kostnader.fabrik - p.kostnader.utveckling - p.kostnader.reklam - p.kostnader.tillverkning;

// varje dag: leveranser, nya partier och försäljning
export function dagligForsaljning(G) {
  for (const p of G.produkter) {
    if (!p.aktiv) continue;
    // 🏭 s7: återkallelsen från en billig leverantör
    if (p.aterkallDag != null && G.dag >= p.aterkallDag) {
      p.aterkallDag = null;
      const kost = Math.round(0.15 * p.salda * p.styck);
      if (kost > 0) { betala(G, kost, 'tillverkning'); p.kostnader.tillverkning += kost; }
      G.bolag.rykte = Math.round(Math.max(0.25, G.bolag.rykte - 0.05) * 100) / 100;
      nyhet(G, 'DU', $t`ÅTERKALLELSE! BILLIGA DELAR I ${p.namn} GICK SÖNDER. LAGNINGEN KOSTAR ${kr(kost)} OCH RYKTET SJUNKER.`);
      signal(G, 'banner', { text: $t`ÅTERKALLELSE: ${p.namn}`, farg: 'rod' });
    }
    // leverans
    if (p.bestallning && G.dag >= p.bestallning.levDag) { p.lager += p.bestallning.antal; p.tillverkade += p.bestallning.antal; p.bestallning = null; }
    let vecka = veckoEfterfragan(G, p);
    if (!Number.isFinite(vecka) || vecka < 0) vecka = 0;   // skydd: NaN får aldrig nå lager, sålda eller målen
    // nytt parti när lagret räcker mindre än två veckor
    const tak = Math.max(p.forraVeckan, vecka);
    if (!p.bestallning && p.lager < 2 * tak) {
      let antal = Math.max(100, Math.round((4 * tak) / 100) * 100);
      const styck = Math.round(p.styck * aktivaEffekter(G).styck);
      while (antal > 10 && antal * styck > G.bolag.kassa) antal = antal >= 200 ? antal - 100 : Math.floor(antal / 2);
      if (antal * styck <= G.bolag.kassa && antal >= 10) {
        betala(G, antal * styck, 'tillverkning'); p.kostnader.tillverkning += antal * styck;
        p.bestallning = { antal, levDag: G.dag + 3 };
      }
    }
    // försäljning
    const kopare = slumpRund(G, vecka / 7), salda = Math.min(kopare, p.lager);
    p.lager -= salda; p.salda += salda; p.missade += kopare - salda; p.veckaNu += salda;
    if (p.installerade != null) p.installerade += salda;   // konsolerna: fler ägare som köper spel
    const bonus = G.flaggor.saljBonus ? 1.1 : 1;
    const in_ = salda * p.pris * bonus; intakt(G, in_, 'forsaljning'); p.intakt += in_;
    G.bolag.totaltSalda += salda;
    if (salda && !G.flaggor.forstaForsaljning) { G.flaggor.forstaForsaljning = true; signal(G, 'toast', { text: p.design.linje === 'konsol' ? $t('KA-CHING! FÖRSTA KONSOLEN SÅLD!') : $t('KA-CHING! FÖRSTA TELEFONEN SÅLD!'), farg: 'gron', ljud: 'kaching' }); }
    // veckoslut för produkten
    if ((G.dag - p.lanseradDag) % 7 === 6) {
      p.veckor.push(p.veckaNu); if (p.veckor.length > 104) p.veckor.shift();
      p.forraVeckan = p.veckaNu;
      if (p.veckor.length <= 1 || p.veckor.length % 4 === 0) signal(G, 'toast', { text: $t`${p.namn}: ${p.veckaNu} SÅLDA DENNA VECKA`, farg: 'gron' });
      p.veckaNu = 0;
    }
  }
}
export { datumText };
