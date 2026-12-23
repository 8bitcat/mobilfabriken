// Det som dyker upp ovanpå scenerna: toasts (små rutor), banner (rad under HUD:en), stora kort
// (bygget klart, nytt kontor, nödlån, nyårsrapport, mål klart) och konfetti.
// Konsolspelet: en studio knackar på ('studio') och ett spel släpps ('spelslapp') – stora kort med spelet på en tv.
import { U, F, rect, ram, text, textB, panel, papper, knapp, stycke, morkna, ikon, tw, kapa, radbryt, ljusa, mixa, markera, stjarnor, matare, W, H, CH, BIG } from './ui.js';
import { kr, dec, arAv, tal } from '../sim/bas.js';
import * as Vy3d from '../telefon/vy3d.js';
import { tvTyp, tvKant, tvSkarm, tvMedGlimt } from '../scener/reklam.js';
import { spelAv, studioAv, VERKTYG } from '../data/konsol-varld.js';
import { $t } from './i18n.js';
import { butikSyns, tillButiken } from './butikslank.js';
import { taErbjudande, forbrukningFar } from './erbjudande.js';
import { pengarFor, fpFor, PRODUKTER, prisFor, kopa, startFp, startYta, startTimmar } from './kop.js';
import { LEGENDARISKA } from '../data/delar.js';
import { gataBild } from '../art/scen-art.js';
import { vdAv, lansReplik, vdPortratt, vdByst } from '../data/vd.js';
import { begarLov, avstaLov } from './pushnotis.js';
import { malLista } from '../sim/mal.js';
import { massaPris, massaBygge, massaSpel, paMassan, arkadOppen, arkadMaskiner, arkadLediga, arkadPerDag, arkadPris, ARKAD_PLATSER, startaNat, natPris, natMojlig, massaLegend, varvaLegend, legendPris, legendLon } from '../sim/konsol.js';
import { telAv, konsolTel } from '../sim/design.js';
import { visaKonsol, ritaKonsol2D } from '../konsol/konsol-vy.js';
import { hederssal } from '../sim/konsolkap2.js';
import { utmaningText, utmaningFramsteg } from '../sim/utmaning.js';
import { drawPerson, makeLook } from './people.js';

// 0.13.0 (apprapporten 17 dec: u3, u4, a1, m5, m11, m12, m14, m15, m17): lapparna ligger aldrig över det man ska trycka
// på. Varje lapp väljer den plats av några få där den skymmer minst knappar (och aldrig Mios ruta eller knappen hon pekar på),
// högst två rutor syns åt gången (resten väntar), mållappen väntar tills det stora kortet är stängt och är en rad överst
// medan guiden pågår, världshändelser väntar tills guidens nya steg har synts, och i TELEFONER samlas rutorna i en rapport.
const N = { toasts: [], vantar: [], banner: null, banners: [], stora: [], konfetti: [], mal: [], brist: null, rapport: null, vd: null };
const FARG = { gron: F.gron, rod: F.rod, bla: F.bla, lila: F.lila, guld: F.guld2, orange: F.orange };
const TOAST_W = 200, MAX_TOASTS = 2;

export function ta(h, A) {
  switch (h.typ) {
    case 'toast': N.vantar.push({ text: h.text, forklaring: h.forklaring, farg: FARG[h.farg] ?? F.bla, t: 0, projekt: h.projekt, bugg: h.bugg }); if (N.vantar.length > 8) N.vantar.shift(); break;
    case 'banner': N.banners.push({ text: h.text, farg: FARG[h.farg] ?? F.bla, t: 0 }); if (N.banners.length > 3) N.banners.shift(); break;
    // u9 (Carls val 17 dec): kortet «… ÄR KLAR!» tar bort lappen «BUGGJAKT!» för samma bygge, så att de inte säger emot varandra
    case 'stor': N.stora.push({ ...h }); if (h.knapp === 'lansera') { const bort = (t) => !(t.bugg && t.projekt === h.projekt); N.vantar = N.vantar.filter(bort); N.toasts = N.toasts.filter(bort); } break;
    case 'mal': N.mal.push({ nr: h.nr, text: h.text, belopp: h.belopp, framtid: h.framtid, av: h.av, yta: h.yta, t: 0 }); break;
    case 'nyar': N.stora.push({ typ: 'nyar', ar: h.ar }); break;
    // konsolspelet: studions förfrågan och ett spelsläpp (ett ★★★★–★★★★★-spel får konfetti)
    case 'studio': case 'avtal': case 'massa': case 'retro': case 'gala': case 'hederssal': N.stora.push({ ...h }); break;
    // pengar eller FP fattas, nödlån, 16× (0.8.0): en ruta med vägen till butiken – bara där butiken finns
    case 'nytt': case 'notislov': case 'firande': case 'utmaning': case 'startpaket': N.stora.push({ ...h }); break;
    // 👔 s4: rivalens vd (en lapp med ansiktet i taget – kommer en ny medan en syns, hoppas den över) och duellen
    case 'vd': if (!N.vd) N.vd = { ...h, t: 0, scen: A?.scenNamn }; break;
    case 'duell': case 'ko': N.stora.push({ ...h }); break;
    // 🤝 u101: en stor studio valde bort dig – ett kort med STUDIOKONTAKT högst en gång per spelår (efter guiden, bara där
    // butiken finns och ingen kontakt redan väntar), annars en röd lapp som förut
    case 'miste': { const G = A?.G, hd = G?.handledning, fri = !hd || hd.klar || hd.av;
      if (G && butikSyns() && fri && !(G.k?.kontakt > 0) && G.dag - (G.flaggor.misteKort ?? -1e9) >= 365 && forbrukningFar() && taErbjudande('studio')) { G.flaggor.misteKort = G.dag; globalThis.stats8?.h('kontakt_visad:kort'); N.stora.push({ ...h }); }
      else N.vantar.push({ text: h.text, farg: F.rod, t: 0 });
      break; }
    // rutor som kommer av sig själva: högst en per spelpass, i ordning (core/erbjudande.js). En minusmånad försöker igen en annan gång.
    case 'brist': if (h.vad === 'pengar' || h.vad === 'fp') globalThis.balans8?.valutaSlut();
      else if (!butikSyns() || !taErbjudande(h.vad)) { if (h.vad === 'manad' && A?.G) A.G.flaggor.erbjudInv = false; break; }
      if (butikSyns()) { if (!N.brist) globalThis.stats8?.h('brist_visad:' + h.vad); N.brist = { vad: h.vad, t: 0, scen: A?.scenNamn }; } break;
    case 'spelslapp': N.stora.push({ ...h }); if ((A?.G?.k?.spel.find((s) => s.id === h.spel)?.stj || 0) >= 4) konfetti(); break;
    default: return false;
  }
  senastA = A || senastA;
  if (h.konfetti) konfetti();
  return true;
}
// Under reklamfilmen (och konsolspelets lanseringsshow) väntar de stora korten: de ligger kvar i kön men ritas
// inte och stoppar varken tiden eller 3D-fönstret förrän filmen är slut.
let senastA = null;
// 0.14.0: också under telefonens show (duellen och firandet väntar tills showen är slut)
const vilar = () => !!senastA && (senastA.scenNamn === 'reklam' || senastA.scenNamn === 'show');
export function konfetti(n = 70) {
  const c = [F.guld, F.rod2, F.bla2, F.gron2, F.lila2, F.cyan, 0xffffff];
  for (let i = 0; i < n; i++) N.konfetti.push({ x: Math.random() * W, y: -Math.random() * 60, vx: (Math.random() - 0.5) * 30, vy: 20 + Math.random() * 40, c: c[i % c.length], t: 0 });
}
export const storOppen = () => N.stora.length > 0 && !vilar();
export const toastLista = () => N.toasts;
const guidenPagar = (G) => { const h = G?.handledning; return !!(h && !h.klar && !h.av && h.steg > 0); };

// ---------- var lapparna får ligga ----------
// knapparna i bilden (scenens koordinater) och Mios ruta och mål, som väger tyngst
const ror = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
const yta = (a, b) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
let HINDER = [];
function samlaHinder(A) {
  const oy = U.oy;
  HINDER = U.hits.filter((h) => (h.klick || 'av' in h) && h.w * h.h < W * 100).map((h) => ({ x: h.x, y: h.y - oy, w: h.w, h: h.h, vikt: 1 }));
  if (A.mioRuta) HINDER.push({ ...A.mioRuta, vikt: 50 });
  const m = A.mioMal && U.mark[A.mioMal];
  if (m) HINDER.push({ x: m.x - 4, y: m.y - oy - 4, w: m.w + 8, h: m.h + 8, vikt: 50 });
}
const kostnad = (r, extra = []) => [...HINDER, ...extra].reduce((s, h) => s + yta(r, h) * (h.vikt || 1), 0);
// den plats (av förslagen) som skymmer minst; vid lika vinner den första
function basta(forslag, extra) { let b = forslag[0], bk = Infinity; for (const f of forslag) { const k = kostnad(f, extra); if (k < bk) { bk = k; b = f; } } return b; }

// en ruta: rader (en eller två) och förklaringen under (mindre, grå)
function toastRader(t, bredd = TOAST_W) {
  const delar = tw(t.text) + 12 > bredd ? radbryt(t.text, bredd - 12) : [t.text];
  const rader = delar.length > 1 ? [kapa(delar[0], bredd - 12), kapa(delar.slice(1).join(' '), bredd - 12)] : [kapa(delar[0], bredd - 12)];
  const fork = t.forklaring ? radbryt(t.forklaring, bredd - 12).slice(0, 2) : [];
  const w = Math.min(bredd, Math.max(...rader.map((r) => tw(r)), ...fork.map((r) => tw(r))) + 12), h = 4 + rader.length * 7 + fork.length * 7;
  return { rader, fork, w, h };
}

