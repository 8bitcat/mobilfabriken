// Pixelgränssnittet: allt ritas direkt i spelets 384×216-yta, varje bildruta ("immediate mode").
// Widgetarna registrerar klickytor (hit) som pekaren testar mot den senast ritade bildrutan.
// Text ritas med bitmapstypsnitten SMALL (3×5) och BIG (5×7) ur floor-pix.js och cachas per färg.
import { SMALL, BIG, eachTextPixel, textW } from './floor-pix.js';
import { LANG_INFO, $t } from './i18n.js';
import { forstora } from '../art/skala.js';
import { storIkon } from '../art/ikoner.js';

export const W = 384, H = 216;
// 0.13.0 (apprapporten 17 dec, u1/u2): ritytan är 384×228. Toppraden är 22 bildpunkter (40 pt) och flikraden 18 (31 pt),
// men scenerna ritar som förut i 384×216 med innehållet mellan y 14 och 202. Innehållet förskjuts med U.oy (OY = 8 i
// scenerna med ram, OY_FRI = 6 i helskärmsscenerna). Klickytor och märken (U.hits, U.mark) står i rityta-koordinater, så
// att robotarna kan räkna med bredden 384 som förut. klick- och dragfunktionerna får scenens koordinater.
export const CH = 228, OY = 8, OY_FRI = 6;
// färger (Neonnatts mörka paneler + Pixelcitys guld/grön/röd)
export const F = {
  bg: 0x0b0e1c, bg2: 0x10142a, panel: 0x151b2e, panel2: 0x1b2340, panel3: 0x232c4e, hi: 0x2f3a62, lo: 0x070912, skugga: 0x05060f,
  text: 0xf1ebe0, dim: 0x8c93b4, dim2: 0x5c6487, guld: 0xffd23f, guld2: 0xe8b230, bla: 0x3a7bd5, bla2: 0x6aa6ff, gron: 0x45b964, gron2: 0x7ee09a,
  orange: 0xe07a2e, orange2: 0xf0a05a, rod: 0xc9323a, rod2: 0xff6b6b, lila: 0x8e5bd1, lila2: 0xb48cff, rosa: 0xf060b0, cyan: 0x4ff0ff, papper: 0xf1ebe0, blak: 0x17151a,
};
export const css = (c) => '#' + (c & 0xffffff).toString(16).padStart(6, '0');
export const mixa = (a, b, t) => {
  const r = (a >> 16) & 255, g = (a >> 8) & 255, bl = a & 255;
  return ((r + (((b >> 16) & 255) - r) * t) << 16) | ((g + (((b >> 8) & 255) - g) * t) << 8) | (bl + ((b & 255) - bl) * t);
};
export const ljusa = (c, t) => mixa(c, 0xffffff, t);
export const morka = (c, t) => mixa(c, 0x000000, t);

