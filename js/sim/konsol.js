// Konsolspelet (docs/KONSOLPLAN.md): rivalkonsolerna, studiorna som vill göra spel till dina konsoler, avtalen,
// spelen (studiornas och dina egna) och den installerade basen. Allt ligger i G.k; telefonspelet rör aldrig detta.
//
//   FÖRFRÅGNINGAR den 1:a varje månad (högst 2): en studio knackar på om spelets år har kommit, konsolen klarar
//     spelets krav och konsolens betyg och installerade bas räcker för spelets stjärnor:
//       ★–★★ alltid · ★★★ betyg 6,0 + 200 × v · ★★★★ 6,8 + 1 500 × v · ★★★★★ 7,5 + 5 000 × v   (v = 1,09^(år − 1982))
//     God relation (+1 eller mer) sänker kraven 30 %. En studio med relation −2 eller sämre hör inte av sig.
//   AVTAL: JA = studion köper ett utvecklingskit (intäkt) och betalar 12 % av spelets försäljning.
//     FÖRHANDLA = högre andel (upp till 25 %) – ju girigare desto större risk att studion går till en rival.
//     EXKLUSIVT = du betalar studion, spelet drar 50 % mer och relationen blir bättre. NEJ = spelet går till en rival.
//   SPELET byggs (2 + stjärnor) månader och släpps med en reklamfilm. Varje vecka köper 5 % av de som ännu inte har
//     det (installerad bas × andel som vill ha spelet). Skräpspel (★–★★) sänker ryktet när biblioteket redan är stort.
//   EGNA SPEL görs av spelutvecklarna och ger hela intäkten (minus 30 % för tillverkningen).
//   RIVALSPEL: ett spel som ingen har tagit när året efter dess år är slut går till en rivalkonsol.
import { SPEL, STUDIOS, K_RIVALER, EGNA_SPEL, SERIER, studioAv, spelAv, egetSpelAv, titelNod, PASS_KR_PER_KONSOL, TILLBEHOR_KR_PER_KONSOL, VERKTYG } from '../data/konsol-varld.js';
import { kNivaAv, kEnhetAv } from '../data/konsol.js';
import { arAv, dagForAr, slump, slumpInt, slumpRund, klamp, kr, dec, datumAv } from './bas.js';
import { betala, intakt, signal, nyhet, telefonRivaler, KONSOL_START, K_TEMPO, verktygF, verktygN, prisniva, brist } from './spel.js';
import { kSnitt, kMarknadspris, aktivaEffekter } from './marknad.js';
import { kontorsVarden } from './kontor.js';
import { moralFaktor } from './personal.js';
import { $t } from '../core/i18n.js';
import { kap2Ar, kap2Dag } from './konsolkap2.js';

// 📊 p101: en händelse till spelets mätning (finns inte i provsviten eller på servern – då händer inget)
const mat = (h) => { try { globalThis.stats8?.h(h); } catch {} };
export const LICENS = 0.12;
export const LICENS_MAX = 0.25;
const ATTACH = [0, 0.1, 0.15, 0.25, 0.35, 0.5];        // andel av ägarna som till slut köper spelet
const KRAV = { 3: [6.0, 200], 4: [6.8, 1500], 5: [7.5, 5000] };
export const vaxt = (G) => Math.pow(1.09, Math.max(0, arAv(G.dag) - KONSOL_START));
export const spelPris = (G) => Math.round(299 * Math.pow(1.025, Math.max(0, arAv(G.dag) - KONSOL_START)) / 10) * 10;
export const devkitPris = (G) => Math.round(40_000 * Math.pow(1.05, Math.max(0, arAv(G.dag) - KONSOL_START)) / 1000) * 1000;
export const exklusivPris = (G, stj) => Math.round(stj * stj * 20_000 * vaxt(G) / 10_000) * 10_000;
export const utvecklingsdagar = (stj) => 30 * (2 + stj);

// ---------- konsolerna ----------
export const egnaKonsoler = (G) => G.produkter.filter((p) => p.design.linje === 'konsol');
export const konsolProjekt = (G) => G.projekt.filter((p) => p.design.linje === 'konsol' && p.typ !== 'spel');
export const installeradBas = (G) => egnaKonsoler(G).reduce((s, p) => s + (p.installerade || 0), 0);
export const spelPa = (G, konsolId) => (G.k?.spel || []).filter((s) => s.konsol === konsolId);
export const slapptaSpel = (G) => (G.k?.spel || []).filter((s) => s.status === 'ute' || s.status === 'slut');

// klarar konsolen (en design) spelets krav?
export function klararKrav(d, krav = {}, enhet = null, funk = null) {
  if (enhet && d.enhet !== enhet) return false;
  if (funk && !(d.funktioner || []).includes(funk)) return false;
  for (const [g, id] of Object.entries(krav)) if (kNivaAv(g, d.val[g]) < kNivaAv(g, id)) return false;
  return true;
}
// klarar konsolen en av bolagets egna titlar? (delar, enhetstyp och funktion – Carl 2026-12-01: "vissa spel bara går att
// göra till en konsol med vissa egenskaper")
export const klararTitel = (d, e) => klararKrav(d, e?.kraver, e?.enhet, e?.funk);
export function saknas(d, s) {
  const ut = [];
  if (s.enhet && d.enhet !== s.enhet) ut.push(kEnhetAv(s.enhet).namn);
  if (s.funk && !(d.funktioner || []).includes(s.funk)) ut.push(s.funk.toUpperCase());
  for (const [g, id] of Object.entries(s.kraver || {})) if (kNivaAv(g, d.val[g]) < kNivaAv(g, id)) ut.push(id.toUpperCase());
  return ut;
}

