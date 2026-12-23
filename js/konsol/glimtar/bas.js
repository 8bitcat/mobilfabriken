// Spelglimtar, grundspelen (omritade av Opus 5.6): PANG!, GLUFS, SUPER PIPO, BLOCKFALL, ZIPPY IGELKOTTEN, VIVA SPORT,
// BLOCKRIKET, BATTLE ISLAND och BILTJUVEN VI. Regler: docs/OMRITNING-GLIMTAR.md. Verktyg: ../pix.js.
import { SMALL, BIG, R, P, T, TW, TK, spr, tri, mod, hash, toning, fast, ramp, klot, cyl, figur } from '../pix.js';
import { $t } from '../../core/i18n.js';

const oval = (x, cx, cy, rx, ry, f) => { for (let j = -Math.ceil(ry); j <= ry; j++) { const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (j / (ry + 0.5)) ** 2))); R(x, cx - w, cy + j, 2 * w + 1, 1, f); } };
const linje = (x, x0, y0, x1, y1, f, b = 1) => { const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); for (let i = 0; i <= n; i++) R(x, x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n, b, b, f); };
const kulle = (y, W, bas, H, fn, f, kant) => { for (let i = 0; i < W; i++) { const h = Math.round(fn(i)); R(y, i, bas - h, 1, H - bas + h, f); if (kant) P(y, i, bas - h, kant); } };
// moln av klot med platt botten
function moln(y, cx, cy, s, f = '#fbf6ee', sk = '#c8d4ea') { for (const [a, b, r] of [[-1.5, 0.2, 0.75], [-0.5, -0.45, 1], [0.7, -0.1, 0.85], [1.6, 0.3, 0.6]]) oval(y, cx + a * s, cy + b * s + 1, r * s, r * s * 0.8, sk); for (const [a, b, r] of [[-1.5, 0.2, 0.75], [-0.5, -0.45, 1], [0.7, -0.1, 0.85], [1.6, 0.3, 0.6]]) oval(y, cx + a * s, cy + b * s - 0.5, r * s * 0.94, r * s * 0.68, f); }
// upprepa ett brett lager i parallax
const rulla = (x, bild, off, Y) => { const w = bild.width, a = -Math.round(mod(off, w)); for (let X = a; X < x.canvas.width; X += w) x.drawImage(bild, X, Y); };

// ---------- 1982 PANG! – ert eget första spel ----------
function pang(x, t) {
  x.drawImage(fast('b-pang', 64, 48, (y) => {
    R(y, 0, 0, 64, 48, '#07140f'); for (let j = 0; j < 48; j += 2) R(y, 0, j, 64, 1, '#0a1a14');
    R(y, 1, 1, 62, 1, '#3f8a68'); R(y, 1, 46, 62, 1, '#3f8a68'); for (let j = 3; j < 45; j += 4) R(y, 31, j, 2, 2, '#2c6a50');
  }), 0, 0);
  const pos = (s) => [6 + tri(s * 0.9) * 50, 4 + tri(s * 1.31 + 0.3) * 38];
  const [bx, by] = pos(t), v = (s) => Math.max(3, Math.min(35, by - 4 + s));
  const vl = v(Math.sin(t * 2.1) * 3), hr = v(-Math.sin(t * 1.7) * 3);
  for (const [X, Y, f, l] of [[3, vl, '#6ae0a0', '#d8ffe8'], [59, hr, '#f0b860', '#fff0c8']]) { R(x, X, Y, 2, 10, f); R(x, X, Y, 1, 10, l); }
  for (let i = 4; i > 0; i--) { const [a, b] = pos(t - i * 0.035); R(x, a, b, 2, 2, ['#2a5a48', '#3a7a60', '#58a884', '#8ad8b0'][4 - i]); }
  R(x, bx, by, 2, 2, '#ffffff');
  const p = Math.floor(mod(t, 18) / 2.25);
  T(x, String(p % 10), 21, 5, '#6ae0a0', BIG); T(x, String((p + 3) % 10), 39, 5, '#f0b860', BIG);
}

// ---------- 1982 GLUFS ----------
// Trädgårdslabyrint i kvällsmörker: Glufs, en rund orange hårboll med stor mun, äter lingon. En humla surrar efter.
const GL_HACK = [[9, 9, 20, 11], [35, 9, 26, 11], [67, 9, 20, 11], [9, 28, 20, 14], [35, 28, 26, 14], [67, 28, 20, 14], [9, 50, 20, 12], [35, 50, 26, 12], [67, 50, 20, 12]];
function glufs(x, t) {
  x.drawImage(fast('b-glufs', 96, 72, (y) => {
    R(y, 0, 0, 96, 72, '#0a0c1a');
    for (const [X, Y, W, H] of [[0, 0, 96, 3], [0, 69, 96, 3], [0, 0, 3, 43], [0, 50, 3, 22], [93, 0, 3, 43], [93, 50, 3, 22]]) R(y, X, Y, W, H, '#1c5a3a');
    R(y, 3, 3, 90, 1, '#0f3a2a'); R(y, 1, 1, 94, 1, '#3a9a58');
    for (const [X, Y, W, H] of GL_HACK) {
      R(y, X + 1, Y, W - 2, H, '#247048'); R(y, X, Y + 1, W, H - 2, '#247048'); R(y, X + 1, Y, W - 2, 1, '#6cd078'); R(y, X, Y + 1, 1, H - 4, '#48a860'); R(y, X, Y + H - 3, W, 2, '#14442f'); R(y, X + 1, Y + H - 1, W - 2, 1, '#0e3022');
      for (let i = 2; i < W - 3; i += 4) for (let j = 2; j < H - 4; j += 3) { const a = X + i + (j % 2) * 2; R(y, a, Y + j, 2, 1, '#48a860'); P(y, a + 1, Y + j + 1, '#1a5a3c'); }
      P(y, X + 4, Y + 3, '#f8a8c8'); P(y, X + W - 6, Y + H - 6, '#f8a8c8'); if (W > 22) { P(y, X + 12, Y + 5, '#ffe07a'); }
    }
  }), 0, 0);
  const gx = Math.round(mod(t * 26, 130) - 12), gy = 46, bar = (X, Y) => { R(x, X, Y, 2, 2, '#e83a4a'); P(x, X, Y, '#ffb0a8'); };
  for (let X = 7; X < 91; X += 6) { bar(X, 23); if (X > gx + 3) bar(X, 45); }
  for (let Y = 6; Y < 68; Y += 6) if (Y < 21 || Y > 48 || (Y > 26 && Y < 42)) { bar(5, Y); bar(31, Y); bar(63, Y); bar(89, Y); }
  if (Math.floor(t * 3) % 2) for (const [X, Y] of [[5, 5], [89, 5], [5, 64], [89, 64]]) { klot(x, X + 1, Y + 1, 2.4, 2.4, '#f8c840'); }
  const mun = [0, 1, 2, 1][Math.floor(t * 12) % 4], st = Math.floor(t * 12) % 2;
  x.drawImage(figur('b-gl' + mun + st, 15, 15, (y) => {
    klot(y, 7.5, 7, 5.6, 5.4, '#f08030'); for (const [a, b] of [[3, 1], [7, 1], [11, 2], [1, 6], [2, 10]]) P(y, a, b, '#ffb060');
    for (let j = 0; j <= mun * 2; j++) { R(y, 13 - (5 - Math.abs(j - mun)) , 8 - mun + j, 6, 1, mun ? '#6a1a34' : '#a03c1c'); } if (mun === 2) R(y, 10, 10, 2, 1, '#ff8a9a');
    R(y, 7, 3, 3, 3, '#ffffff'); P(y, 9, 4, '#1c1430'); R(y, 4 + st, 12, 2, 1, '#a84818'); R(y, 9 - st, 12, 2, 1, '#a84818');
  }), gx - 7, gy - 7);
  const hx = gx - 24, hy = gy - 1 + Math.round(Math.sin(t * 9) * 1.4), vi = Math.floor(t * 20) % 2;
  R(x, hx - 2, hy - 5 - vi, 3, 3 - vi, '#c8e8f8'); R(x, hx + 1, hy - 5 - vi, 2, 3 - vi, '#ffffff');
  x.drawImage(figur('b-humla', 13, 10, (y) => { klot(y, 6, 5, 4.6, 3.6, '#f8c030'); R(y, 4, 2, 1, 7, '#3a2440'); R(y, 7, 2, 1, 7, '#3a2440'); R(y, 9, 4, 1, 2, '#ffffff'); P(y, 10, 5, '#1c1430'); P(y, 1, 5, '#3a2440'); }), hx - 6, hy - 4);
}

