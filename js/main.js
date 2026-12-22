// Mobilfabriken – start. En canvas i spelpixlar (384×216) som förstoras i hela steg, en rAF-loop som
// driver speltiden (1 speldag = 2 s vid 1×), scener som ritar sig själva varje bildruta och ett 3D-fönster
// för telefonen ovanpå. Allt spelläge ligger i A.G (js/sim) och sparas i localStorage.
import * as UI from './core/ui.js';
import * as Notiser from './core/notiser.js';
import * as Ljud from './core/ljud.js';
import * as Spara from './core/spara.js';
import * as Vy3d from './telefon/vy3d.js';
import { dagTick } from './sim/tick.js';
import { SCENER } from './scener/index.js';
import { ritaHandledning, handledningAktiv } from './scener/handledning.js';
import { $t } from './core/i18n.js';
import { startaAppuppdatering } from './core/appuppdatering.js';
import { startKop, kopIBolaget } from './core/kop.js';
import { uppdateraMusik } from './core/musik.js';
import { uppdateraMiljo } from './core/miljo.js';
import { djuplankInit, djuplankOppna } from './core/djuplank.js';
import { raknaDag, datumAv } from './core/streak.js';   // 🔥 streak, notiser, kompisar och «Nytt i spelet» (0.10.0)
import { pushInit } from './core/pushnotis.js';
import { rapporteraStatus, kollaRivaler } from './core/kompis.js';
import { nyttSedan } from './data/nytt.js';
import { dagensUtmaning } from './sim/utmaning.js';   // ⚡ dagens utmaning (0.14.0)
import * as GC from './core/gamecenter.js';
import { VERSION } from './version.js';   // 🔗 smartphoneempire://julhandel … (App Store-händelserna, appen 1.2)
import { APPLAGE } from './core/applage.js';

export const DAG_SEK = 2;
// 0.13.0 (u1/u2): scenerna med topprad och flikrad förskjuts 8 bildpunkter (toppraden är 22 i stället för 14),
// helskärmsscenerna (start, show, reklam, flerspel) 6, så att de står mitt i ritytan på 228
const MED_RAM = new Set(['kontor', 'design', 'personal', 'bygg', 'lansering', 'telefoner', 'forskning', 'nyheter', 'bolaget', 'meny', 'gavor', 'studios', 'butik', 'kompis']);
const scenOy = () => (MED_RAM.has(A.scenNamn) ? UI.OY : UI.OY_FRI);
const $ = (s) => document.querySelector(s);
// texterna i index.html följer språket: svenskan står i HTML-filen, här sätts den översatta (på svenska samma text)
document.title = $t('Mobilfabriken');
{
  const vand = $('#vand'), rubrik = vand?.querySelector('b'), rad = vand?.querySelector('p'), anda = $('#vand-anda'), tips = $('#hemskarm');
  if (rubrik) rubrik.textContent = $t('Vänd på mobilen!');
  if (rad) rad.textContent = $t('Mobilfabriken spelas liggande.');
  if (anda) anda.textContent = $t('Spela stående ändå');
  if (tips) tips.innerHTML = $t('Större spel utan Safaris fält: tryck på <b>Dela</b> och välj <b>Lägg till på hemskärmen</b>.');
}
// webben: knappen «Hämta i App Store» (index.html) på Apples egna ord per språk – syns bara på startskärmen och
// aldrig i appen (app/build.mjs tar bort den ur appens index.html)
const appstore = $('#appstore');
if (appstore) appstore.textContent = ({ sv: 'Hämta i App Store', en: 'Download on the App Store', es: 'Descárgalo en el App Store', de: 'Laden im App Store', fr: "Télécharger dans l'App Store", pl: 'Pobierz z App Store', it: 'Scarica su App Store', pt: 'Descarregar na App Store', nl: 'Download in de App Store', nb: 'Last ned fra App Store', da: 'Hent i App Store', id: 'Unduh di App Store', tr: "App Store'dan İndirin", vi: 'Tải về trên App Store', ar: 'حمّله من App Store' })[document.documentElement.lang] || 'Download on the App Store';
const iAppen = !!window.Capacitor?.isNativePlatform?.();
const stage = $('#spel'), cv = $('#c'), ctx = cv.getContext('2d'), falt = $('#falt');
const buf = document.createElement('canvas'); buf.width = UI.W; buf.height = UI.CH;
const b = buf.getContext('2d'); b.imageSmoothingEnabled = false;
Vy3d.init($('#gl'), stage);

