// Konsolvärlden: rivalkonsolerna på riktiga årtal, studiorna, spelen de kan göra till din konsol och
// konsolmarknadens händelser. Alla namn är påhittade (docs/KONSOLPLAN.md).
import { $t } from '../core/i18n.js';
import { K2_RIVALER, K2_SPEL, K2_EGNA, K2_SERIER, K2_VERKTYG, K2_HANDELSER } from './konsolkap2.js';

// Rivalkonsoler. ar/dag = lansering i Europa (dag på året), offset = betyg mot årets snitt, prisF = pris mot
// rimligt pris, liv = år den säljer, modell = 3D-modellen i js/konsol/ (för nyheter, museum och reklam).
// HOSHI- och AXIOM-generationerna lanseras med flit ett år som ingen verklig förebild lanserades i, i någon del av
// världen (App Review 2.3.10, 2026-12-12). Listan hålls i lanseringsordning (rivalNamn i sim/konsol.js läser den så).
export const K_RIVALER = [
  { id: 'solar', namn: $t('ORBITEK SOLAR'), bolag: $t('ORBITEK'), vd: 'orbitek', ar: 1980, dag: 200, enhet: 'hem', offset: -0.4, prisF: 0.8, liv: 6, modell: 'konsol-ataro' },
  { id: 'tango', namn: $t('DATATRON TANGO'), bolag: $t('DATATRON'), vd: 'datatron', ar: 1982, dag: 240, enhet: 'hem', offset: 0.3, prisF: 1.3, liv: 10, modell: 'konsol-hemdator' },
  { id: 'onyx', namn: $t('LUMA ONYX'), bolag: $t('LUMA'), vd: 'luma', ar: 1982, dag: 280, enhet: 'hem', offset: 0.2, prisF: 1.0, liv: 3, modell: 'konsol-koleko' },
  { id: 'arko', namn: $t('TENKO ARKO'), bolag: $t('TENKO'), vd: 'tenko', ar: 1986, dag: 250, enhet: 'hem', offset: 0.8, prisF: 0.95, liv: 9, modell: 'konsol-lada' },
  { id: 'vektor', namn: $t('TORA VEKTOR'), bolag: $t('TORA'), vd: 'tora', ar: 1987, dag: 150, enhet: 'hem', offset: 0.3, prisF: 0.9, liv: 6, modell: 'konsol-mastersystem' },
  { id: 'piko', namn: $t('TENKO PIKO'), bolag: $t('TENKO'), vd: 'tenko', ar: 1989, dag: 270, enhet: 'ficka', offset: 0.6, prisF: 0.85, liv: 10, modell: 'konsol-ficka' },
  { id: 'diskus', namn: $t('TORA DISKUS'), bolag: $t('TORA'), vd: 'tora', ar: 1990, dag: 330, enhet: 'hem', offset: 0.5, prisF: 0.95, liv: 7, modell: 'konsol-megadrive' },
  { id: 'aria', namn: $t('TENKO ARIA'), bolag: $t('TENKO'), vd: 'tenko', ar: 1992, dag: 100, enhet: 'hem', offset: 0.8, prisF: 1.0, liv: 7, modell: 'konsol-snes' },
  { id: 'elipso', namn: $t('TORA ELIPSO'), bolag: $t('TORA'), vd: 'tora', ar: 1995, dag: 190, enhet: 'hem', offset: 0.1, prisF: 1.1, liv: 4, modell: 'konsol-saturnus' },
  { id: 'mira', namn: $t('HOSHI MIRA'), bolag: $t('HOSHI'), vd: 'hoshi', ar: 1996, dag: 20, enhet: 'hem', offset: 0.9, prisF: 0.95, liv: 9, modell: 'konsol-skiva' },
  { id: 'kaskad', namn: $t('TENKO KASKAD'), bolag: $t('TENKO'), vd: 'tenko', ar: 1997, dag: 60, enhet: 'hem', offset: 0.7, prisF: 1.0, liv: 6, modell: 'konsol-n64' },
  { id: 'lux', namn: $t('TENKO LUX'), bolag: $t('TENKO'), vd: 'tenko', ar: 1998, dag: 320, enhet: 'ficka', offset: 0.5, prisF: 0.8, liv: 5, modell: 'konsol-gbc' },
  { id: 'vortex', namn: $t('TORA VORTEX'), bolag: $t('TORA'), vd: 'tora', ar: 1999, dag: 286, enhet: 'hem', offset: 0.6, prisF: 0.9, liv: 3, modell: 'konsol-dromcast' },
  { id: 'rigel', namn: $t('HOSHI RIGEL'), bolag: $t('HOSHI'), vd: 'hoshi', ar: 2001, dag: 45, enhet: 'hem', offset: 1.0, prisF: 1.0, liv: 12, modell: 'konsol-torn00' },
  { id: 'kvadra', namn: $t('TENKO KVADRA'), bolag: $t('TENKO'), vd: 'tenko', ar: 2002, dag: 123, enhet: 'hem', offset: 0.5, prisF: 0.85, liv: 5, modell: 'konsol-gamekub' },
  { id: 'prima', namn: $t('AXIOM PRIMA'), bolag: $t('AXIOM'), vd: 'axiom', ar: 2003, dag: 40, enhet: 'hem', offset: 0.7, prisF: 1.05, liv: 5, modell: 'konsol-xlada' },
  { id: 'folio', namn: $t('TENKO FOLIO'), bolag: $t('TENKO'), vd: 'tenko', ar: 2005, dag: 70, enhet: 'ficka', offset: 0.8, prisF: 0.8, liv: 8, modell: 'konsol-ds' },
  { id: 'parabol', namn: $t('AXIOM PARABOL'), bolag: $t('AXIOM'), vd: 'axiom', ar: 2006, dag: 60, enhet: 'hem', offset: 0.9, prisF: 1.05, liv: 9, modell: 'konsol-x360' },
  { id: 'canto', namn: $t('TENKO CANTO'), bolag: $t('TENKO'), vd: 'tenko', ar: 2006, dag: 342, enhet: 'hem', offset: 0.6, prisF: 0.75, liv: 7, modell: 'konsol-smal' },
  { id: 'spica', namn: $t('HOSHI SPICA'), bolag: $t('HOSHI'), vd: 'hoshi', ar: 2008, dag: 30, enhet: 'hem', offset: 0.7, prisF: 1.35, liv: 9, modell: 'konsol-ps3' },
  { id: 'tablo', namn: $t('TENKO TABLO'), bolag: $t('TENKO'), vd: 'tenko', ar: 2012, dag: 334, enhet: 'hem', offset: 0.1, prisF: 0.9, liv: 5, modell: 'konsol-viu' },
  { id: 'deneb', namn: $t('HOSHI DENEB'), bolag: $t('HOSHI'), vd: 'hoshi', ar: 2014, dag: 50, enhet: 'hem', offset: 1.0, prisF: 1.0, liv: 8, modell: 'konsol-ps4' },
  { id: 'linea', namn: $t('AXIOM LINEA'), bolag: $t('AXIOM'), vd: 'axiom', ar: 2014, dag: 110, enhet: 'hem', offset: 0.5, prisF: 1.1, liv: 7, modell: 'konsol-xladaett' },
  { id: 'ambi', namn: $t('TENKO AMBI'), bolag: $t('TENKO'), vd: 'tenko', ar: 2017, dag: 61, enhet: 'hybrid', offset: 1.0, prisF: 0.95, liv: 8, modell: 'konsol-hybrid' },
  { id: 'panorama', namn: $t('PANORAMA VR'), bolag: $t('PANORAMA'), vd: 'panorama', ar: 2019, dag: 140, enhet: 'vr', offset: 0.4, prisF: 0.9, liv: 5, modell: 'konsol-kvest' },
  { id: 'antares', namn: $t('HOSHI ANTARES'), bolag: $t('HOSHI'), vd: 'hoshi', ar: 2021, dag: 45, enhet: 'hem', offset: 1.0, prisF: 1.0, liv: 7, modell: 'konsol-torn20' },
  { id: 'obelisk', namn: $t('AXIOM OBELISK'), bolag: $t('AXIOM'), vd: 'axiom', ar: 2021, dag: 110, enhet: 'hem', offset: 0.8, prisF: 1.0, liv: 7, modell: 'konsol-seriex' },
  { id: 'forge', namn: $t('FORGE GO'), bolag: $t('FORGE'), vd: 'forge', ar: 2022, dag: 55, enhet: 'ficka', offset: 0.6, prisF: 1.0, liv: 5, modell: 'konsol-angdack' },
  { id: 'meridian', namn: $t('TENKO MERIDIAN'), bolag: $t('TENKO'), vd: 'tenko', ar: 2025, dag: 155, enhet: 'hybrid', offset: 1.0, prisF: 1.0, liv: 6, modell: 'konsol-svitsch2' },
  ...K2_RIVALER,   // 🚀 kapitel 2 (2028–)
];
// Sparningar från före 2026-12-12 har rivalernas gamla id i G.k.rivaler. De känns igen på en kort kontrollsumma
// (de gamla id:na står inte i koden) och får det nya id:t: nyttRivalId(gammalt) → nytt id, eller null.
const RIVAL_FLYTT = { 3633: 'mira', fbgc: 'solar', '5vfx': 'tango', qnd6: 'onyx', '7dqj': 'arko', b7sm: 'vektor', ariy: 'piko', f7mh: 'diskus',
  vn9a: 'aria', nkqy: 'elipso', '7chp': 'kaskad', '77rl': 'lux', s45e: 'vortex', '7fq2': 'rigel', az8h: 'kvadra', hrov: 'prima', ho64: 'folio',
  y32u: 'parabol', homc: 'canto', '7fq3': 'spica', '7kk9': 'tablo', '7fq4': 'deneb', '5kik': 'linea', zo95: 'ambi', j4xe: 'panorama',
  '7fq5': 'antares', '7mtx': 'obelisk', i3pq: 'forge', p8ez: 'meridian', '7fq6': 'capella' };
