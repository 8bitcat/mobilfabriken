// Spelglimtar, grupp E: PIRATHAVET, LASERTAKT och TURBO TOUR 5. Omritade i 0.24.0.
// Samma format som BAS i ../glimtar.js. Verktygen finns i ../pix.js. Alla slingar räknar med f = 0..1 genom slingan,
// och allt som rör sig går ett helt antal varv per slinga så att den börjar om sömlöst.
import { SMALL, BIG, R, P, T, TW, TK, mod, hash, toning, fast, ramp, klot, cyl, lada, figur, speglad } from '../pix.js';
import { $t } from '../../core/i18n.js';

const TAU = Math.PI * 2;
// rak linje pixel för pixel, b punkter tjock
export const linje = (x, x0, y0, x1, y1, f, b = 1) => { const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); for (let i = 0; i <= n; i++) R(x, x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n, b, b, f); };
// fylld månghörning utan utjämning
export function poly(x, p, f) {
  let a = 1e9, b = -1e9; for (const q of p) { a = Math.min(a, q[1]); b = Math.max(b, q[1]); }
  for (let j = Math.floor(a); j < Math.ceil(b); j++) {
    const m = j + 0.5, s = [];
    for (let i = 0; i < p.length; i++) { const [x0, y0] = p[i], [x1, y1] = p[(i + 1) % p.length]; if ((y0 <= m) !== (y1 <= m)) s.push(x0 + ((m - y0) / (y1 - y0)) * (x1 - x0)); }
    s.sort((u, v) => u - v);
    for (let i = 0; i + 1 < s.length; i += 2) { const l = Math.round(s[i]), r = Math.round(s[i + 1]); R(x, l, j, r - l, 1, f); }
  }
}
// platt ellips
export function ell(x, cx, cy, rx, ry, f) { for (let j = Math.floor(cy - ry); j < cy + ry; j++) { const v = (j + 0.5 - cy) / ry; if (v * v >= 1) continue; const w = rx * Math.sqrt(1 - v * v), l = Math.round(cx - w); R(x, l, j, Math.round(cx + w) - l, 1, f); } }
// bulligt moln i tre toner: [dx, dy, r] per bula, platt undersida
export function moln(x, X, Y, bulor, ljus, mellan, skugga) {
  for (const [f, o] of [[skugga, 0], [mellan, -1], [ljus, -3]]) for (const [dx, dy, r] of bulor) for (let j = -r; j <= 0; j++) { const w = Math.round(Math.sqrt(Math.max(0, r * r - j * j)) * (o ? 1 + o * 0.06 : 1)); const y = Y + dy + j + (o ? 0 : 1); if (o === -3 && j > -r * 0.35) continue; if (y <= Y + (o ? -1 : 0)) R(x, X + dx - w + (o === -3 ? -1 : 0), y, Math.max(1, w * 2 + (o === -3 ? -Math.round(r * 0.3) : 0)), 1, f); }
}

