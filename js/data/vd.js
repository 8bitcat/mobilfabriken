// 👔 RIVALERNAS VD (0.14.0, apprapporten s4: «rivalerna får ansikten och repliker, och ibland en duell»).
// Varje rival i RIVALER (data/varld.js) har en påhittad vd med ett ansikte (people.js, samma frö varje gång) och
// repliker som följer bolagets karaktär: när de lanserar, när de vinner en duell och när de förlorar.
// En duell = rivalen och spelaren lanserar inom 7 dagar från varandra (sim/marknad.js rivalerDag, sim/projekt.js lansera).
// Sålda bolag från arvet (r.egen) och okända rivaler får den allmänna vd:n (ALLMAN).
import { $t } from '../core/i18n.js';
import { makeLook, portrait, personSprite } from '../core/people.js';

export const VD = {
  lj: { namn: 'VERA LJUNG', fro: 101, lans: [$t('FÖRST UT, SOM VANLIGT!'), $t('VÅREN ÄR VÅR.')], vinst: $t('TIDIGT SLÅR BRA.'), forlust: $t('NÄSTA ÅR KOMMER VI ÄNNU TIDIGARE.') },
  sonee: { namn: 'KENJI HOSHI', fro: 202, lans: [$t('LYSSNA PÅ DEN HÄR!'), $t('MUSIK FÖRST, SEDAN ALLT ANNAT.')], vinst: $t('DIN TELEFON SPELAR FALSKT.'), forlust: $t('VI SPELAR OM REFRÄNGEN.') },
  blueberry: { namn: 'GORDON BRAMBLE', fro: 303, lans: [$t('RIKTIGA KNAPPAR FÖR RIKTIGA CHEFER.'), $t('SKRIV SNABBARE MED OSS.')], vinst: $t('TANGENTERNA VANN.'), forlust: $t('VI SKRIVER ETT ARGT MEJL.') },
  palmtree: { namn: 'ISLA PALM', fro: 404, lans: [$t('SMART KOSTAR.'), $t('VÅR NYA ÄR DYR. OCH BRA.')], vinst: $t('KVALITET LÖNAR SIG.'), forlust: $t('DYRT, MEN INTE TILLRÄCKLIGT.') },
  pear: { namn: 'STEFAN KVIST', fro: 505, lans: [$t('VÅR TELEFON ÄR INTE DYR. DEN ÄR VÄRD DET.'), $t('OCH EN SAK TILL …')], vinst: $t('SOM JAG SA: VI ÄR BÄST.'), forlust: $t('VI HADE SNYGGARE LÅDA.') },
  samsong: { namn: 'JUN SAMBA', fro: 606, lans: [$t('DEN LIKNAR DIN. FAST STÖRRE.'), $t('VI GÖR SAMMA SAK, FAST FLER.')], vinst: $t('TACK FÖR IDÉN!'), forlust: $t('VI KOPIERAR BÄTTRE NÄSTA GÅNG.') },
  nokio: { namn: 'ARVO NORD', fro: 707, lans: [$t('DEN TÅL ALLT. ÄVEN TRÅKIGHET.'), $t('TAPPA DEN. DEN KLARAR SIG.')], vinst: $t('TÅLIGT VINNER ALLTID.'), forlust: $t('VI TOG DET LUGNT I ÅR.') },
  htk: { namn: 'MEI HIKO', fro: 808, lans: [$t('INTE BÄST, INTE SÄMST. LAGOM.'), $t('LAGOM ÄR BÄST.')], vinst: $t('LAGOM RÄCKTE.'), forlust: $t('LITE FÖR LAGOM, KANSKE.') },
  motorolla: { namn: 'RITA VEKTOR', fro: 909, lans: [$t('TUNNARE OCH BILLIGARE ÄN DIN!'), $t('PRISET ÄR VÅRT VAPEN.')], vinst: $t('BILLIGT VANN IGEN.'), forlust: $t('DÅ SÄNKER VI PRISET.') },
};
// ⚔️ konsolbolagens vd:ar (Carls val 17 dec, rapporten s3: dueller i Console Empire). Påhittade namn; repliken när de
// vinner och när de förlorar en duell. Lanseringsrepliken lånas från den allmänna vd:n.
Object.assign(VD, {
  'k-orbitek': { namn: 'GRETA ORM', fro: 1101, vinst: $t('PIONJÄRERNA VINNER ALLTID.'), forlust: $t('VI VAR FÖRST. DET RÄCKER.') },
  'k-datatron': { namn: 'IRIS KOD', fro: 1202, vinst: $t('EN RIKTIG DATOR SLÅR EN LEKSAK.'), forlust: $t('VÅRA KUNDER KAN ÅTMINSTONE PROGRAMMERA.') },
  'k-luma': { namn: 'BO LUMEN', fro: 1303, vinst: $t('ARKADHALLEN HEMMA – HOS OSS.'), forlust: $t('VI HADE BÄTTRE REKLAM.') },
  'k-tenko': { namn: 'HANA TENRI', fro: 1404, vinst: $t('ROLIGT SLÅR STARKT.'), forlust: $t('VI GÖR ETT NYTT SPEL OM DET HÄR.') },
  'k-tora': { namn: 'KAI TORAMA', fro: 1505, vinst: $t('VI ÄR SNABBARE. OCH HÄFTIGARE.'), forlust: $t('VÄNTA TILL NÄSTA GENERATION.') },
  'k-hoshi': { namn: 'REN HOSHIDA', fro: 1606, vinst: $t('BIOKÄNSLA SLÅR ALLT.'), forlust: $t('NÄSTA GÅNG MED SKIVA.') },
  'k-axiom': { namn: 'MARA AXELSSON', fro: 1707, vinst: $t('VI HADE STÖRST BUDGET.'), forlust: $t('DÅ KÖPER VI EN STUDIO TILL.') },
  'k-panorama': { namn: 'LIV VIDD', fro: 1808, vinst: $t('FRAMTIDEN FINNS RUNT DIG.'), forlust: $t('DU SÅG INTE HELA BILDEN.') },
  'k-forge': { namn: 'OSKAR SMED', fro: 1909, vinst: $t('I FICKAN, MEN STARKARE.'), forlust: $t('VI SKRUVAR UPP FLÄKTEN.') },
  // 🚀 konsolernas kapitel 2 (0.24.0, data/konsolkap2.js K2_RIVALER)
  'k-nimba': { namn: 'TILDA MOLNE', fro: 2404, vinst: $t('VARMT LJUS VINNER ALLTID.'), forlust: $t('VI TÄNDER EN NY LYKTA.') },
  'k-velia': { namn: 'OMAR SOLIS', fro: 2505, vinst: $t('EN HEL PLANET UNDER GLAS.'), forlust: $t('KUPOLEN BEHÖVDE PUTSAS.') },
  'k-trillia': { namn: 'EIRA KVARTS', fro: 2606, vinst: $t('KLART SOM KRISTALL.'), forlust: $t('EN SPRICKA. DEN LAGAR VI.') },
});
// 🚀 kapitel 2 (0.21.0): framtidens tre rivaler (data/framtid.js FRAMTIDSRIVALER)
Object.assign(VD, {
  nova: { namn: 'ADA NOVAK', fro: 2101, lans: [$t('VÅR AI DESIGNADE DEN. PÅ EN SEKUND.'), $t('DIN TELEFON ÄR SÅ 2026.')], vinst: $t('MASKINEN HADE RÄTT.'), forlust: $t('VI TRÄNAR OM MODELLEN.') },
  orbita: { namn: 'YURI STARK', fro: 2202, lans: [$t('TÄCKNING ÖVERALLT. ÄVEN PÅ MÅNEN.'), $t('VI SIKTAR HÖGRE ÄN DU.')], vinst: $t('RYMDEN VANN.'), forlust: $t('VI SKJUTER UPP FLER SATELLITER.') },
  zenit: { namn: 'LYRA ZENG', fro: 2303, lans: [$t('VI VAR HÄR I MORGON.'), $t('KVANT ÄR INTE FRAMTIDEN. DET ÄR NU.')], vinst: $t('SOM VÄNTAT.'), forlust: $t('DET HÄR VAR INTE I BERÄKNINGEN.') },
});
const ALLMAN = { namn: '', fro: 999, lans: [$t('NU ÄR DET VI SOM LEDER.'), $t('VÄNTA BARA, NU KOMMER VI.')], vinst: $t('DEN HÄR GÅNGEN VANN VI.'), forlust: $t('GRATTIS. NÄSTA GÅNG ÄR DET VÅR TUR.') };

