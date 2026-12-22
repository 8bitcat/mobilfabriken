// BUTIKEN – köp i appen (js/core/kop.js). Bara i App Store-appen. Priserna kommer från Apple i spelarens valuta;
// beloppen (pengar, FP) räknas för bolaget som är öppet och visas före köpet.
// 0.9.0 (Carl 2026-12-09: "tydligare vägar till köpet"): fem kort med bild i stället för en lista. Överst raden
// DET HÄR HJÄLPER NU (butikslank.hjalperNu: det spelaren kom för, annars det bolaget saknar), och det kortet får guldkant.
// Stor investerare har märket BÄST VÄRDE, guldpaketet visar de sex ytorna och supporter visar 16×.
import { F, W, rect, ram, text, textB, knapp, ikon, stycke, kapa, tw, mixa } from '../core/ui.js';
import { hud, flikrad } from './ram.js';
import { kr } from '../sim/bas.js';
import { lonPerManad } from '../sim/personal.js';
import { $t } from '../core/i18n.js';
import { PRODUKTER, ager, prisFor, hamtaPriser, kopa, aterstall, pengarFor, fpFor, senasteTack, arSupporter, startFp, startTimmar } from '../core/kop.js';
import { hjalperNu } from '../core/butikslank.js';
import { LEGENDARISKA } from '../data/delar.js';

const FARG = { pengar: F.gron, fp: F.bla2, guld: F.guld, supporter: F.rod2, studio: F.lila2, framtid: F.lila2 };
const BILD = { pengar: 0x163a22, fp: 0x14284d, guld: 0x3a2f10, supporter: 0x3a1420 };