const idSumma = (s) => { let v = 5381; for (const c of String(s)) v = (v * 33 + c.charCodeAt(0)) % 1679616; return v.toString(36); };
export const nyttRivalId = (id) => (K_RIVALER.some((r) => r.id === id) ? null : RIVAL_FLYTT[idSumma(id)] || null);

// Studiorna. relation börjar på 0 (−3 … +3): bra avtal och hits höjer, avbrutna eller giriga avtal sänker.
export const STUDIOS = [
  { id: 'taitoo', namn: $t('ARCADIA') }, { id: 'namko', namn: $t('MIRAI') },
  { id: 'activizion', namn: $t('ACTION LABS') }, { id: 'elorga', namn: $t('SOYUZ SOFT') },
  { id: 'svamp', namn: $t('SVAMPSTUDION') }, { id: 'sego', namn: $t('TORA GAMES') },
  { id: 'kapkom', namn: $t('KATANA WORKS') }, { id: 'sonnyteam', namn: $t('BLUE DASH') },
  { id: 'idmjuk', namn: $t('DELTA LABS') }, { id: 'stygga', namn: $t('GRAY WOLF') },
  { id: 'karn', namn: $t('KERNEL') }, { id: 'square', namn: $t('QUADRA') },
  { id: 'polyfoni', namn: $t('OCTAVE') }, { id: 'spelfreak', namn: $t('CRITTER LAB') },
  { id: 'konamo', namn: $t('KOMET') }, { id: 'bungo', namn: $t('ORBITAL') },
  { id: 'rockstjarna', namn: $t('ASFALT') }, { id: 'ubisofft', namn: $t('ATLAS') },
  { id: 'molekyl', namn: $t('DOODLE') }, { id: 'mojang', namn: $t('BLOCKSMITH') },
  { id: 'bethesta', namn: $t('NORTHSTAR') }, { id: 'konster', namn: $t('PRISMA') },
  { id: 'episka', namn: $t('TITAN') }, { id: 'insomniak', namn: $t('NIGHT OWL') },
  { id: 'sallsynt', namn: $t('ULTRA') }, { id: 'innerslott', namn: $t('LITTLE SHIP') },
  { id: 'takt', namn: $t('RHYTHM BOX') }, { id: 'lekplatsen', namn: $t('OPEN ROAD') },
  { id: 'fromspel', namn: $t('ASHEN') }, { id: 'lekteamet', namn: $t('TOYBOX') },
];
export const studioAv = (id) => STUDIOS.find((s) => s.id === id) || { id, namn: String(id).toUpperCase() };

