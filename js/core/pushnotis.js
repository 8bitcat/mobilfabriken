// 🔔 NOTISER I APPEN (0.10.0 / appen 1.3, Carl 2026-12-09: «skicka notiser om att spela och få streaks … när vi
// släpper nya saker ska vi kunna få notiser om att det kommit nya steg»).
//   • Lokala påminnelser (@capacitor/local-notifications): planeras om varje gång appen läggs undan –
//     i morgon kl 18 om streaken (eller «ditt bolag väntar»), om tre dagar och om en vecka. Öppnar man appen
//     planeras de om, så den som spelar varje dag får bara streakpåminnelsen när dagen inte är spelad.
//   • Push (@capacitor/push-notifications): pushkoden registreras hos servern empire.8bitcat.io (server/empire),
//     som skickar notiser om nya släpp (tools/empire-notis.mjs) och när en kompis lanserar något (kompis.js).
//     Ett tryck på en notis med {lank} öppnar den djuplänken (djuplank.js), t.ex. kompis eller kontor.
// Frågan om lov ställs en gång, efter första lanseringen (fragaOmLov), med spelets egen ruta först.
// Utan tilläggen (webben, äldre appar) händer ingenting.
import { $t, LANG } from './i18n.js';
import { APPLAGE } from './applage.js';
import { streak, spelatIdag } from './streak.js';

export const SERVER = 'https://empire.8bitcat.io';
const cap = () => { try { const C = window.Capacitor; return C?.isNativePlatform?.() ? C : null; } catch { return null; } };
const LN = () => cap()?.Plugins?.LocalNotifications || null;
const PN = () => cap()?.Plugins?.PushNotifications || null;
export const notiserFinns = () => !!(LN() || PN());
export const appNamn = () => (APPLAGE === 'konsol' ? 'Console Empire' : 'Smartphone Empire');
export const appId = () => (APPLAGE === 'konsol' ? 'konsol' : 'telefon');
const NYCKEL = 'mobilfabriken.notiser';
function las() { try { return JSON.parse(localStorage.getItem(NYCKEL) || '{}'); } catch { return {}; } }
function skriv(o) { try { localStorage.setItem(NYCKEL, JSON.stringify({ ...las(), ...o })); } catch { /* ok */ } }
export const pushkod = () => las().token || null;
export const fragatOmLov = () => !!las().fragat;

const klockan = (dagar, tim) => { const d = new Date(); d.setDate(d.getDate() + dagar); d.setHours(tim, 0, 0, 0); return d; };
// påminnelserna (id 101–103; 104 fanns aldrig ute men avbokas ändå), planeras om varje gång.
// ⚡ Dagens utmaning (0.14.0) nämns i dagens påminnelse – högst en vanlig notis om dagen (RETENTION.md punkt 3).
export async function planeraPaminnelser() {
  const P = LN(); if (!P) return;
  try {
    if ((await P.checkPermissions())?.display !== 'granted') return;
    await P.cancel({ notifications: [{ id: 101 }, { id: 102 }, { id: 103 }, { id: 104 }] }).catch(() => {});
    const st = streak(), lista = [];
    const idagKvall = klockan(0, 18), forsta = !spelatIdag() && idagKvall > new Date() ? idagKvall : klockan(1, 18);
    lista.push({ id: 101, title: appNamn(), body: st >= 2 ? $t`🔥 ${st} dagar i rad! Dagens utmaning väntar – spela i dag så håller streaken.` : $t('Dagens gåva och en ny utmaning väntar på kontoret. 🎁'), schedule: { at: forsta }, extra: { lank: 'kontor' } });
    lista.push({ id: 102, title: appNamn(), body: $t('Ditt bolag väntar på dig. Rivalerna har lanserat nya modeller.'), schedule: { at: klockan(3, 18) }, extra: { lank: 'kontor' } });
    lista.push({ id: 103, title: appNamn(), body: $t('Marknaden har ändrats medan du var borta. Kom tillbaka och ta täten!'), schedule: { at: klockan(7, 12) }, extra: { lank: 'kontor' } });
    await P.schedule({ notifications: lista });
  } catch { /* ok */ }
}

async function registreraPush() {
  const P = PN(); if (!P) return;
  try { if ((await P.checkPermissions())?.receive === 'granted') await P.register(); } catch { /* ok */ }
}
// spelets ruta (notiser.js typ 'notislov') svarade ja: fråga iOS om lov för båda sorterna
// 📊 statistiken: notis_ja om iOS gav lov till någon av sorterna, annars notis_nej (också nej i spelets egen ruta)
export async function begarLov() {
  skriv({ fragat: true });
  let ja = false;
  try { ja = (await LN()?.requestPermissions?.())?.display === 'granted'; } catch { /* ok */ }
  try { const r = await PN()?.requestPermissions?.(); if (r?.receive === 'granted') { ja = true; await PN().register(); } } catch { /* ok */ }
  globalThis.stats8?.h(ja ? 'notis_ja' : 'notis_nej');
  planeraPaminnelser();
}
export const avstaLov = () => { skriv({ fragat: true }); globalThis.stats8?.h('notis_nej'); };
// efter första lanseringen: visa spelets fråga en gång (bara i appen)
export function fragaOmLov(G) { if (notiserFinns() && !fragatOmLov() && G?.ko) G.ko.push({ typ: 'notislov', dag: G.dag }); }

export function pushInit(A, oppna) {
  const P = PN(), L = LN();
  if (P) {
    try {
      P.addListener('registration', (t) => {
        const token = t?.value; if (!token) return;
        skriv({ token });
        fetch(SERVER + '/registrera', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ token, app: appId(), sprak: LANG }) }).catch(() => {});
      });
      P.addListener('pushNotificationActionPerformed', (e) => { globalThis.stats8?.h('notis_oppnad'); const l = e?.notification?.data?.lank; if (l) setTimeout(() => oppna(A, l), 300); });
    } catch { /* ok */ }
    registreraPush();
  }
  if (L) { try { L.addListener('localNotificationActionPerformed', (e) => { globalThis.stats8?.h('notis_oppnad'); const l = e?.notification?.extra?.lank; if (l) setTimeout(() => oppna(A, l), 300); }); } catch { /* ok */ } }
  planeraPaminnelser();
  document.addEventListener('visibilitychange', () => { if (document.hidden) planeraPaminnelser(); });
}