// ---------- tillstånd ----------
export const U = { ctx: null, t: 0, hits: [], forraHits: [], mus: { x: -1, y: -1, ned: false }, drag: null, mark: {}, cursor: 'default', klickat: false, oy: 0 };
export function borja(ctx, t) { U.ctx = ctx; U.t = t; U.forraHits = U.hits; U.hits = []; U.mark = {}; U.cursor = 'default'; }
// ritar och registrerar i förskjutningen oy (main.js sätter scenens, hud() och flikrad() ritar i 0)
export function forskjut(oy) { U.oy = oy; U.ctx?.setTransform(1, 0, 0, 1, 0, oy); }
export function iRitytan(fn) { const fore = U.oy; forskjut(0); try { return fn(); } finally { forskjut(fore); } }
export const musY = () => U.mus.y - U.oy;   // pekaren i scenens koordinater
export function hit(x, y, w, h, o = {}) {
  const oy = U.oy, d = { x, y: y + oy, w, h, ...o, oy };
  if (oy) { if (o.klick) d.klick = (kx, ky) => o.klick(kx, ky - oy); if (o.drag) d.drag = (kx, ky, f) => o.drag(kx, ky - oy, f); }
  U.hits.push(d); if (o.namn) U.mark[o.namn] = { x, y: y + oy, w, h }; if ((o.klick || o.drag) && inne(x, y, w, h)) U.cursor = 'pointer';
}
export const markera = (namn, x, y, w, h) => { U.mark[namn] = { x, y: y + U.oy, w, h }; };
// ett märke i scenens koordinater (handledningen pekar på det i samma förskjutning som den ritar i)
export const markS = (namn) => { const m = U.mark[namn]; return m && { ...m, y: m.y - U.oy }; };
export const inne = (x, y, w, h) => U.mus.x >= x && U.mus.x < x + w && U.mus.y >= y + U.oy && U.mus.y < y + U.oy + h;
const traff = (lista, x, y) => { for (let i = lista.length - 1; i >= 0; i--) { const h = lista[i]; if (x >= h.x && x < h.x + h.w && y >= h.y && y < h.y + h.h && (h.klick || h.drag || h.block)) return h; } return null; };
// närmaste knapp inom tol spelpixlar. Ligger trycket på en spärryta (en ruta ovanpå spelet) räknas bara
// knapparna som ritats efter den, alltså de som ligger ovanpå.
const nara = (lista, x, y, tol, fran) => {
  let bast = null, bd = tol + 1;
  for (let i = lista.length - 1; i > fran; i--) {
    const h = lista[i]; if (!h.klick || h.av) continue;
    const d = Math.max(h.x - x, x - (h.x + h.w - 1), h.y - y, y - (h.y + h.h - 1), 0);
    if (d <= tol && d < bd) { bd = d; bast = h; }
  }
  return bast;
};
// tol > 0 för fingrar: ett tryck som missar alla knappar tar den närmaste inom tol spelpixlar
export function pekareNer(x, y, tol = 0) {
  U.mus = { x, y, ned: true }; U.klickat = true;
  let h = traff(U.hits, x, y);
  if (tol > 0 && (!h || (!h.klick && !h.drag))) { const n = nara(U.hits, x, y, tol, h ? U.hits.lastIndexOf(h) : -1); if (n) { h = n; x = Math.max(n.x, Math.min(n.x + n.w - 1, x)); y = Math.max(n.y, Math.min(n.y + n.h - 1, y)); U.mus.x = x; U.mus.y = y; } }
  if (!h) return false;
  if (h.drag) { U.drag = h; h.drag(x, y, 'start'); }
  else if (h.klick && !h.av) { h.klick(x, y); }
  return true;
}
// PEKSKÄRM (Carl 2026-11-25: "svårt att scrolla … trycker man på en gren så går det inte scrolla"): ett klick utlöses
// först när fingret släpps och inte har rört sig. Rör fingret sig mer än 4 spelpixlar blir det ett drag: listan under
// (en träff med drag) tar över, annars scenens eget drag (forskningsträdet, kontoret …). Dragträffar (reglage, listor)
// startar direkt som förut. Musen använder pekareNer/pekareUpp som förut.
const DRAGGRANS = 4;
export function pekareNerPek(x, y, tol = 0) {
  U.mus = { x, y, ned: true }; U.klickat = true; U.vantar = null;
  let h = traff(U.hits, x, y);
  if (tol > 0 && (!h || (!h.klick && !h.drag))) { const n = nara(U.hits, x, y, tol, h ? U.hits.lastIndexOf(h) : -1); if (n) { h = n; x = Math.max(n.x, Math.min(n.x + n.w - 1, x)); y = Math.max(n.y, Math.min(n.y + n.h - 1, y)); } }
  if (h?.drag) { U.drag = h; h.drag(x, y, 'start'); return 'drag'; }
  if (h?.klick && !h.av) { U.vantar = { h, x, y, x0: U.mus.x, y0: U.mus.y }; return 'vantar'; }
  return h ? 'block' : 'inget';
}
export function pekareFlyttaPek(x, y) {
  const v = U.vantar;
  if (v && Math.abs(x - v.x0) + Math.abs(y - v.y0) > DRAGGRANS) {
    U.vantar = null;
    // en lista eller annan dragträff under fingrets startpunkt tar över draget
    for (let i = U.hits.length - 1; i >= 0; i--) { const d = U.hits[i]; if (d.drag && v.x0 >= d.x && v.x0 < d.x + d.w && v.y0 >= d.y && v.y0 < d.y + d.h) { U.drag = d; d.drag(v.x0, v.y0, 'start'); break; } }
  }
  pekareFlytta(x, y);
}
// släppt: utlös klicket om fingret stod still. Returnerar true när ett klick utlöstes.
export function pekareUppPek(x, y) {
  const v = U.vantar; U.vantar = null;
  pekareUpp(x, y);
  if (v && !v.h.av) { v.h.klick(v.x, v.y); return true; }
  return false;
}
export function pekareFlytta(x, y) { U.mus.x = x; U.mus.y = y; if (U.drag) U.drag.drag(x, y, 'drag'); }
export function pekareUpp(x, y) { if (U.drag) { U.drag.drag(x, y, 'slut'); U.drag = null; } U.mus.ned = false; }
export function hjul(x, y, dy) { for (let i = U.hits.length - 1; i >= 0; i--) { const h = U.hits[i]; if (h.hjul && x >= h.x && x < h.x + h.w && y >= h.y && y < h.y + h.h) { h.hjul(dy); return true; } } return false; }

