// Möblerna i pixel. Varje möbel är en sprite med ankare: golvmöbler i (mitten, golvkontakt),
// väggsaker i (mitten, överkant). Arbetsplatsens delar (bord, dator, stol) ritas för sig runt personen.
// Omritade i 0.22.0: platta ytor i fem toner, ljus från vänster uppe, konturen läggs av kit.js kontur() i möbelns egen ton.
import { Pix, mix, mul, hash, ramp, kant, disc, glod, skugga, lada, adring, reflex, klot, cyl, golvSkugga, sprite, ritaSprite, kontur, VARM, DJUP, SKUGGA } from './kit.js';
import { LANG } from '../core/i18n.js';

const TRA = 0xb87a48, TRA_M = 0x8a5034, STAL = 0x9aa4b8, SVART = 0x34344a, VITT = 0xe9e4dc, GULD = 0xeab238;

// ======================================================================
// ARBETSPLATSEN: bord (framför personen), dator (skärmens baksida), stol (ryggen bakom personen)
// ======================================================================
const BORD = {
  fallbord: { topp: 0xb4bccc, front: 0x929cb0, ben: 0x6c7488, w: 50, tunn: true },
  trabord: { topp: 0xd09a60, front: 0xb87c48, ben: 0x7c4a30, w: 56, lada: true, tra: true },
  kontorsbord: { topp: 0xf0eae0, front: 0xd0c8c0, ben: 0x7c8498, w: 58, lada: true, list: 0x5a86c4 },
  chefsbord: { topp: 0x9c4c38, front: 0x7a3630, ben: 0x4e2228, w: 60, lada: true, list: 0xe8b848, tra: true },
  glasbord: { topp: 0xb4ecf4, front: 0x7cccdf, ben: 0xdfe6f0, w: 60, glas: true, led: 0x4ff0ff },
  stridsstation: { topp: 0x3e3c54, front: 0x2c2a40, ben: 0x1e1c30, w: 62, led: 0xff40c8, rgb: true },
  guldbord: { topp: 0xf2c04a, front: 0xd09830, ben: 0x946018, w: 62, lada: true, list: 0xfff4b8, guld: true },
};
export const bordBredd = (id) => (BORD[id] || BORD.fallbord).w;
// bordet: (x, y) = bordsskivans vänstra överkant
export function ritaBord(P, id, x, y) {
  const B = BORD[id] || BORD.fallbord, w = B.w, R = ramp(B.topp), RF = ramp(B.front), fh = B.tunn ? 3 : 7;
  // skuggan under bordet, på golvet och mellan benen
  P.rect(x + 3, y + 10 + fh, w - 5, 8 - (fh > 3 ? 2 : 0), DJUP, 0.2); P.rect(x + 3, y + 20, w + 1, 3, DJUP, 0.26);
  const benY = y + 10 + fh, benH = 21 - 10 - fh + (B.tunn ? 0 : 1);
  for (const bx of [x + 1, x + w - 4]) { P.rect(bx, benY, 3, benH, B.ben); P.vl(bx, benY, benH, ramp(B.ben).hi); P.vl(bx + 2, benY, benH, ramp(B.ben).lo); P.box(bx - 1, benY, 5, benH + 1, kant(B.ben)); }
  // kontur runt hela skivan och fronten
  P.rect(x - 1, y - 1, w + 2, 12 + fh, kant(B.topp));
  // skivan
  P.rect(x, y, w, 9, R.base); P.hl(x, y, w, R.hi); P.vl(x, y, 9, R.hi);
  if (B.glas) { P.rect(x, y, w, 9, 0xa4e2f0); reflex(P, x, y, w, 9, 0xffffff, 0.55); reflex(P, x, y, w, 9, 0xffffff, 0.35, -26); P.hl(x, y, w, 0xe8feff); }
  if (B.tra) adring(P, x + 1, y + 1, w - 2, 7, B.topp);
  if (B.guld) { reflex(P, x, y, w, 9, 0xfff8d0, 0.6); reflex(P, x, y, w, 9, 0xfff8d0, 0.4, -24); }
  P.hl(x, y + 8, w, R.ljus);
  // fronten
  P.rect(x, y + 10, w, fh, RF.base); P.vl(x, y + 10, fh, RF.hi); P.vl(x + w - 1, y + 10, fh, RF.lo); P.hl(x, y + 9, w, kant(B.front)); P.hl(x, y + 10, w, B.list || RF.hi); P.hl(x, y + 9 + fh, w, RF.lo);
  if (B.tra) adring(P, x + 2, y + 12, w - 22, fh - 3, B.front);
  if (B.lada) { const lx = x + w - 19; P.rect(lx, y + 11, 15, fh - 2, RF.hi); P.box(lx, y + 11, 15, fh - 2, RF.dk); P.hl(lx + 1, y + 12, 13, RF.ljus); P.rect(lx + 5, y + 13, 5, 1, B.guld || B.list === 0xe8b848 ? 0xfff0a0 : 0x6c7488); }
  if (B.led) { for (let i = 1; i < w - 1; i++) P.px(x + i, y + 9 + fh, B.rgb ? [0xff5cd0, 0x9a7cff, 0x4ff0ff, 0x6cf0a0][Math.floor(i / w * 4)] : B.led); glod(P, x + w / 2, y + 12 + fh, w / 2, 5, B.rgb ? 0xb070ff : B.led, 0.34, 3); }
}
// skärmens baksida på bordet. (x, y) = skärmens nedre mitt (där foten står på skivan)
export function ritaDator(P, id, x, y) {
  switch (id) {
    case 'platt': return platt(P, x - 9, y - 15);
    case 'dubbel': platt(P, x - 9, y - 15, 17); return platt(P, x + 10, y - 15, 17);
    case 'station': {
      platt(P, x - 12, y - 17, 23, 13);
      const X = x + 14, Y = y - 5, h = 25; P.rect(X - 1, Y - 1, 12, h + 2, kant(SVART)); lada(P, X, Y, 10, h - 2, 2, SVART);
      P.rect(X + 2, Y + 6, 6, 11, 0x1c1a30); disc(P, X + 5, Y + 9, 2.6, 2.6, (a, b, t) => P.px(a, b, t > 0.55 ? 0xff5cd0 : 0x5a2a78)); disc(P, X + 5, Y + 14, 2.6, 2.6, (a, b, t) => P.px(a, b, t > 0.55 ? 0x4ff0ff : 0x20507a));
      P.px(X + 7, Y + 4, 0x7cf0a0); return;
    }
    case 'aiterminal': {
      glod(P, x, y - 10, 17, 14, 0x4ff0ff, 0.34, 3);
      disc(P, x, y - 10, 11.5, 10, (a, b) => P.px(a, b, kant(0xc8d4e8))); klot(P, x, y - 10, 10.5, 9, 0xdce4f0);
      disc(P, x, y - 10, 6, 5.4, (a, b) => P.px(a, b, 0x2c5a80)); disc(P, x, y - 10, 5, 4.4, (a, b, t) => P.px(a, b, t > 0.75 ? 0x2cb4dc : t > 0.4 ? 0x7cecff : 0xe8ffff)); P.px(x - 3, y - 12, 0xffffff);
      P.rect(x - 6, y - 1, 12, 3, kant(0x9aa4b8)); P.hl(x - 5, y - 1, 10, 0xdce4f0); P.hl(x - 5, y, 10, 0x9aa4b8); return;
    }
    default: return crt(P, x - 9, y - 15);
  }
}
function crt(P, x, y) {
  const c = 0xdccfb0, R = ramp(c);
  P.rect(x - 1, y - 1, 20, 15, kant(c)); P.rect(x, y, 18, 13, R.base); P.hl(x, y, 18, R.ljus); P.vl(x, y, 13, R.hi); P.vl(x + 17, y, 13, R.lo); P.hl(x, y + 12, 18, R.lo);
  P.rect(x + 3, y + 2, 12, 9, R.hi); P.box(x + 3, y + 2, 12, 9, R.lo); for (let k = 0; k < 3; k++) { P.hl(x + 5, y + 4 + k * 2, 8, R.dk); P.hl(x + 5, y + 5 + k * 2, 8, R.ljus); }
  P.px(x + 15, y + 10, 0x6cd07c);
  P.rect(x + 4, y + 14, 10, 2, kant(c)); P.hl(x + 5, y + 14, 8, R.lo);
}
function platt(P, x, y, w = 19, h = 12) {
  const c = 0x454a62, R = ramp(c), m = x + (w >> 1);
  P.rect(m - 3, y + h - 2, 7, 4, kant(c)); P.rect(m - 1, y + h, 3, 3, 0x8890a8); P.vl(m - 1, y + h, 3, 0xc4ccdc);
  P.rect(m - 6, y + h + 2, 13, 3, kant(c)); P.hl(m - 5, y + h + 2, 11, 0xb4bccc); P.hl(m - 5, y + h + 3, 11, 0x7c84a0);
  P.rect(x - 1, y - 1, w + 2, h + 2, kant(c)); P.rect(x, y, w, h, R.base); P.hl(x, y, w, R.ljus); P.vl(x, y, h, R.hi); P.vl(x + w - 1, y, h, R.lo); P.hl(x, y + h - 1, w, R.dk);
  P.rect(x + 2, y + h - 4, w - 4, 1, R.lo); P.rect(m - 1, y + 4, 3, 3, 0x8c96b8); P.px(m - 1, y + 4, 0xe4eeff);
}
// stolsryggen bakom personen. (x, y) = ryggens mitt-överkant
export function ritaStol(P, id, x, y) {
  const st = { kontorsstol: [0x4c5674, 16, 9], ergostol: [0x3c4c68, 16, 12, 'nat'], gamingstol: [0xd23c44, 16, 13, 'race'], massagestol: [0x9c5c3c, 20, 15, 'puff'] }[id];
  if (!st) return;   // pallen syns inte bakom personen
  const [c, w, h, typ] = st, R = ramp(c), x0 = x - (w >> 1);
  P.rect(x0, y - 1, w, h + 2, kant(c)); P.rect(x0 - 1, y, w + 2, h, kant(c)); P.rect(x0, y, w, h, R.base);
  P.hl(x0 + 1, y, w - 2, R.ljus); P.vl(x0, y + 1, h - 2, R.hi); P.vl(x0 + w - 1, y + 1, h - 1, R.lo); P.hl(x0, y + h - 1, w, R.dk);
  if (typ === 'nat') { P.rect(x0 + 2, y + 2, w - 4, h - 4, R.lo); for (let j = 3; j < h - 2; j += 2) P.hl(x0 + 2, y + j, w - 4, R.hi); }
  if (typ === 'race') { P.rect(x0 + 4, y + 1, w - 8, h - 1, 0x34304a); P.vl(x0 + 4, y + 1, h - 1, 0x5c587a); P.rect(x0 + 5, y + 2, w - 10, 3, 0xffd050); P.hl(x0 + 5, y + 2, w - 10, 0xfff0a8); }
  if (typ === 'puff') { for (let j = 4; j < h - 1; j += 5) { P.hl(x0 + 1, y + j, w - 2, R.lo); P.hl(x0 + 1, y + j + 1, w - 2, R.hi); } for (const i of [6, 13]) P.vl(x0 + i, y + 1, h - 2, R.lo); }
}
// småsaker på bordet (varje arbetsplats får en egen uppsättning): (x, y) = skivans vänstra överkant
export function ritaBordssaker(P, nr, x, y) {
  // tangentbordet framför personen
  const kx = x + 11, ky = y + 4; P.rect(kx - 1, ky - 1, 15, 5, 0x6c6880); P.rect(kx, ky, 13, 3, 0xf0ece4); P.hl(kx, ky, 13, 0xffffff); for (let i = 1; i < 12; i += 2) { P.px(kx + i, ky + 1, 0xa09cb0); P.px(kx + i + 1, ky + 2, 0xc4bec8); }
  const mugg = (mx, my, c) => { const R = ramp(c); P.rect(mx - 1, my - 1, 7, 6, kant(c)); P.rect(mx, my, 4, 4, R.base); P.vl(mx, my, 4, R.hi); P.vl(mx + 3, my, 4, R.lo); P.hl(mx, my, 4, 0x5a3426); P.px(mx + 4, my + 1, R.base); P.px(mx + 4, my + 2, R.lo); };
  switch (nr % 5) {
    case 0: mugg(x + 3, y + 1, 0xe05a44); break;
    case 1: P.rect(x + 2, y + 1, 8, 6, 0x8c86a0); P.rect(x + 3, y + 1, 6, 5, 0xfffaf0); P.hl(x + 4, y + 2, 4, 0x5a86c4); P.hl(x + 4, y + 4, 3, 0xb4b0bc); break;
    case 2: P.rect(x + 3, y + 2, 5, 4, 0x6c3a30); P.rect(x + 4, y + 2, 3, 3, 0xd8845c); P.hl(x + 4, y + 2, 3, 0xf4b088); for (const [a, b] of [[3, 0], [5, -2], [7, 0], [4, -1], [6, -1], [5, 0]]) P.px(x + a, y + b, b < -1 ? 0x9ce07c : 0x4c9c50); break;
    case 3: P.rect(x + 3, y, 6, 8, kant(0x3c78d0)); P.rect(x + 4, y + 1, 4, 6, 0x4c98f0); P.hl(x + 4, y + 1, 4, 0xb4e0ff); P.px(x + 5, y + 4, 0xffd050); P.px(x + 6, y + 3, 0xff7c8c); break;
    default: mugg(x + 3, y + 1, 0x4cb4a4);
  }
}

