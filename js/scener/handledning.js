// HANDLEDNINGEN – förlagans 13 steg i fem kapitel (BYGG → TEAM → DESIGN → LANSERA → VÄX).
// Mio pratar i en ruta, en gul pil pekar på rätt knapp och stegen bockas av när man gjort det.
// Steg 0 är välkomstrutan "Ett tomt garage och en stor idé" (tiden står still medan den visas).
// Konsolspelet (G.lage 'konsol') har en egen serie, K_STEG: 17 steg i sex kapitel (BYGG → TEAM → DESIGN → LANSERA →
// STUDIOS → VÄX). Lykke är spelutvecklare och gör PANG!, bygget går i två faser (hårdvaran, sedan spelet i lådan) och
// kapitlet STUDIOS lär barnet säga JA när en studio knackar på. Telefonspelets STEG är orörda.
import { U, F, W, H, CH, markS, rect, ram, text, textB, knapp, panel, ikon, hit, inne, stycke, radbryt, kapa, morkna, mixa, ljusa, tw, BIG } from '../core/ui.js';
import { personSprite } from '../core/people.js';
import * as Vy3d from '../telefon/vy3d.js';
import { LICENS, manadsForfragningar } from '../sim/konsol.js';
import { datumText, forstaIManaden } from '../sim/bas.js';
import { $t, $n } from '../core/i18n.js';
import { dolda } from './ram.js';

const MIO = { skin: '#c68a5c', hair: '#8e5bd1', style: 'long', top: 'tee', shirt: '#e07a2e', accent: '#f4f1ea', bottom: 'jeans', pants: '#2d3a5c', shoes: '#c23b3b', build: 5, glasses: false };
const KAP = { BYGG: F.orange, TEAM: F.rosa, DESIGN: F.gron, LANSERA: F.guld2, STUDIOS: F.lila2, 'VÄX': F.bla2 };
// 0.13.0 (apprapporten m4): i kontoret pekar Mio på stegets egen stora knapp (STÄLL UT BORD, ANSTÄLL ETT TEAM,
// DESIGNA TELEFON), som gör samma sak som fliken – en väg i garaget
const stor = (flik) => (markS('kontor-stor') ? 'kontor-stor' : flik);
export const STEG = [
  null,
  { kap: 'BYGG', rubrik: $n('MÖBLERA GARAGET'), text: $t('KLICKA PÅ BYGG.'), texter: { kontor: $t('TRYCK PÅ STÄLL UT BORD.') }, mal: () => stor('flik-bygg'), klar: (A) => A.scenNamn === 'bygg' },
  { kap: 'BYGG', rubrik: $n('STÄLL UT 2 SKRIVBORD'), text: $t('FÄLLBORDET ÄR GRATIS. VÄLJ DET OCH TRYCK PÅ DE GRÖNA PLATSERNA.'), mal: (A) => (markS('mobel-fallbord') && !A.G.flaggor.valtFallbord ? 'mobel-fallbord' : markS('plats-bord-0') && !A.G.kontor.bord[0] ? 'plats-bord-0' : 'plats-bord-1'), klar: (A) => A.G.kontor.bord.filter(Boolean).length >= 2 },
  { kap: 'BYGG', rubrik: $n('KLART!'), text: $t('TRYCK KLAR FÖR ATT GÅ TILLBAKA TILL KONTORET.'), mal: 'bygg-klar', klar: (A) => A.scenNamn === 'kontor' },
  { kap: 'TEAM', rubrik: $n('ANSTÄLL DITT TEAM'), text: $t('KLICKA PÅ PERSONAL.'), texter: { kontor: $t('TRYCK PÅ ANSTÄLL ETT TEAM.') }, mal: () => stor('flik-personal'), klar: (A) => A.scenNamn === 'personal' || A.G.personal.length >= 2 },
  { kap: 'TEAM', rubrik: $n('ANSTÄLL 2 PERSONER'), text: $t('VERA ÄR FORSKARE – HON GÖR TELEFONERNA BÄTTRE. LYKKE ÄR BUGGFIXARE. ANSTÄLL BÅDA.'), mal: 'anstall-0', klar: (A) => A.G.personal.length >= 2 },
  { kap: 'DESIGN', rubrik: $n('DAGS ATT RITA'), text: $t('KLICKA PÅ DESIGN.'), texter: { kontor: $t('TRYCK PÅ DESIGNA TELEFON.') }, mal: () => stor('flik-design'), klar: (A) => A.scenNamn === 'design' || A.G.projekt.length > 0 },
  { kap: 'DESIGN', rubrik: $n('GÖR DEN TILL DIN'), text: $t('BLÄDDRA GENOM STEGEN MED FORTSÄTT – ELLER HOPPA TILL GRANSKNINGEN – OCH TRYCK STARTA UTVECKLING.'), mal: () => (markS('design-starta') ? 'design-starta' : 'design-hoppa'), klar: (A) => A.G.projekt.length > 0 || A.G.produkter.length > 0 },
  { kap: 'LANSERA', rubrik: $n('SPOLA FRAM TIDEN'), text: $t('TEAMET BYGGER NU. TRYCK PÅ FARTKNAPPEN TILLS DET STÅR 4×.'), mal: 'fart-4', klar: (A) => (A.G.fart >= 4 && A.G.projekt.length > 0) || A.G.projekt.some((p) => p.status === 'klar') || A.G.produkter.length > 0 },
  { kap: 'LANSERA', rubrik: $n('LANSERA!'), text: $t('NÄR TELEFONEN ÄR KLAR: TRYCK LANSERA, VÄLJ REKLAM OCH LANSERA.'), texter: { lansering: $t('VÄLJ REKLAM OCH TRYCK PÅ LANSERA!') }, mal: () => (markS('lansera') ? 'lansera' : 'kontor-lansera'), klar: (A) => A.G.produkter.length > 0 },
  { kap: 'LANSERA', rubrik: $n('SHOWEN'), text: $t('NU AVSLÖJAS BETYGET! TEKNIK, DESIGN OCH PUTS AVGÖR.'), mal: 'show-klar', baraPil: true, klar: (A) => A.scenNamn !== 'show' && A.G.produkter.length > 0 },
  { kap: 'LANSERA', rubrik: $n('FÖRSTA VECKAN'), text: $t('TELEFONEN SÄLJER VARJE DAG. TITTA I TELEFONER EFTER EN VECKA.'), texter: { telefoner: $t('HÄR SER DU VAD TELEFONEN SÄLJER. LÅT TIDEN GÅ EN VECKA.') }, mal: (A) => (A.scenNamn === 'telefoner' ? null : 'flik-telefoner'), klar: (A) => A.G.produkter.some((p) => p.veckor.length > 0) && A.scenNamn === 'telefoner' },
  { kap: 'VÄX', rubrik: $n('UPPFINN NY TEKNIK'), text: $t('FORSKAREN TJÄNAR FORSKNINGSPOÄNG (FP). KLICKA PÅ FORSKNING.'), mal: 'flik-forskning', klar: (A) => A.scenNamn === 'forskning' },
  { kap: 'VÄX', rubrik: $n('STARTA FORSKNING'), text: $t('KLICKA PÅ GPS OCH STARTA DEN. DÅ FÅR NÄSTA TELEFON EN NY FUNKTION.'), mal: () => (markS('starta-forskning') ? 'starta-forskning' : 'redo-funk-gps'), klar: (A) => A.G.forskning.pagar.length > 0 || A.G.forskning.klara.length > 0 },
];

