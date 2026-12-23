// Spelglimtar, grupp C (omritade i 0.24.0). Samma format som BAS i ../glimtar.js. Verktygen finns i ../pix.js,
// och ritverktygen här nedanför används också av d.js.
import { BIG, R, P, T, TW, TK, mod, hash, toning, fast, ramp, klot, cyl, figur, speglad } from '../pix.js';
import { $t } from '../../core/i18n.js';

// ---------- egna ritverktyg ----------
export const PI2 = Math.PI * 2;
export const klamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const mjuk = (v) => { v = klamp(v); return v * v * (3 - 2 * v); };
// svängning som går jämnt upp i slingan: n hela varv på P sekunder
export const vag = (fas, P0, n = 1, o = 0) => Math.sin((fas / P0) * n * PI2 + o);
// fylld polygon med skarpa kanter (udda-jämn-regeln i pixelns mitt)
export function poly(x, pts, f) {
  let y0 = Infinity, y1 = -Infinity;
  for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
  y0 = Math.max(-2, Math.floor(y0)); y1 = Math.min(140, Math.ceil(y1)); x.fillStyle = f;
  for (let y = y0; y <= y1; y++) {
    const yc = y + 0.5, xs = [];
    for (let i = 0; i < pts.length; i++) {
      const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % pts.length];
      if ((ay <= yc) !== (by <= yc)) xs.push(ax + ((yc - ay) / (by - ay)) * (bx - ax));
    }
    xs.sort((a, b) => a - b);
    for (let i = 0; i + 1 < xs.length; i += 2) { const a = Math.round(xs[i]), b = Math.round(xs[i + 1]); if (b > a) x.fillRect(a, y, b - a, 1); }
  }
}
// platt ellips (skuggor, fläckar)
export function ellips(x, cx, cy, rx, ry, f) {
  for (let j = -Math.ceil(ry); j <= Math.ceil(ry); j++) { const q = 1 - (j * j) / (ry * ry + 0.4); if (q <= 0) continue; const w = Math.round(rx * Math.sqrt(q)); R(x, cx - w, cy + j, w * 2 + 1, 1, f); }
}
// streck med tjocklek b
export function streck(x, x0, y0, x1, y1, f, b = 1) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
  for (let i = 0; i <= n; i++) R(x, x0 + ((x1 - x0) * i) / n - (b - 1) / 2, y0 + ((y1 - y0) * i) / n - (b - 1) / 2, b, b, f);
}
// mjukt moln: skuggad undersida, vit kropp och ljus topp, platt botten
export function moln(x, cx, cy, s, [hi, bas, lo]) {
  const B = [[-9, 0, 4], [-3, -3, 6], [5, -2, 5], [11, 1, 3]];
  const bot = Math.round(cy + 3 * s);
  const lager = (dx, dy, k, f) => { for (const [a, b, r] of B) for (let j = -r * s; j <= r * s; j++) { const yy = Math.round(cy + (b + dy) * s + j); if (yy > bot) continue; const q = (r * s * k) ** 2 - j * j; if (q > 0) { const w = Math.sqrt(q); R(x, cx + (a + dx) * s - w, yy, w * 2, 1, f); } } };
  lager(0, 0, 1, lo); lager(-0.5, -1, 0.92, bas); lager(-1, -2, 0.66, hi);
}
// kulle- eller terrängkant: fn(i) ger överkanten, band = [[djup, färg], …] uppifrån
export function mark(x, W, H, fn, band) {
  for (let i = 0; i < W; i++) { const t = Math.round(fn(i)); for (let k = 0; k < band.length; k++) { const a = t + band[k][0], b = k + 1 < band.length ? t + band[k + 1][0] : H; R(x, i, a, 1, Math.min(b, H) - a, band[k][1]); } }
}
// lager som rullar sömlöst
export function rulla(x, c, fart, W, Y = 0) { for (let X = -mod(Math.round(fart), c.width); X < W; X += c.width) x.drawImage(c, X, Y); }
// lövkrona av flera klot
export function krona(x, cx, cy, r, f) {
  const R5 = ramp(f);
  klot(x, cx + r * 0.55, cy + r * 0.3, r * 0.72, r * 0.62, R5.lo, false); klot(x, cx - r * 0.6, cy + r * 0.25, r * 0.7, r * 0.62, f, false);
  klot(x, cx, cy - r * 0.2, r * 0.85, r * 0.8, f, false);
  for (const [a, b] of [[-0.5, -0.5], [-0.1, -0.75], [0.25, -0.3], [-0.75, 0.05], [0.0, 0.1]]) { R(x, cx + a * r, cy + b * r, Math.max(1, r * 0.3), 1, R5.hi); }
  for (const [a, b] of [[0.3, 0.45], [-0.45, 0.5], [0.7, 0.1]]) R(x, cx + a * r, cy + b * r, Math.max(1, r * 0.3), 1, R5.dk);
}
// ljus yta (ansikten, ögon) med bara en smal varm skugga nere till höger
export function platt(x, cx, cy, rx, ry, f, sk) { for (let j = Math.floor(cy - ry); j <= cy + ry; j++) for (let i = Math.floor(cx - rx); i <= cx + rx; i++) { const u = (i + 0.5 - cx) / rx, v = (j + 0.5 - cy) / ry; if (u * u + v * v < 1) P(x, i, j, (u + 0.16) ** 2 + (v + 0.2) ** 2 > 1 ? sk : f); } }
// text med kontur, sparad per sträng (konturen är dyr att rita om varje bildruta)
export const skylt = (x, s, X, Y, f, k, F = BIG, K = 1) => x.drawImage(fast(['c-skylt', s, f, k, F === BIG, K].join('|'), TW(s, F, K) + 4, 12 * K + 4, (y) => TK(y, s, 2, 2, f, k, F, K)), Math.round(X) - 2, Math.round(Y) - 2);
export const stjarna = (x, X, Y, f, r = 1) => { R(x, X - r, Y, r * 2 + 1, 1, f); R(x, X, Y - r, 1, r * 2 + 1, f); };