// ---------- studiorna ----------
const relation = (G, studio) => G.k.relation[studio] || 0;
export function andraRelation(G, studio, steg) { G.k.relation[studio] = klamp(relation(G, studio) + steg, -3, 3); }
// vad studion kräver för ett spel med stj stjärnor (betyg, installerad bas) – null = inga krav
export function studioKrav(G, stj, studio) {
  const k = KRAV[stj]; if (!k) return null;
  const f = relation(G, studio) >= 1 ? 0.7 : 1;
  return { betyg: Math.round((k[0] - (f < 1 ? 0.3 : 0)) * 10) / 10, bas: Math.round(k[1] * vaxt(G) * f / 100) * 100 };
}
// spelen som går att få just nu (året har kommit, ingen har tagit dem)
export function ledigaSpel(G) {
  const a = arAv(G.dag), upptagna = new Set([...G.k.spel.map((s) => s.id), ...G.k.tagna, ...G.k.forfragningar.map((f) => f.spel)]);
  return SPEL.filter((s) => kap2Ar(G, s) <= a && !upptagna.has(s.id));
}
// Konsolerna en studio kan tänkas göra spel till: dina konsoler till salu och dina konsolbyggen (blir lanseringsspel).
// betyg = lanseringsbetyget, eller för ett bygge kritikernas gissning just nu; bas = egen bas, men minst halva bolagets.
function mal(G) {
  const halva = installeradBas(G) / 2, ut = [];
  for (const p of egnaKonsoler(G)) if (p.aktiv) ut.push({ id: p.id, d: p.design, betyg: p.betyg, bas: Math.max(p.installerade || 0, halva), namn: p.namn });
  for (const pr of konsolProjekt(G)) ut.push({ id: pr.id, d: pr.design, betyg: pr.prognosBetyg ?? 6, bas: halva, namn: pr.design.namn, bygge: true });
  return ut;
}
export function kanFa(G, s, m) {
  if (!klararKrav(m.d, s.kraver, s.enhet, s.funk)) return false;
  const k = studioKrav(G, s.stj, s.studio);
  return !k || (m.betyg >= k.betyg && m.bas >= k.bas);
}
// chansen att en ★★★★–★★★★★-studio väljer din konsol: 30 % (★★★★ 45 %) + 20 % per betygssteg över rivalernas
// bästa konsol av samma sort + 10 % per relationssteg, mellan 10 och 80 %
export function valChans(G, s, m) {
  const rivaler = aktivaRivalKonsoler(G).filter((r) => r.enhet === m.d.enhet);
  const bast = rivaler.length ? Math.max(...rivaler.map((r) => r.betyg)) : kSnitt(G.dag);
  return klamp((s.stj === 4 ? 0.45 : 0.3) + 0.2 * (m.betyg - bast) + 0.1 * relation(G, s.studio), 0.1, 0.8);
}
export function manadsForfragningar(G) {
  const eff = aktivaEffekter(G), malen = mal(G);
  if (!malen.length) return;
  // u8 (Carls val 17 dec): medan guiden pågår knackar ingen studio på förrän kapitlet STUDIOS har börjat
  const h = G.handledning; if (h && !h.klar && !h.av && h.steg > 0 && !G.flaggor?.studioKap) return;
  // gamla förfrågningar som ingen svarade på: spelet går till en rival
  for (const f of [...G.k.forfragningar]) if (G.dag >= f.slutDag) { G.k.forfragningar = G.k.forfragningar.filter((x) => x !== f); tillRival(G, spelAv(f.spel), 'SVARADE ALDRIG'); andraRelation(G, f.studio, -1); }
  const kandidater = ledigaSpel(G).filter((s) => relation(G, s.studio) > -2).sort((a, b) => b.ar - a.ar || b.stj - a.stj);
  let n = 0;
  for (const s of kandidater) {
    if (n >= 2 || G.k.forfragningar.length >= 4) break;
    // bästa konsolen för spelet: den med högst betyg som studion godtar
    const m = malen.filter((x) => kanFa(G, s, x)).sort((a, b) => b.betyg - a.betyg || (b.bygge ? 1 : 0) - (a.bygge ? 1 : 0))[0];
    if (!m) continue;
    if (slump(G) > eff.studios * (G.k.nat ? 1.15 : 1) * (1 + 0.1 * Math.min(2, legender(G).length))) continue;   // 🌟 s105: legenderna lockar   // SPELKRASCHEN: studiorna vågar mindre; 🌐 s104: nätet lockar
    // de stora spelen (★★★★–★★★★★) väljer en gång mellan din konsol och rivalernas bästa: bättre betyg och god
    // relation ger större chans. Säger studion nej går spelet till rivalen direkt.
    // 🤝 Studiokontakt (köp, rapporten p4): nästa stora studio väljer dig utan att jämföra
    if (s.stj >= 4 && G.k.kontakt > 0) G.k.kontakt--;
    else if (s.stj >= 4) {
      const chans = valChans(G, s, m);
      if (slump(G) > chans) { tillRival(G, s, 'VALDE RIVALEN'); signal(G, 'miste', { text: $t`${studioAv(s.studio).namn} VALDE ${rivalNamn(G, s)} FÖR ${s.titel}`, studio: studioAv(s.studio).namn, titel: s.titel }); continue; }
    }
    const f = { id: 'f' + (++G.k.lopnr), spel: s.id, studio: s.studio, konsol: m.id, dag: G.dag, slutDag: G.dag + 45, devkit: devkitPris(G), licens: LICENS, lanseringsspel: !!m.bygge };
    G.k.forfragningar.push(f); n++;
    const stNamn = studioAv(s.studio).namn, titel = s.titel, till = m.namn || $t('DIN NYA KONSOL');
    nyhet(G, 'STUDIO', $t`${stNamn} VILL GÖRA ${titel} TILL ${till}!`);
    signal(G, 'studio', { forfragan: f.id, rubrik: $t`${stNamn} KNACKAR PÅ!`, text: $t`DE VILL GÖRA ${titel} (${'★'.repeat(s.stj)}) TILL ${till}.`, paus: true, ljud: 'mal' });
  }
}
// u101: studion som senast valde bort dig, de senaste 60 dagarna och bara om ingen kontakt redan väntar
export const studioMiste = (G) => { const m = G?.k?.miste; return m && G.dag - m.dag <= 60 && !(G.k.kontakt > 0) ? m : null; };
// 🤝 STUDIOKONTAKT (köpet, rapporten p4): en kontakt till nästa stora studio och halva tiden kvar på det egna spelet.
// Returnerar texten som visas efter köpet.
export function studioKontakt(G) {
  if (!G?.k) return '';
  G.k.kontakt = (G.k.kontakt || 0) + 1;
  const s = egetPagar(G);
  if (s) s.dagar = s.dagNu + Math.ceil(Math.max(0, s.dagar - s.dagNu) / 2);
  nyhet(G, 'STUDIO', $t('DU HAR FÅTT EN KONTAKT HOS DE STORA STUDIORNA – NÄSTA STORA SPEL KOMMER TILL DIG.'));
  manadsForfragningar(G);   // en studio kan knacka på direkt
  return s ? $t`KONTAKTEN ÄR KLAR OCH ${$t(s.titel)} BLIR KLART FORTARE` : $t('KONTAKTEN ÄR KLAR');
}
// FÖRHANDLA: chansen att studion säger ja till en högre andel (12 % → säkert, 25 % → 30 %), bättre med god relation
export const jaChans = (G, f, licens) => klamp(1 - (licens - LICENS) / (LICENS_MAX - LICENS) * 0.7 + 0.1 * relation(G, f.studio), 0.05, 1);
// svar: 'ja' | 'forhandla' | 'exklusivt' | 'nej'
export function svara(G, fId, svar, { licens = LICENS } = {}) {
  const f = G.k.forfragningar.find((x) => x.id === fId); if (!f) return { ok: false, fel: $t('FINNS INTE') };
  const s = spelAv(f.spel), st = studioAv(f.studio);
  const kvar = () => { G.k.forfragningar = G.k.forfragningar.filter((x) => x !== f); };
  if (svar === 'nej') {
    kvar(); tillRival(G, s, 'SA NEJ');
    if (s.stj >= 3) andraRelation(G, f.studio, -1);
    return { ok: true };
  }
  let exklusiv = false;
  if (svar === 'forhandla') {
    licens = klamp(Math.round(licens * 100) / 100, LICENS, LICENS_MAX);
    if (slump(G) > jaChans(G, f, licens)) {
      kvar(); andraRelation(G, f.studio, -1); tillRival(G, s, 'GICK TILL EN RIVAL');
      signal(G, 'miste', { text: $t`${st.namn} TYCKTE ATT DU VAR FÖR GIRIG!`, studio: st.namn, titel: s.titel, girig: true });
      return { ok: true, nej: true };
    }
  } else licens = LICENS;
  if (svar === 'exklusivt') {
    const pris = exklusivPris(G, s.stj);
    if (G.bolag.kassa < pris) return brist(G, 'pengar');
    betala(G, pris, 'spel'); exklusiv = true; andraRelation(G, f.studio, 1);
  }
  kvar();
  intakt(G, f.devkit, 'spel');
  G.k.spel.push({
    id: s.id, titel: s.titel, studio: s.studio, stj: s.stj, ss: !!s.ss, konsol: f.konsol, status: 'utvecklas',
    startDag: G.dag, klarDag: G.dag + utvecklingsdagar(s.stj) + slumpInt(G, -10, 20), licens, exklusiv, lanseringsspel: f.lanseringsspel,
    fickaBonus: s.ficka && konsolDesign(G, f.konsol)?.enhet === 'ficka' ? s.ficka : 1,
    salda: 0, intakt: 0, veckaNu: 0, veckor: [], glimt: s.id, final: !!s.final,
  });
  G.flaggor.avtal = (G.flaggor.avtal || 0) + 1;
  // 📊 p101: de nya delarna skickar händelser (stats.8bitcat.io), så att vi ser vad spelarna använder
  mat('studio_avtal:' + (exklusiv ? 'exklusivt' : svar) + ':' + s.stj);
  const stNamn = st.namn, titel = s.titel, kit = kr(f.devkit);
  nyhet(G, 'STUDIO', exklusiv ? $t`AVTAL! ${stNamn} BÖRJAR GÖRA ${titel} – BARA TILL DINA KONSOLER. DE KÖPER ETT UTVECKLINGSKIT FÖR ${kit}.`
    : $t`AVTAL! ${stNamn} BÖRJAR GÖRA ${titel}. DE KÖPER ETT UTVECKLINGSKIT FÖR ${kit}.`);
  return { ok: true };
}
const konsolDesign = (G, id) => (G.produkter.find((p) => p.id === id) || G.projekt.find((p) => p.id === id))?.design || null;
const rivalNamn = (G, s) => {
  const ar = arAv(G.dag);
  const akt = G.k.rivaler.filter((r) => !r.slut && (!s?.enhet || K_RIVALER.find((x) => x.id === r.id)?.enhet === s.enhet)).sort((a, b) => b.lanseradDag - a.lanseradDag)[0];
  return akt ? K_RIVALER.find((x) => x.id === akt.id).namn : (K_RIVALER.filter((r) => kap2Ar(G, r) <= ar).pop() || K_RIVALER[0]).namn;
};
function tillRival(G, s, varfor = '') {
  if (!s || G.k.tagna.includes(s.id)) return;
  G.k.tagna.push(s.id);
  // 🤝 u101: en stor studio som valde bort dig (inte ditt eget NEJ) – då lyfter butiken fram Studiokontakt i 60 dagar
  if (s.stj >= 3 && varfor && varfor !== 'SA NEJ') G.k.miste = { dag: G.dag, namn: studioAv(s.studio).namn, titel: s.titel };
  nyhet(G, 'RIVAL', $t`${studioAv(s.studio).namn} SLÄPPER ${s.titel} TILL ${rivalNamn(G, s)}.`);
}
// nyår: spel som ingen tagit när året efter deras år är slut går till rivalerna
function spelTillRivaler(G) {
  const a = arAv(G.dag);
  for (const s of SPEL) if (kap2Ar(G, s) <= a - 2 && !G.k.spel.some((x) => x.id === s.id) && !G.k.tagna.includes(s.id) && !G.k.forfragningar.some((f) => f.spel === s.id)) tillRival(G, s);
}

