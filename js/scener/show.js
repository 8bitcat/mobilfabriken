// LANSERINGSSHOWEN – spelets belöningsögonblick (8 sekunder, går att hoppa över).
// Ridån går upp, telefonen står i strålkastarna, staplarna TEKNIK/DESIGN/PUTS fylls, betyget rullar upp
// och tre tidningar säger sitt. Betyget visas aldrig innan ridån gått upp.
// En konsol (konsolspelet) avslöjas i 3D med visaKonsol, speltidningarna (K_TIDNINGAR) recenserar den, spelet
// i lådan står under namnet, och efter betyget kan man se konsolens reklamfilm (scenen 'reklam').
import { U, F, W, H, rect, ram, text, textB, knapp, panel, papper, ikon, hit, tw, kapa, matare, stycke, ljusa, mixa, BIG } from '../core/ui.js';
import { Pix, mix, mul, hash, bayer, glod, disc, ramp, kant, VARM, DJUP } from '../art/kit.js';
import * as Vy3d from '../telefon/vy3d.js';
import { visaKonsol } from '../konsol/konsol-vy.js';
import { konfetti } from '../core/notiser.js';
import { telAv } from '../sim/design.js';
import { rimligtPris } from '../sim/marknad.js';
import { kr, dec, tal } from '../sim/bas.js';
import { K_TIDNINGAR } from '../data/konsol-varld.js';
import { $t } from '../core/i18n.js';
import { betygOgonblick } from '../core/betyg.js';
import { startKanVisas, startVisad } from '../core/kop.js';   // ⭐ Apples betygsruta efter ett riktigt bra betyg (appen 1.2)

