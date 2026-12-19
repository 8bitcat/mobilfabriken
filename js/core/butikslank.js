// Vägarna till butiken (0.8.0, Carl 2026-12-09: "ingen köper våra paket … fixa alla länkar till att handla i spelet").
// Förut fanns butiken bara under MENY → BUTIK. Nu: låsta legendariska ytor i designern (Guldpaketet), en ruta när pengar
// eller forskningspoäng fattas och vid nödlån (notiser.js), 16× som Supporter i fartraden (ram.js) och BUTIK i BOLAGET.
// 0.9.0 (Carl samma dag: "tydligare vägar till köpet"): guldplus vid KASSA och FP i toppraden, +FP på forskning man inte
// har råd med, INVESTERARE bredvid lånet vid lanseringen, och butiken visar vad som hjälper just nu (hjalperNu).
// Allt syns bara där butiken finns (appen, eller ?test&butiktest).
import { butikFinns, agerGuld, arSupporter, startAktiv, agerFramtid, PRODUKTER, saljs } from './kop.js';
import { LEGENDARISKA } from '../data/delar.js';
import { FRAMTIDSYTOR } from '../data/framtid.js';
import { arAv } from '../sim/bas.js';

export const butikSyns = () => butikFinns();
// vad: 'pengar' | 'lan' | 'fp' | 'fart' | 'guld' – det köp butiken lyfter fram
export const tillButiken = (A, vad = null) => (A.ljud?.('butik'), A.go('butik', { tillbaka: A.scenNamn && A.scenNamn !== 'butik' ? A.scenNamn : 'kontor', vad }));
// de legendariska ytorna man inte äger, som låsta rader sist i YTA-listan
export const lastaYtor = (G) => [
  ...(butikFinns() && !agerGuld() ? LEGENDARISKA.filter((l) => !G.legendariska.includes(l.id)).map((l) => ({ id: 'last-' + l.id, namn: l.namn, kostnad: 0, farg: l.farg, last: true })) : []),
  // 🚀 kapitel 2: framtidsytorna man inte har (FRAMTIDSPAKETET), bara i telefonspelet där köpet finns
  ...(framtidNu(G) ? FRAMTIDSYTOR.filter((l) => !G.legendariska.includes(l.id)).map((l) => ({ id: 'last-' + l.id, namn: l.namn, kostnad: 0, farg: l.farg, last: true, framtid: true })) : []),
];
export const framtidKopFinns = (G) => butikFinns() && !agerFramtid() && G?.lage !== 'konsol' && saljs(PRODUKTER.find((p) => p.id === 'framtid'));
// i framtiden (2027–) lyfter butiken fram Framtidspaketet när de vanliga behoven är täckta
const framtidNu = (G) => framtidKopFinns(G) && arAv(G.dag) >= 2027;

// Det köp som hjälper bolaget mest just nu: det spelaren kom för (vad), annars lån eller tom kassa → stor investerare,
// lite FP → forskningspaketet, sedan guldpaketet och supporter om de inte är köpta.
const PRODUKT = { pengar: 'investerare-liten', lan: 'investerare-stor', fp: 'forskning', fart: 'supporter', guld: 'guld', studio: 'studiokontakt', framtid: 'framtid' };
export function hjalperNu(G, vad) {
  if (vad && PRODUKT[vad] && !(vad === 'guld' && agerGuld()) && !(vad === 'fart' && arSupporter()) && !(vad === 'framtid' && agerFramtid())) return { id: PRODUKT[vad], vad };
  if (startAktiv()) return { id: 'startpaket', vad: 'start' };   // 🎁 p5: startpaketet medan erbjudandet gäller (48 h)
  // 🤝 u101: en stor studio valde bort dig de senaste 60 dagarna → Studiokontakt överst (bara konsolspelet)
  const m = G?.k?.miste; if (m && G.dag - m.dag <= 60 && !(G.k.kontakt > 0)) return { id: 'studiokontakt', vad: 'studio' };
  const b = G?.bolag;
  if (b && ((G.lan || 0) > 0 || b.kassa < 0)) return { id: 'investerare-stor', vad: 'lan' };
  if (b && b.kassa < 300_000) return { id: 'investerare-liten', vad: 'pengar' };
  if (b && b.fp < 60) return { id: 'forskning', vad: 'fp' };
  if (framtidNu(G)) return { id: 'framtid', vad: 'framtid' };   // 🚀 kapitel 2
  if (!agerGuld()) return { id: 'guld', vad: 'guld' };
  if (!arSupporter()) return { id: 'supporter', vad: 'fart' };
  return { id: 'investerare-stor', vad: 'pengar' };
}