// Spelen studiorna kan göra till din konsol. id = glimtens id om en glimt finns (js/konsol/glimtar.js), annars visas
// ett titelkort. stj = 1–5, ss = systemsäljare (folk köper konsolen för spelets skull), kraver = minsta nivå per
// delgrupp (delens id i K_DELAR), enhet = bara för en viss enhetstyp, funk = kräver en funktion.
const S = (id, titel, studio, ar, stj, o = {}) => ({ id, titel, studio, ar, stj, kraver: {}, ...o });
export const SPEL = [
  S('invaders', $t('RYMDANFALL'), 'taitoo', 1982, 2),
  S('pac', $t('GLUFS'), 'namko', 1982, 3, { ss: true }),
  S('donkey', $t('APTORNET'), 'svamp', 1982, 3),
  S('pitfell', $t('DJUNGELFALLAN'), 'activizion', 1983, 2),
  S('tetrix', $t('BLOCKFALL'), 'elorga', 1984, 3, { ficka: 2 }),
  S('marco', $t('SUPER PIPO'), 'svamp', 1985, 5, { ss: true, kraver: { kontroll: 'styrkors', grafik: 'scroll' } }),
  S('alexkidz', $t('KID KOSMO'), 'sego', 1986, 3, { kraver: { kontroll: 'styrkors' } }),
  S('zella', $t('LEGENDEN OM LYRA'), 'svamp', 1987, 4, { kraver: { kontroll: 'styrkors', spar: 'batteri' } }),
  S('megamann', $t('ROBO REX'), 'kapkom', 1988, 3, { kraver: { kontroll: 'styrkors' } }),
  S('sonny', $t('ZIPPY IGELKOTTEN'), 'sonnyteam', 1991, 5, { ss: true, kraver: { cpu: '16bit', grafik: 'scroll' } }),
  S('streetfajter', $t('GATUKAMP II'), 'kapkom', 1991, 4, { kraver: { cpu: '16bit', kontroll: '6knapp' } }),
  S('marcokart', $t('PIPO KART'), 'svamp', 1992, 4, { ss: true, kraver: { grafik: 'mode7' } }),
  S('doomsdag', $t('DEMONJAKTEN'), 'idmjuk', 1993, 4, { kraver: { cpu: '16bit' } }),
  S('segorally', $t('TORA RALLY'), 'sego', 1995, 3, { kraver: { grafik: '3d', media: 'cd' } }),
  S('crash', $t('KRASCH KOALA'), 'stygga', 1996, 4, { ss: true, kraver: { grafik: '3d', media: 'cd' } }),
  S('marco64', $t('PIPO 64'), 'svamp', 1996, 5, { ss: true, kraver: { grafik: '3d', kontroll: 'analog' } }),
  S('tombrajder', $t('GRAVJAKTEN'), 'karn', 1996, 4, { kraver: { grafik: '3d' } }),
  S('ff7', $t('SISTA SAGAN VII'), 'square', 1997, 5, { kraver: { grafik: '3d', media: 'cd' } }),
  S('granturismos', $t('GRAND PRIX SIMULATOR'), 'polyfoni', 1997, 4, { kraver: { grafik: '3d', media: 'cd' } }),
  S('fickmonster', $t('MONSTERKOMPIS GUL'), 'spelfreak', 1998, 5, { ss: true, enhet: 'ficka', kraver: { nat: 'lank' } }),
  S('zellaokarina', $t('LYRA: TIDENS HARPA'), 'svamp', 1998, 5, { kraver: { grafik: '3d', kontroll: 'analog' } }),
  S('metallgear', $t('SMYGOPERATION'), 'konamo', 1998, 4, { kraver: { grafik: '3d', media: 'cd' } }),
  S('galentaxi', $t('TURBOTAXI'), 'sego', 1999, 3, { kraver: { grafik: '3d', media: 'cd' } }),
  S('haloo', $t('GLORIA'), 'bungo', 2001, 5, { ss: true, kraver: { grafik: 'shader', kontroll: 'vibration', spar: 'hdd' } }),
  S('gta3', $t('BILTJUVEN III'), 'rockstjarna', 2001, 5, { kraver: { grafik: 'shader', media: 'dvd' } }),
  S('marcosolsken', $t('PIPO SOLSKEN'), 'svamp', 2002, 4, { kraver: { grafik: 'shader', kontroll: 'vibration' } }),
  S('callofdutty', $t('FRONTLINJEN'), 'activizion', 2003, 4, { kraver: { grafik: 'shader', media: 'dvd' } }),
  S('gtasa', $t('BILTJUVEN: SOLKUSTEN'), 'rockstjarna', 2004, 5, { ss: true, kraver: { grafik: 'shader', media: 'dvd' } }),
  S('valparna', $t('VALPARNA'), 'svamp', 2005, 4, { ss: true, enhet: 'ficka', funk: 'pekskarm' }),
  S('visport', $t('VIVA SPORT'), 'svamp', 2006, 5, { ss: true, kraver: { kontroll: 'rorelse' } }),
  S('assassinskred', $t('SKUGGKLINGAN'), 'ubisofft', 2007, 4, { kraver: { grafik: 'hd' } }),
  S('gta4', $t('BILTJUVEN IV'), 'rockstjarna', 2008, 5, { kraver: { grafik: 'hd', media: 'dvd' } }),
  S('lillastora', $t('TYGDOCKAN'), 'molekyl', 2008, 4, { kraver: { grafik: 'hd', nat: 'butik' } }),
  S('gruvkraft', $t('BLOCKRIKET'), 'mojang', 2011, 5, { ss: true, kraver: { nat: 'butik' } }),
  S('skyrimm', $t('NORDRIKET'), 'bethesta', 2011, 5, { kraver: { grafik: 'hd' } }),
  S('gta5', $t('BILTJUVEN V'), 'rockstjarna', 2013, 5, { ss: true, kraver: { grafik: 'hd', media: 'bluray' } }),
  S('fiffa', $t('PROFFSFOTBOLL 15'), 'konster', 2014, 4, { kraver: { grafik: 'fullhd', nat: 'butik' } }),
  S('blackklatt', $t('KLADDKRIGET'), 'svamp', 2015, 4, { kraver: { grafik: 'hd', nat: 'butik' } }),
  S('fortnajt', $t('BATTLE ISLAND'), 'episka', 2017, 5, { ss: true, kraver: { nat: 'butik' } }),
  S('spindel', $t('SPINDELKUNGEN'), 'insomniak', 2018, 5, { kraver: { grafik: 'fullhd' } }),
  S('tjuvarnashav', $t('PIRATHAVET'), 'sallsynt', 2018, 4, { kraver: { grafik: 'fullhd', nat: 'butik' } }),
  S('blandoss', $t('RYMDSABOTAGE'), 'innerslott', 2020, 4, { kraver: { nat: 'butik' } }),
  S('taktsabel', $t('LASERTAKT'), 'takt', 2019, 4, { enhet: 'vr' }),
  S('forsa', $t('TURBO TOUR 5'), 'lekplatsen', 2021, 5, { kraver: { grafik: '4k', media: 'ssd' } }),
  S('eldenking', $t('ASKANS KUNG'), 'fromspel', 2022, 5, { kraver: { grafik: '4k' } }),
  S('astrobotten', $t('RYMDROBOTEN'), 'lekteamet', 2024, 5, { kraver: { kontroll: 'haptik' } }),
  S('marcokartvarld', $t('PIPO KART JORDEN RUNT'), 'svamp', 2025, 5, { ss: true, kraver: { grafik: '4k' } }),
  S('gta6', $t('BILTJUVEN VI'), 'rockstjarna', 2026, 5, { ss: true, final: true, kraver: { cpu: 'zen', grafik: 'ray', media: 'ssd' } }),
  ...K2_SPEL,
];
export const spelAv = (id) => SPEL.find((s) => s.id === id) || null;

