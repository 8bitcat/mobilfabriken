// De målade bakgrunderna: startskärmens kväll, showens scen och ridå, kvällsgatan med butiken och reklamfilmens barn.
// Allt ritas en gång i kod och sparas. Samma ljus och ramper som kontoret (kit.js).
import { Pix, ramp, kant, mix, mul, hash, disc, glod, klot, lada, cyl, reflex, kontur, adring, DJUP } from './kit.js';
const SPAR = new Map();
const spara = (k, f) => { if (!SPAR.has(k)) SPAR.set(k, f()); return SPAR.get(k); };
// himmel i jämna band
const himmel = (P, x, y, w, h, F) => { const n = F.length; for (let j = 0; j < h; j++) P.hl(x, y + j, w, F[Math.min(n - 1, Math.floor(j / h * n))]); };
const moln = (P, x, y, w, c, l) => { P.rect(x + 3, y, w - 6, 1, l); P.rect(x + 1, y + 1, w - 2, 2, c); P.rect(x + Math.floor(w * 0.3), y - 2, Math.floor(w * 0.4), 2, l); P.hl(x + 5, y + 3, w - 8, mul(c, 0.86)); };
// husrad: hus i en ton med ljus vänsterkant och tända fönster
function stad(P, x0, x1, bas, c, hMin, hMax, fro, tand, tak = true) {
  let x = x0, k = 0; const R = ramp(c);
  while (x < x1) {
    const w = 12 + Math.floor(hash(k, 1, fro) * 14), h = hMin + Math.floor(hash(k, 2, fro) * (hMax - hMin)), y = bas - h;
    P.rect(x, y, w, h, c); P.vl(x, y, h, R.hi); P.hl(x, y, w, R.hi); P.vl(x + w - 1, y, h, R.lo);
    if (tak && hash(k, 3, fro) > 0.6) { P.vl(x + (w >> 1), y - 7, 7, c); P.px(x + (w >> 1), y - 8, 0xff6c5c); } else if (tak && hash(k, 3, fro) > 0.35) { P.rect(x + 3, y - 3, 6, 3, c); P.hl(x + 3, y - 3, 6, R.hi); }
    for (let j = y + 4; j < bas - 4; j += 5) for (let i = x + 3; i < x + w - 3; i += 4) { const v = hash(i, j, fro); if (v > 0.55) { P.rect(i, j, 2, 2, v > 0.9 ? 0xffe8b0 : v > 0.72 ? tand : mix(c, tand, 0.32)); } }
    x += w + (hash(k, 4, fro) > 0.7 ? 2 : 0); k++;
  }
}