let skala = 3, dpr = 1, ack = 0, senast = performance.now(), sparadDag = -1, sparatG = null;
const glid = { bild: null, t0: -9, dir: -1 };   // skärmbytet (a8)

export const A = {
  G: null, scen: null, scenNamn: '', t: 0, test: new URLSearchParams(location.search).has('test'),
  go(namn, o = {}) {
    if (!SCENER[namn]) namn = 'kontor';
    // 0.13.0 (apprapporten a8): byte mellan två skärmar med topprad och flikrad glider 0,15 s i stället för ett hårt klipp
    if (MED_RAM.has(A.scenNamn) && MED_RAM.has(namn) && namn !== A.scenNamn && !A.test) {
      if (!glid.bild) { glid.bild = document.createElement('canvas'); glid.bild.width = UI.W; glid.bild.height = UI.CH; }
      const g = glid.bild.getContext('2d'); g.clearRect(0, 0, UI.W, UI.CH); g.drawImage(buf, 0, 0);
      const ordning = ['kontor', 'bygg', 'personal', 'telefoner', 'design', 'studios', 'forskning', 'bolaget', 'nyheter', 'kompis', 'butik'];
      glid.t0 = A.t; glid.dir = ordning.indexOf(namn) >= ordning.indexOf(A.scenNamn) ? -1 : 1;
    }
    A.scen?.exit?.();
    A.dolj();
    if (A.G) kopIBolaget(A.G);   // guldytor och köp som väntat (köp i appen)
    A.scenNamn = namn; A.scen = SCENER[namn](A, o); A.scen.enter?.();
    appstore?.classList.toggle('dold', namn !== 'start' || iAppen || A.test);
    if (A.G) A.spara();
  },
  spara() { if (A.G && !A.test) Spara.spara(A.G); },
  ljud: (n) => Ljud.spela(n),
  pausa() { if (A.G && A.G.fart > 0) { A.G.fartFore = A.G.fart; A.G.fart = 0; } },
  spelaTid() { if (A.G && !A.G.fart) A.G.fart = A.G.fartFore || 1; },
  sattFart(f) { if (A.G) { A.G.fart = f; if (f) A.G.fartFore = f; A.autopausad = false; } },
  // true när loopen pausade för att något hände (autopaus) – tiden går igen när sista kortet är läst (notiser.js)
  autopausad: false,
  tidGar: () => !!(A.G && A.scen && A.scen.tid !== false && A.G.fart > 0 && !Notiser.storOppen() && !handledningAktiv(A)),
  // textfält ovanpå spelet (bolagsnamn, telefonens namn)
  textfalt(rect, varde, klar, max = 22) {
    const k = skala / dpr;
    falt.style.display = 'block'; falt.maxLength = max;
    falt.enterKeyHint = 'done';   // "Klar" på iPhones tangentbord – Enter stänger fältet
    if (pek()) {
      // Pekskärm (Carl 2026-11-25: "när man skriver namnet så täcker tangentbordet hela skärmen"): i liggande läge tar
      // tangentbordet nedre halvan, så fältet läggs högst upp på skärmen, stort, medan man skriver – både bolagsnamnet
      // och namnet på konsolen eller telefonen. Fältet sitter i #spel, så positionen räknas från spelets övre vänstra hörn.
      falt.classList.add('upp');
      placeraUpp();
    } else {
      falt.classList.remove('upp');
      falt.style.left = Math.round(rect.x * k) + 'px'; falt.style.top = Math.round((rect.y + scenOy()) * k) + 'px';
      falt.style.width = Math.round(rect.w * k) + 'px'; falt.style.height = Math.round(rect.h * k) + 'px';
      falt.style.fontSize = Math.max(16, Math.round(rect.h * k * 0.62)) + 'px';   // under 16 px zoomar iPhone in
    }
    falt.value = varde || ''; falt.focus(); falt.select();
    A._falt = (v, slut) => klar(v.toUpperCase().replace(/[^A-ZÅÄÖÉ0-9 &.!?\-+]/g, ''), slut);
  },
  dolj() { falt.style.display = 'none'; if (A._falt) { const f = A._falt; A._falt = null; f(falt.value, true); } falt.blur(); },
  handelser: [],
};
falt.addEventListener('input', () => { if (A._falt) A._falt(falt.value, false); });
falt.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === 'Escape') { e.preventDefault(); A.dolj(); } e.stopPropagation(); });
falt.addEventListener('blur', () => setTimeout(() => { if (document.activeElement !== falt && falt.style.display !== 'none') A.dolj(); }, 50));

