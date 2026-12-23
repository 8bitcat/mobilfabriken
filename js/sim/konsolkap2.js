// 🚀 KONSOLERNAS KAPITEL 2 – NÄSTA NIVÅ (0.24.0): det som är eget för konsolspelet 2027–2060. Tabellerna står i
// data/konsolkap2.js, målen i mal.js (29–38) och rivalerna, spelen och händelserna går genom samma kod som förut.
// Allt här gäller bara konsolspelet (G.lage === 'konsol').
import { K2_AR, KONSOLYTOR, STJARNDAMM, DROMSPELET } from '../data/konsolkap2.js';
import { SAMLARPRIS } from '../data/framtid.js';
import { egetSpelAv } from '../data/konsol-varld.js';
import { arAv, kr } from './bas.js';
import { nyhet, signal, intakt, arKonsolSpel } from './spel.js';
import { $t } from '../core/i18n.js';

const mat = (h) => { try { globalThis.stats8?.h(h); } catch {} };
// FÖRSKJUTNINGEN: ett bolag som redan var förbi 2026 när kapitlet kom (0.24.0) får rivalerna, händelserna, studiospelen och
// kritikernas nya förväntningar lika många år senare. Då sänks inget betyg av uppdateringen och inget är redan förbi.
// Sätts en gång per sparning (tick.js lagaSpel); alla andra bolag har 0.
export const kap2Skift = (G) => G?.k?.kap2 || 0;
export const kap2Ar = (G, x) => x.ar + (x.kap2 ? kap2Skift(G) : 0);

// ---------- målen ----------
const slapptaEgna = (G) => (G.k?.spel || []).filter((s) => s.egen && !s.remaster && (s.status === 'ute' || s.status === 'slut'));
export const framtidsspel = (G) => slapptaEgna(G).filter((s) => (egetSpelAv(s.egetId)?.ar || 0) >= K2_AR).length;
export const dromspelUte = (G) => slapptaEgna(G).some((s) => s.egetId === DROMSPELET);
// en egen konsol som lanserats efter rivalens och fått högre betyg (eller vunnit duellen mot den)
export function kSlagit(G, id) {
  const r = G.k?.rivaler.find((x) => x.id === id); if (!r) return false;
  return G.produkter.some((p) => p.design?.linje === 'konsol' && ((p.lanseradDag >= r.lanseradDag && p.betyg > r.betyg) || (p.duell === id && p.betyg >= r.betyg)));
}

// ---------- konsolytorna ----------
export const harKonsolyta = (G, id) => !!G?.legendariska?.includes(id);
export const konsolytorAntal = (G) => KONSOLYTOR.filter((y) => harKonsolyta(G, y.id)).length;
export function geKonsolyta(G, id) {
  const y = KONSOLYTOR.find((x) => x.id === id);
  if (!y || harKonsolyta(G, id)) return '';
  G.legendariska.push(id);
  nyhet(G, 'DU', $t`NY KONSOLYTA: ${y.namn}. VÄLJ DEN I DESIGNERN (FÄRG & YTA).`);
  mat('k2_yta:' + id);
  if (konsolytorAntal(G) >= KONSOLYTOR.length && !G.flaggor.k2Samling) {
    G.flaggor.k2Samling = true;
    if (!G.legendariska.includes(STJARNDAMM.id)) G.legendariska.push(STJARNDAMM.id);
    intakt(G, SAMLARPRIS, 'mal');
    signal(G, 'stor', { rubrik: $t('SAMLINGEN ÄR KOMPLETT!'), text: $t`ALLA SEX KONSOLYTOR ÄR DINA. SAMLARPRISET: DEN HEMLIGA YTAN ${STJARNDAMM.namn} OCH ${kr(SAMLARPRIS)} I KASSAN.`, paus: true, konfetti: true, ljud: 'mal' });
    mat('k2_samling');
  }
  return y.namn;
}

// ---------- kapitlets början (varje dag från konsolDag): ett kort, en gång per bolag ----------
export function kap2Dag(G) {
  if (G.flaggor.k2Start || arAv(G.dag) < K2_AR) return;
  const h = G.handledning; if (h && !h.klar && !h.av) return;
  G.flaggor.k2Start = true;
  nyhet(G, 'VÄRLD', $t('KAPITEL 2 BÖRJAR: LEVANDE LJUS, HOLOBORD OCH KVANTPROCESSORER VÄNTAR I LABBET.'));
  signal(G, 'stor', { rubrik: $t('KAPITEL 2: NÄSTA NIVÅ'), text: $t('EN NY TID BÖRJAR FÖR KONSOLERNA. FORSKA FRAM TEKNIK SOM INGEN HAR SETT, MÖT TRE NYA BOLAG OCH GÖR DRÖMSPELET SOM HELA VÄRLDEN VÄNTAR PÅ.'), paus: true, konfetti: true, ljud: 'mal' });
  mat('k2_start');
}

// ---------- HEDERSSALEN: avslutet, och går att öppna igen från BOLAGET ----------
// De bästa konsolerna genom tiderna: högst fem, med högst betyg först och sedan flest sålda, visade i årsordning.
export function hederssal(G) {
  const K = G.produkter.filter((p) => p.design?.linje === 'konsol');
  const basta = [...K].sort((a, b) => b.betyg - a.betyg || (b.salda || 0) - (a.salda || 0)).slice(0, 5).sort((a, b) => a.lanseradDag - b.lanseradDag);
  const spel = (G.k?.spel || []).filter((s) => s.status === 'ute' || s.status === 'slut');
  return {
    konsoler: basta.map((p) => ({ id: p.id, namn: p.namn, ar: arAv(p.lanseradDag), betyg: p.betyg, salda: p.salda || 0, design: p.design })),
    antal: K.length, spel: spel.length, egna: spel.filter((s) => s.egen).length, salda: G.bolag.totaltSalda, betyg: G.bolag.bastaBetyg,
  };
}
export const visaHederssal = (G) => arKonsolSpel(G) && signal(G, 'hederssal', { paus: true, konfetti: true, ljud: 'gala' });