// ---------- startskärmen: garaget en sen kväll, staden bakom ----------
export const startBild = (konsol) => spara('start' + (konsol ? 'k' : ''), () => {
  const P = new Pix(384, 228);
  himmel(P, 0, 0, 384, 158, [0x0c0f26, 0x0f1230, 0x13163a, 0x191a45, 0x211f52, 0x2d255f, 0x3d2c6a, 0x533472, 0x703f78, 0x914d78, 0xb26074]);
  // månen
  glod(P, 276, 28, 26, 26, 0xc8c0ff, 0.16, 4); klot(P, 276, 28, 9, 9, 0xe8e0f0, { glans: false }); for (const [a, b, r] of [[-3, -2, 2], [3, 2, 2.4], [-1, 5, 1.4]]) disc(P, 276 + a, 28 + b, r, r, (x, y) => P.px(x, y, 0xc4bcdc));
  moln(P, 282, 46, 40, 0x4a3a78, 0x6a5494); moln(P, 330, 74, 50, 0x6a4480, 0x8c5c94); moln(P, 34, 100, 40, 0x5a3c78, 0x7c5490);
  // staden i två lager
  stad(P, -4, 390, 160, 0x3a2f66, 22, 58, 5, 0xf0a878); stad(P, -8, 390, 164, 0x241f4a, 12, 40, 8, 0xffd070);
  // trottoar, kantsten och gata
  P.rect(0, 164, 384, 14, 0x4a4468); P.hl(0, 164, 384, 0x7c749c); for (let x = 6; x < 384; x += 24) P.vl(x, 165, 13, 0x3c3658);
  P.rect(0, 178, 384, 4, 0x6a6388); P.hl(0, 178, 384, 0x948cb0); P.rect(0, 181, 384, 1, 0x2c2744);
  P.rect(0, 182, 384, 46, 0x25223c); P.rect(0, 182, 384, 3, 0x1e1b32); for (let x = 12; x < 384; x += 44) P.rect(x, 203, 22, 2, 0x8c84a4);
  // garaget
  const gx = 174, gy = 112, gw = 88, bas = 166;
  P.rect(gx, gy + 12, gw, bas - gy - 12, 0xa85c4c);
  for (let j = gy + 14; j < bas; j += 4) { P.hl(gx, j + 2, gw, 0x86443e); for (let i = gx + ((j >> 2) % 2) * 4; i < gx + gw; i += 9) { P.vl(i, j - 1, 3, 0x86443e); if (hash(i, j, 2) > 0.75) P.rect(i + 1, j - 1, 7, 3, 0xbc7058); } }
  P.vl(gx, gy + 12, bas - gy - 12, 0xc87c60); P.vl(gx + gw - 1, gy + 12, bas - gy - 12, 0x6c3638);
  for (let j = 0; j < 13; j++) { const u = 7 - (j >> 1); P.hl(gx - 5 + u, gy + j, gw + 10 - u * 2, j % 4 === 3 ? 0x3c3258 : j < 2 ? 0x8478a8 : 0x5c5080); } P.rect(gx - 5, gy + 13, gw + 10, 2, 0xe8dcd0); P.hl(gx - 5, gy + 14, gw + 10, 0xa89ca4);
  // den öppna porten: varmt ljus, arbetsbänk, hylla och lampa
  const px = gx + 9, py = gy + 21, pw = 52, ph = bas - py; P.rect(px - 2, py - 2, pw + 4, ph + 2, 0xe8dcd0); P.rect(px, py, pw, ph, 0xf4b45c); P.rect(px, py, pw, 5, 0xd88c48); for (let k = 0; k < 2; k++) P.hl(px, py + 1 + k * 2, pw, 0xf0b070);
  disc(P, px + 26, py + 12, 20, 13, (x, y, t) => { if (y >= py + 5) P.px(x, y, t < 0.5 ? 0xffeca8 : 0xffd078); }); P.rect(px + 23, py + 5, 6, 3, 0x6c4040); P.rect(px + 24, py + 8, 4, 2, 0xffffff);
  P.rect(px + 4, py + 12, 13, 1, 0x8c5030); for (let k = 0; k < 4; k++) P.rect(px + 5 + k * 3, py + 9, 2, 3, [0xd85848, 0x4c88c8, 0x54a868, 0xf0e0c0][k]);
  P.rect(px + 27, py + 22, 23, 2, 0xb87444); P.hl(px + 27, py + 22, 23, 0xe0a468); P.rect(px + 28, py + 24, 2, ph - 24, 0x7c4830); P.rect(px + 47, py + 24, 2, ph - 24, 0x7c4830); P.rect(px + 38, py + 14, 10, 8, 0x4a4a68); P.rect(px + 39, py + 15, 8, 5, konsol ? 0x8c70e8 : 0x6cd4ff); P.rect(px + 30, py + 19, 5, 3, 0xe06050);
  P.rect(px + 3, py + ph - 9, 10, 9, 0xc48c54); P.hl(px + 3, py + ph - 9, 10, 0xe8b478); P.vl(px + 8, py + ph - 9, 9, 0x9c6438); P.rect(px, bas - 2, pw, 2, 0xc88448);
  // en liten dörr, lampa och skylt
  P.rect(gx + 67, py + 1, 14, ph - 1, 0x3c6c84); P.box(gx + 66, py, 16, ph, 0xe8dcd0); P.rect(gx + 70, py + 4, 8, 9, 0xffd888); P.vl(gx + 74, py + 4, 9, 0x3c6c84); P.px(gx + 78, py + 18, 0xffd450);
  // ljuset ut på trottoaren och gatan
  for (let j = 0; j < 30; j++) P.hl(px - 1 - Math.round(j * 0.5), bas + j, pw + 2 + j, 0xffc46c, j < 12 ? 0.4 : j < 22 ? 0.22 : 0.1);
  // lyktstolpen till höger, brevlåda och buske
  const lx = 372; glod(P, lx - 5, 98, 22, 20, 0xffe0a0, 0.26, 4); cyl(P, lx, 94, 3, 78, 0x4a4470); P.rect(lx - 2, 170, 7, 3, 0x4a4470); P.rect(lx - 9, 91, 12, 3, 0x5c5584); P.hl(lx - 9, 91, 12, 0x948cc0); P.rect(lx - 9, 94, 7, 3, 0xfff4c8);
  for (const [bx, r] of [[268, 6], [275, 5]]) { disc(P, bx, 163, r, r, (x, y) => { const l = -(x - bx) - (y - 163); P.px(x, y, l > 4 ? 0x5c9c70 : l > -2 ? 0x3c7c5c : 0x2c5a50); }); }
  for (const bx of [6, 40]) { P.rect(bx, 168, 12, 8, 0x5c5484); P.hl(bx, 168, 12, 0x8c84b4); }
  // platsen där telefonen står: en rund ljusplatta
  if (!konsol) { disc(P, 322, 200, 48, 9, (x, y, t) => P.px(x, y, t > 0.9 ? 0x9c70e8 : t > 0.8 ? 0x4c3c80 : 0x342c5c)); glod(P, 322, 198, 40, 7, 0xb890ff, 0.34, 3); }
  return P.flush();
});