// textfältet högst upp på pekskärmar (se A.textfalt) – räknas om när tangentbordet krymper vyn och spelet skalas om
function placeraUpp() {
  if (!falt.classList.contains('upp')) return;
  const r = stage.getBoundingClientRect(), vw = window.innerWidth, w = Math.min(vw - 32, 560);
  falt.style.left = Math.round((vw - w) / 2 - r.left) + 'px';
  falt.style.top = Math.round((window.visualViewport?.offsetTop || 0) + 8 - r.top) + 'px';
  falt.style.width = w + 'px'; falt.style.height = '48px'; falt.style.fontSize = '26px';
}
// ---------- skalning ----------
const pek = () => matchMedia('(pointer: coarse)').matches;   // mobil eller surfplatta
function fit() {
  dpr = window.devicePixelRatio || 1;
  // 0.13.0 (u2): hemlinjens marginal (body har padding-bottom: env(safe-area-inset-bottom)) dras av från höjden
  const nere = parseFloat(getComputedStyle(document.body).paddingBottom) || 0;
  const w = window.innerWidth, h = window.innerHeight - nere;
  const s = Math.min(w * dpr / UI.W, h * dpr / UI.CH);
  // Dator: hela steg ger knivskarpa pixlar; mellan 1,5 och 2 hellre lite ojämna pixlar än en pytteliten bild.
  // Pekskärm: fyll skärmen helt. Avrundat nedåt tappade en iPhone i Safari en sjundedel (4,65× → 4×), och
  // med 2–3 skärmpixlar per CSS-pixel syns de ojämna pixlarna inte.
  skala = pek() ? s : s >= 2 ? Math.floor(s) : s >= 1.5 ? s : Math.max(1, Math.floor(s)) || s;
  cv.width = Math.round(UI.W * skala); cv.height = Math.round(UI.CH * skala);
  cv.style.width = cv.width / dpr + 'px'; cv.style.height = cv.height / dpr + 'px';
  ctx.imageSmoothingEnabled = false;
  const stående = pek() && h > w && !A.staendeOk;
  $('#vand').classList.toggle('dold', !stående);
  if (A._falt) placeraUpp();
}
addEventListener('resize', fit);
addEventListener('orientationchange', () => setTimeout(fit, 250));
window.visualViewport?.addEventListener('resize', fit);
window.visualViewport?.addEventListener('scroll', () => { if (A._falt) placeraUpp(); });
$('#vand-anda').addEventListener('click', () => { A.staendeOk = true; fit(); });
fit();

// Helskärm vid första trycket på pekskärmar som kan det (Android, iPad). iPhone kan inte – där ger
// "Lägg till på hemskärmen" helskärm (manifest.webmanifest + apple-mobile-web-app-capable i index.html).
// I App Store-appen (Capacitor) finns window.Capacitor – där är spelet redan i helskärm och tipset om hemskärmen gäller inte.
const hemskarmsApp = matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches || navigator.standalone === true
  || !!window.Capacitor?.isNativePlatform?.();
let helskarmProvad = false;
function helskarm() {
  if (helskarmProvad || A.test || !pek() || hemskarmsApp || document.fullscreenElement || document.webkitFullscreenElement) return;
  const el = document.documentElement, f = el.requestFullscreen || el.webkitRequestFullscreen;
  if (!f) return;
  helskarmProvad = true;   // bara en gång – går man ur helskärm själv får man vara kvar utanför
  try {
    const p = f.call(el, { navigationUI: 'hide' });
    if (p && p.then) p.then(() => screen.orientation?.lock?.('landscape')?.catch(() => {})).catch(() => {});
  } catch { /* webbläsaren sa nej */ }
}
addEventListener('pointerup', helskarm, true);   // pointerup räknas som användarhandling även för fingrar
document.addEventListener('fullscreenchange', () => setTimeout(fit, 50));

