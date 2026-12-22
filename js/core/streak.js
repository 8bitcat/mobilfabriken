// 🔥 STREAK (0.10.0, Carl 2026-12-09: «skicka notiser om att spela och få streaks»). Antal kalenderdagar i rad man
// spelat. Missar man en dag börjar streaken om på 1 – men gåvoserien (gavor.js) fortsätter där den var, så ingen
// förlorar något man redan fått. Streaken ger en bonus på gåvorna: +10 % per speldag, högst +100 % (dag 11).
// En missad dag tar inte bort bonusen (22 dec 2026: inget straff för missade dagar): den växer med dagarna man spelat (bonus)
// och står kvar, bara raden «N DAGAR I RAD» börjar om. Äldre lägen utan bonus tar med sina dagar.
// Läget ligger i localStorage utanför sparningarna (gäller alla bolag): { senast: 'YYYY-MM-DD', dagar, basta }.
const NYCKEL = 'mobilfabriken.streak';
export const datumAv = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const igar = () => { const d = new Date(); d.setDate(d.getDate() - 1); return datumAv(d); };
function las() { try { const s = JSON.parse(localStorage.getItem(NYCKEL) || '{}'); return { senast: typeof s.senast === 'string' ? s.senast : null, dagar: Math.max(0, s.dagar | 0), basta: Math.max(0, s.basta | 0), bonus: Math.max(0, (s.bonus ?? s.dagar) | 0) }; } catch { return { senast: null, dagar: 0, basta: 0, bonus: 0 }; } }
function skriv(s) { try { localStorage.setItem(NYCKEL, JSON.stringify(s)); } catch { /* privat läge */ } }

export const streak = () => { const s = las(); return s.senast === datumAv() || s.senast === igar() ? s.dagar : 0; };
export const basta = () => las().basta;
export const spelatIdag = () => las().senast === datumAv();
// bonusen på gåvorna, 0 … 1
export const streakBonus = (dagar = las().bonus) => Math.min(1, Math.max(0, dagar - 1) * 0.1);

// räknar dagen. Svarar { dagar, ny } – ny = första gången i dag (då visar spelet en ruta)
export function raknaDag() {
  const s = las(), d = datumAv();
  if (s.senast === d) return { dagar: s.dagar, ny: false };
  s.dagar = s.senast === igar() ? s.dagar + 1 : 1;
  s.bonus++; s.senast = d; s.basta = Math.max(s.basta, s.dagar);
  skriv(s);
  return { dagar: s.dagar, ny: true };
}