// ---------- 1999 TURBOTAXI ----------
// Kustvägen till fiskeläget: den mintgröna turbotaxin svänger mellan havet och trähusen, och flamingon vinkar in den.
const TT = { W: 160, H: 120, VPY: 48, F: 66, KAM: 1.75, L: 48, P: 8 };
const TT_HUS = [[2, 5, '#c8483c'], [10, 5, '#f0c050'], [17, 4.6, '#f2ece0'], [26, 5.4, '#5a9ac8'], [34, 4.6, '#c8483c'], [41, 4.8, '#e88a5a']];
function ttBak(y) {
  const W = 200;
  toning(y, 0, 0, W, 50, ['#3a86dc', '#5aa8ec', '#8accf4', '#c4e8f4', '#fcecc8']);
  moln(y, 34, 16, 1, ['#ffffff', '#f4f8fc', '#c4dcf0']); moln(y, 128, 9, 0.8, ['#ffffff', '#f4f8fc', '#c4dcf0']); moln(y, 172, 24, 0.7, ['#ffffff', '#f8f4ec', '#d8dce8']);
  // fjällen: blå rygg med snö på den sida som ligger mot ljuset
  const topp = (cx, h, b, f, m) => { for (let j = 0; j < h; j++) { const w = (j / h) * b, k = Math.sin(j * 1.7) * 1.2; R(y, cx - w, 46 - h + j, w + k, 1, j < h * 0.38 + Math.sin(j * 2.2) ? '#ffffff' : f); R(y, cx + k, 46 - h + j, w - k, 1, j < h * 0.3 ? '#c0d4ec' : m); } };
  topp(176, 24, 26, '#8aa8d0', '#6c8abc'); topp(146, 30, 30, '#7c9cc8', '#6080b4'); topp(118, 19, 22, '#8aa8d0', '#6c8abc');
  mark(y, W, 50, (i) => (i < 92 ? 60 : 43 - Math.min(1, (i - 92) / 20) * (3 + Math.sin(i / 7) * 1.5 + Math.sin(i / 3)) + 3), [[0, '#6aa87c'], [1, '#4c8c6c']]);
  // havet, en ö med fyr
  R(y, 0, 45, 108, 5, '#3c8ccc'); R(y, 0, 45, 104, 1, '#a4dcf0');
  mark(y, 34, 48, (i) => 47 - Math.sin((i / 34) * Math.PI) * 5, [[0, '#7ab87c'], [1, '#5a7c74']]);
  R(y, 15, 24, 6, 18, '#f4f0e4'); R(y, 15, 24, 2, 18, '#ffffff'); R(y, 19, 24, 2, 18, '#c8c0c8'); for (const j of [27, 34]) { R(y, 15, j, 6, 3, '#d84a40'); R(y, 19, j, 2, 3, '#a02c3c'); }
  R(y, 14, 23, 8, 1, '#4a3a58'); R(y, 16, 19, 4, 4, '#ffe890'); R(y, 15, 17, 6, 2, '#d84a40'); R(y, 17, 16, 2, 1, '#a02c3c'); R(y, 23, 39, 7, 4, '#c8483c'); R(y, 22, 37, 9, 2, '#5a3a4c'); P(y, 25, 41, '#ffe890');
}
const TAXI = '#30b8a0';
function ttTaxi(lut) {
  return figur('tt-taxi' + lut, 56, 50, (y) => {
    const r = ramp(TAXI), c = 27, k = lut * 2, tak = ramp('#fcecc8');
    // hjul
    for (const s of [-1, 1]) { R(y, c + s * 17 - 4, 37, 9, 11, '#2c2438'); R(y, c + s * 17 - 4, 38, 2, 8, '#4a4058'); for (let j = 39; j < 47; j += 2) R(y, c + s * 17 - 1, j, 4, 1, '#1e1828'); }
    // kupén: rundat gräddvitt tak och stor bakruta
    poly(y, [[c - 13 + k, 14], [c + 14 + k, 14], [c + 19, 27], [c - 18, 27]], r.base);
    R(y, c - 12 + k, 10, 25, 1, tak.ljus); R(y, c - 14 + k, 11, 29, 2, tak.hi); R(y, c - 15 + k, 13, 31, 2, tak.base); R(y, c - 15 + k, 15, 31, 1, tak.lo);
    poly(y, [[c - 11 + k, 16], [c + 12 + k, 16], [c + 15, 26], [c - 14, 26]], '#2c4870');
    poly(y, [[c - 11 + k, 16], [c - 2 + k, 16], [c - 8, 26], [c - 14, 26]], '#4a7ca4'); poly(y, [[c + 3 + k, 16], [c + 6 + k, 16], [c + 1, 26], [c - 2, 26]], '#4a7ca4');
    // passageraren (en björn med mössa) och föraren
    klot(y, c + 8, 23, 4, 4.4, '#8a5a3c'); R(y, c + 5, 18, 7, 2, '#e8503c'); R(y, c + 8, 16, 2, 2, '#fcecc8');
    klot(y, c - 6, 23.5, 3.4, 4, '#3c2c48'); R(y, c - 10, 20, 8, 1, '#f0c050');
    // karossen: rund baklucka
    for (let j = 0; j < 15; j++) { const w = j < 2 ? 19 + j : j > 12 ? 21 : 22; R(y, c - w, 26 + j, w * 2 + 1, 1, j === 0 ? r.ljus : j < 3 ? r.hi : j < 9 ? r.base : j < 12 ? r.lo : r.dk); R(y, c + w - 3, 27 + j, 4, 1, j < 8 ? r.lo : r.dk); R(y, c - w, 27 + j, 2, 1, r.hi); }
    R(y, c - 22, 33, 45, 2, tak.base); R(y, c - 22, 34, 45, 1, tak.lo); R(y, c + 18, 33, 4, 2, tak.lo);
    for (const s of [-1, 1]) { klot(y, c + 0.5 + s * 17, 31.5, 3.6, 3.6, '#f04838'); P(y, c + s * 17 - 1, 30, '#fff0d8'); }
    R(y, c - 6, 35, 13, 5, '#fff8ec'); for (let i = 0; i < 4; i++) R(y, c - 4 + i * 3, 36, 2, 3, '#4a4a78');
    R(y, c - 23, 40, 47, 3, '#c4c8d8'); R(y, c - 23, 40, 47, 1, '#fff8ec'); R(y, c - 23, 42, 47, 1, '#807c98');
    for (const s of [-1, 1]) { R(y, c + s * 9 - 2, 43, 5, 4, '#807c98'); R(y, c + s * 9 - 1, 44, 3, 2, '#2c2438'); }
    // skylten
    const s = $t('TAXI'), w = Math.min(34, TW(s) + 5); R(y, c - (w >> 1) + k, 1, w, 9, '#f08a30'); R(y, c - (w >> 1) + 1 + k, 2, w - 2, 7, '#fff0a0'); T(y, s, c - (TW(s) >> 1) + k, 3, '#4a2c48');
  });
}
// flamingon med hatt och väska, u = punkter per meter
const ttFlamingo = (u, vink) => figur('tt-flam' + u + '-' + vink, Math.ceil(u * 1.5) + 8, Math.ceil(u * 2.4) + 6, (y) => {
  const m = Math.round(u * 0.75) + 3, b = Math.ceil(u * 2.4) + 4, S = (v) => v * u, tj = Math.max(1, Math.round(u * 0.09)), F = '#f47ca4';
  streck(y, m, b - S(0.9), m, b - 1, '#d85a80', tj); streck(y, m + S(0.2), b - S(0.9), m + S(0.2), b - 1, '#b84470', tj);
  klot(y, m + 0.5, b - S(1.1), Math.max(1.5, S(0.42)), Math.max(1.3, S(0.32)), F);
  streck(y, m - S(0.3), b - S(1.2), m - S(0.42), b - S(1.65), F, tj + 1); streck(y, m - S(0.42), b - S(1.65), m - S(0.22), b - S(1.95), F, tj + 1);
  klot(y, m - S(0.18) + 0.5, b - S(1.98), Math.max(1.2, S(0.17)), Math.max(1.2, S(0.16)), F); R(y, m - S(0.5), b - S(1.95), Math.max(1, S(0.24)), Math.max(1, S(0.1)), '#3a2c48');
  R(y, m - S(0.45), b - S(2.14), Math.max(2, S(0.55)), Math.max(1, S(0.07)), '#fcecc8'); R(y, m - S(0.32), b - S(2.3), Math.max(1, S(0.3)), Math.max(1, S(0.16)), '#fcecc8');
  streck(y, m + S(0.2), b - S(1.2), m + S(0.62), b - S(vink ? 1.75 : 1.35), '#d85a80', tj + 1);
  R(y, m + S(0.4), b - S(0.4), Math.max(2, S(0.5)), Math.max(1, S(0.4)), '#a8643c');
});
const ttTrad = (r) => figur('tt-trad' + r, r * 2 + 6, r * 3 + 6, (y) => { cyl(y, r + 3 - Math.max(1, r / 7), r * 2, Math.max(2, Math.round(r / 3.4)), r + 5, '#8a5a40'); krona(y, r + 3, r + 2, r, '#4ca45c'); });
function turbotaxi(x, t) {
  const { W, H, VPY, F, KAM, L } = TT, fas = mod(t, TT.P), kam = fas * 6, cur = vag(fas, 8, 1), turbo = fas > 3.2 && fas < 6.4;
  x.drawImage(fast('tt-bak', 200, 50, ttBak), Math.round(-20 - vag(fas, 8, 1, -1.57) * 14), 0);
  const mitt = (z) => 80 + cur * z * 0.85, px = (X, z) => mitt(z) + (X * F) / z, py = (Y, z) => VPY + ((KAM - Y) * F) / z;
  // vatten, kaj, väg och gräs rad för rad
  for (let y = VPY; y < H; y++) {
    const z = (KAM * F) / (y + 0.6 - VPY), zw = z + kam, s = F / z, m = mitt(z), d = klamp((y - VPY) / 60);
    const a = Math.round(m - 6.6 * s), b = Math.round(m - 4.4 * s), c = Math.round(m + 4.4 * s);
    R(x, 0, y, a, 1, d < 0.12 ? '#5cb4dc' : d < 0.4 ? '#3c94cc' : '#2c78b8');
    R(x, a, y, b - a, 1, mod(zw, 2) < 0.14 ? '#b09c98' : '#dccab4'); R(x, a, y, Math.max(1, 0.3 * s), 1, '#f8ecd4');
    R(x, c, y, W - c, 1, mod(zw, 8) < 4 ? '#70b85c' : '#64ac58');
    R(x, c, y, Math.max(1, 1.1 * s), 1, '#e4cc98');
    R(x, b, y, c - b, 1, mod(zw, 6) < 3 ? '#6c6880' : '#646078');
    R(x, b + 0.25 * s, y, Math.max(1, 0.16 * s), 1, '#fcecc8'); R(x, c - 0.4 * s, y, Math.max(1, 0.16 * s), 1, '#fcecc8');
    if (mod(zw, 4) < 2) R(x, m - 0.08 * s, y, Math.max(1, 0.17 * s), 1, '#fcecc8');
  }
  for (let i = 0; i < 16; i++) { const z = mod(i * 7.3 - kam, 24) + 3, X = px(-8 - mod(i * 3.7, 14), z), l = Math.min(12, 30 / z); if (X > -l) R(x, X, py(0, z), l, 1, i % 3 ? '#78c4e4' : '#c8f0f4'); }
  // sakerna längs vägen, längst bort först
  const ting = [], lagg = (z0, o) => { for (let z = mod(z0 - kam, L) - (o.l || 0); z < 62; z += L) if (z > (o.l ? 1 - o.l : 1.4)) ting.push({ ...o, z }); };
  TT_HUS.forEach(([z, l, f]) => lagg(z + l, { typ: 0, l, f })); for (let i = 0; i < 6; i++) { lagg(i * 8 + 1, { typ: 1, i }); lagg(i * 8 + 5, { typ: 2 }); } lagg(8, { typ: 3 }); lagg(20, { typ: 4 }); lagg(44, { typ: 4 });
  ting.sort((a, b) => b.z - a.z);
  for (const o of ting) {
    const z = Math.max(o.z, 1.05), s = F / z;
    if (o.typ === 0) {
      const r = ramp(o.f), z2 = o.z + o.l, A = 7, B = 11.6, h = 3, n = 5, q = (X, Y, zz) => [px(X, zz), py(Y, zz)], T5 = '#6a4860', M = (A + B) / 2;
      poly(x, [q(A, 0, z), q(A, h, z), q(A, h, z2), q(A, 0, z2)], r.hi);
      poly(x, [q(A, 0, z), q(A, h, z), q(M, n, z), q(B, h, z), q(B, 0, z)], r.base); 
      if (o.z < 36) for (let k = 0; k < 2; k++) { const za = o.z + o.l * (0.16 + k * 0.42), zb = za + o.l * 0.26; if (za < 1.05) continue; poly(x, [q(A, 2.4, za), q(A, 2.4, zb), q(A, 1, zb), q(A, 1, za)], '#fff8ec'); poly(x, [q(A, 2.2, za + 0.2), q(A, 2.2, zb - 0.2), q(A, 1.2, zb - 0.2), q(A, 1.2, za + 0.2)], '#4a6c98'); }
      if (o.z > 1.05 && o.z < 36) { for (const X of [8.1, 9.9]) { const [a, b] = q(X, 2.4, z); R(x, a - 0.12 * s, b - 0.12 * s, 0.94 * s, 1.24 * s, '#fff8ec'); R(x, a, b, 0.7 * s, s, '#4a6c98'); R(x, a, b, 0.7 * s, 0.3 * s, '#8cc0dc'); } R(x, ...q(A, h, z), 0.2 * s, h * s, '#fff8ec'); R(x, px(A, z), py(0.35, z), 4.6 * s, 0.35 * s, r.dk); }
      poly(x, [q(A - 0.4, h - 0.2, z), q(M, n + 0.2, z), q(M, n + 0.2, z2), q(A - 0.4, h - 0.2, z2)], T5);
      if (o.z > 36) continue;
      poly(x, [q(A - 0.4, h - 0.2, z), q(A - 0.1, h + 0.12, z), q(A - 0.1, h + 0.12, z2), q(A - 0.4, h - 0.2, z2)], '#fff8ec');
      poly(x, [q(M, n + 0.25, z), q(B + 0.4, h - 0.2, z), q(B + 0.4, h - 0.55, z), q(M, n - 0.15, z)], '#fff8ec'); poly(x, [q(M, n + 0.25, z), q(A - 0.4, h - 0.2, z), q(A - 0.4, h - 0.55, z), q(M, n - 0.15, z)], '#fff8ec');
    } else if (o.typ === 1) { if (z > 2.6) { const r = Math.min(26, Math.max(2, Math.round(1.15 * s))), c = ttTrad(r); x.drawImage(c, Math.round(px(o.i % 2 ? 13 : 6.2, z) - c.width / 2), Math.round(py(0, z) - c.height + 1)); } }
    else if (o.typ === 2) { const X = px(-6, z), g = py(0, z), b = Math.max(1, Math.round(0.13 * s)), top = py(3.4, z); R(x, X, top, b, g - top, '#4a4468'); if (b > 1) R(x, X, top, 1, g - top, '#7c78a0'); R(x, X - 0.25 * s, top - 0.45 * s, Math.max(2, 0.6 * s), Math.max(2, 0.5 * s), '#fff0a0'); R(x, X - 0.35 * s, top - 0.6 * s, Math.max(2, 0.8 * s), Math.max(1, 0.18 * s), '#4a4468'); }
    else if (o.typ === 3) { if (z > 2.2) { const c = ttFlamingo(Math.min(30, Math.max(3, Math.round(s))), Math.floor(t * 5) % 2), X = Math.round(px(5.3, z) - c.width / 2), Y = Math.round(py(0, z) - c.height + 2); x.drawImage(c, X, Y); const g = Y - 5 + Math.round(vag(fas, 8, 10)); poly(x, [[X + c.width / 2 - 4, g - 5], [X + c.width / 2 + 4, g - 5], [X + c.width / 2, g + 1]], '#ffd83c'); } }
    else { // en segelbåt som guppar
      const X = px(-13, z), g = py(0, z) + vag(fas, 8, 4, o.z > 20 ? 1 : 0) * 0.08 * s; poly(x, [[X - 1.6 * s, g - 0.7 * s], [X + 1.6 * s, g - 0.7 * s], [X + 1.1 * s, g], [X - 1.2 * s, g]], '#c8483c'); R(x, X - 1.6 * s, g - 0.7 * s, 3.2 * s, Math.max(1, 0.18 * s), '#fff8ec');
      R(x, X, g - 4.4 * s, Math.max(1, 0.12 * s), 3.7 * s, '#7a5040'); poly(x, [[X + 0.2 * s, g - 4.2 * s], [X + 1.7 * s, g - s], [X + 0.2 * s, g - s]], '#fff8ec'); poly(x, [[X - 0.15 * s, g - 3.8 * s], [X - 1.3 * s, g - s], [X - 0.15 * s, g - s]], '#f0b850'); }
  }
  // taxin: lutar i kurvan, studsar lite, turbolågorna slår ut ur rören
  const cx = Math.round(80 - cur * 9), lut = Math.round(cur * 1.4), by = 110 - (Math.floor(t * 9) % 2);
  ellips(x, cx, 109, 27, 3, 'rgba(38,24,60,0.4)');
  if (turbo) for (const s of [-1, 1]) { const n = 6 + (Math.floor(t * 16) % 3) * 2, X = cx + s * 9; for (let j = 0; j < n; j++) { const w = 3 - (j / n) * 3; R(x, X - w + 1, by - 3 + j, w * 2, 1, j < 2 ? '#ffffff' : j < n * 0.6 ? '#8cf0ff' : '#4a90f8'); } }
  x.drawImage(ttTaxi(lut), cx - 27, by - 48);
  for (const s of [-1, 1]) for (let k = 0; k < 4; k++) { const a = mod(t * 2 + k / 4 + (s > 0 ? 0.13 : 0), 1), r = 1.5 + a * 4; if (Math.abs(cur) > 0.45 || turbo) klot(x, cx + s * (23 + a * 17), 107 - a * 3, r * (1.1 - a * 0.7), r * (0.9 - a * 0.6), '#e0d4d4', false); }
  // överst: tiden och dricksen
  skylt(x, String(45 - Math.floor(fas)), 5, 5, '#fff0a0', '#4a2c58', BIG, 2);
  const kr = '1286', kw = TW(kr, BIG); skylt(x, kr, W - 5 - kw, 5, '#fff8ec', '#4a2c58', BIG); klot(x, W - 11 - kw, 8.5, 4, 4, '#f8c03c'); R(x, W - 12 - kw, 7, 1, 3, '#a86420');
  if (turbo) skylt(x, '×' + (1 + Math.floor((fas - 3.2) / 0.8)), W - 20, 16, '#8cf0ff', '#2c3878', BIG);
}