// ---------- showens scen ----------
const SX = 116;
export const showBild = () => spara('show', () => {
  const P = new Pix(384, 228), O = 6;   // ritas från y −6, så O läggs till
  himmel(P, 0, 0, 384, 228, [0x120c28, 0x160f32, 0x1a123c, 0x1f1546, 0x251950, 0x2b1d5a]);
  // fondväggen av ljuspaneler
  for (let r = 0; r < 6; r++) for (let k = 0; k < 11; k++) { const x = SX - 110 + k * 20, y = 24 + r * 20, d = Math.hypot(k - 5, (r - 3) * 1.1), c = d < 1.8 ? 0x6c3ca8 : d < 3.2 ? 0x50308c : d < 4.6 ? 0x3a2670 : 0x2a1e58; P.rect(x, y, 19, 19, c); P.hl(x, y, 19, mix(c, 0xd0b0ff, 0.22)); P.vl(x, y, 19, mix(c, 0xd0b0ff, 0.12)); P.hl(x, y + 18, 19, mul(c, 0.7)); }
  // sammetsdraperier i sidorna
  for (let x = 0; x < 16; x++) { const v = x % 8, c = [0x8c2444, 0xb83450, 0xd84c60, 0xb83450, 0x9c2848, 0x7c1c3c, 0x5c1430, 0x741a38][v]; P.vl(x, 0, 176, c); P.vl(231 - x, 0, 176, c); }
  // neonbågen
  for (let a = 0; a <= 260; a++) { const v = Math.PI * (1.04 + a / 260 * 0.92), c = Math.cos(v), s = Math.sin(v); for (const [r, f] of [[95, 0xff58c8], [96, 0xffb0e8], [97, 0xff58c8], [101, 0x38c8e8], [102, 0xb0fcff], [103, 0x38c8e8]]) P.px(SX + c * r, 156 + s * (r + 6), f); }
  // strålarna: tre jämna lager ljus
  const kon = (x0, x1, w1, c) => { for (let y = 20; y < 156; y++) { const t = (y - 20) / 136, cx = x0 + (x1 - x0) * t; for (const [f, a] of [[1, 0.1], [0.62, 0.1], [0.3, 0.12]]) { const h = (3 + w1 * t) * f; P.rect(Math.round(cx - h), y, Math.round(h * 2), 1, c, a); } } };
  kon(34, SX - 24, 30, 0xffe8a8); kon(198, SX + 24, 30, 0xffe8a8); kon(SX, SX, 30, 0xf0e4ff);
  // riggen med strålkastare
  P.rect(16, 20, 200, 2, 0x6c6494); P.hl(16, 22, 200, 0x3c3664);
  for (const x of [34, 60, 172, 198]) { P.rect(x - 5, 21, 10, 8, 0x34304c); P.hl(x - 5, 21, 10, 0x7c74a4); P.vl(x - 5, 21, 8, 0x5c5484); P.rect(x - 3, 29, 6, 2, 0xfff4c8); }
  // scengolvet och podiet i tre runda steg
  P.rect(0, 158, 384, 70, 0x1c1438); P.hl(0, 158, 384, 0x5c4890); for (let j = 164; j < 176; j += 4) P.hl(0, j, 232, 0x261b48);
  const steg = (y, rx, h, c) => { const R = ramp(c), ry = rx * 0.11; disc(P, SX, y + h, rx, ry, (x, b) => P.px(x, b, R.dk)); for (let j = 0; j < h; j++) { for (let i = -rx; i < rx; i++) { const u = i / rx, yy = Math.sqrt(Math.max(0, 1 - u * u)) * ry; P.px(SX + i, y + yy + j, u < -0.5 ? R.hi : u < 0.35 ? R.base : R.lo); } } for (let i = -rx + 1; i < rx; i++) { const u = i / rx, yy = Math.sqrt(Math.max(0, 1 - u * u)) * ry; P.px(SX + i, y + yy + h - 2, (i & 3) < 2 ? 0xffd860 : 0xa87840); } disc(P, SX, y, rx, ry, (x, b, t) => P.px(x, b, t > 0.94 ? R.ljus : t < 0.55 ? mix(R.hi, 0xffffff, 0.18) : R.hi)); };
  steg(156, 82, 9, 0x4a3890); steg(148, 60, 9, 0x5c48a8); steg(140, 40, 9, 0x7058c4);
  glod(P, SX, 141, 34, 4, 0xffffff, 0.4, 3);
  // publiken: huvuden och axlar i tre rader med kantljus från scenen
  for (let r = 0; r < 3; r++) for (let i = -1; i < 27; i++) {
    const x = i * 15 + (r % 2) * 7 + Math.floor(hash(i, r, 9) * 3), y = 180 + r * 13 + Math.floor(hash(i, r, 8) * 3), c = [0x3c2c68, 0x2c2050, 0x1e1638][r], l = [0x8c68c8, 0x6c4ca4, 0x4c3880][r], s = hash(i, r, 3);
    P.rect(x - 1, y + 5, 14, 24, c); P.hl(x, y + 4, 12, c); P.hl(x, y + 4, 4, l); P.hl(x + 8, y + 4, 4, l);
    disc(P, x + 6, y, 4.6, 5.4, (a, b) => P.px(a, b, b < y - 3 ? l : c)); if (s > 0.8) P.rect(x + 1, y - 3, 10, 6, c); if (s > 0.8) P.hl(x + 2, y - 5, 8, l);
    if (s < 0.24) { for (const a of [x - 1, x + 12]) { P.rect(a, y - 6, 2, 12, c); P.rect(a, y - 7, 2, 2, l); } }
    else if (s > 0.42 && s < 0.62) { P.rect(x + 10, y - 2, 2, 8, c); P.rect(x + 9, y - 9, 5, 8, 0x5c5080); P.rect(x + 10, y - 8, 3, 6, 0xc4ecff); glod(P, x + 11, y - 5, 6, 7, 0xa8e0ff, 0.2, 2); }
  }
  return P.flush();
});
// ridåhalvan: veck i fem toner, guldfrans nederst
export const ridaBild = () => spara('rida', () => {
  const w = 192, h = 214, P = new Pix(w, h), V = [0x6c1030, 0x8c1834, 0xb02840, 0xd0384c, 0xe85c60, 0xd0384c, 0xb02840, 0x9c1e38, 0x7c1432, 0x5c0c2c];
  for (let x = 0; x < w; x++) { const k = Math.floor(x / 16), b = 13 + (k % 3) * 2, i = Math.floor(((x % 16) / 16) * 10); P.vl(x, 0, h, V[(i + (b > 15 ? 1 : 0)) % 10]); }
  for (let x = 0; x < w; x++) { const s = Math.abs((x % 16) - 8) >> 2, y = h - 16 - s; P.vl(x, y, 3, x % 16 > 3 && x % 16 < 9 ? 0xffe898 : 0xe8a838); P.vl(x, y + 3, 9, x % 2 ? 0xd8942c : 0xf4c450); P.vl(x, y + 12, h - y - 12, 0x1c0c20); }
  return P.flush();
});
export const kappaBild = () => spara('kappa', () => {   // kappan överst: bågar i sammet med guldkant
  const P = new Pix(384, 30);
  for (let k = 0; k < 8; k++) for (let i = 0; i < 48; i++) { const u = (i - 23.5) / 24, d = Math.round(26 * Math.sqrt(Math.max(0, 1 - u * u * 0.86)) - 2), x = k * 48 + i; for (let j = 0; j < d; j++) { const v = Math.abs(((j + u * u * 12) % 8) - 4); P.px(x, j, v > 3 ? 0x8c1834 : v > 1.5 ? 0xb02840 : 0xd84858); } P.vl(x, d - 3, 2, 0xffd860); P.vl(x, d - 1, 2, 0xc88428); }
  P.rect(0, 0, 384, 3, 0xe8b040); P.hl(0, 0, 384, 0xffeca0); P.hl(0, 2, 384, 0xa86c24);
  return P.flush();
});