// Konsolmarknadens händelser (samma form som HANDELSER i varld.js; id krockar inte med telefonernas, så att
// båda listorna kan gälla samtidigt när telefonavdelningen är öppen).
export const K_HANDELSER = [
  { id: 'krasch', namn: $t('SPELKRASCHEN'), text: $t('FÖR MÅNGA DÅLIGA SPEL! FOLK SLUTAR KÖPA KONSOLER – EFTERFRÅGAN −40 % OCH STUDIOS BLIR FÖRSIKTIGA.'), vid: { ar: 1983, dag: 180 }, langd: 540, effekt: { efterfragan: 0.6, studios: 0.4 } },
  { id: 'arkad', namn: $t('ARKADFEBERN'), text: $t('ALLA SPELAR PÅ ARKADHALLEN OCH VILL SPELA HEMMA OCKSÅ. EFTERFRÅGAN +10 %.'), vid: { ar: 1982, dag: 60 }, langd: 120, effekt: { efterfragan: 1.1 } },
  { id: 'cd', namn: $t('CD-REVOLUTIONEN'), text: $t('SPELEN FLYTTAR TILL CD. KONSOLER MED CD SÄLJER 20 % MER.'), vid: { ar: 1995, dag: 30 }, langd: 365, effekt: { mediaMin: 'cd', mediaBonus: 1.2 } },
  { id: 'pirat', namn: $t('PIRATKOPIERINGEN'), text: $t('FOLK BRÄNNER KOPIOR AV SPELEN. STUDIOSPELEN SÄLJER 20 % MINDRE.'), vid: { ar: 1998, dag: 100 }, langd: 365, effekt: { spelsalj: 0.8 } },
  { id: 'kbrist', namn: $t('KOMPONENTBRIST'), text: $t('FABRIKERNA I ÖSTERN ÄR ÖVERBELASTADE. ALLA DELAR KOSTAR 20 % MER.'), slump: 0.02, langd: 42, effekt: { styck: 1.2 } },
  { id: 'pandemi', namn: $t('ALLA ÄR HEMMA'), text: $t('ALLA ÄR HEMMA OCH SPELAR. EFTERFRÅGAN +40 %.'), vid: { ar: 2020, dag: 75 }, langd: 270, effekt: { efterfragan: 1.4 } },
  { id: 'chipbrist', namn: $t('CHIPBRISTEN'), text: $t('DET FINNS INTE CHIP SÅ DET RÄCKER. TILLVERKNINGEN KOSTAR 30 % MER.'), vid: { ar: 2021, dag: 30 }, langd: 365, effekt: { styck: 1.3 } },
  { id: 'kjul', namn: $t('JULHANDELN'), text: $t('DECEMBER! ALLA ÖNSKAR SIG EN KONSOL – EFTERFRÅGAN +60 %.'), jul: true, langd: 31, effekt: { efterfragan: 1.6 } },
  ...K2_HANDELSER,
];