// ---------- 2001 GLORIA ----------
// En rymdutforskare i vit och orange dräkt skuttar fram i låg tyngdkraft över en lila måne. En liten svävande robot
// lyser upp kristallerna, och landaren står parkerad under den stora randiga planeten.
const GL = { W: 160, H: 90, L: 320, P: 8 };
const glMark = (i) => 71 + Math.sin((i / 320) * PI2 * 2) * 2.5 + Math.sin((i / 320) * PI2 * 5 + 1) * 1.2;
function glHimmel(y) {
  toning(y, 0, 0, 160, 74, ['#171238', '#241a54', '#40286e', '#743a80', '#bc5c86', '#f09a80']);
  for (let i = 0; i < 46; i++) { const a = Math.floor(hash(i, 1) * 160), b = Math.floor(hash(i, 2) * 38); P(y, a, b, i % 5 ? '#a89cd0' : '#fff8ec'); if (i % 11 === 0) stjarna(y, a, b, '#c8d8ff'); }
  // planeten: ränder som böjer sig, ljus uppifrån vänster
  const band = ['#f0b478', '#e08c64', '#f4cc94', '#c86c60', '#eca870', '#d87c60', '#f0c088'], cx = 118, cy = 27, r = 25;
  for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
    if (i * i + j * j > r * r) continue;
    const v = j / r, u = i / r, k = ramp(band[Math.floor(mod((v + 1) * 5.5 + u * u * 1.1 + Math.sin(u * 5 + j / 3) * 0.12, 7))]), d = -(u * 0.62 + v * 0.62) + Math.sqrt(1 - Math.min(1, u * u + v * v)) * 0.45;
    P(y, cx + i, cy + j, d > 0.8 ? k.hi : d > 0.12 ? k.base : d > -0.22 ? k.lo : d > -0.5 ? k.dk : '#4c2a60');
  }
  ellips(y, 110, 33, 5, 2, '#f8dcac'); ellips(y, 110, 33, 3, 1, '#c86c60');
  klot(y, 62, 15, 6, 6, '#7cb0c8'); R(y, 59, 13, 2, 1, '#4c7ca0'); R(y, 63, 17, 3, 2, '#4c7ca0'); klot(y, 82.5, 9.5, 3.6, 3.6, '#e0a8b8');
}
function glFjarran(y) {
  // klippnålar och valv i diset
  const W = 160, f = (i) => 58 + Math.sin((i / W) * PI2 * 3) * 3 + Math.sin((i / W) * PI2 * 7) * 1.5;
  for (const [a, b, h] of [[16, 7, 26], [28, 5, 16], [68, 9, 22], [112, 6, 30], [122, 5, 19], [146, 8, 14]]) for (let j = 0; j < h + 8; j++) { const w = Math.min(b, 1.5 + (j / h) * b * 0.8 + Math.sin(j / 2.6 + a) * 0.8), Y = 62 - h + j; R(y, a - w, Y, w * 2, 1, '#6a3c80'); R(y, a - w, Y, Math.max(1, w * 0.5), 1, '#a05c90'); R(y, a + w * 0.5, Y, Math.max(1, w * 0.5), 1, '#54306e'); }
  for (let k = 0; k <= 30; k++) { const v = Math.PI + (k / 30) * Math.PI; R(y, 90 + Math.cos(v) * 11, 60 + Math.sin(v) * 13, 4, 3, k < 14 ? '#a05c90' : '#6a3c80'); }
  mark(y, W, 90, f, [[0, '#a8648e'], [1, '#6a3c80'], [6, '#54306e']]);
}
function glMitt(y) {
  // svampträd med lysande hattar
  const W = 240; mark(y, W, 90, (i) => 65 + Math.sin((i / W) * PI2 * 2 + 1) * 3 + Math.sin((i / W) * PI2 * 6) * 1, [[0, '#7c4c98'], [1, '#4a2c70'], [5, '#3a2260']]);
  for (const [a, h, r, f] of [[24, 30, 11, '#38a8a8'], [44, 17, 7, '#4cc0a8'], [104, 24, 9, '#c85c9c'], [150, 34, 12, '#38a8a8'], [168, 20, 8, '#4cc0a8'], [214, 15, 7, '#c85c9c']]) {
    const top = 66 - h, r5 = ramp(f); for (let j = 0; j < h + 2; j++) { const s = Math.round(Math.sin(j / 9 + a) * 1.4); R(y, a - 1 + s, top + j, 3, 1, '#6c5490'); P(y, a - 1 + s, top + j, '#a48cb8'); }
    for (let j = 0; j < r * 0.7; j++) { const w = r * Math.sqrt(1 - (1 - j / (r * 0.7)) ** 2); R(y, a - w, top - r * 0.5 + j, w * 2 + 1, 1, r5.base); R(y, a - w, top - r * 0.5 + j, w * 0.8, 1, r5.hi); R(y, a + w * 0.5, top - r * 0.5 + j, w * 0.5 + 1, 1, r5.lo); }
    R(y, a - r + 1, top + r * 0.2, r * 2 - 1, 1, r5.ljus); for (const k of [-0.5, 0, 0.45]) R(y, a + k * r, top - r * 0.22, 2, 1, r5.ljus); for (const k of [-0.6, 0.1, 0.6]) R(y, a + k * r, top + r * 0.2 + 1, 1, 3, r5.lo);
  }
}
const kristall = (y, X, Y, h, b, f, lut = 0) => { const r = ramp(f); poly(y, [[X - b, Y], [X - b + lut, Y - h * 0.75], [X + lut, Y - h], [X, Y]], r.hi); poly(y, [[X, Y], [X + lut, Y - h], [X + b + lut, Y - h * 0.7], [X + b, Y]], r.lo); streck(y, X - b * 0.4 + lut * 0.6, Y - h * 0.6, X - b * 0.4, Y - 2, r.ljus); };
function glNara(y) {
  const W = 320;
  y.drawImage(figur('gl-landare', 66, 58, (z) => {
    // landaren: rund kapsel på tre ben med stege och gyllene folie
    const vit = ramp('#e8e0e4'); streck(z, 16, 40, 6, 54, '#a89cb4', 2); streck(z, 50, 40, 60, 54, '#6c5c84', 2); streck(z, 33, 42, 33, 54, '#8a7c9c', 2); for (const a of [2, 29, 56]) R(z, a, 54, 9, 2, '#c4b8c8');
    for (let j = 0; j < 27; j++) { const w = j < 8 ? 9 + Math.sqrt(1 - (1 - j / 8) ** 2) * 9 : 18 + (j - 8) * 0.2; R(z, 33 - w, 8 + j, w * 2, 1, vit.base); R(z, 33 - w * 0.8, 8 + j, w * 0.6, 1, vit.ljus); R(z, 33 + w * 0.35, 8 + j, w * 0.65, 1, vit.lo); R(z, 33 + w * 0.8, 8 + j, w * 0.2, 1, vit.dk); }
    R(z, 13, 20, 40, 3, '#f08440'); R(z, 13, 20, 14, 3, '#fcac60'); R(z, 42, 20, 11, 3, '#b8503c');
    R(z, 12, 35, 42, 7, '#e0a43c'); for (let i = 0; i < 42; i += 6) { R(z, 12 + i, 35, 3, 7, i < 20 ? '#fcd878' : '#c08030'); } R(z, 12, 41, 42, 1, '#805038');
    klot(z, 24.5, 15, 4.5, 4.5, '#48c8d8'); klot(z, 41, 15, 3.5, 3.5, '#48c8d8'); R(z, 28, 25, 10, 11, '#6c5c84'); R(z, 29, 26, 8, 10, '#ffe098'); R(z, 34, 26, 3, 10, '#f4b868'); for (let j = 38; j < 55; j += 3) R(z, 29, j, 8, 1, '#fff8ec');
    streck(z, 44, 9, 49, 2, '#a89cb4'); klot(z, 50, 2.5, 2, 2, '#f05848');
  }), 226, 17);
  mark(y, W, 90, glMark, [[0, '#d890a8'], [1, '#a86098'], [3, '#824884'], [8, '#643870'], [14, '#4c2a60']]);
  for (const [a, b, w] of [[20, 80, 7], [92, 83, 10], [150, 79, 5], [204, 84, 9], [262, 81, 8], [306, 85, 5]]) { ellips(y, a, b, w, 2, '#4c2a60'); R(y, a - w + 1, b + 2, w * 2 - 1, 1, '#a86098'); }
  for (const [a, k] of [[52, '#50d8e0'], [128, '#f078b8'], [190, '#50d8e0'], [300, '#f078b8']]) { const g = Math.round(glMark(a)) + 3; y.drawImage(figur('gl-kr' + a, 26, 24, (z) => { kristall(z, 7, 22, 11, 3, k, -2); kristall(z, 18, 22, 13, 3, k, 2); kristall(z, 12, 22, 20, 4, k, 0); }), a - 12, g - 23); }
  for (const [a, r] of [[84, 4], [160, 3], [216, 3], [312, 4]]) { const g = glMark(a) + 1; klot(y, a, g, r + 1, r, '#8c5494'); }
}
// utforskaren: 0 hukar, 1 skjuter ifrån, 2 svävar, 3 landar
const glFigur = (n) => figur('gl-fig' + n, 28, 36, (y) => {
  const V = ramp('#ece4e0'), O = '#f08440', d = n === 0 ? 2 : n === 3 ? 1 : 0, ben = [[[13, 25, 10, 28, 8, 33], [15, 25, 19, 28, 17, 33]], [[12, 25, 9, 28, 5, 32], [15, 25, 18, 28, 16, 33]], [[12, 25, 8, 27, 5, 25], [15, 25, 20, 25, 21, 30]], [[12, 25, 10, 29, 8, 33], [15, 25, 20, 27, 21, 33]]][n];
  const lem = ([a, b, c, e, f, g], F, sko) => { streck(y, a, b + d, c, e + d * 0.5, F, 4); streck(y, c, e + d * 0.5, f, g, F, 4); R(y, f - 2, g - 1, 6, 3, sko); };
  lem(ben[0], V.lo, '#b8503c');
  R(y, 4, 13 + d, 7, 12, '#3c8c9c'); R(y, 4, 13 + d, 3, 11, '#64bcc0'); R(y, 4, 23 + d, 7, 2, '#285c78'); R(y, 5, 11 + d, 4, 2, '#f8c860');
  streck(y, 17, 17 + d, n === 2 ? 23 : 21, (n === 2 ? 13 : 20) + d, V.lo, 3);
  klot(y, 13.5, 20 + d, 6, 7, '#ece4e0'); R(y, 9, 20 + d, 10, 2, O); R(y, 9, 20 + d, 3, 2, '#fcb468'); R(y, 14, 16 + d, 3, 3, '#48c8d8');
  lem(ben[1], V.base, O);
  streck(y, 12, 17 + d, n === 2 ? 6 : 12, (n === 2 ? 12 : 23) + d, V.hi, 3); R(y, (n === 2 ? 5 : 11), (n === 2 ? 10 : 23) + d, 3, 3, O);
  // glashjälmen med ansiktet innanför
  klot(y, 14.5, 9 + d, 8, 8, '#ece4e0'); klot(y, 16, 9.5 + d, 6, 5.8, '#4c6ca4', false); klot(y, 16.5, 10.5 + d, 4, 4, '#c88860', false); R(y, 12, 6 + d, 8, 2, '#3c2440'); R(y, 12, 8 + d, 2, 4, '#3c2440'); R(y, 16, 10 + d, 1, 2, '#2c1c38'); R(y, 19, 10 + d, 1, 2, '#2c1c38'); R(y, 17, 13 + d, 2, 1, '#8c4838'); R(y, 11, 5 + d, 1, 4, '#c8f0fc'); R(y, 12, 4 + d, 3, 1, '#ffffff');
});
const glBot = () => figur('gl-bot', 18, 16, (y) => { klot(y, 9, 8, 7, 5.6, '#f0b04c'); R(y, 7, 6, 8, 4, '#2c2450'); R(y, 9, 7, 2, 2, '#8cf8f0'); R(y, 13, 7, 1, 2, '#8cf8f0'); R(y, 3, 12, 3, 2, '#805038'); R(y, 11, 12, 3, 2, '#805038'); R(y, 8, 1, 1, 2, '#c4b8c8'); });
function gloria(x, t) {
  const { W, H, L } = GL, fas = mod(t, 8), cam = fas * 40;
  x.drawImage(fast('gl-himmel', W, 74, glHimmel), 0, 0);
  for (let i = 0; i < 5; i++) { const a = vag(fas, 8, 3 + i % 3, i * 2); if (a > 0.5) stjarna(x, [12, 38, 74, 92, 150][i], [22, 6, 28, 36, 5][i], '#fff8ec'); }
  if (fas > 5 && fas < 5.8) { const a = (fas - 5) / 0.8; streck(x, 10 + a * 60, 4 + a * 22, 10 + a * 60 - 10, 4 + a * 22 - 4, '#ffe8d0'); }
  rulla(x, fast('gl-fjarran', 160, H, glFjarran), fas * 20, W);
  rulla(x, fast('gl-mitt', 240, H, glMitt), fas * 30, W);
  rulla(x, fast('gl-nara', L, H, glNara), cam, W);
  // robotens ljuskägla sveper framför utforskaren
  const bx = 98 + Math.round(vag(fas, 8, 2) * 5), by = 34 + Math.round(vag(fas, 8, 4) * 2), g = Math.round(glMark(mod(cam + bx, L)));
  for (let j = by + 14; j < g + 2; j++) { const w = 2 + (j - by - 14) * 0.42; R(x, bx - w, j, w * 2, 1, 'rgba(160,255,240,0.2)'); if (w > 4) R(x, bx - w * 0.5, j, w, 1, 'rgba(200,255,244,0.18)'); }
  x.drawImage(glBot(), bx - 9, by); R(x, bx - 5, by + 14, 2, 1 + (Math.floor(t * 12) % 2), '#8cf8f0'); R(x, bx + 3, by + 14, 2, 2 - (Math.floor(t * 12) % 2), '#8cf8f0');
  for (const a of [52, 128, 190, 300]) { const X = mod(a - cam + 20, L) - 20; if (X > W) continue; const n = Math.abs(X - bx) < 14, gy = glMark(a) - 12; for (let k = 0; k < (n ? 5 : 2); k++) { const u = mod(t * 1.5 + k / 5, 1); stjarna(x, Math.round(X - 9 + k * 4.5), Math.round(gy - u * 14), n ? '#ffffff' : '#c8a8e8', u < 0.5 && n ? 1 : 0); } }
  // skuttet: ett per sekund, 40 punkter långt
  const h = mod(fas, 1), luft = h > 0.18 && h < 0.86, a = klamp((h - 0.18) / 0.68), hojd = luft ? Math.sin(a * Math.PI) * 15 : 0, gx = 52, gy = Math.round(glMark(mod(cam + gx, L)));
  ellips(x, gx, gy + 1, 8 - hojd * 0.25, 1, 'rgba(38,20,60,0.5)');
  x.drawImage(glFigur(!luft ? 0 : a < 0.25 ? 1 : a < 0.8 ? 2 : 3), gx - 14, gy - 34 - Math.round(hojd));
  if (h > 0.86 || h < 0.25) { const u = mod(h - 0.86, 1) / 0.39; for (let k = -2; k <= 2; k++) if (k) klot(x, gx + k * (4 + u * 4) - u * 8, gy - u * 4, 2.4 - u * 1.6, 2 - u * 1.4, '#d890a8', false); }
  // syremätaren och kontrollpunkten
  klot(x, 8, 7.5, 3.6, 3.6, '#48c8d8'); R(x, 14, 5, 42, 5, '#1c1440'); for (let i = 0; i < 10; i++) R(x, 15 + i * 4, 6, 3, 3, i < 8 ? '#64dce0' : '#3c3068'); for (let i = 0; i < 8; i++) P(x, 15 + i * 4, 6, '#d8fcf8');
  if (fas > 5.4 && fas < 7.6) { const s = $t('KONTROLLPUNKT... KLAR'), w = TW(s); R(x, 3, 13, w + 6, 9, 'rgba(28,20,64,0.75)'); R(x, 3, 13, 1, 9, '#64dce0'); T(x, s, 7, 15, '#c8f8f4'); }
}