// Tips på iPhone i Safari: spelet blir större utan Safaris fält. Visas högst tre gånger, försvinner av sig själv.
(() => {
  const ios = /iPhone|iPod/.test(navigator.userAgent), tips = $('#hemskarm');
  if (!tips || !ios || hemskarmsApp || A.test) return;
  let n = 0; try { n = +(localStorage.getItem('mobilfabriken.hemskarmTips') || 0); } catch { /* ingen lagring */ }
  if (n >= 3) return;
  try { localStorage.setItem('mobilfabriken.hemskarmTips', String(n + 1)); } catch { /* ingen lagring */ }
  const gom = () => tips.classList.add('dold');
  tips.classList.remove('dold'); tips.addEventListener('click', gom); setTimeout(gom, 12000);
})();

// ---------- pekare ----------
const lokal = (e) => { const r = cv.getBoundingClientRect(); return [Math.floor((e.clientX - r.left) / r.width * UI.W), Math.floor((e.clientY - r.top) / r.height * UI.CH)]; };
// scenens egna ner/flytta/upp får scenens koordinater (innehållet är förskjutet U.oy, ui.js)
const sy = (y) => y - scenOy();
cv.addEventListener('pointerdown', (e) => {
  Ljud.lasUpp(); if (A._falt) A.dolj();
  try { cv.setPointerCapture(e.pointerId); } catch { /* syntetiska eller redan släppta pekare */ }
  const [x, y] = lokal(e);
  // fingret är grövre än musen: ett tryck strax bredvid en knapp räknas som en träff
  if (e.pointerType === 'mouse') { if (UI.pekareNer(x, y, 0)) Ljud.spela('klick'); else A.scen?.ner?.(x, sy(y)); }
  else {
    // pekskärm: klicket väntar till fingret släpps (UI.pekareNerPek), så att man kan dra/skrolla från en knapp eller rad
    const r = UI.pekareNerPek(x, y, 3);
    if (r === 'vantar' || r === 'inget') A.scen?.ner?.(x, sy(y));   // inte under en spärrad ruta
  }
  e.preventDefault();
});
cv.addEventListener('pointermove', (e) => { const [x, y] = lokal(e); if (e.pointerType === 'mouse') UI.pekareFlytta(x, y); else UI.pekareFlyttaPek(x, y); A.scen?.flytta?.(x, sy(y)); });
cv.addEventListener('pointerup', (e) => { const [x, y] = lokal(e); if (e.pointerType === 'mouse') UI.pekareUpp(x, y); else if (UI.pekareUppPek(x, y)) Ljud.spela('klick'); A.scen?.upp?.(x, sy(y)); });
cv.addEventListener('pointercancel', (e) => { const [x, y] = lokal(e); UI.U.vantar = null; UI.pekareUpp(x, y); });
cv.addEventListener('pointerleave', () => { if (!UI.U.drag) { UI.U.mus.x = -1; UI.U.mus.y = -1; } });
cv.addEventListener('wheel', (e) => { const [x, y] = lokal(e); if (UI.hjul(x, y, Math.sign(e.deltaY) * 18)) e.preventDefault(); }, { passive: false });
addEventListener('keydown', (e) => {
  if (A._falt) return;
  if (A.scen?.tangent?.(e)) { e.preventDefault(); return; }
  if (!A.G || A.scenNamn === 'start') return;
  if (e.key === ' ') { A.G.fart ? A.pausa() : A.spelaTid(); A.autopausad = false; e.preventDefault(); }
  else if (['1', '2', '3', '4'].includes(e.key)) A.sattFart([1, 2, 4, 8][+e.key - 1]);
  else if (e.key === 'Escape' && A.scenNamn !== 'kontor') A.go('kontor');
});
addEventListener('pagehide', () => A.spara());
document.addEventListener('visibilitychange', () => { if (document.hidden) A.spara(); });
addEventListener('pointerdown', () => Ljud.lasUpp(), { once: true, capture: true });
Ljud.kopplaLage(() => A.G?.lage === 'konsol');   // konsolspelet har egna ljud (audio/sfx-konsol, 0.19.0)