// ---------- 1985 SUPER PIPO ----------
// Skymning över kullarna: Pipo, en blå pingvin med röd halsduk, springer, hoppar över en skalbagge och en stubbe och tar bär.
const P_HOPP = [[96, 128, 28], [182, 222, 26], [246, 318, 42]];
function pipoFigur(ben, luft) {
  return figur('b-pipo' + ben + luft, 20, 20, (y) => {
    klot(y, 9.5, 9.5, 6, 7, '#3c8ee0'); oval(y, 11, 12, 3, 4, '#f6f0e0'); R(y, 9, 15, 5, 1, '#d8ccc0'); oval(y, 12, 6, 2, 2, '#f6f0e0');
    R(y, 12, 5, 2, 3, '#1c1838'); P(y, 13, 5, '#ffffff'); R(y, 15, 7, 3, 1, '#ffc040'); R(y, 15, 8, 2, 1, '#e07820'); R(y, 7, 1, 2, 2, '#5cb0f4'); P(y, 6, 1, '#a8dcff');
    R(y, 5, 9, 11, 2, '#e03a40'); R(y, 5, 9, 11, 1, '#ff7a68'); R(y, 5, 11, 4, 1, '#98203c');
    if (luft) { R(y, 1, 7, 5, 2, '#2c6cc0'); R(y, 1, 6, 3, 1, '#5cb0f4'); } else { R(y, 4 + ben, 11, 2, 4, '#2c6cc0'); }
    const o = '#f8a030', d = '#c86c18'; if (luft) { R(y, 6, 17, 3, 1, o); R(y, 11, 16, 3, 1, o); } else if (ben === 0) { R(y, 5, 17, 4, 1, d); R(y, 11, 17, 4, 1, o); } else if (ben === 1) { R(y, 8, 17, 4, 1, o); } else { R(y, 6, 16, 3, 1, d); R(y, 10, 17, 4, 1, o); }
  });
}
function pipo(x, t) {
  const W = 128, MARK = 74, VARLD = 384, cx = t * 42, fas = mod(cx, VARLD), mx = fas + 32;
  x.drawImage(fast('b-pipo-h', W, 96, (y) => { toning(y, 0, 0, W, 74, ['#241a50', '#4a2a78', '#8a3c88', '#d0608a', '#f49878', '#fcd098']); oval(y, 100, 20, 8, 8, '#fff0c0'); oval(y, 98, 18, 5, 5, '#fffae0'); for (let i = 0; i < 16; i++) P(y, hash(i, 1) * W, 2 + hash(i, 2) * 26, i % 3 ? '#c8a0e0' : '#ffffff'); }), 0, 0);
  rulla(x, fast('b-pipo-b', 192, 40, (y) => { for (let i = 0; i < 192; i++) { const a = i / 192 * Math.PI * 2, h = Math.round(20 + Math.sin(a * 2) * 7 + Math.sin(a * 5) * 4 + Math.abs(((i * 1.3) % 24) - 12) * 0.4); R(y, i, 40 - h, 1, h, '#5a3478'); P(y, i, 40 - h, '#b06098'); if (h > 27) R(y, i, 41 - h, 1, 3, '#d890a8'); } }), cx * 0.12, 36);
  rulla(x, fast('b-pipo-k', 160, 34, (y) => { for (let i = 0; i < 160; i++) { const a = i / 160 * Math.PI * 2, h = Math.round(13 + Math.sin(a * 2) * 6 + Math.sin(a * 3 + 1) * 3); R(y, i, 34 - h, 1, h, '#2c5a66'); P(y, i, 34 - h, '#5aa088'); P(y, i, 35 - h, '#3c7874'); }
    for (const [X, s] of [[20, 1], [62, 1.3], [110, 1.1], [140, 0.9]]) { R(y, X, 14, 2, 12, '#3a2a48'); klot(y, X + 1, 12, 6 * s, 6 * s, '#347868'); } }), cx * 0.4, 42);
  rulla(x, fast('b-pipo-m', 96, 24, (y) => {
    R(y, 0, 2, 96, 22, '#8a4c34'); for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) { const X = i * 16 + (j % 2) * 8, Y = 7 + j * 6; R(y, X, Y, 15, 5, '#a86444'); R(y, X, Y, 15, 1, '#d08c5c'); R(y, X, Y + 4, 15, 1, '#6a3630'); if (X + 15 > 96) { R(y, 0, Y, X - 81, 5, '#a86444'); R(y, 0, Y, X - 81, 1, '#d08c5c'); R(y, 0, Y + 4, X - 81, 1, '#6a3630'); } }
    R(y, 0, 0, 96, 4, '#5cb848'); R(y, 0, 0, 96, 1, '#b8ec78'); R(y, 0, 4, 96, 1, '#2c7848'); for (let i = 0; i < 96; i += 6) { R(y, i, 4, 3, 2, '#5cb848'); R(y, i, 6, 3, 1, '#2c7848'); }
  }), cx, MARK - 2);
  const sx = (wx) => { let a = wx - fas; if (a < -64) a += VARLD; return Math.round(a); };
  const fx = sx(124); if (fx < W) { x.drawImage(figur('b-stock', 44, 14, (y) => { const r = ramp('#a86838'); R(y, 2, 4, 40, 6, r.base); R(y, 2, 4, 40, 1, r.ljus); R(y, 2, 5, 40, 1, r.hi); R(y, 2, 9, 40, 1, r.dk); for (let i = 8; i < 40; i += 9) R(y, i, 6, 4, 1, r.lo); oval(y, 3, 7, 1, 2, '#f0c890'); R(y, 18, 2, 6, 2, '#5cb848'); R(y, 19, 1, 3, 1, '#b8ec78'); }), fx, 27); }
  const rx = sx(272); if (rx < W) x.drawImage(figur('b-stubbe', 36, 32, (y) => { cyl(y, 5, 8, 26, 22, '#8a5634'); for (const k of [9, 15, 22, 27]) R(y, k, 12, 1, 16, '#5c3430'); R(y, 2, 27, 32, 3, '#74442c'); R(y, 2, 27, 32, 1, '#a86a40'); oval(y, 18, 7, 13, 4, '#f0c890'); oval(y, 18, 7, 9, 2, '#d8a068'); oval(y, 18, 7, 7, 1, '#f0c890'); oval(y, 18, 7, 3, 0, '#c08850'); R(y, 26, 2, 2, 3, '#5cb848'); P(y, 28, 1, '#b8ec78'); }), rx - 2, MARK - 30);
  let plock = 0;
  for (const [a, b, h] of P_HOPP) for (let k = 1; k <= 3; k++) { const bx = a + ((b - a) * k) / 4, by = Math.round(MARK - 10 - Math.sin((k / 4) * Math.PI) * h + Math.sin(t * 4 + k)); if (mx > bx) { plock++; if (mx - bx < 10) for (let q = 0; q < 6; q++) P(x, sx(bx) + Math.cos(q) * (mx - bx) * 0.9, by + Math.sin(q) * (mx - bx) * 0.9, '#ffe890'); continue; } const X = sx(bx); if (X > -6 && X < W + 6) x.drawImage(figur('b-bar', 9, 10, (y) => { klot(y, 4.5, 5.5, 3, 3, '#e0346c'); P(y, 3, 4, '#ffffff'); R(y, 4, 1, 1, 2, '#3c8a4a'); R(y, 5, 1, 2, 1, '#8ad858'); }), X - 4, by - 5); }
  const vx = sx(202 + Math.sin(t * 1.1) * 8), bf = Math.floor(t * 6) % 2; if (vx < W) x.drawImage(figur('b-bagge' + bf, 17, 12, (y) => { klot(y, 8, 6, 5.5, 4, '#7a5ad8'); R(y, 8, 2, 1, 7, '#3c2a88'); for (const [a, b] of [[5, 4], [11, 4], [6, 7]]) P(y, a, b, '#ffe05a'); R(y, 1, 6, 3, 3, '#3a2a58'); P(y, 2, 6, '#ffffff'); for (const a of [4, 8, 11]) P(y, a + bf, 10, '#2a1c40'); }), vx - 3, MARK - 11);
  let hopp = 0; for (const [a, b, h] of P_HOPP) if (mx > a && mx < b) hopp = Math.sin(((mx - a) / (b - a)) * Math.PI) * h;
  const luft = hopp > 1, sk = Math.max(2, 6 - hopp / 9); oval(x, 40, MARK, sk, 0, 'rgba(30,50,50,0.4)');
  x.drawImage(pipoFigur(luft ? 0 : [0, 1, 2, 1][Math.floor(t * 11) % 4], luft), 30, MARK - 18 - Math.round(hopp) - (luft ? 0 : Math.floor(t * 11) % 2));
  const hv = Math.floor(t * 9) % 2; R(x, 30 - 1, MARK - 9 - Math.round(hopp) - hv, 5, 2, '#e03a40'); R(x, 27, MARK - 8 - Math.round(hopp) + hv, 3, 1, '#98203c');
  TK(x, $t('PIPO'), 4, 4, '#ffffff', '#3a2058', SMALL); klot(x, 6.5, 15.5, 2.5, 2.5, '#e0346c'); TK(x, '×' + String(4 + plock).padStart(2, '0'), 11, 13, '#ffe890', '#3a2058', SMALL);
  const s = $t('BANA 1-1'); TK(x, s, W - 5 - TW(s), 4, '#ffffff', '#3a2058', SMALL);
}