// 💰 p4 (0.14.0): tillbaka från showen föreslår butiken FORSKNINGSPAKET («nästa telefon bättre?») – en gång per bolag,
// inte medan guiden pågår (då väntar förslaget till nästa show)
// 🎁 p5: första gången (guiden klar, Apple har ett pris) kommer i stället erbjudandet om STARTPAKET – en gång per enhet
function erbjudFp(G) {
  const h = G.handledning; if (h && !h.klar && !h.av && h.steg > 0) return;
  if (startKanVisas()) { startVisad(); G.ko.push({ typ: 'startpaket', dag: G.dag, ljud: 'butik' }); return; }
  if (G.flaggor.erbjudFp) return;
  G.flaggor.erbjudFp = true; G.ko.push({ typ: 'brist', vad: 'show', dag: G.dag });
}
let SCEN = null;
const SX = 116;   // scenens mitt (betygskortet står till höger)
function scenBild() {
  if (SCEN) return SCEN;
  const P = new Pix(W, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) P.px(x, y, mix(0x0a0818, 0x1a1238, y / H + (bayer(x, y) - 0.5) * 0.08));
  // strålkastarkäglor (ditherade)
  const kon = (x0, y0, x1, w1, c) => { for (let y = y0; y < 150; y++) { const t = (y - y0) / (150 - y0), cx = x0 + (x1 - x0) * t, hw = 2 + w1 * t; for (let x = Math.floor(cx - hw); x <= cx + hw; x++) if (bayer(x, y) < 0.35 * (1 - t * 0.5)) P.px(x, y, c, 0.5); } };
  kon(10, 0, SX - 34, 30, 0xffe8a0); kon(226, 0, SX + 34, 30, 0xffe8a0); kon(SX, 0, SX, 24, 0xf4e4ff);
  // podium i tre steg
  const steg = (x, y, w, h, c) => { const R = ramp(c); P.rect(x, y, w, h, R.base); P.hl(x, y, w, R.hi); P.hl(x, y + 1, w, mix(R.hi, R.base, 0.5)); P.hl(x, y + h - 1, w, R.lo); P.box(x - 1, y - 1, w + 2, h + 2, kant(c)); for (let i = 0; i < w; i += 6) P.px(x + i, y + 3, 0xffd23f); };
  steg(SX - 72, 150, 144, 10, 0x3a2a6a); steg(SX - 54, 141, 108, 10, 0x4a3a8a); steg(SX - 36, 133, 72, 9, 0x5a4aa8);
  glod(P, SX, 133, 46, 8, 0xc48bff, 0.3, 3);
  // neonbågar
  for (let a = 0; a < 70; a++) { const v = Math.PI * (1.05 + a / 70 * 0.9); P.px(Math.round(SX + Math.cos(v) * 104), Math.round(150 + Math.sin(v) * 110), 0xff40c8); P.px(Math.round(SX + Math.cos(v) * 110), Math.round(150 + Math.sin(v) * 116), 0x4ff0ff); }
  // publiken
  for (let r = 0; r < 3; r++) for (let i = 0; i < 26; i++) {
    const x = i * 15 + (r % 2) * 7 - 4, y = 170 + r * 14, c = mix(0x1a1430, 0x2a2048, r / 2), s = hash(i, r, 3);
    disc(P, x + 6, y, 5, 5, (px, py) => P.px(px, py, c)); P.rect(x, y + 4, 12, 14, c);
    P.hl(x + 2, y - 5, 8, mix(c, 0xc48bff, 0.4));
    if (s > 0.6) { P.rect(x + 9, y - 8, 2, 3, 0xbfe8ff); glod(P, x + 10, y - 7, 3, 3, 0xbfe8ff, 0.4, 2); }
    if (s < 0.25) { P.line(x + 1, y + 4, x - 2, y - 6, c); P.line(x + 11, y + 4, x + 14, y - 6, c); }
  }
  SCEN = P.flush(); return SCEN;
}
function ridå(ctx, oppen) {
  // röd sammet, går isär. 3D-telefonen ligger i ett eget lager ovanpå – ridåhalvorna klipper bort den
  const bredd = Math.round((W / 2) * (1 - oppen));
  Vy3d.skymma({ x: 0, y: 14, w: bredd, h: H - 14 }); Vy3d.skymma({ x: W - bredd, y: 14, w: bredd, h: H - 14 });
  for (let x = 0; x < bredd; x++) {
    const v = (x % 16) / 16, c = mix(0x8a1020, 0xd03040, Math.sin(v * Math.PI) * 0.8);
    ctx.fillStyle = '#' + c.toString(16).padStart(6, '0');
    ctx.fillRect(x, 14, 1, H - 14); ctx.fillRect(W - 1 - x, 14, 1, H - 14);
  }
  if (bredd > 2) { ctx.fillStyle = '#e8b230'; ctx.fillRect(0, 14, W, 4); }
}
function citat(p) {
  const T = p.staplar.teknik, D = p.staplar.design, P = p.staplar.puts;
  return [
    [$t('MOBILTIDNINGEN'), T >= 1 ? $t('TOPPMODERN TEKNIK RAKT IGENOM.') : T >= 0.85 ? $t('GEDIGEN TEKNIK, INGA ÖVERRASKNINGAR.') : T >= 0.65 ? $t('HALKAR EFTER PÅ NÅGRA DELAR.') : $t('TEKNIKEN ÄR FRÅN I FJOL.')],
    [$t('SIGNALEN'), D >= 0.8 ? $t('ÅRETS VACKRASTE TELEFON.') : D >= 0.6 ? $t('SNYGG OCH GENOMTÄNKT.') : D >= 0.45 ? $t('DEN NYA KROPPEN VÄNDER HUVUDEN.') : $t('SER UT SOM EN TEGELSTEN.')],
    [$t('BYTESIZE'), p.buggar >= 5 ? $t('BUGGIGARE ÄN ETT MYRBO. AJ.') : P < 0.45 ? $t('STRESSAT OCH OPUTSAT. MER FORSKNING!') : P < 0.75 ? $t('OKEJ, MEN KÄNNS LITE OFÄRDIG.') : $t('KNAPPT EN BUGG I SIKTE. GEDIGET.')],
  ];
}
// speltidningarna om en konsol: den sakliga om tekniken, den designglada om lådan och den elaka om buggar och puts
// (i den ordning K_TIDNINGAR står: DATORMAGAZINET, SUPERSPEL, GAMERIKA)
function konsolCitat(p) {
  const T = p.staplar.teknik, D = p.staplar.design, P = p.staplar.puts, namn = (lynne, fall) => (K_TIDNINGAR.find((x) => x.lynne === lynne) || { namn: fall }).namn;
  return [
    // varje citat ryms på en rad i kortet (högst 132 px med citattecknen)
    [namn('saklig', $t('DATAPRESSEN')), T >= 1 ? $t('ETT KRAFTPAKET. SPELEN FLYGER.') : T >= 0.85 ? $t('GEDIGET. INGA ÖVERRASKNINGAR.') : T >= 0.65 ? $t('HALKAR EFTER RIVALERNA LITE.') : $t('TEKNIKEN ÄR FRÅN I FJOL.')],
    [namn('design', $t('PIXELPRESS')), D >= 0.8 ? $t('ÅRETS SNYGGASTE KONSOL.') : D >= 0.6 ? $t('SNYGG OCH GENOMTÄNKT.') : D >= 0.45 ? $t('EN LÅDA SOM VÄNDER HUVUDEN.') : $t('SER UT SOM EN BRÖDROST.')],
    [namn('elak', $t('SPELKRITIKERN')), p.buggar >= 5 ? $t('KRASCHAR VAR FEMTE MINUT. AJ.') : P < 0.45 ? $t('OPUTSAD. MER FORSKNING!') : P < 0.75 ? $t('OKEJ, MEN KÄNNS LITE OFÄRDIG.') : $t('KNAPPT EN BUGG I SIKTE. TYVÄRR.')],
  ];
}
const omdome = (b) => (b < 4 ? $t('USEL') : b < 5 ? $t('SVAG') : b < 6 ? $t('OKEJ') : b < 7 ? $t('BRA') : b < 8 ? $t('MYCKET BRA') : b < 9 ? $t('FANTASTISK') : $t('MÄSTERVERK'));