// ---------- spelen ----------
// när en konsol lanseras får dess lanseringsspel och väntande spel konsolens produkt-id (anropas från lansera)
export function konsolLanserad(G, prId, prod) {
  if (!G.k) return;
  for (const s of G.k.spel) if (s.konsol === prId) s.konsol = prod.id;
  for (const f of G.k.forfragningar) if (f.konsol === prId) { f.konsol = prod.id; f.lanseringsspel = false; }
  // spelet i lådan släpps samma dag (räknas som bolagets eget spel)
  if (prod.packin) {
    const E = egetSpelAv(prod.packin.id) || { id: prod.packin.id, titel: prod.packin.titel };
    G.k.spel.push({ id: 'egen-' + (++G.k.lopnr), egetId: E.id, titel: prod.packin.titel, studio: 'egen', egen: true, packin: true, stj: prod.packin.stj, konsol: prod.id,
      status: 'ute', startDag: G.dag, slappDag: G.dag, licens: 0, salda: 0, intakt: 0, veckaNu: 0, veckor: [], glimt: prod.packin.glimt || null });
  }
  for (const s of G.k.spel) if (s.konsol === prod.id && s.status === 'vantar') slapp(G, s, true);
}
// 🎮 TILLBEHÖREN GÖR SPELEN BÄTTRE (Carls val 17 dec, andra rapporten s103): ett eget spel i en genre som ett forskat
// tillbehör passar (ljuspistolen och arkadspel, ratten och racing …) säljer 25 % mer, och kortet säger vilket tillbehör.
export const TILLBEHOR_GENRE = { extrakontroll: ['sport'], ljuspistol: ['arkad'], minneskort: ['aventyr', 'rpg', 'strategi'], ratten: ['racing'],
  dansmattan: ['fitness'], gitarren: ['rytm'], prokontroll: ['plattform'], vrglas: ['sim'], holobrickan: ['skapa'] };
export function tillbehorFor(G, s) {
  if (!s?.egen || !G?.forskning) return null;
  const genre = egetSpelAv(s.egetId)?.genre; if (!genre) return null;
  const id = Object.keys(TILLBEHOR_GENRE).find((t) => TILLBEHOR_GENRE[t].includes(genre) && G.forskning.klara.includes('kverk-' + t));
  return id ? VERKTYG.find((v) => v.id === id) || null : null;
}
function slapp(G, s, medKonsolen = false) {
  s.status = 'ute'; s.slappDag = G.dag;
  const tb = tillbehorFor(G, s); if (tb) { s.tillbehor = tb.id; mat('tillbehor_spel:' + tb.id); }
  const p = G.produkter.find((x) => x.id === s.konsol);
  // skräpspel: när biblioteket redan har tre spel sänker ett ★–★★-spel ryktet lite (SPELKRASCHEN-lärdomen)
  if (s.stj <= 2 && !s.egen && spelPa(G, s.konsol).filter((x) => x.status === 'ute').length > 3) G.bolag.rykte = Math.round(klamp(G.bolag.rykte - 0.02, 0.25, 3) * 100) / 100;
  if (s.stj >= 4 && !s.egen) andraRelation(G, s.studio, 1);   // en hit gör studion glad
  const vem = s.egen ? 'DU' : 'STUDIO';
  const titel = s.titel, till = p ? p.namn : $t('DIN KONSOL');
  nyhet(G, vem, medKonsolen ? $t`${titel} SLÄPPS TILL ${till} SAMMA DAG SOM KONSOLEN!` : $t`${titel} SLÄPPS TILL ${till}!`);
  signal(G, 'spelslapp', { spel: s.id, glimt: s.glimt, titel: s.titel, konsol: p?.id, rubrik: $t`${titel} ÄR UTE!`, paus: true, ljud: 'klar' });
}
export function dagligaSpel(G) {
  const eff = aktivaEffekter(G), pris = spelPris(G);
  for (const s of G.k.spel) {
    if (s.status === 'utvecklas' && !s.egen && G.dag >= s.klarDag) {
      const p = G.produkter.find((x) => x.id === s.konsol);
      if (p) slapp(G, s); else s.status = 'vantar';   // konsolen är inte lanserad än: spelet kommer med den
    }
    if (s.status !== 'ute') continue;
    const p = G.produkter.find((x) => x.id === s.konsol);
    if (!p) continue;
    // Varje vecka köper 5 % av ägarna som ännu inte har spelet; nya ägare vill också ha det
    const vill = (p.installerade || 0) * ATTACH[s.stj] * (s.packin ? 0 : 1) * (s.ss ? 1.2 : 1) * (s.exklusiv ? 1.2 : 1) * (s.remaster ? REMASTER_SALJ : 1) * (s.massa || 1) * (s.tillbehor ? 1.25 : 1) * (1 + 0.1 * (s.banor || 0));   // 🎪 s4: visat på mässan, 🎮 s103: tillbehöret
    const vecka = Math.max(0, vill - s.salda) * 0.05 * eff.spelsalj;
    const salda = slumpRund(G, vecka / 7);
    if (salda > 0) {
      s.salda += salda; s.veckaNu += salda;
      const andel = s.egen ? 0.7 : s.licens, in_ = salda * pris * andel;
      intakt(G, in_, 'spel'); s.intakt += in_;
    }
    if ((G.dag - s.slappDag) % 7 === 6) { s.veckor.push(s.veckaNu); if (s.veckor.length > 104) s.veckor.shift(); s.veckaNu = 0; }
    // efter fem år säljer det inte längre (biblioteket räknar det ändå, med 35 % dragkraft)
    if (G.dag - (s.banorDag ?? s.slappDag) > 5 * 365) s.status = 'slut';
  }
}
// spelets status för gränssnittet: 'utvecklas' | 'vantar' | 'ute' | 'slut'
export const spelKvar = (G, s) => Math.max(0, (s.klarDag ?? G.dag) - G.dag);

