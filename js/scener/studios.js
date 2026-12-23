// STUDIOS (konsolspelet) – spelstudiorna som vill göra spel till dina konsoler (docs/KONSOLPLAN.md). Sex flikar:
//   FÖRFRÅGNINGAR  ett kort per förfrågan: spelet på en liten tv, studion, avtalet och JA / FÖRHANDLA / EXKLUSIVT / NEJ
//   BIBLIOTEK      spelen per konsol: på väg, ute (sålda, licensintäkt, reklamfilmen) och slutsålda
//   EGNA SPEL      spelutvecklarnas nästa spel (forskade spelidéer, även till en konsol i buggjakten) och det som görs nu
//   LÅNA           en studio lånar ut en utvecklare till konsolbygget
//   RIVALER        rivalkonsolerna på marknaden och spelen som gick till dem
//   ARKAD          1982–1995: egna spel som arkadmaskiner i Pixelstads arkadhall (Carls val 17 dec, rapporten s5)
// Logiken ligger i js/sim/konsol.js; tv-rutan (glimten eller titelkortet) i reklam.js. Tiden går som vanligt.
import { F, W, rect, text, textB, knapp, panel, kort, ikon, inne, tw, kapa, radbryt, matare, stycke, lista, reglage, stjarnor, chip, mixa, ljusa, BIG, hit, ram } from '../core/ui.js';
import { hud, flikrad } from './ram.js';
import { butikSyns, tillButiken } from '../core/butikslank.js';
import { tvTyp, tvKant, tvSkarm, tvMedGlimt, glimtRuta } from './reklam.js';
import { visaKonsol, ritaKonsol2D } from '../konsol/konsol-vy.js';
import {
  svara, jaChans, exklusivPris, studioKrav, utvecklingsdagar, LICENS, LICENS_MAX, egnaKonsoler, konsolProjekt, installeradBas, spelPa, spelKvar,
  egnaSpelLediga, egetPagar, spelutvecklare, spelDagar, egnaStjarnor, startaEgetSpel, klararKrav, spelKonsoler, lanePris, lanbaraStudios, lanaUtvecklare,
  aktivaRivalKonsoler, studioAv, spelAv, EGNA_SPEL, serieFans, remasterLediga, REMASTER_SALJ,
  ARKAD_PLATSER, arkadPris, arkadOppen, arkadMaskiner, arkadLediga, arkadPerDag, arkadIdag, arkadEra, stallUt, taBortMaskin,
  banorFinns, banorSpel, banorVila, nyaBanor, BANOR_FP,
} from '../sim/konsol.js';
import { konsolTel } from '../sim/design.js';
import { signal } from '../sim/spel.js';
import { bibliotek, aktivaEffekter } from '../sim/marknad.js';
import { kDelAv, kEnhetAv, K_FUNKTIONER } from '../data/konsol.js';
import { titelNod } from '../data/konsol-varld.js';
import { saknarTitel } from './design-konsol.js';
import { kr, dec, tal, proc, datumText, arAv, forstaIManaden } from '../sim/bas.js';
import { $t } from '../core/i18n.js';

const FLIKAR = [['forfragningar', $t('FÖRFRÅGNINGAR')], ['bibliotek', $t('BIBLIOTEK')], ['egna', $t('EGNA SPEL')], ['lana', $t('LÅNA UTVECKLARE')], ['rivaler', $t('RIVALER')], ['arkad', $t('ARKAD')]];
// relationen med en studio (−3 … +3)
const RELATION = (r) => (r >= 3 ? [$t('BÄSTA VÄNNER'), F.guld] : r >= 2 ? [$t('BÄSTA VÄNNER'), F.gron2] : r >= 1 ? [$t('GODA VÄNNER'), F.gron2] : r >= 0 ? [$t('NEUTRALA'), F.dim] : r >= -1 ? [$t('LITE SURA'), F.orange2] : [$t('ARGA'), F.rod2]);
// antal så kort som ryms: 9 876 · 12 T · 1,5 M
const kortTal = (n) => { n = Math.max(0, Math.round(n || 0)); return n >= 999_500 ? $t`${dec(n / 1e6, 1)} M` : n >= 10_000 ? $t`${Math.round(n / 1e3)} T` : tal(n); };
const STATUSFARG = { utvecklas: F.bla, vantar: F.guld2, ute: F.gron, slut: F.dim2 };
// tiden kvar att svara (sista dagen står det 0 dagar kvar – då säger kortet det rakt ut)
export const svaraInom = (d) => (d <= 0 ? $t('SISTA DAGEN ATT SVARA!') : d === 1 ? $t('SVARA INOM 1 DAG') : $t`SVARA INOM ${d} DAGAR`);

