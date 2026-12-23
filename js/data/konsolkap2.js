// 🚀 KONSOLERNAS KAPITEL 2 – NÄSTA NIVÅ (0.24.0, docs/KONSOLKAPITEL2.md). Konsolspelet fortsätter 2027–2060 med påhittad
// teknik, tre nya bolag, nya spel och ett avslut (DRÖMSPELET → HEDERSSALEN). Tabellerna här läggs sist i konsol.js och
// konsol-varld.js, så att designern, forskningen och marknaden läser dem som allt annat. Smartphone Empire använder dem inte.
// Alla namn är påhittade. Inget våld (4+).
import { $t } from '../core/i18n.js';

export const K2_AR = 2027;
const D = (id, namn, ar, kostnad, fp = 0, extra = {}) => ({ id, namn, ar, kostnad, fp, ...extra });

// ---------- delarna (18) ----------
export const K2_DELAR = {
  cpu: [D('neuron', $t('NEURONKÄRNA'), 2031, 2300, 1900), D('kvant', $t('KVANTPROCESSOR'), 2042, 2800, 2500)],
  grafik: [D('levande', $t('LEVANDE LJUS'), 2028, 1700, 1600), D('volym', $t('VOLYMBILD'), 2036, 2100, 2100), D('holo', $t('HOLOGRAFIK'), 2048, 2600, 2800)],
  ljud: [D('rum', $t('RUMSLJUD'), 2032, 270, 1500), D('lyssnar', $t('MUSIK SOM LYSSNAR'), 2044, 340, 2200)],
  minne: [D('64g', $t('64 GB'), 2029, 800, 1600), D('1t', $t('1 TB'), 2039, 1000, 2200)],
  media: [D('kristall', $t('KRISTALLKORT'), 2033, 480, 1700), D('direkt', $t('DIREKTSTART'), 2046, 580, 2500)],
  kontroll: [D('kansel', $t('KÄNSELHANDSKEN'), 2035, 320, 1900), D('blick', $t('BLICKSTYRNING'), 2045, 410, 2400)],
  nat: [D('satellit', $t('SATELLITNÄT'), 2030, 200, 1600), D('varld', $t('VÄRLDSNÄTET'), 2050, 270, 2800)],
  spar: [D('evig', $t('EVIGHETSMINNE'), 2038, 90, 1900)],
  material: [D('havsplast', $t('HAVSPLAST'), 2034, 260, 1700, { kval: 1.1 }), D('stjarnglas', $t('STJÄRNGLAS'), 2047, 330, 2500, { kval: 1.2 })],
};

// ---------- enheten och formerna (modell = 3D-modellen i js/konsol/modeller/g.js) ----------
export const K2_ENHETER = [
  { id: 'holobord', namn: $t('HOLOBORD'), ar: 2034, fp: 1900, bas: 0.7, fabrik: 1.2, kostnad: 1.2, pris: 1.2, kvalMal: 15, info: $t('SPELET STÅR PÅ BORDET') },
];
export const K2_KAROSSER = [
  D('lykta', $t('LYKTAN'), 2028, 240, 1600, { modell: 'konsol-lykta', enhet: 'hem', info: $t('RUND LYKTA MED VARMT LJUS') }),
  D('bokform', $t('BOKEN'), 2031, 200, 1700, { modell: 'konsol-bok', enhet: 'ficka', info: $t('SLÅS UPP SOM EN BOK') }),
  D('bordform', $t('HOLOBORDET'), 2034, 260, 0, { modell: 'konsol-bord', enhet: 'holobord', info: $t('RUNT BORD MED LJUS ÖVER') }),
  D('kupol', $t('KUPOLEN'), 2037, 270, 2000, { modell: 'konsol-kupol', enhet: 'hem', info: $t('GLASKUPOL MED EN PLANET I') }),
  D('pannring', $t('PANNRINGEN'), 2041, 230, 2200, { modell: 'konsol-ring', enhet: 'vr', info: $t('LÄTT RING I STÄLLET FÖR GLASÖGON') }),
  D('kristallform', $t('KRISTALLEN'), 2049, 300, 2700, { modell: 'konsol-kristall', enhet: 'hem', info: $t('FEM PELARE AV LILA GLAS') }),
  D('snacka', $t('SNÄCKAN'), 2053, 310, 2900, { modell: 'konsol-snacka', enhet: 'hem', info: $t('VRIDEN SOM ETT SNÄCKSKAL') }),
];
export const K2_FUNKTIONER = [
  D('spelkompis', $t('SPELKOMPISEN'), 2029, 60, 1500), D('solladdning', $t('SOLLADDNING'), 2033, 70, 1700),
  D('tolken', $t('TOLKEN'), 2040, 50, 2000), D('pausvan', $t('PAUSVÄNNEN'), 2043, 30, 2100),
];