let senSteg = -1, stegT = -99, senScen = '', senMio = '';
// Carls val 17 dec (rapporten a2): lappar, banner, bristruta och vd-lapp kommer en i taget med 1,5 s mellanrum, och
// ingen i samma sekund som Mio byter steg
let senastIn = -99;
const fri = () => U.t - senastIn >= 1.5 && U.t - stegT >= 1.5;
const borja = () => { senastIn = U.t; return true; };
export function rita(A, dt) {
  senastA = A;
  const G = A.G, guide = guidenPagar(G), kortUppe = N.stora.length > 0 && !vilar();
  // Mios nya steg: rutan hamnar någon annanstans, så lapparna väljer plats igen (u1: aldrig över Mios ruta)
  if (G?.handledning && G.handledning.steg !== senSteg) { senSteg = G.handledning.steg; stegT = U.t; }
  const mk = A.mioRuta ? `${A.mioRuta.x},${A.mioRuta.y},${A.mioRuta.w},${A.mioRuta.h},${A.mioMal || ''}` : '';
  if (mk !== senMio) { senMio = mk; N.toastPlats = null; if (N.brist) N.brist.plats = null; if (N.mal[0]) N.mal[0].plats = null; if (N.vd) N.vd.plats = null; if (N.rapport) N.rapport.plats = null; }
  // ny skärm (u1, u11): bristrutan och vd-lappen stängs (de hör till skärmen de kom på), de andra väljer plats igen
  if (A.scenNamn !== senScen) { senScen = A.scenNamn; N.toastPlats = null; if (N.mal[0]) N.mal[0].plats = null; }
  if (N.brist && (N.brist.scen !== A.scenNamn || A.scenNamn === 'start')) N.brist = null;
  if (N.vd && N.vd.scen !== A.scenNamn) N.vd = null;
  samlaHinder(A);
  // konfetti
  for (const k of N.konfetti) { k.t += dt; k.x += k.vx * dt; k.y += k.vy * dt; k.vx *= 0.99; rect(Math.round(k.x), Math.round(k.y), 2, 1 + (Math.floor(k.t * 8) % 2), k.c); }
  N.konfetti = N.konfetti.filter((k) => k.y < H + 4 && k.t < 6);

  // mål klart (m11: väntar tills det stora kortet är stängt). Medan guiden pågår (u3) är lappen en smal rad under
  // toppraden, annars en papperslapp där den skymmer minst.
  const m = N.mal[0], malSyns = !!m && !kortUppe;
  if (malSyns) {
    m.t += dt;
    const ut = m.t < 0.25 ? 1 - m.t / 0.25 : m.t > 3.2 ? (m.t - 3.2) / 0.3 : 0;
    if (guide) {
      const y = 15 - Math.round(ut * 12);
      rect(0, y, W, 10, F.papper); rect(0, y, 4, 10, F.guld2); rect(0, y + 10, W, 1, F.skugga);
      Vy3d.skymma({ x: 0, y, w: W, h: 11 });
      const vanster = m.framtid ? $t`FRAMTIDSMÅL ${m.nr - 28} AV ${m.av} KLART` : $t`MÅL ${m.nr} AV 28 KLART`, hoger = '+' + kr(m.belopp);
      text(vanster, 8, y + 3, 0x9e1b22); text(hoger, W - 6, y + 3, 0x2f8f46, { just: 'h' });
      text(kapa(m.text, W - 30 - tw(vanster) - tw(hoger)), 16 + tw(vanster), y + 3, F.blak);
    } else {
      const w = 210, hh = m.yta ? 32 : 26, fx = (W - w) / 2;
      const plats = m.plats || (m.plats = basta([{ x: fx, y: 168, w, h: hh }, { x: fx, y: 28, w, h: hh }, { x: 4, y: 100, w, h: hh }, { x: W - w - 4, y: 100, w, h: hh }]));
      const x = plats.x, y = plats.y + Math.round(ut * 40) * (plats.y > 100 ? 1 : -1);
      rect(x + 2, y + 2, w, hh, F.skugga); rect(x, y, w, hh, F.papper); ram(x, y, w, hh, 0xb9ad94); rect(x, y, 4, hh, F.guld2);
      Vy3d.skymma({ x, y, w: w + 2, h: hh + 2 });
      text(m.framtid ? $t`FRAMTIDSMÅL ${m.nr - 28} AV ${m.av} KLART!` : $t`MÅL ${m.nr} AV 28 KLART!`, x + 9, y + 4, 0x9e1b22); text('+' + kr(m.belopp), x + w - 6, y + 4, 0x2f8f46, { just: 'h' });
      textB(kapa(m.text, w - 14), x + 9, y + 13, F.blak);
      if (m.yta) text($t`+ FRAMTIDSYTAN ${m.yta}`, x + w - 6, y + 13 + 8, 0x7a3ad8, { just: 'h' });
    }
    if (m.t > 3.5) N.mal.shift();
  }

  // banner under toppraden (världshändelser, ny teknik). m5: medan guiden pågår väntar den tills stegets ruta har synts
  // i 4 sekunder, och den delar aldrig raden med mållappen.
  if (!N.banner && N.banners.length && !(malSyns && guide) && !(guide && U.t - stegT < 4) && !kortUppe && fri() && borja()) N.banner = N.banners.shift();
  if (N.banner && !(malSyns && guide)) {
    const b = N.banner; b.t += dt;
    const y = 15 + (b.t < 0.2 ? Math.round((b.t / 0.2 - 1) * 12) : 0);
    rect(0, y, W, 11, b.farg); rect(0, y, W, 1, ljusa(b.farg, 0.35)); rect(0, y + 11, W, 1, F.skugga);
    Vy3d.skymma({ x: 0, y, w: W, h: 12 });
    text(kapa(b.text, W - 8), W / 2, y + 3, F.text, { just: 'c' });
    if (b.t > 4.5) N.banner = null;
  }

  // rutorna. I TELEFONER (u4) samlas de i veckorapporten till vänster; annars högst två åt gången (a1), och inga nya
  // medan mållappen syns – en lapp åt gången.
  if (A.scenNamn === 'telefoner' && G && !kortUppe) {
    while (N.vantar.length) { const t = N.vantar.shift(); if (!N.rapport) N.rapport = { rader: [], t: 0 }; N.rapport.rader.push(t); N.rapport.t = 0; if (N.rapport.rader.length > 5) N.rapport.rader.shift(); }
  }
  if (N.rapport && A.scenNamn === 'telefoner') rapport(A, dt);
  else if (N.rapport && A.scenNamn !== 'telefoner') N.rapport = null;
  while (N.toasts.length < MAX_TOASTS && N.vantar.length && !malSyns && !kortUppe && fri() && borja()) N.toasts.push(N.vantar.shift());
  if (N.toasts.length) {
    const mat = N.toasts.map((t) => toastRader(t)), hojd = mat.reduce((s, r) => s + r.h + 2, 0), bw = Math.max(...mat.map((r) => r.w));
    // platsen bestäms när rutorna kommer och ligger kvar tills de är borta (de hoppar inte runt)
    if (!N.toastPlats || N.toastPlats.n !== N.toasts.length) {
      const f = [{ x: W - bw - 4, y: 28, w: bw, h: hojd }, { x: 4, y: 28, w: bw, h: hojd }, { x: W - bw - 4, y: 200 - hojd, w: bw, h: hojd }, { x: 4, y: 200 - hojd, w: bw, h: hojd }];
      N.toastPlats = { ...basta(f), n: N.toasts.length };
    }
    const P = N.toastPlats, hoger = P.x > W / 2, ivagen = HINDER.some((h) => h.vikt >= 50 && ror(P, h));   // u1: aldrig över Mio
    let ty = P.y;
    if (!ivagen) N.toasts.forEach((t, i) => {
      t.t += dt;
      const { rader, fork, w, h } = mat[i];
      const in_ = t.t < 0.15 ? Math.round((1 - t.t / 0.15) * 30) : 0;
      const x = hoger ? W - w - 4 + in_ : 4 - in_;
      panel(x, ty, w, h, { fyll: F.panel2, block: false }); rect(x, ty, 2, h, t.farg);
      Vy3d.skymma({ x, y: ty, w: w + 2, h: h + 2 });
      rader.forEach((r, j) => text(r, x + 6, ty + 3 + j * 7, F.text));
      fork.forEach((r, j) => text(r, x + 6, ty + 3 + (rader.length + j) * 7, F.dim));
      ty += h + 2;
    });
    N.toasts = N.toasts.filter((t) => t.t < (t.forklaring ? 5.5 : 3.2));
    if (!N.toasts.length) N.toastPlats = null;
  }

  // 👔 vd-lappen: ansiktet, namnet och repliken – där den skymmer minst, 5 sekunder (inte under shower och filmer)
  const v = N.vd;
  if (v && !kortUppe && !vilar() && !guide && (v.syns || (fri() && borja() && (v.syns = true)))) {
    v.t += dt;
    const V = vdAv(v.id), namn = V.namn ? $t`${V.namn}, VD ${v.bolag}` : v.bolag, rep = '«' + lansReplik(v.id, v.gen) + '»';
    const w = Math.min(W - 8, Math.max(tw(namn), tw(rep), tw(v.modell + ' · ' + dec(v.betyg) + '/10')) + 36), hh = 28;
    const plats = v.plats || (v.plats = basta([{ x: 4, y: 28, w, h: hh }, { x: W - w - 4, y: 28, w, h: hh }, { x: 4, y: 116, w, h: hh }, { x: W - w - 4, y: 116, w, h: hh }]));
    const ut = v.t < 0.2 ? Math.round((1 - v.t / 0.2) * 20) : 0, x = plats.x + (plats.x < W / 2 ? -ut : ut), y = plats.y;
    panel(x, y, w, hh, { fyll: F.panel2, block: false }); rect(x, y, 2, hh, F.rod2);
    Vy3d.skymma({ x, y, w: w + 2, h: hh + 2 });
    vdByst(U.ctx, v.id, x + 5, y + 2);
    text(kapa(namn, w - 34), x + 30, y + 3, F.rod2); text(kapa(rep, w - 34), x + 30, y + 11, F.text);
    text(kapa(v.modell + ' · ' + dec(v.betyg) + '/10', w - 34), x + 30, y + 19, F.dim);
    if (v.t > 5) N.vd = null;
  }
  // bristrutan (m17): där den skymmer minst – ovanför panelen i kontoret, inte över LANSERA. Räknar bara när inget stort
  // kort står uppe.
  const b = N.brist;
  if (b && !b.syns && !kortUppe && fri() && borja()) b.syns = true;
  if (b && b.syns) {
    if (!N.stora.length) b.t += dt;
    // p4 (0.14.0): 'manad' (första månaden med minus) och 'show' (efter showen) nämner köpet och vad det ger just nu
    const konsol = G?.lage === 'konsol';
    const rubrik = { pengar: $t('BEHÖVER BOLAGET PENGAR?'), lan: $t('HELLRE EN INVESTERARE ÄN LÅN?'), fp: $t('BEHÖVER LABBET FORSKNINGSPOÄNG?'), fart: $t('16× FART MED SUPPORTER'),
      manad: G ? $t`MINUS DEN HÄR MÅNADEN? INVESTERARE +${kr(pengarFor(G, PRODUKTER[0]), true)}` : '',
      show: G ? (konsol ? $t`NÄSTA KONSOL BÄTTRE? FORSKNINGSPAKET +${fpFor(G)} FP` : $t`NÄSTA TELEFON BÄTTRE? FORSKNINGSPAKET +${fpFor(G)} FP`) : '' }[b.vad] || $t('BUTIKEN');
    const w = Math.min(W - 8, Math.max(168, tw(rubrik) + 72)), hh = 16, tid = b.vad === 'manad' || b.vad === 'show' ? 11 : 7;
    // u1: Supporter-rutan är en lapp under fartknappen (den sitter uppe till höger i toppraden)
    const lappar = [{ x: W - w - 4, y: 184, w, h: hh }, { x: W - w - 4, y: 146, w, h: hh }, { x: 4, y: 146, w, h: hh }, { x: W - w - 4, y: 28, w, h: hh }, { x: 4, y: 28, w, h: hh }];
    const plats = b.plats || (b.plats = b.vad === 'fart' ? basta([{ x: W - w - 4, y: 16, w, h: hh }, ...lappar]) : basta(lappar));
    const { x, y } = plats;
    // aldrig över Mios ruta eller knappen hon pekar på: då väntar lappen (och tiden för den står still)
    if (HINDER.some((h) => h.vikt >= 50 && ror(plats, h))) { if (!N.stora.length) b.t -= dt; }
    else {
    panel(x, y, w, hh, { fyll: F.panel2, block: false }); rect(x, y, 2, hh, F.guld);
    Vy3d.skymma({ x, y, w: w + 2, h: hh + 2 });
    text(kapa(rubrik, w - 66), x + 6, y + 6, F.text);
    knapp(x + w - 56, y + 3, 52, 10, $t('BUTIKEN'), { stil: 'guld', klick: () => { const vad = { manad: 'pengar', show: 'fp' }[b.vad] || b.vad; N.brist = null; tillButiken(A, vad); }, namn: 'brist-butik' });
    if (b.vad === 'fart' && y === 16) rect(310, 14, 6, 2, F.guld);   // pilen upp mot fartknappen
    }
    if (b.t > tid) N.brist = null;
  }
  // stora kort (ett i taget, tiden står still medan de visas)
  egen3d = false;   // sätts av klar-kortet när det själv visar telefonen i 3D
  const s = N.stora[0]; if (!s || vilar()) return;
  // m101: studiokortet väntar tills veckorapporten i KONSOLER är stängd – ett kort i taget
  // (bara när raden syns och guiden är klar – annars kunde kortet vänta på en rapport som själv väntar på Mio)
  if (s.typ === 'studio' && N.rapport?.syns && A.scenNamn === 'telefoner' && !guidenPagar(A.G)) return;
  morkna(0, -U.oy, W, CH, 0.55);
  hitBlock();
  if (s.typ === 'nyar') return nyarsKort(A, s);
  if (s.typ === 'mal') return malKort(A, s);
  if (s.typ === 'studio') return studioKort(A, s);
  if (s.typ === 'spelslapp') return slappKort(A, s);
  if (s.typ === 'avtal') return avtalKort(A, s, dt);
  if (s.typ === 'massa') return massaKort(A, s);
  if (s.typ === 'retro') return retroKort(A, s);
  if (s.typ === 'nytt') return nyttKort(A, s);
  if (s.typ === 'notislov') return lovKort(A, s);
  if (s.typ === 'firande') return firandeKort(A, s);
  if (s.typ === 'utmaning') return utmaningKort(A, s);
  if (s.typ === 'startpaket') return startKort(A, s);
  if (s.typ === 'duell') return duellKort(A, s);
  if (s.typ === 'miste') return misteKort(A, s);
  if (s.typ === 'gala') return galaKort(A, s);
  if (s.typ === 'hederssal') return hederssalKort(A, s);
  if (s.typ === 'ko') return koKort(A, s);
  if (s.knapp === 'lansera' && A.G?.projekt.some((p) => p.id === s.projekt)) return klarKort(A, s, dt);
  const w = 220, rader = radbryt(s.text || '', w - 20), h = 44 + rader.length * 7;
  const x = (W - w) / 2, y = Math.round((H - h) / 2);   // hela bildpunkter, annars tappar texten rader
  panel(x, y, w, h, { fyll: F.panel });
  textB(s.rubrik || '', W / 2, y + 8, F.guld, { just: 'c' });
  rader.forEach((r, i) => text(r, W / 2, y + 20 + i * 7, F.dim, { just: 'c' }));
  const by = y + h - 16;
  if (s.knapp === 'lansera') {
    knapp(x + 10, by, 96, 11, $t('SENARE'), { stil: 'morkt', klick: () => stang(A), namn: 'stor-senare' });
    knapp(x + w - 106, by, 96, 11, $t('TILL LANSERINGEN'), { stil: 'gron', klick: () => { stang(A); A.go('lansering', { projekt: s.projekt }); }, namn: 'stor-lansera' });
  } else if (s.knapp === 'nat') {   // 🌐 s104: starta nättjänsten direkt från kortet (eller senare i KONSOLER)
    knapp(x + 10, by, 80, 11, $t('SENARE'), { stil: 'morkt', klick: () => stang(A), namn: 'stor-ok' });
    const G = A.G, kan = natMojlig(G) && G.bolag.kassa >= natPris(G);
    knapp(x + w - 120, by, 110, 11, $t`STARTA · ${kr(natPris(G), true)}`, { stil: 'gron', av: !kan, klick: () => { const r = startaNat(G); if (r.ok) { A.ljud('mynt'); konfetti(30); stang(A); } else A.ljud('fel'); }, namn: 'stor-nat' });
  } else if (s.knapp === 'museet') {   // u103: RETROVÅGEN! leder till museet, där minin görs
    knapp(x + 10, by, 80, 11, $t('OK'), { stil: 'morkt', klick: () => stang(A), namn: 'stor-ok' });
    knapp(x + w - 106, by, 96, 11, $t('TILL MUSEET'), { stil: 'guld', klick: () => { stang(A); A.go('telefoner', { lage: 'museum' }); }, namn: 'stor-museet' });
  } else knapp(x + w / 2 - 40, by, 80, 11, $t('OK'), { stil: 'bla', klick: () => stang(A), namn: 'stor-ok' });
}
// NYTT I SPELET (0.10.0): versionernas rader, nyast först (js/data/nytt.js)
function nyttKort(A, s) {
  const w = 268, rader = s.versioner.flatMap((v) => [{ r: v.rubrik, v: v.v }, ...v.rader.flatMap((t) => radbryt(t, w - 30).map((x, i) => ({ t: x, forsta: i === 0 })))]);
  const h = 40 + rader.length * 8, x = (W - w) / 2, y = Math.max(16, (H - h) / 2);
  panel(x, y, w, h, { fyll: F.panel }); rect(x, y, w, 2, F.guld);
  textB($t('NYTT I SPELET'), W / 2, y + 7, F.guld, { just: 'c' });
  let ry = y + 22;
  for (const r of rader) {
    if (r.r) { text(r.r, x + 10, ry, F.text); text(r.v, x + w - 10, ry, F.dim2, { just: 'h' }); }
    else { if (r.forsta) rect(x + 12, ry + 2, 2, 2, F.gron2); text(r.t, x + 18, ry, F.dim); }
    ry += 8;
  }
  knapp(x + w / 2 - 40, y + h - 15, 80, 11, $t('KUL!'), { stil: 'gron', klick: () => stang(A), namn: 'nytt-ok' });
}
// TELEFONEN KLAR (0.13.0, apprapporten m11/a7): kortet växer in med telefonen i 3D och ett ljus bakom, i stället för
// att bara dyka upp. Mållappen väntar tills kortet är stängt (rita: malSyns).
let egen3d = false;
export const kortVisar3d = () => egen3d && storOppen();
function klarKort(A, s, dt) {
  const G = A.G, pr = G.projekt.find((p) => p.id === s.projekt), konsol = pr.design.linje === 'konsol';
  s.t = (s.t || 0) + dt;
  const w = 268, rader = radbryt(s.text || '', w - 104), h = Math.max(92, 48 + rader.length * 7), x = (W - w) / 2, y = Math.round((H - h) / 2);
  const pop = Math.min(1, s.t / 0.3), k = pop < 1 ? 0.6 + 0.4 * (1 - Math.pow(1 - pop, 3)) + Math.sin(pop * Math.PI) * 0.06 : 1;
  const ctx = U.ctx; ctx.save(); ctx.translate(W / 2, y + h / 2); ctx.scale(k, k); ctx.translate(-W / 2, -(y + h / 2));
  panel(x, y, w, h, { fyll: F.panel, kant: F.guld2 }); rect(x, y, w, 2, F.guld);
  // ljuset bakom telefonen: strålar som vrider sig sakta
  const cx = x + 46, cy = y + h / 2;
  rect(x + 4, y + 4, 84, h - 8, 0x10142a);
  for (let i = 0; i < 10; i++) {
    const v = U.t * 0.6 + i * Math.PI / 5, c = i % 2 ? 0x2a2a58 : 0x3a3466;
    for (let r = 10; r < 40; r += 2) { const px = Math.round(cx + Math.cos(v) * r), py = Math.round(cy + Math.sin(v) * r * 0.9); if (px > x + 4 && px < x + 87 && py > y + 4 && py < y + h - 5) rect(px, py, 2, 2, c); }
  }
  ctx.fillStyle = 'rgba(255,210,63,0.10)'; ctx.fillRect(cx - 22, cy - 26, 44, 52);
  ctx.restore();
  // 3D-telefonen (eller konsolen) när kortet har vuxit klart; under tiden pixelvarianten
  // Carls val 17 dec (rapporten a2): konsolen syns också, i 3D som i designern (förut var rutan tom i Console Empire)
  egen3d = pop >= 1;
  const pixel = pop < 1 || A.G.installningar.telefon === 'pixel';
  if (!konsol) Vy3d.visa({ x: x + 6, y: y + 6, w: 80, h: h - 12 }, telAv(pr.design), { vy: 'auto', spin: U.t * 0.9, pitch: 0.15, pixel, ctx: U.ctx });
  else visaKonsol({ x: x + 6, y: y + 6, w: 80, h: h - 12 }, pr.design, { vy: 'auto', spin: U.t * 0.9, pitch: 0.3, pixel, ctx: U.ctx });
  if (pop < 1) return;
  const tx = x + 96;
  textB(kapa(s.rubrik || '', w - 104, BIG), tx, y + 9, F.guld);
  rader.forEach((r, i) => text(r, tx, y + 22 + i * 7, F.dim));
  const by = y + h - 18;
  knapp(tx, by, 76, 13, $t('SENARE'), { stil: 'morkt', klick: () => { egen3d = false; stang(A); }, namn: 'stor-senare' });
  knapp(x + w - 88, by, 82, 13, $t('TILL LANSERINGEN'), { stil: 'gron', klick: () => { egen3d = false; stang(A); A.go('lansering', { projekt: s.projekt }); }, namn: 'stor-lansera' });
}
// GUIDEN KLAR (0.13.0, apprapporten m16): «Din första telefon är ute!» med betyget, sålda och de tre nästa målen
// Console Empire (Carls val 17 dec, rapporten m20): «Din första konsol är ute!» och första avtalet med en studio
function firandeKort(A) {
  const G = A.G, p = G.produkter[0], mal = malLista(G).filter((m) => !G.mal.klara.includes(m.nr)).slice(0, 3);
  const konsol = G.lage === 'konsol', avtal = konsol ? G.k?.spel.find((s) => !s.egen) : null, ay = avtal ? 10 : 0;
  const w = 250, h = 74 + ay + mal.length * 9, x = (W - w) / 2, y = Math.round((H - h) / 2);
  panel(x, y, w, h, { fyll: F.panel, kant: F.guld2 }); rect(x, y, w, 2, F.guld);
  textB(konsol ? $t('DIN FÖRSTA KONSOL ÄR UTE!') : $t('DIN FÖRSTA TELEFON ÄR UTE!'), W / 2, y + 7, F.guld, { just: 'c' });
  if (p) {
    text(kapa(p.namn, w - 20), W / 2, y + 19, F.text, { just: 'c' });
    const rx = x + w / 2;
    text($t('BETYG'), rx - 50, y + 28, F.dim, { just: 'c' }); textB(dec(p.betyg, 1), rx - 50, y + 35, F.guld, { just: 'c' });
    text($t('SÅLDA'), rx + 50, y + 28, F.dim, { just: 'c' }); textB(String(p.salda || 0), rx + 50, y + 35, F.gron2, { just: 'c' });
  }
  if (avtal) {
    const et = $t('FÖRSTA AVTALET'), ew = tw(et);
    text(et, x + 12, y + 47, F.lila2);
    text(kapa(`${$t(avtal.titel)} · ${$t(studioAv(avtal.studio)?.namn || '')}`, w - 30 - ew), x + 18 + ew, y + 47, F.text);
  }
  text($t('NÄSTA MÅL'), x + 12, y + 47 + ay, F.bla2);
  mal.forEach((m, i) => { const yy = y + 55 + ay + i * 9; rect(x + 12, yy + 1, 3, 3, F.guld2); text(kapa($t(m.text), w - 90), x + 19, yy, F.text); text('+' + kr(m.belopp), x + w - 12, yy, F.gron2, { just: 'h' }); });
  knapp(x + w / 2 - 40, y + h - 15, 80, 12, $t('KÖR!'), { stil: 'gron', klick: () => stang(A), namn: 'stor-ok' });
}
// ⚡ DAGENS UTMANING (0.14.0, s1): ny för dagen, öppnad från kontorets knapp, eller klar (med konfetti)
function utmaningKort(A, s) {
  const G = A.G, u = G?.utmaning; if (!u) return stang(A);
  const klar = !!u.klar, w = 236, rader = radbryt(utmaningText(G, u), w - 24), [nu, av] = utmaningFramsteg(G, u), raknad = av > 1;
  const h = 70 + rader.length * 8 + (raknad ? 10 : 0), x = (W - w) / 2, y = Math.round((H - h) / 2);
  panel(x, y, w, h, { fyll: F.panel, kant: klar ? F.gron2 : F.guld2 }); rect(x, y, w, 2, klar ? F.gron2 : F.guld);
  ikon('blixt', x + 10, y + 7, F.guld);
  textB(klar ? $t('UTMANINGEN KLAR!') : $t('DAGENS UTMANING'), W / 2, y + 7, klar ? F.gron2 : F.guld, { just: 'c' });
  rader.forEach((r, i) => text(r, W / 2, y + 21 + i * 8, F.text, { just: 'c' }));
  let yy = y + 22 + rader.length * 8;
  if (raknad) { matare(x + 30, yy + 1, w - 90, 4, nu / av, klar ? F.gron : F.guld2); text($t`${tal(nu)} AV ${tal(av)}`, x + w - 54, yy, F.dim); yy += 10; }
  text($t('BELÖNING'), W / 2, yy + 2, F.dim, { just: 'c' });
  const b1 = kr(u.belopp), b2 = $t`+${u.fp} FP`, bw = tw(b1, BIG) + 10 + tw(b2, BIG);
  textB(b1, W / 2 - bw / 2, yy + 10, F.gron2); textB(b2, W / 2 - bw / 2 + tw(b1, BIG) + 10, yy + 10, F.bla2);
  text(klar ? $t('I MORGON KOMMER EN NY UTMANING') : $t('EN NY UTMANING VARJE DAG'), W / 2, y + h - 27, F.dim2, { just: 'c' });
  knapp(x + w / 2 - 40, y + h - 16, 80, 12, klar ? $t('HURRA!') : $t('KÖR!'), { stil: 'gron', klick: () => stang(A), namn: 'utmaning-ok' });
}
// 👔 DUELLEN (0.14.0, s4): din telefon mot rivalens, betygen, vem som vann och vad vd:n säger
function duellKort(A, s) {
  const G = A.G, V = vdAv(s.id), w = 268, h = 124,   /* u106: OK en rad högre */ x = (W - w) / 2, y = Math.round((H - h) / 2);
  panel(x, y, w, h, { fyll: F.panel, kant: s.vinst ? F.guld : F.rod2 }); rect(x, y, w, 2, s.vinst ? F.guld : F.rod2);
  textB($t('DUELL!'), W / 2, y + 6, F.guld, { just: 'c' });
  text($t('SAMMA VECKA, SAMMA KUNDER'), W / 2, y + 17, F.dim, { just: 'c' });
  // a102: betygen räknas upp sida vid sida som i showen (1,2 s), MOT blinkar under tiden, sedan växer vinnarens siffra
  // och förloraren skakar lite. Utslaget och repliken kommer när siffrorna står still.
  if (s.t0 == null) s.t0 = U.t;
  const t = U.t - s.t0, upp = Math.min(1, t / 1.2), e = 1 - Math.pow(1 - upp, 3), klart = t >= 1.2;
  const vaxt = klart ? (t < 1.4 ? 4 : 3) : 2, skak = klart && t < 1.7 ? Math.round(Math.sin(t * 50) * 2) : 0;
  const tal1 = Math.round(s.duBetyg * e * 10) / 10, tal2 = Math.round(s.deras * e * 10) / 10;
  // vänster: du
  const vx = x + 14, hx = x + w - 14;
  text(kapa(G?.bolag.namn || '', 100), vx, y + 30, F.bla2); text(kapa(s.du, 100), vx, y + 38, F.text);
  textB(dec(tal1), vx + (klart && !s.vinst ? skak : 0), y + 50 - (klart && s.vinst ? (vaxt - 2) * 4 : 0), klart ? (s.vinst ? F.gron2 : F.dim) : F.text, { F: BIG, k: klart && s.vinst ? vaxt : 2 });
  textB($t('MOT'), W / 2, y + 48, !klart && Math.floor(t * 6) % 2 ? F.guld : F.rod2, { just: 'c' });
  // höger: rivalen med vd:ns ansikte
  const bild = vdPortratt(s.id); if (bild) { rect(hx - 41, y + 27, 42, 50, F.panel3); U.ctx.drawImage(bild, 0, 0, 80, 96, hx - 40, y + 28, 40, 48); }
  text(kapa(s.bolag, 90), hx - 46, y + 30, F.rod2, { just: 'h' }); text(kapa(s.modell, 90), hx - 46, y + 38, F.text, { just: 'h' });
  textB(dec(tal2), hx - 46 + (klart && s.vinst ? skak : 0), y + 50 - (klart && !s.vinst ? (vaxt - 2) * 4 : 0), klart ? (s.vinst ? F.dim : F.gron2) : F.text, { F: BIG, k: klart && !s.vinst ? vaxt : 2, just: 'h' });
  if (V.namn) text(V.namn, hx - 20, y + 79, F.dim2, { just: 'c' });
  if (!klart) { knapp(x + w / 2 - 45, y + h - 20, 90, 16, $t('OK'), { stil: s.vinst ? 'gron' : 'bla', klick: () => stang(A), namn: 'duell-ok' }); return; }
  text(s.vinst ? (s.konsol ? $t('DU VANN! KONSOLEN FÅR EXTRA SURR.') : $t('DU VANN! TELEFONEN FÅR EXTRA SURR.')) : $t`${s.bolag} VANN DEN HÄR GÅNGEN.`, W / 2, y + 88, s.vinst ? F.gron2 : F.rod2, { just: 'c' });
  text(kapa('«' + (s.vinst ? V.forlust : V.vinst) + '»', w - 20), W / 2, y + 97, F.dim, { just: 'c' });
  knapp(x + w / 2 - 45, y + h - 20, 90, 16, $t('OK'), { stil: s.vinst ? 'gron' : 'bla', klick: () => stang(A), namn: 'duell-ok' });
}
// 🏬 KÖN UTANFÖR BUTIKEN (0.14.0, s6): lanseringen med en egen butik – folk köar till dörren och går in en i taget
const KO_RNG = (n) => () => { n = (n * 16807) % 2147483647; return n / 2147483647; };
function koKort(A, s) {
  const w = 300, h = 132, x = (W - w) / 2, y = Math.round((H - h) / 2), tom = !s.antal;
  panel(x, y, w, h, { fyll: F.panel, kant: tom ? F.orange : F.guld2 }); rect(x, y, w, 2, tom ? F.orange : F.guld);
  textB(tom ? $t('INGA TELEFONER I BUTIKEN!') : $t('KÖ UTANFÖR BUTIKEN!'), W / 2, y + 6, tom ? F.orange2 : F.guld, { just: 'c' });
  text(kapa(`${s.bolag} · ${s.stad}`, w - 20), W / 2, y + 17, F.dim, { just: 'c' });
  // gatan i kvällsljus
  const gx = x + 8, gy = y + 26, gw = w - 16, gh = 72;
  U.ctx.drawImage(gataBild(s.lage, tom), gx, gy);
  const bx = gx + gw - 96, bw = 92, dw = 20, dx = bx + bw - 30;
  text(kapa(s.bolag, bw - 12), bx + bw / 2, gy + 9, tom ? F.dim : F.guld, { just: 'c' });
  // kön: högst nio syns, alla flyttar fram ett steg i taget och den första går in genom dörren
  if (!tom) {
    s.looks ||= Array.from({ length: 10 }, (_, i) => makeLook(KO_RNG(4711 + i * 97)));
    const steg = 16, fas2 = (U.t * 0.6) % 1, gang = fas2 < 0.35, off = gang ? Math.round(steg * fas2 / 0.35) : steg, forsta = Math.floor(U.t * 0.6);
    const synliga = Math.min(9, s.antal), fot = gy + gh - 5;
    for (let i = synliga - 1; i >= 0; i--) {
      const px = dx + 4 - (i + 1) * steg + (gang ? off : 0);
      if (px < gx + 6) continue;
      const L = s.looks[(forsta + i) % s.looks.length], frame = gang ? (Math.floor(U.t * 10 + i) % 2 ? 1 : 2) : (i % 3 === 0 && Math.sin(U.t * 2 + i) > 0.7 ? 4 : 0);
      drawPerson(U.ctx, px, fot, L, 'right', frame);
    }
    if (s.antal > synliga) text($t`+${tal(s.antal - synliga)}`, gx + 5, gy + 5, F.text);
  }
  const rad = tom ? $t('LEVERANTÖREN ÄR SEN. KÖN FICK GÅ HEM.') : $t`${tal(s.antal)} VÄNTAR PÅ ${s.modell}`;
  text(kapa(rad, w - 20), W / 2, y + h - 30, tom ? F.orange2 : F.text, { just: 'c' });
  knapp(x + w / 2 - 40, y + h - 16, 80, 12, $t('OK'), { stil: tom ? 'bla' : 'gron', klick: () => stang(A), namn: 'ko-ok' });
}
// 🎁 STARTPAKET (0.14.0, p5): erbjudandet efter första showen, en gång. Köpet går direkt från kortet (Apples köpruta).
function startKort(A, s) {
  const G = A.G, p = PRODUKTER.find((x) => x.id === 'startpaket'); if (!G || !p) return stang(A);
  const w = 252, h = 104, x = (W - w) / 2, y = Math.round((H - h) / 2);
  panel(x, y, w, h, { fyll: F.panel, kant: F.guld }); rect(x, y, w, 2, F.guld);
  ikon('gava', x + 10, y + 7, F.guld);
  textB($t('STARTPAKET'), W / 2, y + 7, F.guld, { just: 'c' });
  text($t`ETT ERBJUDANDE – BARA I ${startTimmar()} TIMMAR`, W / 2, y + 19, F.dim, { just: 'c' });
  const yta = LEGENDARISKA.find((l) => l.id === startYta(G));
  const rader = [['pengar', '+' + kr(pengarFor(G, p), true), F.gron2], ['fp', $t`+${startFp(G)} FP`, F.bla2], ['stjarna', yta ? $t`YTAN ${yta.namn}` : $t('GULDYTAN'), F.guld]];
  const kw = 74;
  rader.forEach(([ik, t, c], i) => {
    const kx = x + 12 + i * (kw + 4), ky = y + 30;
    rect(kx, ky, kw, 30, F.panel2); ram(kx, ky, kw, 30, mixaKant(c));
    ikon(ik, kx + kw / 2 - 4, ky + 4, c);
    text(kapa(t, kw - 6), kx + kw / 2, ky + 18, c, { just: 'c' });
  });
  if (s.besked) text(kapa(s.besked, w - 20), W / 2, y + 66, s.ok ? F.gron2 : F.rod2, { just: 'c' });
  const pris = prisFor(p) || (s.upptagen ? '' : '29 KR');
  knapp(x + 12, y + h - 30, 96, 20, $t('NEJ TACK'), { stil: 'morkt', av: !!s.upptagen, klick: () => stang(A), namn: 'start-nej' });
  knapp(x + w - 124, y + h - 30, 112, 20, s.upptagen ? $t('KÖPER …') : s.ok ? $t('OK') : $t`KÖP · ${pris}`, { stil: 'gron', av: !!s.upptagen, namn: 'start-kop', klick: async () => {
    if (s.ok) return stang(A);
    s.upptagen = true; const r = await kopa(A, p); s.upptagen = false; s.besked = r.text; s.ok = !!r.ok;
    if (r.ok) { A.ljud('mynt'); konfetti(60); }
  } });
}
const mixaKant = (c) => mixa(c, F.panel, 0.45);
// frågan om notiser (en gång, efter första lanseringen) – spelets ruta först, sedan iOS egen fråga
function lovKort(A) {
  const w = 240, text1 = $t('VI PÅMINNER OM DIN STREAK OCH DAGENS GÅVA, BERÄTTAR NÄR EN KOMPIS LANSERAR OCH NÄR DET FINNS NYTT I SPELET. INGEN REKLAM.');
  const rader = radbryt(text1, w - 20), h = 46 + rader.length * 7, x = (W - w) / 2, y = Math.round((H - h) / 2);
  panel(x, y, w, h, { fyll: F.panel }); rect(x, y, w, 2, F.orange2);
  ikon('eld', x + 10, y + 8, F.orange2); textB($t('VILL DU HA NOTISER?'), W / 2, y + 7, F.guld, { just: 'c' });
  rader.forEach((r, i) => text(r, W / 2, y + 21 + i * 7, F.dim, { just: 'c' }));
  const by = y + h - 16;
  knapp(x + 10, by, 96, 11, $t('NEJ TACK'), { stil: 'morkt', klick: () => { avstaLov(); stang(A); }, namn: 'lov-nej' });
  knapp(x + w - 106, by, 96, 11, $t('JA, GÄRNA'), { stil: 'gron', klick: () => { stang(A); begarLov(); }, namn: 'lov-ja' });
}
function hitBlock() { U.hits.push({ x: 0, y: 0, w: W, h: CH, block: true }); }   // hela ritytan (ui.js CH)
// kortet stängs. Pausade loopen spelet för att något hände (autopaus, A.autopausad i main.js) går tiden
// igen när sista kortet är läst – annars står spelet tyst stilla efter OK och barnet förstår inte varför.
// Har barnet själv pausat eller bytt fart sedan dess rörs tiden inte.
function stang(A) {
  N.stora.shift(); A.ljud('klick');
  if (!N.stora.length && A.autopausad) { A.autopausad = false; A.spelaTid(); }
}
function malKort(A, s) {
  const w = 190, h = 74, x = (W - w) / 2, y = (H - h) / 2 - 6;
  papper(x, y, w, h);
  text(s.rubrik, W / 2, y + 7, 0x9e1b22, { just: 'c' });
  stycke(s.text, x + 12, y + 18, w - 24, F.blak, { F: BIG, just: undefined });
  text($t('BELÖNING'), x + 12, y + 46, 0x7a7470); textB(kr(s.belopp), x + 12, y + 53, 0x2f8f46);
  knapp(x + w - 62, y + h - 18, 52, 12, $t('HURRA!'), { stil: 'gron', klick: () => stang(A) });
}
// ---------- konsolspelet ----------
const konsolNamn = (G, id) => G.produkter.find((p) => p.id === id)?.namn || G.projekt.find((p) => p.id === id)?.design.namn || $t('DIN KONSOL');
// spelet på en liten tv (tv:n följer eran) i rutan (x, y, 86 × 66)
function kortTv(A, x, y, id, titel, studio) {
  const typ = tvTyp(arAv(A.G.dag)), k = tvKant(typ), s = tvSkarm(typ, typ === 'platt' ? 72 : 64);
  const sx = x + Math.floor((86 - (s.w + k.l + k.r)) / 2) + k.l, sy = y + Math.floor((66 - (s.h + k.t + k.b + k.fot)) / 2) + k.t;
  tvMedGlimt(typ, sx, sy, s.w, s.h, id, titel, studio, U.t);
}
// titeln stort om den ryms, annars i det lilla typsnittet
const titelRad = (s, x, y, w, c = F.text) => { if (tw(s, BIG) <= w) textB(s, x, y, c); else text(kapa(s, w), x, y + 1, c); };
// alla kort av en sort stängs på en gång (SE FÖRFRÅGAN visar alla förfrågningar i STUDIOS)
function stangTyp(A, typ) {
  N.stora = N.stora.filter((x) => x.typ !== typ); A.ljud('klick');
  if (!N.stora.length && A.autopausad) { A.autopausad = false; A.spelaTid(); }
}
// En studio knackar på: spelet på tv:n, studion, konsolen och utvecklingskitet. SE FÖRFRÅGAN → STUDIOS.
// SENARE stänger kortet (det heter också stor-ok: robotarna stänger alla kort med den).
function studioKort(A, s) {
  const G = A.G, f = G.k?.forfragningar.find((x) => x.id === s.forfragan), sp = f && spelAv(f.spel);
  const w = 272, h = sp ? 112 : 44 + radbryt(s.text || '', w - 20).length * 7, x = (W - w) / 2, y = Math.round((H - h) / 2);
  panel(x, y, w, h, { fyll: F.panel, kant: F.lila2 });
  textB(kapa(s.rubrik || $t('EN STUDIO KNACKAR PÅ!'), w - 16, BIG), W / 2, y + 7, F.guld, { just: 'c' });
  if (sp) {
    const st = studioAv(sp.studio), ix = x + 100, iw = w - 108, dagar = Math.max(0, f.slutDag - G.dag);
    const titel = sp.titel, stNamn = st.namn;
    kortTv(A, x + 8, y + 20, sp.id, titel, stNamn);
    titelRad(titel, ix, y + 22, iw);
    stjarnor(ix, y + 32, sp.stj); text(kapa(stNamn, iw - 40), ix + 40, y + 33, F.lila2);
    text(f.lanseringsspel ? $t('VILL GÖRA ETT LANSERINGSSPEL TILL') : $t('VILL GÖRA SPELET TILL'), ix, y + 43, F.dim);
    text(kapa(konsolNamn(G, f.konsol), iw), ix, y + 51, F.text);
    text($t('UTVECKLINGSKIT'), ix, y + 62, F.dim); text('+' + kr(f.devkit), ix + iw, y + 62, F.gron2, { just: 'h' });
    text(dagar <= 0 ? $t('SISTA DAGEN ATT SVARA!') : dagar === 1 ? $t('SVARA INOM 1 DAG') : $t`SVARA INOM ${dagar} DAGAR`, ix, y + 71, dagar <= 1 ? F.orange2 : F.dim);
    text($t('SVARAR DU INTE GÅR SPELET TILL EN RIVAL.'), W / 2, y + 89, F.dim2, { just: 'c' });
  } else radbryt(s.text || '', w - 20).forEach((r, i) => text(r, W / 2, y + 20 + i * 7, F.dim, { just: 'c' }));
  const by = y + h - 16;
  knapp(x + 10, by, 96, 11, $t('SENARE'), { stil: 'morkt', klick: () => stang(A), namn: 'stor-senare' });
  markera('stor-ok', x + 10, by, 96, 11);
  knapp(x + w - 106, by, 96, 11, $t('SE FÖRFRÅGAN'), { stil: 'gron', klick: () => { stangTyp(A, 'studio'); A.go('studios', { flik: 'forfragningar' }); }, namn: 'stor-forfragan' });
}
// Ett spel är ute: spelet på tv:n, stjärnorna, konsolen och vad det ger. SE REKLAMFILMEN spelar filmen och
// går sedan tillbaka till scenen man var på.
function slappKort(A, s) {
  const G = A.G, sp = G.k?.spel.find((x) => x.id === s.spel);
  // 🕹 u102: ett eget spel kan ställas ut i Arkadhallen (1982–1995, plats kvar) – kortet blir bredare och får en tredje knapp
  const arkad = !!(sp?.egen && G.k && arkadOppen(G) && arkadMaskiner(G).length < ARKAD_PLATSER && arkadLediga(G).some((x) => x.id === sp.id));
  const w = arkad ? 304 : 264, h = 108, x = (W - w) / 2, y = Math.round((H - h) / 2);
  const titel = sp?.titel || s.titel || '', stj = sp?.stj || 0, studio = sp ? (sp.egen ? G.bolag.namn : studioAv(sp.studio).namn) : '';
  panel(x, y, w, h, { fyll: F.panel, kant: F.guld2 });
  textB(kapa(s.rubrik || $t`${titel} ÄR UTE!`, w - 16, BIG), W / 2, y + 7, F.guld, { just: 'c' });
  kortTv(A, x + 8, y + 20, s.glimt, titel, studio);
  const ix = x + 100, iw = w - 108;
  titelRad(titel, ix, y + 22, iw);
  stjarnor(ix, y + 32, stj); text(kapa(sp?.egen ? $t('DITT EGET SPEL') : studio, iw - 40), ix + 40, y + 33, sp?.egen ? F.gron2 : F.lila2);
  text($t('NU TILL'), ix, y + 43, F.dim); text(kapa(konsolNamn(G, s.konsol ?? sp?.konsol), iw - 32), ix + 32, y + 43, F.text);
  const tb = sp?.tillbehor && VERKTYG.find((v) => v.id === sp.tillbehor);   // 🎮 s103: tillbehöret som gör spelet bättre
  if (tb) stycke($t`${tb.namn} GÖR SPELET BÄTTRE: +25 % SÅLDA.`, ix, y + 53, iw, F.guld);
  else if (sp?.egen) stycke($t('HELA INTÄKTEN ÄR DIN, MINUS TILLVERKNINGEN.'), ix, y + 53, iw, F.gron2);
  else if (sp) { const andel = Math.round((sp.licens || 0) * 100); stycke(sp.exklusiv ? $t`DU FÅR ${andel} % AV VARJE SÅLT SPEL. BARA HOS DIG!` : $t`DU FÅR ${andel} % AV VARJE SÅLT SPEL.`, ix, y + 53, iw, F.gron2); }
  if (arkad) {   // vad en maskin ger, så att knappen nedanför betyder något
    text($t('ARKADHALLEN:'), ix, y + 70, F.guld);
    text($t`CA ${kr(arkadPerDag(G, { spel: sp.id, dag: G.dag }))} OM DAGEN · KOSTAR ${kr(arkadPris(G))}`, ix, y + 77, F.dim);
  } else { text($t('FLER KÖPER KONSOLEN NÄR'), ix, y + 70, F.dim); text($t('BIBLIOTEKET VÄXER.'), ix, y + 77, F.dim); }
  const by = y + h - 16, tillbaka = ['show', 'lansering', 'reklam', 'start'].includes(A.scenNamn) ? 'kontor' : A.scenNamn;
  knapp(x + 10, by, arkad ? 54 : 80, 11, $t('OK'), { stil: 'bla', klick: () => stang(A), namn: 'stor-ok' });
  if (arkad) knapp(x + 70, by, 112, 11, $t('STÄLL UT I ARKADEN'), { stil: 'guld', namn: 'stor-arkad', klick: () => { stang(A); A.go('studios', { flik: 'arkad', arkadSpel: sp.id }); } });
  knapp(x + w - 118, by, 108, 11, $t('SE REKLAMFILMEN'), { stil: 'lila', namn: 'stor-reklam', klick: () => {
    stang(A); A.go('reklam', { spel: s.spel, glimt: s.glimt, titel: s.titel, konsol: s.konsol, tillbaka });
  } });
}
// 🤝 AVTALET (Carls val 17 dec, rapporten a4): spelets bild, studion och ett handslag som skakar, i stället för en textrad
function avtalKort(A, s, dt) {
  const G = A.G, sp = spelAv(s.spel), st = studioAv(s.studio), w = 264, h = 110, x = (W - w) / 2, y = Math.round((H - h) / 2);
  s.t = (s.t || 0) + dt;
  if (s.t < 0.05) konfetti(40);
  const titel = $t(sp?.titel || ''), studio = $t(st?.namn || '');
  panel(x, y, w, h, { fyll: F.panel, kant: F.lila2 }); rect(x, y, w, 2, F.lila2);
  textB($t('AVTAL!'), W / 2, y + 7, F.guld, { just: 'c' });
  kortTv(A, x + 8, y + 20, s.spel, titel, studio);
  const ix = x + 100, iw = w - 108;
  titelRad(titel, ix, y + 22, iw);
  stjarnor(ix, y + 32, sp?.stj || 0); text(kapa(studio, iw - 40), ix + 40, y + 33, F.lila2);
  text($t('NU TILL'), ix, y + 43, F.dim); text(kapa(konsolNamn(G, s.konsol), iw - 32), ix + 32, y + 43, F.text);
  stycke(s.text || '', ix, y + 53, iw - 44, F.gron2);
  handslag(x + w - 43, y + 60, s.t, s.studio);
  knapp(x + w / 2 - 45, y + h - 20, 90, 16, $t('KUL!'), { stil: 'gron', klick: () => stang(A), namn: 'stor-ok' });
}
// 🤝 a101: ett riktigt handslag – två händer på 16 bildpunkter med fingrar, i bolagets (blå) och studions färg. De
// glider in, skakar tre gånger, släpper och en gnista slår upp där de möttes.
const HAND = [   // bolagets hand från vänster (fingrarna sluter sig om studions hand): c manschett, s hud, S ljus, d skugga
  '........sss.....',
  'cccc...sSSsd....',
  'cCCcsSSSSSSSsss.',
  'cCCcssssssssSSSs',
  'cCCcsssssssdsdsd',
  'cCCcssssssssssss',
  'cCCcsssssssdsdsd',
  'cCCcdsssssssssss',
  'cccc.ddddddddddd',
];
const HAND2 = [  // studions hand från höger (handflatan under), speglas när den ritas
  '................',
  'cccc............',
  'cCCcsSSSSSSs....',
  'cCCcssssssssSs..',
  'cCCcsssssssssss.',
  'cCCcssssssssssd.',
  'cCCcsssssssssd..',
  'cCCcddssssssd...',
  'cccc..dddddd....',
];
const STUDIOFARG = [F.lila, F.rod, F.gron, F.orange, 0x2ac8c8, 0xd04898];
function ritaHand(rader, x0, y0, man, spegel) {
  const hud = { s: 0xe8b48a, S: 0xf6d0ad, d: 0xb9805a, c: man, C: ljusa(man, 0.3) };
  rader.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const c = hud[r[i]]; if (c != null) rect(spegel ? x0 + 15 - i : x0 + i, y0 + j, 1, 1, c); } });
}
function handslag(x, y, t, studioId) {
  const sf = STUDIOFARG[[...String(studioId || '')].reduce((a, c) => a + c.charCodeAt(0), 0) % STUDIOFARG.length];
  const in_ = Math.max(0, 1 - t / 0.3), skak = t >= 0.3 && t < 1.5, slapp = Math.min(1, Math.max(0, (t - 1.5) / 0.25));
  const dy = skak ? Math.round(Math.sin((t - 0.3) / 1.2 * Math.PI * 6) * 2) : 0;   // tre gånger upp och ner
  const isar = Math.round(in_ * 10 + slapp * 3);
  ritaHand(HAND2, x + 10 + isar, y + dy, sf, true);   // studions hand under
  ritaHand(HAND, x - isar, y + dy, F.bla, false);      // bolagets hand ovanpå, fingrarna runt
  if (t >= 1.5 && t < 2.3) {   // gnistan där händerna möttes
    const g = (t - 1.5) / 0.8, cx = x + 13, cy = y + 4 - Math.round(g * 3), r = 1 + Math.round(g * 4), c = g < 0.5 ? F.guld : F.guld2;
    rect(cx, cy - r, 1, r * 2 + 1, c); rect(cx - r, cy, r * 2 + 1, 1, c);
    if (r > 2) { rect(cx - r + 1, cy - r + 1, 1, 1, c); rect(cx + r - 1, cy - r + 1, 1, 1, c); rect(cx - r + 1, cy + r - 1, 1, 1, c); rect(cx + r - 1, cy + r - 1, 1, 1, c); }
    rect(cx, cy, 1, 1, 0xfff8ec);
  }
}
// 📼 RETROUTGÅVAN (Carls val 17 dec, rapporten s6): konsolen i 3D som en liten mini, MINI-skylten och klassikerna
function retroKort(A, s) {
  const G = A.G, p = G.produkter.find((x) => x.id === s.prod), w = 272, h = 110, x = (W - w) / 2, y = Math.round((H - h) / 2);
  panel(x, y, w, h, { fyll: F.panel, kant: F.guld2 }); rect(x, y, w, 2, F.guld);
  // rutan med konsolen: rutigt 80-talsgolv och en neonlinje
  rect(x + 6, y + 6, 84, h - 12, 0x1a1030);
  for (let j = 0; j < 4; j++) for (let i = 0; i < 14; i++) rect(x + 6 + i * 6, y + h - 30 + j * 6, 6, 6, (i + j) % 2 ? 0x2a1c3a : 0x221630);
  rect(x + 6, y + 12, 84, 1, Math.floor(U.t * 3) % 2 ? 0xff5aa8 : 0xe04890);
  egen3d = !!p;
  // a106: minin vrider sig sakta fram och tillbaka (som på en skyltdocka), och klassikerna tänds en i taget
  if (s.t0 == null) s.t0 = U.t;
  const rt = U.t - s.t0;
  if (p) visaKonsol({ x: x + 14, y: y + 18, w: 68, h: h - 40 }, p.design, { vy: 'auto', spin: 0.6 + Math.sin(rt * 0.8) * 0.9, pitch: 0.3, pixel: G.installningar.telefon === 'pixel', ctx: U.ctx });
  rect(x + 30, y + h - 16, 36, 9, F.guld); text('MINI', x + 48, y + h - 14, F.blak, { just: 'c' });
  const tx = x + 98, tw2 = w - 106;
  textB($t('RETROUTGÅVA!'), tx, y + 8, F.guld);
  text(kapa($t`${s.namn} MINI`, tw2), tx, y + 22, F.text);
  text(kapa($t`${s.spel.length} KLASSIKER INBYGGDA`, tw2), tx, y + 32, F.gron2);
  s.spel.slice(0, 4).forEach((t, i) => {
    const tand = rt - 0.4 - i * 0.35, pa = tand >= 0, blixt = pa && tand < 0.15;
    rect(tx, y + 44 + i * 8, 2, 2, pa ? F.guld : F.dim2);
    if (blixt) rect(tx - 1, y + 43 + i * 8, 4, 4, F.guld);
    text(kapa($t(t), tw2 - 6), tx + 5, y + 42 + i * 8, blixt ? F.guld : pa ? F.text : F.dim2);
  });
  if (s.spel.length > 4) text($t`+${s.spel.length - 4} TILL`, tx + 5, y + 74, F.dim2);
  text(kapa($t`CA ${tal(s.kopare)} VILL HA DEN I ÅR`, tw2), tx, y + 84, F.bla2);
  knapp(tx + tw2 / 2 - 40, y + h - 16, 80, 12, $t('KUL!'), { stil: 'gron', klick: () => { egen3d = false; stang(A); }, namn: 'stor-ok' });
}
// 🎪 SPELMÄSSAN (Carls val 17 dec, rapporten s4): välj vad montern visar – nästa konsol, ett eget spel eller bara titta
// 🏆 s102: ÅRETS GALA – en pokal, strålkastare och de två priserna. Ditt namn lyser i guld när du vann.
function galaKort(A, s) {
  if (s.t0 == null) s.t0 = U.t;
  const t = U.t - s.t0, w = 272, h = 118, x = (W - w) / 2, y = Math.round((H - h) / 2), vann = s.konsol?.du || s.spel?.du;
  panel(x, y, w, h, { fyll: 0x120e24, kant: vann ? F.guld : F.lila2 }); rect(x, y, w, 2, vann ? F.guld : F.lila2);
  // strålkastarna sveper över scenen
  for (let k = 0; k < 2; k++) { const sx = x + 40 + Math.round((Math.sin(t * 1.3 + k * 2.2) * 0.5 + 0.5) * (w - 80)); for (let j = 0; j < 30; j++) rect(sx - j / 3, y + 4 + j, 1 + Math.floor(j / 1.5), 1, mixa(0xfff2b0, 0x120e24, 0.82 + j * 0.005)); }
  textB($t`ÅRETS GALA ${s.ar}`, W / 2, y + 7, F.guld, { just: 'c' });
  // pokalen
  const px = x + 18, py = y + 24, g = F.guld, g2 = F.guld2, m = 0xb8861a;
  rect(px + 4, py, 16, 2, g); rect(px + 3, py + 2, 18, 10, g2); rect(px + 4, py + 2, 4, 10, g); rect(px + 19, py + 3, 1, 8, m);
  rect(px, py + 3, 3, 1, g2); rect(px, py + 3, 1, 5, g2); rect(px, py + 8, 4, 1, g2); rect(px + 21, py + 3, 3, 1, g2); rect(px + 23, py + 3, 1, 5, g2); rect(px + 20, py + 8, 4, 1, g2);
  rect(px + 6, py + 12, 12, 2, m); rect(px + 10, py + 14, 4, 6, g2); rect(px + 6, py + 20, 12, 3, g2); rect(px + 4, py + 23, 16, 3, 0x5a3a1a);
  if (Math.floor(t * 3) % 3 === 0) { rect(px + 6, py + 4, 1, 1, 0xfff8ec); rect(px + 5, py + 5, 3, 1, 0xfff8ec); }
  const rad = (yy, rubrik, pris, du) => {
    text(rubrik, x + 52, yy, F.dim);
    if (!pris) { text($t('INGEN I ÅR'), x + 52, yy + 9, F.dim2); return; }
    const c = du ? F.guld : F.text, namn = kapa(pris.namn, w - 70);
    if (du && t > 0.6) { rect(x + 50, yy + 7, w - 60, 11, mixa(F.guld, 0x120e24, 0.78)); }
    textB(namn, x + 52, yy + 9, c);
    text(kapa(pris.av, w - 70), x + 52, yy + 20, du ? F.gron2 : F.dim);
  };
  rad(y + 22, $t('ÅRETS KONSOL'), s.konsol && { namn: s.konsol.namn + ' · ' + dec(s.konsol.betyg), av: s.konsol.du ? $t`DU VANN! ${s.konsol.bolag}` : s.konsol.bolag }, s.konsol?.du);
  rad(y + 54, $t('ÅRETS SPEL'), s.spel && { namn: $t(s.spel.titel) + ' ' + '★'.repeat(s.spel.stj || 1), av: s.spel.du ? $t`DU VANN! ${s.spel.av}` : s.spel.av }, s.spel?.du);
  stycke(vann ? (s.konsol?.du && s.spel?.du ? $t('VINSTEN GER RYKTE, FLER KÖPER KONSOLEN OCH SPELET SÄLJER 20 % MER.') : s.konsol?.du ? $t('VINSTEN GER RYKTE OCH FLER KÖPER KONSOLEN.') : $t('VINSTEN GER RYKTE OCH SPELET SÄLJER 20 % MER.')) : $t('NÄSTA ÅR: SLÄPP EN KONSOL MED HÖGRE BETYG ELLER ETT SPEL MED FLER STJÄRNOR.'), x + 52, y + 84, w - 64, F.dim);
  knapp(x + w / 2 - 45, y + h - 20, 90, 16, $t('KUL!'), { stil: 'gron', klick: () => stang(A), namn: 'stor-ok' });
}
// 🚀 HEDERSSALEN (kapitel 2, 0.24.0): avslutet när DRÖMSPELET har släppts. Bolagets fem bästa konsoler i årsordning på
// podier i en sal med strålkastare. De kommer fram en i taget. Går att öppna igen från BOLAGET → MÅL.
function hederssalKort(A, s) {
  if (s.t0 == null) { s.t0 = U.t; s.sal = hederssal(A.G); }
  const S = s.sal, K = S.konsoler, t = U.t - s.t0, w = 372, h = 178, x = Math.round((W - w) / 2), y = Math.round((H - h) / 2);
  const vagg = 0x2a1c38, vagg2 = 0x342446, golv = 0x4a3048, golv2 = 0x5c3c54;
  panel(x, y, w, h, { fyll: vagg, kant: F.guld });
  const gy = y + 122;
  // väggen: pelare med guldkapitäl, och golvet med ljusa plattor
  for (let i = 0; i < 6; i++) { const px = x + 6 + i * 71; rect(px, y + 30, 6, gy - y - 30, vagg2); rect(px, y + 30, 1, gy - y - 30, 0x46325c); rect(px - 1, y + 28, 8, 2, F.guld2); rect(px - 1, gy - 2, 8, 2, 0x8a6420); }
  rect(x + 2, gy, w - 4, 26, golv); rect(x + 2, gy, w - 4, 1, 0x7a5468);
  for (let i = 0; i < 12; i++) rect(x + 8 + i * 30 + (i % 2) * 6, gy + 6 + (i % 3) * 6, 14, 1, golv2);
  textB($t('HEDERSSALEN'), W / 2, y + 8, F.guld, { just: 'c' });
  text(kapa($t`${A.G.bolag.namn} · ${S.antal} KONSOLER · ${S.spel} SPEL · ${tal(S.salda)} SÅLDA`, w - 16), W / 2, y + 19, F.text, { just: 'c' });
  const steg = 71, x0 = Math.round(W / 2 - (K.length * steg) / 2);
  K.forEach((k, i) => {
    const mx = x0 + i * steg + Math.floor(steg / 2), framme = t - 0.4 - i * 0.45;
    // strålkastaren: ett ljusare fält som smalnar uppåt, i hela bildpunkter
    if (framme > 0) for (let j = 0; j < 76; j += 2) { const b = 6 + Math.floor(j / 4); rect(mx - b, y + 32 + j, b * 2, 2, mixa(0xfff2b0, vagg, 0.9 - j * 0.0012)); }
    // podiet: tre steg, mittkonsolerna står inte högre – ingen är etta
    rect(mx - 27, gy - 4, 54, 14, 0x8a5a3a); rect(mx - 27, gy - 4, 54, 2, 0xc08a58); rect(mx - 27, gy + 9, 54, 1, 0x4a2c20);
    rect(mx - 23, gy - 10, 46, 6, 0xa86e48); rect(mx - 23, gy - 10, 46, 1, 0xdaa670); rect(mx - 23, gy - 5, 46, 1, 0x6a4028);
    rect(mx - 12, gy, 24, 8, F.guld2); rect(mx - 12, gy, 24, 1, F.guld); text(String(k.ar), mx, gy + 2, 0x3a2410, { just: 'c' });
    if (framme > 0) {
      const ned = Math.round(Math.max(0, 1 - framme / 0.35) * 14);   // sänks ner på podiet
      ritaKonsol2D(U.ctx, mx - 20, gy - 37 - ned, konsolTel(k.design).enhet, 1);
      if (framme < 0.9) for (let g = 0; g < 4; g++) { const a = g * 1.57 + framme * 3, r = 12 + Math.floor(framme * 14); rect(Math.round(mx + Math.cos(a) * r), Math.round(gy - 24 + Math.sin(a) * r * 0.6), 1, 1, F.guld); }
      text(kapa(k.namn, 66), mx, y + 34, F.text, { just: 'c' }); textB(dec(k.betyg), mx, y + 42, F.guld, { just: 'c' });
    }
  });
  stycke(s.igen ? $t('DE BÄSTA KONSOLERNA GENOM TIDERNA. GÖR EN SOM ÄR ÄNNU BÄTTRE, SÅ FÅR DEN PLATS HÄR.') : $t('KAPITEL 2 ÄR KLART! HELA VÄRLDEN SPELAR DRÖMSPELET, OCH DINA KONSOLER HAR FÅTT EN EGEN SAL. DU KAN SPELA VIDARE SÅ LÄNGE DU VILL.'), W / 2, y + 152 - 2, w - 120, F.dim, { just: 'c', rad: 7 });
  knapp(x + w - 58, y + h - 20, 52, 16, $t('KUL!'), { stil: 'gron', klick: () => stang(A), namn: 'stor-ok' });
}
// 🤝 u101: studion valde rivalen (eller tyckte att du var girig) – vägen till Studiokontakt där studion fattas
function misteKort(A, s) {
  const w = 240, rader = radbryt($t('STUDIOKONTAKT: NÄSTA STORA STUDIO VÄLJER DIN KONSOL, OCH DITT EGNA SPEL BLIR KLART FORTARE.'), w - 28);
  const h = 58 + rader.length * 7, x = (W - w) / 2, y = Math.round((H - h) / 2);
  panel(x, y, w, h, { fyll: F.panel, kant: F.lila2 }); rect(x, y, w, 2, F.lila2);
  textB(s.girig ? $t`${s.studio} SA NEJ` : $t`${s.studio} VALDE EN RIVAL`, W / 2, y + 8, F.text, { just: 'c' });
  text(kapa(s.text || '', w - 20), W / 2, y + 20, F.rod2, { just: 'c' });
  rader.forEach((r, i) => text(r, x + 14, y + 32 + i * 7, F.dim));
  const by = y + h - 18;
  knapp(x + 10, by, 80, 13, $t('OK'), { stil: 'morkt', klick: () => stang(A), namn: 'stor-ok' });
  knapp(x + w - 130, by, 120, 13, $t('STUDIOKONTAKT'), { stil: 'lila', ikon: 'kassett', namn: 'stor-kontakt', klick: () => { stang(A); tillButiken(A, 'studio'); } });
}
function massaKort(A, s) {
  const G = A.G, w = 280, h = 108, x = (W - w) / 2, y = Math.round((H - h) / 2), pris = massaPris(G);
  panel(x, y, w, h, { fyll: F.panel, kant: F.guld2 }); rect(x, y, w, 2, F.guld);
  // flaggspel över montern
  for (let i = 0; i < 23; i++) { const fx = x + 8 + i * 12, c = [F.rod2, F.guld, F.bla2, F.gron2, F.lila2][i % 5]; rect(fx, y + 4 + (i % 2), 6, 4, c); }
  textB($t`SPELMÄSSAN ${s.ar}`, W / 2, y + 12, F.guld, { just: 'c' });
  monter(A, s, x + 8, y + 24, 92, 78);
  const rx = x + 106, rw = w - 118;
  if (s.resultat) {
    const L = s.legendText ? null : massaLegend(G);   // 🌟 s105: en legend i en monter – värva hen här
    stycke(s.legendText || s.resultat, rx, y + 26, rw, s.legendText ? F.guld : s.ok ? F.gron2 : F.rod2);
    if (L) {
      rect(rx, y + 52, rw, 1, F.hi);
      text(kapa($t`I EN MONTER: ${L.namn}`, rw), rx, y + 55, F.guld); text(kapa(L.titel, rw), rx, y + 63, F.dim);
      text(kapa($t`LÖN ${kr(legendLon(G), true)}/MÅN · +1 ★ PÅ DINA SPEL`, rw), rx, y + 71, F.dim2);
      knapp(rx, y + h - 20, 72, 16, $t`VÄRVA · ${kr(legendPris(G), true)}`, { stil: 'guld', av: G.bolag.kassa < legendPris(G), namn: 'massa-legend', klick: () => { const r = varvaLegend(G, L.id); if (r.ok) { s.legendText = r.text; A.ljud('mynt'); konfetti(40); } else { A.ljud('fel'); s.legendText = r.fel; } } });
      knapp(rx + rw - 70, y + h - 20, 70, 16, $t('KUL!'), { stil: 'gron', klick: () => stang(A), namn: 'stor-ok' });
      return;
    }
    knapp(rx + rw / 2 - 45, y + h - 20, 90, 16, $t('KUL!'), { stil: 'gron', klick: () => stang(A), namn: 'stor-ok' });
    return;
  }
  stycke($t`VISA DIN NÄSTA KONSOL ELLER ETT EGET SPEL I MONTERN. MONTERN KOSTAR ${kr(pris)}.`, rx, y + 26, rw, F.text);
  const pr = massaBygge(G), sp = massaSpel(G), rad = (yy, txt, ok, val, stil) => knapp(rx, yy, rw, 14, txt, { stil: ok ? stil : 'dim', av: !ok, namn: 'massa-' + val, klick: () => { const r = paMassan(G, val); s.ok = r.ok; s.val = val; s.valt = U.t; s.resultat = r.ok ? r.text : r.fel; A.ljud(r.ok ? 'mynt' : 'fel'); if (r.ok) konfetti(40); } });
  rad(y + 52, pr ? kapa($t`VISA ${pr.design.namn}`, rw - 8) : $t('INGEN KONSOL BYGGS'), !!pr, 'konsol', 'gron');
  rad(y + 69, sp ? kapa($t`VISA ${$t(sp.titel)}`, rw - 8) : $t('INGET EGET SPEL PÅGÅR'), !!sp, 'spel', 'lila');
  rad(y + 86, $t('BARA TITTA'), true, 'titta', 'morkt');
}
// 🎪 a104: montern – bolagets skylt, ett bord med konsolen eller spelet, publik som kommer fram och kamerablixtar när
// montern är vald. Före valet står bordet tomt med ett frågetecken.
function monter(A, s, x, y, w, h) {
  const G = A.G; if (s.t0 == null) s.t0 = U.t;
  const t = U.t - s.t0, golv = y + h - 22;
  rect(x, y, w, golv - y, 0x14183a); rect(x, golv, w, h - (golv - y), 0x2a2440);
  for (let i = 0; i < w; i += 8) rect(x + i, golv + 6, 4, 1, 0x3a3456);
  // väggen med skylten
  const sx = x + 10, sw = w - 20;
  rect(sx, y + 4, sw, 12, F.bla); rect(sx, y + 4, sw, 1, ljusa(F.bla, 0.35)); rect(sx, y + 15, sw, 1, mixa(F.bla, 0x000000, 0.4));
  text(kapa(G.bolag.namn, sw - 6), x + w / 2, y + 7, F.text, { just: 'c' });
  rect(sx + 2, y + 16, 2, golv - y - 16, 0x3a3456); rect(sx + sw - 4, y + 16, 2, golv - y - 16, 0x3a3456);
  // bordet med det som visas
  const bx = x + w / 2 - 24, by = golv - 14;
  const val = s.ok ? s.val : null, pr = val === 'konsol' ? massaBygge(G) || G.projekt.find((p) => p.design?.linje === 'konsol') : null;
  if (val === 'konsol' && pr) ritaKonsol2D(U.ctx, bx + 4, by - 26, konsolTel(pr.design).enhet);
  else if (val === 'spel') { rect(bx + 16, by - 20, 16, 20, F.lila); rect(bx + 17, by - 19, 14, 9, ljusa(F.lila, 0.35)); rect(bx + 16, by - 1, 16, 1, mixa(F.lila, 0x000000, 0.4)); text('★', bx + 24, by - 8, F.guld, { just: 'c' }); }
  else if (!s.resultat) textB('?', bx + 24, by - 16, Math.floor(U.t * 2) % 2 ? F.guld : F.dim, { just: 'c' });
  rect(bx, by, 48, 3, 0x8a5a2a); rect(bx, by, 48, 1, 0xb8864a); rect(bx + 2, by + 3, 44, 11, 0x5a3a1a); rect(bx + 2, by + 3, 44, 1, F.guld2);
  // publiken: fyra besökare som går fram till montern (fler stannar när något visas)
  const n = val && val !== 'titta' ? 6 : 4;
  for (let i = 0; i < n; i++) {
    const fran = i % 2 ? x + w - 6 : x + 1, mal = x + 6 + i * ((w - 18) / (n - 1)), f = Math.min(1, Math.max(0, (t - i * 0.25) / 1.2));
    const px = Math.round(fran + (mal - fran) * (1 - Math.pow(1 - f, 2))), py = golv + 2 + (i % 3) * 2 - (f < 1 ? Math.floor(U.t * 6 + i) % 2 : 0);
    const har = [0x3a2414, 0x1a1a1a, 0xd8a050, 0x6a3a1a][i % 4], kl = [0x3a7ae0, 0xe04890, 0x2a9a4a, 0xd08a1a, 0x8a3ac0, 0xc0302a][i % 6];
    rect(px, py, 5, 4, 0xe0a878); rect(px, py, 5, 2, har); rect(px, py + 4, 5, 6, kl); rect(px + 1, py + 10, 1, 3, 0x22223a); rect(px + 3, py + 10, 1, 3, 0x22223a);
  }
  // kamerablixtar när montern är vald
  if (val && val !== 'titta') {
    const bt = U.t - (s.valt || 0);
    for (let k = 0; k < 3; k++) {
      const fas = (bt * 1.7 + k * 0.37) % 1; if (fas > 0.18) continue;
      const fx = x + 8 + ((k * 37 + Math.floor(bt * 1.7) * 23) % (w - 16)), fy = golv - 2 + (k % 2) * 4, r = fas < 0.09 ? 3 : 2;
      rect(fx - r, fy, r * 2 + 1, 1, 0xfff8ec); rect(fx, fy - r, 1, r * 2 + 1, 0xfff8ec); rect(fx - 1, fy - 1, 3, 3, 0xfff8ec);
    }
  }
}
function nyarsKort(A, s) {
  const r = A.G.flaggor.nyarsrapport || {};
  const w = 250, h = 118, x = (W - w) / 2, y = (H - h) / 2;
  panel(x, y, w, h, { fyll: 0x10142a, kant: F.guld2 });
  // fyrverkeri
  const t = U.t;
  for (let i = 0; i < 5; i++) {
    const cx = x + 30 + i * 48, cy = y + 18 + (i % 2) * 6, fas = (t * 0.8 + i * 0.37) % 1, rad = fas * 14;
    const c = [F.guld, F.rod2, F.bla2, F.gron2, F.lila2][i];
    for (let a = 0; a < 8; a++) { const v = a * Math.PI / 4; rect(Math.round(cx + Math.cos(v) * rad), Math.round(cy + Math.sin(v) * rad * 0.8), 1, 1, fas < 0.85 ? c : F.dim2); }
  }
  textB($t`GOTT NYTT ${s.ar}!`, W / 2, y + 36, F.guld, { just: 'c', skugga: F.skugga });
  text($t`ÅRSRAPPORT ${r.ar ?? s.ar - 1}`, W / 2, y + 48, F.dim, { just: 'c' });
  const rad = (e, v, c, yy) => { text(e, x + 30, yy, F.dim); text(v, x + w - 30, yy, c, { just: 'h' }); };
  rad($t('INTÄKTER'), kr(r.intakt || 0), F.text, y + 60);
  rad($t('KOSTNADER'), kr(-(r.kostnad || 0)), F.text, y + 68);
  rad($t('ÅRETS RESULTAT'), kr(r.vinst || 0), (r.vinst || 0) >= 0 ? F.gron2 : F.rod2, y + 78);
  // konsolspelet: årets bästa lansering är en konsol (eller, med telefonavdelningen, en konsol eller en telefon)
  const basta = A.G.lage !== 'konsol' ? $t('ÅRETS TELEFON') : A.G.flaggor.mobil ? $t('ÅRETS BÄSTA PRYL') : $t('ÅRETS KONSOL');
  rad(basta, r.basta ? `${r.basta.namn} (${dec(r.basta.betyg)})` : '-', F.guld, y + 88);
  // 2027: säljknappen har låsts upp (BOLAGET > SÄLJ BOLAGET) – det viktigare beskedet tar kritikerraden
  if (r.salj) text($t('NU KAN DU SÄLJA BOLAGET (BOLAGET > SÄLJ BOLAGET)'), W / 2, y + 98, F.guld, { just: 'c' });
  else text($t`KRITIKERNA HÖJER KRAVEN: SNITTET ÄR ${dec(r.snitt || 6.2)}`, W / 2, y + 98, F.bla2, { just: 'c' });
  knapp(x + w / 2 - 34, y + h - 14, 68, 11, $t('NYTT ÅR!'), { stil: 'guld', klick: () => stang(A), namn: 'stor-ok' });
}
// VECKORAPPORTEN i TELEFONER (u4): veckans rutor i en ruta till vänster, över konkurrentlistan, i stället för fyra
// rutor över telefonens siffror. Förklaringen till ett minus (m14) står under raden. OK stänger, annars går den efter 12 s.
function rapport(A, dt) {
  const R = N.rapport, G = A.G; R.t += dt;
  const p = G.produkter[G.produkter.length - 1], v = p?.veckor.length || 0;
  // u105: i konsolspelet är rapporten en rad längst ner i detaljrutan (BETYG, SÅLDA och prisknapparna syns). MER visar allt.
  if (G.lage === 'konsol' && !R.mer && R.rader.length) {
    const x = 146, y = 185, w = 232, hh = 13, plats = { x, y, w, h: hh };
    R.syns = !HINDER.some((h) => h.vikt >= 50 && ror(plats, h));   // under Mio: raden väntar inte, den går efter 12 s ändå
    if (R.t > 12) { N.rapport = null; return; }
    if (!R.syns) return;
    const forsta = R.rader[0], fler = R.rader.length - 1;
    rect(x, y, w, hh, 0x10142a); ram(x, y, w, hh, F.bla2); rect(x + 1, y + 1, 2, hh - 2, forsta.farg);
    Vy3d.skymma({ x, y, w: w + 2, h: hh + 2 });
    const bx = x + w - 30 - (fler ? 34 : 0), rubrik = v ? $t`VECKA ${v}:` : $t('RAPPORT:');
    text(rubrik, x + 6, y + 4, F.bla2);
    text(kapa(forsta.text, bx - (x + 10 + tw(rubrik)) - 4), x + 10 + tw(rubrik), y + 4, F.text);
    if (fler) knapp(bx, y + 1, 32, 11, $t`+${fler} MER`, { stil: 'morkt', klick: () => { R.mer = true; R.t = 0; R.plats = null; }, namn: 'rapport-mer' });
    knapp(x + w - 28, y + 1, 26, 11, $t('OK'), { stil: 'bla', klick: () => { N.rapport = null; }, namn: 'rapport-ok' });
    if (R.t > 12) N.rapport = null;
    return;
  }
  const w = 136;
  const rader = R.rader.map((t) => ({ t, r: radbryt(t.text, w - 16).slice(0, 2), f: t.forklaring ? radbryt(t.forklaring, w - 16).slice(0, 3) : [] }));
  const hh = 30 + rader.reduce((s, r) => s + (r.r.length + r.f.length) * 7 + 2, 0);
  // till vänster under din telefon, eller nere till höger (över diagrammet) om Mios ruta står till vänster.
  // Carls val 17 dec (rapporten u4): där den skymmer minst och aldrig över Mios ruta – står Mio överallt väntar rapporten.
  if (!R.plats || R.plats.n !== rader.length) R.plats = { ...basta([{ x: 4, y: 60, w, h: hh }, { x: W - w - 4, y: 200 - hh, w, h: hh }, { x: 4, y: 200 - hh, w, h: hh }, { x: W - w - 4, y: 28, w, h: hh }, { x: 4, y: 28, w, h: hh }, { x: (W - w) >> 1, y: 200 - hh, w, h: hh }]), n: rader.length };
  const { x, y } = R.plats;
  if (HINDER.some((h) => h.vikt >= 50 && ror(R.plats, h))) { R.t -= dt; return; }
  panel(x, y, w, hh, { fyll: 0x10142a, kant: F.bla2 });
  Vy3d.skymma({ x, y, w: w + 2, h: hh + 2 });
  text(v ? $t`VECKA ${v} · RAPPORT` : $t('RAPPORT'), x + 6, y + 5, F.bla2);
  let ry = y + 14;
  for (const { t, r, f } of rader) {
    rect(x + 6, ry + 1, 2, 3, t.farg);
    r.forEach((s, i) => text(s, x + 11, ry + i * 7, F.text)); ry += r.length * 7;
    f.forEach((s, i) => text(s, x + 11, ry + i * 7, F.dim)); ry += f.length * 7 + 2;
  }
  knapp(x + w - 40, y + hh - 14, 34, 11, $t('OK'), { stil: 'bla', klick: () => { N.rapport = null; }, namn: 'rapport-ok' });
  if (R.t > 12) N.rapport = null;
}
export function rensa() { N.vd = null; N.toasts = []; N.vantar = []; N.banner = null; N.banners = []; N.stora = []; N.konfetti = []; N.mal = []; N.rapport = null; N.toastPlats = null; }
