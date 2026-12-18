// Ljuden: AI-gjorda ljudfiler (audio/sfx) med syntljud som reserv, via WebAudio. Startar först efter ett klick (webbläsarnas regel).
// Ljuden går genom en egen volym (sfx) och musiken (js/core/musik.js) genom en annan, båda till högtalarna.
import { APPLAGE } from './applage.js';
let ac = null, pa = true, sfx = null, brus = null;
export const ljudPa = () => pa;
export const sattLjud = (v) => { pa = !!v; ljudlage(); };
export const hamtaAc = () => ac;
export function lasUpp() {
  if (!ac) {
    try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch { ac = null; }
    if (ac) { sfx = ac.createGain(); sfx.gain.value = 1; sfx.connect(ac.destination); laddaFiler(); }
  }
  if (ac && ac.state === 'suspended') ac.resume();
  ljudlage();
}
// iPhone på ljudlöst (0.11.0, Carl 2026-12-11: «ja» till att spelet ska höras även då). Med musiken på spelar spelet
// som en musikapp ('playback': hörs i ljudlöst läge, pausar annan musik). Med musiken av blandas ljuden med det man
// själv lyssnar på ('ambient', tyst i ljudlöst läge). Safari/iOS 16.4+ (navigator.audioSession); annars händer inget.
let musikFn = () => true;
export const kopplaMusik = (fn) => { musikFn = fn; ljudlage(); };
export function ljudlage() {
  try { const s = navigator.audioSession; if (s) { const typ = pa && musikFn() ? 'playback' : 'ambient'; if (s.type !== typ) s.type = typ; } } catch { /* ok */ }
}
function ton(f, t0, dur, typ = 'square', vol = 0.05, glid = 0) {
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = typ; o.frequency.setValueAtTime(f, ac.currentTime + t0);
  if (glid) o.frequency.linearRampToValueAtTime(f + glid, ac.currentTime + t0 + dur);
  g.gain.setValueAtTime(0, ac.currentTime + t0); g.gain.linearRampToValueAtTime(vol, ac.currentTime + t0 + 0.005);
  g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + t0 + dur);
  o.connect(g).connect(sfx); o.start(ac.currentTime + t0); o.stop(ac.currentTime + t0 + dur + 0.02);
}
// vitt brus genom ett filter: knackningar, jubel, fyrverkerier
function brusbit(t0, dur, vol, frek, typ = 'bandpass', q = 1, svall = 0.01) {
  if (!brus) { brus = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = brus.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime + t0;
  s.buffer = brus; s.loop = true; f.type = typ; f.frequency.value = frek; f.Q.value = q;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + svall); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f).connect(g).connect(sfx); s.start(t); s.stop(t + dur + 0.05);
}
const LJUD = {
  klick: () => ton(880, 0, 0.04, 'square', 0.03),
  fel: () => { ton(220, 0, 0.12, 'square', 0.04); ton(180, 0.1, 0.16, 'square', 0.04); },
  kaching: () => { ton(1318, 0, 0.08); ton(1760, 0.07, 0.25, 'triangle', 0.06); brusbit(0.05, 0.15, 0.03, 6000, 'highpass'); },
  mynt: () => { ton(988, 0, 0.06, 'square', 0.03); ton(1319, 0.05, 0.12, 'square', 0.03); },
  mal: () => { [523, 659, 784, 1047].forEach((f, i) => ton(f, i * 0.08, 0.18, 'triangle', 0.06)); ton(1568, 0.34, 0.4, 'sine', 0.04); },
  forskning: () => { [660, 880, 1100, 1320].forEach((f, i) => ton(f, i * 0.06, 0.16, 'sine', 0.06)); },
  klar: () => { [392, 523, 659].forEach((f, i) => ton(f, i * 0.1, 0.2, 'triangle', 0.06)); },
  prick: () => ton(1400 + Math.random() * 400, 0, 0.03, 'sine', 0.025),
  pip: () => ton(1200, 0, 0.05, 'sine', 0.03),
  bugg: () => ton(160, 0, 0.06, 'sawtooth', 0.025, -40),
  trumvirvel: () => { for (let i = 0; i < 16; i++) { ton(120 + Math.random() * 30, i * 0.05, 0.05, 'triangle', 0.04); brusbit(i * 0.05, 0.04, 0.025, 2500); } },
  fanfar: () => { [523, 523, 523, 659, 784, 1047].forEach((f, i) => { const t = [0, 0.12, 0.24, 0.36, 0.5, 0.66][i]; ton(f, t, i === 5 ? 0.5 : 0.12, 'square', 0.05); ton(f / 2, t, i === 5 ? 0.5 : 0.12, 'triangle', 0.04); }); },
  tomat: () => ton(300, 0, 0.4, 'sawtooth', 0.05, -200),
  // nya (2026-11-25, Carl: "lägg in musik i spelet, och ljud så det blir kul att spela")
  knack: () => { [0, 0.16, 0.42].forEach((t) => { brusbit(t, 0.07, 0.12, 380, 'bandpass', 3, 0.002); ton(140, t, 0.06, 'sine', 0.06, -40); }); },     // en studio knackar på
  jubel: () => { for (let i = 0; i < 4; i++) brusbit(i * 0.12, 1.6 - i * 0.2, 0.05, 1200 + i * 400, 'bandpass', 0.7, 0.25); [784, 988, 1175].forEach((f, i) => ton(f, 0.9 + i * 0.07, 0.12, 'square', 0.025)); },   // publiken på showen
  jingel: () => { [659, 784, 880, 1047, 880, 1047, 1319].forEach((f, i) => ton(f, i * 0.09, 0.12, 'triangle', 0.05)); ton(262, 0, 0.6, 'square', 0.025); },     // spelsläpp / reklamfilm
  nyar: () => { for (let i = 0; i < 5; i++) { const t = i * 0.35; ton(400, t, 0.3, 'sine', 0.03, 900); brusbit(t + 0.3, 0.5, 0.08, 3000, 'highpass', 0.5, 0.005); } },   // fyrverkerier vid nyår
  banner: () => { ton(587, 0, 0.12, 'triangle', 0.05); ton(880, 0.12, 0.2, 'triangle', 0.05); },     // världshändelse
  // 0.11.0 (Carl 2026-12-11: ljud till det nya): streaken, en rival som lanserar, NYTT I SPELET och butiken
  eld: () => { for (let i = 0; i < 6; i++) brusbit(i * 0.06, 0.08, 0.05, 900 + Math.random() * 1500, 'bandpass', 2, 0.003); [523, 659, 784, 1047].forEach((f, i) => ton(f, 0.18 + i * 0.07, 0.16, 'triangle', 0.05)); },   // elden sprakar, serien växer
  rival: () => { [[392, 0], [370, 0.16], [349, 0.32]].forEach(([f, t]) => { ton(f, t, 0.15, 'sawtooth', 0.03); ton(f / 2, t, 0.15, 'square', 0.025); }); ton(523, 0.5, 0.4, 'square', 0.04); ton(262, 0.5, 0.4, 'triangle', 0.04); },   // en kompis lanserade
  nytt: () => { [784, 988, 1175, 1568, 1976].forEach((f, i) => ton(f, i * 0.06, 0.22, 'sine', 0.045)); brusbit(0.25, 0.35, 0.02, 7000, 'highpass', 0.5, 0.05); },   // glitter: nytt i spelet
  butik: () => { ton(1047, 0, 0.07, 'square', 0.03); ton(1568, 0.06, 0.1, 'triangle', 0.05); ton(2093, 0.13, 0.2, 'sine', 0.04); },   // butiksklockan
  flytt: () => { [392, 523, 659, 784, 1047, 1319].forEach((f, i) => ton(f, i * 0.07, 0.25, 'square', 0.04)); brusbit(0.4, 1.2, 0.04, 1500, 'bandpass', 0.7, 0.2); },     // nytt kontor
};
// 0.19.0: konsolspelets egna händelser (Carl 2026-12-18, «Gör om ljudeffekterna»). Bara som filer i audio/sfx-konsol;
// syntljudet här är reserven och lånar de gamla.
Object.assign(LJUD, {
  avtal: () => { brusbit(0, 0.05, 0.1, 900, 'bandpass', 2, 0.002); LJUD.klar(); },   // handslag, avtalet klart
  massa: () => LJUD.jubel(),          // spelmässan
  gala: () => LJUD.fanfar(),          // årets gala, du vann
  nat: () => { [1200, 2100, 1650, 2400].forEach((f, i) => ton(f, i * 0.12, 0.1, 'square', 0.025)); brusbit(0.5, 0.4, 0.02, 2500, 'bandpass', 1); },   // modemet ringer upp
  arkad: () => { brusbit(0, 0.05, 0.06, 4000, 'bandpass', 3, 0.002); LJUD.mynt(); },   // myntet i arkadmaskinen
  retro: () => LJUD.klar(),           // kassett i, retroutgåvan
  slim: () => LJUD.nytt(),            // slim-modellen
});
// AI-ljuden (Carl 2026-12-12: «använda vår AI för att bygga allting, både ljud och musik»): Stable Audio Open lokalt
// (ai-ljud/gen_ce_sfx.py), varianterna valda av Carl 2026-12-13, kodade av ai-ljud/ce_valj.py till audio/sfx/<namn>.m4a.
// De laddas efter första klicket. Så länge en fil saknas (eller inte går att avkoda) spelas syntljudet ovan.
// VOL = uppspelningsnivå per ljud, uträknad så att ljuden ligger på ungefär samma styrka (−28 dBFS RMS, tickljuden lägre).
// 16 dec: klick och pip +2 dB så att de hörs klart över musiken och kontorsslingan (tools/ljudmix.py --minut).
const VOL = { klick: 0.26, fel: 0.19, kaching: 0.55, mynt: 0.12, mal: 0.22, forskning: 0.22, klar: 0.2, prick: 0.09, pip: 0.14,
  bugg: 0.13, trumvirvel: 0.14, fanfar: 0.16, tomat: 0.32, knack: 0.19, jubel: 0.2, jingel: 0.21, nyar: 1, banner: 0.22,
  eld: 0.22, rival: 0.22, nytt: 0.27, butik: 0.3, flytt: 0.23 };