// ---------- konsolspelet 1982 ----------
// Stegens extra fält (bara här): text kan vara en funktion (A) => text; vantar = steget väntar på att dagarna går
// (pil på 1× om tiden står still); bygge = steget kräver ett bygge (avbröts det går Mio tillbaka till DAGS ATT RITA,
// 'design' = utom i designern); kontor = steget händer i kontoret (i andra scener pekar Mio på KONTOR först – där syns
// prickarna, och i de flesta andra scener står tiden still).
const kBygge = (G) => G.projekt.find((p) => p.status === 'bygger') || G.projekt[0] || null;
const byggerKonsol = (G) => !!kBygge(G) && kBygge(G).status === 'bygger';
const forfragan = (G) => (G.k?.forfragningar.length || 0) > 0;
const avtal = (G) => (G.flaggor.avtal || 0) > 0 || !!G.k?.spel.some((s) => !s.egen);
// den som gör spelet i lådan: första spelutvecklaren (Lykke), annars hela teamet
const utvecklare = (G) => G.personal.find((p) => p.roll === 'spelutvecklare')?.namn || $t('TEAMET');
const nastaKnack = (G) => { let d = G.dag + 1; while (!forstaIManaden(d) && d < G.dag + 40) d++; return datumText(d); };
const licens = () => Math.round(LICENS * 100);
// en speltitel mitt i en mening: PANG! har redan sitt utropstecken, RYMDSKYTTEN får en punkt
const mening = (t) => (/[.!?]$/.test(t) ? t : t + '.');
// Vera (forskaren) först, sedan Lykke (spelutvecklaren) – pilen följer dem i kandidatlistan
function anstallMal(A) {
  const G = A.G, har = (r) => G.personal.some((p) => p.roll === r);
  const roll = !har('forskare') ? 'forskare' : !har('spelutvecklare') ? 'spelutvecklare' : null;
  return 'anstall-' + Math.max(0, roll ? G.kandidater.findIndex((k) => k.roll === roll) : 0);
}
export const K_STEG = [
  null,
  STEG[1], STEG[2], STEG[3], STEG[4],
  { kap: 'TEAM', rubrik: $n('ANSTÄLL 2 PERSONER'), text: $t('VERA ÄR FORSKARE – HON GÖR KONSOLERNA BÄTTRE. LYKKE ÄR SPELUTVECKLARE – HON GÖR SPELET PANG! ANSTÄLL BÅDA.'), mal: anstallMal, klar: (A) => A.G.personal.length >= 2 },
  { kap: 'DESIGN', rubrik: $n('DAGS ATT RITA'), text: $t('KLICKA PÅ DESIGN.'), texter: { kontor: $t('TRYCK PÅ DESIGNA KONSOL.') }, mal: () => stor('flik-design'), klar: (A) => A.scenNamn === 'design' || A.G.projekt.length > 0 },
  { kap: 'DESIGN', rubrik: $n('DIN FÖRSTA KONSOL'), text: $t('BLÄDDRA MED FORTSÄTT ELLER HOPPA TILL GRANSKNINGEN, OCH TRYCK STARTA UTVECKLING. PANG! FÖLJER MED I LÅDAN.'), mal: () => (markS('design-starta') ? 'design-starta' : 'design-hoppa'), bygge: 'design', klar: (A) => A.G.projekt.length > 0 || A.G.produkter.length > 0 },
  { kap: 'LANSERA', rubrik: $n('SPOLA FRAM TIDEN'), text: (A) => (kBygge(A.G)?.design.packin ? $t`FÖRST BYGGS HÅRDVARAN, SEDAN GÖR ${utvecklare(A.G)} SPELET ${mening(kBygge(A.G).design.packin.titel)} TRYCK PÅ FARTKNAPPEN TILLS DET STÅR 4×.` : $t('TEAMET BYGGER NU KONSOLEN. TRYCK PÅ FARTKNAPPEN TILLS DET STÅR 4×.')),
    mal: 'fart-4', bygge: true, klar: (A) => (A.G.fart >= 4 && A.G.projekt.length > 0) || A.G.projekt.some((p) => p.status === 'klar') || A.G.produkter.length > 0 },
  { kap: 'LANSERA', rubrik: $n('FÖRST HÅRDVARAN'), text: (A) => (kBygge(A.G)?.design.packin ? $t('BLÅ PRICK = KVALITET, RÖD = BUGG. NÄR HÅRDVARAN ÄR KLAR BÖRJAR SPELET I LÅDAN.') : $t('BLÅ PRICK = KVALITET, RÖD = BUGG. INGET SPEL I LÅDAN DEN HÄR GÅNGEN.')),
    mal: null, kontor: true, bygge: true, vantar: (A) => byggerKonsol(A.G), klar: (A) => { const p = kBygge(A.G); return !p || p.fas === 'mjukvara' || p.fas === 'buggjakt' || p.status === 'klar' || A.G.produkter.length > 0; } },
  { kap: 'LANSERA', rubrik: (A) => kapa($t`SEDAN ${kBygge(A.G)?.design.packin?.titel || $t('SPELET')}`, 128), text: (A) => { const p = kBygge(A.G); return $t`HÅRDVARAN ÄR KLAR! NU GÖR ${utvecklare(A.G)} ${mening(p?.design.packin?.titel || $t('SPELET'))} GRÖN PRICK = SPELETS KVALITET. MÅLET ÄR ${p?.spelMal || 6}.`; },
    mal: null, kontor: true, bygge: true, vantar: (A) => byggerKonsol(A.G), klar: (A) => { const p = kBygge(A.G); return !p || p.fas === 'buggjakt' || p.status === 'klar' || A.G.produkter.length > 0; } },
  // 0.4.0: buggjakten – testarna hittar buggar, teamet lagar dem innan konsolen är klar
  { kap: 'LANSERA', rubrik: $n('BUGGJAKT!'), text: $t('TESTARNA HITTADE BUGGAR. TEAMET LAGAR DEM NU – RÖD RING = BUGGAR KVAR. VARJE BUGG KOSTAR I BETYG. EN BUGGFIXARE GÅR FORTARE.'),
    mal: null, kontor: true, bygge: true, vantar: (A) => byggerKonsol(A.G), klar: (A) => { const p = kBygge(A.G); return !p || p.status === 'klar' || A.G.produkter.length > 0; } },
  { kap: 'LANSERA', rubrik: $n('LANSERA!'), text: $t('NÄR KONSOLEN ÄR KLAR: TRYCK LANSERA, VÄLJ REKLAM OCH LANSERA.'), texter: { lansering: $t('VÄLJ REKLAM OCH TRYCK PÅ LANSERA!') }, mal: () => (markS('lansera') ? 'lansera' : 'kontor-lansera'),
    kontor: true, bygge: true, vantar: (A) => byggerKonsol(A.G), klar: (A) => A.G.produkter.length > 0 },
  { kap: 'LANSERA', rubrik: $n('SHOWEN'), text: $t('NU AVSLÖJAS BETYGET! TEKNIK, DESIGN OCH SPELET I LÅDAN AVGÖR.'), mal: 'show-klar', baraPil: true, klar: (A) => A.scenNamn !== 'show' && A.G.produkter.length > 0 },
  { kap: 'LANSERA', rubrik: $n('FÖRSTA VECKAN'), text: $t('KONSOLEN SÄLJER VARJE DAG. TITTA I KONSOLER EFTER EN VECKA.'), texter: { telefoner: $t('HÄR SER DU VAD KONSOLEN SÄLJER OCH HUR MÅNGA SOM HAR DEN HEMMA. LÅT TIDEN GÅ EN VECKA.') },
    mal: (A) => (A.scenNamn === 'telefoner' ? null : 'flik-telefoner'), vantar: (A) => !A.G.produkter.some((p) => p.veckor.length > 0), klar: (A) => A.G.produkter.some((p) => p.veckor.length > 0) && A.scenNamn === 'telefoner' },
  { kap: 'STUDIOS', rubrik: $n('EN STUDIO KNACKAR PÅ'), text: (A) => (forfragan(A.G) ? $t('EN SPELSTUDIO VILL GÖRA ETT SPEL TILL DIN KONSOL! KLICKA PÅ STUDIOS.') : $t`STUDIOS HÖR AV SIG DEN 1:A VARJE MÅNAD NÄR KONSOLEN ÄR BRA NOG. LÅT TIDEN GÅ TILL ${nastaKnack(A.G)}.`),
    mal: (A) => (!forfragan(A.G) ? null : markS('kontor-studios') ? 'kontor-studios' : 'flik-studios'), vantar: (A) => !forfragan(A.G), klar: (A) => A.scenNamn === 'studios' || avtal(A.G) },
  { kap: 'STUDIOS', rubrik: $n('SÄG JA!'), text: (A) => (forfragan(A.G) ? $t`STUDION KÖPER ETT UTVECKLINGSKIT AV DIG, OCH DU FÅR ${licens()} % AV VARJE SÅLT SPEL. TRYCK JA!` : $t`INGEN FÖRFRÅGAN JUST NU. NÄSTA KNACK KOMMER ${nastaKnack(A.G)} – LÅT TIDEN GÅ.`),
    mal: (A) => (!forfragan(A.G) ? null : markS('studios-ja-0') ? 'studios-ja-0' : markS('studios-flik-forfragningar') ? 'studios-flik-forfragningar' : markS('kontor-studios') ? 'kontor-studios' : 'flik-studios'),
    vantar: (A) => !forfragan(A.G), klar: (A) => avtal(A.G) },
  { kap: 'VÄX', rubrik: $n('UPPFINN NY TEKNIK'), text: $t('FORSKAREN TJÄNAR FORSKNINGSPOÄNG (FP). KLICKA PÅ FORSKNING.'), mal: 'flik-forskning', klar: (A) => A.scenNamn === 'forskning' },
  { kap: 'VÄX', rubrik: $n('STARTA FORSKNING'), text: $t('KLICKA PÅ TRE KANALER OCH STARTA DEN. DÅ FÅR NÄSTA KONSOL BÄTTRE LJUD.'), mal: () => (markS('starta-forskning') ? 'starta-forskning' : 'redo-kdel-ljud-3kan'), klar: (A) => A.G.forskning.pagar.length > 0 || A.G.forskning.klara.length > 0 },
];
const K_RITA = K_STEG.findIndex((s) => s?.rubrik === 'DAGS ATT RITA');
const K_STUDIOS = K_STEG.findIndex((s) => s?.kap === 'STUDIOS');
// En studio knackade på redan under bygget och barnet tryckte SE FÖRFRÅGAN: i STUDIOS hjälper Mio till med svaret fast
// kapitlet STUDIOS inte har börjat (steget står kvar). Finns inget att svara på pekar hon tillbaka till kontoret.
const SIDO_JA = { kap: 'STUDIOS', rubrik: $n('EN STUDIO KNACKAR PÅ!'), text: () => $t`TRYCK JA – STUDION KÖPER ETT UTVECKLINGSKIT AV DIG, OCH DU FÅR ${licens()} % AV VARJE SÅLT SPEL.`,
  mal: () => (markS('studios-ja-0') ? 'studios-ja-0' : 'studios-flik-forfragningar') };
