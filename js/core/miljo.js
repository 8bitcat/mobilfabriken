// MILJÖLJUDET – slingor från platsen under musiken (Carl 16 dec: «fixa musik att ha i bakgrunden spelas lågt ovanpå
// det ska det finnas en slinga från ett kontor … de ska vara oberoende av varandra»). Egen volym och egen knapp
// (MENY → MILJÖLJUD, localStorage mobilfabriken.miljo), helt skild från musiken: musiken byter låt mellan skärmarna,
// slingan går vidare. LJUD av stänger båda. Inte på startskärmen. Pausas när appen ligger i bakgrunden.
//
// • Smartphone Empire: kontorsslingan kontor-1 (MILJO_FILER, Carls OK 18 dec).
// • Console Empire (Carl 16 dec 22:18, «Ja, lägg in» på Slingor att godkänna): platsen styr slingan, mjuk övergång
//   (1,5 s) när platsen byts –
//     KONSOLDESIGNERN                       smaverkstad-1       (arbetsbänk, CC0, egen inspelning)
//     kontoret i GARAGET                    kontor_tangentbord  (80-talets hemdatorer som knapprar)
//     kontoret från LITET KONTOR och uppåt  kontor_datorer      (arbetsplatser med datorer)
//     + ovanpå i kontoret när en konsol byggs i labbspåren: elektronik_brum (kretskort som brummar och piper)
//
// SONNISS-REGELN (Carl, tills annat bestäms): kontor_tangentbord, kontor_datorer och elektronik_brum har Sonniss
// GameAudioGDC-licensen, som förbjuder vidarespridning som lösa filer. De ligger därför INTE i repot (som är publikt och
// blir GitHub Pages) och inte i självuppdateringens zip, utan bäddas bara in i App Store-bygget (app/build.mjs kopierar
// dem ur D:\GamesProjects\ljudbibliotek; app/paket.mjs bygger med --ota och stoppar om de kommit med). En
// självuppdatering byter hela spelpaketet, så appen sparar dem i IndexedDB första gången de finns (appFilSparad) och
// läser dem därifrån när paketet saknar dem. På webben finns de inte; då spelas bara det som finns (designern).
import { hamtaAc, ljudPa, startaSlinga, stoppaSlinga } from './ljud.js';
import { APPLAGE } from './applage.js';

// BARA slingor Carl har tryckt OK på (ljudsidan) får stå här och ligga i audio/miljo/ (Carl 16 dec: «får de nya filer
// utan att jag godkänt?»). Carl 18 dec: «Ja, lägg in kontor-1» (kontor-2 ligger kvar i biblioteket). kontor-1 är kortad
// till 100 s med ny 2,5 s-söm och AAC 96 kbit/s (som smaverkstad-1), så att den avkodade bufferten blir ~35 MB, inte 74.
export const MILJO_FILER = ['kontor-1'];
// Konsolspelets slingor (godkända 16 dec 22:18). app: true = Sonniss, bara i App Store-bygget (se ovan).
export const KONSOL_SLINGOR = {
  smaverkstad: { fil: 'smaverkstad-1' },
  tangentbord: { fil: 'kontor_tangentbord', app: true },
  datorer: { fil: 'kontor_datorer', app: true },
  brum: { fil: 'elektronik_brum', app: true },
};
export const APP_FILER = Object.values(KONSOL_SLINGOR).filter((s) => s.app).map((s) => s.fil);
// MILJO_VOL: uppspelningsnivå per slinga, mätt med tools/ljudmix.py mot effekternas typiska topp (−26,9 LUFS):
//   kontor (−26 LUFS) 0,19 ≈ −40,5 LUFS, 13,5 dB under en typisk effekt och 4,5 dB under musiken (BESLUT.md 16 dec)
//   smaverkstad-1 (−21,9) 0,112 ≈ −41 LUFS = −14 dB · kontor_tangentbord (−20,3) 0,093 ≈ −41 = −14 dB
//   elektronik_brum (−21,2) 0,082 ≈ −43 = −16 dB, ovanpå · kontor_datorer (−18,0) 0,080 ≈ −40 = −13 dB (BESLUT.md 17 dec)
const MILJO_VOL = { kontor: 0.19, smaverkstad: 0.112, kontor_tangentbord: 0.093, elektronik_brum: 0.082, kontor_datorer: 0.08 };
const volFor = (fil) => MILJO_VOL[fil] ?? MILJO_VOL[fil.replace(/-\d+$/, '')] ?? 0.19;
const TONA = 1.5;   // sekunder, övergången när platsen byts