// ---------- 2002 PIPO SOLSKEN ----------
// Pingvinen Pipo surfar på långa solvarma vågor förbi en palmö, hoppar från krönen och samlar små solar.
const PS = { W: 160, H: 90, L: 320, P: 8 };
const psYta = (w, fas) => 63 + Math.sin((w / 160) * PI2) * 8 + Math.sin((w / 320) * PI2 * 5 + 0.6) * 1.5 + vag(fas, 8, 4) * 0.8;
function psHimmel(y) {
  toning(y, 0, 0, 160, 56, ['#2c90e4', '#4cacf0', '#7ccaf6', '#b4e4f4', '#fcf0d0']);
  for (let k = 0; k < 14; k++) { const v = (k / 14) * PI2, a = [Math.cos(v), Math.sin(v)]; poly(y, [[122 + a[0] * 15 - a[1] * 2, 19 + a[1] * 15 + a[0] * 2], [122 + a[0] * (k % 2 ? 20 : 24), 19 + a[1] * (k % 2 ? 20 : 24)], [122 + a[0] * 15 + a[1] * 2, 19 + a[1] * 15 - a[0] * 2]], '#ffe488'); }
  klot(y, 122.5, 19.5, 12, 12, '#ffcc3c'); R(y, 117, 17, 2, 3, '#a85c28'); R(y, 125, 17, 2, 3, '#a85c28'); R(y, 119, 23, 6, 1, '#a85c28'); P(y, 118, 22, '#a85c28'); P(y, 125, 22, '#a85c28'); R(y, 114, 21, 3, 1, '#f89c48'); R(y, 127, 21, 3, 1, '#f89c48');
  moln(y, 26, 23, 1.1, ['#ffffff', '#f8fafc', '#c0dcf0']); moln(y, 76, 11, 0.7, ['#ffffff', '#f8fafc', '#c0dcf0']);
  R(y, 0, 49, 160, 8, '#38a4d8'); R(y, 0, 49, 160, 1, '#b8ecf4');
}
const palm = (h, f = '#48a850', vind = 0) => figur('c-palm' + h + '-' + vind, 46, h + 20, (y) => {
  const T5 = ramp('#b07c50'); let X = 22; for (let j = 0; j < h; j++) { X = 23 + Math.sin((j / h) * 1.8) * 5 - 5; R(y, X, 18 + j, 4, 1, j % 4 === 3 ? T5.dk : T5.base); P(y, X, 18 + j, j % 4 === 3 ? T5.lo : T5.hi); P(y, X + 3, 18 + j, T5.lo); }
  const r = ramp(f), cx = 20, cy = 17; for (const [dx, dy, c] of [[-14, 10, r.lo], [14, 11, r.dk], [-17, 1, r.base], [17, 2, r.lo], [-9, -8, r.hi], [9, -8, r.base], [-5, 12, r.dk], [7, 13, r.dk]]) for (let i = 0; i <= 18; i++) { const u = i / 18, w = Math.sin(Math.min(1, u * 1.15 + 0.12) * Math.PI) * 3 + 1, ax = cx + (dx + vind) * u, ay = cy + dy * u - Math.sin(u * Math.PI) * 6; R(y, ax, ay, 1.5, w, c); P(y, ax, ay, i % 3 ? c : r.ljus); if (i % 3 === 2) y.clearRect(Math.round(ax), Math.round(ay + w - 1), 1, 1); }
  klot(y, cx - 1, cy + 2, 2, 2, '#8c5438'); klot(y, cx + 3, cy + 3, 2, 2, '#8c5438');
});
function psOar(y) {
  // ön med sandstrand, färgglada badhytter och ett berg
  mark(y, 110, 52, (i) => 53 - Math.max(0, Math.sin((i / 110) * Math.PI)) ** 0.6 * 8, [[0, '#fce8b4'], [2, '#e8c888']]);
  for (let j = 0; j < 27; j++) { const w = 5 + j * 0.95 + Math.sin(j) * 0.8; R(y, 56 - w, 19 + j, w, 1, '#6cc074'); R(y, 56, 19 + j, w, 1, '#489c6c'); if (j % 5 === 1) R(y, 56 - w * 0.6, 19 + j, w * 0.4, 1, '#94d880'); }
  R(y, 51, 18, 10, 2, '#a87c6c'); klot(y, 38, 41, 8, 5, '#58b064'); klot(y, 72, 42, 10, 5, '#489c5c');
  [['#f06c5c', 30], ['#fccc50', 39], ['#48b4c4', 66]].forEach(([f, a]) => { const r = ramp(f); R(y, a, 40, 7, 7, '#fff8ec'); for (let i = 0; i < 7; i += 2) R(y, a + i, 40, 1, 7, r.base); poly(y, [[a - 1, 40], [a + 3.5, 36], [a + 8, 40]], r.lo); R(y, a + 3, 43, 2, 4, '#6c4860'); });
  y.drawImage(palm(22), -2, 9); y.drawImage(palm(17), 72, 13); y.drawImage(palm(14), 6, 17);
  R(y, 132, 45, 20, 3, '#d8605c'); R(y, 134, 47, 16, 2, '#a03c54'); R(y, 141, 28, 1, 17, '#8a5a40'); poly(y, [[142, 29], [152, 43], [142, 43]], '#fff8ec'); poly(y, [[140, 31], [132, 43], [140, 43]], '#fcd060');
}
export const pipoFig = (n) => figur('c-pipo' + n, 30, 32, (y) => {
  // 0 står och balanserar, 1 hukar, 2 i luften med vingarna ut
  const d = n === 1 ? 2 : 0, B = '#3c80e0', r = ramp(B);
  streck(y, 6, 22 + d, 3, 25 + d, r.lo, 3);
  R(y, 9, 28, 6, 2, '#f09030'); R(y, 16, 28, 7, 2, '#f8a83c');
  if (n === 2) streck(y, 21, 17, 27, 11, r.lo, 4); else streck(y, 21, 18 + d, 26, 21 + d, r.lo, 3);
  klot(y, 14.5, 20 + d * 0.7, 9, 9.4 - d * 0.6, B); klot(y, 17.5, 22 + d * 0.6, 6, 6.6 - d * 0.6, '#fff4e4', false);
  if (n === 2) { streck(y, 8, 17, 2, 10, r.base, 4); streck(y, 7, 16, 2, 10, r.hi, 2); } else { streck(y, 8, 18 + d, 3, 20 + d, r.base, 4); R(y, 3, 18 + d, 4, 1, r.hi); }
  klot(y, 15, 9 + d, 8, 7.6, B); klot(y, 18.5, 10.5 + d, 5, 4.6, '#fff4e4', false); streck(y, 12, 2 + d, 10, 0 + d, r.base, 2); streck(y, 14, 2 + d, 14, 0 + d, r.hi, 2);
  R(y, 16, 7 + d, 2, 4, '#281c40'); P(y, 16, 7 + d, '#ffffff'); R(y, 21, 7 + d, 2, 4, '#281c40'); P(y, 21, 7 + d, '#ffffff'); R(y, 14, 11 + d, 2, 1, '#f8a0a0');
  R(y, 19, 11 + d, 8, 2, '#f8a83c'); R(y, 20, 13 + d, 5, 1, '#d06c28'); R(y, 20, 11 + d, 4, 1, '#ffd880');
  R(y, 8, 15 + d, 14, 3, '#e03c3c'); R(y, 8, 15 + d, 6, 1, '#fc8068'); R(y, 9, 17 + d, 13, 1, '#a42444');
});
const solMynt = (n) => figur('ps-sol' + n, 13, 13, (y) => { for (let k = 0; k < 8; k++) { const v = (k / 8) * PI2 + n * 0.39; R(y, 6 + Math.cos(v) * 4.6, 6 + Math.sin(v) * 4.6, 1.5, 1.5, '#f8a030'); } klot(y, 6.5, 6.5, 3.6, 3.6, '#ffd040'); });
const PS_HOPP = [[96, 156, 17], [256, 316, 17]];
function pipoSolsken(x, t) {
  const { W, H, L } = PS, fas = mod(t, 8), cam = fas * 40, PX = 58, w0 = mod(cam + PX, L);
  x.drawImage(fast('ps-himmel', W, 57, psHimmel), 0, 0);
  rulla(x, fast('ps-oar', 160, 54, psOar), fas * 20, W);
  // två vågrader bakom
  for (const [k, n, Y, A, f, l] of [[30, 3, 55, 1.6, '#30a0d4', '#8cdcec'], [20, 4, 59, 2.4, '#2490cc', '#70d0e8']]) for (let i = 0; i < W; i++) { const h = Math.round(Y + Math.sin(((i + fas * k) / (k * 8)) * PI2 * n) * A); R(x, i, h, 1, 80 - h, f); P(x, i, h, l); }
  // fiskar som hoppar
  for (const [a, o] of [[2.2, 118], [6.2, 134]]) { const u = (fas - a) / 1; if (u > 0 && u < 1) { const X = o - u * 26, Y = 60 - Math.sin(u * Math.PI) * 20, up = Math.round(Math.cos(u * Math.PI) * 3); x.drawImage(figur('ps-fisk' + (u < 0.35 ? 0 : u < 0.65 ? 1 : 2), 16, 14, (y) => { const s = u < 0.35 ? -1 : u < 0.65 ? 0 : 1; for (let i = 0; i < 11; i++) { const w = Math.sin(Math.min(1, (i + 1.5) / 11) * Math.PI) * 2.6 + 0.6; R(y, 2 + i, 6 - (i - 5) * s * 0.6 - w, 1, w * 2, i % 4 === 2 ? '#fff4e4' : '#f88844'); } poly(y, [[12, 6 - 4 * s], [15, 3 - 4 * s], [15, 10 - 4 * s]], '#d85c3c'); P(y, 3, 5 + 2 * s, '#281c40'); }), Math.round(X), Math.round(Y - up * 0)); } }
  // Pipos våg: genomskinlig kant av skum och fem toner ner i djupet
  for (let i = 0; i < W; i++) {
    const w = i + cam, h = Math.round(psYta(w, fas)), lut = Math.cos((w / 160) * PI2), z = Math.round(3 + Math.max(0, -lut) * 4);
    R(x, i, h, 1, 2, '#f4fcf8'); R(x, i, h + 2, 1, z, '#84e4e0'); R(x, i, h + 2 + z, 1, 6, '#3cc0d4'); R(x, i, h + 8 + z, 1, 8, '#2498c8'); R(x, i, h + 16 + z, 1, H, '#1c74b0');
    if (mod(Math.floor(w) + h, 23) < 9) P(x, i, h + 6 + z, '#a8f0e8'); if (mod(Math.floor(w) + 11, 40) < 13) P(x, i, h + 12 + z, '#5cd0dc'); if (mod(Math.floor(w * 1) + 27, 32) < 11) P(x, i, h + 20 + z, '#2c94c8');
  }
  // solarna i bågar över hoppen
  let hopp = 0, u = 0; for (const [a, b, h] of PS_HOPP) if (w0 > a && w0 < b) { u = (w0 - a) / (b - a); hopp = Math.sin(u * Math.PI) * h; }
  let tagna = 0; for (const [a, b, h] of PS_HOPP) for (let k = 0; k < 4; k++) { const wx = a + ((b - a) * (k + 0.5)) / 4, X = Math.round(mod(wx - cam + 30, L) - 30), Y = Math.round(psYta(wx, 0) - 18 - Math.sin(((k + 0.5) / 4) * Math.PI) * h); if (w0 > wx && w0 < L) { tagna++; if (w0 - wx < 14) stjarna(x, X + (w0 - wx) * 0.4, Y - (w0 - wx) * 0.5, '#fff8d0', 2); continue; } if (X < W + 8) x.drawImage(solMynt(Math.floor(t * 6 + k) % 2), X - 6, Y - 6); }
  // en boj att hoppa över
  for (const wb of [126, 286]) { const X = Math.round(mod(wb - cam + 30, L) - 30), Y = Math.round(psYta(wb, fas)); if (X < W + 10) x.drawImage(figur('ps-boj', 16, 18, (y) => { klot(y, 8, 11, 6, 5.5, '#f05848'); R(y, 2, 11, 12, 2, '#fff4e4'); R(y, 7, 2, 2, 5, '#6c5878'); klot(y, 8, 2.5, 1.8, 1.8, '#ffd040'); }), X - 8, Y - 11); }
  // Pipo på brädan
  const yta = psYta(w0, fas), lut = hopp ? (u < 0.5 ? -2 : 2) : Math.round((psYta(w0 + 9, fas) - psYta(w0 - 9, fas)) / 4), by = Math.round(yta - hopp), n = hopp > 2 ? 2 : (w0 > 82 && w0 < 97) || (w0 > 242 && w0 < 257) ? 1 : 0;
  if (hopp) ellips(x, PX, Math.round(yta) + 3, 10 - hopp * 0.3, 1, 'rgba(20,80,140,0.4)');
  x.drawImage(figur('ps-brada' + lut, 40, 16, (y) => { for (let i = 0; i < 34; i++) { const q = i / 33, w = q > 0.86 ? (1 - q) * 14 + 1 : q < 0.08 ? 2 : 3, Y = 7 + (q - 0.5) * lut * 2 - (q > 0.8 ? (q - 0.8) * 10 : 0); R(y, 3 + i, Y, 1, w, '#fcd048'); P(y, 3 + i, Y, '#fff4c0'); R(y, 3 + i, Y + w - 1, 1, 1, '#d88434'); if ((i > 6 && i < 10) || (i > 22 && i < 26)) R(y, 3 + i, Y, 1, w, '#f06c5c'); } }), PX - 20, by - 9);
  const fl = [0, 1, 2, 3, 4, 5].map((k) => Math.sin(k * 0.9 - (fas / 8) * PI2 * 14) * (0.4 + k * 0.35)); fl.forEach((v, k) => { R(x, PX - 9 - k * 2, by - 18 + v + (n === 1 ? 2 : 0), 2, 3, k % 2 ? '#e03c3c' : '#f05c50'); R(x, PX - 9 - k * 2, by - 15 + v + (n === 1 ? 2 : 0), 2, 1, '#a42444'); });
  x.drawImage(pipoFig(n), PX - 15, by - 33);
  // skum bakom brädan
  if (!hopp) for (let k = 0; k < 9; k++) { const a = mod(t * 2 + k / 9, 1), X = PX - 15 - a * 22, r = 2.6 * (1 - a) + 0.6; klot(x, X, psYta(cam + X, fas) - Math.sin(a * Math.PI) * (4 + (k % 3) * 3), r, r, k % 2 ? '#ffffff' : '#bcf0ec', false); }
  else if (u > 0.85 || u < 0.15) for (let k = 0; k < 8; k++) klot(x, PX - 14 + k * 4, yta - 2 - hash(k, 4) * 8, 1.6, 1.6, '#ffffff', false);
  // solräknaren
  x.drawImage(solMynt(0), 3, 3); skylt(x, '×' + (12 + tagna), 18, 6, '#ffffff', '#24508c', BIG);
}

