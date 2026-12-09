// Vägarna till butiken (0.8.0, Carl 2026-12-09: "ingen köper våra paket … fixa alla länkar till att handla i spelet").
// Förut fanns butiken bara under MENY → BUTIK. Nu: låsta legendariska ytor i designern (Guldpaketet), en ruta när pengar
// eller forskningspoäng fattas och vid nödlån (notiser.js), 16× som Supporter i fartraden (ram.js) och BUTIK i BOLAGET.
// Allt syns bara där butiken finns (appen, eller ?test&butiktest).
import { butikFinns, agerGuld } from './kop.js';
import { LEGENDARISKA } from '../data/delar.js';

export const butikSyns = () => butikFinns();
export const tillButiken = (A) => A.go('butik', { tillbaka: A.scenNamn && A.scenNamn !== 'butik' ? A.scenNamn : 'kontor' });
// de legendariska ytorna man inte äger, som låsta rader sist i YTA-listan
export const lastaYtor = (G) => (butikFinns() && !agerGuld() ? LEGENDARISKA.filter((l) => !G.legendariska.includes(l.id)).map((l) => ({ id: 'last-' + l.id, namn: l.namn, kostnad: 0, farg: l.farg, last: true })) : []);
