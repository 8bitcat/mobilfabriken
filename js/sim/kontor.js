// Kontoret: möblerna och vad de ger. Arbetsplatser (bord + dator + stol), golv- och väggplatser.
//   ARBETSFART = medel av borden · FORSKNING × = 1 + medel av datorerna · BUGGFIX × = 1 + summan av labbet
//   TRIVSEL = summan av allt · KONTOR ★ = medelstjärnan av allt som står där
import { MOBEL } from '../data/katalog.js';
import { KONTOR, kontorAv } from '../data/varld.js';
import { K_KONTORSKRAV, K_KONTORSKRAV2 } from '../data/konsol-varld.js';
import { betala, intakt, signal, nyhet, PLATSER, arKonsolSpel, prisniva, brist } from './spel.js';
import { $t } from '../core/i18n.js';
import { arAv } from './bas.js';

const ORDNING = KONTOR.map((k) => k.id);
export const nivaOk = (G, m) => !m.las || ORDNING.indexOf(G.kontor.niva) >= ORDNING.indexOf(m.las);
// 🐾 kapitel 2: framtidens husdjur finns först sitt år (m.ar)
export const arOk = (G, m) => !m.ar || arAv(G.dag) >= m.ar;
export const lastOk = (G, m) => nivaOk(G, m) && arOk(G, m);

export function kontorsVarden(G) {
  const k = G.kontor, bord = k.bord.filter(Boolean);
  let trivsel = 0, buggfix = 0, stj = 0, n = 0;
  const lagg = (id) => { const m = MOBEL[id]; if (!m) return; trivsel += m.bonus.trivsel || 0; buggfix += m.bonus.buggfix || 0; stj += m.stj; n++; };
  let fart = 0, forsk = 0;
  for (const b of bord) { lagg(b.bord); lagg(b.dator); lagg(b.stol); fart += MOBEL[b.bord]?.bonus.arbetsfart || 0; forsk += MOBEL[b.dator]?.bonus.forskning || 0; }
  for (const id of [...k.golv, ...k.vagg]) if (id) lagg(id);
  lagg(k.golvtyp); lagg(k.vaggtyp);
  return {
    bord: bord.length, platser: k.bord.length,
    arbetsfart: bord.length ? fart / bord.length : 0,
    forskning: 1 + (bord.length ? forsk / bord.length : 0),
    buggfix: 1 + buggfix, trivsel,
    kontorStj: n ? stj / n : 0, trivselStj: Math.min(5, trivsel / 10), prodStj: Math.min(5, (bord.length ? fart / bord.length : 0) * 100 / 3),
  };
}

// ställ en möbel på en plats. plats = { typ: 'bord'|'golv'|'vagg'|'golvtyp'|'vaggtyp', i, del?: 'bord'|'dator'|'stol' }
export function placera(G, plats, mobelId) {
  const m = MOBEL[mobelId]; if (!m) return { ok: false, fel: $t('FINNS INTE') };
  if (!nivaOk(G, m)) return { ok: false, fel: $t`KRÄVER ${kontorAv(m.las).namn}` };
  if (!arOk(G, m)) return { ok: false, fel: $t`FINNS FRÅN ${m.ar}` };
  const k = G.kontor;
  // finns den i förrådet är den gratis
  const iForrad = k.forrad.indexOf(mobelId);
  const pris = iForrad >= 0 ? 0 : m.pris;
  if (G.bolag.kassa < pris) return brist(G, 'pengar');
  let gammal = null;
  if (plats.typ === 'bord') {
    if (m.plats === 'bord') { if (k.bord[plats.i]) gammal = k.bord[plats.i].bord; k.bord[plats.i] = { bord: mobelId, dator: k.bord[plats.i]?.dator || 'crt', stol: k.bord[plats.i]?.stol || 'pall' }; }
    else if ((m.plats === 'dator' || m.plats === 'stol') && k.bord[plats.i]) { gammal = k.bord[plats.i][m.plats]; k.bord[plats.i][m.plats] = mobelId; }
    else return { ok: false, fel: $t('STÄLL ETT BORD FÖRST') };
  } else if (plats.typ === 'golv' || plats.typ === 'vagg') {
    if (m.plats !== plats.typ) return { ok: false, fel: $t('PASSAR INTE HÄR') };
    gammal = k[plats.typ][plats.i]; k[plats.typ][plats.i] = mobelId;
  } else if (plats.typ === 'golvtyp' || plats.typ === 'vaggtyp') {
    if (m.plats !== plats.typ) return { ok: false, fel: $t('PASSAR INTE HÄR') };
    gammal = k[plats.typ]; k[plats.typ] = mobelId;
  } else return { ok: false, fel: $t('OKÄND PLATS') };
  if (iForrad >= 0) k.forrad.splice(iForrad, 1); else betala(G, pris, 'mobler');
  if (gammal && MOBEL[gammal] && MOBEL[gammal].pris > 0) k.forrad.push(gammal);   // den gamla hamnar i förrådet
  G.flaggor.kopteMobel = true;
  if (pris > 0) G.flaggor.kopteNyMobel = true;   // mål 5: bara ett riktigt köp (inte gratismöbler eller förrådet)
  return { ok: true, pris };
}
// ta bort: hälften av priset tillbaka (förrådet om man vill spara den)
export function taBort(G, plats, salj = true) {
  const k = G.kontor; let id = null;
  if (plats.typ === 'bord') {
    const b = k.bord[plats.i]; if (!b) return;
    if (G.personal.some((p) => p.bord === plats.i)) return { ok: false, fel: $t('NÅGON SITTER HÄR') };
    for (const del of ['bord', 'dator', 'stol']) { const m = MOBEL[b[del]]; if (m?.pris) salj ? intakt(G, m.pris / 2, 'mobler') : k.forrad.push(b[del]); }
    k.bord[plats.i] = null; return { ok: true };
  }
  id = k[plats.typ][plats.i]; if (!id) return;
  const m = MOBEL[id]; if (m?.pris) salj ? intakt(G, m.pris / 2, 'mobler') : k.forrad.push(id);
  k[plats.typ][plats.i] = null; return { ok: true };
}

