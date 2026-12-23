// Spelglimtar för telefonerna (app-butiken). Omritade i 0.24.0. Samma format som BAS i ../glimtar.js.
// SOCKERSTORMEN och TUNNELRUSH är stående, som på en telefon; KATAPULTKRIGET ligger.
import { SMALL, BIG, R, P, T, TW, TK, mod, hash, toning, fast, ramp, klot, cyl, lada, figur } from '../pix.js';
import { linje, poly, ell, moln } from './e.js';
import { $t } from '../../core/i18n.js';

const TAU = Math.PI * 2, kl = (v) => Math.max(0, Math.min(1, v));
const studs = (p) => { const q = kl(p); return q < 0.6 ? 1 - (q / 0.6) * (q / 0.6) : q < 0.85 ? 0.12 * Math.sin(((q - 0.6) / 0.25) * Math.PI) : 0; };   // höjd 1 → 0 med en liten studs

// ---------- 2009 KATAPULTKRIGET ----------
// Lunnefåglarna skjuter sig själva med en träkatapult mot strandkrabbornas borg av tunnor och drivved.
function kkFagel(b, flyg) {
  return figur('kk-fagel' + b + (flyg ? 'f' : ''), 26, 24, (y) => {
    const c = '#3c3c64', r = ramp(c);
    if (flyg) { poly(y, b ? [[12, 11], [2, 3], [7, 13]] : [[12, 12], [1, 17], [8, 16]], r.lo); R(y, 5, 18, 5, 2, '#f08438'); R(y, 4, 20, 4, 1, '#f08438'); }
    else { R(y, 9, 20, 3, 2, '#f08438'); R(y, 14, 20, 3, 2, '#f08438'); }
    klot(y, 12, 13, 7.5, 7.5, c); ell(y, 14.5, 15.4, 4.6, 5, '#f8f4ec'); ell(y, 16, 17, 3, 3.4, '#d8d4e4');
    klot(y, 13, 7.6, 6, 5.8, c); ell(y, 15.6, 8.2, 3.6, 3.8, '#fffaf0'); R(y, 15, 7, 2, 2, '#241c3c'); P(y, 15, 7, '#ffffff');
    // pilotmössans glasögon och näbben
    R(y, 7, 4, 10, 2, '#b8683c'); R(y, 13, 2, 5, 4, '#d8d0dc'); R(y, 14, 3, 3, 2, '#7cd0ec'); P(y, 14, 3, '#ffffff');
    poly(y, [[18, 5.5], [23, 8], [24, 11], [18, 12]], '#f08438'); R(y, 18, 6, 2, 5, '#4c6cb0'); R(y, 20, 7, 1, 5, '#ffd06c'); R(y, 19, 11, 5, 1, '#c8504c');
    if (flyg) poly(y, b ? [[13, 12], [6, 2], [16, 8]] : [[13, 11], [5, 17], [15, 16]], r.base); else { ell(y, 8, 14 - b, 2.4, 4.4, r.lo); }
    R(y, 8, 11, 8, 2, '#e04848'); R(y, 8, 11, 8, 1, '#ff8470');
  });
}
function kkKrabba(b, radd) {
  return figur('kk-krabba' + b + (radd ? 'r' : ''), 28, 22, (y) => {
    const c = '#f0788c', r = ramp(c), u = radd ? -4 : b;
    for (const s of [-1, 1]) { for (let k = 0; k < 3; k++) linje(y, 14 + s * 5, 16, 14 + s * (8 + k * 1.4), 20 - k + (b && k === 1 ? 1 : 0), r.lo); linje(y, 14 + s * 6, 14, 14 + s * 10, 11 + u, r.base, 2); klot(y, 14 + s * 10.5, 9 + u, 3.2, 3.2, c); R(y, 14 + s * 10.5 - (s > 0 ? 0 : 1), 5 + u, 1, 3, '#fff0e4'); }
    klot(y, 14, 14.5, 8, 5.4, c); ell(y, 14, 17, 4.6, 2, '#ffe0cc');
    // hinkhjälmen
    poly(y, [[9, 3], [19, 3], [21, 10], [7, 10]], '#4c9cdc'); poly(y, [[9, 3], [12, 3], [11, 10], [7, 10]], '#8cd0f4'); R(y, 17, 4, 3, 6, '#3470b0'); R(y, 6, 9, 16, 2, '#f4c84c'); R(y, 6, 9, 16, 1, '#fff0a8');
    for (const e of [11, 16]) { R(y, e - 1, 11, 3, radd ? 4 : 3, '#ffffff'); R(y, e, 12, 1, 2, '#241c3c'); } R(y, 12, 16, 4, radd ? 2 : 1, '#8c3450');
  });
}
// vriden bjälke eller tunna runt sin mitt
function kkBit(x, cx, cy, w, h, a, c) {
  const r = ramp(c), C = Math.cos(a), S = Math.sin(a), pt = (u, v) => [cx + u * C - v * S, cy + u * S + v * C], q = (u0, v0, u1, v1, f) => poly(x, [pt(u0, v0), pt(u1, v0), pt(u1, v1), pt(u0, v1)], f), W = w / 2, V = h / 2;
  q(-W - 1, -V - 1, W + 1, V + 1, r.kant); q(-W, -V, W, V, r.base); q(-W, -V, W, -V + Math.max(1, h * 0.25), r.hi); q(-W, V - Math.max(1, h * 0.25), W, V, r.lo);
}
const kkTunna = () => figur('kk-tunna', 18, 20, (y) => { for (let j = 0; j < 17; j++) { const w = 6.4 + Math.sin((j / 16) * Math.PI) * 1.6, r = ramp(j === 4 || j === 12 ? '#8c84a4' : '#c07c48'); for (let i = -Math.round(w); i < w; i++) { const u = i / w; P(y, 9 + i, 1 + j, u < -0.6 ? r.base : u < -0.1 ? r.hi : u < 0.45 ? r.base : u < 0.8 ? r.lo : r.dk); } } for (const a of [5, 9, 13]) R(y, a, 6, 1, 6, '#94583c'); });
function argaFaglar(x, t) {
  const W = 192, H = 108, L = 6, s = mod(t, L), f = s / L, V = [36, 74];
  x.drawImage(fast('kk-bak', W, H, (y) => {
    toning(y, 0, 0, W, 66, ['#68b4ec', '#94d0f4', '#c0e8f4', '#f0f4dc']); ell(y, 88, 16, 10, 10, '#fff4bc'); ell(y, 88, 16, 7.6, 7.6, '#fffdf0');
    moln(y, 54, 32, [[0, 0, 6], [10, 0, 9], [21, 0, 5]], '#ffffff', '#f0f4fa', '#b8d8ec'); moln(y, 132, 24, [[0, 0, 5], [9, 0, 7], [18, 0, 4]], '#ffffff', '#f0f4fa', '#b8d8ec');
    for (const [a, w, h, c] of [[70, 50, 16, '#9cc4dc'], [112, 60, 11, '#acd0e0'], [98, 26, 21, '#8cb8d4']]) poly(y, [[a - w / 2, 66], [a - w * 0.3, 66 - h * 0.8], [a - w * 0.05, 66 - h], [a + w * 0.2, 66 - h * 0.7], [a + w * 0.32, 66 - h * 0.75], [a + w / 2, 66]], c);
    R(y, 0, 65, W, 43, '#3c9cc0'); R(y, 0, 65, W, 1, '#d8f4f0'); R(y, 0, 66, W, 8, '#5cb4cc'); R(y, 0, 90, W, 18, '#2c80ac');
    // klipporna
    const klippa = (p, x0, x1, topp) => { const r = ramp('#b89484'); poly(y, p, r.base); poly(y, [[x0 + 1, topp + 6], [x0 + (x1 - x0) * 0.24, topp + 6], [x0 + (x1 - x0) * 0.2, 108], [x0 + 1, 108]], r.hi); poly(y, [[x1 - (x1 - x0) * 0.3, topp + 6], [p[2][0], p[2][1]], [p[3][0], p[3][1]], [x1 - (x1 - x0) * 0.4, 108]], r.lo); for (let i = 0; i < 9; i++) { const a = x0 + 4 + hash(i, x1) * (x1 - x0 - 18), b = topp + 11 + hash(i, x1 + 1) * (96 - topp); R(y, a, b, 6 + (i % 3) * 3, 1, r.lo); R(y, a, b + 1, 4 + (i % 2) * 3, 1, r.hi); } };
    klippa([[-2, 88], [66, 88], [62, 98], [56, 109], [-2, 109]], -2, 64, 86); klippa([[118, 92], [194, 92], [194, 100], [194, 109], [126, 109]], 120, 194, 90);
    const g = ramp('#6cbc54'); R(y, 0, 86, 68, 4, g.base); R(y, 0, 86, 68, 1, g.ljus); for (let i = 0; i < 12; i++) { R(y, i * 6, 90, 3, 1 + ((i * 5) % 3), g.base); R(y, i * 6 + 3, 90, 1, 1, g.lo); } for (const a of [3, 58, 63]) { R(y, a, 83, 1, 3, g.lo); R(y, a - 1, 81, 3, 2, a === 58 ? '#fff4c0' : '#f49cb8'); P(y, a, 82, '#f0b83c'); }
    const m = ramp('#f0d498'); R(y, 116, 90, 80, 4, m.base); R(y, 116, 90, 80, 1, m.ljus); for (let i = 0; i < 13; i++) R(y, 117 + i * 6, 94, 4, 1 + ((i * 7) % 3), m.base); klot(y, 124, 89, 2.4, 2, '#f8b0a0'); R(y, 184, 87, 5, 3, '#f0788c');
  }), 0, 0);
  for (let i = 0; i < 16; i++) { const Y = 69 + (i % 8) * 5, X = mod(i * 41 + Math.sin(f * TAU + i) * 5, 62) + 62, w = 4 + (i % 3) * 3; if (X + w < 118) R(x, X, Y, w, 1, i % 3 ? '#8cd4e0' : '#e4faf4'); }
  { const g = Math.sin(f * TAU * 2) * 1.5; R(x, 60, 101 + g, 58, 1, '#e4faf4'); R(x, 64, 104 + g, 48, 1, '#8cd4e0'); }
  // borgen: varje del har plats, vridning och hur den flyger när fågeln landar; den byggs upp igen i slutet
  const TR = 2.45, d = s - TR, ihop = s > 5, bygg = (k) => (ihop ? studs((s - 5 - k * 0.09) / 0.55) : 0), slag = d > 0 && !ihop ? d : 0, fall = (y0, vy, golv) => Math.min(golv, y0 + vy * slag + 95 * slag * slag);
  for (const [X, k] of [[132, 0], [171, 1]]) x.drawImage(kkTunna(), X - 9, Math.round(73 - bygg(k) * 80));
  const tr = '#d89c60'; const kr0 = kkKrabba(Math.floor(t * 4) % 2, slag > 0 && slag < 1.4);
  if (slag < 0.5) x.drawImage(kr0, 138, 70);
  kkBit(x, 152 + slag * 3 * (slag < 1 ? 1 : 1 / slag), Math.min(86, 69 + Math.min(17, slag * slag * 60)) - bygg(2) * 90, 52, 4, slag ? Math.min(0.22, slag * 0.6) * (slag > 0.5 ? 0.35 : 1) : 0, tr);
  { const v = Math.min(1, slag / 0.9); kkBit(x, 141 - v * 14, fall(58, -46, 87) - bygg(3) * 90, 4, 18, -v * 1.57, tr); kkBit(x, 163 + v * 16, fall(58, -38, 86) - bygg(4) * 90, 4, 18, v * 1.57, tr); kkBit(x, 152 + v * 22, fall(47, -62, 82) - bygg(5) * 90, 32, 4, v * 3.14, '#b87848'); }
  // nedersta krabban kravlar upp på vraket och vinkar
  if (slag >= 0.5) { const p = kl((slag - 0.5) / 0.5); x.drawImage(kkKrabba(Math.floor(t * 5) % 2, p < 1), Math.round(138 + p * 22), Math.round(70 - p * 5 - Math.sin(p * Math.PI) * 14)); }
  // översta krabban hoppar i havet med ett plask
  if (!slag) x.drawImage(kkKrabba(Math.floor(t * 4 + 1) % 2, s > 1.9 && s < 3), 138, Math.round(48 - bygg(6) * 90)); else { const p = slag / 1.25, X = 138 - p * 46, Y = 48 - 60 * p + 112 * p * p; if (p < 1) x.drawImage(kkKrabba(Math.floor(t * 12) % 2, true), Math.round(X), Math.round(Y)); else if (p < 1.6) for (let k = 0; k < 9; k++) { const q = (p - 1) / 0.6, a = Math.PI * (0.15 + 0.7 * (k / 8)); R(x, 104 - Math.cos(a) * q * 16, 100 - Math.sin(q * Math.PI) * Math.sin(a) * 20, 2, 2, k % 2 ? '#ffffff' : '#a4e4ec'); } }
  // flaggan
  if (!slag) { const X = 164, Y = 27 - bygg(6) * 90; R(x, X, Y, 1, 18, '#8c5c4c'); for (let i = 0; i < 11; i++) R(x, X + 1 + i, Y + Math.sin(i * 0.7 - f * TAU * 6) * (i * 0.12), 1, 7, i < 4 ? '#ffb0bc' : '#f0788c'); }
  // katapulten: armen vevas ned, släpper och svänger upp
  const arm = s < 0.95 ? 5.1 + (2.86 - 5.1) * kl((s - 0.1) / 0.6) : s < 1.07 ? 2.86 + 2.3 * kl((s - 0.95) / 0.12) : 5.16 - Math.sin(Math.min(1, (s - 1.07) / 0.5) * TAU * 1.5) * 0.14 * (1 - kl((s - 1.07) / 0.5)) - 0.06, tip = (r) => [V[0] + Math.cos(arm) * r, V[1] + Math.sin(arm) * r];
  const vantar = (X, k) => { const h = Math.max(0, Math.sin(t * TAU * (k ? 1 : 1) + k * 2)) * (slag > 0 && slag < 2 ? 6 : 1.4); x.drawImage(kkFagel(h > 0.7 ? 1 : 0), X, Math.round(65 - h)); };
  vantar(-3, 0);
  x.drawImage(figur('kk-vagn', 44, 34, (y) => { const c = '#a8683c', r = ramp(c); lada(y, 3, 20, 38, 5, 2, c); poly(y, [[18, 21], [23, 6], [26, 6], [31, 21], [27, 21], [24.5, 12], [22, 21]], r.hi); poly(y, [[25, 6], [26, 6], [31, 21], [28, 21]], r.lo); for (const a of [9, 35]) { klot(y, a, 27, 5.6, 5.6, '#7c5048'); ell(y, a, 27, 3.8, 3.8, '#c08858'); for (const [p, q] of [[1, 0], [0, 1]]) linje(y, a - p * 4, 27 - q * 4, a + p * 3, 27 + q * 3, '#7c5048'); ell(y, a, 27, 1.4, 1.4, '#f0b83c'); } }), 12, 55);
  const [ax, ay] = tip(25), [bx, by] = tip(-6); linje(x, bx - 1, by - 1, ax - 1, ay - 1, '#5c3440', 5); linje(x, bx, by, ax, ay, '#c8844c', 3); linje(x, bx, by, ax, ay, '#f0b878'); klot(x, bx + 1, by + 1, 4.4, 4.4, '#8c84a4'); klot(x, V[0], V[1], 2.4, 2.4, '#f0b83c');
  ell(x, ax + 1, ay + 1, 6, 4, '#5c3440'); ell(x, ax + 1, ay + 1, 5, 3, '#d89c60'); ell(x, ax + 1, ay, 4, 1.6, '#8c5444');
  // smällen: stjärnor och damm
  if (d > 0 && d < 0.7) { const p = d / 0.7; for (let k = 0; k < 7; k++) { const a = k * 0.9, r = 5 + p * 24, q = 5 * (1 - p) + 1; klot(x, 152 + Math.cos(a) * r, 52 + Math.sin(a) * r * 0.7, q, q, '#f8f0e0', false); } for (let k = 0; k < 8; k++) { const a = k * 0.785 + 0.3, r = 8 + p * 30; R(x, 152 + Math.cos(a) * r - 1, 52 + Math.sin(a) * r * 0.8, 3, 1, '#ffd45c'); R(x, 152 + Math.cos(a) * r, 51 + Math.sin(a) * r * 0.8, 1, 3, '#ffd45c'); } }
  // piloten: hoppar i skeden, flyger i en båge och studsar ned bredvid borgen
  const A = [46, 50], B = [148, 50]; let F = null, fl = false;
  if (s < 0.95) F = [ax - 12, ay - 21]; else if (s < 1.07) F = [ax - 12, ay - 20]; else if (s < TR) { const p = (s - 1.07) / (TR - 1.07); F = [A[0] + (B[0] - A[0]) * p - 12, A[1] + (B[1] - A[1]) * p - Math.sin(p * Math.PI) * 31 - 12]; fl = true; } else if (s < 5) { const p = kl(d / 0.8); F = [136 - p * 8, 38 - Math.sin(p * Math.PI) * 14 + p * p * 28 - (p === 1 ? Math.abs(Math.sin((d - 0.8) * 5)) * 7 : 0)]; fl = p < 1; }
  if (s > 1.1 && s < 4.6) for (let i = 1; i < 15; i++) { const p = i / 15; if (1.07 + p * (TR - 1.07) > s) break; const r = i % 3 === 0 ? 2.6 : 1.6; ell(x, A[0] + (B[0] - A[0]) * p, A[1] + (B[1] - A[1]) * p - Math.sin(p * Math.PI) * 31, r, r, '#ffffff'); }
  if (s > 5.2) { const p = kl((s - 5.2) / 0.7); F = [-3 + (ax - 12 + 3) * p, 65 + (ay - 21 - 65) * p - Math.sin(p * Math.PI) * 14]; }
  if (F) x.drawImage(kkFagel(Math.floor(t * (fl ? 9 : 3)) % 2, fl), Math.round(F[0]), Math.round(F[1]));
  // överst: fåglar kvar, poäng och stjärnorna
  const po = String(d < 0 || ihop ? 12000 : 12000 + Math.round(kl(d / 0.9) * 269) * 50), pw = TW(po, BIG); R(x, W - 14 - pw, 4, pw + 10, 14, '#2c4478'); R(x, W - 13 - pw, 3, pw + 8, 16, '#2c4478'); R(x, W - 13 - pw, 3, pw + 8, 1, '#a4dcf8'); T(x, po, W - 9 - pw, 7, '#ffffff', BIG);
  for (let i = 0; i < 3; i++) { const X = 10 + i * 15; if (i === 2 && s > 1 && !ihop) { ell(x, X, 11, 5, 5, '#4c84b8'); ell(x, X, 11, 4, 4, '#80c0e8'); continue; } ell(x, X, 11, 5, 5, '#2c2c50'); ell(x, X + 1, 11.6, 3.2, 3.4, '#fffaf0'); R(x, X + 1, 10, 1, 2, '#241c3c'); R(x, X + 4, 10, 3, 3, '#f08438'); }
  if (s > 3.4 && s < 5.1) for (let i = 0; i < 3; i++) { const p = kl((s - 3.4 - i * 0.25) / 0.2); if (!p) continue; const X = 74 + i * 20, Y = i === 1 ? 31 : 35, q = p < 1 ? 11 - p * 3 : 8, st = (r, c) => poly(x, Array.from({ length: 10 }, (_, k) => { const a = -Math.PI / 2 + (k * Math.PI) / 5, z = k % 2 ? r * 0.5 : r; return [X + Math.cos(a) * z, Y + Math.sin(a) * z]; }), c); st(q + 2, '#a8583c'); st(q, '#ffc83c'); st(q * 0.55, '#fff0a0'); }
}