// Reklam på lanseringsdagen i konsolspelet. Priserna är 2007 års (som telefonernas KAMPANJER) och skalas med
// prisnivån (sim/spel.js prisniva: 40 % 1982 → 100 % 2007). fran = första året kampanjen finns.
export const K_KAMPANJER = [
  { id: 'ingen', namn: $t('INGEN REKLAM'), pris: 0, hype: 0, info: $t('GRUNDEFTERFRÅGAN'), farg: 0x8c93b4 },
  { id: 'tidning', namn: $t('ANNONSER I SPELTIDNINGAR'), pris: 400_000, hype: 0.35, info: $t('+35 % TIDIG EFTERFRÅGAN'), farg: 0x3a7bd5, fran: 1982 },
  { id: 'natet', namn: $t('NÄTANNONSER'), pris: 600_000, hype: 0.5, info: $t('+50 % TIDIG EFTERFRÅGAN'), farg: 0x2ac8c8, fran: 1998 },
  { id: 'tv', namn: $t('TV-REKLAM'), pris: 4_000_000, hype: 0.9, info: $t('+90 % TIDIG EFTERFRÅGAN'), farg: 0x8e5bd1, fran: 1982 },
  { id: 'global', namn: $t('GLOBAL LANSERING'), pris: 15_000_000, hype: 1.8, info: $t('+180 % TIDIG EFTERFRÅGAN'), farg: 0xe8b230, tackningMin: 0.7, fran: 1982 },
];