// flytta till nästa kontorsnivå: platserna växer, möblerna följer med (fler platser blir tomma)
// Konsolspelet har egna krav (K_KONTORSKRAV) och billigare lokaler innan 2007 (prisnivån).
export const kontorKrav = (G, niva) => (arKonsolSpel(G) && ((G.trappa >= 2 && K_KONTORSKRAV2[niva]) || K_KONTORSKRAV[niva])) || kontorAv(niva);
export const flyttPris = (G, niva) => Math.round((arKonsolSpel(G) ? kontorAv(niva).prisKonsol ?? kontorAv(niva).pris : kontorAv(niva).pris) * (G.installningar.snabbt ? 0.5 : 1) * prisniva(G) / 10_000) * 10_000;
export function kravUppfyllt(G, niva) {
  const k = kontorKrav(G, niva); if (!k.krav) return true;
  const c = k.krav;
  if (c.lanserade && G.bolag.lanseringar < c.lanserade) return false;
  if (c.spel && (G.k?.spel || []).filter((s) => s.status === 'ute' || s.status === 'slut').length < c.spel) return false;
  if (c.salda && !(G.bolag.totaltSalda >= c.salda)) return false;   // NaN får aldrig släppa igenom kravet
  if (c.enhetstyper && G.bolag.enhetstyper.length < c.enhetstyper) return false;
  if (c.mal && !G.mal.klara.includes(c.mal)) return false;
  return true;
}
export function flytta(G, niva) {
  const k = kontorAv(niva), i = ORDNING.indexOf(niva);
  if (i !== ORDNING.indexOf(G.kontor.niva) + 1) return { ok: false, fel: $t('FLYTTA ETT STEG I TAGET') };
  if (!kravUppfyllt(G, niva)) return { ok: false, fel: $t`KRAV: ${kontorKrav(G, niva).kravText}` };
  const pris = flyttPris(G, niva);
  if (G.bolag.kassa < pris) return brist(G, 'pengar');
  betala(G, pris, 'kontor');
  const ko = G.kontor, p = PLATSER[niva];
  const fyll = (lista, n) => { const ut = lista.slice(0, n); while (ut.length < n) ut.push(null); for (const x of lista.slice(n)) if (x) ko.forrad.push(typeof x === 'string' ? x : x.bord); return ut; };
  ko.niva = niva; ko.bord = fyll(ko.bord, k.bord); ko.golv = fyll(ko.golv, p.golv); ko.vagg = fyll(ko.vagg, p.vagg);
  const kNamn = k.namn;
  nyhet(G, 'DU', k.id === 'hk' ? $t`${G.bolag.namn} FLYTTAR IN I ETT EGET HUVUDKONTOR!` : $t`${G.bolag.namn} FLYTTAR IN I ETT ${kNamn}!`);
  if (k.id === 'hk') G.flaggor.hkDag = G.dag;   // 🏆 s2: topplistan «snabbast till huvudkontoret»
  G.flaggor.flyttFirande = true;   // 0.13.0 (apprapporten a10): kontoret visar flyttkartongerna och teamet som går in
  signal(G, 'stor', { rubrik: $t('NYTT KONTOR!'), text: $t`VÄLKOMMEN TILL ${kNamn}. ${k.bord} ARBETSPLATSER OCH ${k.labb} LABBSPÅR.`, paus: true, konfetti: true, ljud: 'flytt' });
  return { ok: true };
}