// ---------- rita ----------
export function rect(x, y, w, h, c) { if (w <= 0 || h <= 0) return; U.ctx.fillStyle = css(c); U.ctx.fillRect(x | 0, y | 0, w | 0, h | 0); }
export function ram(x, y, w, h, c) { rect(x, y, w, 1, c); rect(x, y + h - 1, w, 1, c); rect(x, y + 1, 1, h - 2, c); rect(x + w - 1, y + 1, 1, h - 2, c); }
export function prick(x, y, c) { rect(x, y, 1, 1, c); }
// halvgenomskinlig mörkning (modaler) – ditherad för att hålla pixelkornet
export function morkna(x, y, w, h, nivå = 0.5) { U.ctx.fillStyle = `rgba(5,6,15,${nivå})`; U.ctx.fillRect(x, y, w, h); }

// ---------- text ----------
const CACHE = new Map();
export const tw = (s, Fn = SMALL, k = 1) => textW(Fn, String(s), k);
function textBild(s, Fn, c, k) {
  const key = (Fn === BIG ? 'B' : 'S') + k + '|' + c + '|' + s;
  let b = CACHE.get(key);
  if (!b) {
    if (CACHE.size > 1500) CACHE.clear();
    // plats för fyra rader ovanför versalhöjden (vietnamesiskans staplade accenter, arabiskan) och fyra under
    const w = Math.max(1, tw(s, Fn, k)), h = (Fn.h + 8) * k;
    b = document.createElement('canvas'); b.width = w; b.height = h;
    const x = b.getContext('2d'); x.fillStyle = css(c);
    if (k === 1) eachTextPixel(Fn, s, 0, 4, 1, (px, py) => x.fillRect(px, py, 1, 1));
    else {   // stor text: bokstäverna rundas av i skärmens egen pixelstorlek (skala.js), inga dubbla pixlar
      const w1 = Math.ceil(w / k) + 1, h1 = Fn.h + 8, src = new Uint32Array(w1 * h1);
      eachTextPixel(Fn, s, 0, 4, 1, (px, py) => { if (px >= 0 && py >= 0 && px < w1 && py < h1) src[py * w1 + px] = 1; });
      const f = forstora(src, w1, h1, k); for (let i = 0; i < f.d.length; i++) if (f.d[i]) x.fillRect(i % f.w, (i / f.w) | 0, 1, 1);
    }
    CACHE.set(key, b);
  }
  return b;
}
// o: { F: BIG|SMALL, k: skala, just: 'v'|'c'|'h', skugga: färg }
export function text(s, x, y, c = F.text, o = {}) {
  s = String(s ?? ''); if (!s) return 0;
  const Fn = o.F || SMALL, k = o.k || 1, w = tw(s, Fn, k);
  if (o.just === 'c') x = Math.round(x - w / 2); else if (o.just === 'h') x = Math.round(x - w);
  if (o.skugga != null) U.ctx.drawImage(textBild(s, Fn, o.skugga, k), x + k, y - 4 * k + k);
  U.ctx.drawImage(textBild(s, Fn, c, k), x, y - 4 * k);
  return w;
}
export const textB = (s, x, y, c = F.text, o = {}) => text(s, x, y, c, { F: BIG, ...o });
// radbrytning på ord
export function radbryt(s, maxW, Fn = SMALL, k = 1) {
  const ut = [];
  for (const stycke of String(s).split('\n')) {
    let rad = '';
    for (const ord of stycke.split(' ')) {
      const prov = rad ? rad + ' ' + ord : ord;
      if (tw(prov, Fn, k) > maxW && rad) { ut.push(rad); rad = ord; } else rad = prov;
    }
    ut.push(rad);
  }
  return ut;
}
// arabiskan (höger till vänster): stycken står mot högerkanten och raderna får mer luft (bokstäverna är högre än
// pixeltypsnittets versaler och har staplar under baslinjen)
const RTL = !!LANG_INFO?.rtl;
export function stycke(s, x, y, maxW, c = F.dim, o = {}) {
  const Fn = o.F || SMALL, k = o.k || 1, rader = radbryt(s, maxW, Fn, k);
  const rh = o.rad ? o.rad + (RTL ? 2 * k : 0) : (Fn.h + (RTL ? 5 : 2)) * k;
  rader.forEach((r, i) => (RTL && !o.just ? text(r, x + maxW, y + i * rh, c, { ...o, just: 'h' }) : text(r, x, y + i * rh, c, o)));
  return rader.length * rh;
}
// förkorta så att texten ryms
export function kapa(s, maxW, Fn = SMALL) { s = String(s); if (tw(s, Fn) <= maxW) return s; while (s.length > 1 && tw(s + '…', Fn) > maxW) s = s.slice(0, -1); return s + '…'; }