// Console Empire (0.19.0, Carl 2026-12-18 «Gör om ljudeffekterna»): egna AI-ljud i konsolspelets värld (kassetter,
// arkadhallar, mässor), Stable Audio lokalt med 3 tagningar per ljud, bästa vald av ai-ljud/cek_valj.py (CLAP-likhet med
// beskrivningen, inget tal, längd) och kodad till audio/sfx-konsol/<namn>.m4a. VOL_K jämnar nivåerna: alla ljud når
// samma högsta ljudstyrka i spelet (EBU R128, 400 ms): −26,9 LUFS som de gamla ljudens median (de gamla spred 3,2 dB),
// tickljuden (klick, pip, prick, bugg) −38,3 som förut och mynt/fel −30,9. Uträknat av cek_valj.py vol.
// Konsolspelet spelar bara de här filerna; saknas en (eller går inte att avkoda) spelas syntljudet ovan.
const VOL_K = { klick: 0.27, pip: 0.043, prick: 0.064, fel: 0.115, mynt: 0.061, kaching: 0.62, bugg: 0.189, klar: 0.122,
  mal: 0.23, forskning: 0.22, trumvirvel: 0.345, fanfar: 0.217, tomat: 0.434, knack: 0.46, jubel: 0.179, jingel: 0.208,
  nyar: 1, banner: 0.124, eld: 0.205, rival: 0.183, nytt: 0.205, butik: 0.163, flytt: 0.158,
  avtal: 0.672, massa: 0.144, gala: 0.189, nat: 0.096, arkad: 0.382, retro: 0.29, slim: 0.173 };
