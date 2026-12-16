// MILJÖLJUDET – en slinga från ett kontor under musiken (Carl 16 dec: «fixa musik att ha i bakgrunden spelas lågt ovanpå
// det ska det finnas en slinga från ett kontor … de ska vara oberoende av varandra»). Egen volym och egen knapp
// (MENY → MILJÖLJUD, localStorage mobilfabriken.miljo), helt skild från musiken: musiken byter låt mellan skärmarna,
// slingan går vidare. LJUD av stänger båda. Bara telefonspelet (Smartphone Empire), inte startskärmen.
// Slingorna är riktiga fältinspelningar (freesound.org, CC0) ur D:\GamesProjects\miljoljud\inspelat, källorna i
// KALLOR-mat.md där, och läggs i audio/miljo/<namn>.m4a.
import { hamtaAc, ljudPa, hamtaBuffer, startaSlinga, stoppaSlinga } from './ljud.js';
import { APPLAGE } from './applage.js';

// BARA slingor Carl har tryckt OK på (ljudsidan) får stå här och ligga i audio/miljo/ (Carl 16 dec: «får de nya filer
// utan att jag godkänt?»). Väntar på Carls OK 16 dec: kontor-1, kontor-2. Tom lista = inget miljöljud och ingen knapp.
export const MILJO_FILER = [];
// MILJO_VOL: kontorsslingorna ligger på −26 LUFS; 0,19 ≈ −40,5 LUFS, ungefär 13,5 dB under en typisk ljudeffekt och 4,5 dB
// under musiken (tools/ljudmix.py, BESLUT.md 16 dec).
const MILJO_VOL = { kontor: 0.19 };

// prov i webbläsaren: ?miljoprov=kontor-1 spelar en slinga som inte är godkänd än (bara för mätning och Playwright)
const prov = (() => { try { const q = new URLSearchParams(location.search).get('miljoprov'); return q ? q.split(',') : null; } catch { return null; } })();
const filer = () => prov || MILJO_FILER;
export const miljoFinns = () => filer().length > 0 && APPLAGE !== 'konsol';

const KEY = 'mobilfabriken.miljo';
let pa = (() => { try { return localStorage.getItem(KEY) !== '0'; } catch { return true; } })();
export const miljoPa = () => pa;
export function sattMiljo(v) { pa = !!v; try { localStorage.setItem(KEY, pa ? '1' : '0'); } catch { /* ok */ } if (!pa) stoppa(); }

let kalla = null, laddar = null, buf = null, fil = null, ut = null, fel = false;   // fel: filen gick inte att ladda, försök inte igen
function stoppa() { if (kalla) { stoppaSlinga(kalla, 1.2); kalla = null; } }
// anropas varje bildruta från main.js
export function uppdateraMiljo(A) {
  const ac = hamtaAc();
  if (!ac || ac.state !== 'running') return;
  const ska = pa && ljudPa() && !A.test && miljoFinns() && !!A.G && A.G.lage !== 'konsol' && A.scenNamn !== 'start' && !fel;
  if (!ska) { stoppa(); return; }
  if (kalla || laddar) return;
  if (buf) { starta(ac); return; }
  // en slinga per spelstart, slumpad; bufferten behålls så att knappen och skärmbytena inte laddar om den
  fil = filer()[Math.floor(Math.random() * filer().length)];
  laddar = hamtaBuffer(`audio/miljo/${fil}.m4a`).then((b) => { laddar = null; buf = b; fel = !b; });
}
function starta(ac) {
  if (!ut) { ut = ac.createGain(); ut.gain.value = 1; ut.connect(ac.destination); }
  const typ = fil.replace(/-\d+$/, '');
  kalla = startaSlinga(buf, MILJO_VOL[typ] ?? 0.19, ut, { tona: 2.5, fran: Math.random() * buf.duration });
}
// för testerna
export const _miljo = () => ({ finns: miljoFinns(), pa, fil, fel, spelar: !!kalla, vol: kalla ? kalla.g.gain.value : 0 });