// ---------- studions verktyg, ett per sort (8) ----------
export const K2_VERKTYG = [
  { id: 'spelmuseet', namn: $t('SPELMUSEET'), ar: 2029, effekt: 'salj', fp: 1400 },
  { id: 'drommotor', namn: $t('DRÖMMOTORN'), ar: 2030, effekt: 'spel', fp: 1500 },
  { id: 'lekpanelen', namn: $t('LEKPANELEN'), ar: 2032, effekt: 'test', fp: 1600 },
  { id: 'printfabrik', namn: $t('UTSKRIFTSFABRIKEN'), ar: 2035, effekt: 'fabrik', fp: 1800 },
  { id: 'tankesmedja', namn: $t('TANKESMEDJAN'), ar: 2036, effekt: 'forsk', fp: 1900 },
  { id: 'holobrickan', namn: $t('HOLOBRICKAN'), ar: 2037, effekt: 'tillbehor', fp: 1900 },
  { id: 'varldscupen', namn: $t('VÄRLDSCUPEN'), ar: 2039, effekt: 'hype', fp: 2000 },
  { id: 'familjepasset', namn: $t('FAMILJEPASSET'), ar: 2041, effekt: 'pass', fp: 2100 },
];

// ---------- rivalerna: tre nya bolag, fem konsoler (samma fält som K_RIVALER, kap2 = flyttas med G.k.kap2) ----------
export const K2_RIVALER = [
  { id: 'alba', namn: $t('NIMBA ALBA'), bolag: $t('NIMBA'), vd: 'nimba', ar: 2028, dag: 120, enhet: 'hem', offset: 1.1, prisF: 1.0, liv: 10, modell: 'konsol-lykta', kap2: true },
  { id: 'sfera', namn: $t('VELIA SFERA'), bolag: $t('VELIA'), vd: 'velia', ar: 2037, dag: 200, enhet: 'hem', offset: 1.3, prisF: 1.15, liv: 10, modell: 'konsol-kupol', kap2: true },
  { id: 'folia', namn: $t('NIMBA FOLIA'), bolag: $t('NIMBA'), vd: 'nimba', ar: 2043, dag: 90, enhet: 'ficka', offset: 1.2, prisF: 0.9, liv: 9, modell: 'konsol-bok', kap2: true },
  { id: 'omega', namn: $t('TRILLIA OMEGA'), bolag: $t('TRILLIA'), vd: 'trillia', ar: 2049, dag: 280, enhet: 'hem', offset: 1.6, prisF: 1.3, liv: 14, modell: 'konsol-kristall', kap2: true },
  { id: 'corona', namn: $t('VELIA CORONA'), bolag: $t('VELIA'), vd: 'velia', ar: 2053, dag: 60, enhet: 'vr', offset: 1.3, prisF: 1.0, liv: 10, modell: 'konsol-ring', kap2: true },
];