// Bolagets egna spel. PANG! följer med den första konsolen; resten görs av spelutvecklarna (sim/konsol.js).
// Ett eget spel får stjärnor efter hur väl det putsades och hur duktiga spelutvecklarna är.
// Sedan 0.4.0 forskas speltitlarna fram först (Carl 2026-12-01: "forska fram olika titlar, så att man först forskade
// fram dem och sedan fick bygga dem"): varje titel är en nod i forskningens kategori SPELIDÉER (data/konsol-noder.js),
// en rad per genre. En titel kräver föregående titel i samma genre och tekniken spelet behöver (kraver). fp = forskningens
// listpris; 0 = finns från start (PANG! och RYMDSKYTTEN, handledningen 1982).
// de fem genrerna från 0.6.0 kostar dubbelt så mycket att forska fram (balansroboten: med normalpris kom HK två år för
// tidigt, eftersom fler egna spel ger både intäkt och ett större bibliotek)
const NYA_GENRER = new Set(['rpg', 'strategi', 'rytm', 'fitness', 'skapa']);
const E = (id, titel, ar, genre, o = {}) => ({ id, titel, ar, genre, fp: ar <= 1982 ? 0 : (12 + 7 * (ar - 1982)) * (NYA_GENRER.has(genre) ? 2 : 1), ...o });
export const GENRER = [
  { id: 'arkad', namn: $t('ARKAD') }, { id: 'pussel', namn: $t('PUSSEL & FEST') }, { id: 'plattform', namn: $t('PLATTFORM') },
  { id: 'racing', namn: $t('RACING') }, { id: 'sport', namn: $t('SPORT') }, { id: 'aventyr', namn: $t('ÄVENTYR') }, { id: 'sim', namn: $t('SIMULERING') },
  // 0.6.0: fem nya genrer (alla för 4+: inget våld)
  { id: 'rpg', namn: $t('ROLLSPEL') }, { id: 'strategi', namn: $t('STRATEGI') }, { id: 'rytm', namn: $t('RYTM & MUSIK') },
  { id: 'fitness', namn: $t('MOTION & DANS') }, { id: 'skapa', namn: $t('BYGG & SKAPA') },
];
export const EGNA_SPEL = [
  E('pang', $t('PANG!'), 1982, 'arkad', { glimt: 'pang' }),
  E('rymdskytten', $t('RYMDSKYTTEN'), 1982, 'arkad'),
  E('rymdstenar', $t('RYMDSTENAR'), 1984, 'arkad'),
  E('blixtbollen', $t('BLIXTBOLLEN'), 1988, 'arkad', { kraver: { cpu: '8bit3' } }),
  E('rymdkriget', $t('RYMDKRIGET ONLINE'), 2003, 'arkad', { kraver: { nat: 'bredband' } }),
  E('panghd', $t('PANG! HD'), 2010, 'arkad', { kraver: { grafik: 'hd' } }),
  E('trofejakten', $t('TROFÉJAKTEN'), 2009, 'arkad', { funk: 'trofeer' }),
  E('robotarenan', $t('ROBOTARENAN'), 2019, 'arkad', { kraver: { cpu: '8karna' } }),
  E('pang40', $t('PANG! 40 ÅR'), 2022, 'arkad'),
  E('blockbrytaren', $t('BLOCKBRYTAREN'), 1983, 'pussel'),
  E('masken', $t('MASKEN'), 1985, 'pussel'),
  E('kubpusslet', $t('KUBPUSSLET'), 1991, 'pussel', { kraver: { minne: '512k' } }),
  E('festkalaset', $t('FESTKALASET'), 2000, 'pussel', { kraver: { kontroll: 'analog' } }),
  E('pekmala', $t('PEKMÅLA'), 2005, 'pussel', { funk: 'pekskarm' }),
  E('dansmattan', $t('DANSMATTAN'), 2006, 'pussel', { kraver: { kontroll: 'rorelse' } }),
  E('quizkvallen', $t('QUIZKVÄLLEN'), 2009, 'pussel', { kraver: { nat: 'butik' } }),
  E('ordjakten', $t('ORDJAKTEN'), 2015, 'pussel', { kraver: { kontroll: 'pekplatta' } }),
  E('festparty', $t('FESTKALASET PARTY'), 2021, 'pussel', { funk: 'tradlos' }),
  E('grodhoppet', $t('GRODHOPPET'), 1984, 'plattform'),
  E('pixelhopparen', $t('PIXELHOPPAREN'), 1987, 'plattform', { kraver: { kontroll: 'styrkors' } }),
  E('grodficka', $t('GRODHOPPET FICKA'), 1990, 'plattform', { enhet: 'ficka' }),
  E('pixelhopparen2', $t('PIXELHOPPAREN 2'), 1991, 'plattform', { kraver: { grafik: 'scroll' } }),
  E('kubvarlden', $t('KUBLANDET 3D'), 1996, 'plattform', { kraver: { grafik: '3d' } }),
  E('kubgalax', $t('KUBLANDET GALAX'), 2007, 'plattform', { kraver: { grafik: 'hd' } }),
  E('pixelhd', $t('PIXELHOPPAREN HD'), 2013, 'plattform', { kraver: { grafik: 'fullhd' } }),
  E('kubodysse', $t('KUBLANDET ODYSSÉ'), 2018, 'plattform', { kraver: { grafik: '4k' } }),
  E('hybridhjaltar', $t('HYBRIDHJÄLTARNA'), 2019, 'plattform', { enhet: 'hybrid' }),
  E('turbobanan', $t('TURBOBANAN'), 1986, 'racing'),
  E('racerkungen', $t('RACERKUNGEN'), 1990, 'racing'),
  E('racer64', $t('RACERKUNGEN 64'), 1997, 'racing', { kraver: { grafik: '3d', kontroll: 'analog' } }),
  E('nattracet', $t('NATTRACET'), 2004, 'racing', { kraver: { grafik: 'shader' } }),
  E('raceronline', $t('RACERKUNGEN ONLINE'), 2011, 'racing', { kraver: { nat: 'butik' } }),
  E('vrbanan', $t('BERG- OCH DALBANAN VR'), 2020, 'racing', { enhet: 'vr' }),
  E('racer4k', $t('RACERKUNGEN 4K'), 2021, 'racing', { kraver: { grafik: '4k' } }),
  E('tennis', $t('TENNISMÄSTAREN'), 1984, 'sport'),
  E('ishockey', $t('ISHOCKEYSTJÄRNAN'), 1989, 'sport', { kraver: { cpu: '16bit' } }),
  E('golf', $t('GOLFRUNDAN'), 1994, 'sport', { kraver: { grafik: 'mode7' } }),
  E('fotbollsfeber', $t('FOTBOLLSFEBER'), 1999, 'sport'),
  E('skateparken', $t('SKATEPARKEN'), 2002, 'sport', { kraver: { kontroll: 'analog' } }),
  E('fotbollonline', $t('FOTBOLLSFEBER ONLINE'), 2014, 'sport', { kraver: { nat: 'butik' } }),
  E('sportfesten', $t('SPORTFESTEN'), 2017, 'sport', { funk: 'kamera' }),
  E('skattkartan', $t('SKATTKARTAN'), 1986, 'aventyr', { kraver: { spar: 'batteri' } }),
  E('drakgrottan', $t('DRAKGROTTAN'), 1993, 'aventyr', { kraver: { spar: 'batteri' } }),
  E('drakgrottan2', $t('DRAKGROTTAN II'), 1997, 'aventyr', { kraver: { media: 'cd' } }),
  E('stjarnresan', $t('STJÄRNRESAN'), 2001, 'aventyr', { kraver: { media: 'dvd' } }),
  E('drakriket', $t('DRAKRIKET'), 2008, 'aventyr', { kraver: { grafik: 'hd' } }),
  E('drakvarlden', $t('DRAKRIKET: VÄRLDEN'), 2016, 'aventyr', { kraver: { grafik: 'fullhd' } }),
  E('stjarnresan2', $t('STJÄRNRESAN 2'), 2024, 'aventyr', { kraver: { grafik: 'ray' } }),
  E('bondgarden', $t('BONDGÅRDEN'), 1992, 'sim', { kraver: { spar: 'batteri' } }),
  E('tagbanan', $t('TÅGBANAN'), 1995, 'sim', { kraver: { minne: '2m' } }),
  E('fickdjuret', $t('FICKDJURET'), 1997, 'sim', { enhet: 'ficka', kraver: { nat: 'lank' } }),
  E('staden', $t('STADEN'), 2005, 'sim'),
  E('byggbolaget', $t('BYGGBOLAGET'), 2014, 'sim'),
  E('rymdstationen', $t('RYMDSTATIONEN'), 2020, 'sim', { kraver: { cpu: 'zen' } }),
  E('fabriksspelet', $t('FABRIKEN – SPELET'), 2024, 'sim'),
  // 0.6.0: rollspel, strategi, rytm & musik, rörelse och bygg & skapa
  E('kristallsagan', $t('KRISTALLSAGAN'), 1987, 'rpg', { kraver: { spar: 'batteri' } }),
  E('kristallsagan2', $t('KRISTALLSAGAN II'), 1994, 'rpg', { kraver: { minne: '2m' } }),
  E('monstersamlaren', $t('MONSTERSAMLAREN'), 1998, 'rpg', { enhet: 'ficka', kraver: { nat: 'lank' } }),
  E('gillet', $t('ÄVENTYRARGILLET'), 2012, 'rpg', { kraver: { nat: 'butik' } }),
  E('kristall7', $t('KRISTALLSAGAN VII'), 2022, 'rpg', { kraver: { media: 'ssd' } }),
  E('schack', $t('SCHACKMÄSTAREN'), 1983, 'strategi'),
  E('kungariket', $t('KUNGARIKET'), 1991, 'strategi', { kraver: { cpu: '16bit' } }),
  E('rymdimperiet', $t('RYMDIMPERIET'), 1997, 'strategi', { kraver: { media: 'cd' } }),
  E('tornforsvaret', $t('TORNFÖRSVARET'), 2010, 'strategi', { funk: 'pekskarm' }),
  E('galaxradet', $t('GALAXRÅDET'), 2023, 'strategi', { kraver: { nat: 'moln' } }),
  E('trummaskinen', $t('TRUMMASKINEN'), 1989, 'rytm', { kraver: { ljud: 'fm' } }),
  E('rytmrobotten', $t('RYTMROBOTEN'), 1996, 'rytm', { kraver: { ljud: 'cdljud' } }),
  E('gitarrhjalten', $t('GITARRHJÄLTEN'), 2005, 'rytm', { kraver: { ljud: 'surround' } }),
  E('karaoke', $t('KARAOKEKVÄLLEN'), 2009, 'rytm', { kraver: { nat: 'butik' } }),
  E('synthstudion', $t('SYNTHSTUDION'), 2020, 'rytm', { kraver: { ljud: '3dljud' } }),
  E('aerobic', $t('AEROBICPASSET'), 1987, 'fitness'),
  E('balansbradan', $t('BALANSBRÄDAN'), 2008, 'fitness', { kraver: { kontroll: 'rorelse' } }),
  E('yogastunden', $t('YOGASTUNDEN'), 2011, 'fitness', { funk: 'kamera' }),
  E('vrdansen', $t('VR-DANSEN'), 2021, 'fitness', { enhet: 'vr' }),
  E('ritplattan', $t('RITPLATTAN'), 1990, 'skapa', { kraver: { spar: 'batteri' } }),
  E('banbyggaren', $t('BANBYGGAREN'), 1999, 'skapa', { kraver: { minne: '32m' } }),
  E('kubbyggarna', $t('KUBBYGGARNA'), 2011, 'skapa', { kraver: { nat: 'butik' } }),
  E('spelskaparen', $t('SPELSKAPAREN'), 2023, 'skapa', { kraver: { nat: 'moln' } }),
  ...K2_EGNA,
];
// Spelserier (0.6.0, Carl: "bygg ännu fler saker"): blev ett tidigare spel i serien minst ★★★ väntar fansen, och
// uppföljaren får en stjärna till (sim/konsol.js serieFans). Ordningen är seriens.
export const SERIER = {
  pang: ['pang', 'panghd', 'pang40'],
  rymd: ['rymdskytten', 'rymdstenar', 'rymdkriget'],
  festkalaset: ['festkalaset', 'festparty'],
  grodhoppet: ['grodhoppet', 'grodficka'],
  pixelhopparen: ['pixelhopparen', 'pixelhopparen2', 'pixelhd'],
  kublandet: ['kubvarlden', 'kubgalax', 'kubodysse'],
  racerkungen: ['racerkungen', 'racer64', 'raceronline', 'racer4k'],
  fotboll: ['fotbollsfeber', 'fotbollonline'],
  drak: ['drakgrottan', 'drakgrottan2', 'drakriket', 'drakvarlden'],
  stjarnresan: ['stjarnresan', 'stjarnresan2'],
  kristall: ['kristallsagan', 'kristallsagan2', 'kristall7'],
};
for (const [serie, ids] of Object.entries(K2_SERIER)) SERIER[serie].push(...ids);   // 🚀 kapitel 2
for (const [serie, ids] of Object.entries(SERIER)) for (const id of ids) { const e = EGNA_SPEL.find((x) => x.id === id); if (e) e.serie = serie; }
export const egetSpelAv = (id) => EGNA_SPEL.find((s) => s.id === id) || null;
export const titelNod = (id) => 'kspel-' + id;

