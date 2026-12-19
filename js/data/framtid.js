// 🚀 FRAMTIDEN – KAPITEL 2 (0.21.0 / app 1.5, Carl 19 dec via tornet: «Bygg om … expansion E1–E6»).
// Telefonspelet fortsatte redan efter Slutgalan 2027 med påhittade delar (0.14.0 s5). Nu blir 2027–2035 ett eget kapitel:
//   E1 tio framtidsmål (mål 29–38), sex framtidshändelser med stigande svårighet, fem nya verktyg och sex nya funktioner
//   E2 tre nya rivaler som kommer in 2027, 2030 och 2033 (starkare för varje), och fem husdjur till kontoret
//   E3 sex framtidsytor som framtidsmålen ger, och den hemliga ytan PRISMA när samlingen är komplett
//   E4 köpet FRAMTIDSPAKETET (alla sex framtidsytor i alla bolag)
//   E5 prestationer i Game Center och tre nya utmärkelser
// Bara telefonspelet (Smartphone Empire och webbens snabbstart). Konsolspelet rörs inte.
import { $t } from '../core/i18n.js';

// ---------- E2: rivalerna som kommer in i framtiden ----------
// Samma fält som RIVALER (data/varld.js) + ar = året de släpper sin första modell. offset ökar: varje ny rival är
// starkare än alla förlagans nio (högst +0,8), så kapitlet blir svårare ju längre man spelar.
export const FRAMTIDSRIVALER = [
  { id: 'nova', ar: 2027, bolag: $t('NOVA AI'), modell: $t('SYNAPS'), offset: 1.0, prisF: 1.2, dag: 120, farg: 0x8e5bd1, karaktar: $t('AI I ALLT, ÄVEN I LADDAREN') },
  { id: 'orbita', ar: 2030, bolag: $t('ORBITA'), modell: $t('STJÄRNLÄNK'), offset: 1.2, prisF: 1.25, dag: 200, farg: 0x2ac8c8, karaktar: $t('TELEFONER SOM PRATAR MED SATELLITER') },
  { id: 'zenit', ar: 2033, bolag: $t('ZENIT'), modell: $t('KVANTUM'), offset: 1.5, prisF: 1.4, dag: 280, farg: 0xe8b230, karaktar: $t('KVANTTEKNIK, ALLTID ETT STEG FÖRE') },
];

// ---------- E1: framtidshändelserna (läggs till HANDELSER i data/varld.js) ----------
// delBonus = telefoner med minst den delen säljer faktor gånger mer (sim/marknad.js aktivaEffekter). Senare år = hårdare.
export const F_HANDELSER = [
  { id: 'f-aibubbla', framtid: true, namn: $t('AI-BUBBLAN'), text: $t('ALLA VILL HA AI. TELEFONER MED EGET OS + AI ELLER BÄTTRE SÄLJER 25 % MER.'), vid: { ar: 2027, dag: 70 }, langd: 120, effekt: { delBonus: { grupp: 'os', min: 'egetai', faktor: 1.25 } } },
  { id: 'f-chipkrig', framtid: true, namn: $t('CHIPKRIGET'), text: $t('LÄNDERNA BRÅKAR OM CHIPFABRIKERNA. ALLA DELAR KOSTAR 30 % MER.'), vid: { ar: 2028, dag: 150 }, langd: 90, effekt: { styck: 1.3 } },
  { id: 'f-rymdracet', framtid: true, namn: $t('RYMDRACET'), text: $t('SATELLITERNA ÄR UPPE. TELEFONER MED 6G SÄLJER 30 % MER.'), vid: { ar: 2030, dag: 40 }, langd: 150, effekt: { delBonus: { grupp: 'nat', min: '6g', faktor: 1.3 } } },
  { id: 'f-klimatlag', framtid: true, namn: $t('KLIMATLAGEN'), text: $t('NY SKATT PÅ GAMLA BATTERIER. ALL EFTERFRÅGAN −15 %, MEN GRAFENBATTERIER SÄLJER 35 % MER.'), vid: { ar: 2031, dag: 120 }, langd: 120, effekt: { efterfragan: 0.85, delBonus: { grupp: 'batteri', min: 'grafen', faktor: 1.35 } } },
  { id: 'f-holofeber', framtid: true, namn: $t('HOLOFEBERN'), text: $t('ALLA VILL RINGA SOM HOLOGRAM. HOLOGRAFISKA SKÄRMAR SÄLJER 40 % MER.'), vid: { ar: 2033, dag: 90 }, langd: 150, effekt: { delBonus: { grupp: 'skarmteknik', min: 'holo', faktor: 1.4 } } },
  { id: 'f-krasch', framtid: true, namn: $t('STORA KRASCHEN'), text: $t('BÖRSERNA RASAR. ALL EFTERFRÅGAN −30 %. HÅLL I PENGARNA.'), vid: { ar: 2034, dag: 200 }, langd: 120, effekt: { efterfragan: 0.7 } },
];

// ---------- E1: FÖRETAGETS nya verktyg (läggs sist i T_VERKTYG, ett per rad) ----------
export const F_VERKTYG = [
  { id: 'aiabonnemang', namn: $t('AI-ABONNEMANGET'), ar: 2027, effekt: 'pass', fp: 2300 },
  { id: 'robotteam', namn: $t('ROBOTTEAMET'), ar: 2028, effekt: 'bygg', fp: 2500 },
  { id: 'kvantlabb', namn: $t('KVANTLABBET'), ar: 2029, effekt: 'forsk', fp: 2600 },
  { id: 'hologramreklam', namn: $t('HOLOGRAMREKLAM'), ar: 2030, effekt: 'salj', fp: 2800 },
  { id: 'nanofabrik', namn: $t('NANOFABRIKEN'), ar: 2031, effekt: 'fabrik', fp: 3000 },
];

// ---------- E3: framtidsytorna ----------
// Lagras i G.legendariska som de legendariska (designern visar dem som 'leg-<id>', arvet tar med dem). Framtidsmålen
// ger en var (mål 30, 32, 34, 36, 37, 38). PRISMA är hemlig: den kommer när alla sex är samlade (samlarpriset).
export const FRAMTIDSYTOR = [
  { id: 'plasma', namn: $t('PLASMA'), farg: '#ff4fd8' },
  { id: 'aurora', namn: $t('AURORA'), farg: '#5ff0b0' },
  { id: 'obsidian', namn: $t('OBSIDIAN'), farg: '#2a2236' },
  { id: 'parlemor', namn: $t('PÄRLEMOR'), farg: '#f0e6f8' },
  { id: 'nebulosa', namn: $t('NEBULOSA'), farg: '#7a3ad8' },
  { id: 'kvarts', namn: $t('KVARTS'), farg: '#f8c0d0' },
];
export const PRISMA = { id: 'prisma', namn: $t('PRISMA'), farg: '#ffe066' };
export const SAMLARPRIS = 1_000_000_000;
export const harFramtidsyta = (G, id) => !!G?.legendariska?.includes(id);
export const framtidsytorAntal = (G) => FRAMTIDSYTOR.filter((y) => harFramtidsyta(G, y.id)).length;

// ---------- E2: husdjuren (läggs i möbelkatalogens TRIVSEL, data/katalog.js) ----------
// ar = året de finns i butiken (robothunden och holokatten är framtidens). ny = «NY»-märket i BYGG.
export const HUSDJUR = ['kontorskatt', 'kontorshund', 'akvarium', 'robothund', 'holokatt'];