// ---------- 2004 BILTJUVEN: SOLKUSTEN ----------
// Tvättbjörnen bakom ratten i en hallonröd cabriolet på kustvägen i solnedgången, med en gås på moped efter sig.
const BT = { W: 160, H: 90, P: 8 };
function btHimmel(y) {
  toning(y, 0, 0, 160, 48, ['#4a4c94', '#7c5ca0', '#c8708c', '#f49470', '#fcc070', '#fde4a0']);
  klot(y, 46, 36, 11, 11, '#ffe49c'); for (const j of [34, 39, 43]) R(y, 34, j, 24, 1, '#fcc070');
  for (const [a, b, w] of [[86, 12, 40], [100, 15, 44], [6, 18, 30], [66, 25, 26], [128, 27, 30]]) { R(y, a, b, w, 1, '#f8a888'); R(y, a + 4, b + 1, w - 10, 1, '#d87c88'); }
  toning(y, 0, 46, 160, 20, ['#f0a878', '#b07c94', '#6c6ca0', '#4c6098']);
  for (let j = 0; j < 14; j++) { const w = 12 - j * 0.4 + Math.sin(j * 2.4) * 4; R(y, 46 - w / 2, 47 + j, w, 1, j % 2 ? '#fcd08c' : '#ffeebc'); }
}
function btFjarran(y) {
  // uddar med vita kubhus som klättrar uppför berget
  for (const [cx, b, h] of [[112, 40, 27], [18, 22, 11]]) for (let j = 0; j < h; j++) { const w = b * Math.sqrt(j / h) + Math.sin(j * 1.3 + cx) * 1.2, Y = 49 - h + j; R(y, cx - w, Y, w * 2, 1, '#8c6490'); R(y, cx - w, Y, w * 0.6, 1, '#b8809c'); R(y, cx + w * 0.55, Y, w * 0.45, 1, '#745484'); }
  for (let i = 0; i < 26; i++) { const r = Math.floor(i / 7), a = 84 + (i % 7) * 7 + r * 3, b = 43 - r * 5 - (i % 3); if (r > 3) continue; const f = ['#fcecd8', '#fcd4b0', '#f4b89c', '#fce4c0'][i % 4]; R(y, a, b, 6, 6, f); R(y, a + 4, b, 2, 6, '#c88c9c'); R(y, a + 1, b + 2, 1, 2, '#74587c'); if (i % 4 === 1) R(y, a - 1, b - 1, 8, 1, '#d8685c'); if (i % 9 === 4) { klot(y, a + 3, b, 3, 3, '#5c90b8'); R(y, a - 1, b + 1, 8, 5, f); } }
  poly(y, [[60, 38], [66, 47], [60, 47]], '#fff4e0'); poly(y, [[59, 40], [54, 47], [59, 47]], '#f8c898'); R(y, 53, 48, 14, 2, '#8c5474');
}
const cypress = (h) => figur('bt-cyp' + h, 14, h + 6, (y) => { R(y, 6, h, 2, 5, '#7c503c'); for (let j = 0; j < h; j++) { const w = Math.sin(Math.min(1, (j + 2) / h) * 2.5) * 5 * (j < 4 ? j / 5 + 0.2 : 1); R(y, 7 - w, 2 + j, w * 2, 1, '#3c7058'); R(y, 7 - w, 2 + j, w * 0.7, 1, j % 5 === 2 ? '#94b468' : '#649864'); R(y, 7 + w * 0.4, 2 + j, w * 0.6, 1, '#2c4c50'); } });
function btMitt(y) {
  const W = 320;
  // villor i pastell med valv, blommor över muren och citronträd
  const villa = (X, w, h, f, tak) => { const r = ramp(f), Y = 64 - h; R(y, X, Y, w, h, r.base); R(y, X, Y, 4, h, r.hi); R(y, X + w - 5, Y, 5, h, r.lo); for (let i = 0; i < w + 4; i++) { R(y, X - 2 + i, Y - 4, 1, 4, i % 3 === 0 ? ramp(tak).hi : tak); } R(y, X - 2, Y, w + 4, 1, ramp(tak).dk); R(y, X, Y + 1, w, 1, r.lo);
    for (let a = X + 6; a < X + w - 9; a += 12) { R(y, a, Y + 6, 6, 8, '#5c4870'); R(y, a + 1, Y + 5, 4, 1, '#5c4870'); R(y, a + 1, Y + 7, 2, 6, '#ffd890'); R(y, a - 2, Y + 6, 2, 8, '#5c98a0'); R(y, a + 6, Y + 6, 2, 8, '#3c7488'); R(y, a - 1, Y + 14, 8, 1, r.ljus); }
    if (h > 26) for (let a = X + 5; a < X + w - 8; a += 11) { R(y, a, Y + 21, 7, 20, '#74506c'); R(y, a + 1, Y + 19, 5, 2, '#74506c'); R(y, a + 1, Y + 22, 2, 18, '#94648c'); } };
  villa(18, 44, 34, '#f8d8a4', '#d86850'); villa(150, 34, 24, '#f4b0a0', '#c85c50'); villa(184, 26, 38, '#fcecd4', '#d86850'); villa(268, 30, 28, '#b8d0c8', '#c85c50');
  for (const [a, h] of [[4, 34], [70, 40], [80, 30], [140, 36], [220, 42], [258, 33], [306, 38]]) y.drawImage(cypress(h), a - 7, 62 - h);
  for (const a of [108, 240]) y.drawImage(figur('bt-citron', 30, 34, (z) => { cyl(z, 13, 20, 3, 13, '#8c5c44'); krona(z, 15, 12, 11, '#5c9850'); for (const [i, j] of [[9, 9], [16, 6], [20, 13], [12, 17], [6, 14], [17, 18]]) { klot(z, i, j, 1.7, 1.7, '#ffd848'); } }), a - 15, 32);
  // stenmuren
  R(y, 0, 62, W, 8, '#d8ae94'); R(y, 0, 62, W, 2, '#fce0bc'); R(y, 0, 69, W, 1, '#8c607c'); for (let j = 0; j < 2; j++) for (let i = 0; i < W; i += 10) R(y, i + j * 5, 64 + j * 3, 1, 3, '#b0848c'); R(y, 0, 66, W, 1, '#b0848c');
  for (const [a, f] of [[30, '#e0508c'], [120, '#f08848'], [196, '#e0508c'], [284, '#c858b0']]) for (let k = 0; k < 14; k++) { const X = a + (hash(k, a) - 0.5) * 26, Y = 61 + hash(k, a + 1) * 6; klot(y, X, Y, 2.4, 2, k % 3 ? f : '#5c9850', k % 2 === 0); }
}
const HALLON = '#e04470';
const btBil = (n) => figur('bt-bil' + n, 74, 46, (y) => {
  const r = ramp(HALLON), S = (v) => (n ? v : v);
  // tvättbjörnen: svans över bagageluckan, randig tröja, solglasögon är hans egen mask
  for (let k = 0; k < 6; k++) klot(y, 15 - k * 2.2, 23 - k * 1.6 + (n ? k * 0.7 : 0), 3.4 - Math.abs(k - 2) * 0.3, 3.4, k % 2 ? '#4c4460' : '#a8a0b0', false);
  klot(y, 34, 24, 6, 7, '#f8f0e0'); for (let j = 19; j < 27; j += 3) R(y, 29, j, 11, 1, '#3c70a8');
  klot(y, 29, 6.5, 3, 3.4, '#807890'); klot(y, 40, 6.5, 3, 3.4, '#807890'); P(y, 29, 6, '#f0b0b0'); P(y, 40, 6, '#f0b0b0');
  klot(y, 35, 12.5, 8.4, 7, '#a8a0b0'); platt(y, 39, 15, 5, 3.4, '#fcf0e0', '#d8bcb8'); R(y, 30, 10, 14, 4, '#4c4460'); R(y, 28, 11, 3, 4, '#4c4460'); R(y, 34, 11, 2, 2, '#fffbe8'); R(y, 40, 11, 2, 2, '#fffbe8'); P(y, 35, 12, '#281c40'); P(y, 41, 12, '#281c40'); R(y, 31, 9, 12, 1, '#fcf0e0'); R(y, 42, 14, 3, 2, '#281c40'); R(y, 38, 17, 4, 1, '#8c5468');
  streck(y, 36, 22, 45, 22, '#807890', 3); streck(y, 44, 19, 47, 25, '#3c3050', 2);
  // resväskan på bagageluckan
  R(y, 17, 19, 11, 7, '#b07848'); R(y, 17, 19, 11, 1, '#e0b080'); R(y, 20, 19, 1, 7, '#74483c'); R(y, 25, 19, 1, 7, '#74483c');
  // rutan
  streck(y, 50, 25, 45, 15, '#e8e4f0', 2); streck(y, 51, 25, 47, 17, '#90c8d8', 1);
  // karossen med runda skärmar
  const topp = (i) => (i < 6 ? 28 - i * 0.5 : i < 14 ? 25 : i < 45 ? 26 : i < 62 ? 25 + (i - 45) * 0.08 : 26.5 + (i - 62) * 0.7);
  for (let i = 0; i < 67; i++) { const a = Math.round(topp(i)), b = i < 2 || i > 64 ? 36 : 38; R(y, 3 + i, a, 1, b - a, r.base); R(y, 3 + i, a, 1, 1, r.ljus); R(y, 3 + i, a + 1, 1, 2, r.hi); R(y, 3 + i, 34, 1, b - 34, r.lo); R(y, 3 + i, b - 1, 1, 1, r.dk); }
  R(y, 5, 31, 62, 1, '#fcecd4'); R(y, 30, 28, 1, 8, r.lo); R(y, 47, 28, 1, 8, r.lo); R(y, 32, 29, 4, 1, '#fff8ec');
  klot(y, 66, 30, 3, 3, '#fff0a8'); R(y, 3, 29, 2, 3, '#ffb060'); R(y, 0, 35, 5, 2, '#d8d4e4'); R(y, 67, 35, 5, 2, '#d8d4e4'); R(y, 28, 25, 21, 1, '#7c3058');
  for (const a of [16, 56]) { ellips(y, a, 36, 8, 6, r.dk); R(y, a - 9, 38, 19, 6, 'rgba(0,0,0,0)'); klot(y, a + 0.5, 38, 6.6, 6.6, '#3c3050', false); klot(y, a + 0.5, 38, 3.8, 3.8, '#fcecd4', false); if (n) { R(y, a, 35, 1, 7, '#a87c8c'); } else R(y, a - 3, 38, 7, 1, '#a87c8c'); P(y, a, 38, '#5c4870'); }
});
const btGas = (n) => figur('bt-gas' + n, 40, 40, (y) => {
  // gåsen med blå mössa på en vit moped med blinkljus
  const V = '#fcf4ec'; streck(y, 13, 28, 7, 27, '#d8c8d0', 3); klot(y, 16, 24, 8, 6.4, V); klot(y, 13, 25, 5, 3.6, '#e0d4dc', false); streck(y, 21, 21, 23, 10, V, 4); streck(y, 24, 21, 25, 11, '#d8c8d0', 1); klot(y, 24.5, 9, 4, 3.6, V); R(y, 27, 9, 6, 2, '#f8a038'); R(y, 27, 11, 5, n ? 2 : 1, '#d06c30'); R(y, 25, 8, 1, 2, '#281c40'); R(y, 20, 5, 8, 2, '#2c4480'); R(y, 21, 2, 7, 3, '#4870b8'); P(y, 25, 3, '#ffd848');
  streck(y, 20, 24, 28, 22, '#e0d4dc', 3); streck(y, 29, 20, 33, 33, '#c0bccc', 2); R(y, 26, 20, 5, 2, '#3c3050');
  poly(y, [[4, 30], [20, 28], [24, 34], [31, 34], [31, 36], [6, 36]], '#5c98d0'); R(y, 5, 29, 14, 2, '#5c3c50'); R(y, 6, 32, 12, 1, '#fcf4ec'); R(y, 17, 29, 3, 6, '#f8a038');
  for (const a of [9, 33]) { klot(y, a + 0.5, 35, 4.4, 4.4, '#3c3050', false); klot(y, a + 0.5, 35, 2, 2, '#e8e0ec', false); }
  R(y, 1, 21, 1, 9, '#807890'); R(y, 0, 18, 4, 3, n ? '#80d8ff' : '#f86c6c');
});
function biltjuven(x, t) {
  const { W, H } = BT, fas = mod(t, 8);
  x.drawImage(fast('bt-himmel', W, 66, btHimmel), 0, 0);
  for (let i = 0; i < 12; i++) if (vag(fas, 8, 4 + (i % 3), i * 1.7) > 0.1) R(x, mod(i * 37, W), 49 + (i * 5) % 13, 4 - (i % 2), 1, i % 2 ? '#fcd08c' : '#9c94b8');
  for (let i = 0; i < 3; i++) { const X = Math.round(100 - fas * 6 + i * 11), Y = 18 + i * 3 - (i === 1 ? 5 : 0), v = Math.floor(t * 4 + i) % 2; R(x, X - 2, Y - v, 2, 1, '#5c4470'); P(x, X, Y, '#5c4470'); R(x, X + 1, Y - v, 2, 1, '#5c4470'); }
  rulla(x, fast('bt-fjarran', 160, 56, btFjarran), fas * 20, W);
  rulla(x, fast('bt-mitt', 320, H, btMitt), fas * 40, W);
  // vägen: trottoar, asfalt med långa skuggor och streck
  rulla(x, fast('bt-vag', 80, 20, (y) => { R(y, 0, 0, 80, 3, '#fcd8b0'); R(y, 0, 3, 80, 1, '#b07c88'); for (let i = 0; i < 80; i += 16) R(y, i, 0, 1, 3, '#d8a898'); R(y, 0, 4, 80, 16, '#74648c'); R(y, 0, 4, 80, 1, '#54446c'); R(y, 0, 12, 80, 8, '#6a5a84'); for (const i of [4, 44]) { R(y, i, 11, 18, 1, '#fcecc8'); } R(y, 0, 18, 80, 1, '#fcecc8'); for (const [a, b] of [[30, 7], [66, 15], [12, 15]]) R(y, a, b, 6, 1, '#84749c'); }), fas * 80, W, 70);
  // gåsen kommer ikapp och tappar igen
  const gu = klamp((fas - 1.6) / 4.6), gx = Math.round(-44 + Math.sin(gu * Math.PI) * 46), n8 = Math.floor(t * 8) % 2;
  if (gx > -42) { ellips(x, gx + 20, 82, 16, 2, 'rgba(44,24,68,0.45)'); x.drawImage(btGas(n8), gx, 43 + (Math.floor(t * 11) % 2)); }
  // bilen
  const bx = 58 + Math.round(vag(fas, 8, 1) * 5), sk = Math.floor(t * 6) % 3 === 0 ? 1 : 0;
  ellips(x, bx + 37, 87, 36, 2, 'rgba(44,24,68,0.5)');
  for (let k = 0; k < 4; k++) { const a = mod(t * 2 + k / 4, 1); klot(x, bx - 2 - a * 16, 81 - a * 5, 1 + a * 2, 1 + a * 2, '#d8b4b8', false); }
  x.drawImage(btBil(Math.floor(t * 10) % 2), bx, 43 + sk);
  // blommor i förgrunden sveper förbi
  rulla(x, fast('bt-fram', 320, 18, (y) => { for (const a of [40, 210]) y.drawImage(figur('bt-agave', 34, 18, (z) => { for (const [dx, dy, f] of [[-15, 9, '#3c6c70'], [15, 9, '#2c4c60'], [-11, 14, '#5c9480'], [11, 14, '#3c6c70'], [-5, 16, '#84b88c'], [5, 16, '#5c9480'], [0, 17, '#84b88c']]) poly(z, [[14, 19], [17 + dx, 18 - dy], [20, 19]], f); }), a, 1); }), fas * 120, W, 73);
  // klockan
  const kl = '19:' + String(20 + Math.floor(fas * 2)); skylt(x, kl, W - 5 - TW(kl, BIG), 5, '#fff4d8', '#4c3064', BIG);
  // nyckelknippan: antalet lånade bilar
  klot(x, 8, 8.5, 3.6, 3.6, '#ffc848'); R(x, 7, 7, 2, 2, '#7c5ca0'); R(x, 11, 8, 8, 2, '#ffc848'); R(x, 15, 10, 1, 2, '#d88c38'); R(x, 18, 10, 1, 2, '#d88c38'); skylt(x, '7', 23, 5, '#fff4d8', '#4c3064', BIG);
}