// Studions verktyg (forskningens kategori STUDIO, 0.4.0): varje nod gör teamet lite bättre, för alltid.
//   spel = spelutvecklarna gör spelen fortare · test = färre buggar hittas och de lagas fortare
//   forsk = forskarna ger fler FP · fabrik = konsolerna kostar mindre att tillverka
export const VERKTYG = [
  { id: 'motor2d', namn: $t('SPELMOTOR 2D'), ar: 1985, effekt: 'spel', fp: 90, kraver: 'kdel-grafik-scroll' },
  { id: 'motor3d', namn: $t('SPELMOTOR 3D'), ar: 1995, effekt: 'spel', fp: 280, kraver: 'kdel-grafik-3d' },
  { id: 'egenmotor', namn: $t('EGEN SPELMOTOR'), ar: 2004, effekt: 'spel', fp: 450, kraver: 'kdel-grafik-shader' },
  { id: 'molnmotor', namn: $t('MOLNMOTORN'), ar: 2017, effekt: 'spel', fp: 800 },
  { id: 'testrum', namn: $t('TESTRUMMET'), ar: 1984, effekt: 'test', fp: 60 },
  { id: 'buggdb', namn: $t('BUGGDATABASEN'), ar: 1993, effekt: 'test', fp: 220 },
  { id: 'automattest', namn: $t('AUTOMATTESTER'), ar: 2002, effekt: 'test', fp: 420 },
  { id: 'betatest', namn: $t('BETATESTARE'), ar: 2010, effekt: 'test', fp: 600, kraver: 'kdel-nat-butik' },
  { id: 'aitest', namn: $t('AI-TESTARE'), ar: 2023, effekt: 'test', fp: 1000 },
  { id: 'ritbord', namn: $t('RITBORDET'), ar: 1983, effekt: 'forsk', fp: 50 },
  { id: 'datorlabb', namn: $t('DATORLABBET'), ar: 1990, effekt: 'forsk', fp: 180 },
  { id: 'superdator', namn: $t('SUPERDATORN'), ar: 2001, effekt: 'forsk', fp: 420 },
  { id: 'kvantlabb', namn: $t('KVANTLABBET'), ar: 2024, effekt: 'forsk', fp: 1100 },
  { id: 'lopandeband', namn: $t('LÖPANDE BANDET'), ar: 1986, effekt: 'fabrik', fp: 110 },
  { id: 'robotfabrik', namn: $t('ROBOTFABRIKEN'), ar: 1999, effekt: 'fabrik', fp: 350 },
  { id: 'logistik', namn: $t('GLOBAL LOGISTIK'), ar: 2011, effekt: 'fabrik', fp: 650 },
  // 0.6.0 (Carl 2026-12-07: "mer saker i forskningsträdet"): varumärke, evenemang och tjänster
  { id: 'maskot', namn: $t('BOLAGSMASKOTEN'), ar: 1988, effekt: 'salj', fp: 150 },
  { id: 'fanklubb', namn: $t('FANKLUBBEN'), ar: 1997, effekt: 'salj', fp: 320 },
  { id: 'streamare', namn: $t('STREAMARNA'), ar: 2014, effekt: 'salj', fp: 720, kraver: 'kdel-nat-butik' },
  { id: 'massa', namn: $t('SPELMÄSSAN'), ar: 1991, effekt: 'hype', fp: 200 },
  { id: 'demoskiva', namn: $t('DEMOSKIVAN'), ar: 1996, effekt: 'hype', fp: 280, kraver: 'kdel-media-cd' },
  { id: 'livesandning', namn: $t('LIVESÄNDNINGEN'), ar: 2012, effekt: 'hype', fp: 660, kraver: 'kdel-nat-butik' },
  { id: 'spelklubben', namn: $t('SPELKLUBBEN'), ar: 1990, effekt: 'pass', fp: 190 },
  { id: 'spelpasset', namn: $t('SPELPASSET'), ar: 2017, effekt: 'pass', fp: 860, kraver: 'kdel-nat-butik' },
  { id: 'molnspel', namn: $t('MOLNSPELET'), ar: 2021, effekt: 'pass', fp: 1050, kraver: 'kdel-nat-moln' },
  // 0.9.0 TILLBEHÖR (Carl 2026-12-09: "lägg till fler forskningssaker"): egen gren i trädet. Varje tillbehör säljs till
  // dem som redan har en konsol och ger en intäkt varje månad (TILLBEHOR_KR_PER_KONSOL per installerad konsol).
  { id: 'extrakontroll', namn: $t('EXTRA HANDKONTROLLER'), ar: 1984, effekt: 'tillbehor', fp: 90 },
  { id: 'ljuspistol', namn: $t('LJUSPISTOLEN'), ar: 1987, effekt: 'tillbehor', fp: 160 },
  { id: 'minneskort', namn: $t('MINNESKORTET'), ar: 1995, effekt: 'tillbehor', fp: 260, kraver: 'kdel-media-cd' },
  { id: 'ratten', namn: $t('RATTEN'), ar: 1998, effekt: 'tillbehor', fp: 320 },
  { id: 'dansmattan', namn: $t('DANSMATTAN'), ar: 2001, effekt: 'tillbehor', fp: 400 },
  { id: 'gitarren', namn: $t('GITARRKONTROLLEN'), ar: 2006, effekt: 'tillbehor', fp: 520 },
  { id: 'prokontroll', namn: $t('PROKONTROLLEN'), ar: 2011, effekt: 'tillbehor', fp: 680 },
  { id: 'vrglas', namn: $t('VR-GLASÖGONEN'), ar: 2016, effekt: 'tillbehor', fp: 900 },
  ...K2_VERKTYG,
];
export const VERKTYG_RAD = { spel: $t('SPELMOTOR'), test: $t('TESTLABB'), forsk: $t('FORSKARLABB'), fabrik: $t('FABRIK'), salj: $t('VARUMÄRKE'), hype: $t('EVENEMANG'), pass: $t('TJÄNSTER'), tillbehor: $t('TILLBEHÖR') };
export const TILLBEHOR_KR_PER_KONSOL = 1;   // per installerad konsol och månad och tillbehör, gånger prisnivån
// hur mycket varje forskat verktyg ger: spel och forsk +15 %, test +25 %, fabrik −6 % på styckkostnaden,
// salj +4 % köpare (0.6.0, balansroboten: 8 % gav HK två år för tidigt). hype (+0,12 hype vid lanseringen) och pass (intäkt varje månad) räknas per nod (verktygN).
export const VERKTYG_STEG = { spel: 1.15, test: 1.25, forsk: 1.15, fabrik: 0.94, salj: 1.04, bygg: 1.15 };   // bygg: telefonens FÖRETAGET
export const HYPE_PER_EVENEMANG = 0.12;
export const PASS_KR_PER_KONSOL = 1.5;   // per installerad konsol och månad och tjänst, gånger prisnivån