// ---------- kvällsgatan med butiken (kökortet, 284×72) ----------
export const gataBild = (lage, tom) => spara('gata' + lage + tom, () => {
  const w = 284, h = 72, P = new Pix(w, h), g = h - 14;
  himmel(P, 0, 0, w, g, [0x1c1c48, 0x24225a, 0x322a6a, 0x483474, 0x64407c, 0x885080]);
  for (const [a, b] of [[20, 6], [78, 12], [97, 5], [130, 15], [160, 8], [8, 20]]) P.px(a, b, 0xe8e0ff);
  klot(P, 146, 12, 5, 5, 0xf0e4e8, { glans: false }); stad(P, -4, 200, g, 0x3a3068, 14, 34, 21, 0xf0a878, false); stad(P, -9, 196, g, 0x28224c, 8, 22, 23, 0xffd070, false);
  P.rect(0, g, w, 14, 0x5c5678); P.hl(0, g, w, 0x8c84a8); for (let x = 9; x < w; x += 22) P.vl(x, g + 1, 9, 0x4a4464); P.rect(0, g + 10, w, 4, 0x38334e); P.hl(0, g + 10, w, 0x7c7498);
  // butiken
  const bx = w - 96, by = 4, bw = 92, bh = g - 4, fas = lage === 'torg' ? 0xe4dccc : lage === 'gata' ? 0xb0644c : 0x5c88a8, R = ramp(fas);
  P.rect(bx - 1, by - 1, bw + 2, bh + 1, kant(fas)); P.rect(bx, by, bw, bh, R.base); P.vl(bx, by, bh, R.hi); P.vl(bx + bw - 1, by, bh, R.lo); if (lage === 'gata') for (let j = by + 14; j < g; j += 4) { P.hl(bx, j, bw, R.lo); for (let i = bx + (j % 8 ? 3 : 7); i < bx + bw; i += 9) P.vl(i, j - 3, 3, R.lo); }
  P.rect(bx - 2, by - 3, bw + 4, 3, R.hi); P.hl(bx - 2, by - 3, bw + 4, R.ljus); P.rect(bx + 4, by + 2, bw - 8, 11, 0x241f48); P.box(bx + 3, by + 1, bw - 6, 13, tom ? 0x6c6488 : 0xf0b840);
  // markisen
  for (let i = 0; i < bw - 4; i++) { const s = (i >> 2) % 2, c = s ? 0xfff4e4 : tom ? 0x7c7490 : 0xe85c5c, d = 6 + (i % 4 === 1 || i % 4 === 2 ? 1 : 0); P.vl(bx + 2 + i, by + 15, d, c); P.px(bx + 2 + i, by + 15, mix(c, 0xffffff, 0.35)); P.px(bx + 2 + i, by + 14 + d, mul(c, 0.72)); }
  // skyltfönstret med telefonen på en pelare
  const fx = bx + 6, fy = by + 22, fw = 44, fh = g - fy - 4; P.rect(fx - 1, fy - 1, fw + 2, fh + 2, kant(fas)); P.rect(fx, fy, fw, fh, tom ? 0x4a4468 : 0xffdc90); if (!tom) disc(P, fx + 22, fy + 10, 18, 13, (x, y) => { if (y >= fy && y < fy + fh) P.px(x, y, 0xffeeb8); });
  if (!tom) { P.rect(fx + 17, fy + fh - 6, 10, 6, 0xf4f0f4); P.hl(fx + 17, fy + fh - 6, 10, 0xffffff); P.vl(fx + 26, fy + fh - 6, 6, 0xc0b4c4); P.rect(fx + 17, fy + 1, 10, fh - 8, 0x3c3c58); P.rect(fx + 18, fy + 3, 8, fh - 12, 0x4c98f0); P.rect(fx + 18, fy + 3, 8, 4, 0xa0d8ff); P.vl(fx + 17, fy + 1, fh - 8, 0x9ca4c8); for (const s of [5, 34]) { P.rect(fx + s, fy + fh - 9, 5, 7, 0x5c5080); P.rect(fx + s + 1, fy + fh - 8, 3, 5, s > 9 ? 0xff80b0 : 0x7cf0a0); P.rect(fx + s - 2, fy + fh - 2, 9, 2, 0xd89c58); } }
  reflex(P, fx, fy, fw, fh, 0xffffff, 0.24, -10); P.rect(fx - 1, fy + fh, fw + 2, 2, R.hi); P.rect(fx - 1, fy + fh + 2, fw + 2, 1, R.lo);
  // dörren
  const dx = bx + bw - 30, dw = 20; P.rect(dx - 1, fy - 1, dw + 2, g - fy + 1, kant(0x7c4c34)); P.rect(dx, fy, dw, g - fy, tom ? 0x3c3858 : 0x8c5438); P.rect(dx + 3, fy + 3, dw - 6, g - fy - 7, tom ? 0x4c4870 : 0xffd888); P.vl(dx, fy, g - fy, tom ? 0x5c5884 : 0xb87c50); if (!tom) reflex(P, dx + 3, fy + 3, dw - 6, g - fy - 7, 0xffffff, 0.35); P.rect(dx + dw - 4, fy + 14, 2, 4, 0xffd860); P.rect(dx - 3, g, dw + 6, 3, 0xb84450); P.hl(dx - 3, g, dw + 6, 0xe07070);
  if (!tom) for (let j = 0; j < 9; j++) P.hl(fx - j, g + 1 + j, fw + j * 2, 0xffd888, 0.26 - j * 0.02);
  // gatlyktan och ett träd i kruka
  cyl(P, 53, 14, 2, g - 14, 0x4a4470); P.rect(50, 10, 8, 5, 0xffeeb0); P.hl(49, 9, 10, 0x6c6498); glod(P, 54, 13, 13, 12, 0xffe0a0, 0.3, 3);
  return P.flush();
});