const FIL = {}, FILK = {};
let laddat = false, laddatK = false;
let lageFn = () => false;
export const kopplaLage = (fn) => { lageFn = fn; };   // main.js: true när spelet som är igång är konsolspelet
const konsolLjud = () => APPLAGE === 'konsol' || !!lageFn();
function hamta(url, ut, n) {
  // Capacitors filserver på iPhone svarar ljudfiler med status 0 (ok = false) fast filen kom – godta det (LJUDFIX 16 dec)
  fetch(url).then((r) => ((r.ok || r.status === 0) ? r.arrayBuffer() : null))
    .then((b) => b && b.byteLength > 0 && new Promise((ok, fel) => ac.decodeAudioData(b, ok, fel)))
    .then((buf) => { if (buf) ut[n] = buf; }).catch(() => { /* syntljudet tar över */ });
}
function laddaFiler() {
  if (!ac || typeof fetch !== 'function') return;
  if (konsolLjud()) laddaKonsol();
  if (laddat || APPLAGE === 'konsol') return;   // Console Empire hämtar aldrig telefonspelets ljud
  laddat = true;
  for (const n of Object.keys(VOL)) hamta(`audio/sfx/${n}.m4a`, FIL, n);
}
function laddaKonsol() {
  if (laddatK || !ac || typeof fetch !== 'function') return;
  laddatK = true;
  for (const n of Object.keys(VOL_K)) hamta(`audio/sfx-konsol/${n}.m4a`, FILK, n);
}
function spelaFil(buf, vol, namn) {
  const s = ac.createBufferSource(), g = ac.createGain();
  s.buffer = buf; g.gain.value = vol ?? 0.2;
  if (namn === 'prick') s.playbackRate.value = 0.9 + Math.random() * 0.25;   // som förut: lite olika tonhöjd varje gång
  s.connect(g).connect(sfx); s.start();
}
export function spela(namn) {
  if (!pa || !ac || !LJUD[namn]) return;
  try {
    if (konsolLjud()) { laddaKonsol(); if (FILK[namn]) spelaFil(FILK[namn], VOL_K[namn], namn); else LJUD[namn](); }
    else if (FIL[namn]) spelaFil(FIL[namn], VOL[namn], namn); else LJUD[namn]();
  } catch { /* ok */ }
}
// för proven (tools/ljud-konsol-test.mjs): vilka filer som är laddade
export const ljudStatus = () => ({ konsol: konsolLjud(), telefon: Object.keys(FIL), konsolFiler: Object.keys(FILK) });
// ljud för händelser som inte bär ett eget (sim-signalerna i G.ko)
export const LJUD_FOR_TYP = { studio: 'knack', spelslapp: 'jingel', nyar: 'nyar', banner: 'banner' };