export function studios(A, o = {}) {
  const G = A.G;
  if (!G?.k) return { tid: true, rita() { rect(0, 14, W, 11, 0x0a0d1a); textB($t('STUDIOS'), 4, 16, F.guld); text($t('FINNS BARA I KONSOLSPELET'), 6, 40, F.dim); hud(A); flikrad(A, 'studios'); } };
  let flik = o.flik || 'forfragningar', fel = '', medd = null, bekrNej = null, spin = 0.4, visadKontakt = false;
  let valdKonsol = o.konsol || null, valtEget = null, egenKonsol = null, valtBygge = null, valdMaskin = null, valtArkad = o.arkadSpel || null;
  const bud = {};   // förhandlingsreglaget per förfrågan (licensandel)
  let myntDag = null; const myntT = [];   // a103: när maskinernas mynt senast flög upp
  const skF = { v: 0 }, skK = { v: 0 }, skB = { v: 0 }, skE = { v: 0 }, skL = { v: 0 }, skR = { v: 0 }, skT = { v: 0 }, skA = { v: 0 };
  const meddela = (s, farg = F.gron, kontakt = false) => { medd = { text: s, farg, t: A.t, kontakt }; fel = ''; if (kontakt) globalThis.stats8?.h('kontakt_visad:nej'); };
  // 🤝 u101: Studiokontakt syns där studion fattas – bara där butiken finns, efter guiden och när ingen kontakt väntar
  const kontaktSyns = () => { const h = G.handledning; return butikSyns() && (!h || h.klar || h.av) && !(G.k.kontakt > 0); };
  // Carls val 17 dec (rapporten a4): ett avtal firas med ett kort (spelets bild, studion och ett handslag), inte en textrad
  const firaAvtal = (f, s, text) => { fel = ''; medd = null; signal(G, 'avtal', { spel: s.id, studio: f.studio, konsol: f.konsol, text, ljud: 'avtal', paus: true }); };   // tiden står still medan kortet visas
  const gjort = (r, ok) => { if (!r.ok) { fel = r.fel || $t('GICK INTE'); medd = null; A.ljud('fel'); } else { fel = ''; if (ok) ok(r); } };
  return {
    tid: true,
    rita(ctx, dt) {
      spin += dt * 0.6;
      rect(0, 14, W, 11, 0x0a0d1a);
      textB($t('STUDIOS'), 4, 16, F.guld); text($t('SPELSTUDIORNA VILL GÖRA SPEL TILL DINA KONSOLER'), 52, 18, F.dim);
      text($t`${kortTal(installeradBas(G))} HAR DINA KONSOLER HEMMA`, W - 4, 18, F.bla2, { just: 'h' });
      let fx = 4;
      // arkadfliken syns 1982–1995 och så länge det står maskiner i hallen
      const arkadSyns = arkadOppen(G) || arkadMaskiner(G).length > 0;
      if (flik === 'arkad' && !arkadSyns) flik = 'forfragningar';
      for (const [id, n] of FLIKAR) {
        if (id === 'arkad' && !arkadSyns) continue;
        const antal = id === 'forfragningar' ? G.k.forfragningar.length : id === 'bibliotek' ? G.k.spel.length : 0, e = antal ? `${n} (${antal})` : n;
        const w = knapp(fx, 25, tw(e) + 10, 15, e,   // Carls val 17 dec (rapporten u5): flikarna 15 bildpunkter höga
           { stil: 'dim', aktiv: flik === id, klick: () => { flik = id; fel = ''; medd = null; bekrNej = null; }, namn: 'studios-flik-' + id });
        // en blinkande prick när studios väntar på svar
        if (id === 'forfragningar' && antal && flik !== id && Math.floor(A.t * 2) % 2) rect(fx + w - 3, 24, 3, 3, F.rod2);
        // arkaden: en gul prick när hallen är tom och ett eget spel kan ställas ut
        // u102: pricken är 5 bildpunkter (förut 3) och syns så länge ett eget spel kan ställas ut och det finns plats
        if (id === 'arkad' && flik !== id && arkadMaskiner(G).length < ARKAD_PLATSER && arkadOppen(G) && arkadLediga(G).length && Math.floor(A.t * 2) % 2) { rect(fx + w - 5, 23, 6, 6, F.blak); rect(fx + w - 4, 24, 4, 4, F.guld); }
        fx += w + 3;
      }
      panel(2, 40, 378, 160);
      ({ forfragningar, bibliotek: bibl, egna, lana, rivaler, arkad })[flik](ctx);
      if (fel) { rect(2, 190, 378, 10, F.rod); text(kapa(fel, 370), 191, 192, F.text, { just: 'c' }); }
      else if (medd && medd.kontakt && kontaktSyns()) {   // studion sa nej: raden står kvar med vägen till Studiokontakt
        rect(2, 186, 378, 14, medd.farg); text(kapa(medd.text, 280), 6, 190, F.text);
        knapp(W - 100, 187, 96, 12, $t('STUDIOKONTAKT'), { stil: 'lila', ikon: 'kassett', namn: 'studios-kontakt-nej', klick: () => { globalThis.stats8?.h('kontakt_klick:nej'); tillButiken(A, 'studio'); } });
      } else if (medd && A.t - medd.t < 4) { rect(2, 190, 378, 10, medd.farg); text(kapa(medd.text, 370), 191, 192, F.text, { just: 'c' }); }
      hud(A); flikrad(A, 'studios');
    },
  };

  // konsolens namn ur produkten eller bygget
  function konsolNamn(id) { return G.produkter.find((p) => p.id === id)?.namn || G.projekt.find((p) => p.id === id)?.design.namn || $t('DIN KONSOL'); }
  // en liten tv (rutan bw × bh, tv:n följer eran) med spelets glimt eller titelkort – eller utan signal (brus)
  function tvRuta(x, y, bw, bh, id, titel, studio, brus = false) {
    const typ = tvTyp(arAv(G.dag)), k = tvKant(typ), s = tvSkarm(typ, typ === 'platt' ? 72 : 64);
    const sx = x + Math.floor((bw - (s.w + k.l + k.r)) / 2) + k.l, sy = y + Math.floor((bh - (s.h + k.t + k.b + k.fot)) / 2) + k.t;
    tvMedGlimt(typ, sx, sy, s.w, s.h, id, titel, studio, A.t);
    // myrornas krig: ingen sändning
    if (brus) for (let j = 0; j < s.h; j += 2) for (let i = 0; i < s.w; i += 2) { const v = Math.random(); rect(sx + i, sy + j, 2, 2, v < 0.4 ? 0x1a1a1e : v < 0.75 ? 0x5a5a62 : 0xb8b8c0); }
  }

  // ---------- FÖRFRÅGNINGAR ----------
  function forfragningar(ctx) {
    const L = G.k.forfragningar;
    if (!L.length) return tomt(ctx);
    const kh = 76, h = Math.min(156, L.length * kh);
    lista(4, 42, 374, h, L.length, kh, (i, y) => forfragan(L[i], i, y + 1), skF);
    // ett enda kort: förklaringen av kraven får plats under det
    if (L.length === 1) { rect(6, 122, 370, 1, F.hi); kravTabell(8, 128, $t('NÄR KNACKAR NÄSTA STUDIO PÅ?')); }
  }
  function forfragan(f, i, y) {
    const s = spelAv(f.spel), st = studioAv(f.studio), x = 6;
    if (!s) return;
    const licens = bud[f.id] ?? 0.15, chans = jaChans(G, f, licens), ex = exklusivPris(G, s.stj), dagar = Math.max(0, f.slutDag - G.dag);
    kort(x, y, 370, 74, { kant: dagar <= 10 ? F.orange : null });
    tvRuta(x + 4, y + 4, 84, 66, f.spel, s.titel, st.namn);
    // spelet och avtalet
    const ix = x + 94, iw = 142, titel = $t(s.titel), snamn = $t(st.namn);
    if (tw(titel, BIG) <= iw) textB(titel, ix, y + 5, F.text); else text(kapa(titel, iw), ix, y + 6, F.text);
    stjarnor(ix, y + 15, s.stj); text(kapa(snamn, iw - 40), ix + 40, y + 16, F.lila2);
    text(kapa(f.lanseringsspel ? $t`LANSERINGSSPEL TILL ${konsolNamn(f.konsol)}` : $t`TILL ${konsolNamn(f.konsol)}`, iw), ix, y + 26, f.lanseringsspel ? F.guld : F.text);
    text($t('UTVECKLINGSKIT'), ix, y + 35, F.dim); text('+' + kr(f.devkit), ix + iw, y + 35, F.gron2, { just: 'h' });
    // knapparnas förklaring när pekaren står på en av dem, annars tiden och relationen
    const ax = x + 244, tips = [
      [ax, y + 4, 60, 16, $t`STANDARDAVTAL: ${proc(LICENS)} AV VARJE SÅLT SPEL TILL DIG.`],
      [ax + 64, y + 4, 58, 16, s.stj >= 3 ? $t('SPELET GÅR TILL EN RIVAL. STUDION BLIR SUR.') : $t('SPELET GÅR TILL EN RIVAL.')],
      [ax, y + 19, 122, 32, $t('STÖRRE ANDEL – MEN ÄR DU FÖR GIRIG GÅR STUDION TILL EN RIVAL.')],
      [ax, y + 55, 122, 12, $t('DU BETALAR. SPELET KOMMER BARA TILL DIG OCH DRAR 50 % MER.')],
    ].find(([tx, ty, tw_, th]) => inne(tx, ty, tw_, th));
    if (tips) radbryt(tips[4], iw).slice(0, 2).forEach((r, k) => text(r, ix, y + 44 + k * 8, F.guld));   // högst två rader
    else {
      text($t`TAR CA ${Math.round(utvecklingsdagar(s.stj) / 30)} MÅNADER ATT GÖRA`, ix, y + 44, F.dim);
      const [rt, rc] = RELATION(G.k.relation[f.studio] || 0);
      if (s.ss) text($t('SYSTEMSÄLJARE! SÄLJER KONSOLER'), ix, y + 52, F.guld2); else { text($t('RELATION'), ix, y + 52, F.dim); text(rt, ix + 38, y + 52, rc); }
    }
    ikon('klocka', ix, y + 61, dagar <= 10 ? F.orange2 : F.dim2);
    text(svaraInom(dagar), ix + 10, y + 62, dagar <= 10 ? F.orange2 : F.dim);
    // svaren
    rect(x + 240, y + 3, 128, 68, F.panel);
    knapp(ax, y + 4, 60, 16, $t`JA · ${proc(LICENS)}`   /* u5: JA och NEJ 16 bildpunkter */, { stil: 'gron', namn: 'studios-ja-' + i, klick: () => gjort(svara(G, f.id, 'ja'), () => { A.ljud('mynt'); firaAvtal(f, s, $t`AVTAL! ${titel} KOMMER OM CA ${Math.round(utvecklingsdagar(s.stj) / 30)} MÅNADER.`); }) });
    // NEJ frågar en gång till (spelet går till en rival); bekräftelsen gäller i tre sekunder
    const saker = () => !!bekrNej && bekrNej.id === f.id && A.t - bekrNej.t < 3;
    knapp(ax + 64, y + 4, 58, 16, saker() ? $t('SÄKER?') : $t('NEJ'), { stil: saker() ? 'rod' : 'dim', namn: 'studios-nej-' + i, klick: () => {
      if (!saker()) { bekrNej = { id: f.id, t: A.t }; return; }
      bekrNej = null; gjort(svara(G, f.id, 'nej'), () => meddela($t`${titel} GÅR TILL EN RIVAL.`, F.orange));
    } });
    text($t('LICENS'), ax, y + 23, F.dim);
    reglage(ax + 27, y + 23, 66, licens, LICENS, LICENS_MAX, (v) => { bud[f.id] = Math.round(v * 100) / 100; }, { namn: 'studios-licens-' + i, farg: F.bla2 });
    text(proc(licens), ax + 122, y + 23, F.guld, { just: 'h' });
    text($t`${proc(chans)} CHANS ATT DE SÄGER JA`, ax, y + 32, chans >= 0.75 ? F.gron2 : chans >= 0.45 ? F.guld : F.rod2);
    knapp(ax, y + 40, 122, 11, $t`FÖRHANDLA · ${proc(licens)}`, { stil: 'bla', namn: 'studios-forhandla-' + i, klick: () => gjort(svara(G, f.id, 'forhandla', { licens }), (r) => {
      if (r.nej) { A.ljud('fel'); meddela($t`${snamn} SA NEJ – ${titel} GÅR TILL EN RIVAL.`, F.rod, s.stj >= 3); }
      else { A.ljud('mynt'); firaAvtal(f, s, $t`AVTAL PÅ ${proc(licens)}! ${titel} KOMMER OM CA ${Math.round(utvecklingsdagar(s.stj) / 30)} MÅNADER.`); }
    }) });
    knapp(ax, y + 55, 122, 12, $t`EXKLUSIVT · ${kr(ex, true)}`, { stil: 'lila', av: G.bolag.kassa < ex, namn: 'studios-exklusivt-' + i, klick: () => gjort(svara(G, f.id, 'exklusivt'), () => { A.ljud('mynt'); firaAvtal(f, s, $t`EXKLUSIVT! ${titel} KOMMER BARA TILL DINA KONSOLER.`); }) });
  }
  // inga förfrågningar: vad studiorna kräver och när de hör av sig
  function tomt() {
    tvRuta(8, 46, 90, 70, null, '', '', true);   // tv:n utan signal
    textB($t('INGA FÖRFRÅGNINGAR JUST NU'), 104, 48, F.text);
    stycke($t('STUDIOS HÖR AV SIG DEN 1:A VARJE MÅNAD NÄR DIN KONSOL ÄR BRA NOG. ÄVEN ETT KONSOLBYGGE LOCKAR – DÅ BLIR SPELET ETT LANSERINGSSPEL. SÄGER DU NEJ ELLER SVARAR FÖR SENT GÅR SPELET TILL EN RIVAL.'), 104, 60, 268, F.dim);
    kravTabell(104, 96, $t('DE STORA SPELEN KRÄVER'));
    // 🤝 p4: STUDIOKONTAKT i butiken – bara där butiken finns och när guiden är klar
    const h = G.handledning;
    if (butikSyns() && (!h || h.klar || h.av)) {
      if (!visadKontakt) { visadKontakt = true; globalThis.stats8?.h('kontakt_visad:tom'); }   // p101: en gång per besök
      knapp(8, 124, 90, 16, $t('STUDIOKONTAKT'), { stil: 'lila', ikon: 'kassett', namn: 'studios-kontakt', klick: () => tillButiken(A, 'studio') });
      stycke($t('NÄSTA STORA STUDIO VÄLJER DIG'), 8, 144, 90, F.dim2);
    }
  }
  // ★★★–★★★★★: betyg och antal hemma som studiorna kräver, och om någon av dina konsoler (eller ett bygge) klarar det
  function kravTabell(x, y, rubrik) {
    const halva = installeradBas(G) / 2, mal = [];
    for (const p of egnaKonsoler(G)) if (p.aktiv) mal.push({ namn: p.namn, betyg: p.betyg, bas: Math.max(p.installerade || 0, halva) });
    for (const pr of konsolProjekt(G)) mal.push({ namn: pr.design.namn, betyg: pr.prognosBetyg ?? 6, bas: halva, bygge: true });
    text(rubrik, x, y, F.guld);
    text($t('BETYG'), x + 120, y, F.dim2); text($t('HEMMA'), x + 170, y, F.dim2);
    text('★–★★', x, y + 9, F.guld); text($t('ALLTID'), x + 120, y + 9, F.gron2);
    [3, 4, 5].forEach((stj, i) => {
      const kk = studioKrav(G, stj), yy = y + 17 + i * 8, ok = mal.some((m) => m.betyg >= kk.betyg && m.bas >= kk.bas);
      text('★'.repeat(stj), x, yy, F.guld);
      text(dec(kk.betyg), x + 120, yy, F.text); text(tal(kk.bas), x + 170, yy, F.text);
      if (mal.length) ikon(ok ? 'bock' : 'kryss', x + 220, yy - 1, ok ? F.gron2 : F.orange2);
    });
    const basta = [...mal].sort((a, b) => b.betyg - a.betyg)[0];
    let ny = G.dag + 1; while (!forstaIManaden(ny) && ny < G.dag + 40) ny++;
    const yy = y + 44;
    if (basta) text(kapa(basta.bygge ? $t`DIN BÄSTA: ${basta.namn} · BETYG ${dec(basta.betyg)} (GISSNING) · ${tal(basta.bas)} HEMMA` : $t`DIN BÄSTA: ${basta.namn} · BETYG ${dec(basta.betyg)} · ${tal(basta.bas)} HEMMA`, 268), x, yy, F.bla2);
    else text($t('INGEN KONSOL ÄN – BÖRJA BYGGA EN I DESIGN'), x, yy, F.orange2);
    text($t`NÄSTA KNACK: ${datumText(ny)}`, x, yy + 8, F.dim);
    if (aktivaEffekter(G).studios < 1) text($t('SPELKRASCHEN: STUDIORNA ÄR FÖRSIKTIGA'), x + 120, yy + 8, F.orange2);
  }

  // ---------- BIBLIOTEK ----------
  function konsoler() {
    const ut = [];
    for (const pr of konsolProjekt(G)) if (spelPa(G, pr.id).length) ut.push({ id: pr.id, namn: pr.design.namn, modell: konsolTel(pr.design).enhet, bas: 0, bygge: true });
    for (const p of [...egnaKonsoler(G)].reverse()) ut.push({ id: p.id, namn: p.namn, modell: konsolTel(p.design).enhet, bas: p.installerade || 0, aktiv: p.aktiv, p });
    return ut;
  }
  function bibl(ctx) {
    const K = konsoler();
    if (!K.length) {
      textB($t('INGA SPEL ÄN'), 8, 48, F.text);
      stycke($t('LANSERA DIN FÖRSTA KONSOL – SPELET I LÅDAN HAMNAR HÄR, OCH SEDAN BÖRJAR STUDIORNA KNACKA PÅ MED SINA SPEL.'), 8, 60, 300, F.dim);
      knapp(8, 82, 90, 12, $t('DESIGNA KONSOL'), { stil: 'gron', klick: () => A.go('design'), namn: 'studios-design' });
      return;
    }
    let v = K.find((k) => k.id === valdKonsol);
    if (!v) { v = K.find((k) => spelPa(G, k.id).length) || K[0]; valdKonsol = v.id; }
    // vänster: konsolerna
    lista(4, 42, 112, 156, K.length, 36, (i, y) => {
      const k = K[i], n = spelPa(G, k.id).length;
      kort(6, y + 1, 106, 34, { vald: k.id === valdKonsol, klick: () => { valdKonsol = k.id; skB.v = 0; }, namn: 'studios-konsol-' + i });
      ritaKonsol2D(ctx, 7, y + 4, k.modell, 1);
      text(kapa(k.namn, 60), 49, y + 5, k.bygge || k.aktiv ? F.text : F.dim);
      text(n === 1 ? $t('1 SPEL') : $t`${n} SPEL`, 49, y + 13, F.dim);
      text(k.bygge ? $t('BYGGS NU') : k.aktiv ? $t`${kortTal(k.bas)} HEMMA` : $t('UTGÅNGEN'), 49, y + 21, k.bygge ? F.orange2 : k.aktiv ? F.bla2 : F.dim2);
    }, skK);
    // höger: spelen till den valda
    const ordning = { utvecklas: 0, vantar: 1, ute: 2, slut: 3 };
    const S = spelPa(G, v.id).sort((a, b) => ordning[a.status] - ordning[b.status] || (b.slappDag ?? b.startDag) - (a.slappDag ?? a.startDag));
    text(kapa(v.namn, 110), 122, 45, F.guld);
    text(v.bygge ? $t('LANSERINGSSPELEN SLÄPPS SAMMA DAG SOM KONSOLEN') : S.length === 1 ? $t`1 SPEL · BIBLIOTEKET LOCKAR ×${dec(bibliotek(G, v.p), 1)} KÖPARE` : $t`${S.length} SPEL · BIBLIOTEKET LOCKAR ×${dec(bibliotek(G, v.p), 1)} KÖPARE`, 374, 45, F.dim, { just: 'h' });
    if (!S.length) { stycke($t('INGA SPEL TILL DEN HÄR KONSOLEN ÄN. SÄG JA NÄR EN STUDIO KNACKAR PÅ, ELLER GÖR ETT EGET SPEL.'), 122, 58, 250, F.dim); return; }
    lista(120, 53, 258, 145, S.length, 30, (i, y) => spelRad(S[i], i, y), skB);
  }
  function spelRad(s, i, y) {
    const x = 122, studio = s.egen ? G.bolag.namn : studioAv(s.studio).namn;
    rect(x, y, 252, 28, F.panel2); rect(x, y, 2, 28, STATUSFARG[s.status] || F.dim2);
    tvMedGlimt('platt', x + 7, y + 4, 34, 20, s.glimt, s.titel, studio, A.t, { fot: false, skugga: false });
    text(kapa($t(s.titel), 112), x + 46, y + 3, F.text);
    text(kapa(s.packin ? $t('SPELET I LÅDAN') : s.egen ? $t('DITT EGET SPEL') : $t(studio), 112), x + 46, y + 11, s.egen ? F.gron2 : F.lila2);
    const stj = s.egen && s.status === 'utvecklas' ? egnaStjarnor(G, s.kval, s.mal) : s.stj;
    stjarnor(x + 46, y + 19, stj);
    const tag = s.exklusiv ? [$t('EXKLUSIVT'), F.lila2] : s.ss ? [$t('SYSTEMSÄLJARE'), F.guld2] : s.lanseringsspel ? [$t('LANSERING'), F.guld2] : null;
    if (tag) text(tag[0], x + 84, y + 20, tag[1]);
    const rx = x + 160;
    if (s.status === 'utvecklas') {
      const kvar = s.egen ? Math.max(0, s.dagar - s.dagNu) : spelKvar(G, s), tot = s.egen ? s.dagar : Math.max(1, s.klarDag - s.startDag);
      text($t`KOMMER OM ${kvar} DAGAR`, rx, y + 4, F.guld);
      matare(rx, y + 13, 88, 3, 1 - kvar / Math.max(1, tot), s.egen ? F.gron : F.bla);
      text(s.egen ? $t('SPELUTVECKLARNA GÖR DET') : $t('STUDION GÖR SPELET'), rx, y + 19, F.dim2);
    } else if (s.status === 'vantar') {
      text($t('KLART!'), rx, y + 4, F.gron2); text($t('SLÄPPS SAMMA DAG'), rx, y + 12, F.dim); text($t('SOM KONSOLEN'), rx, y + 19, F.dim);
    } else {
      // spelet i lådan säljs inte för sig – det drar köpare till konsolen
      if (s.packin) { text($t('FÖLJER MED'), rx, y + 3, F.gron2); text($t('VARJE KONSOL'), rx, y + 10, F.dim); }
      else { text($t`${kortTal(s.salda)} SÅLDA`, rx, y + 3, F.bla2); text(s.egen ? $t`INTÄKT +${kr(s.intakt, true)}` : $t`LICENS +${kr(s.intakt, true)}`, rx, y + 10, F.gron2); }
      knapp(rx, y + 17, 88, 9, s.status === 'slut' ? $t('REKLAMFILM (GAMMAL)') : $t('REKLAMFILM'), { stil: 'lila', namn: 'studios-reklam-' + i,
        klick: () => A.go('reklam', { spel: s.id, tillbaka: 'studios', tillbakaOpts: { flik: 'bibliotek', konsol: valdKonsol } }) });
    }
  }

  // ---------- EGNA SPEL ----------
  function egna(ctx) {
    const s = egetPagar(G), utv = spelutvecklare(G);
    // vänster: spelutvecklarna och spelet de gör
    rect(190, 42, 1, 156, F.hi);   // skiljelinjen mellan vänster och höger
    text($t('SPELUTVECKLARNA'), 9, 46, F.guld);
    if (s) {
      tvRuta(8, 54, 84, 64, s.glimt, s.titel, G.bolag.namn);
      text(kapa($t(s.titel), 90), 96, 58, F.text);
      text(kapa($t`TILL ${konsolNamn(s.konsol)}`, 90), 96, 66, F.dim);
      text($t`DAG ${s.dagNu} AV ${s.dagar}`, 96, 78, F.text);
      text($t('BLIR CA'), 96, 90, F.dim); stjarnor(96, 98, egnaStjarnor(G, s.kval, s.mal));
      matare(9, 122, 174, 5, s.dagNu / Math.max(1, s.dagar), F.gron, { segment: 10 });
      text($t`PUTS ${s.kval} AV ${s.mal}`, 9, 132, F.gron2);
      // en grön prick per kvalitetssteg (spelutvecklarna lägger dem vid borden)
      for (let i = 0; i < s.mal; i++) { const px = 9 + (i % 29) * 6, py = 141 + Math.floor(i / 29) * 6; rect(px, py, 4, 4, i < s.kval ? F.gron2 : F.lo); if (i < s.kval) rect(px, py, 4, 1, ljusa(F.gron2, 0.4)); }
      text($t`${utv.length} SPELUTVECKLARE · ${kr(500 * utv.length)}/DAG`, 9, 160, F.dim);
      if (!banorFinns(G)) stycke($t('HELA INTÄKTEN ÄR DIN, MINUS 30 % TILL TILLVERKNINGEN.'), 9, 172, 174, F.dim2);
    } else if (!utv.length) {
      tvRuta(8, 54, 84, 64, null, '', '', true);
      stycke($t('INGEN SPELUTVECKLARE ÄN. ANSTÄLL EN I PERSONAL – DE GÖR EGNA SPEL SOM GER HELA INTÄKTEN, OCH SPELET I LÅDAN TILL NÄSTA KONSOL.'), 9, 122, 174, F.dim);
      knapp(9, 160, 80, 12, $t('PERSONAL'), { stil: 'rosa', klick: () => A.go('personal'), namn: 'studios-personal' });
    } else {
      tvRuta(8, 54, 84, 64, null, '', '', true);
      textB($t('LEDIGA'), 96, 60, F.gron2);
      stycke($t('VÄLJ ETT SPEL TILL HÖGER OCH TRYCK STARTA.'), 96, 72, 88, F.dim);
      utv.slice(0, 4).forEach((p, i) => { text(kapa(p.namn, 100), 9, 124 + i * 9, F.text); stjarnor(130, 123 + i * 9, p.stjarnor, 5); });
      if (utv.length > 4) text($t`+${utv.length - 4} TILL`, 9, 160, F.dim);
    }
    if (utv.length && banorFinns(G)) banorRad();
    // höger: nästa egna spel. Titlarna forskas fram i FORSKNING → SPELIDÉER (0.4.0); ett spel kan göras till en konsol
    // som säljs eller till en som är byggd men inte lanserad (buggjakten) – då släpps spelet samma dag som konsolen.
    // Vissa titlar kräver en viss sorts konsol, en funktion eller delar (saknarTitel visar vad som fattas).
    const reserverade = new Set(G.projekt.map((pr) => pr.design?.packin?.id).filter(Boolean));
    // remasters (0.6.0) sist i listan: gamla egna hits som kan göras om med den egna spelmotorn
    const L = [...egnaSpelLediga(G).filter((e) => !reserverade.has(e.id)), ...remasterLediga(G)];
    text($t('NÄSTA EGNA SPEL'), 196, 46, F.guld);
    if (!L.length) {
      const ide = EGNA_SPEL.filter((e) => e.fp && !G.forskning.klara.includes(titelNod(e.id))).sort((a, b) => a.ar - b.ar)[0];
      stycke($t('INGA FORSKADE SPELIDÉER KVAR. FORSKA FRAM NYA I FORSKNING (SPELIDÉER) – SEDAN KAN SPELUTVECKLARNA GÖRA DEM.') + (ide ? ' ' + $t`NÄSTA IDÉ: ${$t(ide.titel)} (${ide.ar}).` : ''), 196, 56, 178, F.dim);
      knapp(196, 100, 80, 12, $t('FORSKNING'), { stil: 'bla', klick: () => A.go('forskning', ide ? { nod: titelNod(ide.id) } : {}), namn: 'studios-forskning' });
      return;
    }
    let E = L.find((e) => e.id === valtEget); if (!E) { E = L[0]; valtEget = E.id; }
    const mal = spelKonsoler(G);
    let p = mal.find((x) => x.id === egenKonsol); if (!p && mal.length) { p = mal[mal.length - 1]; egenKonsol = p.id; }
    lista(194, 52, 184, 72, L.length, 14, (i, y) => {
      const e = L[i], ok = !p || !saknarTitel(p.design, e).length, sarskild = e.enhet || e.funk || (e.kraver && Object.keys(e.kraver).length);
      kort(196, y, 176, 13, { vald: e.id === E.id, klick: () => { valtEget = e.id; }, namn: 'studios-eget-' + i });
      text(kapa($t(e.titel), 110), 200, y + 4, ok ? F.text : F.dim);
      text(String(e.ar), 368, y + 4, F.dim2, { just: 'h' });
      if (sarskild && !e.remasterAv) ikon(ok ? 'bock' : 'kryss', 342, y + 3, ok ? F.gron2 : F.rod2);
      if (!e.remasterAv && serieFans(G, e)) ikon('stjarna', 330, y + 3, F.guld);   // uppföljare: fansen väntar
    }, skE);
    text($t('TILL KONSOL'), 196, 128, F.dim);
    if (!mal.length) text($t('INGEN KONSOL ÄN – LANSERA ELLER BYGG EN'), 196, 137, F.orange2);
    let cx = 196;
    for (const q of mal.slice(-4)) {
      const namn = q.ny ? $t`${q.namn} (NY)` : q.namn, w = Math.min(86, tw(namn) + 8); if (cx + w > 376) break;
      cx += chip(cx, 135, kapa(namn, w - 8), { aktiv: q.id === egenKonsol, klick: () => { egenKonsol = q.id; }, w }) + 3;
    }
    const brist = p ? saknarTitel(p.design, E) : [];
    const krav = [...(E.enhet ? [kEnhetAv(E.enhet).namn] : []), ...(E.funk ? [K_FUNKTIONER.find((f) => f.id === E.funk)?.namn || E.funk] : []),
      ...Object.entries(E.kraver || {}).map(([g, id]) => kDelAv(g, id)?.namn || id.toUpperCase())].map((x) => $t(x));
    const fans = !E.remasterAv && serieFans(G, E);
    if (p && brist.length) text(kapa($t`KONSOLEN SAKNAR: ${brist.map((x) => $t(x)).join(', ')}`, 178), 196, 149, F.rod2);
    else if (fans) text(kapa($t`UPPFÖLJARE TILL ${fans.titel}: FANSEN GER +1 ★`, 178), 196, 149, F.guld);
    else if (E.remasterAv) text(kapa($t`REMASTER: HALVA TIDEN, SÄLJER ${Math.round(REMASTER_SALJ * 100)} %`, 178), 196, 149, F.guld);
    else if (krav.length) text(kapa($t`KRÄVER: ${krav.join(', ')}`, 178), 196, 149, F.gron2);
    else text($t('KRÄVER INGET SÄRSKILT'), 196, 149, F.dim);
    const dagar = E.remasterAv ? Math.max(4, Math.ceil(spelDagar(G) / 2)) : spelDagar(G);
    text(utv.length ? (p?.ny ? $t`CA ${dagar} DAGAR · SLÄPPS MED KONSOLEN` : $t`TID CA ${dagar} DAGAR · ${kr(500 * utv.length)}/DAG`) : $t('ANSTÄLL EN SPELUTVECKLARE FÖRST'), 196, 158, utv.length ? F.dim : F.orange2);
    const hinder = s ? $t('TEAMET GÖR REDAN ETT SPEL') : !utv.length ? $t('INGEN SPELUTVECKLARE') : !p ? $t('INGEN KONSOL ÄN') : brist.length ? $t('KONSOLEN KLARAR INTE SPELET') : null;
    knapp(196, 172, 178, 16, hinder || kapa($t`STARTA ${$t(E.titel)}`, 170, BIG), { stil: 'gron', F: hinder ? undefined : BIG, av: !!hinder, namn: 'studios-eget-starta',
      klick: () => gjort(startaEgetSpel(G, E.id, p.id), () => { A.ljud('mynt'); meddela($t`SPELUTVECKLARNA BÖRJAR GÖRA ${$t(E.titel)}!`); }) });
  }

  // 🚀 kapitel 2 (0.24.0): NYA BANOR till det egna spelet som står på tur – ett tryck, kostar FP
  function banorRad() {
    const b = banorSpel(G), vila = banorVila(G), fp = $t`${BANOR_FP} FP`;
    text(kapa(vila ? $t`TEAMET SAMLAR NYA IDÉER: ${vila} DAGAR` : b ? $t`NYA BANOR: ${$t(b.titel)}` : $t('NYA BANOR: INGET SPEL STÅR PÅ TUR'), 174), 9, 170, b && !vila ? F.lila2 : F.dim2);
    knapp(9, 180, 174, 16, $t`GÖR NYA BANOR · ${fp}`, { stil: 'lila', av: !b || !!vila || G.bolag.fp < BANOR_FP, namn: 'studios-banor',
      klick: () => gjort(nyaBanor(G, b?.id), (r) => { A.ljud('mynt'); meddela($t`${$t(r.spel.titel)} FÅR NYA BANOR!`, F.lila); }) });
  }

  // ---------- ARKAD ----------
  // Vänster: hallen med sex platser (maskinerna visar spelets glimt, en spelare står vid varje maskin som drar folk).
  // Höger: de egna spelen som kan ställas ut och STÄLL UT. Tryck på en maskin för att se vad den tjänar eller ta bort den.
  function arkad(ctx) {
    const M = arkadMaskiner(G), era = arkadEra(G);
    rect(190, 42, 1, 156, F.hi);   // skiljelinjen mellan vänster och höger
    text($t('ARKADHALLEN I PIXELSTAD'), 9, 46, F.guld);
    // hallen: vägg med neonlist, rutigt golv
    const hx = 8, hy = 54, hw = 176, hh = 84, golv = hy + 52;
    rect(hx, hy, hw, golv - hy, 0x1a1030);
    const neon = Math.floor(A.t * 3) % 2 ? 0xff5aa8 : 0xe04890;
    rect(hx, hy + 3, hw, 1, neon); rect(hx, hy + 6, hw, 1, 0x3a7ae0);
    for (let gy = golv; gy < hy + hh; gy += 6) for (let gx = hx; gx < hx + hw; gx += 6) rect(gx, gy, Math.min(6, hx + hw - gx), Math.min(6, hy + hh - gy), ((gx - hx) / 6 + (gy - golv) / 6) % 2 ? 0x2a1c3a : 0x221630);
    rect(hx, golv, hw, 1, 0x3a2a50);
    for (let i = 0; i < ARKAD_PLATSER; i++) {
      const cx = hx + 3 + i * 29, cy = golv - 44, m = M[i], s = m && G.k.spel.find((x) => x.id === m.spel);
      if (!s) {   // ledig plats: streckad ram och ett plus
        for (let j = 0; j < 25; j += 3) { rect(cx + j, cy, 1, 1, F.lo); rect(cx + j, cy + 49, 1, 1, F.lo); }
        for (let j = 0; j < 50; j += 3) { rect(cx, cy + j, 1, 1, F.lo); rect(cx + 24, cy + j, 1, 1, F.lo); }
        rect(cx + 10, cy + 24, 5, 1, F.dim2); rect(cx + 12, cy + 22, 1, 5, F.dim2);
        continue;
      }
      const farg = [0xc0302a, 0x2a6ac0, 0x2a9a4a, 0x8a3ac0, 0xd08a1a, 0x1a9a9a][i % 6], mork = mixa(farg, 0x000000, 0.4);
      rect(cx + 2, cy + 50, 23, 2, 0x0a0614);   // skugga på golvet
      rect(cx, cy, 25, 50, farg); rect(cx, cy, 1, 50, ljusa(farg, 0.3)); rect(cx + 24, cy, 1, 50, mork);
      rect(cx + 1, cy + 1, 23, 7, 0x10081a);   // skylten
      rect(cx + 2, cy + 2, 21, 5, Math.floor(A.t * 2 + i) % 2 ? ljusa(farg, 0.5) : ljusa(farg, 0.25));
      rect(cx + 2, cy + 9, 21, 17, 0x10081a);
      glimtRuta(ctx, s.glimt, s.titel, G.bolag.namn, A.t + i, cx + 3, cy + 10, 19, 15);
      rect(cx - 1, cy + 27, 27, 6, mixa(farg, 0x000000, 0.2)); rect(cx - 1, cy + 27, 27, 1, ljusa(farg, 0.35));   // spakarna
      rect(cx + 5, cy + 25, 1, 4, 0x202020); rect(cx + 4, cy + 24, 3, 2, 0xe03a3a);
      rect(cx + 13, cy + 29, 2, 2, 0xffd23f); rect(cx + 17, cy + 29, 2, 2, 0x3ad0ff);
      rect(cx + 2, cy + 34, 21, 1, mork);
      rect(cx + 10, cy + 38, 5, 6, 0x10081a); rect(cx + 12, cy + 39, 1, 4, Math.floor(A.t * 4 + i) % 3 ? 0xff9a2a : 0x803a10);   // myntinkastet
      // a103: en spelare vid maskinen (bakifrån: hår, nacke och öron) och fler som tittar på ju fler stjärnor spelet
      // har – de står framför och vänder ansiktet mot oss. Ett mynt flyger upp ur myntinkastet när dagens intäkt kommer.
      if (arkadPerDag(G, m) > 0 && era > 0.2) {
        const bob = Math.floor(A.t * 3 + i * 1.7) % 2, px = cx + 9, py = golv + 10 - bob, har = [0x3a2414, 0x6a3a1a, 0xd8a050, 0x1a1a1a][i % 4];
        rect(px + 1, py, 5, 6, 0xe0a878); rect(px + 1, py, 5, 3, har); rect(px, py + 2, 1, 2, 0xc88a5a); rect(px + 6, py + 2, 1, 2, 0xc88a5a);   // huvudet
        rect(px, py + 6, 7, 7, [0x3a7ae0, 0xe04890, 0x2a9a4a, 0xd08a1a][(i + 1) % 4]);
        rect(px + 1, py + 13, 2, 4, 0x22223a); rect(px + 4, py + 13, 2, 4, 0x22223a);
        const fler = Math.min(2, Math.max(0, (s.stj || 1) - 2 + (era >= 1 ? 1 : 0)));
        for (let k = 0; k < fler; k++) {
          const ax = cx + (k ? 20 : -1), ay = golv + 15 - (Math.floor(A.t * 2 + i + k) % 2), hy2 = [0x6a3a1a, 0x1a1a1a, 0xd8a050][(i + k) % 3];
          rect(ax, ay, 5, 5, 0xe0a878); rect(ax, ay, 5, 2, hy2); rect(ax + 1, ay + 2, 1, 1, 0x1a1020); rect(ax + 3, ay + 2, 1, 1, 0x1a1020); rect(ax + 2, ay + 4, 1, 1, 0xb05a4a);   // ansiktet
          rect(ax, ay + 5, 5, 6, [0x2a9a4a, 0xd08a1a, 0x8a3ac0][(i + k) % 3]); rect(ax + 1, ay + 11, 1, 3, 0x22223a); rect(ax + 3, ay + 11, 1, 3, 0x22223a);
        }
      }
      if (myntDag !== G.dag) myntT[i] = A.t;   // ny dag: maskinens mynt för dagen
      const mt = A.t - (myntT[i] ?? -9);
      if (mt >= 0 && mt < 0.9) { const my = cy + 36 - Math.round(mt * 26); rect(cx + 11, my, 3, 3, 0xffd23f); rect(cx + 11, my, 1, 1, 0xfff8ec); rect(cx + 13, my + 2, 1, 1, 0xb8861a); }
      if (valdMaskin === s.id) ram(cx - 2, cy - 2, 29, 54, F.guld);
      hit(cx - 2, cy - 2, 29, 60, { klick: () => { valdMaskin = valdMaskin === s.id ? null : s.id; }, namn: 'arkad-maskin-' + i });
    }
    myntDag = G.dag;
    // under hallen: vad maskinerna tjänar, eller den valda maskinen
    const vm = M.find((m) => m.spel === valdMaskin), vs = vm && G.k.spel.find((x) => x.id === vm.spel);
    if (M.length) text(kapa($t`I DAG ${kr(arkadIdag(G))} · TOTALT ${kr(G.k.arkad.intakt)}`, 176), 9, 142, F.gron2);
    if (vs) {
      text(kapa($t(vs.titel), 120), 9, 152, F.text); stjarnor(136, 151, vs.stj || 1);
      text(kapa($t`${kr(arkadPerDag(G, vm))}/DAG · ${G.dag - vm.dag} DAGAR I HALLEN`, 176), 9, 162, F.dim);
      knapp(9, 172, 70, 16, $t('TA BORT'), { stil: 'rod', namn: 'arkad-ta-bort', klick: () => { taBortMaskin(G, vs.id); valdMaskin = null; meddela($t`${$t(vs.titel)} ÄR BORTPLOCKAD UR HALLEN.`, F.orange); } });
    } else if (M.length) stycke(era < 1 ? $t('FOLK SPELAR HELLRE HEMMA NU – MASKINERNA TJÄNAR ALLT MINDRE.') : $t('EN MASKIN DRAR MINDRE FOLK MED ÅREN. TRYCK PÅ EN MASKIN FÖR ATT SE DEN.'), 9, 152, 174, F.dim);
    else stycke($t('STÄLL UT DINA EGNA SPEL SOM ARKADMASKINER. VARJE MASKIN GER MYNT VARJE DAG – PENGAR IN INNAN KONSOLEN SÄLJER.'), 9, 144, 174, F.dim);
    // höger: spelen som kan ställas ut
    text($t('STÄLL UT ETT EGET SPEL'), 196, 46, F.guld);
    if (!arkadOppen(G)) { stycke($t('ARKADHALLARNA TAR INTE EMOT NYA MASKINER. ALLA SPELAR HEMMA PÅ KONSOLEN NU.'), 196, 58, 178, F.dim); return; }
    const L = arkadLediga(G);
    if (!L.length) {
      stycke(M.length ? $t('ALLA DINA EGNA SPEL STÅR REDAN I HALLEN. GÖR FLER I EGNA SPEL.') : $t('INGET EGET SPEL ATT STÄLLA UT ÄN. NÄR ETT EGET SPEL ÄR UTE KAN DET BLI EN ARKADMASKIN.'), 196, 58, 178, F.dim);
      knapp(196, 100, 80, 14, $t('EGNA SPEL'), { stil: 'bla', klick: () => { flik = 'egna'; }, namn: 'arkad-egna' });
      return;
    }
    let E = L.find((s) => s.id === valtArkad); if (!E) { E = L[0]; valtArkad = E.id; }
    lista(194, 54, 184, 84, L.length, 14, (i, y) => {
      const s = L[i];
      kort(196, y, 176, 13, { vald: s.id === E.id, klick: () => { valtArkad = s.id; }, namn: 'arkad-spel-' + i });
      text(kapa($t(s.titel), 120), 200, y + 4, F.text);
      stjarnor(334, y + 3, s.stj || 1);
    }, skA);
    const pris = arkadPris(G), full = M.length >= ARKAD_PLATSER;
    text(kapa($t`CA ${kr(arkadPerDag(G, { spel: E.id, dag: G.dag }))}/DAG I BÖRJAN`, 178), 196, 144, F.gron2);
    text($t`${M.length} AV ${ARKAD_PLATSER} PLATSER UPPTAGNA`, 196, 154, full ? F.orange2 : F.dim);
    knapp(196, 172, 178, 16, full ? $t('HALLEN ÄR FULL') : kapa($t`STÄLL UT · ${kr(pris)}`, 170, BIG), { stil: 'gron', F: full ? undefined : BIG, av: full, namn: 'arkad-stall-ut',
      klick: () => gjort(stallUt(G, E.id), () => { A.ljud('arkad'); valdMaskin = E.id; meddela($t`${$t(E.titel)} STÅR NU I ARKADHALLEN!`); }) });
  }

  // ---------- LÅNA ----------
  function lana(ctx) {
    const B = konsolProjekt(G).filter((pr) => pr.status === 'bygger');
    let pr = B.find((x) => x.id === valtBygge); if (!pr && B.length) { pr = B[0]; valtBygge = pr.id; }
    rect(190, 42, 1, 156, F.hi);   // skiljelinjen mellan vänster och höger
    text($t('KONSOLBYGGET'), 9, 46, F.guld);
    if (!pr) {
      stycke($t('INGET KONSOLBYGGE PÅGÅR. DESIGNA EN NY KONSOL – UNDER BYGGET KAN EN STUDIO LÅNA UT EN UTVECKLARE SÅ ATT DET GÅR FORTARE.'), 9, 58, 174, F.dim);
      knapp(9, 92, 90, 12, $t('DESIGNA KONSOL'), { stil: 'gron', klick: () => A.go('design'), namn: 'studios-design' });
    } else {
      let cx = 9;
      if (B.length > 1) for (const b of B) cx += chip(cx, 53, kapa(b.design.namn, 70), { aktiv: b.id === pr.id, klick: () => { valtBygge = b.id; } }) + 3;
      const y0 = B.length > 1 ? 66 : 56;
      for (let j = 0; j < 62; j++) rect(8, y0 + j, 82, 1, mixa(0x1c2050, 0x0e1230, j / 62));
      visaKonsol({ x: 8, y: y0, w: 82, h: 62 }, pr.design, { vy: 'auto', spin, pitch: 0.32, ctx });
      const mjuk = pr.fas === 'mjukvara', nu = mjuk ? pr.spelDagNu : pr.dagNu, tot = Math.max(1, mjuk ? pr.spelDagar : pr.dagar);
      text(kapa(pr.design.namn, 88), 95, y0 + 2, F.text);
      text(mjuk ? $t('MJUKVARA') : $t('HÅRDVARA'), 95, y0 + 12, mjuk ? F.gron2 : F.bla2);
      if (mjuk && pr.design.packin) text(kapa($t(pr.design.packin.titel), 88), 95, y0 + 20, F.dim);
      text($t`DAG ${nu} AV ${tot}`, 95, y0 + 30, F.text);
      matare(95, y0 + 39, 86, 4, nu / tot, mjuk ? F.gron : F.orange);
      const ly = y0 + 68;
      if (pr.lanad) { ikon('team', 9, ly, F.guld); text(kapa($t`LÅNAD FRÅN ${$t(pr.lanad.namn)}`, 160), 19, ly + 1, F.guld); stycke($t('BYGGET GÅR 25 % FORTARE OCH DEN LÅNADE LÄGGER EGNA PRICKAR.'), 9, ly + 11, 174, F.dim); }
      else stycke($t('INGEN LÅNAD UTVECKLARE ÄN. VÄLJ EN STUDIO TILL HÖGER.'), 9, ly, 174, F.dim);
    }
    // höger: studiorna som kan låna ut
    const S = lanbaraStudios(G), pris = lanePris(G);
    text($t('STUDIOS SOM KAN LÅNA UT'), 196, 46, F.guld);
    stycke($t`EN STUDIO SOM GÖR SPEL TILL DIG LÅNAR UT EN ★★★-UTVECKLARE TILL BYGGET FÖR ${kr(pris)}.`, 196, 55, 178, F.dim);
    if (!S.length) { stycke($t('INGEN STUDIO KÄNNER ER ÄN. SÄG JA TILL EN FÖRFRÅGAN – SEDAN KAN DE LÅNA UT FOLK.'), 196, 78, 178, F.orange2); return; }
    lista(194, 72, 184, 126, S.length, 26, (i, y) => {
      const st = S[i], [rt, rc] = RELATION(G.k.relation[st.id] || 0), spel = G.k.spel.filter((s) => s.studio === st.id).map((s) => $t(s.titel));
      rect(196, y, 176, 24, F.panel2);
      text(kapa($t(st.namn), 100), 200, y + 3, F.text); text(rt, 200, y + 10, rc);
      text(kapa(spel.join(', '), 100), 200, y + 17, F.dim2);
      const av = !pr || !!pr.lanad || G.bolag.kassa < pris;
      knapp(304, y + 6, 64, 12, pr?.lanad?.studio === st.id ? $t('LÅNAD') : $t`LÅNA · ${kr(pris, true)}`, { stil: 'orange', av, namn: 'studios-lana-' + i,
        klick: () => gjort(lanaUtvecklare(G, pr.id, st.id), () => { A.ljud('mynt'); meddela($t`${$t(st.namn)} LÅNAR UT EN UTVECKLARE TILL ${pr.design.namn}!`); }) });
    }, skL);
  }

  // ---------- RIVALER ----------
  function rivaler(ctx) {
    const R = aktivaRivalKonsoler(G).sort((a, b) => b.lanseradDag - a.lanseradDag);
    const egen = egnaKonsoler(G).filter((p) => p.aktiv).sort((a, b) => b.betyg - a.betyg)[0];
    text($t('RIVALKONSOLERNA PÅ MARKNADEN'), 8, 46, F.guld);
    if (egen) text(kapa($t`DIN BÄSTA: ${egen.namn} · ${dec(egen.betyg)}`, 120), 250, 46, F.bla2, { just: 'h' });
    if (!R.length) stycke($t('INGA RIVALER SÄLJER JUST NU.'), 8, 58, 240, F.dim);
    lista(4, 54, 250, 144, R.length, 34, (i, y) => {
      const r = R[i], c = !egen ? F.guld : r.betyg > egen.betyg ? F.rod2 : r.betyg < egen.betyg ? F.gron2 : F.guld;
      rect(6, y, 244, 32, F.panel2);
      ritaKonsol2D(ctx, 8, y + 2, r.modell, 1);
      text(kapa($t(r.namn), 140), 52, y + 4, F.text);
      text(kapa(`${$t(r.bolag)} · ${arAv(r.lanseradDag)} · ${$t(kEnhetAv(r.enhet).namn)}`, 150), 52, y + 12, F.dim);
      text($t`${kr(r.pris)} · SÄLJS TILL ${arAv(r.slutDag)}`, 52, y + 20, F.dim2);
      textB(dec(r.betyg), 244, y + 6, c, { just: 'h' });
      text($t('BETYG'), 244, y + 17, F.dim2, { just: 'h' });
    }, skR);
    // spelen som gick till rivalerna
    const T = [...G.k.tagna].reverse().map(spelAv).filter(Boolean);
    rect(258, 42, 1, 156, F.hi);
    text($t`SPEL HOS RIVALERNA (${T.length})`, 263, 46, F.guld);
    if (!T.length) { stycke($t('INGA ÄN. SPEL SOM DU SÄGER NEJ TILL, INTE HINNER SVARA PÅ ELLER SOM INGEN TAR GÅR TILL EN RIVAL.'), 263, 56, 112, F.dim); return; }
    lista(260, 54, 118, 144, T.length, 18, (i, y) => {
      const s = T[i];
      rect(262, y, 112, 16, F.panel2);
      text(kapa($t(s.titel), 104), 265, y + 2, F.text);
      // studion börjar ett mellanrum efter stjärnorna (stjärntecknet är lika brett som avståndet till nästa)
      const sx = 265 + tw('★'.repeat(s.stj)) + 4;
      text('★'.repeat(s.stj), 265, y + 9, F.guld); text(kapa($t(studioAv(s.studio).namn), 374 - sx), sx, y + 9, F.dim);
    }, skT);
  }
}
