// BYGG – möblera kontoret. Välj en möbel i paletten, tryck på en grön plats. Tryck på en möbel som står
// för att ta bort den (hälften av priset tillbaka) eller lägga den i förrådet. Tiden står still.
import { U, F, W, rect, ram, text, textB, knapp, panel, kort, chip, ikon, hit, tw, kapa, stjarnor, nyMarke, stycke, ljusa, mixa, BIG } from '../core/ui.js';
import { Pix } from '../art/kit.js';
import { ritaKontor } from '../art/kontor-vy.js';
import { rum } from '../art/kontor-art.js';
import { ritaBord, ritaDator, ritaStol, mobelSprite } from '../art/mobler.js';
import { hud, flikrad } from './ram.js';
import { KATEGORIER, KATALOG, MOBEL } from '../data/katalog.js';
import { kontorAv } from '../data/varld.js';
import { kontorsVarden, placera, taBort, lastOk, nivaOk } from '../sim/kontor.js';
import { kr, dec, proc } from '../sim/bas.js';
import { kollaMal } from '../sim/mal.js';
import { $t } from '../core/i18n.js';

const TUMMAR = new Map();
function tumnagel(m) {
  let c = TUMMAR.get(m.id); if (c) return c;
  const P = new Pix(44, 32);
  if (m.plats === 'bord') ritaBord(P, m.id, 22 - Math.round((m.id === 'fallbord' ? 50 : 58) / 2), 7);
  else if (m.plats === 'dator') ritaDator(P, m.id, 22, 26);
  else if (m.plats === 'stol') { if (m.id === 'pall') { P.rect(14, 13, 16, 4, 0x7c84a0); P.hl(14, 13, 16, 0xc4ccdc); P.hl(14, 16, 16, 0x5a6080); for (const bx of [16, 26]) { P.rect(bx, 17, 2, 10, 0x5a6080); P.vl(bx, 17, 10, 0x98a0b8); } P.hl(18, 22, 8, 0x5a6080); } else ritaStol(P, m.id, 22, 9); }
  c = P.flush();
  if (m.plats === 'golv' || m.plats === 'vagg') {
    const s = mobelSprite(m.id), cv = document.createElement('canvas'); cv.width = 44; cv.height = 32; const x = cv.getContext('2d');
    const golv = m.plats === 'golv';
    x.drawImage(s.c, Math.round(22 - s.ax), golv ? (s.h > 34 ? 0 : Math.round(30 - s.ay)) : Math.max(0, Math.round((32 - s.h) / 2)));
    c = cv;
  }
  if (m.plats === 'golvtyp' || m.plats === 'vaggtyp') {
    const r = rum({ niva: 'garage', golvtyp: m.plats === 'golvtyp' ? m.id : 'betong', vaggtyp: m.plats === 'vaggtyp' ? m.id : 'tegel' }).bild;
    const cv = document.createElement('canvas'); cv.width = 44; cv.height = 32; cv.getContext('2d').drawImage(r, 120, m.plats === 'golvtyp' ? 106 : 40, 44, 32, 0, 0, 44, 32); c = cv;
  }
  TUMMAR.set(m.id, c); return c;
}
const slotTyp = (m) => (m.plats === 'dator' || m.plats === 'stol' ? 'bord' : m.plats);
const bonusText = (m) => m.bonus.arbetsfart != null ? $t`FART +${proc(m.bonus.arbetsfart)}` : m.bonus.forskning != null ? $t`FORSKNING +${proc(m.bonus.forskning)}` : m.bonus.buggfix ? $t`BUGGFIX +${proc(m.bonus.buggfix)}` : m.bonus.trivsel ? $t`TRIVSEL +${m.bonus.trivsel}` : m.plats === 'golvtyp' ? $t('GOLV') : m.plats === 'vaggtyp' ? $t('VÄGG') : $t('DEKOR');