// ---------- slingor ur filer (musiken i js/core/musik.js och miljöljudet i js/core/miljo.js, 16 dec) ----------
// hamtaBuffer: hämtar och avkodar en ljudfil (godtar status 0 från Capacitors filserver på iPhone). null om det inte gick.
export function hamtaBuffer(url) {
  if (!ac || typeof fetch !== 'function') return Promise.resolve(null);
  return fetch(url).then((r) => ((r.ok || r.status === 0) ? r.arrayBuffer() : null))
    .then((b) => (b && b.byteLength > 0 ? new Promise((ok, fel) => ac.decodeAudioData(b, ok, fel)) : null))
    .catch(() => null);
}
// startaSlinga: spelar en buffert i slinga genom en egen volym (tonas in), från en valfri punkt. AAC har ofta lite
// tystnad i början och slutet; den hoppas över så att slingan inte hackar. Returnerar { src, g } för stoppaSlinga.
export function startaSlinga(buf, vol, ut, { tona = 1.5, fran = 0 } = {}) {
  const src = ac.createBufferSource(), g = ac.createGain(), t = ac.currentTime;
  src.buffer = buf; src.loop = true;
  const x = buf.getChannelData(0), eps = 1e-4; let a = 0, e = x.length - 1;
  while (a < e && Math.abs(x[a]) < eps) a++;
  while (e > a && Math.abs(x[e]) < eps) e--;
  if (e - a > buf.sampleRate * 0.5) { src.loopStart = a / buf.sampleRate; src.loopEnd = (e + 1) / buf.sampleRate; }
  const borjan = src.loopStart || 0, langd = (src.loopEnd || buf.duration) - borjan;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + tona);
  src.connect(g).connect(ut || ac.destination);
  src.start(t, borjan + ((fran % langd) + langd) % langd);
  return { src, g };
}
export function stoppaSlinga(s, tona = 0.8) {
  if (!s || !ac) return;
  const t = ac.currentTime;
  try { s.g.gain.cancelScheduledValues(t); s.g.gain.setValueAtTime(s.g.gain.value, t); s.g.gain.linearRampToValueAtTime(0, t + tona); s.src.stop(t + tona + 0.05); } catch { /* ok */ }
}