export const vdAv = (id) => (VD[id] ? { lans: ALLMAN.lans, ...VD[id] } : ALLMAN);
// en replik som byter med generationen (samma lansering ger alltid samma replik)
export const lansReplik = (id, gen = 1) => { const v = vdAv(id); return v.lans[gen % v.lans.length]; };

// ansiktet: en vuxen (aldrig barn) med samma utseende varje gång, porträttet ritas en gång
const rng = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
const PORTRATT = new Map();
export function vdPortratt(id) {
  if (PORTRATT.has(id)) return PORTRATT.get(id);
  const L = { ...makeLook(rng(vdAv(id).fro)), kid: false, bag: null, phones: false };
  if (L.build === 4) L.build = 5;
  let c = null;
  try { c = portrait(L, '#2a2c48'); } catch { c = null; }
  PORTRATT.set(id, c);
  return c;
}
// ansiktet i figurens egen storlek (20×24) till den lilla repliken i hörnet
export function vdByst(ctx, id, x, y) {
  const L = { ...makeLook(rng(vdAv(id).fro)), kid: false, bag: null, phones: false }; if (L.build === 4) L.build = 5;
  let s = BYST.get(id); if (!s) { s = personSprite(L, 'down', 0); BYST.set(id, s); }
  ctx.fillStyle = '#3c4068'; ctx.fillRect(x, y, 20, 24); ctx.drawImage(s, 2, 1, 20, 24, x, y, 20, 24);
}
const BYST = new Map();
