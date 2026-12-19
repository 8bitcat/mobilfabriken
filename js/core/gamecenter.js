// 🏆 s2 (Game Center, bygge 1.4): spelets topplistor. Pluginen är vår egen (app/plugins/game-center) och finns bara i
// appen från bygge 1.4. I äldre byggen och på webben gör allt här ingenting, så OTA:n fungerar i alla byggen.
//   Topplistorna i App Store Connect (app/tools/asc-gamecenter.mjs): bästa betyg (×10), sålda totalt och snabbast till
//   huvudkontoret (speldagar, lägst vinner). Kassan står inte med: den visas i olika valutor per språk (bas.js VAL.f),
//   så samma lista skulle visa olika belopp för samma kassa.
// Poängen skickas när de blivit bättre än förra gången (sparat per lista), högst var 15:e sekund.
import { APPLAGE } from './applage.js';
import { startDag } from '../sim/spel.js';
import { framtidsytorAntal, FRAMTIDSYTOR } from '../data/framtid.js';
import { harHusdjur } from '../sim/mal.js';
import { slagit } from '../sim/framtid.js';

const PREFIX = APPLAGE === 'konsol' ? 'io.eightbitcat.consoleempire.' : 'io.eightbitcat.mobilfabriken.';
export const LISTOR = { betyg: PREFIX + 'topp.betyg', salda: PREFIX + 'topp.salda', hk: PREFIX + 'topp.hk' };
const NYCKEL = 'mobilfabriken.gc';
// 🏅 PRESTATIONER (kapitel 2, 0.21.0, app 1.5): Game Center-prestationerna (app/tools/asc-gamecenter.mjs prestationer).
// Bara telefonspelet. Pluginens metod prestation() finns från bygge 1.5; i äldre byggen hoppas de över tyst.
export const PRESTATIONER = APPLAGE === 'konsol' ? [] : [
  { id: 'forsta', klart: (G) => G.bolag.lanseringar >= 1 },
  { id: 'miljon', klart: (G) => G.bolag.totaltSalda >= 1e6 },
  { id: 'hk', klart: (G) => G.kontor?.niva === 'hk' },
  { id: 'tia', klart: (G) => G.bolag.bastaBetyg >= 10 },
  { id: 'husdjur', klart: (G) => harHusdjur(G) },
  { id: 'framtid', klart: (G) => G.mal.klara.includes(29) },
  { id: 'nova', klart: (G) => slagit(G, 'nova') },
  { id: 'samlare', klart: (G) => framtidsytorAntal(G) >= FRAMTIDSYTOR.length },
  { id: 'kapitel2', klart: (G) => G.mal.klara.includes(38) },
].map((p) => ({ ...p, gc: PREFIX + 'pres.' + p.id }));
const NYCKEL_P = 'mobilfabriken.gcp';

const plugin = () => { try { return window.Capacitor?.isNativePlatform?.() ? window.Capacitor.Plugins?.GameCenter || null : null; } catch { return null; } };
let inloggad = false, fragat = false, senast = -1e9;
export const gcFinns = () => !!plugin() && inloggad;

// inloggningen frågas först när guiden är klar (första lanseringen), så att Apples ruta inte stör början
export async function loggaIn() {
  const P = plugin(); if (!P || fragat) return inloggad;
  fragat = true;
  try { inloggad = !!(await P.loggaIn())?.inloggad; } catch { inloggad = false; }
  if (inloggad) globalThis.stats8?.h('gc_inloggad');
  return inloggad;
}

const lasBasta = () => { try { return JSON.parse(localStorage.getItem(NYCKEL) || '{}') || {}; } catch { return {}; } };
const sparaBasta = (b) => { try { localStorage.setItem(NYCKEL, JSON.stringify(b)); } catch { /* ok */ } };

// anropas från loopen: skickar det som blivit bättre
export function kolla(G, t) {
  if (!G || !plugin() || t - senast < 15) return;
  senast = t;
  if (!inloggad) { if (!fragat && G.bolag.lanseringar >= 1) loggaIn(); return; }
  const b = lasBasta(), nya = [];
  const upp = (id, v) => { v = Math.round(v); if (Number.isFinite(v) && v > 0 && v > (b[id] || 0)) nya.push([id, v]); };
  upp('betyg', (G.bolag.bastaBetyg || 0) * 10);
  upp('salda', G.bolag.totaltSalda);
  // huvudkontoret: speldagar från starten (lägst vinner – sparat som det lägsta)
  if (G.kontor?.niva === 'hk') { if (!G.flaggor.hkDag) G.flaggor.hkDag = G.dag; const d = G.flaggor.hkDag - startDag(G); if (d > 0 && (!b.hk || d < b.hk)) nya.push(['hk', d]); }
  kollaPrestationer(G);
  if (!nya.length) return;
  const P = plugin();
  for (const [id, v] of nya) {
    P.skickaPoang({ lista: LISTOR[id], poang: v }).then(() => { const x = lasBasta(); x[id] = v; sparaBasta(x); }).catch((e) => { if (e?.code === 'UNIMPLEMENTED' || /not implemented/i.test(String(e?.message || e))) utanPrestation = true; /* annars: försöker igen nästa varv */ });
  }
}

// skickar de prestationer som klarats och inte skickats (sparat per enhet). Kräver pluginens prestation() (bygge 1.5).
let utanPrestation = false;   // äldre bygge (1.4): Capacitor svarar UNIMPLEMENTED – försök inte mer den här sessionen
function kollaPrestationer(G) {
  const P = plugin(); if (!P?.prestation || !PRESTATIONER.length || utanPrestation) return;
  let sanda = []; try { sanda = JSON.parse(localStorage.getItem(NYCKEL_P) || '[]') || []; } catch { sanda = []; }
  for (const p of PRESTATIONER) {
    if (sanda.includes(p.id) || !p.klart(G)) continue;
    P.prestation({ id: p.gc, procent: 100 }).then(() => {
      let s = []; try { s = JSON.parse(localStorage.getItem(NYCKEL_P) || '[]') || []; } catch { s = []; }
      if (!s.includes(p.id)) { s.push(p.id); try { localStorage.setItem(NYCKEL_P, JSON.stringify(s)); } catch { /* ok */ } }
      globalThis.stats8?.h('gc_pres:' + p.id);
    }).catch(() => { /* försöker igen nästa varv */ });
  }
}

export async function visaTopplistor(lista) {
  const P = plugin(); if (!P) return false;
  if (!inloggad) { fragat = false; await loggaIn(); }
  if (!inloggad) return false;
  globalThis.stats8?.h('gc_visa');
  try { await P.visa(lista ? { lista: LISTOR[lista] } : {}); return true; } catch { return false; }
}