// ---------- 2018 PIRATHAVET ----------
// Kattkaptenens runda skuta med randiga segel seglar mellan kalkklippor med lyktbyar. En vänlig bläckfisk dyker upp med kistan.
const HAVH = 62;
function phKlippa(y, X, topp, bas, w, hus) {
  const s = ramp('#d8c4a4'), g = ramp('#5aa84c');
  for (let j = topp; j < bas; j++) {
    const v = (j - topp) / (bas - topp), b = w * (0.8 + 0.12 * Math.sin(j * 0.55) + 0.28 * v * v), l = Math.round(X - b / 2), n = Math.round(b);
    R(y, l, j, n, 1, s.base); R(y, l, j, Math.round(n * 0.3), 1, s.hi); R(y, l + Math.round(n * 0.66), j, n - Math.round(n * 0.66), 1, s.lo); R(y, l + n - 2, j, 2, 1, s.dk);
    if (j % 7 === 3) R(y, l + 2, j, Math.round(n * 0.5), 1, s.lo);
  }
  ell(y, X, topp + 1, w * 0.56, 4, g.lo); ell(y, X - 1, topp, w * 0.52, 3, g.base); ell(y, X - w * 0.12, topp - 1, w * 0.3, 1.6, g.hi);
  for (let i = 0; i < 4; i++) R(y, X - w * 0.4 + i * w * 0.24, topp + 3, 2, 2 + (i * 5) % 4, g.lo);
  for (const [dx, h, f] of hus) {
    const r = ramp(f), a = X + dx, b = topp - h;
    R(y, a, b, 7, h, '#f6ecd4'); R(y, a + 5, b, 2, h, '#cbb8a8'); poly(y, [[a - 1, b + 1], [a + 3.5, b - 5], [a + 8, b + 1]], r.base); linje(y, a - 1, b, a + 3, b - 4, r.hi); R(y, a - 1, b, 9, 1, r.dk);
    R(y, a + 2, b + 2, 2, 2, '#ffc850'); R(y, a + 2, topp - 2, 2, 2, '#8a5a3c');
  }
}
function phSegel(y, X, Y, w0, w1, h, buk) {
  const a = ramp('#e8604c'), b = ramp('#f8ecd0');
  for (let j = 0; j < h; j++) {
    const v = j / (h - 1), w = w0 + (w1 - w0) * v, ut = Math.sin(v * Math.PI * 0.9) * buk;
    for (let i = 0; i < w; i++) {
      const u = i / w; if (j > h - 1 - Math.sin(u * Math.PI) * 4) continue;
      const r = Math.floor(u * 5) % 2 ? b : a, d = u * 0.75 + v * 0.35 - Math.sin(u * Math.PI) * 0.25;
      P(y, X + ut + i - (w - w0) / 2, Y + j, d < 0.02 ? r.ljus : d < 0.2 ? r.hi : d < 0.55 ? r.base : d < 0.82 ? r.lo : r.dk);
    }
  }
}
function phSkepp() {
  return figur('ph-skepp', 104, 92, (y) => {
    const tra = ramp('#a8623a'), mork = ramp('#7c4430'), gul = ramp('#f0b83c');
    // rår och master
    cyl(y, 40, 8, 3, 58, '#8a5a3c'); cyl(y, 72, 20, 3, 46, '#8a5a3c'); linje(y, 88, 60, 102, 48, tra.lo, 2); linje(y, 88, 59, 102, 47, tra.hi);
    // stag
    linje(y, 41, 10, 8, 56, '#6a4a44'); linje(y, 74, 21, 100, 48, '#6a4a44'); linje(y, 43, 10, 73, 21, '#6a4a44');
    // korg med utkik (mus)
    klot(y, 41.5, 6, 3.5, 3.5, '#b8a8a4'); P(y, 38, 2, '#b8a8a4'); P(y, 39, 2, '#e8a0a0'); P(y, 44, 2, '#8c7c88'); P(y, 43, 6, '#241a30'); lada(y, 36, 9, 12, 5, 1, '#a8623a');
    R(y, 24, 15, 32, 2, mork.base); R(y, 24, 15, 32, 1, mork.hi); R(y, 60, 26, 26, 2, mork.base); R(y, 60, 26, 26, 1, mork.hi);
    phSegel(y, 60, 28, 25, 28, 27, 6); phSegel(y, 24, 17, 31, 36, 36, 8);
    // emblem: fisk i guld
    ell(y, 48, 34, 7, 4.5, gul.lo); ell(y, 47.5, 33.5, 6.5, 4, gul.base); ell(y, 46, 32, 4, 1.6, gul.ljus); poly(y, [[41, 34], [36, 29], [36, 39]], gul.base); P(y, 51, 32, '#4a2438');
    // skrovet: svängd reling, akterkastell till vänster
    for (let i = 0; i < 88; i++) {
      const u = i / 87, topp = Math.round(66 - 10 * Math.pow(Math.max(0, 0.38 - u) / 0.38, 0.7) * (u < 0.3 ? 1 : 0) - 9 * Math.pow(Math.max(0, u - 0.62) / 0.38, 1.7)), bot = Math.round(88 - 16 * Math.pow(Math.abs(u - 0.46) / 0.54, 2.6));
      for (let j = topp; j < bot; j++) {
        const v = (j - topp) / Math.max(1, bot - topp), c = j - topp < 1 ? tra.ljus : j - topp < 3 ? tra.hi : (j - topp === 7 || j - topp === 8) ? '#f4e4c0' : v < 0.55 ? tra.base : v < 0.82 ? tra.lo : tra.dk;
        P(y, 6 + i, j, (j - topp > 9 && (j - topp) % 4 === 1) ? (v < 0.55 ? tra.lo : tra.dk) : c);
      }
    }
    // akterfönster och ventiler
    for (const a of [11, 18]) { R(y, a, 67, 5, 5, mork.dk); R(y, a + 1, 68, 3, 3, '#ffd468'); P(y, a + 1, 68, '#fff4c0'); }
    for (const a of [38, 50, 62]) { ell(y, a, 77, 2.6, 2.6, gul.base); ell(y, a, 77, 1.6, 1.6, '#4a2c40'); P(y, a - 1, 76, '#8c98c0'); }
    // akterlykta och galjonsfigur (trumpetsnäcka i guld)
    R(y, 6, 48, 1, 8, mork.dk); R(y, 4, 44, 5, 6, '#ffd468'); R(y, 4, 44, 5, 1, gul.dk); R(y, 5, 45, 1, 3, '#fffbe0'); R(y, 4, 50, 5, 1, gul.dk);
    klot(y, 95, 60, 4, 4, '#f0b83c'); klot(y, 98, 56, 2.5, 2.5, '#f0b83c'); P(y, 95, 60, gul.dk); P(y, 96, 61, gul.dk);
    // ratten
    ell(y, 26, 57, 3.5, 3.5, mork.base); ell(y, 26, 57, 2, 2, tra.hi); P(y, 26, 57, mork.dk);
  });
}
function phKatt(b) {
  return figur('ph-katt' + b, 20, 24, (y) => {
    const p = '#f0a04c', r = ramp(p);
    R(y, 6, 20, 3, 3, '#4a3050'); R(y, 11, 20, 3, 3, '#4a3050');
    R(y, 5, 13, 10, 8, '#3c5aa8'); R(y, 5, 13, 2, 8, '#6a8cd0'); R(y, 13, 13, 2, 8, '#2c3a78'); R(y, 9, 13, 2, 8, '#f8ecd0'); R(y, 5, 18, 10, 1, '#f0b83c');
    R(y, 14, 14 - b, 4, 2, '#3c5aa8'); R(y, 17, 14 - b, 2, 2, r.hi);
    klot(y, 10, 9, 5.5, 4.5, p); R(y, 5, 4, 2, 2, p); ell(y, 12, 10.6, 2.8, 1.8, '#fbe8cc'); P(y, 13, 9, '#c0504c'); P(y, 10, 8, '#241a30'); P(y, 14, 8, '#241a30'); P(y, 6, 9, r.lo); P(y, 7, 10, r.lo);
    ell(y, 10, 5, 7.5, 2, '#5c2c48'); ell(y, 10, 3.4, 4.6, 2.4, '#7c3c5c'); R(y, 6, 4, 9, 1, '#f0b83c'); R(y, 4, 0 + b, 2, 4, '#f8ecd0');
  });
}
function phBlack(b) {
  return figur('ph-black' + b, 52, 44, (y) => {
    const c = '#a874d0', r = ramp(c);
    for (const [a, h, s] of [[6, 22, 1], [44, 20, -1]]) for (let j = 0; j < h; j++) { const X = a + Math.sin(j * 0.32) * 2.4 * s, w = 2 + j * 0.13; R(y, X - w / 2, 43 - h + j, w + 1, 1, r.base); R(y, X - w / 2, 43 - h + j, 1, 1, r.hi); if (j % 4 === 2) P(y, X + w / 2, 43 - h + j, '#f0c8e4'); }
    klot(y, 26, 28, 15, 14, c); R(y, 13, 32, 26, 12, r.base); R(y, 33, 32, 6, 12, r.lo); R(y, 13, 32, 3, 12, r.hi);
    for (const [a, d] of [[14, 24], [17, 20], [37, 27]]) R(y, a, d, 2, 2, r.ljus);
    for (const a of [20, 31]) { if (b) { R(y, a - 3, 31, 6, 1, r.dk); R(y, a - 3, 30, 1, 1, r.dk); R(y, a + 2, 30, 1, 1, r.dk); } else { ell(y, a, 30, 3.4, 4, '#fff8ec'); R(y, a - 1, 29, 3, 4, '#38204c'); P(y, a - 1, 29, '#ffffff'); } }
    R(y, 24, 36, 4, 1, r.dk); P(y, 23, 35, r.dk); P(y, 28, 35, r.dk); R(y, 16, 34, 3, 2, '#e88cb8'); R(y, 33, 34, 3, 2, '#d078b0');
    // kistan på huvudet
    lada(y, 17, 5, 18, 8, 5, '#a8623a'); R(y, 17, 4, 18, 2, '#c8804c'); for (const a of [19, 31]) R(y, a, 4, 2, 14, '#f0b83c'); R(y, 24, 10, 4, 4, '#f0b83c'); P(y, 25, 12, '#6a3a30'); P(y, 26, 12, '#6a3a30');
  });
}
const phVag = (k) => fast('ph-vag' + k, 384, 30, (y) => {
  const c = ['#4aa8b8', '#3c9cb4', '#3090b0', '#2682a8', '#1f749c', '#1a668e'][k], r = ramp(c), per = [16, 24, 32, 48, 64, 96][k], amp = 1 + k * 0.7;
  for (let i = 0; i < 384; i++) {
    const u = mod(i, per) / per, h = Math.round(Math.pow(Math.sin(u * Math.PI), 1.5) * amp * 1.6), t0 = 8 - h, br = u > 0.28 && u < 0.72;
    R(y, i, t0, 1, 30 - t0, c); R(y, i, t0, 1, 1, br && k > 1 ? '#f4fbf0' : r.ljus); R(y, i, t0 + 1, 1, 1 + (k >> 1), r.hi);
    if (u > 0.62) R(y, i, t0 + 3 + (k >> 1), 1, 1 + (k >> 1), r.lo);
    if (k > 1 && u > 0.1 && u < 0.42) R(y, i, 13 + k + (u > 0.25 ? 1 : 0), 1, 1, r.hi);
  }
});
function tjuvarnasHav(x, t) {
  const W = 192, H = 108, L = 8, f = mod(t, L) / L;
  x.drawImage(fast('ph-bak', W, 66, (y) => {
    toning(y, 0, 0, W, 66, ['#4a86c8', '#74b0dc', '#a4d4e0', '#dcead0', '#fbe2ac', '#ffd090']);
    ell(y, 30, 30, 13, 13, '#fdeebc'); ell(y, 30, 30, 10, 10, '#fff8dc');
    moln(y, 84, 24, [[0, 0, 7], [10, 0, 10], [22, 0, 6], [-9, 0, 4]], '#fffdf4', '#f4e8dc', '#cfc8dc'); moln(y, 172, 14, [[0, 0, 6], [9, 0, 8], [-9, 0, 5]], '#fffdf4', '#eee6e0', '#c4c4de');
    moln(y, 18, 62, [[-12, 0, 9], [0, 0, 12], [14, 0, 8], [27, 0, 5]], '#fff4dc', '#f8dcc0', '#dcb8b8'); moln(y, 112, 62, [[-14, 0, 6], [0, 0, 10], [16, 0, 13], [32, 0, 9]], '#fff0d4', '#f4d8c0', '#d4b4bc');
    for (const [a, w, h, c] of [[62, 44, 9, '#94b4c4'], [84, 30, 13, '#84a6bc'], [122, 40, 7, '#94b4c4']]) poly(y, [[a - w / 2, 63], [a - w * 0.28, 63 - h * 0.7], [a - 2, 63 - h], [a + w * 0.2, 63 - h * 0.6], [a + w / 2, 63]], c);
  }), 0, 0);
  R(x, 0, HAVH, W, H - HAVH, '#6cc0c4'); R(x, 0, HAVH, W, 1, '#fff0c4');
  for (let i = 0; i < 9; i++) { const w = 4 + ((i * 7) % 9), on = Math.sin(f * TAU * 4 + i * 2) > -0.2; if (on) R(x, 30 - w / 2 + ((i * 5) % 7) - 3, HAVH + 1 + i, w, 1, '#fff4cc'); }
  x.drawImage(phVag(0), -mod(f * 48, 192), HAVH + 2 - 6);
  x.drawImage(fast('ph-klippor', W, 90, (y) => { phKlippa(y, 176, 26, 78, 26, [[-9, 7, '#e8604c'], [2, 10, '#3c8cb0']]); phKlippa(y, 146, 46, 74, 14, [[-4, 6, '#e8a03c']]); phKlippa(y, 7, 42, 76, 20, [[-4, 7, '#5c8c50']]); }), 0, 0);
  x.drawImage(phVag(1), -mod(f * 96, 192), 66);
  // måsar som glider
  for (let k = 0; k < 3; k++) { const X = mod(k * 70 + f * 220, 220) - 14, Y = 14 + k * 9 + Math.sin(f * TAU * 2 + k * 2) * 3, v = Math.floor(t * 5 + k) % 4, d = [2, 1, -1, 1][v]; linje(x, X - 5, Y - d, X, Y, '#ffffff'); linje(x, X, Y, X + 5, Y - d, '#e4e4f0'); P(x, X, Y + 1, '#c0b8d0'); P(x, X + 5, Y - d, '#6a6484'); }
  // bläckfisken stiger ur vattnet och sjunker igen
  const upp = Math.max(0, Math.sin((f - 0.1) / 0.8 * Math.PI)) * (f > 0.1 && f < 0.9 ? 1 : 0), by = 92 - Math.min(1, upp * 1.8) * 47 + Math.sin(f * TAU * 4) * 1.4;
  if (by < 91) { x.drawImage(phBlack(mod(f * 8, 1) < 0.06 ? 1 : 0), 137, Math.round(by)); }
  x.drawImage(phVag(2), -mod(f * 192, 192), 74);
  if (by < 88) { const b = Math.floor(t * 5) % 3; R(x, 144 - b, 83, 8, 1, '#f4fbf0'); R(x, 175 + b, 83, 8, 1, '#f4fbf0'); }
  // skutan guppar; vimpel, katt och skum
  const gup = Math.round(Math.sin(f * TAU * 3) * 1.6), sx = 28 + Math.round(Math.sin(f * TAU) * 3), sy = 6 + gup;
  x.drawImage(phKatt(Math.sin(f * TAU * 4) > 0.3 ? 1 : 0), sx + 8, sy + 36);
  x.drawImage(phSkepp(), sx, sy);
  for (let i = 0; i < 16; i++) { const v = Math.round(Math.sin(i * 0.5 - f * TAU * 10) * (0.4 + i * 0.1)); R(x, sx + 41 - i, sy - 0 + v, 1, 5 - (i >> 2), i % 6 < 3 ? '#e8604c' : '#f8ecd0'); R(x, sx + 41 - i, sy + v + 4 - (i >> 2), 1, 1, '#a83c4c'); }
  x.drawImage(phVag(3), -mod(f * 192 + 40, 192), 82);
  for (let k = 0; k < 7; k++) { const p = mod(f * 12 + k / 7, 1), a = Math.sin(p * Math.PI); R(x, sx + 91 + p * 15, sy * 0 + 85 - a * (5 + (k % 3) * 3), 2 + (k % 2), 2, k % 3 ? '#ffffff' : '#c4ecec'); R(x, sx + 4 - p * 22, 87 + (k % 3), 6 - p * 4, 1, '#f4fbf0'); }
  x.drawImage(phVag(4), -mod(f * 384 + 20, 192), 90); x.drawImage(phVag(5), -mod(f * 384, 192), 99);
}