// ---------- 1989 BLOCKFALL på fickkonsolen: fyra toner, runda karameller som smälter tre i rad ----------
const BF = ['#1c2c38', '#46687a', '#88aeb0', '#d4ead8'];
const BF_STAPEL = [[0, 1, 2, 0], [1, 0, 1], [2, 0, 2, 1], [0, 2, 0, 1], [1, 2, 0], [2, 1]];
function bfBit(x, X, Y, typ, ljus) {
  x.drawImage(fast('b-bf' + typ + (ljus ? 'l' : ''), 6, 6, (y) => {
    R(y, 1, 0, 4, 6, BF[0]); R(y, 0, 1, 6, 4, BF[0]); if (ljus) { R(y, 1, 1, 4, 4, BF[3]); return; }
    R(y, 1, 1, 4, 4, [BF[1], BF[3], BF[2]][typ]); if (typ === 0) { P(y, 1, 1, BF[3]); P(y, 2, 1, BF[2]); P(y, 1, 2, BF[2]); } else if (typ === 1) { R(y, 2, 2, 2, 2, BF[0]); P(y, 4, 4, BF[2]); } else { P(y, 1, 1, BF[3]); P(y, 4, 1, BF[0]); P(y, 3, 2, BF[0]); P(y, 2, 3, BF[0]); P(y, 1, 4, BF[0]); }
  }), X, Y);
}
function tetrix(x, t) {
  const FX = 6, FY = 3, C = 6, KOL = 6, RAD = 11, PX = 50, fas = mod(t, 5.2), LAND = 2.4, POP = 3.2;
  x.drawImage(fast('b-bf-bak', 80, 72, (y) => {
    R(y, 0, 0, 80, 72, BF[2]); for (let j = 0; j < 72; j += 4) for (let i = (j % 8) / 2; i < 80; i += 8) P(y, i + 1, j + 1, BF[1]);
    R(y, FX - 4, FY - 3, KOL * C + 8, RAD * C + 6, BF[0]); R(y, FX - 3, FY - 2, KOL * C + 6, RAD * C + 4, BF[1]); R(y, FX - 3, FY - 2, KOL * C + 5, 1, BF[3]); R(y, FX - 1, FY - 1, KOL * C + 2, RAD * C + 2, BF[0]); R(y, FX, FY, KOL * C, RAD * C, BF[3]); for (let k = 0; k < KOL; k += 2) R(y, FX + k * C, FY, C, RAD * C, '#c8e0d2');
    for (const [Y, H] of [[2, 21], [25, 28], [55, 15]]) { R(y, PX - 1, Y, 29, H, BF[0]); R(y, PX, Y + 1, 27, H - 2, BF[3]); R(y, PX + 1, Y + H - 2, 26, 1, BF[2]); }
  }), 0, 0);
  const ruta = (k, r) => [FX + k * C, FY + r * C], popp = fas > POP, blink = fas > LAND && !popp && Math.floor(fas * 10) % 2 === 1;
  BF_STAPEL.forEach((kol, k) => kol.forEach((typ, i) => { const r = RAD - 1 - i, tr = r === 7 && (k === 2 || k === 3); if (tr && popp) return; const [X, Y] = ruta(k, r); bfBit(x, X, Y, typ, tr && blink); }));
  if (!popp) { const s = Math.min(7, Math.floor(fas / (LAND / 7))), [X, Y] = ruta(4, s); bfBit(x, X, Y, 1, blink); if (s) { const [a, b] = ruta(4, s - 1); bfBit(x, a, b, 2); } } else { const [X, Y] = ruta(4, 6 + Math.min(1, (fas - POP) / 0.3)); bfBit(x, X, Y, 2); }
  if (popp && fas < POP + 0.5) { const k = (fas - POP) / 0.5; for (const kk of [2, 3, 4]) { const [X, Y] = ruta(kk, 7); for (let a = 0; a < 8; a++) P(x, X + 3 + Math.cos(a * 0.785) * k * 8, Y + 3 + Math.sin(a * 0.785) * k * 8, BF[a % 2]); } }
  T(x, $t('POÄNG'), PX + 3, 6, BF[0]); T(x, String(popp ? 2190 : 2160).padStart(5, '0'), PX + 3, 14, BF[1]); T(x, $t('NÄSTA'), PX + 3, 29, BF[0]); bfBit(x, PX + 10, 38, 0); bfBit(x, PX + 10, 44, 2);
  for (let i = 0; i < 5; i++) { const h = 2 + i * 2; R(x, PX + 3 + i * 4, 67 - h, 3, h, i < 3 + (popp ? 1 : 0) ? BF[0] : BF[2]); }
  if (popp && fas < POP + 1.4) { const s = $t('BLOCKFALL!'), w = TW(s), X = Math.max(1, Math.round(FX + 18 - w / 2 - 3)); R(x, X, 24, w + 6, 13, BF[0]); R(x, X + 1, 25, w + 4, 11, BF[3]); T(x, s, X + 3, 28, BF[0]); }
}