// ---------- reklamfilmens barn: sitter i soffan i profil åt höger, i rummets egen skala ----------
// ankaret är sitsen (höften). Händerna är vid (+17, −15). typ: 0 = blå tröja, 1 = gul tröja; svara = lutad framåt
export const barnBild = (typ, luta = 0) => spara('barn' + typ + luta, () => {
  const P = new Pix(56, 72), ax = 20, ay = 50, S = typ ? { hud: 0xc88a5c, har: 0x4c2c24, troja: 0xf0a840, byx: 0x4c5a8c, sko: 0xe86058 } : { hud: 0xf4c8a4, har: 0xe8b850, troja: 0x4c8ce0, byx: 0x5c6478, sko: 0xf4f0ec };
  const H = ramp(S.hud), T = ramp(S.troja), B = ramp(S.byx), K = ramp(S.sko), L = ramp(S.har), l = luta;
  // bortre benet, sedan det närmaste: lår, underben, sko
  P.rect(ax + 10, ay - 2, 6, 13, B.lo); P.rect(ax + 10, ay + 11, 9, 4, K.lo);
  P.rect(ax - 6, ay - 9, 20, 9, B.base); P.hl(ax - 5, ay - 10, 18, B.hi); P.hl(ax - 6, ay - 1, 14, B.lo); P.rect(ax + 7, ay - 8, 7, 20, B.base); P.vl(ax + 13, ay - 7, 18, B.hi); P.vl(ax + 7, ay, 12, B.lo); P.hl(ax + 7, ay + 9, 7, 0xf4f0ec);
  P.rect(ax + 6, ay + 11, 11, 5, K.base); P.hl(ax + 7, ay + 10, 6, K.hi); P.hl(ax + 7, ay + 11, 9, K.ljus); P.hl(ax + 6, ay + 15, 12, mix(K.dk, 0xffffff, 0.3)); P.px(ax + 11, ay + 12, 0x5c5080); P.px(ax + 13, ay + 13, 0x5c5080);
  // bålen
  for (let j = 0; j < 19; j++) { const s = Math.round(l * (1 - j / 19)), x = ax - 8 + s + (j < 2 ? 1 : 0), b = 15 - (j < 2 ? 2 : 0); P.hl(x, ay - 26 + j, b, T.base); P.hl(x, ay - 26 + j, 3, T.lo); P.px(x + b - 1, ay - 26 + j, T.hi); P.px(x + b - 2, ay - 26 + j, T.hi); }
  P.hl(ax - 8, ay - 8, 15, T.lo); if (!typ) { P.hl(ax - 6 + l, ay - 17, 13, 0xf4f0ec); P.hl(ax - 6 + l, ay - 16, 13, 0xc8d0e4); } else { P.rect(ax - 3 + l, ay - 26, 8, 2, T.lo); P.rect(ax - 9 + l, ay - 25, 3, 7, T.lo); }
  P.rect(ax - 2 + l, ay - 29, 6, 4, H.lo);
  // huvudet
  const hx = ax + 2 + l * 1.4 | 0, hy = ay - 38; klot(P, hx, hy, 9.6, 9.6, S.hud, { glans: false }); P.rect(hx + 8, hy + 1, 3, 3, H.base); P.px(hx + 10, hy + 3, H.lo); P.rect(hx + 4, hy - 1, 2, 4, 0x34243c); P.px(hx + 4, hy - 1, 0xffffff); P.hl(hx + 3, hy - 4, 4, L.dk); P.hl(hx + 4, hy + 6, 4, 0x9c3c48); P.px(hx + 8, hy + 5, 0x9c3c48); P.rect(hx + 1, hy + 4, 3, 2, mix(S.hud, 0xf07878, 0.45));
  // håret
  disc(P, hx - 1, hy - 2, 10.6, 10, (x, y) => { const u = x - hx, v = y - hy; if (v < -4 - (u > 3 ? 1 : 0) || u < -4 - Math.max(0, v) * 0.35) P.px(x, y, v < -8 ? L.ljus : u + v < -9 && u > -8 ? L.hi : v > 2 ? L.lo : L.base); });
  if (!typ) { for (const [a, b] of [[-6, -13], [-1, -14], [4, -12], [8, -9]]) { P.rect(hx + a, hy + b, 3, 4, L.hi); P.px(hx + a + 1, hy + b - 1, L.ljus); } } else { klot(P, hx - 10, hy - 3, 5, 6, S.har, { glans: false }); P.rect(hx - 7, hy - 5, 2, 5, 0xe86080); }
  P.rect(hx - 3, hy, 3, 4, H.base); P.px(hx - 2, hy + 1, H.lo); P.px(hx - 3, hy + 3, H.lo);
  // armen fram med handen
  for (let k = 0; k <= 9; k++) { const x = ax - 3 + l + k * 0.7, y = ay - 23 + k * 1.05; P.rect(x, y, 5, 5, T.base); P.px(x, y + 3, T.lo); P.px(x + 1, y + 4, T.lo); P.px(x + 4, y, T.hi); }
  for (let k = 0; k <= 7; k++) { const x = ax + 5 + l * 0.7 + k * 1.2, y = ay - 14 - k * 0.35; P.rect(x, y, 4, 4, k < 3 ? T.base : H.base); P.hl(x, y, 4, k < 3 ? T.hi : H.hi); P.hl(x, y + 3, 4, k < 3 ? T.lo : H.lo); }
  P.rect(ax + 14, ay - 18, 4, 5, H.base); P.hl(ax + 14, ay - 18, 4, H.hi);
  kontur(P); return P.flush();
});
export const BARN_ANK = { x: 20, y: 50, hx: 17, hy: -17 };