// Kontorsflytten i konsolspelet (telefonernas krav står i KONTOR i varld.js). spel = släppta spel till dina konsoler.
export const K_KONTORSKRAV = {
  litet: { krav: { salda: 2000 }, kravText: $t('2 000 SÅLDA KONSOLER') },
  vaning: { krav: { salda: 50_000, spel: 5 }, kravText: $t('50 000 SÅLDA + 5 SPEL') },
  studio: { krav: { salda: 250_000, spel: 12 }, kravText: $t('250 000 SÅLDA + 12 SPEL') },
  hk: { krav: { mal: 26, salda: 2_000_000 }, kravText: $t('MÅL 26 + 2 MILJONER SÅLDA') },
};

export const K_TIDNINGAR = [
  { id: 'datormagazin', namn: $t('DATAPRESSEN'), lynne: 'saklig' },
  { id: 'superplay', namn: $t('PIXELPRESS'), lynne: 'design' },
  { id: 'gamerika', namn: $t('SPELKRITIKERN'), lynne: 'elak' },
];
// trappa 2 (nya bolag, sim/spel.js): bara det sista steget är högre, resten är som ovan
export const K_KONTORSKRAV2 = { hk: { krav: { mal: 26, salda: 3_000_000 }, kravText: $t('MÅL 26 + 3 MILJONER SÅLDA') } };