// ---------- varje dag och varje ny version (0.10.0) ----------
// Streaken räknas när man spelar ett bolag (en gång per kalenderdag, ruta från dag 2). En ny version visar rutan
// «Nytt i spelet» en gång. Läget skickas till kompisservern (högst var 5:e minut). Testerna (?test) får inga rutor.
let dagligtT = 0;
function dagligt(A) {
  const G = A.G; if (!G) return;
  const r = raknaDag();
  if (!A.test && r.ny && r.dagar >= 2) G.ko.push({ typ: 'toast', text: $t`${r.dagar} DAGAR I RAD! GÅVAN ÄR STÖRRE I DAG`, farg: 'orange', ljud: 'eld' });
  try {
    const sett = localStorage.getItem('mobilfabriken.settVersion');
    if (sett !== VERSION) {
      const nytt = sett ? nyttSedan(sett) : [];
      if (!A.test && nytt.length) G.ko.push({ typ: 'nytt', versioner: nytt, ljud: 'nytt' });
      localStorage.setItem('mobilfabriken.settVersion', VERSION);
    }
  } catch { /* ok */ }
  // ⚡ dagens utmaning (0.14.0): en ny varje kalenderdag efter första lanseringen, inte medan guiden pågår
  const h = G.handledning, guide = !!(h && !h.klar && !h.av && h.steg > 0);
  if (!A.test && !guide) {
    const forra = G.utmaning?.datum, u = dagensUtmaning(G, datumAv());
    if (u && u.datum !== forra) { G.ko.push({ typ: 'utmaning', ny: true, ljud: 'nytt' }); globalThis.stats8?.h('utmaning_ny:' + u.typ); }
  }
  rapporteraStatus(G);
  kollaRivaler(G);   // 0.11.0: en kompis lansering syns i spelet med ljud
}