// ---------- 1991 ZIPPY IGELKOTTEN ----------
// Höstskog i fart: Zippy, en brun igelkott med röd halsduk, åker skateboard över mjuka kullar och tar äpplen.
function zippyFigur(k) {
  return figur('b-zippy' + k, 26, 22, (y) => {
    const s = ramp('#8a5434'); for (let j = 0; j < 12; j++) { const w = [5, 8, 10, 12, 13, 14, 14, 14, 13, 12, 11, 9][j]; R(y, 14 - w + (j < 5 ? 2 : 1), 2 + j, w, 1, j < 3 ? s.hi : j < 8 ? s.base : s.lo); }
    for (const [a, b] of [[8, 0], [4, 2], [1, 5], [0, 9], [2, 12]]) { R(y, a, b + 1, 3, 1, s.hi); P(y, a, b, s.ljus); }
    for (const [a, b] of [[8, 4], [5, 6], [9, 8], [4, 10], [8, 11]]) { R(y, a, b, 2, 1, '#d8a068'); P(y, a, b + 1, s.dk); }
    klot(y, 17, 8.5, 5, 5, '#f2dab0'); R(y, 20, 9, 4, 2, '#f2dab0'); R(y, 23, 8, 2, 2, '#2c1828'); P(y, 23, 8, '#ffffff'); R(y, 17, 6, 2, 3, '#2c1828'); P(y, 18, 6, '#ffffff'); P(y, 17, 11, '#e89880'); klot(y, 13, 4.5, 2, 2, '#f2dab0', false); P(y, 13, 4, '#d88870');
    R(y, 8, 13, 10, 2, '#dc3038'); R(y, 8, 13, 10, 1, '#ff7058'); R(y, 10, 15, 8, 3, '#f2dab0'); R(y, 10, 17, 8, 1, '#c8a078'); R(y, 17 + k, 14, 3, 1, '#f2dab0'); R(y, 9, 18, 3, 1, '#8a5434'); R(y, 15, 18, 4, 1, '#8a5434');
  });
}
function sonny(x, t) {
  const W = 128, H = 90, cx = t * 72, ZX = 40, mark = (w) => 66 + Math.round(Math.sin(w / 37) * 5 + Math.sin(w / 13) * 1.5);
  x.drawImage(fast('b-zip-h', W, H, (y) => { toning(y, 0, 0, W, 60, ['#5ca8e0', '#8cc8ec', '#c8e4ec', '#fce8c8']); oval(y, 104, 18, 9, 9, '#fff2c8'); oval(y, 103, 17, 7, 7, '#fffcec'); moln(y, 30, 14, 6); moln(y, 74, 24, 4); }), 0, 0);
  rulla(x, fast('b-zip-b', 200, 34, (y) => { for (let i = 0; i < 200; i++) { const a = i / 200 * Math.PI * 2, h = Math.round(18 + Math.sin(a * 2) * 7 + Math.sin(a * 7) * 3); R(y, i, 34 - h, 1, h, '#8e98cc'); P(y, i, 34 - h, '#c4cce8'); if (Math.sin(a * 7) < 0) R(y, i, 36 - h, 1, h, '#7a84bc'); } }), cx * 0.1, 26);
  rulla(x, fast('b-zip-t', 204, 52, (y) => { for (let i = 0; i < 6; i++) { const X = i * 34 + 17, f = ['#e8782c', '#cc4030', '#f0b434', '#dc5c30', '#e89a2c', '#c84838'][i], s = 8 + (i * 5) % 4; cyl(y, X - 1, 24, 4, 24, '#6a4438'); klot(y, X + 1, 18, s, s * 0.95, f); klot(y, X - 4, 23, s * 0.55, s * 0.5, f); klot(y, X + 7, 22, s * 0.55, s * 0.5, f, false); } for (let i = 0; i < 204; i++) { const h = 9 + Math.round(Math.sin(i / 204 * Math.PI * 6) * 2); R(y, i, 52 - h, 1, h, '#a88a40'); P(y, i, 52 - h, '#e0c464'); } }), cx * 0.45, 12);
  R(x, 0, 63, W, 12, '#a88a40');
  const jord = fast('b-zip-m', 128, 40, (y) => { for (let i = 0; i < 128; i++) { R(y, i, 0, 1, 40, '#96583a'); R(y, i, 0, 1, 1, '#ffd870'); R(y, i, 1, 1, 2, '#e8a03c'); R(y, i, 3, 1, 1, '#b8682c'); R(y, i, 12, 1, 28, '#7c4434'); if (i % 8 < 4) R(y, i, 4, 1, 1, '#e8a03c'); if (i % 8 === 0) R(y, i, 5, 2, 1, '#b8682c'); } for (let k = 0; k < 7; k++) { const X = 6 + k * 18, Y = 8 + (k * 7) % 18; oval(y, X, Y, 3, 1, '#b87850'); R(y, X - 2, Y - 1, 3, 1, '#d89c70'); } R(y, 0, 12, 128, 1, '#8a4c38'); });
  for (let i = 0; i < W; i++) { const w = Math.floor(i + cx); x.drawImage(jord, mod(w, 128), 0, 1, 40, i, mark(w), 1, 40); }
  const VARV = 432, fv = mod(cx, VARV); let tagna = 0;
  for (let i = 0; i < 14; i++) { const wx = i * 30 + 46; if (wx < fv + ZX) { tagna++; continue; } const X = Math.round(wx - fv); if (X > W + 6) continue; x.drawImage(figur('b-apple', 9, 10, (y) => { klot(y, 4.5, 5.5, 3, 3, '#e03834'); P(y, 3, 4, '#ffffff'); P(y, 4, 2, '#6a3c28'); R(y, 5, 1, 2, 1, '#7cc848'); }), X - 4, mark(cx + X) - 17 + Math.round(Math.sin(t * 5 + i))); }
  for (let i = 0; i < 9; i++) { const X = mod(hash(i, 7) * 200 - t * (26 + i * 3), W + 20) - 10, Y = mod(hash(i, 8) * 90 + t * (12 + i), H), v = Math.floor(t * 5 + i) % 2; R(x, X, Y, 2 - v, 1 + v, i % 2 ? '#f08a38' : '#ffcc4a'); }
  const jf = mod(t, 2.3), hopp = jf < 0.65 ? Math.sin((jf / 0.65) * Math.PI) * 14 : 0, gy = mark(cx + ZX), by = gy - Math.round(hopp);
  oval(x, ZX, gy, Math.max(4, 10 - hopp / 3), 0, 'rgba(70,30,30,0.45)'); if (hopp < 1) for (let i = 0; i < 4; i++) { const q = mod(t * 3 + i / 4, 1); oval(x, ZX - 13 - q * 14, gy - 2 - q * 4, 1.5 - q, 1 - q, '#f4d8a8'); }
  x.drawImage(figur('b-brada' + Math.floor(t * 14) % 2, 26, 9, (y) => { R(y, 2, 3, 22, 2, '#3a78d8'); R(y, 1, 2, 3, 1, '#3a78d8'); R(y, 22, 2, 3, 1, '#3a78d8'); R(y, 3, 3, 20, 1, '#8ac0ff'); for (const a of [5, 18]) { klot(y, a + 1.5, 6, 2, 2, '#ffd850', false); P(y, a + 1 + Math.floor(t * 14) % 2, 6, '#8a5a20'); } }), ZX - 13, by - 8);
  x.drawImage(zippyFigur(Math.floor(t * 4) % 2), ZX - 13, by - 24 + (hopp < 1 ? Math.floor(t * 8) % 2 : 0)); const v = Math.floor(t * 10) % 2; R(x, ZX - 11, by - 11 - v, 6, 2, '#dc3038'); R(x, ZX - 15, by - 10 + v, 4, 1, '#a82038');
  klot(x, 8.5, 9, 3.5, 3.5, '#e03834'); P(x, 8, 5, '#6a3c28'); R(x, 9, 4, 2, 1, '#7cc848'); TK(x, String(12 + tagna), 15, 6, '#ffffff', '#6a3428', BIG);
}