// ---------- egna spel ----------
// Spelutvecklarna gör ett eget spel i taget. Tid = ⌈(12 + 2 × kvalitetsmål/6) / ((Σ kraft / 2) × (1 + arbetsfart))⌉.
// Stjärnor = 1 + 2 × puts + (bästa utvecklarens stjärnor − 1) / 2, avrundat (1–5).
export const spelutvecklare = (G) => G.personal.filter((p) => p.roll === 'spelutvecklare');
export const spelMal = (G) => 6 + Math.floor(Math.max(0, arAv(G.dag) - KONSOL_START) / 3);
// en titel går att göra när den är forskad (0.4.0) – PANG! och RYMDSKYTTEN finns från start
export const titelForskad = (G, e) => !e.fp || G.forskning.klara.includes(titelNod(e.id));
export const egnaSpelLediga = (G) => { const a = arAv(G.dag), gjorda = new Set(G.k.spel.filter((s) => s.egen).map((s) => s.egetId)); return EGNA_SPEL.filter((e) => e.ar <= a && !gjorda.has(e.id) && titelForskad(G, e)).sort((x, y) => x.ar - y.ar); };
export const egetPagar = (G) => G.k.spel.find((s) => s.egen && s.status === 'utvecklas') || null;
// spelen tar K_TEMPO.spel gånger längre tid (0.4.0); studions spelmotorer gör det fortare
export function spelDagar(G) {
  const v = kontorsVarden(G), kraft = spelutvecklare(G).reduce((s, p) => s + p.kraft, 0);
  if (!kraft) return Infinity;
  return Math.max(6, Math.ceil((12 + spelMal(G) / 3) * K_TEMPO.spel / verktygF(G, 'spel') / ((kraft / 2) * (1 + v.arbetsfart))));
}
// Konsolerna ett eget spel kan göras till: dina konsoler till salu och (0.4.0, Carl 2026-12-01: "man ska också då kunna
// skapa spel till den") en konsol som är byggd men inte lanserad – under buggjakten är spelutvecklarna lediga, och spelet
// släpps samma dag som konsolen.
export const spelKonsoler = (G) => [
  ...G.produkter.filter((x) => x.aktiv && x.design.linje === 'konsol').map((p) => ({ id: p.id, namn: p.namn, design: p.design, ny: false })),
  ...konsolProjekt(G).filter((pr) => pr.status === 'klar' || pr.fas === 'buggjakt').map((pr) => ({ id: pr.id, namn: pr.design.namn, design: pr.design, ny: true })),
];
// ---------- 🚀 NYA BANOR (kapitel 2, 0.24.0) ----------
// Från 2027 kan teamet göra nya banor till ett eget spel som säljs: det kostar FP och går direkt. Spelet lockar köpare som
// när det var nytt (dragkraft), 10 % fler av ägarna vill ha det, och det säljer i fem år till. Ett spel åt gången, sedan
// samlar teamet nya idéer i fyra månader. Samma spel tidigast ett år senare och högst fem gånger.
export const BANOR_FP = 600, BANOR_VILA = 120, BANOR_MAX = 5;
export const banorFinns = (G) => !!G?.k && arAv(G.dag) >= 2027;
export const banorVila = (G) => Math.max(0, (G.k?.banorDag ?? -1e9) + BANOR_VILA - G.dag);
export function banorSpel(G) {   // spelet som står på tur: flest stjärnor först, sedan det som väntat längst
  if (!banorFinns(G)) return null;
  const aktiva = new Set(egnaKonsoler(G).filter((p) => p.aktiv).map((p) => p.id)), senast = (s) => s.banorDag ?? s.slappDag;
  return G.k.spel.filter((s) => s.egen && s.status === 'ute' && s.stj >= 3 && aktiva.has(s.konsol) && (s.banor || 0) < BANOR_MAX && G.dag - senast(s) >= 365)
    .sort((a, b) => b.stj - a.stj || senast(a) - senast(b))[0] || null;
}
export function nyaBanor(G, id = banorSpel(G)?.id) {
  const s = G.k?.spel.find((x) => x.id === id);
  if (!s || !spelutvecklare(G).length || banorVila(G) || banorSpel(G)?.id !== id) return { ok: false, fel: $t('GICK INTE') };
  if (G.bolag.fp < BANOR_FP) return brist(G, 'fp');
  G.bolag.fp -= BANOR_FP;
  s.banor = (s.banor || 0) + 1; s.banorDag = G.dag; G.k.banorDag = G.dag;
  mat('nya_banor:' + s.banor);
  nyhet(G, 'DU', $t`${$t(s.titel)} FÅR NYA BANOR! FLER VILL KÖPA SPELET OCH KONSOLEN.`);
  return { ok: true, spel: s };
}
// ---------- spelserier och remasters (0.6.0, Carl: "bygg ännu fler saker") ----------
// Fansen: ett tidigare spel i samma serie som du släppt och som blev ★★★ eller bättre → uppföljaren får en stjärna till.
export function serieFans(G, E) {
  if (!E?.serie || !G.k) return null;
  const ids = SERIER[E.serie] || [], i = ids.indexOf(E.id);
  const forr = G.k.spel.filter((s) => s.egen && !s.remaster && s.slappDag != null && s.stj >= 3 && ids.indexOf(s.egetId) >= 0 && ids.indexOf(s.egetId) < i);
  return forr.sort((a, b) => b.stj - a.stj)[0] || null;
}
// Remaster: med den egna spelmotorn (STUDIO, 2004) kan en egen hit (★★★★+) som är minst åtta år gammal göras om –
// på halva tiden, med halva putsen redan klar, men den säljer bara 60 % av ett nytt spel.
export const REMASTER_SALJ = 0.6, REMASTER_AR = 8;
export const kanRemaster = (G) => !!G.forskning?.klara.includes('kverk-egenmotor');
export function remasterLediga(G) {
  if (!G.k || !kanRemaster(G)) return [];
  const gjorda = new Set(G.k.spel.filter((s) => s.remaster).map((s) => s.remasterAv));
  const ut = [];
  for (const s of G.k.spel) {
    if (!s.egen || s.remaster || s.stj < 4 || s.slappDag == null || G.dag - s.slappDag < REMASTER_AR * 365 || gjorda.has(s.egetId)) continue;
    const E = egetSpelAv(s.egetId); if (!E) continue;
    gjorda.add(s.egetId);
    ut.push({ ...E, id: 'remaster-' + E.id, titel: $t`${E.titel} REMASTER`, remasterAv: E.id, ar: arAv(G.dag), fp: 0 });
  }
  return ut;
}
export function startaEgetSpel(G, egetId, konsolId) {
  const remaster = String(egetId).startsWith('remaster-');
  const E = remaster ? remasterLediga(G).find((x) => x.id === egetId) : egetSpelAv(egetId); if (!E) return { ok: false, fel: $t('FINNS INTE') };
  if (!remaster && !titelForskad(G, E)) return { ok: false, fel: $t('FORSKA FRAM SPELIDÉN FÖRST') };
  if (!spelutvecklare(G).length) return { ok: false, fel: $t('ANSTÄLL EN SPELUTVECKLARE FÖRST') };
  if (egetPagar(G)) return { ok: false, fel: $t('TEAMET GÖR REDAN ETT SPEL') };
  const p = spelKonsoler(G).find((x) => x.id === konsolId);
  if (!p) return { ok: false, fel: $t('VÄLJ EN KONSOL') };
  if (!klararTitel(p.design, E)) return { ok: false, fel: $t('KONSOLEN KLARAR INTE SPELET') };
  const dagar = remaster ? Math.max(4, Math.ceil(spelDagar(G) / 2)) : spelDagar(G), mal_ = spelMal(G);
  G.k.spel.push({ id: 'egen-' + (++G.k.lopnr), egetId: remaster ? E.remasterAv : E.id, titel: E.titel, studio: 'egen', egen: true, stj: 1, konsol: p.id, status: 'utvecklas',
    startDag: G.dag, dagar, dagNu: 0, kval: remaster ? Math.floor(mal_ / 2) : 0, mal: mal_, licens: 0, salda: 0, intakt: 0, veckaNu: 0, veckor: [], glimt: E.glimt || null,
    ...(remaster ? { remaster: true, remasterAv: E.remasterAv } : {}) });
  nyhet(G, 'DU', $t`SPELUTVECKLARNA BÖRJAR GÖRA ${E.titel}. BERÄKNAD TID: ${dagar} DAGAR.`);
  mat('eget_spel:' + (remaster ? 'remaster' : 'nytt'));
  return { ok: true };
}
// ett konsolbygge las på hyllan: egna spel till det flyttas till den nyaste konsolen som säljs (ett klart spel släpps där)
export function konsolAvbruten(G, prId) {
  if (!G.k) return;
  const akt = G.produkter.filter((x) => x.aktiv && x.design.linje === 'konsol').pop();
  for (const s of G.k.spel) {
    if (!s.egen || s.konsol !== prId) continue;
    if (akt) { s.konsol = akt.id; if (s.status === 'vantar') slapp(G, s); }
    else if (s.status === 'utvecklas') { G.k.spel = G.k.spel.filter((x) => x !== s); nyhet(G, 'DU', $t`${s.titel} LADES NED NÄR KONSOLEN LADES PÅ HYLLAN.`); }
  }
}
export const egnaStjarnor = (G, kval, mal_) => {
  const basta = Math.max(1, ...spelutvecklare(G).map((p) => p.stjarnor));
  return klamp(Math.round(1 + 2 * klamp(kval / Math.max(1, mal_), 0, 1) + (basta - 1) / 2), 1, 5);
};
export const UTV_P = 0.25;   // spelutvecklarens chans per dag att lägga en grön prick (× kraft × moral × forskning×)
export function dagligtEgetSpel(G) {
  const s = egetPagar(G); if (!s) return;
  const v = kontorsVarden(G), mf = moralFaktor(G);
  s.dagNu++;
  // färre dagar med spelmotorn: lika många prickar per spel (chansen följer med)
  const motor = verktygF(G, 'spel') / K_TEMPO.spel;
  for (const p of spelutvecklare(G)) if (s.kval < s.mal && slump(G) < UTV_P * p.kraft * mf * v.forskning * motor) { s.kval++; signal(G, 'prick', { farg: 'gron', bord: p.bord }); }
  betala(G, 500 * spelutvecklare(G).length, 'spel');
  if (s.dagNu >= s.dagar) {
    s.stj = egnaStjarnor(G, s.kval, s.mal);
    const fans = !s.remaster && serieFans(G, egetSpelAv(s.egetId));
    if (fans && s.stj < 5) { s.stj++; s.uppfoljare = true; nyhet(G, 'DU', $t`FANSEN AV ${fans.titel} HAR VÄNTAT PÅ ${s.titel} – EN STJÄRNA TILL!`); }
    const leg = legender(G)[0];   // 🌟 s105: en legendarisk utvecklare i teamet höjer spelet en stjärna
    if (leg && s.stj < 5) { s.stj++; s.legend = leg.id; nyhet(G, 'DU', $t`${leg.namn} PUTSADE ${s.titel} – EN STJÄRNA TILL!`); }
    G.flaggor.egetSpel = (G.flaggor.egetSpel || 0) + 1;
    // till en konsol som inte är lanserad än: spelet väntar och släpps med konsolen (konsolLanserad)
    if (G.produkter.some((x) => x.id === s.konsol)) slapp(G, s);
    else { s.status = 'vantar'; nyhet(G, 'DU', $t`${s.titel} ÄR KLART OCH SLÄPPS SAMMA DAG SOM KONSOLEN.`); signal(G, 'toast', { text: $t`${s.titel} ÄR KLART – SLÄPPS MED KONSOLEN`, farg: 'gron' }); }
  }
}
// mjukvarufasen i ett konsolbygge: spelet som följer med i lådan (sim/projekt.js anropar)
export function packinDagar(G) {
  const v = kontorsVarden(G), utv = spelutvecklare(G);
  // utan spelutvecklare gör resten av teamet spelet, med halva kraften
  const kraft = utv.length ? utv.reduce((s, p) => s + p.kraft, 0) : G.personal.reduce((s, p) => s + p.kraft, 0) / 2;
  if (!kraft) return Infinity;
  return Math.max(4, Math.ceil((8 + spelMal(G) / 3) * K_TEMPO.spel / verktygF(G, 'spel') / ((kraft / 2) * (1 + v.arbetsfart))));
}
export function dagligPackin(G, pr) {
  const v = kontorsVarden(G), mf = moralFaktor(G), utv = spelutvecklare(G), motor = verktygF(G, 'spel') / K_TEMPO.spel;
  pr.spelDagNu++;
  const folk = utv.length ? utv : G.personal.map((p) => ({ ...p, kraft: p.kraft / 2 }));
  for (const p of folk) if (pr.spelKval < pr.spelMal && slump(G) < UTV_P * p.kraft * mf * v.forskning * motor) { pr.spelKval++; signal(G, 'prick', { farg: 'gron', bord: p.bord }); }
  if (pr.lanad && pr.spelKval < pr.spelMal && slump(G) < UTV_P * pr.lanad.kraft * v.forskning * motor) { pr.spelKval++; signal(G, 'prick', { farg: 'gron', lanad: true }); }
  return pr.spelDagNu >= pr.spelDagar;
}