// ---------- 2005 VALPARNA ----------
// Trädgården en sommardag: valpen Buster jagar en röd boll, plockar upp den och bär hem den till den lilla ljusa valpen
// som viftar på picknickfilten.
function vpBak(y) {
  const W = 128, H = 96;
  toning(y, 0, 0, W, 46, ['#4ca4e8', '#7cc4f2', '#b4e2f4', '#fcf4dc']);
  moln(y, 70, 25, 0.8, ['#ffffff', '#f8fafc', '#c4dcf0']); moln(y, 118, 30, 0.6, ['#ffffff', '#f8fafc', '#c4dcf0']);
  mark(y, W, 60, (i) => 41 + Math.sin(i / 17) * 4 + Math.sin(i / 7) * 1, [[0, '#a4d88c'], [2, '#84c47c']]); mark(y, W, 60, (i) => 47 + Math.sin(i / 11 + 2) * 2.5, [[0, '#84c470'], [1, '#64ac68']]);
  for (const [a, r] of [[60, 5], [68, 4], [92, 6], [54, 4]]) krona(y, a, 45, r, '#58a464');
  // staketet
  for (let i = 0; i < W; i += 8) { R(y, i, 47, 6, 15, '#fff4e0'); R(y, i + 1, 46, 4, 1, '#fff4e0'); R(y, i + 2, 45, 2, 1, '#fff4e0'); R(y, i, 47, 1, 15, '#ffffff'); R(y, i + 5, 47, 1, 15, '#d8bca8'); } for (const j of [50, 57]) { R(y, 0, j, W, 2, '#f4e0c8'); R(y, 0, j + 2, W, 1, '#c8a498'); }
  // gräset i mjuka fält
  R(y, 0, 61, W, 35, '#68b454'); for (let j = 0; j < 35; j++) for (let i = 0; i < W; i++) if (mod(i - j * 0.8, 32) < 16) P(y, i, 61 + j, '#74c05c'); R(y, 0, 61, W, 1, '#4c9850'); R(y, 0, 62, W, 1, '#5aa650');
  for (let k = 0; k < 26; k++) { const a = Math.floor(hash(k, 3) * W), b = 64 + Math.floor(hash(k, 7) * 30); P(y, a, b, '#4c9850'); P(y, a - 1, b - 1, '#a0dc74'); P(y, a + 1, b - 1, '#4c9850'); }
  // blommor vid staketet
  for (let k = 0; k < 11; k++) { const a = 44 + k * 8 + (k % 2) * 2, h = 6 + (k * 5) % 5, f = ['#f8688c', '#ffd048', '#b480e0', '#ffffff'][k % 4]; R(y, a, 64 - h, 1, h, '#3c8848'); P(y, a + 1, 63 - (h >> 1), '#64ac50'); klot(y, a + 0.5, 63 - h, 2, 2, f); P(y, a, 63 - h, '#f8a030'); }
  // äppelträdet till vänster och hundkojan under det
  cyl(y, 9, 22, 7, 44, '#9c6848'); R(y, 7, 63, 11, 3, '#74483c'); y.drawImage(figur('vp-krona', 54, 40, (z) => { krona(z, 16, 22, 13, '#4c9c54'); krona(z, 37, 23, 12, '#4c9c54'); krona(z, 27, 14, 13, '#58ac58'); for (const [a, b] of [[12, 20], [24, 11], [38, 20], [31, 24], [18, 29], [43, 27]]) klot(z, a, b, 2, 2, '#e84c44'); }), -14, 0);
  y.drawImage(figur('vp-koja', 40, 36, (z) => { const r = ramp('#4c94b8'); R(z, 6, 15, 28, 19, r.base); R(z, 6, 15, 2, 19, r.hi); R(z, 30, 15, 4, 19, r.lo); for (let j = 19; j < 34; j += 4) R(z, 6, j, 28, 1, r.lo); poly(z, [[1, 17], [20, 2], [39, 17], [34, 17], [20, 7], [6, 17]], '#f0805c'); poly(z, [[7, 16], [20, 7], [33, 16]], r.hi); poly(z, [[1, 17], [20, 2], [21, 5], [5, 17]], '#fcac80'); ellips(z, 20, 25, 7, 6, '#fff4e0'); R(z, 13, 25, 15, 9, '#fff4e0'); ellips(z, 20, 26, 5, 5, '#3c2c50'); R(z, 15, 26, 11, 8, '#3c2c50'); R(z, 17, 11, 7, 3, '#fff4e0'); }), 12, 33);
  // picknickfilten
  for (let j = 0; j < 15; j++) for (let i = 0; i < 50; i++) { const X = 74 + i - j * 0.6 + 6, a = Math.floor(i / 5) % 2, b = Math.floor(j / 3) % 2; P(y, X, 73 + j, a && b ? '#e0504c' : a || b ? '#f48c80' : '#fff4e4'); } for (let i = 0; i < 50; i++) P(y, 71 + i, 88, '#4c9850');
  y.drawImage(figur('vp-korg', 22, 20, (z) => { for (let k = 0; k <= 20; k++) { const v = Math.PI + (k / 20) * Math.PI; R(z, 11 + Math.cos(v) * 8, 11 + Math.sin(v) * 9, 1, 1, '#a86c3c'); } for (let j = 0; j < 8; j++) for (let i = 0; i < 18 - (j > 5 ? 2 : 0); i++) P(z, 2 + i + (j > 5 ? 1 : 0), 11 + j, (Math.floor(i / 2) + j) % 2 ? '#d49c5c' : i > 12 ? '#945c38' : '#b87c48'); R(z, 1, 10, 20, 2, '#e8bc7c'); klot(z, 7, 9, 2.6, 2.6, '#e84c44'); klot(z, 13, 9, 3, 2.4, '#fce0a0'); }), 104, 64);
}
// Buster från sidan (springer åt höger): n = löpbild 0–5, 6 = sitter
const VPV = '#fff4e4', VPB = '#b8703c';
const vpBuster = (n, boll) => figur('vp-bu' + n + (boll ? 'b' : ''), 44, 34, (y) => {
  const v = ramp(VPV), b = ramp(VPB), f = (n / 6) * PI2, st = Math.sin(f), up = n === 6 ? 0 : Math.round(Math.cos(f * 1) * 1.4), oy = 1 - up;
  const tass = (a, fa, c) => { const s = Math.sin(fa), l = Math.max(0, Math.cos(fa)) * 3; streck(y, a, 22 + oy, a + s * 4, 30 - l, c, 3); R(y, a + s * 4 - 1, 30 - l, 4, 2, c); };
  // svansen med vit tipp
  streck(y, 9, 17 + oy, 4, 11 + oy + st * 2, b.base, 3); streck(y, 4, 11 + oy + st * 2, 3, 8 + oy + st * 2, v.hi, 3);
  tass(9, f + 2.2, '#c09c98'); tass(22, f + 1, '#c09c98');
  klot(y, 17, 19 + oy, 11, 6.4, VPV); klot(y, 14, 16.6 + oy, 7, 4, VPB, false); R(y, 10, 14 + oy, 6, 1, b.hi);
  tass(13, f + 3.4, v.base); tass(26, f, v.base);
  klot(y, 26, 17 + oy, 5, 6, VPV); R(y, 24, 17 + oy, 7, 2, '#3c78d0'); klot(y, 29, 20 + oy, 1.8, 1.8, '#ffcc40');
  // huvudet med långa mjuka öron
  klot(y, 30, 10 + oy, 8, 7.4, VPB); klot(y, 34.5, 13 + oy, 5.4, 4, VPV, false); R(y, 33, 4 + oy, 2, 7, v.base); 
  R(y, 32, 8 + oy, 2, 4, '#281c38'); P(y, 32, 8 + oy, '#ffffff'); R(y, 37, 8 + oy, 2, 3, '#281c38'); P(y, 37, 8 + oy, '#ffffff'); R(y, 38, 11 + oy, 3, 2, '#3c2438');
  streck(y, 25, 7 + oy, 22 - st, 15 + oy + st * 2, b.lo, 5); streck(y, 24, 7 + oy, 22 - st, 13 + oy + st * 2, b.base, 3);
  if (boll) { klot(y, 39, 16.5 + oy, 3.6, 3.6, '#e84440'); } else { R(y, 34, 16 + oy, 4, 1, '#8c4840'); R(y, 35, 17 + oy, 3, 2 + (n % 3 === 0), '#f88088'); }
});
const vpLjus = (n) => figur('vp-lj' + n, 30, 32, (y) => {
  // lilla ljusa valpen sitter vänd mot betraktaren, svansen viftar
  const F = '#f4c888', r = ramp(F); streck(y, 23, 25, 27, 21 + n * 3, r.base, 3); klot(y, 14, 23, 8.4, 8, F); klot(y, 14, 24, 4.6, 6, '#fff4e4', false); klot(y, 8, 29, 3.6, 2, r.hi); klot(y, 20, 29, 3.6, 2, F); R(y, 10, 25, 3, 5, '#fff4e4'); R(y, 15, 25, 3, 5, '#fff4e4');
  klot(y, 14, 11, 9, 8, F); klot(y, 14, 14.5, 4.6, 3.4, '#fff4e4', false); for (const s of [-1, 1]) { klot(y, 14 + s * 9, 11 - n, 3, 5.4, s < 0 ? '#d89858' : '#c07c4c', false); }
  for (const a of [9, 17]) { R(y, a, 9, 3, 4, '#281c38'); P(y, a, 9, '#ffffff'); } R(y, 13, 13, 3, 2, '#3c2438'); R(y, 12, 16, 2, 1, '#8c4840'); R(y, 15, 16, 2, 1, '#8c4840'); if (n) R(y, 13, 17, 2, 2, '#f88088'); R(y, 8, 19, 12, 2, '#e86c9c');
});
const vpBoll = (x, X, Y) => x.drawImage(figur('vp-boll', 13, 13, (y) => { klot(y, 6.5, 6.5, 5, 5, '#e84440'); R(y, 2, 6, 9, 2, '#fff4e4'); R(y, 8, 6, 3, 2, '#d8bca8'); }), Math.round(X - 6), Math.round(Y - 6));
const HJ = ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'];
const hjarta = (x, X, Y, f, g) => { HJ.forEach((r, j) => { for (let i = 0; i < 7; i++) if (r[i] === '#') P(x, X + i, Y + j, f); }); P(x, X + 1, Y + 1, g); };
const BENET = ['.##...##.', '#########', '#########', '.##...##.'];
function valparna(x, t) {
  const W = 128, fas = mod(t, 8), G = 91;
  x.drawImage(fast('vp-bak', W, 96, vpBak), 0, 0);
  // fjärilen
  { const X = 60 + vag(fas, 8, 1) * 26, Y = 52 + vag(fas, 8, 3) * 6, v = Math.floor(t * 8) % 2; R(x, X - 2 + v, Y - 1, 2 - v, 3, '#ffd048'); R(x, X + 1, Y - 1, 2 - v, 3, '#f8a030'); R(x, X, Y - 1, 1, 3, '#4c3050'); }
  x.drawImage(vpLjus(Math.floor(t * 6) % 2), 80, 51 - (fas > 5.6 && fas < 7 ? Math.round(Math.abs(Math.sin((fas - 5.6) * 6.7)) * 4) : 0));
  // bollen studsar in från vänster till höger; Buster fångar den vid 2,8 s, bär hem den och skickar iväg den igen
  let px, bild, spegel = false, boll = false, bx = null, by = 0, hopp = 0;
  if (fas < 2.8) { const u = fas / 2.8; px = -60 + u * 104; bild = Math.floor(t * 12) % 6; bx = -6 + u * 90; by = G - 6 - Math.abs(Math.cos(u * Math.PI * 2.5)) * 26 * (1 - u * 0.75); if (fas > 2.4) hopp = Math.sin(((fas - 2.4) / 0.4) * Math.PI) * 5; }
  else if (fas < 5.6) { const u = (fas - 2.8) / 2.8; px = 44 - mjuk(u < 0.5 ? u * 2 : 2 - u * 2) * 34; spegel = u < 0.5; bild = Math.floor(t * 10) % 6; boll = true; }
  else if (fas < 6.6) { px = 44; bild = 6; boll = fas < 6; if (!boll) { const u = (fas - 6) / 0.6; bx = 84 + u * 56; by = G - 8 - Math.sin(u * Math.PI) * 14; } }
  else { const u = (fas - 6.6) / 1.4; px = 44 + u * 92; bild = Math.floor(t * 12) % 6; }
  const X = Math.round(px), Y = G - 32 - Math.round(hopp);
  ellips(x, X + 20, G + 1, 14 - hopp, 1, 'rgba(36,72,56,0.45)');
  if (bx !== null) { ellips(x, Math.round(bx), G + 1, 4, 1, 'rgba(36,72,56,0.4)'); }
  if (spegel) speglad(x, vpBuster(bild, boll), X, Y); else x.drawImage(vpBuster(bild, boll), X, Y);
  if (bx !== null) vpBoll(x, bx, by);
  if (fas > 2.8 && fas < 3.5) { const a = (fas - 2.8) / 0.7; for (let k = 0; k < 6; k++) stjarna(x, Math.round(84 + Math.cos(k * 1.05) * (5 + a * 10)), Math.round(G - 16 + Math.sin(k * 1.05) * (5 + a * 9)), '#fff4b0', a < 0.6 ? 1 : 0); }
  if (fas > 5.6 && fas < 7) { const a = (fas - 5.6) / 1.4; hjarta(x, Math.round(91 + Math.sin(a * 6) * 2), Math.round(46 - a * 14), '#f04c78', '#ffd0dc'); }
  // namnskylten och benräknaren
  const namn = $t('BUSTER'), w = TW(namn) + 16, ruta = (a, b) => { R(x, a + 1, 3, b - 2, 12, '#74485c'); R(x, a, 4, b, 10, '#74485c'); R(x, a + 1, 4, b - 2, 10, '#fff8ec'); R(x, a + 1, 13, b - 2, 1, '#e8ccb8'); };
  ruta(3, w); hjarta(x, 6, 6, '#f04c78', '#ffd0dc'); T(x, namn, 15, 6, '#74485c');
  ruta(W - 33, 30); BENET.forEach((r, j) => { for (let i = 0; i < 9; i++) if (r[i] === '#') P(x, W - 30 + i, 7 + j, j < 2 ? '#e8bc7c' : '#c08c58'); }); T(x, String(fas > 2.8 ? 13 : 12), W - 17, 6, '#74485c');
}

export const GLIMTAR = [
  { id: 'galentaxi', titel: $t('TURBOTAXI'), ar: 1999, studio: $t('TORA'), w: 160, h: 120, rita: turbotaxi },
  { id: 'haloo', titel: $t('GLORIA'), ar: 2001, studio: $t('ORBITAL'), w: 160, h: 90, rita: gloria },
  { id: 'marcosolsken', titel: $t('PIPO SOLSKEN'), ar: 2002, studio: $t('SVAMPSTUDION'), w: 160, h: 90, rita: pipoSolsken },
  { id: 'gtasa', titel: $t('BILTJUVEN: SOLKUSTEN'), ar: 2004, studio: $t('ASFALT'), w: 160, h: 90, rita: biltjuven },
  { id: 'valparna', titel: $t('VALPARNA'), ar: 2005, studio: $t('SVAMPSTUDION'), w: 128, h: 96, rita: valparna },
];
