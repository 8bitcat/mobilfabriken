// 🔗 DJUPLÄNKAR (appen 1.2, 2026-12-07): smartphoneempire://… (Console Empire: consoleempire://…) öppnar appen på rätt
// ställe. App Store-händelserna (app/tools/asc-event.mjs) kräver en länk. URL-schemat står i Info.plist
// (CFBundleURLTypes, sätts per app av app/tools/variant.mjs). Länkarna:
//   smartphoneempire://julhandel   designern i det senaste bolaget – rita telefonen till julhandeln (händelsen)
//   smartphoneempire://design      samma sak
//   smartphoneempire://forskning   forskningen i det senaste bolaget
//   smartphoneempire://kontor      kontoret i det senaste bolaget (FORTSÄTT)
//   smartphoneempire://flerspel    «Fler spel från 8bitcat» (js/scener/flerspel.js)
//   smartphoneempire://kompis/<kod> kompisfliken, kopplar ihop med kompisens kod (0.10.0, empire.8bitcat.io/k/<kod>)
//   smartphoneempire://gavor       dagens gåva (streakpåminnelsen)
// Finns inget bolag än stannar spelet på startskärmen. Capacitors App-tillägg (@capacitor/app): 'appUrlOpen' när
// appen redan kör, getLaunchUrl() när länken startade den. Utan tillägget (webben, appen 1.1) händer ingenting –
// på webben gör ?lank=design samma sak (och testerna anropar djuplankOppna direkt).
import * as Spara from './spara.js';
import { sattLjud } from './ljud.js';

const MAL = { julhandel: 'design', design: 'design', forskning: 'forskning', kontor: 'kontor', flerspel: 'flerspel', kompis: 'kompis', gavor: 'gavor' };
const plugin = () => { try { const C = window.Capacitor; return C?.isNativePlatform?.() ? C.Plugins?.App || null : null; } catch { return null; } };

// svarar scenen som öppnades, eller null
export function djuplankOppna(A, url) {
  const m = /^(?:[a-z][a-z0-9+.-]*:\/\/|\/?)([a-z]+)/i.exec(String(url || '').trim());
  const mal = m && MAL[m[1].toLowerCase()];
  if (!mal || !A) return null;
  if (mal === 'flerspel') { A.go('flerspel', { tillbaka: A.G ? 'kontor' : 'start' }); return 'flerspel'; }
  if (!A.G) {
    // det senaste bolaget (som FORTSÄTT på startskärmen); sålda bolag öppnas aldrig igen
    const id = Spara.senaste() || Spara.bolagsLista()[0]?.id, G = id ? Spara.ladda(id) : null;
    if (!G || G.salt) { if (A.scenNamn !== 'start') A.go('start'); return 'start'; }
    A.G = G; sattLjud(G.installningar?.ljud !== false);
  }
  A.dolj?.();
  // kompis/<kod> (0.10.0, empire.8bitcat.io/k/<kod>): kompisfliken kopplar ihop med koden direkt
  const kod = mal === 'kompis' ? /kompis\/([A-Z0-9]{6})/i.exec(String(url))?.[1] : null;
  A.go(mal, kod ? { kod: kod.toUpperCase() } : {});
  return mal;
}
export function djuplankInit(A) {
  const P = plugin();
  if (P) {
    try { P.addListener('appUrlOpen', (e) => setTimeout(() => djuplankOppna(A, e?.url), 300))?.catch?.(() => {}); } catch { /* ok */ }
    try { P.getLaunchUrl?.().then((r) => { if (r?.url) setTimeout(() => djuplankOppna(A, r.url), 900); }).catch(() => {}); } catch { /* ok */ }
  }
  try { const l = new URLSearchParams(location.search).get('lank'); if (l) setTimeout(() => djuplankOppna(A, l), 900); } catch { /* ok */ }
}