// ---------- låna en utvecklare av en studio ----------
// En studio som gör (eller har gjort) ett spel till dig lånar ut en ★★★-utvecklare till ett konsolbygge.
// Bygget går 25 % fortare och den lånade lägger egna blå (och gröna) prickar. Kostar en månadslön per påbörjad månad.
export const lanePris = (G) => Math.round(42_000 * Math.pow(1.03, Math.max(0, arAv(G.dag) - KONSOL_START)) / 1000) * 1000;
export const kanLana = (G, studio) => relation(G, studio) >= 0 && G.k.spel.some((s) => s.studio === studio);
export const lanbaraStudios = (G) => STUDIOS.filter((s) => kanLana(G, s.id));
export function lanaUtvecklare(G, prId, studio) {
  const pr = G.projekt.find((p) => p.id === prId && p.design.linje === 'konsol' && p.status === 'bygger');
  if (!pr) return { ok: false, fel: $t('INGET KONSOLBYGGE') };
  if (pr.lanad) return { ok: false, fel: $t('BYGGET HAR REDAN EN LÅNAD') };
  if (!kanLana(G, studio)) return { ok: false, fel: $t('STUDION KÄNNER INTE ER ÄN') };
  const pris = lanePris(G); if (G.bolag.kassa < pris) return brist(G, 'pengar');
  betala(G, pris, 'personal');
  pr.lanad = { studio, kraft: 2.4, namn: studioAv(studio).namn };
  if (pr.fas !== 'mjukvara') pr.dagar = pr.dagNu + Math.ceil((pr.dagar - pr.dagNu) * 0.75);
  else pr.spelDagar = pr.spelDagNu + Math.ceil((pr.spelDagar - pr.spelDagNu) * 0.75);
  nyhet(G, 'STUDIO', $t`${studioAv(studio).namn} LÅNAR UT EN UTVECKLARE TILL ${pr.design.namn}.`);
  return { ok: true };
}

// ---------- rivalkonsolerna ----------
export function rivalStart(G) {
  for (const R of K_RIVALER) if (dagForAr(kap2Ar(G, R)) + R.dag <= G.dag) rivalLanserar(G, R, true);
}
function rivalLanserar(G, R, tyst = false) {
  if (G.k.rivaler.some((r) => r.id === R.id)) return;
  const dag = Math.min(G.dag, dagForAr(kap2Ar(G, R)) + R.dag);
  const betyg = Math.round(klamp(kSnitt(dag) + R.offset + (tyst ? 0 : (slump(G) - 0.5) * 0.6), 1, 9.8) * 10) / 10;
  const pris = Math.round(kMarknadspris(dag) * Math.max(0.15, 1 + 0.25 * (betyg - kSnitt(dag))) * kEnhetAv(R.enhet).pris * R.prisF / 10) * 10;
  const r = { id: R.id, lanseradDag: dag, betyg, pris, slutDag: dag + R.liv * 365, slut: false };
  G.k.rivaler.push(r);
  if (!tyst) {
    nyhet(G, 'RIVAL', $t`${R.bolag} SLÄPPER ${R.namn}. KRITIKERNA GER DEN ${dec(betyg)}/10.`);
    signal(G, 'ticker', { text: `${R.namn} – ${dec(betyg)}/10` });
    duellVidRival(G, r);
  }
}
// ⚔️ KONSOLKRIGET (Carls val 17 dec, rapporten s3): lanserar en rival och du inom 7 dagar från varandra blir det en
// duell med rivalens vd, som i telefonspelet (notiser.js duellKort). Aldrig din första konsol (guiden).
const DUELL_DAGAR = 7;
export const konsolVdId = (R) => 'k-' + (K_RIVALER.find((x) => x.id === R?.id)?.vd || 'okand');
function konsolDuell(G, prod, r) {
  const R = rivalKonsol(r), vinst = prod.betyg >= r.betyg;
  mat('duell:' + (vinst ? 'vinst' : 'forlust'));
  prod.duell = r.id; r.duell = prod.id;
  if (vinst) prod.hype = (prod.hype || 0) + 0.3;
  nyhet(G, 'RIVAL', vinst ? $t`DUELL! ${prod.namn} (${dec(prod.betyg)}) SLÅR ${R.namn} (${dec(r.betyg)}).` : $t`DUELL! ${R.namn} (${dec(r.betyg)}) SLÅR ${prod.namn} (${dec(prod.betyg)}).`);
  signal(G, 'duell', { id: konsolVdId(R), bolag: R.bolag, modell: R.namn, deras: r.betyg, du: prod.namn, duBetyg: prod.betyg, vinst, konsol: true, ljud: vinst ? 'mal' : 'rival', konfetti: vinst });
}
// din nya konsol: har en rival lanserat de senaste 7 dagarna? (projekt.js lansera)
export function konsolDuellVidLansering(G, prod) {
  const r = G.k.rivaler.filter((x) => !x.duell && x.lanseradDag <= G.dag && G.dag - x.lanseradDag <= DUELL_DAGAR).sort((a, b) => b.lanseradDag - a.lanseradDag)[0];
  if (r) konsolDuell(G, prod, r);
}
// rivalen lanserar: har du lanserat en konsol de senaste 7 dagarna?
function duellVidRival(G, r) {
  if ((G.bolag.lanseringar || 0) < 2) return;
  const p = G.produkter.filter((x) => x.design?.linje === 'konsol' && !x.duell && G.dag - x.lanseradDag <= DUELL_DAGAR).sort((a, b) => b.lanseradDag - a.lanseradDag)[0];
  if (p) konsolDuell(G, p, r);
}
function rivalKonsolerDag(G) {
  for (const R of K_RIVALER) if (G.dag === dagForAr(kap2Ar(G, R)) + R.dag) rivalLanserar(G, R);
  for (const r of G.k.rivaler) if (!r.slut && G.dag >= r.slutDag) r.slut = true;
}
export const rivalKonsol = (r) => ({ ...K_RIVALER.find((x) => x.id === r.id), ...r });
export const aktivaRivalKonsoler = (G) => (G.k?.rivaler || []).filter((r) => !r.slut).map(rivalKonsol);