// ---------- loopen ----------
function loop(nu) {
  const dt = Math.min(0.1, (nu - senast) / 1000); senast = nu; A.t += dt; A.dt = dt;
  const G = A.G;
  // autospar var 7:e dag räknas per bolag (byter man till ett bolag med lägre dag börjar räkningen om)
  // (förra bolagets toasts, kort och mål-lappar följer inte med till nästa bolag)
  if (G !== sparatG) { sparatG = G; sparadDag = G ? G.dag : -1; A.autopausad = false; Notiser.rensa(); if (G) dagligt(A); }
  if (G && A.t - dagligtT > 60) { dagligtT = A.t; dagligt(A); }
  // autopausen gäller det som hände under en speldag. En signal från ett klick (flytt, direktbygge) har redan
  // sitt kort som stoppar tiden medan det visas – låg flaggan kvar pausade spelet tyst en dag senare.
  if (G?.flaggor.autopaus) G.flaggor.autopaus = false;
  if (G && A.tidGar()) {
    ack += dt * G.fart / DAG_SEK;
    let n = 0;
    while (ack >= 1 && n < 8) {
      dagTick(G); ack -= 1; n++;
      if (G.flaggor.autopaus) { G.flaggor.autopaus = false; A.pausa(); A.autopausad = true; ack = 0; break; }
    }
    if (G.dag - sparadDag >= 7) { sparadDag = G.dag; A.spara(); }
  } else ack = Math.min(ack, 0.99);
  if (G && A.scenNamn !== 'start') globalThis.balans8?.tick(dt);   // 📊 speltiden (bara nya spelare, se start nedan)
  if (G) {
    let i = 0;
    while (G.ko.length && i++ < 20) {
      const h = G.ko.shift();
      if (h.ljud) Ljud.spela(h.ljud); else if (Ljud.LJUD_FOR_TYP[h.typ]) Ljud.spela(Ljud.LJUD_FOR_TYP[h.typ]);
      if (!Notiser.ta(h, A)) A.handelser.push(h);
    }
    if (A.handelser.length > 60) A.handelser.splice(0, A.handelser.length - 60);
  }
  if (G && !A.test) GC.kolla(G, A.t);   // 🏆 s2: topplistorna i Game Center (bara i bygge 1.4 och senare)
  uppdateraMusik(A);   // musiken följer epoken och skärmen (js/core/musik.js)
  uppdateraMiljo(A);   // miljöslingorna under musiken, oberoende av den (js/core/miljo.js)
  UI.borja(b, A.t);
  UI.forskjut(0);
  b.fillStyle = '#0b0e1c'; b.fillRect(0, 0, UI.W, UI.CH);
  UI.forskjut(scenOy());   // scenen, handledningen och notiserna ritar i 384×216 (ui.js OY)
  try { A.scen?.rita(b, dt); } catch (e) { console.error(e); b.fillStyle = '#c9323a'; b.fillRect(0, 0, UI.W, 10); UI.text($t`FEL: ${String(e.message).toUpperCase().slice(0, 80)}`, 4, 2, 0xffffff); }
  A.mioRuta = null;   // handledningens ruta den här bildrutan (sätts i ritaHandledning)
  if (G && A.scenNamn !== 'start') ritaHandledning(A, dt);
  Notiser.rita(A, dt);
  UI.forskjut(0);
  // förra skärmens innehåll glider ut och tonar bort över den nya (toppraden och flikraden står still)
  const gf = (A.t - glid.t0) / 0.15;
  if (gf >= 0 && gf < 1 && glid.bild) {
    const top = 22, h = UI.CH - 18 - top, dx = Math.round(glid.dir * gf * gf * 48);
    b.save(); b.globalAlpha = 1 - gf; b.beginPath(); b.rect(0, top, UI.W, h); b.clip();
    b.drawImage(glid.bild, 0, top, UI.W, h, dx, top, UI.W, h); b.restore();
  }
  ctx.drawImage(buf, 0, 0, cv.width, cv.height);
  if ((Notiser.storOppen() && !Notiser.kortVisar3d()) || handledningAktiv(A)) Vy3d.blockera();   // klar-kortet visar själv telefonen i 3D
  Vy3d.slutBild(skala, dpr, scenOy());
  cv.style.cursor = UI.U.cursor;
  requestAnimationFrame(loop);
}

// ---------- start ----------
// 📊 anonym statistik (js/stats8.js → stats.8bitcat.io, 0.11.1): ett slumpat id, dagarna appen används och stegen i
// spelet. Bara i apparna (APPLAGE): Smartphone Empire = smartphone-empire, Console Empire = console-empire. Webben (båda
// lägena i samma sida) räknas inte, så att apparnas retention inte blandas. befintlig = hade bolag innan statistiken fanns.
if (APPLAGE) window.stats8?.start(APPLAGE === 'konsol' ? 'console-empire' : 'smartphone-empire', { version: VERSION, befintlig: Spara.bolagsLista().length > 0 });
// 📊 balans8 (js/balans8.js): tiden till varje mål. Bara den som är ny när mätningen börjar räknas – annars skulle ett bolag som
// redan är på mål 20 se ut att ha nått dit på några minuter. Webben och testerna räknas inte (stats8 är inte startad där).
try {
  const K = 'mobilfabriken.balans8', forra = localStorage.getItem(K) || (APPLAGE && !Spara.bolagsLista().length && !localStorage.getItem('mobilfabriken.settVersion') ? 'ny' : 'gammal');
  localStorage.setItem(K, forra); if (forra !== 'ny') window.balans8 = null;
} catch { window.balans8 = null; }
A.go('start');
requestAnimationFrame(loop);
startaAppuppdatering(A);
pushInit(A, djuplankOppna);   // notiser: påminnelser, push om nya släpp och kompisarnas lanseringar (appen 1.3)
djuplankInit(A);   // länkar från App Store-händelserna (appen) och ?lank=design (webben)
startKop(A);   // bara i appen: köp som godkänns senare och engångsköpen från Apple-kontot   // bara i App Store-appen: nya spelversioner hämtas tyst och gäller vid nästa start
window.__A = A;   // testrobotarna (tools/*.mjs) styr spelet härifrån
window.__U = UI.U;