// ---------- studiornas spel (samma fält som SPEL) ----------
const S = (id, titel, studio, ar, stj, o = {}) => ({ id, titel, studio, ar, stj, kraver: {}, kap2: true, ...o });
export const K2_SPEL = [
  S('blockriket2', $t('BLOCKRIKET 2'), 'mojang', 2028, 5, { ss: true, kraver: { nat: 'moln' } }),
  S('pipokosmos', $t('PIPO KOSMOS'), 'svamp', 2030, 5, { ss: true, kraver: { grafik: 'levande' } }),
  S('zippyljus', $t('ZIPPY: LJUSETS FART'), 'sonnyteam', 2032, 4, { kraver: { cpu: 'neuron' } }),
  S('monsterbord', $t('MONSTERKOMPIS PÅ BORDET'), 'spelfreak', 2035, 5, { ss: true, enhet: 'holobord' }),
  S('lyraon', $t('LYRA: DEN SISTA ÖN'), 'svamp', 2037, 5, { kraver: { grafik: 'volym' } }),
  S('tygteatern', $t('TYGDOCKANS TEATER'), 'molekyl', 2040, 4, { kraver: { kontroll: 'kansel' } }),
  S('marsprix', $t('GRAND PRIX PÅ MARS'), 'polyfoni', 2043, 4, { kraver: { cpu: 'kvant' } }),
  S('underhavet', $t('UNDER HAVET'), 'innerslott', 2046, 4, { kraver: { ljud: 'lyssnar' } }),
  S('helajorden', $t('BLOCKRIKET: HELA JORDEN'), 'mojang', 2050, 5, { ss: true, kraver: { grafik: 'holo' } }),
  S('sagan100', $t('SISTA SAGAN C'), 'square', 2053, 5, { kraver: { nat: 'varld' } }),
];

// ---------- bolagets egna spel (13 spelidéer; DRÖMSPELET är avslutet) ----------
const E = (id, titel, ar, genre, o = {}) => ({ id, titel, ar, genre, fp: Math.round((12 + 7 * (ar - 1982)) * 1.4), kap2: true, ...o });
export const DROMSPELET = 'dromspelet';
export const K2_EGNA = [
  E('stadenlever', $t('STADEN LEVER'), 2029, 'sim', { kraver: { minne: '64g' } }),
  E('stjarnresan3', $t('STJÄRNRESAN 3'), 2031, 'aventyr', { kraver: { nat: 'satellit' } }),
  E('pang50', $t('PANG! 50 ÅR'), 2032, 'arkad', { glimt: 'pang50' }),
  E('havsradet', $t('HAVSRÅDET'), 2033, 'strategi', { kraver: { cpu: 'neuron' } }),
  E('kristall10', $t('KRISTALLSAGAN X'), 2034, 'rpg', { kraver: { media: 'kristall' } }),
  E('kubbordet', $t('KUBLANDET PÅ BORDET'), 2035, 'plattform', { enhet: 'holobord' }),
  E('morgonpasset', $t('MORGONPASSET'), 2036, 'fitness', { kraver: { kontroll: 'kansel' } }),
  E('minnesfesten', $t('MINNESFESTEN'), 2039, 'pussel', { kraver: { spar: 'evig' } }),
  E('manfotboll', $t('FOTBOLLSFEBER PÅ MÅNEN'), 2042, 'sport', { kraver: { minne: '1t' } }),
  E('orkestern', $t('ORKESTERN'), 2045, 'rytm', { kraver: { ljud: 'lyssnar' } }),
  E('racerholo', $t('RACERKUNGEN HOLO'), 2049, 'racing', { kraver: { grafik: 'holo' } }),
  E('varldsbygget', $t('VÄRLDSBYGGET'), 2051, 'skapa', { kraver: { nat: 'varld' } }),
  E('dromspelet', $t('DRÖMSPELET'), 2055, 'aventyr', { glimt: 'dromspelet', kraver: { cpu: 'kvant', grafik: 'holo', nat: 'varld' } }),
];
// serierna fortsätter: ett bra tidigare spel ger uppföljaren en stjärna till (konsol-varld.js SERIER)
export const K2_SERIER = { pang: ['pang50'], kublandet: ['kubbordet'], racerkungen: ['racerholo'], fotboll: ['manfotboll'], stjarnresan: ['stjarnresan3'], kristall: ['kristall10'] };