// ---------- 2006 VIVA SPORT ----------
// Backhoppning: en rund hoppare i randig dräkt seglar över dalen, publiken vinkar och landningen ger poäng.
function viSport(x, t) {
  const W = 160, H = 90, fas = mod(t, 6), u = Math.min(1, fas / 3.6), land = fas > 3.6, k = land ? 1 : u;
  x.drawImage(fast('b-viva', W, H, (y) => {
    toning(y, 0, 0, W, 60, ['#4a9ce8', '#7cc0f4', '#b4e0fa', '#e8f6fc']); moln(y, 118, 12, 6); moln(y, 62, 20, 4);
    kulle(y, W, 60, H, (i) => 22 + Math.abs(((i + 10) % 52) - 26) * -0.7 + 16 + Math.sin(i / 5) * 1.5, '#8eb0d8', '#ffffff'); for (let i = 0; i < W; i++) { const h = 22 + Math.abs(((i + 10) % 52) - 26) * -0.7 + 16; if (((i + 10) % 52) > 26) R(y, i, 62 - h, 1, 20, '#7898c8'); if (h > 30) R(y, i, 61 - h, 1, Math.round((h - 28) * 0.7), '#ffffff'); }
    for (let i = 0; i < 26; i++) { const X = i * 6.5 + 2, h = 9 + (i * 7) % 6; for (let j = 0; j < h; j++) R(y, X - Math.floor(j / 3), 52 - h + j + 6, 1 + 2 * Math.floor(j / 3), 1, j % 3 === 0 ? '#e8f4fa' : '#2f6e68'); }
    // backen: ramp uppe till vänster och en lång nedförsbacke
    for (let i = 0; i < W; i++) { const h = Math.round(56 + (i / W) ** 1.3 * 20); R(y, i, h, 1, H - h, '#eef4fc'); R(y, i, h, 1, 1, '#ffffff'); R(y, i, h + 5, 1, H - h, '#d8e4f4'); } for (let i = 44; i < W; i += 18) { const h = Math.round(56 + (i / W) ** 1.3 * 20); linje(y, i, h + 1, i + 5, H, i % 36 === 8 ? '#e85050' : '#6aa4e8'); }
    const r = ramp('#c86a48'); for (let i = 0; i < 34; i++) { const h = 30 + Math.round(Math.sqrt(i) * 2.2 + i * 0.2); R(y, i, h, 1, 3, '#ffffff'); R(y, i, h + 3, 1, 2, r.base); R(y, i, h + 5, 1, 1, r.dk); } for (const X of [6, 18, 29]) { const h = 36 + Math.round(Math.sqrt(X) * 2.2 + X * 0.2); R(y, X, h, 2, 66 - h, r.base); R(y, X, h, 1, 66 - h, r.hi); } linje(y, 7, 46, 18, 60, r.lo); linje(y, 19, 50, 29, 62, r.lo);
  }), 0, 0);
  for (let i = 0; i < 27; i++) { const X = i * 6 + 1, v = land && Math.floor(t * 6 + i) % 2, Y = 82 - v; R(x, X, Y + 3, 5, 6, ['#e85050', '#f8c030', '#48a868', '#5880e0', '#c868c8'][i % 5]); R(x, X + 1, Y, 3, 3, i % 3 ? '#f4c8a0' : '#9a6444'); R(x, X + 1, Y - 1, 3, 1, ['#3a3458', '#e85050', '#f0f0f4'][i % 3]); if (v) { R(x, X, Y, 1, 3, '#f4c8a0'); R(x, X + 4, Y, 1, 3, '#f4c8a0'); } }
  const hx = 34 + k * 88 + (land ? Math.min(20, (fas - 3.6) * 16) : 0), backY = (i) => 56 + (Math.min(W, i) / W) ** 1.3 * 20, hy = land ? backY(hx) - 5 : 32 - Math.sin(k * Math.PI) * 16 + k * 33;
  oval(x, hx, Math.round(backY(hx)) + 2, land ? 9 : 4 + k * 4, 1, 'rgba(90,110,160,0.35)');
  x.drawImage(figur('b-hopp' + (land ? 1 : 0), 38, 26, (y) => {
    const d = (a, b, f, w = 2, h = 2) => R(y, a, b, w, h, f);
    if (!land) { linje(y, 5, 21, 34, 11, '#f8c030', 1); linje(y, 5, 22, 34, 12, '#e07028', 1); linje(y, 9, 18, 26, 9, '#3868d8', 4); linje(y, 9, 18, 26, 9, '#78a8ff', 1); linje(y, 13, 17, 15, 20, '#ffffff', 2); linje(y, 18, 14, 20, 17, '#ffffff', 2); linje(y, 20, 11, 12, 11, '#3868d8', 2); d(10, 11, '#e85050', 3); klot(y, 29, 8, 4, 4, '#e84848'); d(30, 7, '#ffe8a0', 4, 2); d(30, 10, '#f4c8a0', 3, 1); } else { R(y, 4, 22, 28, 1, '#f8c030'); R(y, 4, 23, 28, 1, '#e07028'); P(y, 32, 21, '#f8c030'); d(12, 17, '#3868d8', 4, 5); d(18, 18, '#3868d8', 4, 4); d(13, 11, '#3868d8', 7, 7); R(y, 13, 13, 7, 2, '#ffffff'); d(13, 11, '#78a8ff', 7, 1); d(7, 11, '#3868d8', 6); d(20, 11, '#3868d8', 6); d(5, 11, '#e85050'); d(26, 11, '#e85050'); klot(y, 17, 7, 4, 4, '#e84848'); d(17, 6, '#ffe8a0', 4, 2); d(17, 9, '#f4c8a0', 3, 1); }
  }), Math.round(hx) - 18, Math.round(hy) - (land ? 19 : 14));
  if (land && fas < 4.3) for (let i = 0; i < 10; i++) { const q = (fas - 3.6) / 0.7; R(x, hx - 4 - i * 2 * q * 2, backY(hx) - Math.sin(q * Math.PI) * (3 + i), 2, 2, '#ffffff'); }
  if (land && fas < 5.7) TK(x, '+1', Math.round(hx) - 6, Math.round(hy) - 32 - Math.min(4, (fas - 3.6) * 8), '#ffd838', '#3a3870', BIG);
}