// ---------- 2019 LASERTAKT ----------
// Man står på en scen i en bergsdal och spelar laserharpa med vita handskar. Klangkulorna rinner nedför strålarna i takt.
const LT_F = ['#ffb03c', '#f4ec5c', '#6ce884', '#4ce0dc', '#8c9cff', '#f088dc'];
const LT_BAS = (i) => [47 + i * 19.6, 97 + Math.pow(Math.abs(i - 2.5), 2) * -0.9], LT_TOP = (i) => [-4 + i * 40, -6];
const ltPunkt = (i, v) => { const [a, b] = LT_BAS(i), [c, d] = LT_TOP(i); return [c + (a - c) * v, d + (b - d) * v]; };
// [slag 0–15, stråle, hand 0 = vänster 1 = höger]
const LT_NOT = [[0, 1, 0], [1, 4, 1], [2, 0, 0], [3, 5, 1], [4, 2, 0], [5, 3, 1], [6, 1, 0], [6, 4, 1], [8, 0, 0], [9, 3, 1], [10, 2, 0], [11, 5, 1], [12, 1, 0], [13, 4, 1], [14, 2, 0], [14, 3, 1]];
const LT_V = 0.74;
function ltHand(grep) {
  return figur('lt-hand' + grep, 34, 50, (y) => {
    const v = '#f2ecf4', r = ramp(v), a = '#6c4cb4', s = ramp(a);
    poly(y, [[11, 28], [22, 28], [27, 49], [9, 49]], s.base); poly(y, [[11, 28], [14, 28], [13, 49], [9, 49]], s.hi); poly(y, [[19, 28], [22, 28], [27, 49], [22, 49]], s.lo);
    R(y, 10, 27, 13, 4, '#f0b83c'); R(y, 10, 27, 13, 1, '#ffe69c'); R(y, 20, 28, 3, 3, '#b87434'); R(y, 11, 38, 14, 1, '#4ce0dc');
    // tummen, handryggen, fingrarna
    if (grep) { klot(y, 24.5, 17, 3.5, 4.5, v); } else { klot(y, 26, 14, 2.5, 5, v); klot(y, 24, 18, 3.5, 4, v); }
    klot(y, 16, 20, 8.5, 8.5, v, false); R(y, 11, 22, 11, 6, r.base); R(y, 19, 22, 3, 6, r.lo);
    for (let i = 0; i < 4; i++) { const h = grep ? 6 : [9, 12, 12, 9][i], X = 7.5 + i * 4.4, Y = 15 - h + (grep ? 3 : 0); cyl(y, Math.round(X), Y + 1, 4, h + 1, v); R(y, Math.round(X) + 1, Y, 2, 1, r.hi); if (i) R(y, Math.round(X) - 0, Y + 2, 1, h, r.lo); if (!grep) R(y, Math.round(X) + 1, Y + 5, 2, 1, r.lo); }
    ell(y, 16, 21, 3.4, 3.4, '#3c2c64'); ell(y, 16, 21, 2.4, 2.4, '#4ce0dc'); P(y, 15, 20, '#ffffff');
  });
}
const ltKula = (i, r) => figur('lt-kula' + i + '-' + r, r * 2 + 4, r * 2 + 4, (y) => { const c = LT_F[i], q = ramp(c); klot(y, r + 2, r + 2, r, r, c); if (r > 3) { ell(y, r + 2, r + 2, r * 0.45, r * 0.45, q.ljus); R(y, r - 1, r - 1, 2, 1, '#ffffff'); } });
function taktsabel(x, t) {
  const W = 192, H = 108, L = 8, f = mod(t, L) / L, slag = f * 16, puls = 1 - mod(slag, 1);
  x.drawImage(fast('lt-bak', W, H, (y) => {
    toning(y, 0, 0, W, 72, ['#0c1236', '#161c50', '#2a2a70', '#50388c', '#8a4c9c', '#d0709c']);
    for (let i = 0; i < 34; i++) P(y, hash(i, 3) * W, hash(i, 4) * 40, i % 4 ? '#8c94d0' : '#ffffff');
    ell(y, 96, 40, 27, 27, '#3a3080'); klot(y, 96, 40, 25, 25, '#f0d8d4', false); for (const [a, b, r] of [[86, 34, 4], [104, 30, 3], [100, 48, 5], [88, 52, 2.4], [112, 42, 2]]) { ell(y, a, b, r, r * 0.8, '#d4b0c0'); ell(y, a + 0.6, b + 0.7, r * 0.8, r * 0.6, '#e4c4c8'); }
    const berg = (p, l, m) => { poly(y, p, m); for (let i = 1; i + 1 < p.length - 1; i += 2) poly(y, [p[i], p[i + 1], [p[i][0] + (p[i + 1][0] - p[i][0]) * 0.2 - 4, p[i + 1][1] + 2], [(p[i - 1][0] + p[i][0]) / 2, (p[i - 1][1] + p[i][1]) / 2 + 3]], l); };
    berg([[-2, 74], [18, 40], [34, 56], [52, 46], [74, 66], [96, 70], [122, 64], [142, 42], [160, 56], [178, 36], [196, 58], [196, 74]], '#5c4c98', '#463a80');
    berg([[-2, 80], [8, 60], [30, 70], [46, 64], [80, 74], [112, 74], [148, 62], [170, 70], [186, 58], [196, 68], [196, 80]], '#382c6c', '#2c2258');
    // läktarna i mörker
    R(y, 0, 74, W, H - 74, '#181238'); for (let k = 0; k < 4; k++) ell(y, 96, 150 + k * 6, 170, 78, ['#241a4c', '#201644', '#1c143e', '#181036'][k]);
    // högtalartorn i två hörn
    for (const a of [2, 172]) { lada(y, a, 34, 18, 48, 3, '#4c3c78'); for (const b of [47, 61, 74]) { ell(y, a + 9, b, 6, 6, '#241a44'); ell(y, a + 9, b, 4.4, 4.4, '#6c5ca0'); ell(y, a + 9, b + 0.6, 2, 2, '#241a44'); P(y, a + 6, b - 3, '#b0a0dc'); } }
  }), 0, 0);
  // högtalarna slår i takt och publiken vajar med lysstavar
  for (const a of [11, 181]) for (const b of [47, 61, 74]) if (puls > 0.55) ell(x, a, b, 3, 3, LT_F[(Math.floor(slag) + (b & 1) * 2) % 6]);
  for (let r = 0; r < 3; r++) for (let i = 0; i < 17; i++) {
    const X = i * 12 - 4 + (r % 2) * 6, h = Math.abs(Math.sin((slag + (i % 2) * 0.5) * Math.PI)) * 2, Y = 77 + r * 6 - h + Math.abs(i - 8) * -0.3, c = ['#40307a', '#34266a', '#281c58'][r], sv = Math.sin(slag * Math.PI + i) * 3;
    ell(x, X, Y, 2.6, 2.8, c); R(x, X - 4, Y + 3, 8, 6, c); if ((i + r) % 2) { linje(x, X + 3, Y + 3, X + 3 + sv * 0.6, Y - 2, c); linje(x, X + 3 + sv * 0.6, Y - 3, X + 3 + sv, Y - 7, LT_F[(i * 5 + r) % 6]); }
  }
  // strålarna: sken, färg och vit kärna; ljusast när en ton just tagits
  const traff = LT_F.map(() => 0); for (const [s, i] of LT_NOT) { const d = mod(slag - s, 16); if (d < 1) traff[i] = Math.max(traff[i], 1 - d); }
  for (let i = 0; i < 6; i++) for (let j = 0; j < 98; j++) {
    const v = (j + 6) / (LT_BAS(i)[1] + 6); if (v > 1) break; const X = Math.round(ltPunkt(i, v)[0]), b = traff[i] > 0.3 ? 3 : 1;
    x.globalAlpha = 0.16 + traff[i] * 0.22; x.fillStyle = LT_F[i]; x.fillRect(X - b - 1, j, b * 2 + 3, 1); x.globalAlpha = 1; x.fillRect(X - (b >> 1), j, b === 3 ? 3 : 2, 1); if (b === 3) { x.fillStyle = '#ffffff'; x.fillRect(X, j, 1, 1); }
  }
  // mållinjen: en liten ring på varje stråle
  for (let i = 0; i < 6; i++) { const [a, b] = ltPunkt(i, LT_V); for (const [dx, dy] of [[-5, -1], [-5, 0], [5, -1], [5, 0], [-4, 2], [4, 2], [-4, -3], [4, -3]]) R(x, a + dx, b + dy, 1, 1, '#ffffff'); }
  // kulorna
  for (const [s, i] of LT_NOT) { const d = mod(s - slag, 16); if (d > 3.2) continue; const v = LT_V * Math.pow(1 - d / 3.2, 1.25), [a, b] = ltPunkt(i, v), r = 2 + Math.round((v / LT_V) * 4); if (v < 0.04) continue; x.drawImage(ltKula(i, r), Math.round(a - r - 2), Math.round(b - r - 2)); }
  // harpans fot i elfenben och guld
  x.drawImage(fast('lt-harpa', W, 26, (y) => {
    const g = ramp('#e0a83c'), e = ramp('#e8dce4');
    for (let i = 0; i < 124; i++) { const u = (i - 61.5) / 62, a = Math.round(17 - u * u * 9), h = 14; R(y, 34 + i, a - 2, 1, h, e.base); R(y, 34 + i, a - 2, 1, 2, e.ljus); R(y, 34 + i, a, 1, 1, e.lo); R(y, 34 + i, a + 5, 1, 2, g.base); R(y, 34 + i, a + 5, 1, 1, g.ljus); R(y, 34 + i, a + 8, 1, 9, u > 0.6 ? e.dk : e.lo); }
    for (const a of [33, 159]) { klot(y, a, 9, 6, 6, '#e0a83c'); klot(y, a, 9, 2.4, 2.4, '#8c5cc8'); }
    for (let i = 0; i < 6; i++) { const [a, b] = LT_BAS(i); ell(y, a, b - 82, 5, 2.4, g.dk); ell(y, a, b - 82.5, 4, 1.7, LT_F[i]); R(y, a - 1, b - 84, 2, 1, '#ffffff'); }
  }), 0, 82);
  // gnistor och ringar vid träff
  for (const [s, i] of LT_NOT) { const d = mod(slag - s, 16); if (d > 0.9) continue; const [a, b] = ltPunkt(i, LT_V), r = 5 + d * 13; for (let k = 0; k < 12; k++) { const v = (k / 12) * TAU, q = k % 2 ? r : r * 0.7; R(x, a + Math.cos(v) * q, b + Math.sin(v) * q * 0.8, d < 0.4 ? 2 : 1, d < 0.4 ? 2 : 1, k % 3 ? LT_F[i] : '#ffffff'); } }
  // händerna glider till nästa ton
  for (const h of [0, 1]) {
    const L2 = LT_NOT.filter((n) => n[2] === h); let i0 = L2[L2.length - 1], i1 = L2[0]; for (let k = 0; k < L2.length; k++) if (L2[k][0] <= slag) { i0 = L2[k]; i1 = L2[(k + 1) % L2.length]; }
    const d = mod(slag - i0[0], 16), g = Math.max(0.01, mod(i1[0] - i0[0], 16)), p = Math.max(0, Math.min(1, (d / g - 0.25) / 0.6)), e = p * p * (3 - 2 * p), A = ltPunkt(i0[1], LT_V), B = ltPunkt(i1[1], LT_V);
    const X = A[0] + (B[0] - A[0]) * e, Y = A[1] + (B[1] - A[1]) * e - Math.sin(p * Math.PI) * 5 + (d < 0.3 ? 2 : 0), s = ltHand(d < 0.45 ? 1 : 0);
    if (h) speglad(x, s, X - 17, Y - 6); else x.drawImage(s, Math.round(X - 16), Math.round(Y - 6));
  }
  { const n = Math.max(TW($t('KOMBO')), 18) + 8; R(x, 8, 2, n, 21, '#1c1648'); R(x, 9, 1, n - 2, 23, '#1c1648'); R(x, 9, 1, n - 2, 1, '#6c5cb8'); R(x, 142, 2, 42, 16, '#1c1648'); R(x, 143, 1, 40, 18, '#1c1648'); R(x, 143, 1, 40, 1, '#6c5cb8'); }
  T(x, $t('KOMBO'), 12, 5, '#c4b8f4'); TK(x, String(120 + Math.floor(slag / 2)), 12, 12, puls > 0.7 ? '#ffffff' : '#f4ec5c', '#241a4c', BIG);
  const po = '41 ' + String(200 + Math.floor(slag) * 40), pw = TW(po, BIG); TK(x, po, 163 - pw / 2, 6, '#ffffff', '#241a4c', BIG);
}