// ---------- 2012 SOCKERSTORMEN – stående ----------
// Bakverk i rad på konditoriets bricka. En virvelvind av florsocker sveper fram och lägger upp nya.
const SS = (typ) => figur('ss' + typ, 14, 14, (y) => {
  if (typ === 0) { const r = ramp('#d88c44'); klot(y, 7, 7, 5.6, 5.2, '#d88c44', false); for (let a = 0; a < 13; a += 0.12) { const q = 0.5 + a * 0.34; if (q < 4.8) P(y, 7 + Math.cos(a) * q, 7 + Math.sin(a) * q * 0.92, r.dk); } for (const [a, b] of [[4, 4], [8, 3], [10, 7], [6, 10], [3, 8]]) P(y, a, b, '#ffffff'); }   // kanelbulle
  if (typ === 1) { poly(y, [[1, 8], [13, 8], [11, 13], [3, 13]], '#d8944c'); R(y, 1, 8, 12, 1, '#f8cc84'); for (const a of [4, 7, 10]) R(y, a, 9, 1, 4, '#a8643c'); ell(y, 7, 7, 5.4, 2.6, '#ffd838'); klot(y, 7, 4.6, 3.6, 3, '#fff8e8'); P(y, 7, 1, '#fff8e8'); P(y, 9, 4, '#e8c090'); ell(y, 3.6, 6.6, 1.4, 0.8, '#fff8a8'); }   // citronpaj
  if (typ === 2) { klot(y, 7, 7, 5.8, 5.4, '#d8965c', false); klot(y, 7, 6.2, 5.6, 4.8, '#f47cb0', false); ell(y, 7, 6.6, 1.8, 1.5, '#8c4468'); R(y, 6, 7, 2, 1, '#d8965c'); for (const [a, b, c] of [[4, 4, '#ffffff'], [8, 3, '#ffe05c'], [10, 6, '#8ce8f0'], [3, 7, '#ffe05c'], [5, 9, '#ffffff'], [9, 9, '#ffe05c']]) P(y, a, b, c); }   // munk
  if (typ === 3) { const r = ramp('#5cd0a0'); for (const Y of [4.2, 10.2]) klot(y, 7, Y, 5.8, 3, '#5cd0a0'); R(y, 2, 6, 10, 3, '#fff4e0'); R(y, 2, 8, 10, 1, '#dcc8bc'); for (let i = 2; i < 12; i += 2) { P(y, i, 6, r.lo); P(y, i, 9, r.dk); } }   // makron
  if (typ === 4) { poly(y, [[1, 7], [12, 3], [13, 6], [13, 13], [1, 13]], '#fff0dc'); R(y, 1, 9, 12, 2, '#e84858'); R(y, 1, 12, 12, 1, '#d8a47c'); R(y, 1, 7, 12, 1, '#ffffff'); poly(y, [[1, 7], [12, 3], [13, 6], [13, 7]], '#ffffff'); klot(y, 7.5, 4, 2.6, 2.8, '#f03c4c'); R(y, 6, 1, 3, 1, '#5cac4c'); P(y, 7, 4, '#ffd890'); P(y, 9, 5, '#ffd890'); }   // jordgubbstårta
  if (typ === 5) { poly(y, [[2, 7], [12, 7], [10.5, 13], [3.5, 13]], '#6c8cf0'); for (const a of [4, 7, 10]) R(y, a, 8, 1, 5, '#4458b4'); klot(y, 7, 5.6, 5.4, 3.6, '#9c6cdc'); klot(y, 6.6, 3.2, 3, 2.2, '#b88cf0'); for (const [a, b] of [[4, 6], [9, 5], [7, 3]]) { P(y, a, b, '#38286c'); P(y, a + 1, b, '#38286c'); } }   // blåbärsmuffin
});
const SS_BRADE = ['021345', '134210', '240313', '313232', '425203', '503124', '012435'].map((r) => r.split('').map(Number));
// efter bytet i kolumn 3: raden 2–4 på rad 3 försvinner och allt ovanför faller ett steg
const SS_BYTT = SS_BRADE.map((r) => r.slice()); SS_BYTT[2][3] = 2; SS_BYTT[3][3] = 3;
const SS_EFTER = SS_BYTT.map((r, j) => r.map((v, i) => (i < 2 || i > 4 || j > 3 ? v : j ? SS_BYTT[j - 1][i] : [5, 0, 1][i - 2])));
function ssBagare(jubel, b) {
  return figur('ss-bagare' + jubel + b, 32, 34, (y) => {
    const c = '#a8745c', r = ramp(c);
    for (let k = 0; k < 9; k++) { const a = -2.9 + k * 0.36; poly(y, [[15 + Math.cos(a - 0.2) * 9, 20 + Math.sin(a - 0.2) * 9], [15 + Math.cos(a) * 13, 20 + Math.sin(a) * 12], [15 + Math.cos(a + 0.2) * 9, 20 + Math.sin(a + 0.2) * 9]], '#7c4c58'); }
    klot(y, 15, 21, 10, 9.6, '#8c5c60', false); ell(y, 17, 21.5, 7.4, 7, '#f4d8b8'); klot(y, 24, 22, 2, 2, '#4a2c44'); for (const X of [15, 20]) { R(y, X, 18, 2, 3, '#3a2444'); P(y, X, 18, '#ffffff'); } R(y, 12, 22, 2, 1, '#f4a090'); R(y, 18, 25, 3, jubel ? 2 : 1, '#a84c5c');
    R(y, 8, 29, 16, 5, '#ffffff'); R(y, 8, 29, 16, 1, '#e8586c'); R(y, 20, 30, 4, 4, '#d4cce4');
    for (const s of [-1, 1]) klot(y, 15 + s * 11, (jubel ? 17 - b * 2 : 27 + (s > 0 ? b : -b)), 2.6, 2.6, '#f4d8b8');
    // mössan
    R(y, 9, 9, 13, 4, '#ffffff'); R(y, 9, 12, 13, 1, '#c8bcdc'); klot(y, 11, 6.5, 4.4, 4.4, '#fbf4f8', false); klot(y, 20, 6.5, 4.4, 4.4, '#e8dcec', false); klot(y, 15.5, 5, 5, 4.4, '#fffafc', false);
  });
}
function godiskross(x, t) {
  const W = 90, H = 160, L = 6, s = mod(t, L), f = s / L, C = 13, BX = 6, BY = 39;
  x.drawImage(fast('ss-bak', W, H, (y) => {
    toning(y, 0, 0, W, H, ['#f8b0c4', '#f49cbc', '#d880b8', '#a868b4']); for (let i = 0; i < W; i += 12) { y.globalAlpha = 0.16; R(y, i, 0, 6, H, '#ffffff'); y.globalAlpha = 1; }
    // markisen
    for (let i = 0; i < 9; i++) { const r = ramp(i % 2 ? '#fff4ec' : '#e8586c'); R(y, i * 10, 0, 10, 5, r.base); R(y, i * 10, 0, 10, 1, r.ljus); ell(y, i * 10 + 5, 5, 5, 3.6, r.base); R(y, i * 10 + 2, 7, 6, 1, r.lo); }
    // skylten
    R(y, 5, 11, 80, 24, '#5c2c5c'); R(y, 6, 10, 78, 26, '#5c2c5c'); R(y, 6, 11, 78, 23, '#7c3c74'); R(y, 6, 11, 78, 1, '#c87cb0');
    // brickan
    R(y, BX - 4, BY - 3, 6 * C + 8, 7 * C + 7, '#6c3450'); R(y, BX - 3, BY - 4, 6 * C + 6, 7 * C + 9, '#6c3450'); R(y, BX - 3, BY - 3, 6 * C + 6, 7 * C + 6, '#d89c5c'); R(y, BX - 3, BY - 3, 6 * C + 6, 1, '#ffdca0'); R(y, BX - 3, BY - 2, 1, 7 * C + 4, '#f4c080'); R(y, BX - 3, BY + 7 * C + 2, 6 * C + 6, 1, '#a4643c');
    for (let j = 0; j < 7; j++) for (let i = 0; i < 6; i++) R(y, BX + i * C, BY + j * C, C, C, (i + j) % 2 ? '#fbe8dc' : '#f4d8d0'); R(y, BX, BY, 6 * C, 1, '#d4a8a8');
    // disken
    R(y, 0, 137, W, 23, '#a8605c'); R(y, 0, 137, W, 3, '#f8d4b4'); R(y, 0, 137, W, 1, '#fff4e0'); R(y, 0, 140, W, 1, '#743c50'); for (let i = 0; i < 3; i++) { const X = 34 + i * 18; R(y, X, 142, 16, 16, '#743c50'); R(y, X + 1, 141, 14, 18, '#743c50'); R(y, X + 1, 142, 14, 15, '#fbe8dc'); R(y, X + 1, 142, 14, 1, '#ffffff'); R(y, X + 1, 156, 14, 1, '#d8a8a8'); }
    linje(y, 38, 153, 45, 146, '#d8944c', 3); linje(y, 38, 153, 45, 146, '#f8cc84'); P(y, 37, 155, '#a8643c'); P(y, 48, 145, '#a8643c');   // kavel
    linje(y, 56, 155, 59, 151, '#a8643c', 2); ell(y, 62.5, 147.5, 3.6, 3.6, '#8c84b4'); ell(y, 62.5, 147.5, 2.6, 2.6, '#fbe8dc'); linje(y, 60, 150, 65, 145, '#8c84b4');   // visp
    poly(y, [[73, 145], [83, 145], [79, 155], [77, 155]], '#6cb4e8'); R(y, 73, 145, 10, 2, '#a4e0f8'); klot(y, 78, 144.6, 3, 2, '#ffffff'); P(y, 78, 155, '#f47cb0');   // spritspåse
  }), 0, 0);
  // brädet: byt, blink, fall och till sist sockervirveln som lägger upp startbrickan igen
  const byt = kl((s - 0.4) / 0.35), blink = s > 0.85 && s < 1.25, borta = s > 1.25, fall = 1 - studs((s - 1.35) / 0.55), vx = s > 4 ? -16 + ((s - 4) / 1.7) * 124 : -99;
  x.save(); x.beginPath(); x.rect(BX, BY, 6 * C, 7 * C); x.clip();
  for (let j = 0; j < 7; j++) for (let i = 0; i < 6; i++) {
    const X = BX + i * C, nytt = vx > X + 6; let typ, rad = j, k = i;
    if (nytt) typ = SS_BRADE[j][i]; else if (!borta) { typ = SS_BRADE[j][i]; if (i === 3 && j === 2) rad = 2 + byt; else if (i === 3 && j === 3) rad = 3 - byt; } else { typ = SS_EFTER[j][i]; if (i > 1 && i < 5 && j < 4) rad = j - 1 + fall; }
    const tre = !nytt && !borta && ((j === 3 && (i === 2 || i === 4)) || (i === 3 && j === 2)); let Y = BY + rad * C, dx = 0;
    if (blink && tre) { Y -= Math.round(Math.sin((s - 0.85) * 16) * 1.2); if (Math.floor(s * 14) % 2) { ell(x, X + 6.5, Y + 6.5, 7, 7, '#ffffff'); } }
    if (vx > -90 && Math.abs(vx - X - 6) < 20) { const q = 1 - Math.abs(vx - X - 6) / 20; Y -= Math.round(q * 6 * Math.sin(j * 2 + s * 20)); dx = Math.round(q * 4 * Math.cos(j * 2 + s * 20)); }
    const gunga = (i * 3 + j * 5 + Math.floor(s * 2)) % 23 === 0 ? -1 : 0; x.drawImage(SS(typ), X - 0 + dx, Math.round(Y) + gunga);
  }
  if (s > 1.2 && s < 2) { const p = (s - 1.2) / 0.8; for (let k = 0; k < 18; k++) { const a = k * 0.7, r = 4 + p * (16 + (k % 3) * 9); R(x, BX + 3.5 * C + Math.cos(a) * r * 1.3, BY + 3.5 * C + Math.sin(a) * r, p < 0.5 ? 2 : 1, p < 0.5 ? 2 : 1, ['#ffffff', '#ffe05c', '#8cf0c8'][k % 3]); } }
  x.restore();
  // virvelvinden av florsocker
  if (vx > -30 && vx < 112) for (let j = 0; j < 94; j++) {
    const v = j / 94, fas = j * 0.5 - s * 22, m = vx + Math.sin(v * 4 + s * 8) * 4, r = (17 - v * 13) * (1 + 0.16 * Math.sin(fas)), Y = 37 + j;
    R(x, m - r - 1, Y, r * 2 + 2, 1, '#9478c8'); R(x, m - r, Y, r * 2, 1, '#e4d8f8'); R(x, m - r, Y, r * 1.1, 1, '#ffffff'); R(x, m + r * 0.55, Y, r * 0.45, 1, '#c0acec');
    const q = mod(fas / TAU, 1); if (q < 0.45) R(x, m - r + q * r * 3.4, Y, r * 0.7, 1, '#c0acec');
    if (j % 11 === 0) { const a = s * 9 + j; R(x, m + Math.cos(a) * (r + 7), Y, 2, 2, ['#f47cb0', '#ffd838', '#5cd0a0', '#ffffff'][(j / 11) % 4]); }
  }
  // drag, mål, poäng och mätaren
  T(x, $t('DRAG'), 9, 14, '#f8c8dc'); T(x, borta && s < 5.6 ? '22' : '23', 9, 22, '#ffffff', BIG); { const m = $t('MÅL 20 000'); T(x, m, 82 - TW(m), 14, '#f8c8dc'); }
  const p = borta && s < 5.6 ? 14820 + Math.round(kl((s - 1.3) / 0.8) * 58) * 10 : 14820; T(x, String(p), 82 - TW(String(p)), 21, '#ffe88c'); R(x, 28, 29, 54, 4, '#44204c'); R(x, 29, 30, Math.round((52 * p) / 20000), 2, '#ffb83c'); R(x, 29, 30, Math.round((52 * p) / 20000), 1, '#fff0a0');
  // florsocker singlar ned, bagaren jublar
  for (let k = 0; k < 14; k++) { const q = mod(f * (1 + (k % 2)) + hash(k, 9), 1); R(x, hash(k, 8) * W + Math.sin(q * TAU * 2 + k) * 4, 36 + q * 104, 1, 1, '#ffffff'); }
  const jub = s > 1.3 && s < 3.4; x.drawImage(ssBagare(jub ? 1 : 0, Math.floor(s * (jub ? 6 : 3)) % 2), 0, 131 - (jub ? Math.round(Math.abs(Math.sin(s * 9)) * 3) : 0));
  if (s > 1.5 && s < 3.5) { const o = $t('LJUVLIGT!'), w = TW(o, BIG), up = Math.round((1 - kl((s - 1.5) / 0.2)) * 8); const X = Math.round(W / 2 - w / 2), Y = 78 + up; for (const q of [-1, 1]) poly(x, q < 0 ? [[X - 12, Y], [X - 3, Y], [X - 3, Y + 15], [X - 12, Y + 15], [X - 8, Y + 7.5]] : [[X + w + 12, Y], [X + w + 3, Y], [X + w + 3, Y + 15], [X + w + 12, Y + 15], [X + w + 8, Y + 7.5]], '#8c2c5c'); R(x, X - 7, Y - 3, w + 14, 16, '#5c1c4c'); R(x, X - 6, Y - 2, w + 12, 14, '#d84480'); R(x, X - 6, Y - 2, w + 12, 1, '#ff9cc0'); R(x, X - 6, Y + 11, w + 12, 1, '#a02c68'); T(x, o, X, Y + 2, '#fff4b0', BIG); }
}