// ---------- telefonavdelningen ----------
// Noden TELEFONAVDELNINGEN (k-mobil) öppnar telefonerna: rivalerna, händelserna och telefonnoderna i forskningen.
export function oppnaMobil(G) {
  if (!G.k || G.flaggor.mobil) return;
  G.flaggor.mobil = true; G.flaggor.mobilDag = G.dag;
  if (!G.marknad.rivaler.length) telefonRivaler(G);
  nyhet(G, 'DU', $t`${G.bolag.namn} ÖPPNAR EN TELEFONAVDELNING! NU KAN NI DESIGNA TELEFONER OCH ANDRA PRYLAR.`);
  signal(G, 'stor', { rubrik: $t('TELEFONAVDELNINGEN!'), text: $t('NU FINNS TELEFONERNA I FORSKNINGEN OCH I DESIGNERN. KONSOLERNA SÄLJER VIDARE SOM VANLIGT.'), paus: true, konfetti: true });
}

// ---------- varje dag ----------
// installerad bas: 8 % av ägarna slutar spela varje år
const BORT = 1 - 0.08 / 365;
// 🎪 SPELMÄSSAN (Carls val 17 dec, rapporten s4): varje år den 10 juni från 1983, när guiden är klar. Visa nästa konsol
// (mer surr vid lanseringen) eller ett eget spel (säljer 25 % mer); båda ger rykte och nya förfrågningar. Eller bara titta.
export const massaPris = (G) => Math.round((40_000 * prisniva(G)) / 1000) * 1000;
export const massaBygge = (G) => G.projekt.find((p) => p.design?.linje === 'konsol' && p.status === 'bygger') || null;
export const massaSpel = (G) => G.k?.spel.find((x) => x.egen && x.status === 'utvecklas' && !x.massa) || null;
function massaDag(G) {
  const d = datumAv(G.dag), ar = arAv(G.dag), h = G.handledning;
  if (d.getUTCMonth() !== 5 || d.getUTCDate() !== 10 || ar < 1983 || G.k.massa === ar) return;
  if (h && !h.klar && !h.av) return;
  G.k.massa = ar;
  signal(G, 'massa', { ar, paus: true, ljud: 'massa' });
}
export function paMassan(G, val) {
  const pris = massaPris(G), namn = G.bolag.namn;
  if (val === 'titta') {
    mat('massa:titta');
    const fp = Math.max(5, Math.round(10 * (1 + (arAv(G.dag) - 1982) / 10)));
    G.bolag.fp += fp;
    return { ok: true, text: $t`DU GÅR RUNT PÅ MÄSSAN OCH FÅR IDÉER: +${fp} FP.` };
  }
  const pr = val === 'konsol' ? massaBygge(G) : null, sp = val === 'spel' ? massaSpel(G) : null;
  if (!pr && !sp) return { ok: false, fel: $t('GICK INTE') };
  if (G.bolag.kassa < pris) return brist(G, 'pengar');
  mat('massa:' + val);
  betala(G, pris, 'reklam');
  G.bolag.rykte = Math.round(Math.min(3, G.bolag.rykte + 0.03) * 100) / 100;
  let text;
  if (pr) { pr.massaHype = (pr.massaHype || 0) + 0.5; text = $t`${pr.design.namn} VISAS PÅ SPELMÄSSAN! FLER KÖPER DEN VID LANSERINGEN, OCH STUDIORNA HAR SETT DIG.`; }
  else { sp.massa = 1.25; text = $t`${$t(sp.titel)} VISAS PÅ SPELMÄSSAN! SPELET SÄLJER 25 % MER, OCH STUDIORNA HAR SETT DIG.`; }
  nyhet(G, 'DU', $t`SPELMÄSSAN ${arAv(G.dag)}: ${namn} VISAR ${pr ? pr.design.namn : $t(sp.titel)}.`);
  manadsForfragningar(G);   // studiorna har sett montern
  return { ok: true, text };
}
// 🕹 ARKADHALLEN (Carls val 17 dec, rapporten s5): 1982–1995 kan bolagets egna spel ställas ut som arkadmaskiner i
// Pixelstads arkadhall – pengar in innan konsolen säljer. En maskin kostar en gång och ger mynt varje dag: fler
// stjärnor ger mer, en gammal maskin drar mindre folk och från 1993 spelar folk hellre hemma. Sex platser, ett spel
// per maskin. Efter 1995 går det inte att ställa ut nya; de som står kvar tjänar allt mindre.
export const ARKAD_PLATSER = 6, ARKAD_SIST = 1995;
export const arkadPris = (G) => Math.round((25_000 * prisniva(G)) / 1000) * 1000;
export const arkadOppen = (G) => arAv(G.dag) <= ARKAD_SIST;
export const arkadMaskiner = (G) => G.k?.arkad?.maskiner || [];
export const arkadLediga = (G) => { const pa = new Set(arkadMaskiner(G).map((m) => m.spel)); return (G.k?.spel || []).filter((s) => s.egen && (s.status === 'ute' || s.status === 'slut') && !pa.has(s.id)); };
// eran: hela dragkraften till 1993, sedan ner till 10 % 1997
export const arkadEra = (G) => { const ar = arAv(G.dag) + (datumAv(G.dag).getUTCMonth() / 12); return ar < 1993 ? 1 : Math.max(0.1, 1 - (ar - 1993) / 4); };
// mynt per dag för en maskin (kronor)
export function arkadPerDag(G, m) {
  const s = G.k.spel.find((x) => x.id === m.spel); if (!s) return 0;
  const ny = Math.max(0.25, 1 - (G.dag - m.dag) / 730);
  return Math.round(120 * Math.pow(s.stj || 1, 1.4) * ny * arkadEra(G) * prisniva(G));
}
export const arkadIdag = (G) => arkadMaskiner(G).reduce((a, m) => a + arkadPerDag(G, m), 0);
export function stallUt(G, spelId) {
  if (!arkadOppen(G)) return { ok: false, fel: $t('ARKADHALLARNA TAR INTE EMOT NYA MASKINER') };
  if (arkadMaskiner(G).length >= ARKAD_PLATSER) return { ok: false, fel: $t('HALLEN ÄR FULL – TA BORT EN MASKIN FÖRST') };
  const s = arkadLediga(G).find((x) => x.id === spelId); if (!s) return { ok: false, fel: $t('GICK INTE') };
  const pris = arkadPris(G);
  if (G.bolag.kassa < pris) return brist(G, 'pengar');
  betala(G, pris, 'utveckling');
  G.k.arkad ||= { maskiner: [], intakt: 0 };
  G.k.arkad.maskiner.push({ spel: s.id, dag: G.dag, intakt: 0 });
  mat('arkad_maskin:' + G.k.arkad.maskiner.length);
  nyhet(G, 'DU', $t`${$t(s.titel)} STÅR NU SOM ARKADMASKIN I PIXELSTADS ARKADHALL!`);
  return { ok: true };
}
export function taBortMaskin(G, spelId) {
  const a = G.k?.arkad; if (!a) return { ok: false };
  a.maskiner = a.maskiner.filter((m) => m.spel !== spelId);
  return { ok: true };
}
function arkadDag(G) {
  const a = G.k.arkad; if (!a?.maskiner.length) return;
  let sum = 0;
  for (const m of a.maskiner) { const k = arkadPerDag(G, m); m.intakt += k; sum += k; }
  if (sum > 0) { intakt(G, sum, 'arkad'); a.intakt += sum; }
  // nyåret 1996: hallarna töms – en nyhet, en gång
  const d = datumAv(G.dag);
  if (!a.slutNyhet && arAv(G.dag) === ARKAD_SIST + 1 && d.getUTCMonth() === 0 && d.getUTCDate() === 1) { a.slutNyhet = true; nyhet(G, 'VÄRLD', $t('ARKADHALLARNA TÖMS – ALLA SPELAR HEMMA PÅ KONSOLEN NU.')); }
}
// 📼 RETROUTGÅVAN (Carls val 17 dec, rapporten s6): från 2016 kan en egen konsol som är minst 15 år gammal släppas
// igen som en liten MINI med de tio bästa spelen ur biblioteket inbyggda. Den säljs i ett år till dem som minns den,
// mest de första månaderna. Köparna = en del av dem som köpte originalet, fler när spelen och betyget var bra.
export const RETRO_AR = 2016, RETRO_ALDER = 15, RETRO_DAGAR = 365;
export const retroLediga = (G) => (arAv(G.dag) < RETRO_AR ? [] : egnaKonsoler(G).filter((p) => !p.retro && G.dag - p.lanseradDag >= RETRO_ALDER * 365));
export const retroSpel = (G, p) => (G.k?.spel || []).filter((s) => s.konsol === p.id && (s.status === 'ute' || s.status === 'slut')).sort((a, b) => (b.stj || 0) - (a.stj || 0) || (b.salda || 0) - (a.salda || 0)).slice(0, 10);
export const retroPris = (G) => Math.round((250_000 * prisniva(G)) / 1000) * 1000;   // verktyg, licenser och reklam
export function retroKalkyl(G, p) {
  const S = retroSpel(G, p), snitt = S.length ? S.reduce((a, s) => a + (s.stj || 1), 0) / S.length : 1;
  const kopare = Math.round((p.salda || 0) * 0.4 * (0.4 + (0.6 * snitt) / 5) * (0.6 + (0.4 * (p.betyg || 5)) / 10) * (S.length >= 5 ? 1 : 0.5 + S.length / 10));
  return { spel: S, kopare, styck: Math.round(900 * prisniva(G)) };
}
export function slappRetro(G, prodId) {
  const p = retroLediga(G).find((x) => x.id === prodId); if (!p) return { ok: false, fel: $t('GICK INTE') };
  if (!retroSpel(G, p).length) return { ok: false, fel: $t('INGA SPEL ATT BYGGA IN') };
  const pris = retroPris(G);
  if (G.bolag.kassa < pris) return brist(G, 'pengar');
  const K = retroKalkyl(G, p);
  betala(G, pris, 'utveckling');
  p.retro = { dag: G.dag, kopare: K.kopare, styck: K.styck, salda: 0, intakt: 0, spel: K.spel.map((s) => s.titel) };
  mat('retro_slapp:' + K.spel.length);
  G.bolag.rykte = Math.round(Math.min(3, G.bolag.rykte + 0.02) * 100) / 100;
  nyhet(G, 'DU', $t`${p.namn} MINI ÄR UTE – MED ${K.spel.length} KLASSIKER INBYGGDA!`);
  signal(G, 'retro', { prod: p.id, namn: p.namn, spel: K.spel.map((s) => s.titel), glimt: K.spel[0]?.glimt || null, kopare: K.kopare, paus: true, ljud: 'retro', konfetti: true });
  return { ok: true };
}
// 🌟 LEGENDARISKA UTVECKLARE (Carls val 17 dec, andra rapporten s105): ibland står en känd spelutvecklare i en monter på
// Spelmässan (från 1985, ungefär vartannat år). Hen kan värvas för mycket pengar och en hög månadslön. Med en legend i
// teamet blir varje eget spel en stjärna bättre, och studiorna knackar på oftare (+10 % per legend, högst två).
export const LEGENDER = [
  { id: 'soma', namn: 'AKIRA SOMA', ar: 1985, titel: $t('SKAPAREN AV HOPPSPELEN') },
  { id: 'duvall', namn: 'LENA DUVALL', ar: 1989, titel: $t('ÄVENTYRENS DROTTNING') },
  { id: 'rein', namn: 'MARCUS REIN', ar: 1994, titel: $t('MANNEN BAKOM 3D-SKJUTARNA') },
  { id: 'kestrel', namn: 'NORA KESTREL', ar: 2000, titel: $t('MÄSTARE PÅ STORA VÄRLDAR') },
  { id: 'okafor', namn: 'TUNDE OKAFOR', ar: 2007, titel: $t('RYTMSPELENS GURU') },
  { id: 'lind', namn: 'SIRI LIND', ar: 2013, titel: $t('INDIEHJÄLTEN') },
];
export const legender = (G) => G.k?.legender || [];
export const legendPris = (G) => Math.round((800_000 * prisniva(G)) / 1000) * 1000;
export const legendLon = (G) => Math.round((60_000 * prisniva(G)) / 1000) * 1000;
// vem som står på årets mässa (eller ingen): bestäms en gång per mässa
export function massaLegend(G) {
  const ar = arAv(G.dag);
  if (G.k.legendAr === ar) return LEGENDER.find((l) => l.id === G.k.legendNu) || null;
  G.k.legendAr = ar; G.k.legendNu = null;
  const lediga = LEGENDER.filter((l) => l.ar <= ar && !legender(G).some((x) => x.id === l.id));
  if (lediga.length && legender(G).length < 2 && (slump(G) < 0.5 || !G.k.legendSedd)) { const l = lediga[0]; G.k.legendNu = l.id; G.k.legendSedd = true; return l; }
  return null;
}
export function varvaLegend(G, id) {
  const l = LEGENDER.find((x) => x.id === id && x.id === G.k.legendNu); if (!l) return { ok: false, fel: $t('GICK INTE') };
  if (!spelutvecklare(G).length) return { ok: false, fel: $t('ANSTÄLL EN SPELUTVECKLARE FÖRST') };
  const pris = legendPris(G);
  if (G.bolag.kassa < pris) return brist(G, 'pengar');
  betala(G, pris, 'personal');
  (G.k.legender ||= []).push({ id: l.id, namn: l.namn, dag: G.dag });
  G.k.legendNu = null;
  mat('legend:' + l.id);
  nyhet(G, 'DU', $t`${l.namn}, ${l.titel}, BÖRJAR HOS ${G.bolag.namn}!`);
  return { ok: true, text: $t`${l.namn} BÖRJAR HOS DIG! DINA EGNA SPEL BLIR EN STJÄRNA BÄTTRE, OCH STUDIORNA HAR SETT DET.` };
}
// 🌐 NÄTTJÄNSTEN (Carls val 17 dec, andra rapporten s104): från 2002 kan bolaget starta en nättjänst till sina konsoler.
// Den kostar en gång att starta. Sedan spelar en växande del av dem som har en konsol hemma online mot en månadsavgift
// (5 % första året, upp till 35 %), intäkten kommer den 1:a varje månad, och studiorna knackar på oftare (+15 %).
export const NAT_AR = 2002, NAT_AVGIFT = 49;
export const natPris = (G) => Math.round((1_500_000 * prisniva(G)) / 1000) * 1000;
export const natMojlig = (G) => arAv(G.dag) >= NAT_AR && !G.k?.nat && egnaKonsoler(G).some((p) => p.aktiv);
export const natAvgift = (G) => Math.round(NAT_AVGIFT * prisniva(G));
export function startaNat(G) {
  if (!natMojlig(G)) return { ok: false, fel: $t('GICK INTE') };
  const pris = natPris(G);
  if (G.bolag.kassa < pris) return brist(G, 'pengar');
  betala(G, pris, 'utveckling');
  G.k.nat = { dag: G.dag, spelare: 0, intakt: 0, senast: 0 };
  mat('nat_start');
  nyhet(G, 'DU', $t`${G.bolag.namn} STARTAR EN NÄTTJÄNST – NU KAN DINA KONSOLER SPELA ONLINE. STUDIORNA VILL GÖRA SPEL FÖR NÄTET.`);
  return { ok: true };
}
function natManad(G) {
  const n = G.k.nat; if (!n) return;
  const ar = (G.dag - n.dag) / 365, andel = Math.min(0.35, 0.05 + 0.15 * ar), mal = installeradBas(G) * andel;
  n.spelare = Math.round(n.spelare + (mal - n.spelare) * 0.3);
  const belopp = n.spelare * natAvgift(G);
  n.senast = belopp;
  if (belopp > 0) { intakt(G, belopp, 'spel'); n.intakt += belopp; }
}
function natDag(G) {   // 10 jan 2002: ett kort som berättar om nättjänsten, en gång
  const d = datumAv(G.dag), h = G.handledning;
  if (G.k.natKort || arAv(G.dag) < NAT_AR || (d.getUTCMonth() === 0 && d.getUTCDate() < 10) || !natMojlig(G) || (h && !h.klar && !h.av)) return;
  G.k.natKort = true;
  signal(G, 'stor', { rubrik: $t('NÄTET ÄR HÄR!'), text: $t`FOLK KOPPLAR UPP SINA KONSOLER. STARTA EN NÄTTJÄNST FÖR ${kr(natPris(G), true)}: SPELARNA BETALAR ${kr(natAvgift(G))} I MÅNADEN OCH STUDIORNA KNACKAR PÅ OFTARE.`, paus: true, ljud: 'nat', knapp: 'nat' });
}
// 🏆 ÅRETS GALA (Carls val 17 dec, andra rapporten s102): varje 15 december delar Pixelstad ut Årets konsol och Årets spel.
// Årets konsoler (dina och rivalernas som kom ut i år) jämförs på betyg – lika betyg vinner du. Årets spel: ditt bästa spel
// i år (egna och studiospel till dina konsoler) mot rivalernas bästa. Vinst ger rykte, konsolen surr och spelet säljer 20 %
// mer. Ingen gala medan guiden pågår eller ett år där du inte har något med.
export function galaResultat(G, ar = arAv(G.dag)) {
  const iAr = (d) => d != null && arAv(d) === ar;
  const mina = egnaKonsoler(G).filter((p) => iAr(p.lanseradDag)).sort((a, b) => b.betyg - a.betyg);
  const deras = G.k.rivaler.filter((r) => iAr(r.lanseradDag)).map((r) => ({ r, R: rivalKonsol(r) })).sort((a, b) => b.r.betyg - a.r.betyg);
  const minK = mina[0] || null, derK = deras[0] || null;
  const konsol = minK || derK ? { du: !!minK && (!derK || minK.betyg >= derK.r.betyg), namn: minK && (!derK || minK.betyg >= derK.r.betyg) ? minK.namn : derK.R.namn,
    bolag: minK && (!derK || minK.betyg >= derK.r.betyg) ? G.bolag.namn : derK.R.bolag, betyg: minK && (!derK || minK.betyg >= derK.r.betyg) ? minK.betyg : derK.r.betyg, prod: minK?.id } : null;
  const egnaK = new Set(egnaKonsoler(G).map((p) => p.id));
  const spel = G.k.spel.filter((s) => iAr(s.slappDag) && egnaK.has(s.konsol) && (s.status === 'ute' || s.status === 'slut')).sort((a, b) => (b.stj || 0) - (a.stj || 0) || (b.salda || 0) - (a.salda || 0))[0] || null;
  const rivalSpel = SPEL.filter((s) => kap2Ar(G, s) === ar && G.k.tagna.includes(s.id)).sort((a, b) => b.stj - a.stj)[0] || null;
  const du = !!spel && (!rivalSpel || (spel.stj || 1) >= rivalSpel.stj);
  const arsSpel = spel || rivalSpel ? { du, titel: du ? spel.titel : rivalSpel.titel, stj: du ? spel.stj || 1 : rivalSpel.stj, spel: spel?.id, av: du ? (spel.egen ? G.bolag.namn : studioAv(spel.studio).namn) : studioAv(rivalSpel.studio).namn } : null;
  return { ar, konsol, spel: arsSpel, med: !!minK || !!spel };
}
function galaDag(G) {
  const d = datumAv(G.dag), ar = arAv(G.dag), h = G.handledning;
  if (d.getUTCMonth() !== 11 || d.getUTCDate() !== 15 || ar < 1983 || G.k.gala === ar) return;
  if (h && !h.klar && !h.av) return;
  G.k.gala = ar;
  const r = galaResultat(G, ar); if (!r.med || (!r.konsol && !r.spel)) return;
  if (r.konsol?.du) { const p = G.produkter.find((x) => x.id === r.konsol.prod); if (p) p.hype = (p.hype || 0) + 0.4; G.bolag.rykte = Math.round(Math.min(3, G.bolag.rykte + 0.05) * 100) / 100; nyhet(G, 'DU', $t`ÅRETS KONSOL ${ar}: ${r.konsol.namn}!`); }
  if (r.spel?.du) { const s = G.k.spel.find((x) => x.id === r.spel.spel); if (s) s.massa = Math.max(s.massa || 1, 1.2); G.bolag.rykte = Math.round(Math.min(3, G.bolag.rykte + 0.03) * 100) / 100; nyhet(G, 'DU', $t`ÅRETS SPEL ${ar}: ${$t(r.spel.titel)}!`); }
  if (r.konsol?.du && ar >= 2027) G.k.galaFramtid = (G.k.galaFramtid || 0) + 1;   // 🚀 kapitel 2: mål 33
  mat('gala:' + (r.konsol?.du ? 'k' : '') + (r.spel?.du ? 's' : '') + (!r.konsol?.du && !r.spel?.du ? '0' : ''));
  signal(G, 'gala', { ...r, paus: true, ljud: r.konsol?.du || r.spel?.du ? 'gala' : 'rival', konfetti: !!(r.konsol?.du || r.spel?.du) });
}
// 📦 SLIM-MODELLEN (Carls val 17 dec, andra rapporten s101): en konsol som sålt i ett år kan få en slim-version med samma
// design. Ett kort bygge (30 dagar) i fabriken; sedan kostar den 30 % mindre att tillverka, priset sänks 15 % och den får
// en ny säljpuff (buzz i marknad.js). En slim per konsol.
export const SLIM_DAGAR = 30, SLIM_ALDER = 365;
export const slimPris = (G) => Math.round((120_000 * prisniva(G)) / 1000) * 1000;
export const slimMojlig = (G, p) => !!p && p.aktiv && p.design?.linje === 'konsol' && !p.slim && G.dag - p.lanseradDag >= SLIM_ALDER;
export function gorSlim(G, prodId) {
  const p = egnaKonsoler(G).find((x) => x.id === prodId);
  if (!slimMojlig(G, p)) return { ok: false, fel: $t('GICK INTE') };
  const pris = slimPris(G);
  if (G.bolag.kassa < pris) return brist(G, 'pengar');
  betala(G, pris, 'utveckling');
  p.slim = { dag: G.dag, klarDag: G.dag + SLIM_DAGAR, klar: false };
  mat('slim');
  nyhet(G, 'DU', $t`FABRIKEN BÖRJAR BYGGA ${p.namn} SLIM – UTE OM ${SLIM_DAGAR} DAGAR.`);
  return { ok: true };
}
function slimDag(G) {
  for (const p of egnaKonsoler(G)) {
    const s = p.slim; if (!s || s.klar || G.dag < s.klarDag) continue;
    s.klar = true; s.forePris = p.pris; s.foreStyck = p.styck;
    p.styck = Math.round(p.styck * 0.7); p.pris = Math.max(10, Math.round((p.pris * 0.85) / 10) * 10);
    nyhet(G, 'DU', $t`${p.namn} SLIM ÄR UTE: BILLIGARE ATT TILLVERKA, LÄGRE PRIS OCH NY FART I BUTIKERNA.`);
    if (p.aktiv) signal(G, 'stor', { rubrik: $t`${p.namn} SLIM!`, text: $t`DEN NYA SLIM-MODELLEN ÄR UTE. TILLVERKNINGEN KOSTAR ${kr(p.styck)} (FÖRUT ${kr(s.foreStyck)}) OCH PRISET ÄR NU ${kr(p.pris)}. FLER KÖPER DEN DE NÄRMASTE MÅNADERNA.`, paus: true, ljud: 'slim', konfetti: true });
  }
}
function retroDag(G) {
  const ar = arAv(G.dag), d = datumAv(G.dag);
  // nyåret 2016: retrovågen – ett kort som pekar på museet, en gång
  if (ar === RETRO_AR && d.getUTCMonth() === 0 && d.getUTCDate() === 1 && !G.k.retroVag && retroLediga(G).length) {
    G.k.retroVag = true;
    signal(G, 'stor', { rubrik: $t('RETROVÅGEN!'), text: $t('GAMLA KONSOLER ÄR HETA IGEN. GÖR EN MINIUTGÅVA MED DE BÄSTA SPELEN INBYGGDA – DU HITTAR DEN I MUSEET UNDER KONSOLER.'), paus: true, ljud: 'retro', knapp: 'museet' });   // u103: kortet har TILL MUSEET
  }
  const T = 90, norm = 1 - Math.exp(-RETRO_DAGAR / T);
  for (const p of egnaKonsoler(G)) {
    const r = p.retro; if (!r) continue;
    const n = G.dag - r.dag; if (n < 0 || n >= RETRO_DAGAR) continue;
    const salda = slumpRund(G, (r.kopare * (Math.exp(-n / T) - Math.exp(-(n + 1) / T))) / norm);
    if (salda > 0) { r.salda += salda; const in_ = salda * r.styck; r.intakt += in_; intakt(G, in_, 'forsaljning'); }
  }
}
export function konsolDag(G, forsta, nyar) {
  if (!G.k) return;
  rivalKonsolerDag(G);
  massaDag(G);
  arkadDag(G);
  retroDag(G);
  slimDag(G);
  galaDag(G);
  natDag(G);
  kap2Dag(G);
  if (forsta) natManad(G);
  if (forsta && legender(G).length) betala(G, legendLon(G) * legender(G).length, 'loner');   // legendernas månadslön
  for (const p of egnaKonsoler(G)) p.installerade = (p.installerade || 0) * BORT;
  dagligaSpel(G);
  dagligtEgetSpel(G);
  if (nyar) spelTillRivaler(G);
  if (forsta) manadsForfragningar(G);
  // tjänsterna (0.6.0): spelklubben, spelpasset och molnspelet ger en intäkt varje månad från alla som har en konsol
  const pass = forsta ? verktygN(G, 'pass') : 0;
  if (pass) { const belopp = Math.round(installeradBas(G) * PASS_KR_PER_KONSOL * pass * prisniva(G)); if (belopp > 0) intakt(G, belopp, 'spel'); }
  // tillbehören (0.9.0): handkontroller, ljuspistol, ratt … säljs till dem som redan har en konsol
  const tb = forsta ? verktygN(G, 'tillbehor') : 0;
  if (tb) { const belopp = Math.round(installeradBas(G) * TILLBEHOR_KR_PER_KONSOL * tb * prisniva(G)); if (belopp > 0) intakt(G, belopp, 'forsaljning'); }
}
export { studioAv, spelAv, egetSpelAv, SPEL, STUDIOS, EGNA_SPEL };