// ---------- 2011 BLOCKRIKET ----------
// Svävande öar av byggklossar sedda snett uppifrån. Räven Rut bygger ett torn, en kloss i taget.
function kub(y, X, Y, f, g = f) { const r = ramp(f), o = ramp(g); for (let j = 0; j < 6; j++) { const w = j < 3 ? 2 + j * 4 : 10 - (j - 3) * 4 + 0; R(y, X + 6 - w / 2 - (w < 2 ? 0 : 0), Y + j, w, 1, j === 0 ? o.ljus : o.hi); } for (let i = 0; i < 6; i++) { const d = Math.floor((i + 1) / 2) + 3; R(y, X + i, Y + d, 1, 6, r.base); R(y, X + 11 - i, Y + d, 1, 6, r.lo); P(y, X + i, Y + d + 5, r.lo); P(y, X + 11 - i, Y + d + 5, r.dk); } }
function gruvkraft(x, t) {
  const W = 160, H = 90, fas = mod(t, 8), n = Math.min(8, Math.floor(fas)), OX = 78, OY = 34, pos = (a, b, h) => [OX + (a - b) * 6 - 6, OY + (a + b) * 3 - h * 6];
  x.drawImage(fast('b-block', W, H, (y) => {
    toning(y, 0, 0, W, H, ['#5cb4f0', '#8cd0f8', '#c4ecf8', '#f8f0dc']); moln(y, 24, 18, 6); moln(y, 138, 30, 5); moln(y, 116, 78, 9); moln(y, 30, 82, 8);
    const o = (ax, ay, n2, h) => { for (let l = h; l >= 0; l--) for (let a = l; a < n2 - l; a++) for (let b = l; b < n2 - l; b++) if (a === n2 - l - 1 || b === n2 - l - 1 || !l) kub(y, ax + (a - b) * 6 - 6, ay + (a + b) * 3 + l * 6, l ? (l > 1 ? '#8890a8' : '#a8704c') : '#a8704c', l ? undefined : '#68b84c'); };
    o(24, 38, 3, 1); o(142, 50, 2, 1);
    const trad = (X, Y) => { kub(y, X, Y - 5, '#8a5a3c'); for (const [a, b] of [[-6, -11], [6, -11], [0, -8], [0, -14], [0, -19]]) kub(y, X + a, Y + b, '#3f9a58'); }; trad(18, 40); trad(138, 50);
    o(OX, OY, 7, 3); for (const [a, b] of [[0, 6], [1, 6], [0, 5]]) { const [X, Y] = pos(a, b, 0); kub(y, X, Y, '#e0c078', '#5cc8e8'); }
    trad(...pos(0, 1, 0)); const [bx, by] = pos(6, 0, 0); kub(y, bx, by - 6, '#f08aa0'); for (const [a, b, f] of [[5, 3, '#ffe060'], [3, 6, '#ff8a9a'], [6, 4, '#ffffff'], [1, 4, '#ffe060']]) { const [X, Y] = pos(a, b, 0); R(y, X + 5, Y + 1, 2, 1, f); P(y, X + 5, Y + 2, '#3a8a3c'); }
  }), 0, Math.round(Math.sin(t * 0.785) * 1) );
  const dy = Math.round(Math.sin(t * 0.785) * 1), F = ['#e86c50', '#f0b848', '#e86c50', '#f0b848', '#5c8ce8', '#5c8ce8', '#f4ead8', '#e86c50'], KL = [[3, 1, 1], [4, 1, 1], [3, 2, 1], [4, 2, 1], [3, 1, 2], [4, 1, 2], [3, 2, 2], [4, 2, 2]];
  for (let i = 0; i < n; i++) { const [X, Y] = pos(...KL[i]); x.drawImage(figur('b-kub' + F[i], 14, 14, (y) => kub(y, 1, 1, F[i]), false), X - 1, Y - 1 + dy); }
  if (n < 8) { const q = fas - n, [X, Y] = pos(...KL[n]), f = Math.round((1 - Math.min(1, q * 1.5)) ** 2 * 30); x.drawImage(figur('b-kub' + F[n], 14, 14, (y) => kub(y, 1, 1, F[n]), false), X - 1, Y - 1 - f + dy); if (q > 0.67) for (let i = 0; i < 6; i++) P(x, X + 6 + Math.cos(i) * (q - 0.6) * 24, Y + 8 + Math.sin(i) * (q - 0.6) * 10 + dy, '#ffffff'); } else { for (let i = 0; i < 9; i++) P(x, OX + 14 + Math.cos(i * 0.7) * 14, OY - 2 + Math.sin(i * 0.7 + t * 3) * 10, i % 2 ? '#ffe060' : '#ffffff'); }
  const hopp = Math.abs(Math.sin(t * Math.PI)) * 3, [rx, ry] = pos(4, 5, 0), arm = Math.floor(t * 4) % 2;
  oval(x, rx + 6, ry + 3 + dy, 4, 1, 'rgba(30,70,40,0.4)');
  x.drawImage(figur('b-rut' + arm, 18, 21, (y) => { R(y, 2, 11, 4, 5, '#e87a34'); R(y, 1, 9, 3, 3, '#fff2e0'); R(y, 6, 11, 7, 6, '#3c70c8'); R(y, 6, 11, 7, 1, '#7cacf0'); R(y, 7, 11, 1, 4, '#f8d050'); R(y, 11, 11, 1, 4, '#f8d050'); R(y, 6, 17, 3, 2, '#4a3040'); R(y, 10, 17, 3, 2, '#4a3040'); R(y, 5, 4, 9, 7, '#f08a3c'); R(y, 5, 4, 9, 1, '#ffc080'); R(y, 5, 1, 2, 3, '#f08a3c'); R(y, 12, 1, 2, 3, '#f08a3c'); P(y, 6, 2, '#4a3040'); P(y, 12, 2, '#4a3040'); R(y, 6, 8, 7, 3, '#fff2e0'); P(y, 7, 6, '#2a1c30'); P(y, 11, 6, '#2a1c30'); P(y, 9, 8, '#2a1c30'); if (arm) R(y, 13, 8, 3, 2, '#f08a3c'); else R(y, 13, 12, 3, 2, '#f08a3c'); }), rx - 3, Math.round(ry - 15 - hopp) + dy);
  for (let i = 0; i < 5; i++) { const X = 57 + i * 10; R(x, X - 1, 78, 10, 11, i === n % 5 ? '#ffffff' : '#3a4a70'); R(x, X, 79, 8, 9, '#6a80a8'); R(x, X + 2, 81, 4, 5, ['#e86c50', '#f0b848', '#5c8ce8', '#f4ead8', '#3f9a58'][i]); R(x, X + 2, 81, 4, 1, '#ffffff'); }
}

