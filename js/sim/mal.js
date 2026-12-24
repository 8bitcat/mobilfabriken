// De 28 målen (förlagans "GOAL n OF 28" med kontantbelöning). Ett i taget visas i kontoret.
import { NOD } from '../data/noder.js';
import { kontorsVarden } from './kontor.js';
import { tackning, bas, kBas } from './marknad.js';
import { modellVinst } from './projekt.js';
import { intakt, signal, nyhet, arKonsolSpel } from './spel.js';
import { kr } from './bas.js';
import { $t } from '../core/i18n.js';
import { APPLAGE } from '../core/applage.js';
import { F_VERKTYG, FRAMTIDSYTOR, framtidsytorAntal } from '../data/framtid.js';
import { geFramtidsyta, slagit } from './framtid.js';
import { KONSOLYTOR, K2_AR } from '../data/konsolkap2.js';
import { geKonsolyta, konsolytorAntal, kSlagit, framtidsspel, dromspelUte, visaHederssal } from './konsolkap2.js';

const salda = (G) => G.bolag.totaltSalda;
// en produkts sålda per vecka under de senaste n kalenderveckorna – en nedlagd telefon räknas bara
// för de veckor av perioden då den fortfarande såldes (marknadsandelen, bolagets värde)
export function senasteVeckor(G, p, n) {
  const kvar = p.aktiv ? n : Math.max(0, n - Math.floor((G.dag - (p.nedlagdDag ?? G.dag)) / 7));
  return kvar ? p.veckor.slice(-kvar) : [];   // OBS slice(-0) ger hela listan
}
// Sparningar från 0.1.x saknar flaggan kopteNyMobel. Årsstatistiken visar ändå om bolaget någon gång har
// betalat för en möbel (kategorin 'mobler' blir minus: ett köp kostar hela priset, en såld möbel ger halva
// tillbaka) – då har barnet redan köpt möbler och ska inte behöva göra det igen för att komma förbi mål 5.
const harBetaltMobler = (G) => Object.values(G.stat?.ar || {}).some((s) => (s?.per?.mobler || 0) < 0);
const andel = (G) => {
  // sålda senaste 4 veckorna / (16 × bas) ≈ marknadsandel i den del av världen man säljer i (samma bas som efterfrågan)
  const s = G.produkter.reduce((sum, p) => sum + senasteVeckor(G, p, 4).reduce((a, b) => a + b, 0), 0);
  return s / (16 * bas(G.dag, G) * Math.max(0.3, tackning(G)));
};
export const MAL = [
  { nr: 1, text: $t('STÄLL UT 2 BORD'), belopp: 20_000, klart: (G) => G.kontor.bord.filter(Boolean).length >= 2 },
  { nr: 2, text: $t('ANSTÄLL 2 PERSONER'), belopp: 30_000, klart: (G) => G.personal.length >= 2 },
  { nr: 3, text: $t('DESIGNA EN TELEFON'), belopp: 50_000, klart: (G) => G.projekt.length > 0 || G.produkter.length > 0 },
  { nr: 4, text: $t('LANSERA DIN FÖRSTA TELEFON'), belopp: 80_000, klart: (G) => G.bolag.lanseringar >= 1 },
  // klart vid första BETALDA möbeln (gratisfällborden i mål 1 och möbler ur förrådet räknas inte).
  { nr: 5, text: $t('KÖP NYA KONTORSMÖBLER'), belopp: 100_000, klart: (G) => !!G.flaggor.kopteNyMobel || harBetaltMobler(G) },
  { nr: 6, text: $t('FORSKA FRAM EN TEKNIK'), belopp: 120_000, klart: (G) => G.forskning.klara.length >= 1 },
  { nr: 7, text: $t('SÄLJ 100 TELEFONER'), belopp: 150_000, klart: (G) => salda(G) >= 100 },
  { nr: 8, text: $t('FÅ MINST 6,5 I BETYG'), belopp: 200_000, klart: (G) => G.bolag.bastaBetyg >= 6.5 },
  { nr: 9, text: $t('TJÄNA IN FABRIKEN'), belopp: 250_000, klart: (G) => G.produkter.some((p) => modellVinst(p) >= 0) },
  { nr: 10, text: $t('LANSERA TELEFON NUMMER 2'), belopp: 300_000, klart: (G) => G.bolag.lanseringar >= 2 },
  { nr: 11, text: $t('KÖR EN REKLAMKAMPANJ'), belopp: 400_000, klart: (G) => G.produkter.some((p) => p.kampanj !== 'ingen') },
  { nr: 12, text: $t('SÄLJ 1 000 TELEFONER'), belopp: 500_000, klart: (G) => salda(G) >= 1000 },
  { nr: 13, text: $t('TRIVSEL ★★'), belopp: 500_000, klart: (G) => kontorsVarden(G).trivselStj >= 2 },
  { nr: 14, text: $t('FLYTTA TILL ETT LITET KONTOR'), belopp: 800_000, klart: (G) => G.kontor.niva !== 'garage' },
  { nr: 15, text: $t('ANSTÄLL NÅGON MED ★★'), belopp: 600_000, klart: (G) => G.personal.some((p) => p.stjarnor >= 2) },
  { nr: 16, text: $t('FÅ MINST 7,5 I BETYG'), belopp: 1_000_000, klart: (G) => G.bolag.bastaBetyg >= 7.5 },
  { nr: 17, text: $t('BÖRJA SÄLJA I EUROPA'), belopp: 1_500_000, klart: (G) => G.marknad.regioner.includes('europa') },
  { nr: 18, text: $t('LANSERA EN SURFPLATTA'), belopp: 2_000_000, klart: (G) => G.bolag.enhetstyper.includes('platta') },
  { nr: 19, text: $t('10 % MARKNADSANDEL'), belopp: 2_500_000, klart: (G) => andel(G) >= 0.1 },
  { nr: 20, text: $t('FORSKA FRAM 25 TEKNIKER'), belopp: 3_000_000, klart: (G) => G.forskning.klara.length >= 25 },
  { nr: 21, text: $t('FLYTTA TILL EN KONTORSVÅNING'), belopp: 4_000_000, klart: (G) => ['vaning', 'studio', 'hk'].includes(G.kontor.niva) },
  { nr: 22, text: $t('BYGG ETT EGET OPERATIVSYSTEM'), belopp: 6_000_000, klart: (G) => G.forskning.klara.includes('del-os-eget') },
  { nr: 23, text: $t('LANSERA EN SMARTKLOCKA'), belopp: 8_000_000, klart: (G) => G.bolag.enhetstyper.includes('klocka') },
  { nr: 24, text: $t('FÅ MINST 9,0 I BETYG'), belopp: 10_000_000, klart: (G) => G.bolag.bastaBetyg >= 9 },
  { nr: 25, text: $t('FLYTTA TILL EN STUDIO'), belopp: 15_000_000, klart: (G) => ['studio', 'hk'].includes(G.kontor.niva) },
  { nr: 26, text: $t('SÄLJ I HELA VÄRLDEN'), belopp: 25_000_000, klart: (G) => G.marknad.regioner.length >= 4 },
  { nr: 27, text: $t('FORSKA FRAM 100 TEKNIKER'), belopp: 40_000_000, klart: (G) => G.forskning.klara.length >= 100 },
  { nr: 28, text: $t('FLYTTA TILL ETT HUVUDKONTOR'), belopp: 100_000_000, klart: (G) => G.kontor.niva === 'hk' },
  // 🚀 KAPITEL 2 – FRAMTIDSMÅLEN (0.21.0): efter huvudkontoret, 2027–2035. yta = framtidsytan målet ger (data/framtid.js).
  { nr: 29, framtid: true, text: $t('FORSKA FRAM EN FRAMTIDSTEKNIK'), belopp: 150_000_000, klart: (G) => G.forskning.klara.some((id) => (NOD[id]?.ar || 0) >= 2027 && NOD[id]?.linje === 'telefon') },
  { nr: 30, framtid: true, text: $t('LANSERA EN TELEFON MED 6G'), belopp: 200_000_000, yta: 'plasma', klart: (G) => G.produkter.some((p) => ['6g', '6gsat'].includes(p.design?.val?.nat)) },
  { nr: 31, framtid: true, text: $t('FÅ HÖGRE BETYG ÄN NOVA AI'), belopp: 250_000_000, klart: (G) => slagit(G, 'nova') },
  { nr: 32, framtid: true, text: $t('HA 5 EGNA BUTIKER'), belopp: 300_000_000, yta: 'aurora', klart: (G) => (G.butiker || []).length >= 5 },
  { nr: 33, framtid: true, text: $t('FÅ MINST 9,5 I BETYG'), belopp: 400_000_000, klart: (G) => G.bolag.bastaBetyg >= 9.5 },
  { nr: 34, framtid: true, text: $t('FORSKA FRAM KVANTCHIPET'), belopp: 500_000_000, yta: 'obsidian', klart: (G) => G.forskning.klara.includes('del-chip-kvant') },
  { nr: 35, framtid: true, text: $t('SÄLJ 20 MILJONER ENHETER'), belopp: 700_000_000, klart: (G) => salda(G) >= 20_000_000 },
  { nr: 36, framtid: true, text: $t('LANSERA EN TELEFON MED HOLOGRAFISK SKÄRM'), belopp: 1_000_000_000, yta: 'parlemor', klart: (G) => G.produkter.some((p) => p.design?.val?.skarmteknik === 'holo') },
  { nr: 37, framtid: true, text: $t('FORSKA FRAM FRAMTIDENS FEM VERKTYG'), belopp: 1_500_000_000, yta: 'nebulosa', klart: (G) => F_VERKTYG.every((v) => G.forskning.klara.includes('tverk-' + v.id)) },
  { nr: 38, framtid: true, text: $t('FÅ HÖGRE BETYG ÄN ZENIT'), belopp: 3_000_000_000, yta: 'kvarts', klart: (G) => slagit(G, 'zenit') },
];
// trappa 2 (nya bolag, sim/spel.js): samma mål, men det största försäljningsmålet räcker till efter 2035
const MAL2 = MAL.map((m) => (m.nr === 35 ? { ...m, text: $t('SÄLJ 130 MILJONER ENHETER'), klart: (G) => salda(G) >= 130_000_000 } : m));
// trappa 3 (bolag startade från 24 dec 2026): 130 miljoner räckte bara till dag 20 i mätningen, 210 miljoner till dag 21
const MAL3 = MAL.map((m) => (m.nr === 35 ? { ...m, text: $t('SÄLJ 210 MILJONER ENHETER'), klart: (G) => salda(G) >= 210_000_000 } : m));
export const GRUNDMAL = 28;   // mål 1–28 (förlagans trappa); telefonspelets 29–38 är kapitel 2
// Konsolspelets 28 mål (1982 →): samma trappa som telefonernas, med studios, spel och telefonavdelningen.
const konsoler = (G) => G.produkter.filter((p) => p.design.linje === 'konsol');
const slappta = (G) => (G.k?.spel || []).filter((s) => s.status === 'ute' || s.status === 'slut');
const kAndel = (G) => {
  const s = konsoler(G).reduce((sum, p) => sum + senasteVeckor(G, p, 4).reduce((a, b) => a + b, 0), 0);
  return s / (16 * kBas(G.dag) * Math.max(0.3, tackning(G)));
};
export const K_MAL = [
  { nr: 1, text: $t('STÄLL UT 2 BORD'), belopp: 20_000, klart: (G) => G.kontor.bord.filter(Boolean).length >= 2 },
  { nr: 2, text: $t('ANSTÄLL 2 PERSONER'), belopp: 30_000, klart: (G) => G.personal.length >= 2 },
  { nr: 3, text: $t('DESIGNA EN SPELKONSOL'), belopp: 50_000, klart: (G) => G.projekt.some((p) => p.design.linje === 'konsol') || konsoler(G).length > 0 },
  { nr: 4, text: $t('LANSERA DIN FÖRSTA KONSOL'), belopp: 80_000, klart: (G) => konsoler(G).length >= 1 },
  { nr: 5, text: $t('KÖP NYA KONTORSMÖBLER'), belopp: 100_000, klart: (G) => !!G.flaggor.kopteNyMobel || harBetaltMobler(G) },
  { nr: 6, text: $t('FORSKA FRAM EN TEKNIK'), belopp: 120_000, klart: (G) => G.forskning.klara.length >= 1 },
  { nr: 7, text: $t('SÄLJ 100 KONSOLER'), belopp: 150_000, klart: (G) => salda(G) >= 100 },
  { nr: 8, text: $t('SÄG JA TILL EN SPELSTUDIO'), belopp: 200_000, klart: (G) => (G.flaggor.avtal || 0) >= 1 },
  { nr: 9, text: $t('TJÄNA IN FABRIKEN'), belopp: 250_000, klart: (G) => G.produkter.some((p) => modellVinst(p) >= 0) },
  { nr: 10, text: $t('FÅ MINST 6,5 I BETYG'), belopp: 300_000, klart: (G) => G.bolag.bastaBetyg >= 6.5 },
  { nr: 11, text: $t('SLÄPP 3 SPEL TILL DINA KONSOLER'), belopp: 300_000, klart: (G) => slappta(G).length >= 3 },
  { nr: 12, text: $t('SÄLJ 1 000 KONSOLER'), belopp: 400_000, klart: (G) => salda(G) >= 1000 },
  { nr: 13, text: $t('TRIVSEL ★★'), belopp: 500_000, klart: (G) => kontorsVarden(G).trivselStj >= 2 },
  { nr: 14, text: $t('FLYTTA TILL ETT LITET KONTOR'), belopp: 800_000, klart: (G) => G.kontor.niva !== 'garage' },
  { nr: 15, text: $t('GÖR ETT EGET SPEL TILL'), belopp: 600_000, klart: (G) => (G.flaggor.egetSpel || 0) >= 1 },
  { nr: 16, text: $t('FÅ ETT ★★★★-SPEL'), belopp: 1_000_000, klart: (G) => slappta(G).some((s) => s.stj >= 4) },
  { nr: 17, text: $t('BÖRJA SÄLJA I EUROPA'), belopp: 1_500_000, klart: (G) => G.marknad.regioner.includes('europa') },
  { nr: 18, text: $t('LANSERA EN FICKKONSOL'), belopp: 2_000_000, klart: (G) => G.bolag.enhetstyper.includes('ficka') },
  { nr: 19, text: $t('FÅ ETT ★★★★★-SPEL'), belopp: 2_500_000, klart: (G) => slappta(G).some((s) => s.stj >= 5) },
  { nr: 20, text: $t('FORSKA FRAM 25 TEKNIKER'), belopp: 3_000_000, klart: (G) => G.forskning.klara.length >= 25 },
  { nr: 21, text: $t('FLYTTA TILL EN KONTORSVÅNING'), belopp: 4_000_000, klart: (G) => ['vaning', 'studio', 'hk'].includes(G.kontor.niva) },
  { nr: 22, text: $t('LANSERA EN KONSOL MED CD'), belopp: 6_000_000, klart: (G) => konsoler(G).some((p) => ['cd', 'dvd', 'bluray', 'ladda', 'ssd'].includes(p.design.val.media)) },
  { nr: 23, text: $t('10 % MARKNADSANDEL'), belopp: 8_000_000, klart: (G) => kAndel(G) >= 0.1 },
  { nr: 24, text: $t('FÅ MINST 9,0 I BETYG'), belopp: 10_000_000, klart: (G) => G.bolag.bastaBetyg >= 9 },
  { nr: 25, text: $t('FLYTTA TILL EN STUDIO'), belopp: 15_000_000, klart: (G) => ['studio', 'hk'].includes(G.kontor.niva) },
  { nr: 26, text: $t('SÄLJ I HELA VÄRLDEN'), belopp: 25_000_000, klart: (G) => G.marknad.regioner.length >= 4 },
  // Console Empire har ingen telefonavdelning: där är mål 27 en hybridkonsol (2017)
  APPLAGE === 'konsol'
    ? { nr: 27, text: $t('LANSERA EN HYBRIDKONSOL'), belopp: 40_000_000, klart: (G) => G.bolag.enhetstyper.includes('hybrid') }
    : { nr: 27, text: $t('ÖPPNA TELEFONAVDELNINGEN'), belopp: 40_000_000, klart: (G) => !!G.flaggor.mobil },
  { nr: 28, text: $t('FLYTTA TILL ETT HUVUDKONTOR'), belopp: 100_000_000, klart: (G) => G.kontor.niva === 'hk' },
  // 🚀 KAPITEL 2 – NÄSTA NIVÅ (0.24.0, docs/KONSOLKAPITEL2.md): 2027–2060. yta = konsolytan målet ger (data/konsolkap2.js)
  { nr: 29, framtid: true, text: $t('FORSKA FRAM EN FRAMTIDSTEKNIK'), belopp: 150_000_000, klart: (G) => G.forskning.klara.some((id) => (NOD[id]?.ar || 0) >= K2_AR && NOD[id]?.linje === 'konsol') },
  { nr: 30, framtid: true, text: $t('LANSERA ETT HOLOBORD'), belopp: 200_000_000, yta: 'arkadglod', klart: (G) => G.bolag.enhetstyper.includes('holobord') },
  { nr: 31, framtid: true, text: $t('FÅ HÖGRE BETYG ÄN NIMBA ALBA'), belopp: 250_000_000, klart: (G) => kSlagit(G, 'alba') },
  { nr: 32, framtid: true, text: $t('SLÄPP 3 EGNA FRAMTIDSSPEL'), belopp: 300_000_000, yta: 'mintneon', klart: (G) => framtidsspel(G) >= 3 },
  { nr: 33, framtid: true, text: $t('VINN ÅRETS KONSOL 3 GÅNGER EFTER 2026'), belopp: 400_000_000, yta: 'sockervadd', klart: (G) => (G.k?.galaFramtid || 0) >= 3 },
  { nr: 34, framtid: true, text: $t('FORSKA FRAM KVANTPROCESSORN'), belopp: 500_000_000, klart: (G) => G.forskning.klara.includes('kdel-cpu-kvant') },
  { nr: 35, framtid: true, text: $t('SÄLJ 60 MILJONER KONSOLER'), belopp: 700_000_000, yta: 'djuphav', klart: (G) => salda(G) >= 60_000_000 },
  { nr: 36, framtid: true, text: $t('LANSERA EN KONSOL MED HOLOGRAFIK'), belopp: 1_000_000_000, yta: 'soluppgang', klart: (G) => konsoler(G).some((p) => p.design.val.grafik === 'holo') },
  { nr: 37, framtid: true, text: $t('FÅ HÖGRE BETYG ÄN TRILLIA OMEGA'), belopp: 1_500_000_000, yta: 'skymning', klart: (G) => kSlagit(G, 'omega') },
  { nr: 38, framtid: true, text: $t('SLÄPP DRÖMSPELET'), belopp: 3_000_000_000, klart: dromspelUte },
];
// trappa 3 (bolag startade från 24 dec 2026): samma tio framtidsmål, men försäljningsmålet kommer näst sist och är 150 miljoner.
// Med 60 miljoner och DRÖMSPELET 2055 var allt klart dag 20 i mätningen. DRÖMSPELET är fortfarande avslutet.
const kMal = (nr) => K_MAL.find((m) => m.nr === nr), somNr = (m, nr, o) => ({ ...m, nr, belopp: kMal(nr).belopp, ...o });
const K_MAL3 = K_MAL.map((m) => (m.nr === 35 ? somNr(kMal(36), 35) : m.nr === 36 ? somNr(kMal(37), 36)
  : m.nr === 37 ? somNr(kMal(35), 37, { text: $t('SÄLJ 150 MILJONER KONSOLER'), klart: (G) => salda(G) >= 150_000_000 }) : m));
