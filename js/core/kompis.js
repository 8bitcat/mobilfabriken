// 🤝 KOMPISAR (0.10.0, Carl 2026-12-09: «bjuda in en kompis att spela med så man kan ha två företag och tävla så man
// får se varandras lanseringar»). Servern är empire.8bitcat.io (server/empire). Varje app (och webben) har en identitet
// {bid, hemlig, kod} i localStorage; namnet följer det bolag man spelar senast. Kompiskoden (sex tecken) eller länken
// empire.8bitcat.io/k/<kod> kopplar ihop två spelare. Lanseringar skickas till servern (rapporteraLansering), och
// kompisarna får en notis. Läget (år, kassa, rykte …) skickas högst var femte minut (rapporteraStatus).
// Utan nät fungerar spelet som vanligt – kompisfliken säger bara att servern inte svarar.
import { SERVER, pushkod, appId } from './pushnotis.js';
import { LANG } from './i18n.js';
import { arAv, dec } from '../sim/bas.js';
import { $t } from './i18n.js';

const NYCKEL = 'mobilfabriken.kompis';
function las() { try { return JSON.parse(localStorage.getItem(NYCKEL) || 'null'); } catch { return null; } }
function skriv(o) { try { localStorage.setItem(NYCKEL, JSON.stringify(o)); } catch { /* ok */ } }
const app = (G) => (G?.lage === 'konsol' ? 'konsol' : appId());
async function post(vag, data, ms = 8000) {
  const ac = new AbortController(), t = setTimeout(() => ac.abort(), ms);
  try { const r = await fetch(SERVER + vag, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data), signal: ac.signal }); return await r.json(); }
  finally { clearTimeout(t); }
}
const avTest = () => { try { return new URLSearchParams(location.search).has('test') && !new URLSearchParams(location.search).has('kompistest'); } catch { return false; } };

// spelarens identitet hos servern (skapas första gången) – svarar {bid, hemlig, kod} eller kastar
let senastNamn = '';
export async function jag(G) {
  let id = las();
  const namn = G?.bolag?.namn || '';
  if (id?.bid && id.namn === namn && senastNamn === namn) return id;
  const r = await post('/bolag', { bid: id?.bid, hemlig: id?.hemlig, namn, app: app(G), lage: G?.lage || 'telefon', sprak: LANG, token: pushkod() });
  if (!r?.ok) throw new Error(r?.fel || 'server');
  id = { bid: r.bid, hemlig: r.hemlig || id?.hemlig, kod: r.kod, namn };
  skriv(id); senastNamn = namn;
  return id;
}
export const minKod = () => las()?.kod || null;
export const kompisLank = (kod) => `${SERVER}/k/${kod}`;

export async function kompisar(G) {
  const id = await jag(G), r = await post('/kompisar', { bid: id.bid, hemlig: id.hemlig });
  if (!r?.ok) throw new Error(r?.fel || 'server');
  return r.kompisar || [];
}
// svarar {ok, kompis} eller {ok: false, fel: 'kod' | 'egen' | 'fullt' | 'nat'}
export async function bjud(G, kod) {
  try { const id = await jag(G); return await post('/bjud', { bid: id.bid, hemlig: id.hemlig, kod: String(kod || '').toUpperCase() }); }
  catch { return { ok: false, fel: 'nat' }; }
}
export async function taBort(G, bid) { try { const id = await jag(G); await post('/ta-bort', { bid: id.bid, hemlig: id.hemlig, kompis: bid }); } catch { /* ok */ } }

// en lansering: kompisarna får en notis. Tyst om nätet saknas.
export function rapporteraLansering(G, p) {
  if (avTest() || !p) return;
  jag(G).then((id) => post('/handelse', { bid: id.bid, hemlig: id.hemlig, typ: 'lansering', namn: p.namn || p.design?.namn, betyg: p.betyg, pris: p.pris, ar: arAv(G.dag) })).catch(() => {});
}
let statusT = 0;
// 0.11.0 (Carl 2026-12-11, ljud till det nya): en kompis nya lansering syns i spelet som en ruta med ljudet «rival».
// Högst var femte minut och bara för den som har kompisar. Första gången sparas bara läget, så gamla lanseringar
// inte kommer som nyheter.
const SETT = 'mobilfabriken.kompis.sett';
let rivalT = 0;
export async function kollaRivaler(G) {
  if (avTest() || !G?.ko || !las()?.bid || Date.now() - rivalT < 5 * 60_000) return;
  rivalT = Date.now();
  let lista; try { lista = await kompisar(G); } catch { return; }
  let sett = null; try { sett = JSON.parse(localStorage.getItem(SETT) || 'null'); } catch { /* ok */ }
  const forsta = !sett; sett = sett || {};
  for (const k of lista) {
    const h = k.handelser?.[0]; if (!h?.t || !k.bid) continue;
    if (!forsta && sett[k.bid] && sett[k.bid] !== h.t && h.typ === 'lansering') G.ko.push({ typ: 'toast', text: $t`${k.namn} LANSERADE ${h.namn} · BETYG ${dec(h.betyg || 0, 1)}`, farg: 'orange', ljud: 'rival' });
    sett[k.bid] = h.t;
  }
  try { localStorage.setItem(SETT, JSON.stringify(sett)); } catch { /* ok */ }
}

export function rapporteraStatus(G, tvinga = false) {
  if (avTest() || !G?.bolag || (!tvinga && Date.now() - statusT < 5 * 60_000)) return;
  if (!las()?.bid && !tvinga) return;   // bara den som har öppnat kompisfliken (eller blivit inbjuden) syns hos andra
  statusT = Date.now();
  const st = { ar: arAv(G.dag), kassa: G.bolag.kassa, rykte: G.bolag.rykte, salda: G.produkter.reduce((s, p) => s + (p.salda || 0), 0), basta: G.produkter.reduce((m, p) => Math.max(m, p.betyg || 0), 0), produkter: G.produkter.length, hk: G.kontor?.niva === 'hk' };
  jag(G).then((id) => post('/status', { bid: id.bid, hemlig: id.hemlig, status: st })).catch(() => {});
}