// prov i webbläsaren: ?miljoprov=kontor-1 spelar en slinga som inte är godkänd än (bara för mätning och Playwright)
const prov = (() => { try { const q = new URLSearchParams(location.search).get('miljoprov'); return q ? q.split(',') : null; } catch { return null; } })();
const filer = () => prov || MILJO_FILER;
const konsolApp = () => APPLAGE === 'konsol';
export const miljoFinns = (G) => konsolApp() || G?.lage === 'konsol' || filer().length > 0;

const KEY = 'mobilfabriken.miljo';
let pa = (() => { try { return localStorage.getItem(KEY) !== '0'; } catch { return true; } })();
export const miljoPa = () => pa;
export function sattMiljo(v) { pa = !!v; try { localStorage.setItem(KEY, pa ? '1' : '0'); } catch { /* ok */ } if (!pa) stoppaAlla(); }

// ---------- vilka slingor platsen vill ha ----------
// konsolspelet: utanför kontoret (scenen med publiken, reklamfilmen) spelas ingen slinga
const UTANFOR = new Set(['start', 'show', 'reklam']);
export function konsolOnskat(G, scen) {
  if (UTANFOR.has(scen)) return { bas: null, lager: null };
  if (scen === 'design') return { bas: 'smaverkstad', lager: null };
  const bygger = (G.projekt || []).some((p) => p.status === 'bygger' && p.design?.linje === 'konsol' && p.typ !== 'spel');
  return { bas: G.kontor?.niva === 'garage' ? 'tangentbord' : 'datorer', lager: bygger ? 'brum' : null };
}
let telefonFil = null;   // telefonspelet: en slinga per spelstart, slumpad
function onskat(A) {
  if (A.G.lage === 'konsol') { const o = konsolOnskat(A.G, A.scenNamn); return { bas: o.bas && KONSOL_SLINGOR[o.bas].fil, lager: o.lager && KONSOL_SLINGOR[o.lager].fil }; }
  if (!filer().length || A.scenNamn === 'start') return { bas: null, lager: null };
  if (!telefonFil) telefonFil = filer()[Math.floor(Math.random() * filer().length)];
  return { bas: telefonFil, lager: null };
}

// ---------- filerna ----------
// buffertarna behålls (högst tre) så att skärmbytena inte laddar om dem; en fil som inte gick att ladda provas inte igen
const BUF = new Map(), LADDAR = new Map(), FEL = new Set();
const native = () => { try { return !!window.Capacitor?.isNativePlatform?.(); } catch { return false; } };
// Sonniss-filerna finns bara i App Store-appen; webben frågar inte efter dem (inga 404 i konsolen) utan tittar bara i
// IndexedDB. ?appljud låter Playwright prova dem i webbläsaren (tools/miljo-konsol-test.mjs).
const appljudProv = (() => { try { return new URLSearchParams(location.search).has('appljud'); } catch { return false; } })();
// Från Console Empire 1.2 ligger Sonniss-filerna i app-skalet (res/miljo i ios-linux/forbered.sh), utanför spelpaketet,
// så de finns kvar efter varje självuppdatering. Pluginen Miljo (app/plugins/miljo) ger mappen. Äldre byggen saknar
// den, och då gäller IndexedDB som förut.
let skalLofte = null;
const skalet = () => (skalLofte ||= (async () => {
  let P = null; try { P = window.Capacitor?.Plugins?.Miljo || null; } catch { /* ingen */ }
  if (!P) return null;
  try { const s = (await P.sokvag())?.sokvag; return s ? (s.endsWith('/') ? s : s + '/') : null; } catch { return null; }
})());
async function lasUrl(u) {
  try { const r = await fetch(u); if (r.ok || r.status === 0) { const b = await r.arrayBuffer(); return b.byteLength ? b : null; } } catch { /* finns inte */ }
  return null;
}
async function hamtaRa(fil) {
  let b = null;
  const app = APP_FILER.includes(fil);
  if (app) {
    const s = await skalet();
    if (s) { b = await lasUrl(window.Capacitor.convertFileSrc('file://' + s + fil + '.m4a')); if (b) return b; }
  }
  if (!app || native() || appljudProv) b = await lasUrl(`audio/miljo/${fil}.m4a`);
  if (app) {
    if (b && native()) appFilSpara(fil, b.slice(0));
    else if (!b) b = await appFilLas(fil);
  }
  return b;
}
function ladda(fil) {
  if (BUF.has(fil) || LADDAR.has(fil) || FEL.has(fil)) return;
  const ac = hamtaAc();
  LADDAR.set(fil, hamtaRa(fil)
    .then((b) => (b ? new Promise((ok, fel) => ac.decodeAudioData(b, ok, fel)) : null))
    .catch(() => null)
    .then((buf) => {
      LADDAR.delete(fil);
      if (!buf) { FEL.add(fil); return; }
      BUF.set(fil, buf);
      for (const n of BUF.keys()) if (BUF.size > 3 && n !== fil && !spelar(n)) BUF.delete(n);
    }));
}