export function show(A, o = {}) {
  const G = A.G, p = G.produkter.find((x) => x.id === o.produkt) || G.produkter[G.produkter.length - 1];
  let t = o.t || 0, spin = 0, ljudSteg = o.t ? 9 : 0, vrid = null;
  if (!p) return { tid: false, enter() { A.go('kontor'); }, rita() {} };
  const konsol = p.design.linje === 'konsol';
  const C0 = konsol ? konsolCitat(p) : citat(p);
  // kritikerna säger vad de tycker om priset när det drar betyget (prisVarde i sim/projekt.js)
  const pj = p.staplar?.prisJustering ?? 0;
  const C = pj <= -1 ? [[C0[0][0], $t('ALLDELES FÖR DYR FÖR VAD DEN ÄR.')], ...C0.slice(1)] : pj >= 0.3 ? [[C0[0][0], konsol ? $t('MYCKET KONSOL FÖR PENGARNA.') : $t('MYCKET TELEFON FÖR PENGARNA.')], ...C0.slice(1)] : C0, stj = Math.max(1, Math.round(p.betyg / 2)), rim = Math.round((Number.isFinite(p.rimligt) ? p.rimligt : rimligtPris(p.lanseradDag, p.betyg, p.design.enhet)) / 10) * 10;   // 0.13.0 (m8): samma rimliga pris som prisstraffet räknas mot (betyget utan priset)
  // konsolens reklamfilm (js/scener/reklam.js): { konsol } utan titel/spel ger konsollanseringen, där tv:n visar
  // spelet i lådan (glimten). En titel skulle göra filmen till en spelreklam. Tiden går igen när den tar slut.
  const reklam = () => { A.spelaTid(); A.go('reklam', { konsol: p.id, glimt: p.packin?.glimt || null, tillbaka: 'kontor' }); };
  const hoppa = () => { if (t < 8.5) { t = 8.5; ljudSteg = 9; } };
  return {
    tid: false,
    tangent(e) { if (e.key === ' ' || e.key === 'Enter' || e.key === 'Escape') { hoppa(); return true; } return false; },
    rita(ctx, dt) {
      t += dt;
      // 0.13.0 (apprapporten a3): telefonen saktar in från 4,4 s och står med framsidan mot publiken när betyget
      // landar (5,6 s) – yaw 0 är framsidan
      // Carls val 17 dec (rapporten a3): också konsolen vrider sig mot publiken innan betyget landar
      if (t < 4.4) spin += dt * (t < 3 ? 2.5 : 0.8);
      else {
        if (vrid == null) { const v = 2 * Math.PI, d0 = ((Math.ceil(spin / v) * v - spin) + v) % v; vrid = { fran: spin, d: d0 < 0.3 ? d0 + v : d0 }; }
        const f = Math.min(1, (t - 4.4) / 1.2); spin = vrid.fran + vrid.d * (1 - Math.pow(1 - f, 3));
      }
      if (ljudSteg === 0) { A.ljud('trumvirvel'); ljudSteg = 1; }
      if (ljudSteg === 1 && t > 1.6) { A.ljud('fanfar'); ljudSteg = 2; }
      if (ljudSteg === 2 && t > 5.6) {
        if (p.betyg >= 7) { konfetti(120); A.ljud('mal'); } else if (p.betyg < 5) A.ljud('tomat'); else A.ljud('kaching');
        // ⭐ p3 (0.14.0): Apples betygsruta från betyg 6 (förut 7) – appen hade 0 betyg i 43 länder. Aldrig vid första
        // lanseringen (ny spelare, som granskningsnoterna sedan 1.2 lovar)
        if (p.betyg >= 6) betygOgonblick('show', { ny: G.produkter.length < 2 });
        ljudSteg = 3;
      }
      ctx.drawImage(scenBild(), 0, 0);
      // titeln
      text($t('PRESENTERAR'), SX, 20, F.lila2, { just: 'c' });
      textB(kapa(p.namn, 112), SX, 28, F.guld, { just: 'c', k: 2, skugga: 0x8a2a6a });
      // telefonen på podiet (en konsol är bredare och låg, och visar spelet i lådan under namnet)
      if (konsol) {
        // a3: konsolen åker upp på podiet medan ridån går upp, och strålkastarna träffar den när betyget landar (5,6 s)
        const upp = Math.min(1, Math.max(0, (t - 1.4) / 1.6)), dy = Math.round((1 - (1 - Math.pow(1 - upp, 3))) * 46);
        if (t > 5.6) {
          const ljus = Math.min(1, (t - 5.6) / 0.3), puls = 1 + Math.sin((t - 5.6) * 3) * 0.08;
          ctx.save(); ctx.globalAlpha = 0.16 * ljus * puls; ctx.fillStyle = '#fff1b8';
          for (const kx of [8, 224]) { ctx.beginPath(); ctx.moveTo(kx, 0); ctx.lineTo(kx + 12, 0); ctx.lineTo(SX + 44, 150); ctx.lineTo(SX - 44, 150); ctx.closePath(); ctx.fill(); }
          ctx.globalAlpha = 0.28 * ljus; ctx.beginPath(); ctx.ellipse(SX, 148, 56, 6, 0, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }
        ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 151); ctx.clip();
        visaKonsol({ x: SX - 58, y: 75 + dy, w: 116, h: 76 }, p.design, { vy: 'auto', spin, pitch: 0.28, pixel: G.installningar.telefon === 'pixel', ctx });
        ctx.restore();
        if (p.packin) {
          const s = $t`MED ${kapa(p.packin.titel, 80)} I LÅDAN`, st = t > 5.8 ? '★'.repeat(p.packin.stj || 1) : '', sw = st ? tw(st) + 4 : 0, x0 = Math.round(SX - (tw(s) + sw) / 2);
          text(s, x0, 46, F.lila2); if (st) text(st, x0 + tw(s) + 4, 46, F.guld);
        }
      } else Vy3d.visa({ x: SX - 40, y: 56, w: 80, h: 94 }, telAv(p.design), { vy: 'auto', spin, pitch: 0.1, pixel: G.installningar.telefon === 'pixel', ctx, skugga: false });
      // betygskortet (efter ridån)
      if (t > 2.8) {
        const x = 236, y = 18, w = 144, h = 182;
        papper(x, y, w, h);
        text($t('KRITIKERBETYG'), x + 6, y + 5, 0x9e1b22);
        const f = Math.min(1, Math.max(0, (t - 4.6) / 1.2)), visat = Math.round(p.betyg * f * 10) / 10;
        textB(dec(visat, 1), x + 6, y + 13, F.blak, { k: 2 }); text('/10', x + 6 + tw(dec(visat, 1), BIG, 2) + 2, y + 20, 0x7a7470);
        if (t > 5.8) { for (let i = 0; i < 5; i++) ikon('stjarna', x + 70 + i * 8, y + 13, i < stj ? 0xe8b230 : 0xb9ad94); rect(x + 70, y + 22, 50, 9, p.betyg >= 6 ? 0x2f8f46 : p.betyg >= 5 ? 0xe8b230 : 0x9e1b22); text(omdome(p.betyg), x + 95, y + 24, 0xffffff, { just: 'c' }); }
        // staplarna fylls en i taget
        const stapel = (namn, v, c, yy, start) => { const ff = Math.min(1, Math.max(0, (t - start) / 0.6)); text(namn, x + 6, yy, 0x3a3440); matare(x + 6, yy + 7, w - 12, 5, Math.min(1, v) * ff, c, { bak: 0xd8cfbe, segment: 10 }); };
        // PRIS (Carl 2026-11-25): prisvärdheten – fjärde stapeln, finns på allt som lanserats från 0.3.0
        const medPris = p.staplar.varde != null, sy = medPris ? 13 : 16;
        stapel($t('TEKNIK MOT MARKNADEN'), p.staplar.teknik, 0x3a7bd5, y + 34, 3.0);
        stapel($t('DESIGN'), p.staplar.design, 0x8e5bd1, y + 34 + sy, 3.5);
        stapel($t('PUTS'), p.staplar.puts, 0x45b964, y + 34 + 2 * sy, 4.0);
        if (medPris) stapel(p.staplar.prisJustering < 0 ? $t`PRIS (BETYG ${dec(p.staplar.prisJustering, 1)})` : p.staplar.prisJustering > 0 ? $t`PRIS (BETYG +${dec(p.staplar.prisJustering, 1)})` : $t('PRIS'), p.staplar.varde, p.staplar.prisJustering < 0 ? 0xd8452e : 0xe8a020, y + 34 + 3 * sy, 4.4);
        if (t > 6.0) {
          C.forEach(([tid, rad], i) => {
            const ff = Math.min(1, Math.max(0, (t - 6.0 - i * 0.5) / 0.6)); if (ff <= 0) return;
            const s = '"' + rad.slice(0, Math.round(rad.length * ff)) + (ff >= 1 ? '"' : '');
            const yy = y + 86 + i * 20; stycke(s, x + 6, yy, w - 12, F.blak); text('- ' + tid, x + w - 6, yy + 13, 0x6a4ad0, { just: 'h' });
          });
        }
        if (t > 8.2) {
          // resultatrutor
          const ry = y + 148; const ruta = (e, v, xx, c = F.blak) => { text(e, xx, ry, 0x7a7470); text(v, xx, ry + 7, c); };
          ruta($t('RÄTT PRIS'), kr(rim), x + 6); ruta($t('DITT PRIS'), kr(p.pris), x + 52, p.pris > rim * 1.25 ? 0x9e1b22 : F.blak); ruta($t('BUGGAR'), String(p.buggar), x + 104, p.buggar >= 5 ? 0x9e1b22 : F.blak);
          text($t`LANSERINGEN KOSTADE ${kr(p.kostnader.fabrik + p.kostnader.reklam + p.kostnader.tillverkning)}`, x + 6, ry + 17, 0x9e1b22);
        }
      }
      ridå(ctx, Math.min(1, Math.max(0, (t - 1.4) / 1.2)));
      if (t < 1.6) { textB(G.bolag.namn, W / 2, 90, F.guld, { just: 'c', skugga: 0x3a0810 }); text($t('PRESENTERAR STOLT …'), W / 2, 104, F.text, { just: 'c' }); }
      if (t < 8.5) knapp(W - 64, H - 14, 60, 10, $t('HOPPA ÖVER'), { stil: 'morkt', klick: hoppa });
      else if (konsol) {
        // tre knappar ryms till vänster om betygskortet (x 236)
        knapp(8, H - 16, 70, 12, $t('TILL KONTORET'), { stil: 'gron', klick: () => { A.spelaTid(); A.go('kontor'); erbjudFp(G); }, namn: 'show-klar' });
        knapp(82, H - 16, 70, 12, $t('SE KONSOLEN'), { stil: 'morkt', klick: () => { A.spelaTid(); A.go('telefoner', { produkt: p.id }); } });
        knapp(156, H - 16, 74, 12, $t('SE REKLAMFILMEN'), { stil: 'lila', klick: reklam, namn: 'show-reklam' });
      } else {
        // 📱 s3 (0.14.0): telefonen har också en reklamfilm (js/scener/reklam.js, { telefon: id })
        knapp(8, H - 16, 70, 12, $t('TILL KONTORET'), { stil: 'gron', klick: () => { A.spelaTid(); A.go('kontor'); erbjudFp(G); }, namn: 'show-klar' });
        knapp(82, H - 16, 70, 12, p.design?.linje === 'konsol' ? $t('SE KONSOLEN') : $t('SE TELEFONEN'), { stil: 'morkt', klick: () => { A.spelaTid(); A.go('telefoner', { produkt: p.id }); } });
        if (p.design?.linje !== 'konsol') knapp(156, H - 16, 74, 12, $t('SE REKLAMFILMEN'), { stil: 'lila', klick: () => { A.spelaTid(); A.go('reklam', { telefon: p.id, tillbaka: 'kontor' }); }, namn: 'show-reklam' });
      }
      rect(0, 0, W, 14, 0x0a0d1a);
      text($t`LANSERINGEN · ${G.bolag.namn}`, 4, 4, F.dim);
    },
  };
}