export function bygg(A, o = {}) {
  const G = A.G;
  let kat = o.kategori || 'bord', vald = null, valdPlats = o.plats || null, sk = 0, fel = '', kamera = 0, kameraY = 0, drag = null;
  if (o.plats && o.plats.typ === 'bord') kat = 'bord';
  const gjort = (r) => { if (!r || !r.ok) { fel = r?.fel || $t('GICK INTE'); A.ljud('fel'); return false; } fel = ''; A.ljud('mynt'); kollaMal(G); return true; };   // u6: MÅL 1 (2 BORD) bockas av direkt, inte först när tiden går
  function platsKlick(p) {
    if (vald) {
      const m = MOBEL[vald];
      if (slotTyp(m) !== p.typ) { fel = $t('PASSAR INTE HÄR'); A.ljud('fel'); return; }
      if (gjort(placera(G, p, vald)) && !G.kontor.forrad.includes(vald) && m.plats !== 'bord') { /* behåll valet för fler */ }
      return;
    }
    valdPlats = valdPlats && valdPlats.typ === p.typ && valdPlats.i === p.i ? null : p;
  }
  const passar = (p) => {
    if (!vald) return false;
    const m = MOBEL[vald], t = slotTyp(m);
    if (t !== p.typ) return false;
    if ((m.plats === 'dator' || m.plats === 'stol') && !G.kontor.bord[p.i]) return false;
    return true;
  };
  return {
    tid: false,
    ner(x, y) { if (y > 24 && y < 122) drag = { x, y, k: kamera, ky: kameraY }; },
    flytta(x, y) { if (drag && U.mus.ned) { kamera = drag.k - (x - drag.x); kameraY = drag.ky - (y - drag.y); } },
    upp() { drag = null; },
    rita(ctx) {
      const v = kontorsVarden(G);
      const { L } = ritaKontor(ctx, A, { kamera, kameraY, platser: true, passar, platsKlick, vald: valdPlats });
      kamera = Math.max(0, Math.min(L.bredd - W, kamera)); kameraY = Math.max(0, Math.min(L.hojd - 202 + 68, kameraY));
      if (L.hojd > 202 || L.bredd > W) hit(0, 25, W, 96, { hjul: (dy) => { kameraY += dy; }, block: false });
      // statusrad
      rect(0, 14, W, 11, 0x0a0d1a);
      const st = [[$t('KONTOR'), v.kontorStj], [$t('TRIVSEL'), v.trivselStj], [$t('PRODUKTIVITET'), v.prodStj]];
      let x = 4;
      for (const [n, s] of st) { text(n, x, 17, F.dim); x += tw(n) + 3; ikon('stjarna', x, 16, F.guld); x += 8; text(dec(s, 1), x, 17, F.text); x += 18; }
      text($t`BORD ${G.kontor.bord.filter(Boolean).length}/${G.kontor.bord.length}`, x, 17, F.text); x += 46;
      text($t`FORSKNING ×${dec(v.forskning, 2)}`, x, 17, F.bla2); x += 70;
      text($t`BUGGFIX ×${dec(v.buggfix, 2)}`, x, 17, F.rod2);
      // vald plats: ta bort
      if (valdPlats && !vald) {
        const k = G.kontor, id = valdPlats.typ === 'bord' ? k.bord[valdPlats.i]?.bord : k[valdPlats.typ][valdPlats.i];
        if (id) {
          const m = MOBEL[id], pris = valdPlats.typ === 'bord' ? ['bord', 'dator', 'stol'].reduce((s, d) => s + (MOBEL[k.bord[valdPlats.i][d]]?.pris || 0), 0) : m.pris;
          panel(120, 28, 144, 34);
          text(valdPlats.typ === 'bord' ? $t('ARBETSPLATS') : $t(m.namn), 126, 32, F.guld);
          knapp(126, 40, 64, 9, $t`SÄLJ +${kr(pris / 2, true)}`, { stil: 'rod', klick: () => { if (gjort(taBort(G, valdPlats, true))) valdPlats = null; } });
          knapp(194, 40, 64, 9, $t('TILL FÖRRÅDET'), { stil: 'morkt', klick: () => { if (gjort(taBort(G, valdPlats, false))) valdPlats = null; } });
          text($t('ELLER VÄLJ EN NY MÖBEL NEDAN'), 126, 52, F.dim);
        }
      }
      // paletten
      // Carls val 17 dec (rapporten u2): kategorierna och KLAR är 16 bildpunkter höga, så paletten börjar 7 högre upp
      const py = 127, KH = 16, ky = py + 20;
      rect(0, py, W, 75, 0x0a0d1a); rect(0, py, W, 1, F.orange);
      // förrådet har en egen knapp längst till vänster (i kategoriraden fick den aldrig plats)
      knapp(1, py + 2, 49, KH, $t`FÖRRÅD ${G.kontor.forrad.length}`, { stil: 'orange', aktiv: kat === 'forrad', klick: () => { kat = 'forrad'; sk = 0; vald = null; }, namn: 'bygg-forrad' });
      let cx = 54;
      for (const c of KATEGORIER) { const cn = $t(c.namn), w = tw(cn) + 6; if (cx + w > W - 30) break; knapp(cx, py + 2, w, KH, cn, { stil: 'dim', aktiv: kat === c.id, klick: () => { kat = c.id; sk = 0; vald = null; }, namn: 'bygg-kat-' + c.id }); cx += w + 2; }
      knapp(W - 30, py + 2, 28, KH, $t('KLAR'), { stil: 'gron', klick: () => A.go('kontor'), namn: 'bygg-klar' });
      const varor = kat === 'forrad' ? [...new Set(G.kontor.forrad)].map((id) => MOBEL[id]).filter(Boolean) : KATALOG.filter((m) => m.kat === kat);
      const kw = 48, maxSk = Math.max(0, varor.length * kw - (W - 8));
      sk = Math.max(0, Math.min(maxSk, sk));
      ctx.save(); ctx.beginPath(); ctx.rect(4, ky, W - 8, 54); ctx.clip();
      varor.forEach((m, i) => {
        const x = 4 + i * kw - sk, y = ky;
        if (x > W || x + kw < 0) return;
        const las = !lastOk(G, m), iForrad = G.kontor.forrad.includes(m.id), rad = iForrad || G.bolag.kassa >= m.pris;
        const aktiv = (G.kontor.golvtyp === m.id || G.kontor.vaggtyp === m.id);
        kort(x, y, kw - 3, 53, { vald: vald === m.id || aktiv, av: las, kant: m.exklusiv ? F.guld2 : null, klick: las ? null : () => {
          if (m.plats === 'golvtyp' || m.plats === 'vaggtyp') { gjort(placera(G, { typ: m.plats }, m.id)); return; }
          if (valdPlats && slotTyp(m) === valdPlats.typ) { if (gjort(placera(G, valdPlats, m.id))) valdPlats = null; return; }
          vald = vald === m.id ? null : m.id; valdPlats = null;
        }, namn: 'mobel-' + m.id });
        ctx.save(); ctx.beginPath(); ctx.rect(x + 1, y + 1, kw - 5, 31); ctx.clip(); rect(x + 1, y + 1, kw - 5, 31, las ? 0x1c2238 : 0x2c3658); rect(x + 1, y + 27, kw - 5, 5, las ? 0x161a2c : 0x222a48); ctx.drawImage(tumnagel(m), x + 1, y + 1); ctx.restore();
        if (m.stj) stjarnor(x + 2, y + 1, m.stj, m.stj, F.guld);
        if (m.ny) nyMarke(x + kw - 4, y + 1);   // 🐾 kapitel 2: husdjuren är nya
        text(kapa($t(m.namn), kw - 6), x + 2, y + 33, las ? F.dim2 : F.text);
        text(kapa(bonusText(m), kw - 6), x + 2, y + 40, F.gron2);
        if (las) { ikon('las', x + 2, y + 45, F.orange); text(kapa(nivaOk(G, m) ? $t`FRÅN ${m.ar}` : $t(kontorAv(m.las).namn), kw - 14), x + 11, y + 46, F.orange2); }
        else text(iForrad ? $t('I FÖRRÅDET') : m.pris ? kr(m.pris, true) : $t('GRATIS'), x + 2, y + 46, iForrad ? F.bla2 : !m.pris ? F.gron2 : rad ? F.text : F.rod2);
      });
      ctx.restore();
      if (kat === 'forrad' && !varor.length) stycke($t('FÖRRÅDET ÄR TOMT. HIT HAMNAR MÖBLER SOM DU LÄGGER UNDAN ELLER SOM INTE FÅR PLATS VID EN FLYTT.'), 8, ky + 9, W - 16, F.dim);
      if (maxSk > 0) hit(4, ky, W - 8, 54, { hjul: (dy) => { sk += dy * 2; }, block: false });
      if (maxSk > 0) { knapp(0, ky + 17, 6, 18, '<', { klick: () => { sk -= kw * 3; } }); knapp(W - 6, ky + 17, 6, 18, '>', { klick: () => { sk += kw * 3; } }); }
      if (vald) { const m = MOBEL[vald]; const t = { bord: $t('TRYCK PÅ EN GRÖN ARBETSPLATS'), dator: $t('TRYCK PÅ ETT BORD FÖR NY DATOR'), stol: $t('TRYCK PÅ ETT BORD FÖR NY STOL'), golv: $t('TRYCK PÅ EN GRÖN GOLVPLATS'), vagg: $t('TRYCK PÅ EN GRÖN PLATS PÅ VÄGGEN') }[m.plats]; rect(0, py - 12, W, 10, F.gron); text(t + ' · ' + $t(m.namn) + ' · ' + (m.pris ? kr(m.pris) : $t('GRATIS')), W / 2, py - 10, F.text, { just: 'c' }); }
      if (fel) { rect(0, py - 22, W, 10, F.rod); text(fel, W / 2, py - 20, F.text, { just: 'c' }); }
      hud(A); flikrad(A, 'bygg');
    },
  };
}