// ---------- händelserna (vid.ar flyttas med G.k.kap2). delBonus = konsoler med minst den delen säljer mer ----------
export const K2_HANDELSER = [
  { id: 'k2-museum', kap2: true, namn: $t('SPELMUSEET ÖPPNAR'), text: $t('ALLA VILL SPELA GAMLA SPEL IGEN. SPELEN SÄLJER 25 % MER.'), vid: { ar: 2029, dag: 150 }, langd: 180, effekt: { spelsalj: 1.25 } },
  { id: 'k2-solstorm', kap2: true, namn: $t('SOLSTORMEN'), text: $t('NORRSKEN ÖVERALLT! FABRIKERNA STÅR STILLA IBLAND. ALLA DELAR KOSTAR 25 % MER.'), vid: { ar: 2032, dag: 40 }, langd: 120, effekt: { styck: 1.25 } },
  { id: 'k2-bordsfeber', kap2: true, namn: $t('BORDSFEBERN'), text: $t('FAMILJER SPELAR TILLSAMMANS RUNT BORDET. EFTERFRÅGAN +20 %.'), vid: { ar: 2036, dag: 100 }, langd: 240, effekt: { efterfragan: 1.2 } },
  { id: 'k2-lugnt', kap2: true, namn: $t('DET LUGNA ÅRET'), text: $t('FOLK ÄR UTE I SOLEN. EFTERFRÅGAN −20 %.'), vid: { ar: 2040, dag: 120 }, langd: 200, effekt: { efterfragan: 0.8 } },
  { id: 'k2-varldscup', kap2: true, namn: $t('VÄRLDSCUPEN I SPEL'), text: $t('HELA VÄRLDEN TITTAR. KONSOLER MED BLICKSTYRNING SÄLJER 30 % MER.'), vid: { ar: 2046, dag: 150 }, langd: 150, effekt: { delBonus: { linje: 'konsol', grupp: 'kontroll', min: 'blick', faktor: 1.3 } } },
  { id: 'k2-holoar', kap2: true, namn: $t('HOLOÅRET'), text: $t('ALLA VILL SE SPELEN SVÄVA. KONSOLER MED HOLOGRAFIK SÄLJER 40 % MER.'), vid: { ar: 2051, dag: 60 }, langd: 240, effekt: { delBonus: { linje: 'konsol', grupp: 'grafik', min: 'holo', faktor: 1.4 } } },
  { id: 'k2-spelensdag', kap2: true, namn: $t('SPELENS DAG'), text: $t('HELA VÄRLDEN SPELAR SAMTIDIGT! EFTERFRÅGAN +40 %.'), vid: { ar: 2057, dag: 130 }, langd: 60, effekt: { efterfragan: 1.4 } },
];

// ---------- konsolytorna: sex av målen ger en var, alla sex ger den hemliga STJÄRNDAMM och samlarpriset ----------
// Ligger i G.legendariska som framtidsytorna i telefonspelet (designern visar dem som 'leg-<id>').
export const KONSOLYTOR = [
  { id: 'arkadglod', namn: $t('ARKADGLÖD'), farg: '#ff6a3a' },
  { id: 'mintneon', namn: $t('MINTNEON'), farg: '#3ae0a8' },
  { id: 'sockervadd', namn: $t('SOCKERVADD'), farg: '#ffb0d8' },
  { id: 'djuphav', namn: $t('DJUPHAV'), farg: '#1a5a8a' },
  { id: 'soluppgang', namn: $t('SOLUPPGÅNG'), farg: '#ffb84a' },
  { id: 'skymning', namn: $t('SKYMNING'), farg: '#5a4ab8' },
];
export const STJARNDAMM = { id: 'stjarndamm', namn: $t('STJÄRNDAMM'), farg: '#e8f0ff' };