const SIDO_KONTOR = { kap: 'STUDIOS', rubrik: $n('TILLBAKA TILL KONTORET'), text: (A) => (avtal(A.G) ? $t('BRA! STUDION GÖR NU SPELET TILL DIN KONSOL. GÅ TILLBAKA TILL KONTORET.') : $t('HÄR HAMNAR STUDIORNAS FÖRFRÅGNINGAR. GÅ TILLBAKA TILL KONTORET SÅ LÄNGE.')), mal: 'flik-kontor' };

export const stegFor = (G) => (G?.lage === 'konsol' ? K_STEG : STEG);
const STAT_KAP = { BYGG: 'bygg_klar', TEAM: 'team_klar', DESIGN: 'design_klar' };   // händelserna i statistiken
export function handledningAktiv(A) { const h = A.G?.handledning; return !!(h && !h.klar && !h.av && h.steg === 0 && A.scenNamn !== 'start'); }

// Var Mios ruta står i scenerna där det barnet ska titta på annars hamnar under den (spelpixlar).
// nere = rutans underkant. Övriga scener räknar ut platsen från målet.
const PLATS = {
  kontor: { x: 4, y: 28 },                  // över tegelväggen – BYGGER-raden och målpanelen syns
  bygg: { x: 4, y: 28 },                    // över tegelväggen – möbelkorten, kategorierna och KLAR går att trycka på
  design: { x: 2, y: 88, nere: 200, w: 96 },   // 0.13.0 (u3): i vänstra panelen under ATT TILLVERKA – VY-knapparna göms medan guiden pågår
  lansering: { x: 2, y: 160, nere: 214, w: 114 },   // under telefonen – namnet, reklamkorten och PRIS syns
  telefoner: { x: 4, nere: 200, w: 136 },   // över rivallistan – din telefon och SÅLDA syns
  forskning: { x: 232, y: 28, w: 150 },     // över kommande års teknik – FP, listan och i år syns
};
// konsolspelets skärmar ser annorlunda ut (en post här ersätter PLATS, null = räkna från målet)
const K_PLATS = {
  // m102: med en enda förfrågan syns tabellen «NÄR KNACKAR NÄSTA STUDIO PÅ?» under kortet – då står rutan på den tomma
  // ytan till höger om den. Annars över kravtabellen, så att förfrågan, JA och svarsraden (y 190) syns.
  studios: (A) => (A.G.k?.forfragningar.length === 1 ? { x: 240, nere: 198, w: 138 } : { x: 4, nere: 189 }),
  lansering: { x: 2, y: 36, w: 114 },       // över konsolen i 3D – I LÅDAN och STUDIOSPEL under den syns
};
const TIDEN_STAR = $t('TIDEN STÅR STILL. TRYCK PÅ 1× SÅ ATT DAGARNA GÅR.');
// Ett tryck byter ut U.mus mot ett nytt objekt (pekareNer i ui.js). Ett nytt objekt sedan förra bildrutan betyder alltså
// ett tryck – även ett så snabbt att U.mus.ned aldrig hann synas i en bildruta.
let forraMus = null;