// ======================================================================
// GOLVMÖBLER (ankare = mitt, golvkontakt)
// ======================================================================
const blad = (P, x0, y0, x1, y1, bre, c = 0x4ca858) => {   // ett långt blad: båge med ljus ovansida och mörk undersida
  const R = ramp(c), n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5);
  for (let k = 0; k <= n; k++) { const t = k / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t - Math.sin(t * Math.PI) * 4, b = Math.max(0, Math.sin(Math.min(1, t * 1.1) * Math.PI) * bre); for (let j = 0; j <= b; j++) P.px(x, y + j, j < b * 0.45 ? R.hi : R.lo); }
};
const GOLV = {
  krukvaxt: [18, 24, (P, ax, ay) => { kruka(P, ax, ay, 11, 8, 0xd0784c); lov(P, ax, ay - 14, [[-4, 2, 4], [4, 2, 4], [0, -2, 5], [-2, -5, 3], [3, -4, 3]]); }],
  hogvaxt: [20, 38, (P, ax, ay) => { kruka(P, ax, ay, 12, 9, 0xeae2d6); cyl(P, ax - 1, ay - 21, 2, 11, 0x8a5a38); lov(P, ax, ay - 23, [[-4, 3, 4], [5, 2, 4], [0, -1, 5], [-4, -5, 4], [4, -6, 4], [0, -10, 4]]); }],
  palm: [32, 46, (P, ax, ay) => {
    kruka(P, ax, ay, 13, 9, 0x4c8cb8);
    for (let j = 0; j < 22; j++) { const x = ax - 1 + Math.round(Math.sin(j * 0.13) * 2); P.hl(x, ay - 10 - j, 3, j % 4 === 0 ? 0x7c4c30 : 0xb47c4c); P.px(x, ay - 10 - j, 0xd8a470); }
    const tx = ax + 1, ty = ay - 32;
    for (const [dx, dy, b] of [[-14, 6, 2], [14, 7, 2], [-13, -2, 2], [13, -1, 2], [-7, -8, 2], [8, -8, 2], [-6, 10, 2], [7, 11, 2]]) blad(P, tx, ty, tx + dx, ty + dy, b, dy < 0 ? 0x5cb85c : 0x449c54);
    P.rect(tx - 1, ty - 1, 3, 3, 0x8a5a38);
  }],
  bonsai: [26, 26, (P, ax, ay) => {
    lada(P, ax - 10, ay - 9, 20, 6, 3, 0x7a4434, { tra: true }); kruka(P, ax, ay - 8, 14, 3, 0x3c6494, true);
    for (const [a, b, c2, d] of [[-1, -13, 3, -17], [0, -13, 4, -17], [3, -17, -3, -20], [3, -18, -3, -21]]) P.line(ax + a, ay + b, ax + c2, ay + d, 0x8a5434);
    lov(P, ax, ay - 20, [[-5, 0, 4], [4, -2, 5], [7, 2, 3]], 0xe886a4);
  }],
  inomhustrad: [40, 54, (P, ax, ay) => { kruka(P, ax, ay, 18, 10, 0x4a4864); cyl(P, ax - 2, ay - 28, 4, 17, 0x96603c); P.line(ax + 1, ay - 24, ax + 7, ay - 30, 0x7c4c30); lov(P, ax, ay - 34, [[-9, 2, 7], [9, 1, 7], [0, 4, 7], [-5, -7, 7], [6, -8, 6], [0, -13, 5]]); }],
  // 🐾 husdjuren: i profil åt höger, runda former och en pigg blick
  kontorskatt: [28, 24, (P, ax, ay) => {
    const c = 0xea9850, R = ramp(c); skugga(P, ax, ay, 11, 2.4);
    for (const [a, b] of [[-8, -3], [-10, -4], [-11, -6], [-11, -9], [-10, -11]]) { P.rect(ax + a, ay + b, 3, 3, R.base); P.px(ax + a, ay + b, R.hi); } P.rect(ax - 9, ay - 12, 2, 2, 0xfff4e0);
    klot(P, ax - 1, ay - 6, 7.5, 6, c, { glans: false }); klot(P, ax + 3, ay - 5, 4.5, 5, c, { glans: false });
    P.rect(ax + 2, ay - 4, 3, 4, R.hi); P.rect(ax + 6, ay - 4, 3, 4, R.base); P.rect(ax + 2, ay - 1, 4, 1, 0xfff4e0); P.rect(ax + 6, ay - 1, 4, 1, 0xfff4e0);
    for (const s of [-5, -2]) P.vl(ax + s, ay - 11 + (s === -2 ? 0 : 1), 4, R.dk);
    for (const e of [1, 8]) { P.rect(ax + e, ay - 18, 3, 3, R.base); P.px(ax + e + 1, ay - 19, R.base); P.px(ax + e + 1, ay - 17, 0xf4a8a0); }
    klot(P, ax + 6, ay - 12, 6, 5, c, { glans: false }); P.rect(ax + 6, ay - 10, 5, 2, 0xfff4e0); P.px(ax + 5, ay - 15, R.dk); P.px(ax + 7, ay - 15, R.dk);
    P.rect(ax + 4, ay - 13, 1, 2, 0x2c2440); P.rect(ax + 9, ay - 13, 1, 2, 0x2c2440); P.px(ax + 8, ay - 10, 0xe07080);
  }],
  kontorshund: [32, 26, (P, ax, ay) => {
    disc(P, ax, ay - 2, 14, 4, (x, y, t) => P.px(x, y, t > 0.72 ? 0xb8404c : 0xe07068)); P.hl(ax - 7, ay - 5, 12, 0xf49c8c);
    const c = 0xb87440, R = ramp(c);
    P.line(ax - 8, ay - 9, ax - 12, ay - 14, R.base); P.line(ax - 8, ay - 8, ax - 12, ay - 13, R.lo); P.px(ax - 12, ay - 15, 0xfff4e0);
    klot(P, ax - 2, ay - 7, 8, 5.5, c, { glans: false }); klot(P, ax + 3, ay - 8, 4, 5, 0xfff0dc, { glans: false });
    P.rect(ax + 1, ay - 4, 3, 3, R.hi); P.rect(ax + 6, ay - 4, 3, 3, R.base); P.hl(ax + 1, ay - 2, 4, 0xfff4e0); P.hl(ax + 6, ay - 2, 4, 0xfff4e0);
    klot(P, ax + 6, ay - 15, 6, 5.5, c, { glans: false }); P.rect(ax + 8, ay - 14, 6, 4, 0xfff0dc); P.hl(ax + 8, ay - 11, 6, 0xd8bca4); P.rect(ax + 12, ay - 15, 2, 2, 0x34283c); P.hl(ax + 10, ay - 10, 2, 0xf08090); P.px(ax + 10, ay - 9, 0xf08090);
    P.rect(ax, ay - 19, 4, 8, R.lo); P.vl(ax, ay - 19, 8, R.dk); P.px(ax + 7, ay - 16, 0x2c2440); P.px(ax + 7, ay - 17, 0x2c2440); P.rect(ax + 2, ay - 10, 8, 1, 0x4c8cd8); P.px(ax + 7, ay - 9, 0xffd050);
  }],
  akvarium: [36, 38, (P, ax, ay) => {
    const x = ax - 15, y = ay - 35; golvSkugga(P, x, ay, 30, 3); lada(P, x, ay - 13, 30, 11, 2, TRA_M, { tra: true }); P.vl(ax, ay - 10, 8, ramp(TRA_M).dk); P.px(ax - 2, ay - 6, GULD); P.px(ax + 2, ay - 6, GULD);
    P.rect(x, y, 30, 3, 0x4a4864); P.hl(x, y, 30, 0x8c88ac);
    const B = [0x9ce4f4, 0x6cc8ec, 0x4ca8dc, 0x3c88c4, 0x3470ac]; for (let j = 0; j < 19; j++) P.hl(x, y + 3 + j, 30, B[Math.min(4, j >> 2)]);
    P.rect(x, y + 19, 30, 3, 0xe8c890); P.hl(x, y + 19, 30, 0xfff0c4); for (let i = 2; i < 29; i += 5) P.px(x + i, y + 21, 0xc49c64);
    for (const [px, h, c] of [[3, 9, 0x4cb05c], [6, 6, 0x7cd47c], [24, 11, 0x4cb05c], [27, 7, 0x7cd47c]]) for (let j = 0; j < h; j++) { P.px(x + px + ((j >> 1) % 2), y + 18 - j, c); P.px(x + px + 1 + ((j >> 1) % 2), y + 18 - j, ramp(c).lo); }
    P.rect(x + 14, y + 15, 6, 4, 0xc47c6c); P.hl(x + 14, y + 15, 6, 0xf0a890); P.rect(x + 16, y + 17, 2, 2, 0x5a3448);
    const fisk = (fx, fy, c) => { const R = ramp(c); P.rect(fx, fy, 5, 3, c); P.hl(fx, fy, 5, R.hi); P.hl(fx + 1, fy + 3, 3, R.lo); P.px(fx - 1, fy, R.lo); P.px(fx - 1, fy + 2, R.lo); P.px(fx + 4, fy + 1, 0x2c2440); };
    fisk(x + 9, y + 7, 0xff9440); fisk(x + 18, y + 11, 0xffd848); fisk(x + 15, y + 4, 0xf070b0);
    for (const [bx, by] of [[22, 5], [23, 9], [22, 13]]) P.px(x + bx, y + by, 0xf0ffff); reflex(P, x, y + 3, 30, 16, 0xffffff, 0.22, -8);
  }],
  robothund: [30, 28, (P, ax, ay) => {
    skugga(P, ax, ay, 12, 2.4); const c = 0xdce2ee;
    for (const [lx, f] of [[-8, 0], [-3, 1], [4, 0], [8, 1]]) { P.rect(ax + lx, ay - 8, 3, 4, f ? 0x7c84a0 : 0xa4acc4); P.rect(ax + lx, ay - 4, 2, 3, 0x7c84a0); P.rect(ax + lx, ay - 2, 4, 2, 0x4a4864); }
    lada(P, ax - 10, ay - 16, 20, 7, 3, c); P.hl(ax - 8, ay - 10, 15, 0x4ff0ff); P.hl(ax - 8, ay - 11, 15, 0xb4faff);
    lada(P, ax + 4, ay - 24, 11, 8, 3, c); P.rect(ax + 7, ay - 20, 8, 4, 0x2c2a44); P.rect(ax + 9, ay - 19, 2, 2, 0x4ff0ff); P.rect(ax + 12, ay - 19, 2, 2, 0x4ff0ff);
    P.vl(ax + 7, ay - 28, 4, 0x8c94ac); P.px(ax + 7, ay - 29, 0xff6c5c); P.line(ax - 10, ay - 15, ax - 13, ay - 20, 0x8c94ac); P.px(ax - 13, ay - 21, 0x4ff0ff);
  }],
  holokatt: [28, 34, (P, ax, ay) => {
    glod(P, ax, ay - 15, 14, 16, 0x4ff0ff, 0.34, 4);
    disc(P, ax, ay - 3, 10, 3.4, (x, y, t) => P.px(x, y, y < ay - 3 ? 0x7c78a0 : 0x4a4668)); disc(P, ax, ay - 4, 6, 1.8, (x, y) => P.px(x, y, 0xb4faff));
    const holo = (cx, cy, rx, ry) => disc(P, cx, cy, rx, ry, (x, y, t) => P.px(x, y, t > 0.78 ? 0x2cb4dc : y % 3 === 0 ? 0xd4fcff : 0x7ce8f8, 0.88));
    for (const [a, b] of [[-7, -9], [-8, -11], [-9, -14], [-8, -17]]) P.rect(ax + a, ay + b, 2, 3, 0x7ce8f8, 0.88);
    holo(ax - 1, ay - 12, 7, 5.6); holo(ax + 5, ay - 19, 5.4, 4.8); for (const e of [1, 7]) { P.rect(ax + e, ay - 25, 3, 3, 0x7ce8f8, 0.88); P.px(ax + e + 1, ay - 26, 0xd4fcff, 0.88); }
    P.rect(ax + 3, ay - 20, 1, 2, 0x205c88); P.rect(ax + 8, ay - 20, 1, 2, 0x205c88);
  }],
  kristalltrad: [36, 52, (P, ax, ay) => {
    glod(P, ax, ay - 28, 18, 22, 0xc4a8ff, 0.34, 4); lada(P, ax - 9, ay - 7, 18, 5, 2, 0x5a5480);
    P.rect(ax - 1, ay - 32, 2, 26, 0xdcd4f4); P.vl(ax, ay - 32, 26, 0xa494cc); for (const [a, b, c, d] of [[0, -18, -7, -25], [0, -16, 7, -24], [0, -26, -6, -33], [0, -26, 6, -34]]) P.line(ax + a, ay + b, ax + c, ay + d, 0xc4b8e4);
    const kris = (x, y, r) => { for (let j = -r; j <= r; j++) { const b = r - Math.abs(j); for (let i = -b; i <= b; i++) P.px(x + i, y + j, i + j < -r * 0.4 ? 0xffffff : i < 0 ? 0xe0d4ff : j < 0 ? 0xbca4f4 : 0x9478d8); } };
    kris(ax - 8, ay - 26, 5); kris(ax + 8, ay - 25, 5); kris(ax - 7, ay - 36, 4); kris(ax + 7, ay - 36, 5); kris(ax, ay - 43, 5); kris(ax, ay - 31, 5);
  }],
  vattenautomat: [18, 36, (P, ax, ay) => {
    golvSkugga(P, ax - 6, ay, 12, 3); lada(P, ax - 6, ay - 21, 12, 18, 2, 0xe8ecf2);
    disc(P, ax, ay - 27, 5.6, 7, (x, y) => P.px(x, y, x < ax - 3 ? 0xd4f4ff : x < ax + 2 ? 0x84d0f4 : 0x4ca0dc)); P.rect(ax - 3, ay - 22, 6, 2, 0x4ca0dc); P.vl(ax - 2, ay - 31, 6, 0xffffff); P.px(ax + 1, ay - 28, 0xe8fbff); P.px(ax + 2, ay - 25, 0xe8fbff);
    P.rect(ax - 4, ay - 15, 8, 6, 0x5a6480); P.hl(ax - 4, ay - 15, 8, 0x3c4460); P.rect(ax - 3, ay - 16, 2, 2, 0x4c98f0); P.rect(ax + 1, ay - 16, 2, 2, 0xf06050); P.rect(ax - 1, ay - 12, 3, 3, 0xffffff);
  }],
  kaffe: [36, 30, (P, ax, ay) => {
    const x = ax - 15; golvSkugga(P, x, ay, 30, 3); lada(P, x, ay - 15, 30, 11, 4, TRA, { tra: true }); P.vl(ax, ay - 10, 8, ramp(TRA).dk); P.rect(ax - 3, ay - 7, 1, 2, GULD); P.rect(ax + 3, ay - 7, 1, 2, GULD);
    lada(P, x + 2, ay - 27, 12, 12, 2, 0xc4484c); P.rect(x + 4, ay - 22, 8, 6, 0x34283c); P.rect(x + 6, ay - 19, 4, 3, 0xfff8ec); P.px(x + 7, ay - 21, 0x8a5434); P.px(x + 4, ay - 24, 0x7cf0a0); P.px(x + 6, ay - 24, 0xffd050);
    for (let i = 0; i < 3; i++) { P.rect(x + 17 + i * 4, ay - 15, 3, 3, [0xf4f0e8, 0x4cb4a4, 0xf0a84c][i]); P.hl(x + 17 + i * 4, ay - 15, 3, 0x6c3c2c); } P.rect(x + 17, ay - 20, 11, 3, 0xe8b070); P.hl(x + 17, ay - 20, 11, 0xffd8a0); P.rect(x + 18, ay - 22, 3, 2, 0xc47844); P.rect(x + 23, ay - 22, 4, 2, 0xd88c50); P.hl(x + 16, ay - 17, 13, 0xf4f0e8);
  }],
  soffa: [50, 26, (P, ax, ay) => {
    const c = 0x4878b8, R = ramp(c), x = ax - 22; golvSkugga(P, x, ay, 44, 3); P.rect(x + 2, ay - 3, 3, 3, 0x7c4a30); P.rect(x + 39, ay - 3, 3, 3, 0x7c4a30);
    P.rect(x + 1, ay - 22, 42, 14, R.base); P.hl(x + 2, ay - 23, 40, R.hi); P.hl(x + 1, ay - 22, 42, R.ljus); P.vl(ax, ay - 21, 11, R.lo); P.vl(ax + 1, ay - 21, 11, R.hi); P.hl(x + 5, ay - 12, 34, R.lo);
    P.rect(x + 4, ay - 11, 36, 4, R.hi); P.hl(x + 4, ay - 11, 36, R.ljus); P.rect(x + 4, ay - 7, 36, 4, R.base); P.hl(x + 4, ay - 4, 36, R.dk); P.vl(ax, ay - 11, 7, R.lo);
    for (const a of [x - 2, x + 39]) { P.rect(a, ay - 16, 7, 13, R.base); P.hl(a + 1, ay - 17, 5, R.hi); P.hl(a, ay - 16, 7, R.ljus); P.vl(a, ay - 15, 11, R.hi); P.vl(a + 6, ay - 15, 12, R.lo); P.hl(a, ay - 4, 7, R.dk); }
    const k = ramp(0xf0964c); P.rect(x + 7, ay - 18, 9, 7, k.base); P.hl(x + 7, ay - 18, 9, k.ljus); P.vl(x + 7, ay - 18, 7, k.hi); P.hl(x + 7, ay - 12, 9, k.lo); P.vl(x + 15, ay - 18, 7, k.lo); P.px(x + 11, ay - 15, k.lo);
  }],
  bokhylla: [30, 42, (P, ax, ay) => {
    const c = TRA, R = ramp(c), x = ax - 13; golvSkugga(P, x, ay, 26, 3); lada(P, x, ay - 39, 26, 36, 3, c); P.vl(x + 1, ay - 36, 35, R.hi);
    const F = [0xe05a50, 0x4c8cd8, 0x5cb868, 0xf0b840, 0x9c70d8, 0xf0e8d8, 0x44b0a8];
    for (let r = 0; r < 4; r++) {
      const yy = ay - 35 + r * 8; P.rect(x + 2, yy, 22, 7, R.dk); P.hl(x + 2, yy, 22, kant(c)); P.hl(x + 2, yy + 7, 22, R.ljus); let bx = x + 3;
      if (r === 1) { P.rect(x + 17, yy + 3, 5, 4, 0xd0784c); P.hl(x + 17, yy + 3, 5, 0xf4b088); P.rect(x + 18, yy + 1, 3, 2, 0x6cc05c); }
      while (bx < x + (r === 1 ? 15 : 22)) { const bw = 2 + Math.floor(hash(bx, r, 3) * 2), bh = 5 + Math.floor(hash(bx, r, 4) * 2), f = F[Math.floor(hash(bx, r, 5) * 7)]; P.rect(bx, yy + 7 - bh, bw, bh, f); P.vl(bx, yy + 7 - bh, bh, ramp(f).hi); P.hl(bx, yy + 9 - bh, bw, ramp(f).ljus); bx += bw + (hash(bx, r, 6) > 0.75 ? 1 : 0); }
    }
  }],
  arkad: [26, 44, (P, ax, ay) => {
    const c = 0x7c48c0, R = ramp(c), x = ax - 10; golvSkugga(P, x, ay, 20, 3); glod(P, ax, ay - 28, 13, 11, 0x4ff0ff, 0.26, 3);
    P.rect(x, ay - 40, 20, 38, R.base); P.vl(x, ay - 40, 38, R.ljus); P.vl(x + 1, ay - 40, 38, R.hi); P.vl(x + 18, ay - 40, 38, R.lo); P.vl(x + 19, ay - 40, 38, R.dk); P.hl(x, ay - 2, 20, R.dk); P.hl(x, ay - 41, 20, R.ljus);
    P.rect(x + 2, ay - 39, 16, 5, 0xffd050); P.hl(x + 2, ay - 39, 16, 0xfff4b0); P.hl(x + 2, ay - 35, 16, 0xe89838); for (const i of [4, 7, 10, 13]) P.rect(x + i, ay - 38, 2, 2, 0xd84468);
    P.rect(x + 2, ay - 33, 16, 13, 0x241e40); P.rect(x + 4, ay - 32, 12, 11, 0x182c54); for (let i = 0; i < 4; i++) { P.rect(x + 5 + i * 3, ay - 31, 2, 1, 0x7cf0a0); P.rect(x + 5 + i * 3, ay - 29, 2, 1, 0xff70c0); } P.px(x + 10, ay - 26, 0xffffff); P.hl(x + 9, ay - 23, 3, 0x4ff0ff);
    P.rect(x, ay - 20, 20, 5, 0x3c2c64); P.hl(x, ay - 20, 20, 0x8c78bc); P.vl(x + 5, ay - 23, 4, 0xc4ccdc); P.rect(x + 4, ay - 24, 3, 2, 0xf05050); P.px(x + 4, ay - 24, 0xffb0a0); P.rect(x + 10, ay - 19, 2, 2, 0xffd050); P.rect(x + 13, ay - 19, 2, 2, 0x4ff0ff); P.rect(x + 16, ay - 19, 2, 2, 0x7cf0a0);
    P.rect(x + 5, ay - 12, 10, 8, R.lo); P.box(x + 5, ay - 12, 10, 8, R.dk); P.rect(x + 7, ay - 10, 2, 3, 0xffd050); P.rect(x + 11, ay - 10, 2, 3, 0xffd050);
  }],
  varuautomat: [30, 44, (P, ax, ay) => {
    const c = 0xd84850, R = ramp(c), x = ax - 12; golvSkugga(P, x, ay, 24, 3); lada(P, x, ay - 41, 24, 37, 3, c);
    P.rect(x + 2, ay - 36, 14, 24, 0x2c3c5c); P.box(x + 2, ay - 36, 14, 24, R.dk); glod(P, x + 9, ay - 24, 9, 13, 0xbfe8ff, 0.3, 3);
    for (let r = 0; r < 4; r++) { P.hl(x + 3, ay - 31 + r * 5 + 1, 12, 0x8ca4c8); for (let k = 0; k < 4; k++) { const f = [0xffd050, 0x6cd07c, 0x5cb0f8, 0xf494b8, 0xf08a40][(r * 3 + k) % 5]; P.rect(x + 3 + k * 3, ay - 34 + r * 5, 2, 4, f); P.px(x + 3 + k * 3, ay - 34 + r * 5, ramp(f).ljus); } }
    reflex(P, x + 3, ay - 35, 12, 22, 0xffffff, 0.2); P.rect(x + 18, ay - 33, 4, 5, 0xf4ecd8); P.px(x + 19, ay - 32, 0x5cb868); P.rect(x + 18, ay - 26, 4, 7, 0x7c2838); P.vl(x + 20, ay - 25, 3, 0xffd050); P.rect(x + 3, ay - 9, 12, 5, 0x4e2030); P.hl(x + 3, ay - 5, 12, R.ljus);
  }],
  biljard: [54, 26, (P, ax, ay) => {
    const c = TRA_M, R = ramp(c), x = ax - 25; golvSkugga(P, x + 2, ay, 47, 3); for (const b of [x + 2, x + 43]) { P.rect(b, ay - 8, 5, 8, R.base); P.vl(b, ay - 8, 8, R.hi); P.vl(b + 4, ay - 8, 8, R.dk); }
    P.rect(x, ay - 21, 50, 15, R.base); P.hl(x, ay - 21, 50, R.ljus); P.vl(x, ay - 21, 15, R.hi); P.hl(x, ay - 10, 50, R.ljus); P.hl(x, ay - 7, 50, R.dk); P.vl(x + 49, ay - 21, 15, R.lo);
    P.rect(x + 3, ay - 19, 44, 8, 0x3ca45c); P.hl(x + 3, ay - 19, 44, 0x2c7c4c); P.vl(x + 3, ay - 19, 8, 0x2c7c4c); P.hl(x + 4, ay - 12, 43, 0x64c878); P.vl(x + 12, ay - 18, 6, 0x64c878);
    for (const px of [3, 24, 45]) for (const py of [-19, -12]) P.rect(x + px, ay + py, 2, 1, 0x241c30);
    const boll = (bx, by, f) => { P.rect(bx, by, 2, 2, f); P.px(bx, by, ramp(f).ljus); P.px(bx, by + 2, 0x2c7c4c); P.px(bx + 1, by + 2, 0x2c7c4c); }; boll(x + 13, ay - 16, 0xffffff); boll(x + 30, ay - 16, 0xf05050); boll(x + 33, ay - 17, 0xffd050); boll(x + 33, ay - 15, 0x5cb0f8); boll(x + 36, ay - 16, 0x9c70d8);
    P.line(x + 2, ay - 23, x + 12, ay - 16, 0xf0c890); P.line(x + 2, ay - 22, x + 11, ay - 16, 0xb07c48);
  }],
  golvlampa: [22, 44, (P, ax, ay) => { glod(P, ax, ay - 31, 11, 13, 0xffe8a0, 0.42, 4); skugga(P, ax, ay, 6, 1.6); P.rect(ax - 4, ay - 3, 8, 3, 0x5a5470); P.hl(ax - 4, ay - 3, 8, 0x9c94b8); P.rect(ax - 1, ay - 28, 2, 25, 0xc89848); P.vl(ax - 1, ay - 28, 25, 0xffe098); for (let j = 0; j < 10; j++) { const b = 4 + (j >> 1); P.hl(ax - b, ay - 38 + j, b * 2, j > 7 ? 0xf0b868 : 0xffe4a4); P.hl(ax - b, ay - 38 + j, Math.ceil(b * 0.7), 0xfff8d8); P.px(ax + b - 1, ay - 38 + j, 0xf0b868); } }],
  baglampa: [38, 46, (P, ax, ay) => {
    glod(P, ax + 10, ay - 17, 13, 18, 0xffe8a0, 0.32, 4); skugga(P, ax - 8, ay, 7, 1.8); disc(P, ax - 8, ay - 2, 6, 2.4, (x, y) => P.px(x, y, y < ay - 2 ? 0xf0f0f4 : 0xb4b8c8));
    for (let k = 0; k <= 60; k++) { const v = Math.PI * (1 - k / 60 * 0.95), x = ax + 1 + Math.cos(v) * 9.5, y = ay - 31 + -Math.sin(v) * 9; P.px(x, y, 0xe8ecf4); P.px(x, y + 1, 0x98a0b8); } P.rect(ax - 9, ay - 31, 2, 28, 0xc4ccdc); P.vl(ax - 9, ay - 31, 28, 0xffffff);
    for (let j = 0; j < 7; j++) { const b = Math.min(7, 2 + j); P.hl(ax + 10 - b, ay - 33 + j, b * 2, j === 6 ? 0xffe8a0 : 0xe0e4ec); P.hl(ax + 10 - b, ay - 33 + j, Math.max(1, b >> 1), j === 6 ? 0xfff8d8 : 0xffffff); if (j < 6) P.px(ax + 9 + b, ay - 33 + j, 0x98a0b8); }
  }],
  ledpelare: [22, 50, (P, ax, ay) => { glod(P, ax, ay - 24, 11, 27, 0x4ff0ff, 0.4, 4); skugga(P, ax, ay, 7, 1.6); P.rect(ax - 5, ay - 4, 10, 4, 0x4a4864); P.hl(ax - 5, ay - 4, 10, 0x8c88ac); const C = [0xff70d0, 0xc880ff, 0x80a0ff, 0x4ff0ff, 0x70f8b0]; for (let j = 0; j < 42; j++) { const c = C[Math.min(4, Math.floor(j / 42 * 5))]; P.hl(ax - 3, ay - 46 + j, 6, c); P.vl(ax - 2, ay - 46 + j, 1, 0xffffff); P.px(ax + 2, ay - 46 + j, mix(c, SKUGGA, 0.2)); } P.rect(ax - 4, ay - 48, 8, 2, 0x4a4864); }],
  matta: [54, 16, (P, ax, ay) => { for (let j = 0; j < 12; j++) for (let i = 0; i < 46; i++) { const x = ax - 26 + i + Math.floor(j / 2), k = i < 2 || i > 43 || j < 1 || j > 10, m = Math.abs(((i + 2) % 14) - 7) + Math.abs(j - 5.5); P.px(x, ay - 12 + j, k ? 0xf4c868 : m < 3 ? 0xfff0c8 : m < 5 ? 0xf0964c : 0xb84440); } for (let j = 0; j < 12; j += 2) { P.px(ax - 27 + (j >> 1), ay - 12 + j, 0xfff0c8); P.px(ax + 20 + (j >> 1), ay - 12 + j, 0xfff0c8); } }],
  lyxmatta: [60, 18, (P, ax, ay) => { for (let j = 0; j < 14; j++) for (let i = 0; i < 52; i++) { const x = ax - 29 + i + Math.floor(j / 2), k = i < 2 || i > 49 || j < 1 || j > 12, l = i === 3 || i === 48 || ((j === 2 || j === 11) && i > 3 && i < 48), m = ((i - 25.5) / 15) ** 2 + ((j - 6.5) / 4) ** 2; P.px(x, ay - 14 + j, k ? 0xffd050 : l ? 0xf0b840 : m < 0.25 ? 0xffe8a8 : m < 0.6 ? 0x7c5cc8 : m < 1 ? 0xffd050 : (i + j) % 6 === 0 ? 0x5c6cb8 : 0x34408c); } }],
  arkivskap: [22, 34, (P, ax, ay) => { const c = 0x7c9cb4, R = ramp(c), x = ax - 8; golvSkugga(P, x, ay, 16, 3); lada(P, x, ay - 30, 16, 27, 3, c); for (let k = 0; k < 3; k++) { const y = ay - 26 + k * 8; P.rect(x + 1, y, 14, 7, R.base); P.hl(x + 1, y, 14, R.hi); P.hl(x + 1, y + 7, 14, R.dk); P.rect(x + 5, y + 4, 6, 1, 0xf0f4fa); P.hl(x + 5, y + 5, 6, R.dk); P.rect(x + 6, y + 1, 4, 2, 0xfff8ec); } P.rect(x + 3, ay - 32, 9, 2, 0xf0e8d8); P.hl(x + 3, ay - 32, 9, 0xffffff); }],
  jordglob: [22, 32, (P, ax, ay) => { skugga(P, ax, ay, 7, 1.6); disc(P, ax, ay - 2, 6, 2.4, (x, y) => P.px(x, y, y < ay - 2 ? 0xc88a54 : 0x8a5434)); cyl(P, ax - 1, ay - 10, 3, 7, 0xb87a48); for (let k = 0; k < 40; k++) { const v = -1.2 + k / 40 * 3.0; P.px(ax + Math.cos(v) * 9.5, ay - 18 + Math.sin(v) * 9.5, 0xf0c050); } klot(P, ax, ay - 18, 7.5, 7.5, 0x4ca0e0); const land = ['..###...', '.####.#.', '.###..##', '..#..###', '..##.##.', '...#.#..']; land.forEach((r, j) => [...r].forEach((q, i) => { if (q === '#') P.px(ax - 5 + i, ay - 22 + j, i + j < 5 ? 0x9ce07c : i + j < 9 ? 0x5cb868 : 0x3c8450); })); }],
  telefonmonter: [26, 40, (P, ax, ay) => { golvSkugga(P, ax - 9, ay, 18, 3); lada(P, ax - 9, ay - 14, 18, 11, 3, 0xe8e4ec); P.hl(ax - 6, ay - 6, 12, 0x4c98f0); glod(P, ax, ay - 25, 12, 13, 0xbfe8ff, 0.4, 4); P.rect(ax - 5, ay - 34, 10, 18, 0x34344c); P.vl(ax - 5, ay - 34, 18, 0x8c90b0); P.rect(ax - 4, ay - 32, 8, 14, 0x4c98f0); P.rect(ax - 4, ay - 32, 8, 4, 0xa4dcff); for (let k = 0; k < 6; k++) P.rect(ax - 3 + (k % 3) * 2, ay - 26 + (k > 2 ? 3 : 0), 1, 2, [0xffd050, 0xff7c8c, 0x7cf0a0][k % 3]); reflex(P, ax - 4, ay - 32, 8, 14, 0xffffff, 0.35); }],
  skulptur: [26, 44, (P, ax, ay) => { golvSkugga(P, ax - 9, ay, 18, 3); lada(P, ax - 9, ay - 11, 18, 8, 3, 0xc4bccc); klot(P, ax - 2, ay - 18, 6.5, 6.5, 0xe05a8c); klot(P, ax + 3, ay - 28, 5.5, 5.5, 0xf0b840); klot(P, ax - 2, ay - 36, 4.2, 4.2, 0x4cb4c8); }],
  guldtelefon: [28, 42, (P, ax, ay) => { golvSkugga(P, ax - 9, ay, 18, 3); lada(P, ax - 9, ay - 13, 18, 10, 3, 0x6c3a78); P.hl(ax - 7, ay - 6, 14, GULD); glod(P, ax, ay - 26, 14, 15, 0xffd860, 0.42, 4); const R = ramp(GULD); P.rect(ax - 6, ay - 36, 12, 21, R.base); P.vl(ax - 6, ay - 36, 21, R.ljus); P.hl(ax - 6, ay - 36, 12, R.ljus); P.vl(ax + 5, ay - 36, 21, R.lo); P.rect(ax - 4, ay - 33, 8, 14, 0xfff0b0); P.box(ax - 4, ay - 33, 8, 14, R.lo); reflex(P, ax - 3, ay - 32, 6, 12, 0xffffff, 0.8); P.px(ax + 7, ay - 37, 0xffffff); P.hl(ax + 6, ay - 36, 3, 0xffffff); P.px(ax + 7, ay - 35, 0xffffff); P.px(ax - 9, ay - 24, 0xffffff); }],
  // labbet
  testbank: [44, 30, (P, ax, ay) => {
    const x = ax - 20; P.rect(x + 3, ay - 11, 34, 9, DJUP, 0.16); golvSkugga(P, x, ay, 40, 2); for (const b of [x + 1, x + 36]) { P.rect(b, ay - 11, 3, 11, 0x8890a8); P.vl(b, ay - 11, 11, 0xc4ccdc); } lada(P, x, ay - 17, 40, 4, 4, 0xe4e8f0);
    lada(P, x + 2, ay - 26, 12, 9, 2, 0x4a4e6c); P.rect(x + 3, ay - 23, 8, 5, 0x1c3c34); [2, 1, 0, 2, 3, 1, 1, 2].forEach((v, i) => P.px(x + 3 + i, ay - 22 + v, 0x7cf0a0)); P.px(x + 12, ay - 22, 0xff6c5c); P.px(x + 12, ay - 20, 0xffd050);
    P.rect(x + 17, ay - 20, 7, 5, 0x3c8c5c); P.hl(x + 17, ay - 20, 7, 0x6cc88c); P.rect(x + 19, ay - 18, 3, 2, 0x2c2a40); P.px(x + 18, ay - 16, GULD); P.px(x + 22, ay - 16, GULD);
    P.rect(x + 27, ay - 24, 2, 7, 0x7cd4f8); P.px(x + 27, ay - 24, 0xffffff); P.rect(x + 30, ay - 21, 4, 4, 0xf470b0); P.rect(x + 31, ay - 24, 2, 3, 0xe4e8f0); P.px(x + 30, ay - 21, 0xffc0dc); P.rect(x + 36, ay - 22, 2, 5, 0xa4e87c);
  }],
  serverrack: [26, 46, (P, ax, ay) => {
    const c = 0x4a4e6c, R = ramp(c), x = ax - 10; golvSkugga(P, x, ay, 20, 3); glod(P, ax, ay - 22, 12, 22, 0x5cf0b0, 0.2, 3); lada(P, x, ay - 43, 20, 40, 3, c);
    for (let k = 0; k < 7; k++) { const y = ay - 38 + k * 5; P.rect(x + 2, y, 16, 4, 0x2c2c48); P.hl(x + 2, y, 16, R.hi); P.hl(x + 2, y + 4, 16, R.dk); for (let i = 0; i < 4; i++) P.rect(x + 9 + i * 2, y + 2, 1, 1, 0x5a6088); P.rect(x + 3, y + 2, 2, 1, k % 3 === 1 ? 0xffd050 : 0x7cf0a0); P.px(x + 6, y + 2, k % 2 ? 0x5cb0f8 : 0x7cf0a0); }
  }],
  skrivarlabb: [32, 38, (P, ax, ay) => {
    const x = ax - 13; golvSkugga(P, x, ay, 26, 3); lada(P, x, ay - 34, 26, 31, 3, 0xe4e6ee); P.rect(x + 3, ay - 29, 20, 18, 0x34405c); glod(P, ax, ay - 20, 10, 9, 0x6ce4ff, 0.4, 3); P.rect(x + 4, ay - 28, 18, 2, 0x8c94ac); P.rect(x + 11, ay - 26, 4, 4, 0xf08a40); P.px(x + 12, ay - 22, 0xfff0a8);
    P.rect(x + 8, ay - 20, 10, 7, 0xf0a050); P.hl(x + 8, ay - 20, 10, 0xffd090); P.vl(x + 17, ay - 20, 7, 0xb86c30); P.hl(x + 5, ay - 13, 16, 0xb4bccc); reflex(P, x + 3, ay - 29, 20, 18, 0xffffff, 0.18); P.rect(x + 3, ay - 8, 7, 3, 0x2c4c3c); P.hl(x + 4, ay - 7, 4, 0x7cf0a0); P.rect(x + 18, ay - 8, 3, 3, 0xf06050);
  }],
  robotarm: [34, 40, (P, ax, ay) => {
    const c = 0xf08c3c, R = ramp(c); golvSkugga(P, ax - 10, ay, 20, 3); lada(P, ax - 10, ay - 9, 20, 6, 3, 0x5a5e7c); for (let i = 0; i < 20; i += 4) P.rect(ax - 10 + i, ay - 4, 2, 2, 0xffd050);
    const arm = (x0, y0, x1, y1, b) => { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0)); for (let k = 0; k <= n; k++) { const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n); P.rect(x, y, b, b, R.base); P.px(x, y, R.ljus); P.px(x + b - 1, y + b - 1, R.lo); P.vl(x + b - 1, y, b, R.lo); } };
    P.rect(ax - 4, ay - 14, 8, 5, R.base); P.hl(ax - 4, ay - 14, 8, R.ljus); P.vl(ax + 3, ay - 14, 5, R.lo); arm(ax - 2, ay - 15, ax - 8, ay - 28, 4); arm(ax - 7, ay - 30, ax + 5, ay - 35, 4);
    klot(P, ax - 6, ay - 28, 3.4, 3.4, 0x8890a8); klot(P, ax, ay - 14, 3, 3, 0x8890a8); klot(P, ax + 8, ay - 33, 3, 3, 0x8890a8); P.rect(ax + 7, ay - 30, 3, 4, 0x8890a8); P.vl(ax + 6, ay - 27, 4, 0xc4ccdc); P.vl(ax + 11, ay - 27, 4, 0x8890a8); P.rect(ax + 7, ay - 24, 4, 6, 0x34344c); P.rect(ax + 8, ay - 23, 2, 4, 0x5cb0f8);
  }],
  superdator: [46, 50, (P, ax, ay) => {
    golvSkugga(P, ax - 19, ay, 38, 3); glod(P, ax, ay - 24, 23, 25, 0x4ff0ff, 0.3, 4);
    for (let k = 0; k < 3; k++) { const x = ax - 19 + k * 13, h = k === 1 ? 46 : 42; lada(P, x, ay - h, 12, h - 4, 3, 0x3c3c5c); P.rect(x + 4, ay - h + 6, 4, h - 14, 0x184868); for (let j = 0; j < h - 14; j += 3) { P.hl(x + 4, ay - h + 6 + j, 4, j % 9 === 0 ? 0xe0ffff : 0x4ff0ff); } P.px(x + 2, ay - 6, 0x7cf0a0); P.px(x + 9, ay - 6, 0xff70c0); }
  }],
  kvantdator: [36, 54, (P, ax, ay) => {
    glod(P, ax, ay - 28, 17, 25, 0xffd860, 0.36, 4); golvSkugga(P, ax - 11, ay, 22, 3); lada(P, ax - 11, ay - 8, 22, 5, 3, 0x4a4864); P.hl(ax - 8, ay - 3, 16, 0x4ff0ff);
    for (const s of [-13, 12]) { P.rect(ax + s, ay - 48, 2, 41, 0x8c88ac); P.vl(ax + s, ay - 48, 41, 0xd4d0e8); } P.rect(ax - 13, ay - 50, 27, 3, 0x8c88ac); P.hl(ax - 13, ay - 50, 27, 0xd4d0e8);
    for (let k = 0; k < 5; k++) { const y = ay - 45 + k * 8, w = 10 - k * 1.5; for (const s of [-0.7, 0, 0.7]) { P.vl(ax + s * w, y, 8, s < 0 ? 0xffe8a0 : 0xc88c30); } disc(P, ax, y, w, 2.4, (a, b) => P.px(a, b, b < y ? 0xffe8a0 : a < ax - w * 0.3 ? 0xf8cc58 : a < ax + w * 0.4 ? 0xe8ac38 : 0xb87c28)); }
    P.rect(ax - 2, ay - 12, 4, 3, 0xd4fcff); P.px(ax - 1, ay - 10, 0x4ff0ff);
  }],
};
function kruka(P, ax, ay, w, h, c, lag = false) {
  const R = ramp(c), x = ax - (w >> 1); if (!lag) golvSkugga(P, x + 1, ay, w - 1, 3);
  for (let j = 0; j < h; j++) { const s = Math.floor(j / 3), b = w - s * 2; P.hl(x + s, ay - h + j, b, R.base); P.hl(x + s, ay - h + j, Math.ceil(b * 0.3), R.hi); P.hl(x + s + b - Math.ceil(b * 0.28), ay - h + j, Math.ceil(b * 0.28), R.lo); }
  P.hl(x, ay - h, w, R.dk); P.rect(x - 1, ay - h - 3, w + 2, 3, R.base); P.hl(x - 1, ay - h - 3, w + 2, R.ljus); P.rect(x + w - 2, ay - h - 2, 3, 2, R.lo); P.hl(x + 1, ay - h - 4, w - 2, 0x5a3830);
}
// lövklungor: runda former i fyra toner med små blad i kanten, en klunga skuggar nästa
function lov(P, ax, ay, klumpar, c = 0x4ca858) {
  const R = ramp(c);
  for (const [dx, dy, r] of klumpar) {
    const cx = ax + dx, cy = ay + dy;
    disc(P, cx, cy + 1, r + 0.6, r, (x, y) => P.px(x, y, R.dk));
    disc(P, cx, cy, r, r - 0.6, (x, y) => { const u = (x + 0.5 - cx) / r, v = (y + 0.5 - cy) / r, l = -(u * 0.55 + v * 0.85) + (hash(x >> 1, y, r) - 0.5) * 0.3; P.px(x, y, l > 0.42 ? R.ljus : l > 0.08 ? R.hi : l > -0.4 ? R.base : R.lo); });
  }
}