// ---------- 2017 BATTLE ISLAND ----------
// Tävling i drakflygning: en unge i gul väst seglar genom ringar över en vulkanö, tre andra drakar ligger efter.
function drake(x, X, Y, f, s, nyckel) {
  x.drawImage(figur('b-drake' + nyckel, 46, 34, (y) => {
    const r = ramp(f); for (let i = 0; i < 40; i++) { const h = Math.round(9 - Math.abs(i - 20) * 0.38); R(y, 3 + i, 11 - Math.max(1, h), 1, Math.max(2, h - 1), i % 10 < 5 ? (i < 20 ? r.hi : r.base) : i < 20 ? '#fff6e4' : '#e4d8d8'); P(y, 3 + i, 10, r.dk); } R(y, 22, 1, 2, 1, r.ljus);
    linje(y, 23, 11, 18, 21, '#5a5068'); linje(y, 23, 11, 29, 21, '#5a5068'); R(y, 18, 21, 12, 1, '#8a8098');
    linje(y, 8, 26, 20, 22, '#3a5890', 3); R(y, 5, 26, 4, 3, '#e8e4f0'); R(y, 18, 19, 8, 5, '#f8c038'); R(y, 18, 19, 8, 1, '#ffe890'); R(y, 24, 22, 4, 2, '#f4c8a0'); klot(y, 28, 18, 3.6, 3.6, '#e85a48'); R(y, 29, 17, 3, 2, '#8ae0f8'); P(y, 29, 17, '#ffffff'); R(y, 29, 20, 2, 1, '#f4c8a0');
  }), Math.round(X), Math.round(Y), Math.round(46 * s), Math.round(34 * s));
}
function fortnajt(x, t) {
  const W = 160, H = 90, cx = t * 24;
  x.drawImage(fast('b-battle', W, H, (y) => { toning(y, 0, 0, W, 58, ['#3a8ce0', '#66b4f0', '#a4dcf8', '#e4f6f4']); oval(y, 20, 16, 7, 7, '#fffbe0'); toning(y, 0, 58, W, 32, ['#4cc4d8', '#2ca0c8', '#1c7cb0']); R(y, 0, 58, W, 1, '#d8fbf8'); }), 0, 0);
  rulla(x, fast('b-battle-m', 240, 40, (y) => { moln(y, 40, 12, 7); moln(y, 130, 22, 5); moln(y, 200, 9, 6); }), cx * 0.3, 2);
  // ön: vulkan, djungel, strand och en by
  rulla(x, fast('b-battle-o', 260, 70, (y) => {
    const X0 = 40; oval(y, X0 + 80, 58, 88, 6, '#7ce4dc'); oval(y, X0 + 80, 56, 80, 5, '#f4dca4'); oval(y, X0 + 80, 55, 78, 4, '#fff0c4');
    for (let j = 0; j < 40; j++) { const w = 8 + j * 1.05 + (j > 26 ? (j - 26) * 0.6 : 0); R(y, X0 + 88 - w, 12 + j, w, 1, j < 9 ? '#b87a80' : '#9a6478'); R(y, X0 + 88, 12 + j, w, 1, '#74486a'); R(y, X0 + 88 - w, 12 + j, 2, 1, '#e0a898'); } oval(y, X0 + 88, 12, 8, 1, '#ffd060'); oval(y, X0 + 88, 12, 5, 0, '#fff4b0'); linje(y, X0 + 84, 13, X0 + 78, 30, '#ff9a40', 2); linje(y, X0 + 92, 13, X0 + 96, 24, '#e86a40', 2);
    for (let i = 0; i < 26; i++) klot(y, X0 + 8 + i * 5.8, 50 - Math.sin((i / 25) * Math.PI) * 8 - (i * 5) % 4, 5, 4.6, i % 3 ? '#3c9a58' : '#58b44c'); for (let i = 0; i < 20; i++) klot(y, X0 + 20 + i * 6.4, 53 - (i * 3) % 3, 4.4, 3.4, '#2f8456');
    for (const [a, f] of [[24, '#e8684c'], [38, '#f0b444'], [120, '#5c90e0']]) { R(y, X0 + a, 47, 9, 7, '#fff4e0'); R(y, X0 + a + 7, 47, 2, 7, '#d8c4bc'); for (let j = 0; j < 4; j++) R(y, X0 + a - 1 + j, 46 - j, 11 - 2 * j, 1, j === 3 ? ramp(f).ljus : f); R(y, X0 + a + 3, 50, 2, 4, '#7a5048'); }
    for (const a of [6, 146, 158]) { linje(y, X0 + a, 56, X0 + a + 3, 44, '#a87850', 1); for (const [p, q] of [[-6, 2], [-4, -2], [2, -3], [6, -1], [6, 3]]) linje(y, X0 + a + 3, 44, X0 + a + 3 + p, 44 + q, '#48a850', 1); }
  }), cx * 0.6 - 20, 12);
  for (let i = 0; i < 14; i++) { const X = mod(hash(i, 3) * 200 - cx * (0.8 + (i % 3) * 0.2), W + 20) - 10, Y = 70 + (i * 7) % 19; R(x, X, Y, 5 + i % 4, 1, i % 2 ? '#7ce0ec' : '#c8f8f8'); }
  const VARV = 192, py = (w) => 34 + Math.sin((w / VARV) * Math.PI * 2) * 14, rn = (k, fram) => { const wx = k * 48 + 24, X = 56 + mod(wx - cx * 1.0 + 60, VARV) - 60, Y = py(wx + 0) + 4; if (X > W + 14 || X < -14) return; const nu = Math.abs(X - 56) < 6; for (let a = 0; a < 40; a++) { const v = a / 40 * Math.PI * 2, c = Math.cos(v); if ((c > 0) !== fram) continue; R(x, X + c * 5, Y + Math.sin(v) * 14, 2, 2, nu ? '#ffffff' : Math.sin(v) < -0.3 ? '#fff0a0' : Math.sin(v) < 0.5 ? '#f8c038' : '#c87c28'); } };
  for (let i = 0; i < 2; i++) drake(x, 112 - i * 100 + Math.sin(t * 0.785 + i * 2) * 8, 8 + i * 6 + Math.sin(t * 1.57 + i) * 3, i ? '#a070e0' : '#48b8a0', 0.5, i ? 'l' : 'g');
  for (let k = 0; k < 4; k++) rn(k, false); drake(x, 34, py(cx) - 16 + Math.sin(t * 5) * 0.6, '#f0604c', 1, 'r'); for (let k = 0; k < 4; k++) rn(k, true);
  for (let i = 0; i < 5; i++) { const q = mod(t * 1.5 + i / 5, 1); R(x, 34 - q * 30, py(cx) + 2 + i * 3, 6, 1, 'rgba(255,255,255,0.6)'); }
  if (mod(t, 6) > 3.5) { const s = $t('#1 SISTA KVAR'); TK(x, s, Math.max(2, Math.round(W / 2 - TW(s, BIG) / 2)), 6, '#ffe040', '#3a3478', BIG); }
}