export function ritaHandledning(A, dt) {
  const G = A.G, h = G.handledning;
  A.mioMal = null;   // knappen Mio pekar på den här bildrutan (testrobotarna följer henne)
  const tryckt = U.mus !== forraMus; forraMus = U.mus;
  if (!h || h.klar || h.av) return;
  if (h.steg === 0) return valkomst(A);
  // reklamfilmen täcks aldrig, och stegen står still medan den går
  if (A.scenNamn === 'reklam') return;
  const konsol = G.lage === 'konsol', lista = stegFor(G), sista = lista.length - 1;
  // bygget avbröts (eller designern stängdes) innan någon telefon fanns: tillbaka till DAGS ATT RITA
  if (!konsol && h.steg >= 7 && h.steg <= 9 && !G.projekt.length && !G.produkter.length && !(h.steg === 7 && A.scenNamn === 'design')) h.steg = 6;
  const kb = konsol && lista[h.steg]?.bygge;
  if (kb && !G.projekt.length && !G.produkter.length && !(kb === 'design' && A.scenNamn === 'design')) h.steg = K_RITA;
  let s = lista[h.steg];
  if (!s) { h.klar = true; return; }
  // Carls val 17 dec (rapporten u8): studiorna knackar på först när kapitlet STUDIOS börjar (sim/konsol.js väntar på
  // flaggan). Då frågar de direkt, så att barnet inte behöver vänta en månad på första kortet.
  if (konsol && h.steg >= K_STUDIOS && !G.flaggor.studioKap) { G.flaggor.studioKap = true; if (!G.k.forfragningar.length) manadsForfragningar(G); }
  if (s.klar(A)) {
    h.steg++; A.ljud('klick');
    // 📊 statistiken (js/stats8.js): kapitlen BYGG, TEAM och DESIGN klara, och hela handledningen = intro_klar
    if (STAT_KAP[s.kap] && lista[h.steg]?.kap !== s.kap) globalThis.stats8?.h(STAT_KAP[s.kap]);
    if (h.steg >= lista.length) {
      h.klar = true; G.flaggor.handledningKlar = true; globalThis.stats8?.h('intro_klar');
      // 0.13.0 (apprapporten m16): guiden slutar med ett firande i stället för att tyst ta slut
      // Carls val 17 dec (rapporten m20): också i Console Empire, med första avtalet
      G.ko.push({ typ: 'firande', ljud: 'klar', konfetti: true });
    }
    return;
  }
  if (A.scenNamn === 'bygg' && markS('mobel-fallbord') && U.mus.ned) G.flaggor.valtFallbord = true;
  // konsolspelet: också ett snabbt tryck på FÄLLBORD räknas (annars pekar pilen kvar på fällbordet)
  if (konsol && A.scenNamn === 'bygg' && tryckt) { const m = markS('mobel-fallbord'); if (m && inne(m.x, m.y, m.w, m.h)) G.flaggor.valtFallbord = true; }
  const varde = (v) => (typeof v === 'function' ? v(A) : v);
  const steg = h.steg;
  // konsolspelet i STUDIOS före kapitlet STUDIOS (när det finns en konsol eller ett bygge): svara på förfrågan,
  // eller tillbaka till kontoret om stegets knapp inte finns här
  if (konsol && A.scenNamn === 'studios' && steg < K_STUDIOS && (G.projekt.length || G.produkter.length)) {
    if (forfragan(G)) s = SIDO_JA;
    else { const m = varde(s.mal); if (!m || !markS(m)) s = SIDO_KONTOR; }
  }
  let malNamn = varde(s.mal), mal = markS(malNamn), stegText = varde(s.texter?.[A.scenNamn] || s.text);
  // 0.9.0: fliken ligger i en hopfälld grupp (DESIGN under TELEFONER …): tryck på gruppen först
  if (mal && dolda[malNamn]) stegText = $t`TRYCK PÅ ${dolda[malNamn]} FÖRST. ${stegText}`;
  // flikraden syns inte i designern: peka på KONTORET-knappen först
  if (!mal && malNamn?.startsWith('flik-') && markS('design-kontoret')) { malNamn = 'design-kontoret'; mal = markS(malNamn); stegText = $t`TRYCK PÅ KONTORET FÖRST. ${varde(s.text)}`; }
  // konsolspelet: målet finns bara i kontoret – från en annan scen pekar Mio på vägen dit
  else if (!mal && s.kontor && A.scenNamn !== 'kontor' && (markS('design-kontoret') || markS('flik-kontor'))) { malNamn = markS('design-kontoret') ? 'design-kontoret' : 'flik-kontor'; mal = markS(malNamn); stegText = $t`TRYCK PÅ KONTORET FÖRST. ${varde(s.text)}`; }
  // steget väntar på att dagarna går men tiden står på paus: peka på 1×
  const vantarPaTid = konsol ? !!s.vantar?.(A) : (h.steg === 9 && G.projekt.length && !G.projekt.some((p) => p.status === 'klar')) || (h.steg === 11 && !G.produkter.some((p) => p.veckor.length > 0));
  if (vantarPaTid && !G.fart && A.scen?.tid !== false && markS('fart-1')) { malNamn = 'fart-1'; mal = markS(malNamn); stegText = TIDEN_STAR; }
  A.mioMal = mal ? malNamn : null;
  // ruta (inte under showen – där räcker pilen)
  if (s.baraPil && A.scenNamn === 'show') return pil(A, mal, []);
  const plats0 = konsol && A.scenNamn in K_PLATS ? K_PLATS[A.scenNamn] : PLATS[A.scenNamn], plats = typeof plats0 === 'function' ? plats0(A) : plats0;
  const c = KAP[s.kap], w = plats?.w || 168, rader = radbryt(stegText, w - 36), hh = 32 + rader.length * 7 + (w < 150 ? 12 : 0);
  let x, y;
  if (plats) {
    // överkanten y om rutan ryms ovanför nere, annars räknas den upp från nere
    x = plats.x; y = plats.y != null && (plats.nere == null || plats.y + hh <= plats.nere) ? plats.y : plats.nere - hh;
  }
  else { const uppe = mal && mal.y > 100; x = mal && mal.x < 180 && mal.y > 60 && mal.y < 150 ? W - w - 4 : 4; y = uppe ? 28 : Math.min(H - hh - 16, 150); }
  // rutan får aldrig ligga över målet eller pilen: spegla den åt andra sidan, annars upp/ner
  const krock = (xx, yy) => mal && xx < mal.x + mal.w + 14 && mal.x - 14 < xx + w && yy < mal.y + mal.h + 14 && mal.y - 14 < yy + hh;
  if (krock(x, y)) {
    const yAnnan = y < 100 ? H - hh - 16 : 28;
    if (!krock(W - w - x, y)) x = W - w - x; else if (!krock(x, yAnnan)) y = yAnnan; else if (!krock(W - w - x, yAnnan)) { x = W - w - x; y = yAnnan; }
  }
  rect(x + 2, y + 2, w, hh, F.skugga); rect(x, y, w, hh, 0x141828); ram(x, y, w, hh, c);
  hit(x, y, w + 2, hh + 2, { block: true });   // klick på rutan går inte igenom till det som ligger under
  A.mioRuta = { x, y, w: w + 2, h: hh + 2 };   // mål-lappen (notiser.js) lägger sig bredvid rutan
  Vy3d.skymma(A.mioRuta);   // 3D-telefonen ritas inte ovanpå rutan
  U.ctx.drawImage(personSprite(MIO, 'down', 0), 0, 0, 24, 22, x + 4, y + 4, 24, 22);
  // 0.13.0 (u3): «✕ HOPPA» uppe till höger, 14 bildpunkter hög (24 pt) i stället för en 7 bildpunkter låg rad nere.
  // I en smal ruta (designern) står knappen under Mio i stället, så att kapitlet och räknaren får plats.
  const hw = Math.max(34, tw($t('HOPPA')) + 18), smal = w < 150, bx = smal ? x + 3 : x + w - hw - 3, by = smal ? y + hh - 16 : y + 3;
  knapp(bx, by, hw, 14, $t('HOPPA'), { stil: 'dim', ikon: 'kryss', klick: () => { h.av = true; }, namn: 'handledning-hoppa' });
  const hx = smal ? x + w - 5 : bx - 5;
  // sidosteget i STUDIOS räknas inte som ett eget steg: räknaren visar steget barnet står på
  text($t(s.kap), x + 32, y + 4, c); text(`${steg} / ${sista}`, hx, y + 4, F.dim, { just: 'h' });
  rect(x + 32, y + 10, hx - x - 32, 2, F.lo); rect(x + 32, y + 10, Math.round((hx - x - 32) * steg / sista), 2, c);
  text(typeof s.rubrik === 'function' ? s.rubrik(A) : $t(s.rubrik), x + 32, y + 18, c);
  rader.forEach((r, i) => text(r, x + 32, y + 26 + i * 7, F.text));
  pil(A, mal, [{ x, y, w: w + 2, h: hh + 2 }]);
}
const ror = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
const inuti = (a, b) => b.x <= a.x && b.y <= a.y && b.x + b.w >= a.x + a.w && b.y + b.h >= a.y + a.h;
function pil(A, mal, hinder) {
  // ramen runt målet, och pilen på den sida där den inte hamnar på en annan knapp (eller på Mios ruta)
  if (!mal) return;
  const studs = Math.round(Math.sin(A.t * 6) * 2);
  ram(mal.x - 2, mal.y - 2, mal.w + 4, mal.h + 4, F.guld);
  if (Math.floor(A.t * 3) % 2) ram(mal.x - 3, mal.y - 3, mal.w + 6, mal.h + 6, mixa(F.guld, 0x000000, 0.4));
  const ax = Math.round(mal.x + mal.w / 2 - 3), ay = Math.round(mal.y + mal.h / 2 - 3);
  const ovan = { x: ax, y: mal.y - 13, w: 7, h: 11, rita: () => ikon('pil_ned', ax, mal.y - 11 + studs, F.guld) };
  const under = { x: ax, y: mal.y + mal.h + 3, w: 7, h: 11, rita: () => { U.ctx.save(); U.ctx.translate(ax + 7, mal.y + mal.h + 11 - studs); U.ctx.scale(1, -1); ikon('pil_ned', -7, 0, F.guld); U.ctx.restore(); } };
  const vanster = { x: mal.x - 13, y: ay, w: 11, h: 7, rita: () => ikon('hoger', mal.x - 11 + studs, ay, F.guld) };
  const hoger = { x: mal.x + mal.w + 2, y: ay, w: 11, h: 7, rita: () => ikon('vanster', mal.x + mal.w + 4 - studs, ay, F.guld) };
  // knappar och kort i bilden (inte målet självt och inte det som målet ligger i)
  const knappar = U.hits.filter((t) => (t.klick || 'av' in t) && !(t.x === mal.x && t.y === mal.y && t.w === mal.w && t.h === mal.h) && !inuti(mal, t));
  const fri = (r) => r.x >= 0 && r.y >= 0 && r.x + r.w <= W && r.y + r.h <= H && !hinder.some((b) => ror(r, b)) && !knappar.some((b) => ror(r, b));
  const val = (mal.y > 30 ? [ovan, under] : [under, ovan]).concat([vanster, hoger]).find(fri);
  if (val) val.rita();
  // ingen fri plats (t.ex. en flik med knappar ovanför): bara ramen, men tydligare
  else if (Math.floor(A.t * 3) % 2) ram(mal.x - 1, mal.y - 1, mal.w + 2, mal.h + 2, F.guld);
}