// ======================================================================
// VÄGGSAKER (ankare = mitt, överkant)
// ======================================================================
const neon = (P, x, y, rader, c, ljus) => { const x0 = x + 27 - rader[0].length; for (let j = 0; j < 5; j++) for (let i = 0; i < rader[0].length; i++) if (rader[j][i] === '#') { P.rect(x0 + i * 2 - 1, y + 3 + j - 0, 4, 2, c, 0.25); } for (let j = 0; j < 5; j++) for (let i = 0; i < rader[0].length; i++) if (rader[j][i] === '#') { P.px(x0 + i * 2, y + 5 + j, ljus); P.px(x0 + 1 + i * 2, y + 5 + j, c); } };
const skylt = (P, ax, ay, c, bak, rader, ljus) => { const x = ax - 27, y = ay + 2; glod(P, ax, y + 7, 32, 13, c, 0.4, 4); P.rect(x + 3, y - 3, 1, 3, 0x5a5470); P.rect(x + 50, y - 3, 1, 3, 0x5a5470); P.rect(x, y, 54, 15, bak); P.box(x + 1, y + 1, 52, 13, c); P.hl(x + 1, y + 1, 52, ljus); P.vl(x + 1, y + 1, 13, ljus); neon(P, x, y, rader, c, ljus); };
const VAGG = {
  whiteboard: [50, 34, (P, ax, ay) => {
    const x = ax - 23, y = ay; P.rect(x + 2, y + 3, 46, 29, DJUP, 0.24); P.rect(x, y, 46, 29, 0xa8b0c4); P.hl(x, y, 46, 0xe8eef8); P.vl(x, y, 29, 0xe8eef8); P.rect(x + 2, y + 2, 42, 24, 0xfafaf8); P.hl(x + 2, y + 2, 42, 0xdcdce4);
    P.box(x + 5, y + 5, 10, 18, 0x4c80d0); P.rect(x + 7, y + 8, 6, 10, 0xbcdcfc); P.hl(x + 9, y + 20, 2, 0x4c80d0); P.hl(x + 16, y + 9, 3, 0xe05a50); P.hl(x + 20, y + 6, 14, 0x4c80d0); P.hl(x + 20, y + 9, 10, 0x8ca8d8); P.hl(x + 20, y + 12, 12, 0x8ca8d8);
    for (const [a, b, c, d] of [[20, 23, 26, 19], [26, 19, 31, 21], [31, 21, 40, 13]]) { P.line(x + a, y + b, x + c, y + d, 0x3ca45c); P.line(x + a, y + b + 1, x + c, y + d + 1, 0x3ca45c); } P.hl(x + 37, y + 12, 4, 0x3ca45c); P.vl(x + 40, y + 12, 4, 0x3ca45c); P.rect(x + 37, y + 4, 5, 5, 0xffdc58); P.px(x + 38, y + 5, 0xfff4b8);
    P.rect(x + 6, y + 28, 34, 2, 0xc4ccdc); P.hl(x + 10, y + 27, 5, 0xe05a50); P.hl(x + 17, y + 27, 5, 0x4c80d0); P.hl(x + 24, y + 27, 5, 0x3ca45c); P.rect(x + 32, y + 26, 6, 2, 0x5a5470);
  }],
  tavla: [32, 26, (P, ax, ay) => {
    const x = ax - 13, y = ay + 1, R = ramp(0xd09c48); P.rect(x + 2, y + 3, 26, 20, DJUP, 0.24); P.rect(x, y, 26, 20, R.base); P.hl(x, y, 26, R.ljus); P.vl(x, y, 20, R.hi); P.hl(x, y + 19, 26, R.dk); P.vl(x + 25, y, 20, R.lo); P.rect(x + 2, y + 2, 22, 16, R.dk);
    [0x5c8cd0, 0x7cacdc, 0xa8c8dc, 0xf0d0b0, 0xf8b88c].forEach((c, k) => P.rect(x + 3, y + 3 + k * 2, 20, 2, c)); disc(P, x + 16, y + 9, 3, 3, (a, b) => P.px(a, b, b < y + 9 ? 0xfff8d0 : 0xffd868));
    for (let i = 0; i < 20; i++) { const h = Math.round(3 + 3 * Math.abs(Math.sin(i * 0.42))); P.vl(x + 3 + i, y + 13 - h + 2, h, i % 9 < 4 ? 0x6c88a8 : 0x587094); } P.rect(x + 3, y + 13, 20, 4, 0x4c9c5c); P.hl(x + 3, y + 13, 20, 0x84cc74); P.rect(x + 7, y + 11, 3, 4, 0x2c6c4c); P.px(x + 8, y + 10, 0x2c6c4c);
  }],
  neonskylt: [66, 24, (P, ax, ay) => skylt(P, ax, ay, 0xff50c0, 0x34184c, ['#...#..##..###..#.#...', '##.##.#..#.#..#.#.#...', '#.#.#.#..#.###..#.#...', '#...#.#..#.#..#.#.#...', '#...#..##..###..#.####'], 0xffd8f4)],
  // konsolspelets variant (mobelSprite väljer den när neonLage('konsol') är satt): SPEL på svenska, GAME på övriga språk
  neonskylt_spel: [66, 24, (P, ax, ay) => skylt(P, ax, ay, 0x48f098, 0x143c38, LANG === 'sv' ? ['.##.##..###.#..', '#...#.#.#...#..', '.#..##..##..#..', '..#.#...#...#..', '##..#...###.###']
    : ['.###..#..#...#.###', '#....#.#.##.##.#..', '#.##.###.#.#.#.##.', '#..#.#.#.#...#.#..', '.###.#.#.#...#.###'], 0xd8ffe8)],
  kristallkrona: [40, 34, (P, ax, ay) => {
    glod(P, ax, ay + 16, 19, 16, 0xffeca8, 0.42, 4); P.rect(ax - 1, ay, 2, 9, 0xd09c48); P.vl(ax - 1, ay, 9, 0xffe8a0); klot(P, ax, ay + 9, 3, 3, GULD);
    disc(P, ax, ay + 14, 14, 3.4, (x, y) => P.px(x, y, y < ay + 13 ? 0xffe8a0 : y < ay + 15 ? 0xeab238 : 0xb07828)); for (const i of [-12, -6, 0, 6, 12]) { P.rect(ax + i - 1, ay + 8, 2, 4, 0xfffaf0); P.px(ax + i - 1, ay + 7, 0xffc848); P.px(ax + i - 1, ay + 6, 0xfff0a8); }
    for (let i = -12; i <= 12; i += 3) { const l = 4 + Math.round(5 * Math.cos(i / 12 * 1.3)); for (let j = 0; j < l; j++) P.px(ax + i, ay + 17 + j, j % 2 ? 0xffffff : 0xb4d4f8); P.rect(ax + i - 1, ay + 17 + l, 2, 2, 0xe0f0ff); P.px(ax + i, ay + 18 + l, 0x9cbcec); }
  }],
};

const ALLA = { ...GOLV, ...VAGG };
export const harSprite = (id) => !!ALLA[id];
// spelläget som kontoret ritas i (kontor-vy.js sätter det): i konsolspelet säger neonskylten SPEL i stället för MOBIL
let lage = 'telefon';
export const neonLage = (l) => { lage = l || 'telefon'; };
export function mobelSprite(id) {
  if (id === 'neonskylt' && lage === 'konsol') id = 'neonskylt_spel';
  const d = ALLA[id]; if (!d) return null;
  const [w, h, rita] = d, golv = !!GOLV[id];
  // ankare: golv = (mitt, botten), vägg = (mitt, topp)
  return sprite('m-' + id, w + 4, h + 5, Math.round((w + 4) / 2), golv ? h + 1 : 2, rita);
}
export function ritaMobel(ctx, id, x, y) { const s = mobelSprite(id); if (s) ritaSprite(ctx, s, x, y); return s; }
export function mobelIkon(id) { return mobelSprite(id); }
export const MOBELSTORLEK = (id) => { const d = ALLA[id]; return d ? { w: d[0], h: d[1] } : { w: 16, h: 16 }; };