// ---------- IndexedDB: App Store-paketets Sonniss-slingor finns kvar efter en självuppdatering ----------
const DB = 'mobilfabriken-miljo', BUTIK = 'filer';
function oppna() {
  return new Promise((ok, fel) => {
    if (typeof indexedDB === 'undefined') return fel(new Error('ingen IndexedDB'));
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(BUTIK);
    r.onsuccess = () => ok(r.result); r.onerror = () => fel(r.error);
  });
}
async function appFilLas(fil) {
  try { const db = await oppna(); return await new Promise((ok) => { const q = db.transaction(BUTIK).objectStore(BUTIK).get(fil); q.onsuccess = () => ok(q.result instanceof ArrayBuffer && q.result.byteLength ? q.result : null); q.onerror = () => ok(null); }); } catch { return null; }
}
async function appFilSpara(fil, b) {
  try { const db = await oppna(); await new Promise((ok) => { const t = db.transaction(BUTIK, 'readwrite'); t.objectStore(BUTIK).put(b, fil); t.oncomplete = ok; t.onerror = ok; t.onabort = ok; }); } catch { /* ok */ }
}
export async function appFilSparad(fil) { return !!(await appFilLas(fil)); }
// App Store-appen sparar slingorna i bakgrunden direkt efter starten, även om spelaren inte hunnit till kontoret
// innan nästa självuppdatering byter paketet.
// Ett skal med filerna (1.2 och senare) behöver inte spara dem.
if (konsolApp() && native()) setTimeout(async () => { if (await skalet()) return; for (const fil of APP_FILER) if (!(await appFilSparad(fil))) await hamtaRa(fil); }, 8000);

// ---------- uppspelningen: två kanaler, basen (platsen) och lagret ovanpå (konsolbygget) ----------
const kanal = { bas: { fil: null, kalla: null }, lager: { fil: null, kalla: null } };
let ut = null;
const spelar = (fil) => kanal.bas.fil === fil || kanal.lager.fil === fil;
function stoppaKanal(k, tona = TONA) { if (k.kalla) stoppaSlinga(k.kalla, tona); k.kalla = null; k.fil = null; }
function stoppaAlla(tona = 1.2) { stoppaKanal(kanal.bas, tona); stoppaKanal(kanal.lager, tona); }
function satt(ac, k, fil) {
  if (k.fil === fil) return;
  if (!fil) { stoppaKanal(k); return; }
  if (FEL.has(fil)) { stoppaKanal(k); return; }
  const buf = BUF.get(fil);
  if (!buf) { ladda(fil); return; }   // den gamla slingan spelar vidare tills den nya är laddad
  if (!ut) { ut = ac.createGain(); ut.gain.value = 1; ut.connect(ac.destination); }
  stoppaKanal(k);
  k.kalla = startaSlinga(buf, volFor(fil), ut, { tona: TONA, fran: Math.random() * buf.duration });
  k.fil = fil;
}
// appen i bakgrunden (eller fliken dold): tyst direkt, slingan startar igen när spelet syns
let dold = false;
try { document.addEventListener('visibilitychange', () => { dold = document.hidden; if (dold) stoppaAlla(0.2); }); } catch { /* inte i webbläsare */ }

// anropas varje bildruta från main.js
export function uppdateraMiljo(A) {
  const ac = hamtaAc();
  if (!ac || ac.state !== 'running') return;
  const ska = pa && ljudPa() && !A.test && !dold && !!A.G && miljoFinns(A.G);
  const o = ska ? onskat(A) : { bas: null, lager: null };
  satt(ac, kanal.bas, o.bas);
  satt(ac, kanal.lager, o.lager);
}
// för testerna
export const _miljo = () => ({
  finns: miljoFinns(), pa, fil: kanal.bas.fil, lager: kanal.lager.fil, fel: [...FEL], laddar: [...LADDAR.keys()], iMinnet: [...BUF.keys()],
  spelar: !!kanal.bas.kalla, vol: kanal.bas.kalla ? kanal.bas.kalla.g.gain.value : 0, lagerVol: kanal.lager.kalla ? kanal.lager.kalla.g.gain.value : 0,
});