// ---------- 2021 TURBO TOUR 5 ----------
// Höst i bergen: en rundad turkos kupé med kanot på taket sladdar genom kurvorna runt en sjö.
const TT_HOR = 48;
function ttTrad(typ, s) {
  const h = [6, 9, 13, 19, 27, 38, 52][s], w = Math.round(h * 0.72) + 4;
  return figur('tt-trad' + typ + s, w, h + 4, (y) => {
    const m = w / 2;
    if (typ === 0) { const n = s < 2 ? 2 : s < 4 ? 3 : 4; cyl(y, Math.round(m - h * 0.05), h * 0.8, Math.max(1, Math.round(h * 0.1)), h * 0.2 + 2, '#7a5040'); const r = ramp('#3c7c5c'); for (let k = n - 1; k >= 0; k--) { const a = 2 + (h * 0.8 * k) / n * 0.86, b = a + h * 0.36, bw = (h * 0.34 * (k + 1.4)) / (n + 0.4); poly(y, [[m, a], [m + bw, b], [m - bw, b]], r.base); poly(y, [[m, a], [m - bw * 0.15, b], [m - bw, b]], r.hi); poly(y, [[m + bw * 0.3, a + h * 0.14], [m + bw, b], [m + bw * 0.3, b]], r.lo); R(y, m - bw + 1, b - 1, bw * 2 - 2, 1, r.dk); } }
    else { const c = ['', '#f0a030', '#e06038', '#f4cc50'][typ]; cyl(y, Math.round(m - h * 0.05), h * 0.55, Math.max(1, Math.round(h * 0.11)), h * 0.45 + 2, typ === 3 ? '#ece4e0' : '#7a5040'); klot(y, m, h * 0.36 + 2, w * 0.4, h * 0.34, c); if (s > 1) { klot(y, m - w * 0.2, h * 0.48 + 1, w * 0.24, h * 0.17, c); klot(y, m + w * 0.18, h * 0.5 + 1, w * 0.25, h * 0.16, ramp(c).lo.slice(0, 7)); klot(y, m - w * 0.1, h * 0.22 + 2, w * 0.22, h * 0.16, ramp(c).hi); } }
  });
}
// bilen bakifrån; v = 0–4 hur mycket av högra sidan som syns
function ttBil(v) {
  return figur('tt-bil' + v, 80, 50, (y) => {
    const c = '#28b4a8', r = ramp(c), g = ramp('#f6e8cc'), S = v * 4, a = 8 + (4 - v), b = 48, o = ramp('#f08438');
    // hjul
    for (const X of [a + 2, a + b - 11]) { R(y, X, 36, 9, 11, '#2c2438'); R(y, X, 36, 3, 11, '#4a4058'); R(y, X + 7, 36, 2, 11, '#1e182c'); }
    if (S > 3) { ell(y, a + b + S - 3, 38, 2 + v * 0.7, 6.5, '#2c2438'); ell(y, a + b + S - 3, 38, 1 + v * 0.4, 4, '#c8c0d0'); }
    // sidan
    if (S) { poly(y, [[a + b - 2, 24], [a + b + S * 0.8, 22], [a + b + S, 28], [a + b + S, 36], [a + b - 2, 42]], r.lo); poly(y, [[a + b - 4, 24], [a + b + S * 0.8, 22], [a + b + S * 0.8, 24], [a + b - 4, 26]], r.base); poly(y, [[a + b - 11, 13], [a + b - 7 + S * 0.7, 14], [a + b + S * 0.75, 22], [a + b - 4, 24]], g.lo); poly(y, [[a + b - 9, 15], [a + b - 8 + S * 0.7, 15.5], [a + b - 2 + S * 0.7, 21.5], [a + b - 4, 23]], '#3c5474'); }
    // taket och bakrutan
    poly(y, [[a + 11, 10], [a + b - 11, 10], [a + b - 3, 25], [a + 3, 25]], g.base); R(y, a + 12, 10, b - 24, 2, g.ljus); poly(y, [[a + 11, 10], [a + 13, 10], [a + 6, 25], [a + 3, 25]], g.hi);
    poly(y, [[a + 13, 14], [a + b - 13, 14], [a + b - 7, 24], [a + 7, 24]], '#34486c'); poly(y, [[a + 13, 14], [a + 25, 14], [a + 18, 24], [a + 7, 24]], '#6c8cb0'); poly(y, [[a + 28, 14], [a + 31, 14], [a + 25, 24], [a + 21, 24]], '#5474a0');
    // rundad bakdel
    for (let j = 23; j < 42; j++) { const q = (j - 23) / 19, k = Math.round(3 * Math.pow(Math.abs(q - 0.45) / 0.55, 3) + (j < 25 ? 2 : 0)); R(y, a + k, j, b - 2 * k, 1, j < 25 ? r.ljus : j < 29 ? r.hi : j < 35 ? r.base : j < 39 ? r.lo : r.dk); R(y, a + b - k - 3, j, 3, 1, r.lo); }
    R(y, a + 4, 22, b - 8, 2, r.hi); R(y, a + 4, 24, b - 8, 1, r.dk);   // spoilerläppen
    R(y, a + 20, 25, 8, 8, g.base); R(y, a + 20, 25, 8, 1, g.ljus);   // racerranden
    for (const X of [a + 8, a + b - 8]) { ell(y, X, 31, 4.5, 4.5, g.hi); ell(y, X, 31, 3.5, 3.5, '#d8344c'); ell(y, X - 0.8, 30, 1.6, 1.4, '#ff9c8c'); }
    R(y, a + 17, 34, 14, 5, '#fbf4e4'); R(y, a + 17, 38, 14, 1, '#b8a8b0');
    R(y, a + 2, 40, b - 4, 2, '#d8d0dc'); R(y, a + 2, 41, b - 4, 1, '#8c809c'); for (const X of [a + 13, a + 32]) { R(y, X, 42, 4, 2, '#c8c0d0'); R(y, X + 1, 43, 2, 1, '#2c2438'); }
    // kanoten på taket
    R(y, a + 14, 8, 2, 2, '#4a3a4c'); R(y, a + b - 16, 8, 2, 2, '#4a3a4c'); ell(y, a + 24 + v, 6, 13, 4, o.base); ell(y, a + 21 + v, 4.6, 9, 2, o.hi); R(y, a + 17 + v, 3, 7, 1, o.ljus); ell(y, a + 27 + v, 8.4, 9, 1.4, o.lo); R(y, a + 23 + v, 2, 1, 8, o.dk);
  });
}
function forsa(x, t) {
  const W = 192, H = 108, L = 6, f = mod(t, L) / L, sv = Math.sin(f * TAU), kurva = sv * 46, mitt = 96 - Math.cos(f * TAU) * 5;
  x.drawImage(fast('tt-himmel', W, TT_HOR + 2, (y) => { toning(y, 0, 0, W, TT_HOR + 2, ['#5c9cdc', '#84bce8', '#b0d8ec', '#e4ecdc', '#fce4c0']); ell(y, 62, 13, 7, 7, '#fff4cc'); ell(y, 62, 13, 5, 5, '#fffdf0'); moln(y, 78, 20, [[0, 0, 5], [9, 0, 8], [19, 0, 4]], '#ffffff', '#eef0f4', '#c4d0e4'); moln(y, 158, 13, [[0, 0, 7], [-10, 0, 4], [10, 0, 5]], '#ffffff', '#eef0f4', '#c4d0e4'); }), 0, 0);
  x.drawImage(fast('tt-berg', 260, 46, (y) => {
    const topp = (a, h, w, c) => { const r = ramp(c), b = 44; poly(y, [[a - w, b], [a, b - h], [a + w, b]], r.base); poly(y, [[a, b - h], [a + w, b], [a + w * 0.12, b], [a + w * 0.2, b - h * 0.5]], r.lo); poly(y, [[a - w * 0.34, b - h * 0.66], [a, b - h], [a + w * 0.34, b - h * 0.66], [a + w * 0.16, b - h * 0.72], [a + w * 0.04, b - h * 0.58], [a - w * 0.12, b - h * 0.7]], '#fbf8f4'); poly(y, [[a, b - h], [a + w * 0.34, b - h * 0.66], [a + w * 0.16, b - h * 0.72], [a + w * 0.08, b - h * 0.64]], '#c8cce4'); };
    topp(30, 26, 40, '#90a0c8'); topp(214, 30, 48, '#90a0c8'); topp(86, 38, 48, '#7c8cbc'); topp(150, 30, 44, '#8494c0');
    for (const [c, a0, h, p] of [['#c89058', 33, 6, 21], ['#e0a04c', 38, 4, 13]]) { const r = ramp(c); for (let i = 0; i < 260; i++) { const Y = a0 - Math.round(Math.sin(i / p) * h * 0.6 + Math.sin(i / 7) * 1.2); R(y, i, Y, 1, 46 - Y, c); R(y, i, Y, 1, 1, r.hi); } for (let i = 4; i < 260; i += 7) { const Y = a0 - Math.sin(i / p) * h * 0.6; const q = ramp(['#3c7c5c', '#d8683c', '#e8a83c', '#c85c3c', '#e8a83c'][i % 5]), n = 3 + (i % 3), a = i + ((i * 7) % 5); ell(y, a, Y - 1, n * 0.8, n, q.base); ell(y, a + 1, Y + n * 0.3, n * 0.6, n * 0.6, q.lo); ell(y, a - 1, Y - n * 0.45, n * 0.45, n * 0.4, q.hi); } }
  }), Math.round(-34 - sv * 22), TT_HOR - 44);
  // marken, sjön och vägen, rad för rad med sann perspektivdjup
  const D = (j) => 60 / (j - TT_HOR + 1.2), mx = (d) => { const n = Math.max(0, 1 - (1.02 / d) * 1); return mitt + kurva * n * n * 1.5; }, far = f * 72;
  for (let j = TT_HOR; j < H; j++) {
    const d = D(j), k = 1 / d, w = 74 * k, m = mx(d), z = mod(d * 2 + far, 4) < 2, l = Math.round(m - w), r = Math.round(m + w), kb = Math.max(1, Math.round(w * 0.09));
    R(x, 0, j, W, 1, z ? '#d8a44c' : '#cc9444'); if (d > 1) R(x, r + w * 0.55, j, W, 1, z ? '#58a8c4' : '#50a0c0');
    R(x, r + w * 0.45, j, Math.max(1, w * 0.14), 1, '#f4e0b0');
    R(x, l - kb * 2, j, r - l + kb * 4, 1, z ? '#b8784c' : '#ac6c48'); R(x, l, j, r - l, 1, z ? '#6c6884' : '#64607c'); R(x, l, j, kb, 1, mod(d * 4 + far * 2, 4) < 2 ? '#f8f0e4' : '#e86c44'); R(x, r - kb, j, kb, 1, mod(d * 4 + far * 2, 4) < 2 ? '#f8f0e4' : '#e86c44');
    if (z) R(x, m - kb * 0.35, j, Math.max(1, kb * 0.7), 1, '#f8e8b0');
    if (j < TT_HOR + 1) R(x, 0, j, W, 1, '#f8d890');
  }
  for (let i = 0; i < 12; i++) { const Y = TT_HOR + 3 + i * 3, X = mx(D(Y)) + 74 / D(Y) * 1.9 + hash(i, 5) * 60 + Math.sin(f * TAU * 2 + i) * 3; R(x, X, Y, 3 + (i >> 1), 1, '#a4dce4'); }
  // träd och kurvpilar, längst bort först
  const saker = []; for (let k = 0; k < 18; k++) { const d = mod(k * 2 - far, 36) * 0.5 + 0.86; saker.push([d, k]); } saker.sort((a, b) => b[0] - a[0]);
  for (const [d, k] of saker) {
    const Y = TT_HOR - 1.2 + 60 / d, sk = 1 / d, s = Math.min(6, Math.max(0, Math.round(Math.log2(sk * 60 / 6) * 2 * 0.98))), v = k % 3 !== 1, w = 74 * sk, X = mx(d) + (v ? -1 : 1) * w * (v ? 1.5 + hash(k, 2) * 0.9 : 1.28);
    if (d > 17.5) continue;
    if (v) { const b = ttTrad([0, 1, 2, 0, 3][k % 5], s); x.fillStyle = 'rgba(60,30,60,0.3)'; x.fillRect(Math.round(X - b.width * 0.3), Math.round(Y - 1), Math.round(b.width * 0.8), Math.max(1, s >> 1)); x.drawImage(b, Math.round(X - b.width / 2), Math.round(Y - b.height + 1)); }
    else { const h = Math.max(2, Math.round(20 * sk)), bw = Math.max(2, Math.round(16 * sk)); R(x, X - bw * 0.3, Y - h, Math.max(1, sk * 2), h, '#8c809c'); R(x, X + bw * 0.3, Y - h, Math.max(1, sk * 2), h, '#6c607c'); R(x, X - bw / 2, Y - h - bw * 0.3, bw, bw * 0.6, '#f0b030'); R(x, X - bw / 2, Y - h - bw * 0.3, bw, Math.max(1, sk), '#ffe08c'); if (bw > 6) for (let i = -2; i < 3; i++) for (const q of [0, 1]) P(x, X + Math.abs(i) * (kurva < 0 ? 1 : -1) + q * 4 - 2, Y - h + i, '#4a3454'); }
  }
  // bilen: sladd med rök och virvlande löv
  const v = Math.min(4, Math.round(Math.abs(sv) * 4.6)), bx = Math.round(96 - 38 - sv * 14), by = 56 + Math.round(Math.sin(t * 22) * 0.5), hor = kurva > 0;
  ell(x, bx + 38, 102, 32, 3.5, 'rgba(40,24,60,0.45)');
  for (let k = 0; k < 12; k++) { const p = mod(f * 9 + k / 12, 1), s = k % 2 ? 1 : -1, r = 2 + p * 7 * Math.abs(sv); if (Math.abs(sv) < 0.3) break; const X = bx + 38 + s * 21 - sv * p * 34, Y = 101 - p * 10; klot(x, X, Y, r, r * 0.8, p > 0.6 ? '#d8c8c4' : '#ece0d8', false); }
  if (hor) speglad(x, ttBil(v), bx - 4, by); else x.drawImage(ttBil(v), bx, by);
  T(x, '55', bx + (hor ? 40 + v : 36 - v) - TW('55') / 2, by + 34, '#4a3a5c');
  for (let k = 0; k < 14; k++) { const p = mod(f * 6 + k / 14, 1), X = bx + 38 + (hash(k, 1) - 0.5) * (50 + p * 150), Y = 100 - Math.sin(p * Math.PI) * (12 + hash(k, 2) * 34) + p * 6; R(x, X, Y, 2, Math.floor(t * 8 + k) % 2 ? 1 : 2, ['#f0a030', '#e06038', '#f4cc50'][k % 3]); }
  // hastighetsmätaren: en båge av staplar
  const fart = Math.round(148 - Math.abs(sv) * 34), hx = 170, hy = 92; ell(x, hx, hy, 18, 18, '#33285a');
  for (let i = 0; i < 15; i++) { const a = Math.PI * (0.8 + (i / 14) * 1.4), on = i / 14 < fart / 180, c = Math.cos(a), s = Math.sin(a); linje(x, hx + c * 13, hy + s * 13, hx + c * 16, hy + s * 16, on ? (i > 10 ? '#f08438' : '#5ce0c8') : '#6c6090'); }
  T(x, String(fart), hx - TW(String(fart), BIG) / 2, hy - 5, '#ffffff', BIG); T(x, $t('KM/H'), hx - TW($t('KM/H')) / 2, hy + 5, '#d4cce4');
  // etappens vimpelband överst och sladdpoängen
  R(x, 8, 6, 44, 3, '#443a6c'); R(x, 8, 6, 8 + f * 30, 3, '#5ce0c8'); R(x, 8, 6, 8 + f * 30, 1, '#c4fff0'); for (let i = 0; i < 4; i++) { R(x, 15 + i * 12, 4, 1, 7, '#ffffff'); } R(x, 14 + f * 30, 4, 5, 7, '#f08438'); R(x, 14 + f * 30, 4, 5, 1, '#ffc890');
  const as = Math.abs(sv); if (as > 0.35) { const s = $t('DRIFT!'), w = TW(s, BIG), p = '+' + Math.floor(mod(f * 2, 1) * 700) * 5; TK(x, s, 96 - w / 2, 8, '#fff0a0', '#a83c4c', BIG); TK(x, p, 96 - TW(p) / 2, 19, '#ffffff', '#4a3a6c', SMALL); }
}

export const GLIMTAR = [
  { id: 'tjuvarnashav', titel: $t('PIRATHAVET'), ar: 2018, studio: $t('ULTRA'), w: 192, h: 108, rita: tjuvarnasHav },
  { id: 'taktsabel', titel: $t('LASERTAKT'), ar: 2019, studio: $t('RHYTHM BOX'), w: 192, h: 108, rita: taktsabel },
  { id: 'forsa', titel: $t('TURBO TOUR 5'), ar: 2021, studio: $t('OPEN ROAD'), w: 192, h: 108, rita: forsa },
];