// ---------- paneler och knappar ----------
// yta med avfasade hörn (en bildpunkt)
export function yta(x, y, w, h, c) { rect(x + 1, y, w - 2, h, c); rect(x, y + 1, w, h - 2, c); }
export function ramR(x, y, w, h, c) { rect(x + 1, y, w - 2, 1, c); rect(x + 1, y + h - 1, w - 2, 1, c); rect(x, y + 1, 1, h - 2, c); rect(x + w - 1, y + 1, 1, h - 2, c); }
export function panel(x, y, w, h, o = {}) {
  const fyll = o.fyll ?? F.panel;
  if (o.skugga !== false) yta(x + 2, y + 2, w, h, F.skugga);
  yta(x, y, w, h, fyll);
  if (h > 24) { rect(x + 1, y + 1, w - 2, 5, ljusa(fyll, 0.035)); rect(x + 1, y + h - 5, w - 2, 4, morka(fyll, 0.12)); }
  ramR(x, y, w, h, o.kant != null ? o.kant : F.lo);
  if (o.kant == null) { rect(x + 1, y, w - 2, 1, o.hi ?? F.hi); rect(x, y + 1, 1, h - 2, mixa(o.hi ?? F.hi, fyll, 0.35)); }
  else rect(x + 1, y + 1, w - 2, 1, mixa(o.kant, fyll, 0.72));
  if (o.block !== false) hit(x, y, w, h, { block: true });
}
// pappersruta (Pixelcity) för belöningar och kvitton
export function papper(x, y, w, h) { yta(x + 2, y + 2, w, h, F.skugga); yta(x, y, w, h, F.papper); ramR(x, y, w, h, 0xb09c84); rect(x + 1, y + 1, w - 2, 1, 0xfffcf4); rect(x + 1, y + 1, 1, h - 2, 0xfffcf4); rect(x + 1, y + h - 3, w - 2, 2, 0xe0d4c0); hit(x, y, w, h, { block: true }); }
const STILAR = {
  bla: [F.bla, F.text], gron: [F.gron, F.text], orange: [F.orange, F.text], rod: [F.rod, F.text], lila: [F.lila, F.text], rosa: [0xd04898, F.text],
  guld: [F.guld2, F.blak], morkt: [F.panel3, F.text], dim: [F.panel2, F.dim], vit: [0xe8e3d6, F.blak], glas: [F.panel2, F.text],
};
// o: { stil, klick, aktiv, av, namn, ikon, F, tips }
export function knapp(x, y, w, h, etikett, o = {}) {
  const [bas, tc] = STILAR[o.aktiv ? 'guld' : o.stil || 'morkt'];
  const hov = !o.av && inne(x, y, w, h), ned = hov && U.mus.ned;
  const c = o.av ? mixa(bas, F.panel, 0.65) : hov ? ljusa(bas, 0.12) : bas;
  const dy = ned ? 1 : 0;
  // rundade hörn, ljus överdel, mörk läpp nederst: knappen ser ut att gå att trycka på
  const X = x + dy, Y = y + dy;
  if (!ned) yta(x + 1, y + 1, w, h, F.skugga);
  yta(X, Y, w, h, c);
  if (h >= 11) rect(X + 1, Y + 1, w - 2, Math.floor(h * 0.4), ljusa(c, 0.07));
  rect(X + 1, Y, w - 2, 1, ljusa(c, 0.36)); rect(X, Y + 1, 1, h - 3, ljusa(c, 0.16)); rect(X + w - 1, Y + 1, 1, h - 2, morka(c, 0.2));
  if (h >= 13) rect(X + 1, Y + h - 2, w - 2, 1, morka(c, 0.2));
  rect(X + 1, Y + h - 1, w - 2, 1, morka(c, 0.42));
  const Fn = o.F || SMALL, th = Fn.h;
  let tx = x + dy + w / 2;
  if (o.ikon) { const iw = 8 + 2; tx += iw / 2; ikon(o.ikon, Math.round(tx - tw(etikett, Fn) / 2 - iw), y + dy + Math.floor((h - 7) / 2), o.av ? F.dim2 : tc); }
  text(etikett, tx, y + dy + Math.floor((h - th) / 2), o.av ? F.dim2 : tc, { F: Fn, just: 'c' });
  hit(x, y, w, h, { klick: o.klick, av: o.av || !o.klick, namn: o.namn, block: true });
  return w;
}
// valbart kort (designerns val, kampanjer …)
export function kort(x, y, w, h, o = {}) {
  const hov = !o.av && o.klick && inne(x, y, w, h);
  panel(x, y, w, h, { fyll: o.vald ? F.panel3 : hov ? ljusa(F.panel2, 0.06) : F.panel2, block: false });
  if (o.vald) ramR(x, y, w, h, o.kant ?? F.bla2); else if (o.kant != null) ramR(x, y, w, h, o.kant);
  if (o.klick && !o.av) hit(x, y, w, h, { klick: o.klick, namn: o.namn });
  else hit(x, y, w, h, { block: true, namn: o.namn });
}
export function chip(x, y, etikett, o = {}) {
  const w = (o.w ?? tw(etikett) + 8);
  knapp(x, y, w, o.h || 10, etikett, { stil: o.stil || 'dim', aktiv: o.aktiv, klick: o.klick, av: o.av });
  return w;
}
// reglage: värde min..max; cb(v) under dragning
export function reglage(x, y, w, varde, min, max, cb, o = {}) {
  const t = Math.max(0, Math.min(1, (varde - min) / (max - min))), kx = Math.round(x + 2 + t * (w - 5));
  yta(x, y + 1, w, 3, F.lo); rect(x + 1, y + 1, kx - x, 3, o.farg ?? F.bla); rect(x + 1, y + 1, kx - x, 1, ljusa(o.farg ?? F.bla, 0.35));
  yta(kx - 3, y - 2, 7, 9, 0x5a3a14); yta(kx - 2, y - 1, 5, 7, F.guld); rect(kx - 1, y - 1, 3, 1, 0xfff4c0); rect(kx - 2, y, 1, 5, 0xffe88a); rect(kx - 1, y + 5, 3, 1, 0xc88820); rect(kx, y + 1, 1, 3, 0xc88820);
  hit(x - 3, y - 4, w + 6, 13, { drag: (mx) => cb(min + (max - min) * Math.max(0, Math.min(1, (mx - x - 2) / (w - 5)))), namn: o.namn });
}
export function matare(x, y, w, h, andel, c, o = {}) {
  rect(x, y, w, h, o.bak ?? F.lo);
  const fw = Math.round(Math.max(0, Math.min(1, andel)) * w);
  rect(x, y, fw, h, c); if (fw > 0 && h > 2) { rect(x, y, fw, 1, ljusa(c, 0.4)); rect(x, y + h - 1, fw, 1, morka(c, 0.22)); }
  if (o.segment) for (let i = 1; i < o.segment; i++) rect(x + Math.round((w * i) / o.segment), y, 1, h, o.bak ?? F.lo);
}
// «NY»-märket (kapitel 2, 0.21.0, E6): en liten rosa lapp med högerkanten i x – nya möbler, ytor och framtidens saker
export function nyMarke(x, y) { const t = $t('NY'), w = tw(t) + 4; rect(x - w, y, w, 7, F.rosa); rect(x - w, y + 7, w, 1, 0x8a2a6a); text(t, x - w + 2, y + 1, 0xffffff); return w; }
export function stjarnor(x, y, n, max = 5, c = F.guld) {
  for (let i = 0; i < max; i++) ikon('stjarna', x + i * 7, y, i < n ? c : F.dim2);
  return max * 7;
}
// skrollbar lista: rita(i, y) per rad, radH, antal, ytan; returnerar skroll-läget via o.skroll (objekt {v})
export function lista(x, y, w, h, antal, radH, ritaRad, sk) {
  const maxS = Math.max(0, antal * radH - h);
  sk.v = Math.max(0, Math.min(maxS, sk.v || 0));
  U.ctx.save(); U.ctx.beginPath(); U.ctx.rect(x, y, w, h); U.ctx.clip();
  const forsta = Math.floor(sk.v / radH);
  const hitsFore = U.hits.length, markFore = { ...U.mark };
  for (let i = forsta; i < antal && i * radH - sk.v < h; i++) ritaRad(i, y + i * radH - Math.round(sk.v));
  U.ctx.restore();
  // klickytorna klipps till listan som ritningen: en halvt synlig rad går bara att trycka på där den syns,
  // och ytor helt utanför listan tas bort. Radernas märken (robotar, handledningen) klipps likadant.
  const ay = y + U.oy;   // klickytor och märken står i rityta-koordinater
  const klipp = (r) => { const y0 = Math.max(r.y, ay), y1 = Math.min(r.y + r.h, ay + h); if (y1 <= y0) return false; r.y = y0; r.h = y1 - y0; return true; };
  U.hits = U.hits.filter((hh, i) => i < hitsFore || klipp(hh));
  for (const k in U.mark) if (U.mark[k] !== markFore[k] && !klipp(U.mark[k])) { if (k in markFore) U.mark[k] = markFore[k]; else delete U.mark[k]; }
  if (maxS > 0) { const th = Math.max(8, Math.round(h * h / (antal * radH))), ty = y + Math.round((h - th) * sk.v / maxS); rect(x + w - 2, y, 2, h, F.lo); rect(x + w - 2, ty, 2, th, F.hi); }
  // rullytan läggs UNDER raderna så att knapparna i raderna går att trycka på
  U.hits.splice(hitsFore, 0, { x, y: ay, w, h, oy: U.oy, hjul: (dy) => { sk.v += dy; }, drag: maxS > 0 ? (mx, my, fas) => { if (fas === 'start') { sk.dragY = my; sk.dragV = sk.v; } else sk.v = sk.dragV - (my - sk.dragY); } : null, block: true });
  return maxS;
}