export function butik(A, o = {}) {
  const tillbaka = o.tillbaka && o.tillbaka !== 'butik' ? o.tillbaka : 'meny';   // butiken kan öppnas från designern, bristrutan, BOLAGET …
  const G = A.G;
  let upptagen = null, besked = '', beskedFarg = F.gron2, prisFel = false;
  const nu = hjalperNu(G, o.vad);
  // 📊 p1 (0.14.0): varifrån butiken öppnades (skärmen och vad som fattades)
  globalThis.stats8?.h('butik_oppnad:' + String(o.tillbaka || 'meny').slice(0, 12) + (o.vad ? ':' + o.vad : ''));
  if (nu.id === 'studiokontakt') globalThis.stats8?.h('kontakt_visad:butik');   // p101
  const visa = (t, ok = true) => { besked = t || ''; beskedFarg = ok ? F.gron2 : F.rod2; };
  hamtaPriser().catch(() => { prisFel = true; });
  const effekt = (p) => (p.typ === 'pengar' ? $t`+${kr(pengarFor(G, p), true)} I KASSAN` : p.typ === 'fp' ? $t`+${fpFor(G)} FP` : p.typ === 'start' ? $t`+${kr(pengarFor(G, p), true)} · +${startFp(G)} FP · GULDYTAN` : p.text);
  const varfor = { pengar: $t('BEHÖVER BOLAGET PENGAR?'), lan: $t('HELLRE EN INVESTERARE ÄN LÅN?'), fp: $t('BEHÖVER LABBET FORSKNINGSPOÄNG?'), fart: $t('16× FART MED SUPPORTER'), studio: G.k?.miste && G.dag - G.k.miste.dag <= 60 ? $t`${G.k.miste.namn} SA NEJ TILL DIN KONSOL.` : $t('VILL DU HA DE STORA STUDIORNA?'), guld: $t('VILL DU HA DE LEGENDARISKA YTORNA?'), framtid: $t('FRAMTIDEN ÄR HÄR – SEX NYA YTOR'), start: $t`STARTPAKET – ${startTimmar()} TIMMAR KVAR` }[nu.vad];
  const kopKnapp = (p, x, y, w, h) => knapp(x, y, w, h, upptagen === p.id ? $t('KÖPER …') : prisFor(p) || (prisFel ? '–' : '…'), {
    stil: 'gron', av: !prisFor(p) || !!upptagen, namn: 'butik-kop-' + p.id,
    klick: async () => { upptagen = p.id; visa(''); const r = await kopa(A, p); upptagen = null; visa(r.text, r.ok); if (r.ok) A.ljud?.('mynt'); },
  });
  // meningen om läget: hur länge kassan räcker, lånet, FP – och vad köpet ger just nu
  function lageText(np) {
    if (!np) return '';
    const b = G.bolag, ger = effekt(np);
    if (nu.vad === 'lan') return $t`LÅN ${kr(G.lan || 0, true)} · ${np.namn} GER ${ger}`;
    if (nu.vad === 'pengar') { const lon = lonPerManad(G), man = lon > 0 ? Math.max(0, Math.floor(b.kassa / lon)) : 0;
      return lon > 0 ? $t`KASSAN RÄCKER TILL LÖNERNA I ${man} MÅNADER. ${np.namn}: ${ger}` : $t`${np.namn}: ${ger}`; }
    if (nu.vad === 'fp') return $t`LABBET HAR ${Math.floor(b.fp)} FP. ${np.namn}: ${ger}`;
    return ger;
  }
  return {
    tid: false,
    rita() {
      rect(0, 14, W, 188, 0x0b0e1c);
      textB($t('BUTIK'), 4, 16, F.guld);
      text($t('KÖPEN BETALAS MED RIKTIGA PENGAR VIA APPLE'), 380, 18, F.dim2, { just: 'h' });
      const t = senasteTack(); if (t) visa(t);
      // DET HÄR HJÄLPER NU (0.13.0, apprapporten u6): en mening om läget och vad köpet ger, priset på en stor knapp
      const np = PRODUKTER.find((p) => p.id === nu.id);
      rect(8, 27, 368, 24, 0x2a2410); ram(8, 27, 368, 24, F.guld);
      text($t('DET HÄR HJÄLPER NU'), 13, 31, F.guld);
      const vx = 13 + tw($t('DET HÄR HJÄLPER NU')) + 8;
      text(kapa(varfor || '', 376 - 92 - vx), vx, 31, F.text);
      text(kapa(lageText(np), 376 - 92 - 13), 13, 41, F.gron2);
      if (np && !ager(np)) kopKnapp(np, 376 - 84, 29, 80, 20);
      // korten
      const KORT = PRODUKTER.filter((p) => !p.dold);   // (startpaketet har inget eget kort, bara raden ovan)
      const n = KORT.length, gap = 4, kw = Math.floor((368 - gap * (n - 1)) / n), ky = 56, kh = 114;
      KORT.forEach((p, i) => {
        const x = 8 + i * (kw + gap), din = ager(p), vald = p.id === nu.id, c = FARG[p.typ] || F.gron;
        rect(x, ky, kw, kh, vald ? 0x1c2140 : F.panel);
        ram(x, ky, kw, kh, vald ? F.guld : F.hi);
        if (vald) ram(x + 1, ky + 1, kw - 2, kh - 2, mixa(F.guld, F.panel, 0.5));
        // bilden
        const bx = x + 4, by = ky + 4, bw = kw - 8, bh = 38;
        rect(bx, by, bw, bh, BILD[p.typ] || F.panel2);
        if (p.typ === 'guld') LEGENDARISKA.forEach((l, j) => { const cx = bx + Math.floor(bw / 2) - 16 + (j % 3) * 12, cy = by + 7 + Math.floor(j / 3) * 13; rect(cx + 1, cy, 8, 10, Number('0x' + l.farg.slice(1))); rect(cx, cy + 1, 10, 8, Number('0x' + l.farg.slice(1))); });
        else if (p.typ === 'supporter') { ikon('stjarna', bx + Math.floor(bw / 2) - 10, by + 3, F.guld, 3); textB('16×', bx + Math.floor(bw / 2), by + 28, F.text, { just: 'c' }); }
        else if (p.id === 'investerare-stor') { const m = bx + Math.floor(bw / 2); ikon(p.ikon, m - 24, by + 5, c, 3); ikon(p.ikon, m + 4, by + 5, c, 3); ikon(p.ikon, m - 10, by + 13, c, 3); }
        else ikon(p.ikon, bx + Math.floor(bw / 2) - 10, by + 9, c, 3);
        if (p.id === 'investerare-stor') { const bt = $t('BÄST VÄRDE'), bw2 = tw(bt) + 6; rect(x + Math.floor((kw - bw2) / 2), ky - 3, bw2, 8, F.rod2); text(bt, x + Math.floor(kw / 2), ky - 2, 0xffffff, { just: 'c' }); }
        // namn och vad man får
        stycke(p.namn, x + 4, ky + 46, kw - 8, F.text);
        // u104: kortets text ryms ovanför köpknappen (guldpaketet har en kortare text i kortet än på raden överst)
        stycke(p.typ === 'guld' ? $t('6 YTOR I ALLA BOLAG') : effekt(p), x + 4, ky + 64, kw - 8, p.typ === 'pengar' || p.typ === 'fp' ? F.gron2 : F.dim);
        if (din) { ikon('bock', x + Math.floor(kw / 2) - 10, ky + kh - 15, F.gron2); text($t('DIN'), x + Math.floor(kw / 2) + 0, ky + kh - 14, F.gron2); }
        else kopKnapp(p, x + 4, ky + kh - 26, kw - 8, 22);   // 22 bildpunkter = 36 pt (u6)
      });
      if (prisFel) text($t('PRISERNA GICK INTE ATT HÄMTA. KOLLA INTERNET OCH ÖPPNA BUTIKEN IGEN.'), 8, 174, F.rod2);
      else if (besked) text(kapa(besked, 368), 8, 174, beskedFarg);
      else text(kapa($t('ENGÅNGSKÖPEN FÖLJER DITT APPLE-KONTO. PENGAR OCH FORSKNING GÄLLER BOLAGET SOM ÄR ÖPPET.'), 368), 8, 174, F.dim2);
      if (arSupporter()) text($t('TACK FÖR ATT DU STÖDJER SPELET!'), 380, 189, F.guld, { just: 'h' });
      knapp(8, 185, 90, 12, $t('ÅTERSTÄLL KÖP'), { stil: 'morkt', av: !!upptagen, namn: 'butik-aterstall', klick: async () => { upptagen = 'aterstall'; const r = await aterstall(A); upptagen = null; visa(r.text, r.n > 0); } });
      knapp(104, 185, 90, 12, $t('TILLBAKA'), { stil: 'gron', namn: 'butik-tillbaka', klick: () => A.go(tillbaka) });
      hud(A); flikrad(A, 'butik');
    },
    tangent(e) { if (e.key === 'Escape') { A.go(tillbaka); return true; } return false; },
  };
}