// ---------- 2026 BILTJUVEN VI ----------
// Nordisk hamnstad i blå timmen: en liten mintgrön veteranbil smiter över bron, norrsken, snö och ljus i fönstren.
function gta6(x, t) {
  const W = 192, H = 108, cx = t * 60;
  x.drawImage(fast('b-tjuv', W, H, (y) => { toning(y, 0, 0, W, 66, ['#141a48', '#26306c', '#4c4a90', '#a0689c', '#f0a088']); for (let i = 0; i < 40; i++) P(y, hash(i, 1) * W, hash(i, 2) * 40, i % 4 ? '#8a98d8' : '#ffffff'); oval(y, 150, 20, 7, 7, '#fff4d8'); oval(y, 153, 18, 5, 5, '#e4dcd8'); oval(y, 149, 20, 5, 6, '#fff9ea'); }), 0, 0);
  for (let i = 0; i < W; i += 2) { const a = 14 + Math.sin(i / 22 + t * 0.785) * 6 + Math.sin(i / 9) * 2; R(x, i, a, 2, 10, 'rgba(90,240,180,0.20)'); R(x, i, a + 4, 2, 12, 'rgba(110,220,220,0.13)'); R(x, i, a + 9, 2, 2, 'rgba(180,255,210,0.34)'); }
  rulla(x, fast('b-tjuv-b', 256, 40, (y) => { for (let i = 0; i < 256; i++) { const h = Math.round(20 + Math.sin(i / 256 * Math.PI * 4) * 9 + Math.abs((i % 32) - 16) * 0.4); R(y, i, 40 - h, 1, h, '#4a4a88'); R(y, i, 40 - h, 1, 3, '#a8a0d0'); } }), cx * 0.08, 36);
  rulla(x, fast('b-tjuv-s', 288, 58, (y) => {
    const F = ['#c85a4c', '#e0a048', '#4c80a8', '#d8c8b0', '#8a5090', '#58987c']; let X = 0, i = 0;
    while (X < 288) { const w = Math.min(288 - X, 20 + (i * 7) % 11), h = 30 + (i * 13) % 17, r = ramp(F[i % 6]), top = 58 - h; R(y, X, top, w, h, r.lo); R(y, X, top, 2, h, r.base); R(y, X + w - 2, top, 2, h, r.dk);
      if (i % 2) { for (let j = 0; j < w / 2; j++) R(y, X + j, top - Math.min(j, 8), w - 2 * j, 1, j > 8 ? 'rgba(0,0,0,0)' : r.dk); for (let j = 0; j < 9; j++) { R(y, X + j, top - j, 2, 1, '#e8ecfc'); R(y, X + w - j - 2, top - j, 2, 1, '#b8c0e4'); } R(y, X + 9, top - 9, w - 18, 1, '#ffffff'); } else { R(y, X, top - 2, w, 2, '#e8ecfc'); R(y, X + 4, top - 7, 4, 5, r.dk); R(y, X + 4, top - 8, 4, 1, '#e8ecfc'); }
      for (let a = X + 4; a < X + w - 4; a += 6) for (let b = top + 5; b < 48; b += 8) { const l = hash(a, b) > 0.38; R(y, a, b, 3, 4, l ? '#ffd478' : '#2c2c58'); if (l) { R(y, a, b, 3, 1, '#fff4c0'); } R(y, a - 1, b + 4, 5, 1, r.dk); } X += w; i++; }
  }), cx * 0.35, 18);
  // vattnet med speglingar, broräcket och vägen
  x.drawImage(fast('b-tjuv-v', W, 32, (y) => { toning(y, 0, 0, W, 8, ['#38407c', '#28305c']); R(y, 0, 8, W, 24, '#3c3c58'); R(y, 0, 8, W, 1, '#f0f4ff'); R(y, 0, 9, W, 1, '#a8b0d8'); R(y, 0, 10, W, 1, '#585878'); R(y, 0, 27, W, 5, '#28284a'); R(y, 0, 27, W, 1, '#f0f4ff'); R(y, 0, 28, W, 1, '#8a92c0'); }), 0, 76);
  for (let i = 0; i < 16; i++) { const X = mod(i * 19 - cx * 0.35, W + 10) - 5; R(x, X, 77 + i % 3 * 2, 5 + Math.round(Math.sin(t * 3 + i)), 1, i % 2 ? '#ffc070' : '#d87c90'); }
  for (let i = -1; i < 9; i++) { const X = Math.round(i * 28 - mod(cx, 28)); R(x, X, 93, 13, 1, '#ffe08a'); R(x, X, 94, 13, 1, '#b88850'); }
  for (let i = -1; i < 3; i++) { const X = Math.round(i * 96 - mod(cx, 96)) + 20; R(x, X, 48, 2, 37, '#3a3c68'); R(x, X, 48, 1, 37, '#7078a8'); R(x, X, 47, 12, 2, '#3a3c68'); R(x, X, 46, 12, 1, '#f0f4ff'); R(x, X + 8, 49, 5, 2, '#fff4c0'); for (let j = 0; j < 34; j += 2) R(x, X + 9 - j * 0.25, 51 + j, 3 + j * 0.5, 1, 'rgba(255,225,140,0.14)'); }
  const bil = (X, Y, f, nyckel, extra) => x.drawImage(figur('b-bil' + nyckel, 54, 26, (y) => {
    const r = ramp(f); R(y, 14, 3, 23, 1, r.ljus); R(y, 12, 4, 27, 2, r.hi); for (let j = 0; j < 6; j++) R(y, 11 - Math.floor(j / 2), 6 + j, 30 + j, 1, r.base); R(y, 13, 6, 10, 6, '#28305c'); R(y, 25, 6, 11, 6, '#28305c'); R(y, 13, 6, 10, 1, '#8ab4e8'); R(y, 25, 6, 11, 1, '#8ab4e8'); linje(y, 14, 11, 18, 7, '#6a90d0'); linje(y, 27, 11, 31, 7, '#6a90d0');
    R(y, 28, 7, 4, 4, '#f4c8a0'); R(y, 27, 6, 6, 2, '#5a3a6a'); P(y, 31, 9, '#2a1c30'); R(y, 2, 12, 49, 2, r.hi); R(y, 2, 12, 49, 1, r.ljus); R(y, 1, 14, 51, 4, r.base); R(y, 1, 18, 51, 2, r.lo); R(y, 0, 20, 53, 1, '#d8dcec'); R(y, 23, 13, 1, 6, r.dk); R(y, 26, 14, 3, 1, '#ffffff'); R(y, 50, 13, 3, 3, '#fff4b0'); R(y, 1, 13, 2, 3, '#ff5a50'); if (extra) { R(y, 18, 1, 6, 2, '#ff5a60'); R(y, 26, 1, 6, 2, '#5a90ff'); R(y, 6, 15, 42, 1, '#ffffff'); }
  }), Math.round(X), Math.round(Y));
  const hjul = (X, Y) => { for (const a of [7, 37]) { klot(x, X + a + 4, Y + 21, 5, 5, '#2c2844', false); klot(x, X + a + 4, Y + 21, 2.6, 2.6, '#c8d0e8'); const v = t * 18; P(x, X + a + 3.5 + Math.cos(v) * 1.6, Y + 20.5 + Math.sin(v) * 1.6, '#4a4868'); } };
  const px = -6 + Math.sin(t * 0.785) * 12, py = 73; oval(x, px + 26, py + 25, 25, 1, 'rgba(16,14,40,0.5)'); bil(px, py, '#e8ecf8', 'polis', true); hjul(Math.round(px), py); const b = Math.floor(t * 6) % 2; R(x, px + (b ? 16 : 25), py - 1, 9, 3, b ? 'rgba(255,80,90,0.5)' : 'rgba(90,140,255,0.5)');
  const gx = 98 + Math.sin(t * 1.57) * 10, gy = 74 - Math.abs(Math.sin(t * 9)) * 0.9; for (let i = 0; i < 18; i++) R(x, gx + 53 + i * 2, gy + 14 - i * 0.12, 2, 2 + i * 0.5, `rgba(255,240,160,${0.42 - i * 0.022})`); oval(x, gx + 26, 99, 26, 1, 'rgba(16,14,40,0.5)'); bil(gx, gy, '#5cccb0', 'mint', false); hjul(Math.round(gx), Math.round(gy)); R(x, gx + 13, gy + 1, 16, 2, '#c87840'); R(x, gx + 13, gy + 1, 16, 1, '#f0b070'); R(x, gx + 16, gy - 3, 10, 4, '#e8b840'); R(x, gx + 16, gy - 3, 10, 1, '#fff0a0');
  for (let i = 0; i < 4; i++) { const q = mod(t * 2 + i / 4, 1); oval(x, gx - 3 - q * 16, gy + 21 - q * 5, 1.5 + q * 2, 1 + q, `rgba(220,226,250,${0.7 - q * 0.6})`); }
  for (let i = 0; i < 34; i++) { const s = 1 + i % 3, X = mod(hash(i, 5) * W * 2 - cx * 0.4 * s + Math.sin(t + i) * 4, W), Y = mod(hash(i, 6) * H + t * (10 + s * 7), H); R(x, X, Y, s > 2 ? 2 : 1, s > 2 ? 2 : 1, s > 1 ? '#ffffff' : '#a8b0e0'); }
  TITEL.forEach((s, i) => TK(x, s, 6, 6 + i * 11, i ? '#ffd478' : '#ffffff', '#201c50', BIG));
}
const TITEL = [$t('BILTJUVEN'), $t('DEL VI')];

export const GLIMTAR = [
  { id: 'pang', titel: $t('PANG!'), ar: 1982, studio: $t('ERT EGET'), w: 64, h: 48, rita: pang },
  { id: 'pac', titel: $t('GLUFS'), ar: 1982, studio: $t('MIRAI'), w: 96, h: 72, rita: glufs },
  { id: 'marco', titel: $t('SUPER PIPO'), ar: 1985, studio: $t('SVAMPSTUDION'), w: 128, h: 96, rita: pipo },
  { id: 'tetrix', titel: $t('BLOCKFALL'), ar: 1989, studio: $t('SOYUZ SOFT'), w: 80, h: 72, rita: tetrix },
  { id: 'sonny', titel: $t('ZIPPY IGELKOTTEN'), ar: 1991, studio: $t('BLUE DASH'), w: 128, h: 90, rita: sonny },
  { id: 'visport', titel: $t('VIVA SPORT'), ar: 2006, studio: $t('SVAMPSTUDION'), w: 160, h: 90, rita: viSport },
  { id: 'gruvkraft', titel: $t('BLOCKRIKET'), ar: 2011, studio: $t('BLOCKSMITH'), w: 160, h: 90, rita: gruvkraft },
  { id: 'fortnajt', titel: $t('BATTLE ISLAND'), ar: 2017, studio: $t('TITAN'), w: 160, h: 90, rita: fortnajt },
  { id: 'gta6', titel: $t('BILTJUVEN VI'), ar: 2026, studio: $t('ASFALT'), w: 192, h: 108, rita: gta6 },
];