// ---------- ikoner 7×7 ----------
const IK = {
  blixt: ['....##.', '...##..', '..##...', '.#####.', '...##..', '..##...', '.##....'],
  eld: ['...#...', '..##...', '..###.#', '.######', '.##.###', '.#...##', '..###..'],
  pengar: ['.#####.', '#.....#', '#..#..#', '#.###.#', '#..#..#', '#.....#', '.#####.'],
  fp: ['..###..', '.#...#.', '.#...#.', '..#.#..', '..###..', '..###..', '...#...'],
  team: ['.#...#.', '###.###', '.#...#.', '###.###', '###.###', '.......', '.......'],
  stjarna: ['...#...', '..###..', '#######', '.#####.', '..###..', '.##.##.', '.#...#.'],
  kalender: ['.#...#.', '#######', '#.....#', '#.#.#.#', '#.....#', '#.#.#.#', '#######'],
  gava: ['.#...#.', '..#.#..', '#######', '#..#..#', '#######', '#..#..#', '#######'],
  ljud: ['...#...', '..##.#.', '####..#', '####..#', '####..#', '..##.#.', '...#...'],
  tyst: ['...#...', '..##...', '####.#.', '####..#', '####.#.', '..##...', '...#...'],
  meny: ['.......', '#######', '.......', '#######', '.......', '#######', '.......'],
  paus: ['.##.##.', '.##.##.', '.##.##.', '.##.##.', '.##.##.', '.##.##.', '.......'],
  spela: ['.#.....', '.##....', '.###...', '.####..', '.###...', '.##....', '.#.....'],
  las: ['..###..', '.#...#.', '.#...#.', '#######', '###.###', '###.###', '#######'],
  bock: ['......#', '.....##', '#...##.', '##.##..', '.###...', '..#....', '.......'],
  kryss: ['#.....#', '.#...#.', '..#.#..', '...#...', '..#.#..', '.#...#.', '#.....#'],
  bugg: ['.#...#.', '..###..', '#.###.#', '.#####.', '#.###.#', '.#####.', '#..#..#'],
  plus: ['...#...', '...#...', '...#...', '#######', '...#...', '...#...', '...#...'],
  minus: ['.......', '.......', '.......', '#######', '.......', '.......', '.......'],
  hoger: ['..#....', '..##...', '#####..', '######.', '#####..', '..##...', '..#....'],
  vanster: ['....#..', '...##..', '..#####', '.######', '..#####', '...##..', '....#..'],
  telefon: ['.#####.', '.#...#.', '.#...#.', '.#...#.', '.#...#.', '.#####.', '.##.##.'],
  hus: ['...#...', '..###..', '.#####.', '#######', '.#...#.', '.#.#.#.', '.#.#.#.'],
  hammare: ['####...', '#####..', '####...', '..#....', '...#...', '....#..', '.....#.'],
  penna: ['.....##', '....###', '...###.', '..###..', '.###...', '##.....', '#......'],
  kolv: ['..###..', '..#.#..', '..#.#..', '.#...#.', '#.###.#', '#######', '.#####.'],
  tidning: ['######.', '#....##', '#.##.##', '#....##', '#.##.##', '#....##', '#######'],
  graf: ['......#', '.....##', '....#.#', '#..#..#', '##.#..#', '#.#...#', '#######'],
  globe: ['..###..', '.#.#.#.', '#######', '#..#..#', '#######', '.#.#.#.', '..###..'],
  klocka: ['..###..', '.#.#.#.', '#..#..#', '#..##.#', '#.....#', '.#...#.', '..###..'],
  prick: ['.......', '..###..', '.#####.', '.#####.', '.#####.', '..###..', '.......'],
  mega: ['.....#.', '...###.', '#####.#', '#####.#', '#####.#', '...###.', '.....#.'],
  pil_ned: ['..###..', '..###..', '..###..', '#######', '.#####.', '..###..', '...#...'],
  // konsolspelet: handkontroll (KONSOLER) och spelkassett (STUDIOS)
  kontroll: ['.......', '.#####.', '#.#####', '###.#.#', '#.#####', '.##.##.', '.......'],
  kassett: ['#######', '#.....#', '#.###.#', '#.....#', '#######', '.#.#.#.', '.#####.'],
};
// ljus på överkanterna, skugga på underkanterna: tre toner av ikonens färg. k ≥ 3 ritar den stora ikonen (art/ikoner.js)
const IKC = new Map();
export function ikon(namn, x, y, c = F.text, k = 1) {
  const r = IK[namn]; if (!r) return;
  if (k >= 3 && storIkon(U.ctx, namn, Math.round(x + 3.5 * k), Math.round(y + 3.5 * k))) return;
  const key = namn + c + '|' + k; let b = IKC.get(key);
  if (!b) {
    if (IKC.size > 600) IKC.clear();
    const s = new Uint32Array(49); for (let j = 0; j < 7; j++) for (let i = 0; i < 7; i++) s[j * 7 + i] = r[j][i] === '#' ? 1 : 0;
    const f = forstora(s, 7, 7, k), p = (i, j) => i >= 0 && j >= 0 && i < f.w && j < f.h && f.d[j * f.w + i];
    b = document.createElement('canvas'); b.width = f.w; b.height = f.h; const g = b.getContext('2d');
    for (let j = 0; j < f.h; j++) for (let i = 0; i < f.w; i++) if (p(i, j)) { g.fillStyle = css(!p(i, j - 1) ? ljusa(c, 0.34) : !p(i, j + 1) ? morka(c, 0.2) : c); g.fillRect(i, j, 1, 1); }
    IKC.set(key, b);
  }
  U.ctx.drawImage(b, x, y);
}
export const IKONNAMN = Object.keys(IK);
export { SMALL, BIG };