// ---------- 2012 TUNNELRUSH – stående ----------
// En mullvad på rullbräda susar genom en kristallgruva: väjer för stenar, hoppar över en sten och samlar ädelstenar.
const TR_S = [4, 6, 9, 13, 19, 28, 40, 56], trStl = (h) => { let i = 0; while (i < 7 && TR_S[i] < h) i++; return i; };
const trKristall = (i, s) => figur('tr-kr' + i + s, Math.round(TR_S[s] * 1.1) + 4, TR_S[s] + 3, (y) => { const h = TR_S[s], w = h * 1.1, c = ['#5ce0e8', '#c47cf4', '#f47cb4', '#7cf0a0'][i], r = ramp(c); for (const [u, l, b, v] of [[0.3, 0.7, 0.13, -0.3], [0.72, 0.6, 0.12, 0.3], [0.5, 1, 0.16, 0.05]]) { const X = 2 + w * u, T0 = h * (1 - l) + 1, B = h + 1, d = v * h * 0.5; poly(y, [[X - w * b, B], [X - w * b + d, T0 + h * 0.2], [X + d, T0], [X + w * b + d, T0 + h * 0.2], [X + w * b, B]], r.base); poly(y, [[X - w * b, B], [X - w * b + d, T0 + h * 0.2], [X + d, T0], [X + d * 0.7, T0 + h * 0.3], [X - w * b * 0.3, B]], r.ljus); poly(y, [[X + w * b * 0.4, B], [X + w * b * 0.4 + d, T0 + h * 0.18], [X + w * b + d, T0 + h * 0.2], [X + w * b, B]], r.lo); } });
const trSten = (s) => figur('tr-sten' + s, Math.round(TR_S[s] * 1.3) + 4, TR_S[s] + 3, (y) => { const h = TR_S[s], w = h * 1.3; klot(y, 2 + w * 0.34, 1 + h * 0.62, w * 0.32, h * 0.4, '#8c84ac', false); klot(y, 2 + w * 0.64, 1 + h * 0.52, w * 0.34, h * 0.5, '#a098bc', false); if (s > 3) { ell(y, 2 + w * 0.58, h * 0.24, w * 0.16, h * 0.08, '#6cbc74'); ell(y, 2 + w * 0.3, h * 0.36, w * 0.1, h * 0.06, '#6cbc74'); } });
const trSvamp = (s) => figur('tr-sv' + s, TR_S[s] + 4, TR_S[s] + 3, (y) => { const h = TR_S[s]; for (const [u, l, c] of [[0.3, 0.62, '#f4a83c'], [0.66, 1, '#f47c5c']]) { const X = 2 + h * u, T0 = 1 + h * (1 - l); cyl(y, Math.round(X - h * 0.06), T0 + h * 0.2, Math.max(1, Math.round(h * 0.13)), h * l - h * 0.2, '#f4e4d0'); klot(y, X, T0 + h * 0.2, h * 0.27 * l + 0.5, h * 0.2, c); R(y, X - h * 0.24 * l, T0 + h * 0.26, h * 0.48 * l, Math.max(1, h * 0.05), '#ffe8b0'); } });
const trSten2 = (i) => figur('tr-adel' + i, 11, 11, (y) => { const r = ramp(['#ff6c9c', '#5ce0f0', '#ffd048'][i]); poly(y, [[3, 1], [8, 1], [10, 4], [5.5, 10], [1, 4]], r.base); poly(y, [[3, 1], [5, 1], [4, 4], [5.5, 10], [1, 4]], r.hi); poly(y, [[7, 4], [10, 4], [5.5, 10]], r.lo); R(y, 3, 1, 5, 1, r.ljus); P(y, 3, 3, '#ffffff'); });
function trMullvad(lut, b, hopp) {
  return figur(['tr-mull', lut, b, hopp].join('-'), 48, 56, (y) => {
    const c = '#7c6488', r = ramp(c), m = 24 + lut, h = hopp ? 3 : 0;
    // brädan
    for (const X of [12, 32]) { klot(y, X + 2, 51, 3, 3, '#f4e4d0'); P(y, X + 2, 51, '#8c5444'); } poly(y, [[8, 46], [40, 46], [42, 49], [6, 49]], '#38a8a0'); R(y, 8, 45, 32, 2, '#8cf0dc'); R(y, 8, 49, 32, 1, '#1c6470'); R(y, 20, 46, 8, 3, '#ffd048');
    // ben, kropp, svans
    for (const X of [15, 28]) { R(y, X, 38 + h, 6, 6, r.lo); klot(y, X + 3, 44, 4.4, 2.4, '#f49cac', false); }
    klot(y, m, 31, 11.5, 11, c, false); linje(y, m + 8, 38, m + 13, 41 - b * 2, '#f49cac', 2);
    // armar som balanserar, med stora grävtassar
    for (const s of [-1, 1]) { const Y = 27 + (s * lut) * 1.5 - (hopp ? 9 : 0) + (s > 0 ? b : -b); linje(y, m + s * 9 - 1, 26, m + s * 15 - 1, Y, r.base, 4); klot(y, m + s * 17, Y + 1, 4, 3.6, '#f49cac'); for (let k = -1; k < 2; k++) R(y, m + s * 20.5 - (s > 0 ? 0 : 1), Y + 1 + k * 2.4, 2, 1, '#fff4ec'); }
    // ryggsäcken
    lada(y, m - 7, 23, 14, 12, 3, '#d8543c'); R(y, m - 4, 30, 8, 5, '#f07c5c'); R(y, m - 4, 30, 8, 1, '#ffb090'); R(y, m - 1, 32, 2, 2, '#ffd048'); R(y, m - 8, 21, 16, 3, '#8cb4dc'); R(y, m - 8, 21, 16, 1, '#d0ecff');
    // huvudet: bakifrån, nosen sticker ut åt sidan; gul hjälm med lampa
    klot(y, m, 14, 9, 8, c, false); klot(y, m + 9.5, 16, 2.8, 2.4, '#f49cac'); P(y, m + 7, 13, '#241c3c'); P(y, m + 7, 12, '#241c3c'); ell(y, m, 11.5, 10.4, 2.4, '#c88430'); klot(y, m, 8, 8.6, 6.4, '#ffc83c'); R(y, m - 1, 2, 2, 9, '#fff0a0'); R(y, m - 8, 12, 16, 1, '#a86430'); R(y, m + 7, 5, 4, 4, '#d8d0dc'); R(y, m + 10, 5, 2, 4, '#fffbe0');
  });
}
function tunnelbana(x, t) {
  const W = 90, H = 160, L = 4, f = mod(t, L) / L, far = f * 24, sv = Math.sin(f * TAU), VX = 45 + sv * 7, VY = 58, FB = 172;
  const M = (k) => 45 + (VX - 45) * (1 - k) * (1 - k);   // k = 1/djup
  // berget: ringar som kommer emot, ljusare och varmare nära öppningen längst bort
  R(x, 0, 0, W, H, '#2c2454'); const n = Math.floor(far), b0 = mod(far, 1);
  for (let q = 0; q < 9; q++) { const d = 0.62 + (q + 1 - b0) * 0.5, k = 1 / d, rx = 78 * k, ry = 92 * k, u = (q + n) % 2, c = u ? '#4c3c78' : '#443470', mx = M(Math.min(1, k)); if (d > 3) { if (q === 5) ell(x, mx, VY + 15 * k, rx, ry, '#54407c'); continue; } ell(x, mx, VY + 14 * k, rx, ry, ramp(c).lo); ell(x, mx + 2 * k, VY + 16 * k, rx * 0.955, ry * 0.955, q > 5 ? '#6c4c84' : q > 3 ? '#54407c' : c); }
  { const kx = M(0.16); ell(x, kx, VY + 2, 13, 15, '#a8648c'); ell(x, kx, VY + 2, 10.6, 12.4, '#e09880'); ell(x, kx, VY + 2, 8, 9.4, '#ffd08c'); ell(x, kx, VY + 2, 5, 6, '#fff8dc'); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + 0.2, r = 17 + Math.sin(f * TAU * 3 + i * 2) * 2; linje(x, kx + Math.cos(a) * 15, VY + 2 + Math.sin(a) * 17, kx + Math.cos(a) * r, VY + 2 + Math.sin(a) * r * 1.1, '#c88494'); } }
  // plankvägen
  for (let j = VY + 12; j < H; j++) { const k = (j - VY) / (FB - VY), d = 1 / k, w = 46 * k, m = M(k), z = mod(d * 6 + far * 12 / 1, 4), l = Math.round(m - w), r = Math.round(m + w), e = Math.max(1, Math.round(4 * k)), c = d > 5 ? ['#d88c6c', '#c87c68', '#a85c5c'] : d > 2.6 ? ['#c07c5c', '#b07054', '#8c5050'] : ['#b8744c', '#a86848', '#7c4844']; R(x, l - e * 2, j, r - l + e * 4, 1, d > 3 ? '#7c4c78' : '#5c4478'); R(x, l, j, r - l, 1, z < 0.5 ? c[2] : z < 2.2 ? c[0] : c[1]); R(x, l, j, e, 1, '#7c4844'); R(x, r - e, j, e, 1, '#5c3848'); R(x, l + e, j, 1, 1, '#e8a878'); }
  // allt som kommer emot: bågar, kristaller, svampar, stenar, ädelstenar; längst bort först
  const saker = []; const lag = (typ, i, per, pos) => { const d = mod(pos - far * 0.5, per) + 0.7; if (d < 8) saker.push([d, typ, i]); };
  for (let i = 0; i < 4; i++) lag(0, i, 12, i * 3); for (let i = 0; i < 12; i++) lag(1, i, 12, i + 0.5); lag(2, 0, 12, 5); lag(2, 1, 12, 11); for (let i = 0; i < 12; i++) if (i % 6 < 4) lag(3, i, 12, i * 0.55 + (i > 5 ? 3.4 : 0.6));
  saker.sort((a, b) => b[0] - a[0]);
  const bana = (d) => Math.sin(((d - 0.7 + far * 0.5) / 12) * TAU * 2) * 24;   // slingan som brädan följer
  const rita = ([d, typ, i]) => {
    const k = 1 / d, m = M(Math.min(1, k)), Y = VY + (FB - VY) * k;
    if (typ === 0) { const w = 52 * k, b = Math.max(1, Math.round(7 * k)), topp = VY - 52 * k, r = ramp(d > 4 ? '#b8745c' : '#9c6048'); for (const s of [-1, 1]) { const X = m + s * w - (s > 0 ? 0 : b); R(x, X - 1, topp, b + 2, Y - topp, r.kant); R(x, X, topp, b, Y - topp, r.base); R(x, X, topp, Math.max(1, b * 0.3), Y - topp, r.hi); R(x, X + b * 0.7, topp, Math.max(1, b * 0.3), Y - topp, r.lo); } R(x, m - w - b - 3 * k, topp - b, (w + b + 3 * k) * 2, b + 2, r.kant); R(x, m - w - b - 2 * k, topp - b + 1, (w + b + 2 * k) * 2, b, r.base); R(x, m - w - b - 2 * k, topp - b + 1, (w + b + 2 * k) * 2, Math.max(1, b * 0.3), r.ljus);
      const lx = m + (i % 2 ? 1 : -1) * w * 0.62, ly = topp + 6 * k + Math.sin(f * TAU * 2 + i) * k; R(x, lx, topp, 1, 6 * k, r.kant); ell(x, lx, ly + 5 * k, 5 * k + 1, 6 * k + 1, '#c87850'); ell(x, lx, ly + 5 * k, 4 * k, 5 * k, '#ffd468'); ell(x, lx, ly + 5 * k, 2 * k, 3 * k, '#fffbe0'); return; }
    if (typ === 1) { const s = i % 2 ? 1 : -1, h = (24 + ((i * 7) % 3) * 9) * k, q = trStl(h), b = i % 3 === 2 ? trSvamp(q) : trKristall((i * 3) % 4, q); x.drawImage(b, Math.round(m + s * (57 + (i % 3) * 5) * k - b.width / 2), Math.round(Y - b.height + 2)); return; }
    if (d < 0.86) return;
    if (typ === 2) { const b = trSten(trStl(26 * k)), X = m + (i ? -Math.sign(bana(d) || 1) * 17 : bana(d)) * k; ell(x, X, Y, 17 * k, 3 * k, '#4c3050'); x.drawImage(b, Math.round(X - b.width / 2), Math.round(Y - b.height + 2)); return; }
    const X = m + bana(d) * k, g = Y - 13 * k - Math.abs(Math.sin(f * TAU * 2 + i)) * 3 * k; if (k > 0.42) { const b = trSten2(i % 3); ell(x, X, Y, 4 * k, 1.4 * k, '#4c3050'); x.drawImage(b, Math.round(X - 5), Math.round(g - 5)); } else { const c = ramp(['#ff6c9c', '#5ce0f0', '#ffd048'][i % 3]); ell(x, X, g, 5 * k + 0.6, 5.4 * k + 0.6, c.base); R(x, X - 1, g - 1, 1, 1, c.ljus); }
  };
  for (const s of saker) if (s[0] > 1.02) rita(s);
  // mullvaden: lutar in i svängen och gör ett hopp per slinga
  const d0 = 1.16, X = M(0.88) + bana(d0) * 0.86, lut = Math.round(Math.cos(((d0 - 0.7 + far * 0.5) / 12) * TAU * 2) * 2.4), hp = mod(f - 0.27, 1) / 0.22, hopp = hp < 1 ? Math.sin(hp * Math.PI) * 28 : 0, Y = 154 - hopp;
  ell(x, X, 153, 18 - hopp * 0.3, 3, 'rgba(36,16,50,0.5)'); const b = trMullvad(lut, Math.floor(t * 6) % 2, hopp > 5 ? 1 : 0);
  for (let k = 0; k < 6; k++) { const p = mod(f * 20 + k / 6, 1); if (hopp < 2) R(x, X + (k % 2 ? 11 : -13) + (k - 3) * p, 153 + p * 6 - (k % 3) * p * 4, 2, 2, k % 2 ? '#e8b48c' : '#fff0c8'); else R(x, X - 16 + k * 6, Y + 4 + p * 8, 1, 4, '#c8b0e0'); }
  x.drawImage(b, Math.round(X - 24), Math.round(Y - 54));
  for (const s of saker) if (s[0] <= 1.02) rita(s);
  // poängen, ädelstenarna och multiplikatorn
  const po = String(4280 + Math.floor(f * 80) * 10).padStart(6, '0'), pw = TW(po); R(x, W - pw - 9, 3, pw + 6, 21, '#241c48'); R(x, W - pw - 8, 2, pw + 4, 23, '#241c48'); R(x, W - pw - 8, 2, pw + 4, 1, '#8c78d0'); T(x, po, W - 6 - pw, 6, '#ffffff'); x.drawImage(trSten2(0), W - pw - 7, 12); T(x, String(120 + Math.floor(f * 8)), W - pw + 5, 15, '#ffd048');
  R(x, 3, 3, 19, 14, '#c8483c'); R(x, 4, 2, 17, 16, '#c8483c'); R(x, 4, 2, 17, 1, '#ff9c80'); T(x, 'X2', 13 - TW('X2', BIG) / 2, 6, '#fff4dc', BIG);
}

export const GLIMTAR = [
  { id: 'argafaglar', titel: $t('KATAPULTKRIGET'), ar: 2009, studio: $t('FEATHER'), w: 192, h: 108, rita: argaFaglar },
  { id: 'godiskross', titel: $t('SOCKERSTORMEN'), ar: 2012, studio: $t('SUGARLAB'), w: 90, h: 160, rita: godiskross },
  { id: 'tunnelbana', titel: $t('TUNNELRUSH'), ar: 2012, studio: $t('RAILHEAD'), w: 90, h: 160, rita: tunnelbana },
];