// välkomstrutans kapitel: telefonspelets fem och konsolspelets sex (med STUDIOS)
const KAPITEL = [[$n('BYGG'), $t('STÄLL UT SKRIVBORD'), 'hammare'], [$n('TEAM'), $t('ANSTÄLL FOLK'), 'team'], [$n('DESIGN'), $t('RITA EN TELEFON'), 'penna'], [$n('LANSERA'), $t('SLÄPP DEN'), 'mega'], [$n('VÄX'), $t('FORSKA OCH VÄX'), 'kolv']];
const K_KAPITEL = [[$n('BYGG'), $t('STÄLL UT SKRIVBORD'), 'hammare'], [$n('TEAM'), $t('ANSTÄLL FOLK'), 'team'], [$n('DESIGN'), $t('RITA EN KONSOL'), 'penna'], [$n('LANSERA'), $t('SLÄPP DEN'), 'mega'], [$n('STUDIOS'), $t('SPEL TILL KONSOLEN'), 'kassett'], [$n('VÄX'), $t('FORSKA OCH VÄX'), 'kolv']];
function valkomst(A) {
  const G = A.G, h = G.handledning, konsol = G.lage === 'konsol';
  morkna(0, -U.oy, W, CH, 0.6);
  hit(0, -U.oy, W, CH, { block: true });
  // konsolspelets ruta är bredare: sex kapitel i samma kortbredd (53 px)
  const kap = konsol ? K_KAPITEL : KAPITEL, w = konsol ? 354 : 300, hh = 150, x = Math.round((W - w) / 2), y = (H - hh) / 2;
  panel(x, y, w, hh, { fyll: 0x141828, kant: konsol ? F.lila2 : F.bla2 });
  U.ctx.drawImage(personSprite(MIO, 'down', 0), 0, 0, 24, 30, x + 8, y + 8, 24, 30);
  text($t('MIO, DIN GUIDE'), x + 36, y + 9, F.lila2);
  textB(konsol ? $t('ETT TOMT GARAGE 1982 OCH EN STOR IDÉ') : $t('ETT TOMT GARAGE OCH EN STOR IDÉ'), x + 36, y + 17, F.text);
  stycke(konsol ? $t`DU HAR STARTAT ${G.bolag.namn} MED TVÅ MILJONER KRONOR. NU BYGGER VI DIN FÖRSTA SPELKONSOL – DET TAR UNGEFÄR TIO MINUTER:`
    : $t`DU HAR STARTAT ${G.bolag.namn} MED TVÅ MILJONER KRONOR. HÄR ÄR VAD DU SKA GÖRA – DET TAR UNGEFÄR TIO MINUTER:`, x + 36, y + 29, w - 44, F.dim);
  kap.forEach(([k, t, ik], i) => {
    const kx = x + 8 + i * 57, ky = y + 52, c = KAP[k];
    rect(kx, ky, 53, 56, mixa(c, 0x141828, 0.8)); ram(kx, ky, 53, 56, c);
    rect(kx + 12, ky + 3, 28, 27, mixa(c, 0x141828, 0.66)); ikon(ik, kx + 15, ky + 6, c, 3);
    text($t(k), kx + 26, ky + 32, c, { just: 'c' }); stycke(t, kx + 3, ky + 40, 47, F.dim, { rad: 6 });
  });
  knapp(x + 8, y + hh - 20, 90, 13, $t('HOPPA ÖVER'), { stil: 'morkt', klick: () => { h.av = true; } });
  knapp(x + w - 128, y + hh - 20, 120, 13, $t('NU KÖR VI!'), { stil: 'gron', F: BIG, klick: () => { h.steg = 1; A.ljud('klar'); }, namn: 'handledning-start' });
}