export const malLista = (G) => (arKonsolSpel(G) ? (G.trappa >= 3 ? K_MAL3 : K_MAL) : G.trappa >= 3 ? MAL3 : G.trappa >= 2 ? MAL2 : MAL);
export const nastaMal = (G) => malLista(G).find((m) => !G.mal.klara.includes(m.nr)) || null;
export const marknadsandel = (G) => (arKonsolSpel(G) ? kAndel(G) : andel(G));

// mål klaras i ordning (förlagan visar ett i taget) – men flera kan bockas av samma dag
export function kollaMal(G) {
  const ML = malLista(G);
  for (let i = 0; i < ML.length; i++) {
    const m = nastaMal(G); if (!m || !m.klart(G)) return;
    G.mal.klara.push(m.nr); globalThis.balans8?.niva(m.nr);   // 📊 speltiden till varje mål (balans8.js), jämförs med balansroboten
    intakt(G, m.belopp, 'mal');
    if (m.framtid) {
      // 🚀 kapitel 2: framtidsmålet (29–38) – räknas för sig, och några ger en framtidsyta
      const yta = m.yta ? (arKonsolSpel(G) ? geKonsolyta : geFramtidsyta)(G, m.yta) : '';
      nyhet(G, 'DU', $t`FRAMTIDSMÅL ${m.nr - GRUNDMAL} AV ${ML.length - GRUNDMAL} KLART: ${m.text}. BELÖNING ${kr(m.belopp)}.`);
      signal(G, 'mal', { nr: m.nr, framtid: true, av: ML.length - GRUNDMAL, text: m.text, belopp: m.belopp, yta, konfetti: true, ljud: 'mal' });
      globalThis.stats8?.h('f_mal:' + m.nr);
      if (m.nr === ML[ML.length - 1].nr) arKonsolSpel(G) ? visaHederssal(G) : signal(G, 'stor', { rubrik: $t('KAPITEL 2 KLART!'), text: $t('ALLA TIO FRAMTIDSMÅL ÄR KLARA. DITT BOLAG ÄGER FRAMTIDEN.'), konfetti: true, ljud: 'mal' });
      continue;
    }
    nyhet(G, 'DU', $t`MÅL ${m.nr} AV 28 KLART: ${m.text}. BELÖNING ${kr(m.belopp)}.`);
    signal(G, 'mal', { nr: m.nr, text: m.text, belopp: m.belopp, konfetti: true, ljud: 'mal' });
  }
}
// utmärkelser: kosmetiska bedrifter (konsolspelet har några egna, se K_UTMARKELSER)
export const UTMARKELSER = [
  { id: 'hej', namn: $t('HEJ VÄRLDEN'), text: $t('LANSERA DIN FÖRSTA TELEFON'), klart: (G) => G.bolag.lanseringar >= 1 },
  { id: 'tusen', namn: $t('TUSENKLUBBEN'), text: $t('SÄLJ 1 000 TELEFONER'), klart: (G) => G.bolag.totaltSalda >= 1000 },
  { id: 'miljon', namn: $t('MILJONEN'), text: $t('SÄLJ 1 000 000 TELEFONER'), klart: (G) => G.bolag.totaltSalda >= 1e6 },
  { id: 'nia', namn: $t('NIOAN'), text: $t('FÅ 9,0 ELLER MER'), klart: (G) => G.bolag.bastaBetyg >= 9 },
  { id: 'tia', namn: $t('PERFEKT TIA'), text: $t('FÅ 10,0'), klart: (G) => G.bolag.bastaBetyg >= 10 },
  { id: 'flopp', namn: $t('TOMATEN'), text: $t('FLOPPA MED UNDER 5,0'), klart: (G) => G.produkter.some((p) => p.betyg < 5) },
  { id: 'labb', namn: $t('LABBRÅTTAN'), text: $t('FORSKA FRAM 50 TEKNIKER'), klart: (G) => G.forskning.klara.length >= 50 },
  { id: 'allt', namn: $t('ALLT VETANDE'), text: $t('FORSKA FRAM ALLA 144 TEKNIKER'), klart: (G) => G.forskning.klara.length >= 144 },
  { id: 'fem', namn: $t('FAMILJEN'), text: $t('LANSERA FEM OLIKA SORTERS ENHETER'), klart: (G) => G.bolag.enhetstyper.length >= 5 },
  // 🚀 kapitel 2 (0.21.0)
  { id: 'husdjur', namn: $t('KONTORSDJURET'), text: $t('SKAFFA ETT HUSDJUR TILL KONTORET'), klart: (G) => harHusdjur(G) },
  { id: 'kapitel2', namn: $t('FRAMTIDENS BOLAG'), text: $t('KLARA ALLA TIO FRAMTIDSMÅL'), klart: (G) => G.mal.klara.includes(38) },
  { id: 'samlare', namn: $t('FRAMTIDSSAMLAREN'), text: $t('SAMLA ALLA SEX FRAMTIDSYTOR'), klart: (G) => framtidsytorAntal(G) >= FRAMTIDSYTOR.length },
];
// ett husdjur någonstans i kontoret eller i förrådet (data/katalog.js, djur: true)
const DJUR = new Set(['kontorskatt', 'kontorshund', 'akvarium', 'robothund', 'holokatt']);
export const harHusdjur = (G) => [...(G.kontor?.golv || []), ...(G.kontor?.forrad || [])].some((id) => DJUR.has(id));
export const K_UTMARKELSER = [
  { id: 'pang', namn: $t('PANG!'), text: $t('LANSERA DIN FÖRSTA KONSOL'), klart: (G) => konsoler(G).length >= 1 },
  { id: 'tusen', namn: $t('TUSENKLUBBEN'), text: $t('SÄLJ 1 000 KONSOLER'), klart: (G) => G.bolag.totaltSalda >= 1000 },
  { id: 'miljon', namn: $t('MILJONEN'), text: $t('SÄLJ 1 000 000 KONSOLER'), klart: (G) => G.bolag.totaltSalda >= 1e6 },
  { id: 'nia', namn: $t('NIOAN'), text: $t('FÅ 9,0 ELLER MER'), klart: (G) => G.bolag.bastaBetyg >= 9 },
  { id: 'tia', namn: $t('PERFEKT TIA'), text: $t('FÅ 10,0'), klart: (G) => G.bolag.bastaBetyg >= 10 },
  { id: 'flopp', namn: $t('TOMATEN'), text: $t('FLOPPA MED UNDER 5,0'), klart: (G) => G.produkter.some((p) => p.betyg < 5) },
  { id: 'bibliotek', namn: $t('BIBLIOTEKARIEN'), text: $t('20 SPEL TILL DINA KONSOLER'), klart: (G) => slappta(G).length >= 20 },
  { id: 'exklusiv', namn: $t('BARA HOS OSS'), text: $t('SLÄPP ETT EXKLUSIVT SPEL'), klart: (G) => slappta(G).some((s) => s.exklusiv) },
  { id: 'labb', namn: $t('LABBRÅTTAN'), text: $t('FORSKA FRAM 50 TEKNIKER'), klart: (G) => G.forskning.klara.length >= 50 },
  { id: 'fem', namn: $t('FAMILJEN'), text: $t('LANSERA FEM OLIKA SORTERS ENHETER'), klart: (G) => G.bolag.enhetstyper.length >= 5 },
  { id: 'gta', namn: $t('SISTA SPELET'), text: $t('FÅ BILTJUVEN VI'), klart: (G) => slappta(G).some((s) => s.final) },
  // 🚀 kapitel 2 (0.24.0)
  { id: 'holobord', namn: $t('RUNT BORDET'), text: $t('LANSERA ETT HOLOBORD'), klart: (G) => G.bolag.enhetstyper.includes('holobord') },
  { id: 'k2samlare', namn: $t('YTSAMLAREN'), text: $t('SAMLA ALLA SEX KONSOLYTOR'), klart: (G) => konsolytorAntal(G) >= KONSOLYTOR.length },
  { id: 'kapitel2', namn: $t('DRÖMBOLAGET'), text: $t('KLARA ALLA TIO FRAMTIDSMÅL'), klart: (G) => G.mal.klara.includes(38) },
];
export const utmarkelseLista = (G) => (arKonsolSpel(G) ? K_UTMARKELSER : UTMARKELSER);
export function kollaUtmarkelser(G) {
  for (const u of utmarkelseLista(G)) if (!G.mal.utmarkelser.includes(u.id) && u.klart(G)) {
    G.mal.utmarkelser.push(u.id);
    nyhet(G, 'DU', $t`${G.bolag.namn} FICK UTMÄRKELSEN "${u.namn}".`);
    signal(G, 'toast', { text: $t`UTMÄRKELSE: ${u.namn}`, farg: 'guld' });
  }
}
export { NOD };
