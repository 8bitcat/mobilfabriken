// Spelglimtar, grupp F: RYMDSABOTAGE, RYMDROBOTEN och PIPO KART JORDEN RUNT. Omritade i 0.24.0.
// Samma format som BAS i ../glimtar.js. Allt räknar med f = 0..1 genom slingan och börjar om sömlöst.
import { SMALL, BIG, R, P, T, TW, TK, mod, hash, toning, fast, ramp, klot, cyl, lada, figur, speglad } from '../pix.js';
import { linje, poly, ell, moln } from './e.js';
import { $t } from '../../core/i18n.js';

const TAU = Math.PI * 2;
const mjuk = (v) => { const p = Math.max(0, Math.min(1, v)); return p * p * (3 - 2 * p); };
// läge mellan nyckelpunkter [tid, värde]
const spar = (f, n) => { for (let i = 1; i < n.length; i++) if (f <= n[i][0]) { const [a, x] = n[i - 1], [b, y] = n[i]; return x + (y - x) * mjuk((f - a) / (b - a)); } return n[n.length - 1][1]; };

// ---------- 2018 RYMDSABOTAGE ----------
// Rymdstationen i genomskärning, som ett dockskåp. Den lila klotroboten klipper av kabeln och gömmer sig, Maja lagar den.
function rsRobot(farg, hatt, min, b) {   // min: 0 öppna ögon, 1 blundar, 2 lurig
  return figur(['rs', farg, hatt, min, b].join('-'), 24, 28, (y) => {
    const r = ramp(farg);
    R(y, 9, 22, 6, 4, '#5a4c74'); ell(y, 12, 24, 3.6, 2.8, '#443860'); P(y, b ? 11 : 13, 23, '#b8acd0'); P(y, b ? 13 : 11, 25, '#b8acd0');
    klot(y, 12, 15.5, 8, 7.6, farg); for (let i = -7; i < 8; i++) P(y, 12 + i, 19 + Math.round(Math.sqrt(49 - i * i) * 0.14), r.dk);
    ell(y, 13.5, 14.5, 5.6, 4, '#fbf0dc'); R(y, 9, 17, 8, 1, '#e0ccc4');
    if (min === 1) { R(y, 10, 15, 3, 1, '#4a3860'); R(y, 15, 15, 3, 1, '#4a3860'); }
    else { R(y, 10, 13, 2, 3, '#3a2c54'); R(y, 15, 13, 2, 3, '#3a2c54'); P(y, 10, 13, '#ffffff'); P(y, 15, 13, '#ffffff'); if (min === 2) { linje(y, 9, 11, 12, 13, r.dk); linje(y, 17, 11, 15, 13, r.dk); R(y, 12, 17, 4, 1, '#3a2c54'); P(y, 16, 16, '#3a2c54'); } else R(y, 13, 17, 2, 1, '#a85c5c'); }
    if (hatt === 0) { R(y, 12, 4, 1, 4, '#7c6c98'); klot(y, 12.5, 3.5, 2, 2, '#f05c5c'); }
    if (hatt === 1) { R(y, 12, 4, 1, 4, '#4c8c4c'); ell(y, 9.5, 4, 3, 1.7, '#7ccc5c'); ell(y, 15.5, 3.4, 3, 1.7, '#5cac4c'); }
    if (hatt === 2) { R(y, 5, 8, 14, 2, '#fbf0dc'); R(y, 5, 9, 14, 1, '#c4b4cc'); R(y, 7, 4, 10, 4, '#fbf0dc'); R(y, 8, 3, 8, 1, '#ffffff'); R(y, 7, 7, 10, 1, '#3c64b4'); R(y, 11, 4, 2, 2, '#f0b83c'); }
    if (hatt === 3) { poly(y, [[6, 9], [18, 9], [16, 3], [8, 3]], '#4a3470'); R(y, 7, 7, 10, 2, '#f0b83c'); R(y, 8, 3, 3, 4, '#6c509c'); }
  });
}
function rsStation() {
  return fast('rs-station', 192, 108, (y) => {
    toning(y, 0, 0, 192, 108, ['#0e1030', '#16184a', '#221e5c', '#30266c']);
    for (let i = 0; i < 46; i++) { const a = hash(i, 11) * 192, b = hash(i, 12) * 108; P(y, a, b, i % 5 ? '#7c84c8' : '#ffffff'); if (i % 11 === 0) { P(y, a - 1, b, '#7c84c8'); P(y, a + 1, b, '#7c84c8'); P(y, a, b - 1, '#7c84c8'); P(y, a, b + 1, '#7c84c8'); } }
    klot(y, 154, 8, 12, 7.6, '#e88c6c');
    // skrov, antenn, solpaneler
    const s = ramp('#b4acd0'); R(y, 92, 2, 2, 9, s.lo); ell(y, 90, 4, 6, 2.4, s.base); ell(y, 89, 3, 4, 1.2, s.ljus); P(y, 89, 0, '#f05c5c');
    for (const a of [0, 184]) { R(y, a, 40, 8, 26, '#3c64b4'); for (let j = 0; j < 4; j++) { R(y, a, 40 + j * 7, 8, 1, '#8cb4f0'); R(y, a + 1, 42 + j * 7, 3, 2, '#5c8cdc'); } R(y, a + 4, 40, 1, 26, '#2c4484'); }
    for (let j = 0; j < 94; j++) { const e = j < 6 ? Math.round(6 - Math.sqrt(36 - (6 - j) * (6 - j))) : j > 87 ? Math.round(6 - Math.sqrt(Math.max(0, 36 - (j - 87) * (j - 87)))) : 0; R(y, 7 + e, 10 + j, 178 - 2 * e, 1, j < 2 ? s.ljus : j < 4 ? s.hi : j > 90 ? s.dk : j > 88 ? s.lo : s.base); }
    R(y, 7, 16, 2, 82, s.hi); R(y, 183, 16, 2, 82, s.lo); for (let i = 0; i < 9; i++) P(y, 20 + i * 19, 12, s.lo);
    // rummen: [x, y, bredd, höjd, vägg, golv]
    const rum = [[12, 15, 52, 36, '#5ca89c', '#3c7470'], [68, 15, 62, 36, '#5470b4', '#3c4c88'], [134, 15, 46, 36, '#e0a474', '#a86c5c'], [12, 57, 62, 36, '#8c6cac', '#5c4884'], [78, 57, 46, 36, '#7088b0', '#4c5c8c'], [128, 57, 52, 36, '#a0a8c4', '#6c7098']];
    for (const [a, b, w, h, v, g] of rum) { const q = ramp(v); R(y, a, b, w, h, v); R(y, a, b, w, 3, q.lo); R(y, a, b, 1, h, q.lo); R(y, a, b + h - 13, w, 1, q.lo); R(y, a, b + h - 12, w, 12, q.lo); for (let i = 5; i < w; i += 11) R(y, a + i, b + h - 11, 1, 8, q.dk); R(y, a, b + h - 3, w, 3, ramp(g).hi); R(y, a, b + h - 3, w, 1, ramp(g).ljus); }
    for (let i = 0; i < 11; i++) { ell(y, 20 + i * 15.4, 15.5, 4, 1.2, '#fff4c4'); if (i !== 7) ell(y, 20 + i * 15.4, 57.5, 4, 1.2, '#fff4c4'); }
    // dörröppningar på nedre däck
    for (const a of [74, 124]) { R(y, a, 66, 4, 24, '#4a4270'); R(y, a, 64, 4, 2, '#f0b83c'); R(y, a, 90, 4, 3, '#6c6094'); }
    // odlingen: fönster, tomater, solrosor
    ell(y, 26, 28, 8, 8, s.lo); ell(y, 26, 28, 6.5, 6.5, '#1c1c50'); P(y, 24, 26, '#ffffff'); P(y, 28, 30, '#8c94d8');
    for (const [a, w] of [[15, 22], [40, 22]]) { lada(y, a, 41, w, 6, 2, '#a86848'); R(y, a + 1, 41, w - 2, 1, '#5c3c44'); }
    for (const a of [18, 25, 32]) { R(y, a, 31, 1, 11, '#3c7c3c'); for (const d of [0, 4, 8]) { ell(y, a - 1.5, 33 + d, 2.6, 1.5, d === 4 ? '#7ccc5c' : '#5cac4c'); ell(y, a + 2, 32 + d, 2.4, 1.4, '#4c9444'); } klot(y, a + 2, 38, 1.8, 1.8, '#f0543c'); klot(y, a - 1.5, 35, 1.6, 1.6, '#f0543c'); }
    for (const [a, h] of [[45, 15], [52, 19], [59, 13]]) { R(y, a, 43 - h, 1, h, '#3c7c3c'); ell(y, a - 2, 40, 2.2, 1.3, '#5cac4c'); ell(y, a + 2.6, 38, 2.2, 1.3, '#4c9444'); for (const [p, q] of [[0, -3], [3, 0], [0, 3], [-3, 0], [2, 2], [-2, -2], [2, -2], [-2, 2]]) R(y, a + p, 43 - h + q, 1, 1, '#ffd45c'); ell(y, a + 0.5, 43.5 - h, 2.6, 2.6, '#ffd45c'); ell(y, a + 0.5, 43.5 - h, 1.4, 1.4, '#a86848'); }
    // bryggan: stort fönster med planet, pult
    R(y, 78, 20, 46, 18, s.lo); R(y, 79, 21, 44, 16, '#14143e'); for (let i = 0; i < 9; i++) P(y, 81 + hash(i, 31) * 40, 22 + hash(i, 32) * 13, i % 3 ? '#8c94d8' : '#ffffff'); klot(y, 111, 32, 8, 8, '#4cb8b0'); R(y, 104, 37, 16, 4, '#5470b4'); R(y, 78, 37, 46, 1, s.ljus); R(y, 100, 20, 1, 18, s.lo);
    lada(y, 98, 41, 26, 7, 3, '#7c6cb4'); for (let i = 0; i < 5; i++) R(y, 101 + i * 4, 42, 2, 1, ['#f05c5c', '#ffd45c', '#6ce884', '#4ce0dc', '#ffd45c'][i]);
    // köket: hylla med burkar, spis med gryta, bord
    R(y, 138, 29, 24, 2, '#8c5444'); for (const [a, c, h] of [[139, '#f05c5c', 6], [145, '#6cb4dc', 5], [151, '#7ccc5c', 7], [156, '#f4c84c', 5]]) { cyl(y, a, 29 - h, 5, h, c); R(y, a, 28 - h, 5, 1, '#fbf0dc'); }
    lada(y, 164, 38, 14, 10, 2, '#d8d0dc'); R(y, 166, 43, 10, 4, '#4a3c5c'); R(y, 167, 44, 8, 2, '#f09040'); cyl(y, 166, 32, 9, 6, '#c8544c'); R(y, 165, 32, 11, 1, '#f49c84');
    // reaktorn
    cyl(y, 20, 62, 20, 28, '#5c5484'); R(y, 23, 66, 14, 18, '#2c2454'); R(y, 18, 60, 24, 3, s.hi); R(y, 18, 87, 24, 3, s.lo); cyl(y, 40, 70, 12, 4, '#8c80b0'); cyl(y, 50, 62, 4, 12, '#8c80b0');
    // tavla och bänk i vilrummet
    lada(y, 82, 82, 20, 5, 3, '#c8745c'); R(y, 84, 63, 14, 10, '#f0e4d0'); R(y, 85, 64, 12, 8, '#7cc4dc'); poly(y, [[85, 72], [90, 66], [95, 72]], '#5c9c6c'); R(y, 104, 66, 1, 1, '#fff');
    // kopplingsskåpet
    lada(y, 158, 63, 18, 22, 2, '#6c74a4'); R(y, 160, 67, 14, 16, '#2c2850');
    R(y, 132, 66, 12, 9, '#4a4c78'); R(y, 133, 67, 10, 7, '#243c5c');
  });
}
const RS_KABEL = ['#f05c5c', '#ffd45c', '#4ce0dc'];
function blandOss(x, t) {
  const L = 8, f = mod(t, L) / L; x.drawImage(rsStation(), 0, 0);
  const trasig = f > 0.27 && f < 0.78, blink = trasig && Math.floor(t * 4) % 2 === 0, rob = (c, h, m, X, Y, v, g = 0) => { const s = rsRobot(c, h, m, g); (v ? speglad(x, s, X - 12, Y - 26) : x.drawImage(s, Math.round(X - 12), Math.round(Y - 26))); };
  const steg = Math.floor(t * 8) % 2;
  // reaktorns bubblande plasma
  for (let j = 0; j < 18; j++) { const w = 5 + Math.sin(j * 0.6 + f * TAU * 6) * 2, c = trasig && blink ? ['#f05c5c', '#ffb49c'] : ['#3cc8c0', '#c0fff0']; R(x, 30 - w, 66 + j, w * 2, 1, c[0]); R(x, 30 - w * 0.4, 66 + j, w * 0.8, 1, c[1]); }
  for (let k = 0; k < 4; k++) { const p = mod(f * 8 + k / 4, 1); R(x, 25 + k * 3, 83 - p * 16, 2, 2, '#ffffff'); }
  // grytan ångar, stjärnfall förbi bryggans fönster
  for (let k = 0; k < 3; k++) { const p = mod(f * 5 + k / 3, 1); if (p < 0.8) ell(x, 170 + Math.sin(p * 7 + k) * 2, 30 - p * 9, 1.5 + p * 1.5, 1.4 + p, p > 0.5 ? '#ecbc94' : '#fbe8d4'); }
  { const p = mod(f * 2, 1) * 3; if (p < 1) linje(x, 82 + p * 14, 23 + p * 6, 85 + p * 14, 24 + p * 6, '#ffffff'); }
  // skärmen i kabelrummet: puls eller varning
  if (trasig) { if (blink) { poly(x, [[138, 67], [142, 74], [134, 74]], '#ff6c5c'); R(x, 137, 69, 1, 3, '#ffffff'); } } else for (let i = 0; i < 10; i++) P(x, 133 + i, 70 + Math.round(Math.sin(i * 1.3 - t * 6) * 2), '#6ce884');
  // kablarna i skåpet
  for (let k = 0; k < 3; k++) { const av = trasig && k < (f > 0.62 ? 1 : f > 0.7 ? 0 : 2) && !(f > 0.7); for (let j = 0; j < 14; j++) { if (av && j > 4 && j < 10) continue; R(x, 162 + k * 4 + Math.round(Math.sin(j * 0.5 + k) * 0.8) + (av && j === 4 ? 1 : 0), 68 + j, 2, 1, RS_KABEL[k]); } if (av) R(x, 162 + k * 4, 73, 1, 2, '#f4b070'); }
  if (trasig && blink) { x.globalAlpha = 0.24; for (const [a, w] of [[128, 52], [78, 46], [12, 62]]) R(x, a, 57, w, 33, '#ff3c3c'); x.globalAlpha = 1; }
  ell(x, 154, 59, 3, 2.4, trasig ? (blink ? '#ff6c5c' : '#a83c4c') : '#6ce884'); P(x, 153, 58, '#ffffff');
  // övre däck: Saga vattnar, Olle styr, kocken rör i grytan
  { const X = spar(f, [[0, 45], [0.4, 45], [0.5, 33], [0.88, 33], [0.98, 45], [1, 45]]), gar = (f > 0.4 && f < 0.5) || (f > 0.88 && f < 0.98), v = f < 0.42 || f > 0.9, d = v ? -1 : 1; rob('#6cd0a0', 1, 0, X, 50, v, gar && steg); if (!gar) { const K = X + d * 12; R(x, K - 3, 36, 6, 5, '#f0b83c'); R(x, K - 3, 36, 6, 1, '#ffe49c'); R(x, K - 3, 40, 6, 1, '#b87434'); linje(x, K + d * 6, 35, K + d * 3, 38, '#c88430'); for (let k = 0; k < 4; k++) { const p = mod(f * 24 + k / 4, 1); P(x, K + d * (7 + (k % 2) + p * 2), 36 + p * 6, '#c4f0ff'); } } }
  { rob('#f0b83c', 2, mod(f * 4, 1) < 0.05 ? 1 : 0, 88, 50 + 0, false, 0); const a = Math.sin(f * TAU * 2) * 0.8; ell(x, 101, 38, 4.4, 4.4, '#6c509c'); ell(x, 101, 38, 3, 3, '#5470b4'); linje(x, 101 - Math.cos(a) * 4, 38 - Math.sin(a) * 4, 101 + Math.cos(a) * 4, 38 + Math.sin(a) * 4, '#c8b4f0'); R(x, 96, 39 + Math.round(a * 2), 2, 2, '#ffe49c'); }
  { const a = Math.sin(f * TAU * 8); rob('#6cb4ec', 0, 0, 150, 50, false, 0); linje(x, 160, 40, 168 + a * 2, 31, '#fbf0dc'); }
  // nedre däck: lila klipper, Maja sover, vaknar och lagar
  const lx = spar(f, [[0, 58], [0.04, 58], [0.2, 148], [0.3, 148], [0.44, 58], [1, 58]]), gl = (f > 0.04 && f < 0.2) || (f > 0.3 && f < 0.44), vl = f > 0.29 && f < 0.44;
  const mx = spar(f, [[0, 92], [0.4, 92], [0.54, 146], [0.88, 146], [0.99, 92], [1, 92]]), gm = (f > 0.4 && f < 0.54) || (f > 0.88 && f < 0.99), sover = f < 0.32;
  rob('#f07c74', 0, sover ? 1 : 0, mx, 92 - (sover ? 0 : f < 0.36 ? 3 : 0), f > 0.88, gm && steg);
  rob('#a87ce0', 3, 2, lx, 92 - (gl ? steg : 0), vl, gl && steg);
  if (sover) for (let k = 0; k < 2; k++) { const p = mod(f * 6 + k / 2, 1); const X = Math.round(98 + p * 6 + k), Y = Math.round(68 - p * 8), c = k ? '#fbf0dc' : '#d4dcf4'; R(x, X, Y, 4, 1, c); P(x, X + 2, Y + 1, c); P(x, X + 1, Y + 2, c); R(x, X, Y + 3, 4, 1, c); }
  if (f > 0.2 && f < 0.3) { const o = Math.floor(t * 6) % 2; linje(x, 157, 76, 163, 73 - o, '#e8e4f0', 1); linje(x, 157, 76, 163, 77 + o, '#b0a8c4', 1); R(x, 155, 75, 3, 3, '#f05c5c'); }
  if (f > 0.54 && f < 0.78) { linje(x, 155, 78, 161, 74, '#d8d0dc', 2); for (let k = 0; k < 7; k++) { const p = mod(f * 30 + k / 7, 1), a = k * 2.3; P(x, 163 + Math.cos(a) * p * 9, 74 + Math.sin(a) * p * 6 + p * p * 5, k % 2 ? '#fff4a0' : '#ffb04c'); } if (steg) ell(x, 163, 74, 2, 2, '#ffffff'); }
  if (f > 0.27 && f < 0.36) for (let k = 0; k < 9; k++) { const p = (f - 0.27) / 0.09, a = k * 0.7; R(x, 166 + Math.cos(a) * p * 14, 74 + Math.sin(a) * p * 9, 2, 1, k % 2 ? '#ffffff' : '#ffd45c'); }
  if (f > 0.8 && f < 0.95) { const s = $t('KLART!'); TK(x, s, Math.min(150, 184 - TW(s, BIG) / 2) - TW(s, BIG) / 2, 60 - Math.round(mjuk((f - 0.8) * 12) * 6), '#a8ff9c', '#1c5c4c', BIG); }
  // namnen över robotarna
  const namn = (s, X, Y) => T(x, s, X - TW(s) / 2, Y, '#4a3c78'); namn($t('SAGA'), 38, 51); namn($t('OLLE'), 90, 51); namn($t('MAJA'), mx, 94);
}

// ---------- 2024 RYMDROBOTEN ----------
// En uppdragbar plåtrobot med propellermössa hoppar mellan små leksaksplaneter och samlar kugghjul. En plåtmus följer efter.
function rrRobot(b, luft) {
  return figur('rr-bot' + b + (luft ? 'l' : ''), 40, 46, (y) => {
    const rod = '#e8583c', gul = '#f4b83c', r = ramp(rod), g = ramp(gul), s = [0, 2, 0, -2][b], vit = '#fbf0dc';
    // ben och skor
    const ben = (X, d, c) => { const u = luft ? 2 : 0; R(y, X, 32, 3, 6 - (d ? 1 : 0) + u, '#8c80a8'); R(y, X, 32, 1, 6 + u, '#c4bcd8'); lada(y, X - 1 + (luft ? -1 : d), 37 - (d > 0 ? 1 : 0) + u, 8, 4, 2, c); };
    ben(21, -s, ramp('#3c78c4').lo); ben(15, s, '#3c78c4');
    // nyckeln på ryggen
    { const w = [5, 3, 1, 3][b]; R(y, 7, 25, 5, 2, g.lo); ell(y, 5.5, 26 - w, 2.4, Math.max(1, w * 0.62), g.base); ell(y, 5.5, 26 + w, 2.4, Math.max(1, w * 0.62), g.lo); P(y, 5, 25 - w, g.ljus); }
    // kroppen: plåttunna med mätare
    lada(y, 11, 18, 17, 13, 2, rod); R(y, 13, 21, 2, 9, r.ljus); R(y, 11, 29, 17, 2, r.lo); for (const X of [12, 26]) { P(y, X, 21, g.ljus); P(y, X, 28, g.ljus); }
    ell(y, 21, 25, 4, 4, vit); ell(y, 21, 25, 3, 3, '#fffaf0'); linje(y, 21, 25, 21 + [2, 1, 0, 1][b], 23, '#d8344c'); P(y, 19, 24, '#5cac7c'); P(y, 20, 23, '#5cac7c');
    // armarna
    const arm = luft ? -7 : s; for (const [X, d, c] of [[27, -s, '#8c80a8'], [13, s, '#b4a8cc']]) { const e = luft ? -8 : 7; linje(y, X, 22, X + (luft ? (X > 20 ? 5 : -5) : d * 1.5), 22 + e, c, 2); klot(y, X + 1 + (luft ? (X > 20 ? 5 : -5) : d * 1.5), 23 + e, 2.5, 2.5, gul); }
    // huvudet: låda med lampögon och galler
    R(y, 16, 16, 8, 3, '#8c80a8'); lada(y, 10, 4, 20, 10, 3, gul); R(y, 12, 9, 1, 6, g.ljus); ell(y, 9.5, 11, 2, 2.6, r.base); ell(y, 30.5, 11, 1.6, 2.6, r.lo);
    for (const X of [17, 25]) { ell(y, X, 10.4, 3, 3, '#fffaf0'); ell(y, X, 10.4, 2.9, 2.9, '#c4f4f0'); R(y, X, 9, 2, 3, '#2c3c6c'); P(y, X - 1, 9, '#ffffff'); }
    R(y, 18, 14, 1, 1, g.dk); R(y, 25, 14, 1, 1, g.dk); R(y, 19, 15, 6, 1, g.dk); R(y, 13, 13, 2, 1, '#f08c6c'); R(y, 27, 13, 2, 1, '#f08c6c');
    R(y, 17, 2, 6, 2, r.base); R(y, 17, 2, 6, 1, r.hi); R(y, 19, 0, 2, 2, '#8c80a8');
  });
}
const rrMus = (b) => figur('rr-mus' + b, 20, 16, (y) => { const c = '#7cc4c8', r = ramp(c); linje(y, 1, 9 - b, 5, 11, '#e88c9c'); klot(y, 10, 9, 6.5, 5, c); klot(y, 8, 4, 2.6, 2.6, '#e88c9c'); klot(y, 13, 4.4, 2, 2, '#e88c9c'); R(y, 13, 8, 1, 2, '#2c3c6c'); P(y, 16, 9, '#d8344c'); R(y, 6, 9, 3, 1, r.lo); for (const X of [6, 12]) { ell(y, X, 13.4, 1.8, 1.8, '#f4b83c'); P(y, X + (b ? 0 : -1), 13, '#8c5430'); } });
const RR_OAR = [[0, 88, 80, 0], [106, 178, 72, 1], [200, 270, 84, 2]], RR_V = 288;   // [start, slut, toppens y, sort]
function rrO(i) {
  const [a, b, , sort] = RR_OAR[i], w = b - a;
  return figur('rr-o' + i, w + 12, 74, (y) => {
    const st = ramp(['#8c6cb8', '#6c7cc4', '#a8688c'][sort]), g = ramp(['#4cc09c', '#f4a860', '#7cc858'][sort]), T0 = 30;
    for (let j = 0; j < 42; j++) { const v = j / 42, h = Math.sqrt(1 - v * v) * (w / 2) - (j % 9 > 5 ? 2 : 0), m = 6 + w / 2; for (let k = -Math.round(h); k < h; k++) { const u = k / h, d = -u * 0.6 - v * 0.75 + 0.35; P(y, m + k, T0 + 3 + j, d > 0.6 ? st.hi : d > 0.02 ? st.base : d > -0.45 ? st.lo : st.dk); } }
    for (const [u, v, r] of [[0.28, 14, 5], [0.62, 20, 6], [0.46, 31, 4], [0.8, 11, 3]]) { ell(y, 6 + w * u, T0 + v, r, r * 0.7, st.dk); ell(y, 6 + w * u + 0.6, T0 + v + 1, r * 0.8, r * 0.5, st.lo); }
    R(y, 5, T0, w + 2, 6, g.base); R(y, 6, T0 - 1, w, 2, g.ljus); R(y, 5, T0 + 1, w + 2, 1, g.hi); for (let k = 0; k < w; k += 6) { ell(y, 8 + k, T0 + 6, 3, 2 + ((k * 7) % 3), g.base); R(y, 6 + k, T0 + 6, 1, 3, g.lo); } R(y, 5, T0 + 5, 1, 1, g.lo);
    if (sort === 0) { for (const [X, h, c] of [[26, 9, '#f05c74'], [66, 13, '#4c9ce8']]) { R(y, X, T0 - h, 2, h, '#fbf0dc'); klot(y, X + 1, T0 - h, 5, 4, c); R(y, X - 4, T0 - h + 1, 10, 1, '#fbf0dc'); P(y, X - 1, T0 - h - 2, '#fff'); } }
    if (sort === 1) { for (const [X, Y, c, n] of [[30, 11, '#4cb878', 0], [42, 11, '#e8583c', 1], [36, 22, '#4c9ce8', 2]]) { lada(y, X, T0 - Y - 1, 11, 9, 2, c); R(y, X + 3, T0 - Y + 4, 5, 3, '#fbf0dc'); if (n !== 1) R(y, X + 5, T0 - Y + 3, 1, 5, '#fbf0dc'); } }
    if (sort === 2) { for (const [X, h, c] of [[20, 14, '#8ce8f0'], [27, 20, '#b49cf8'], [34, 11, '#8ce8f0']]) { const q = ramp(c); poly(y, [[X, T0], [X, T0 - h + 4], [X + 3, T0 - h], [X + 6, T0 - h + 4], [X + 6, T0]], q.base); poly(y, [[X, T0], [X, T0 - h + 4], [X + 3, T0 - h], [X + 2, T0]], q.ljus); R(y, X + 4, T0 - h + 5, 2, h - 5, q.lo); } R(y, 58, T0 - 18, 1, 18, '#fbf0dc'); poly(y, [[59, T0 - 18], [68, T0 - 14], [59, T0 - 10]], '#e8583c'); }
  });
}
// höjden över marken: 0 på öarna, en bage över gapen
function rrHojd(w) {
  const m = mod(w, RR_V); for (let i = 0; i < 3; i++) {
    const [a, b, y] = RR_OAR[i], n = RR_OAR[(i + 1) % 3], na = n[0] + (i === 2 ? RR_V : 0), s = b - 9, e = na + 10, q = m < s && i === 0 && m < RR_OAR[0][0] + 10 ? m + RR_V : m;
    if (q >= s && q <= e) { const p = (q - s) / (e - s); return [y + (n[2] - y) * p - Math.sin(p * Math.PI) * 25, true, p]; } if (m >= a + (i ? 10 : 10) && m < s) return [y, false, 0];
  } return [80, false, 0];
}
function astroBotten(x, t) {
  const W = 192, H = 108, L = 6, f = mod(t, L) / L, sk = f * RR_V;
  x.drawImage(fast('rr-bak', W, H, (y) => {
    toning(y, 0, 0, W, H, ['#1c1a54', '#2c2874', '#4a3c98', '#7854ac', '#b070b0', '#e898a8']);
    for (let i = 0; i < 52; i++) { const a = hash(i, 21) * W, b = hash(i, 22) * 74; P(y, a, b, i % 4 ? '#a49ce0' : '#ffffff'); if (i % 13 === 0) for (const [p, q] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) P(y, a + p, b + q, '#a49ce0'); }
    // ringplaneten
    ell(y, 140, 34, 40, 8, '#c890c8'); ell(y, 140, 34, 34, 5.6, '#6048a0'); klot(y, 140, 32, 22, 22, '#f0a878', false); for (const [b, w, c] of [[18, 26, '#f8c89c'], [24, 38, '#e08c70'], [40, 38, '#c87068']]) { const h = Math.sqrt(Math.max(0, 484 - (b - 32) * (b - 32))); R(y, 140 - h + 2, b, h * 1.5, 2, c); }
    for (let i = -40; i <= 40; i++) { const h = Math.sqrt(1 - (i / 40.5) * (i / 40.5)) * 8; if (h > 0) { R(y, 140 + i, 34 + h - 2.4, 1, 2, i < -8 ? '#fbe0e0' : '#dca4cc'); P(y, 140 + i, 34 + h - 3.4, '#a06cb4'); } }
    klot(y, 64, 15, 6, 6, '#6cc8d4'); ell(y, 62, 13, 1.8, 1.2, '#50a8bc'); ell(y, 66, 18, 1.6, 1.1, '#50a8bc');
  }), 0, 0);
  // små leksaksplaneter långt bort, halva farten
  for (let k = 0; k < 4; k++) { const X = mod(k * 72 + 30 - sk * 0.5, RR_V) - 40, Y = 58 + (k % 2) * 16; x.drawImage(fast('rr-fjarr' + (k % 2), 48, 34, (y) => { const c = ['#7864bc', '#8c5ca8'][k % 2], g = ['#8cb0d4', '#d8a0b0'][k % 2]; for (let j = 0; j < 16; j++) R(y, 24 - Math.sqrt(256 - j * j), 14 + j, 2 * Math.sqrt(256 - j * j), 1, j < 6 ? ramp(c).hi : c); ell(y, 24, 14, 17, 3, g); poly(y, k % 2 ? [[17, 14], [22, 3], [27, 14]] : [[25, 14], [29, 6], [33, 14]], g); }), Math.round(X), Y); }
  // öarna och kugghjulen
  const RX = 74, kug = (X, Y, a) => { const w = Math.max(1, Math.abs(Math.cos(a)) * 4.4), g = ramp('#ffc83c'); ell(x, X, Y, w + 1, 5.4, '#a05c34'); for (const d of [-5, 4]) R(x, X - 1, Y + d, 2, 1, g.hi); ell(x, X, Y, w, 4.4, g.base); ell(x, X - w * 0.25, Y - 0.8, w * 0.65, 3, g.ljus); if (w > 2) ell(x, X, Y, w * 0.36, 1.6, '#a05c34'); };
  for (let v = -1; v < 2; v++) for (let i = 0; i < 3; i++) { const [a, b, Y] = RR_OAR[i], X = a - sk + v * RR_V + RX - 40; if (X > W + 6 || X + b - a < -6) continue; x.drawImage(rrO(i), Math.round(X - 6), Y - 30); }
  const mw = sk + 40;
  for (let v = 0; v < 2; v++) for (let i = 0; i < 3; i++) for (let k = 0; k < 4; k++) { const [, b, Y] = RR_OAR[i], n = RR_OAR[(i + 1) % 3], p = (k + 0.5) / 4, na = n[0] + (i === 2 ? RR_V : 0), w = b - 9 + p * (na - b + 19), X = w - sk + v * RR_V - RR_V * 0 + RX - 40, yy = Y + (n[2] - Y) * p - Math.sin(p * Math.PI) * 25 - 16; const d = X - RX; if (X < -8 || X > W + 8) continue; if (d < -2) { if (d > -16) for (let q = 0; q < 5; q++) { const a = q * 1.26, r = 3 - d * 0.6; R(x, X + Math.cos(a) * r, yy + Math.sin(a) * r, 1, 1, q % 2 ? '#ffffff' : '#ffe48c'); } continue; } kug(X, yy, f * TAU * 4 + k * 0.5); }
  // musen följer efter, roboten springer, propellern snurrar
  const [yb, luft, p] = rrHojd(mw), [ym, lm] = rrHojd(mw - 32), st = Math.floor(f * 36) % 4, by = yb - (luft ? 0 : st % 2);
  if (!luft) ell(x, RX + 1, yb, 11, 1.6, 'rgba(30,16,60,0.4)'); if (!lm) ell(x, RX - 32, ym, 7, 1.4, 'rgba(30,16,60,0.4)');
  x.drawImage(rrMus(Math.floor(f * 48) % 2), Math.round(RX - 42), Math.round(ym - 14));
  x.drawImage(rrRobot(luft ? Math.floor(f * 72) % 4 : st, luft), RX - 20, Math.round(by - 41));
  { const w = [11, 7, 2, 7][Math.floor(f * 144) % 4] + (luft ? 2 : 0), Y = Math.round(by - 42); R(x, RX - w, Y, w * 2, 2, '#4c9ce8'); R(x, RX - w, Y, w, 1, '#b4e4ff'); R(x, RX - 1, Y - 1, 2, 2, '#fbf0dc'); }
  if (luft) for (let k = 0; k < 3; k++) { const q = mod(f * 24 + k / 3, 1); R(x, RX - 8 + k * 7, by - 1 + q * 8, 1, 3, '#e8dcf8'); }
  if (!luft && st % 2) { R(x, RX - 14, yb - 2, 3, 2, '#fbf0dc'); R(x, RX - 18, yb - 3, 2, 2, '#e4d4ec'); }
  // räknaren
  R(x, 5, 5, 38, 14, '#2c2468'); R(x, 6, 4, 36, 16, '#2c2468'); R(x, 6, 4, 36, 1, '#8c7cd0'); kug(14, 12, 0); T(x, String(240 + Math.floor(f * 12)), 22, 8, '#ffffff', BIG);
}

// ---------- 2025 PIPO KART JORDEN RUNT ----------
// Vägen går runt en liten jordglob förbi väderkvarn, pagod, pyramid, palmer och fyrtorn. Pipo kör en gul lådbil mot sina vänner.
const PK_S = [5, 8, 12, 18, 27, 40, 58];
function pkLand(typ, s) {
  const h = PK_S[s], w = Math.round(h * 0.95) + 4;
  return figur('pk-land' + typ + s, w, h + 3, (y) => {
    const m = w / 2, q = (v) => 1 + h * v, B = h + 1;
    if (typ === 0) { const r = ramp('#f6e8d0'); poly(y, [[m - h * 0.13, q(0.38)], [m + h * 0.13, q(0.38)], [m + h * 0.2, B], [m - h * 0.2, B]], r.base); poly(y, [[m + h * 0.05, q(0.38)], [m + h * 0.13, q(0.38)], [m + h * 0.2, B], [m + h * 0.08, B]], r.lo); poly(y, [[m - h * 0.17, q(0.4)], [m, q(0.2)], [m + h * 0.17, q(0.4)]], '#d8543c'); if (s > 2) { R(y, m - h * 0.04, B - h * 0.16, h * 0.08, h * 0.16, '#8c5444'); R(y, m - h * 0.05, q(0.55), h * 0.07, h * 0.07, '#5c80b0'); } for (let k = 0; k < 4; k++) { const a = 0.5 + (k * TAU) / 4, c = Math.cos(a), d = Math.sin(a); linje(y, m, q(0.38), m + c * h * 0.36, q(0.38) + d * h * 0.36, '#8c5c4c'); if (s > 1) poly(y, [[m + c * h * 0.1, q(0.38) + d * h * 0.1], [m + c * h * 0.36, q(0.38) + d * h * 0.36], [m + c * h * 0.36 - d * h * 0.09, q(0.38) + d * h * 0.36 + c * h * 0.09], [m + c * h * 0.1 - d * h * 0.09, q(0.38) + d * h * 0.1 + c * h * 0.09]], '#fffaf0'); } }
    if (typ === 1) { for (let k = 2; k >= 0; k--) { const a = q(0.12 + k * 0.29), b = h * (0.17 + k * 0.055); R(y, m - b, a + h * 0.1, b * 2, h * 0.22, '#f0e0c8'); R(y, m + b * 0.5, a + h * 0.1, b * 0.5, h * 0.22, '#c8b0b0'); if (s > 2) for (const e of [-0.5, 0, 0.5]) R(y, m + e * b * 1.3 - h * 0.02, a + h * 0.15, Math.max(1, h * 0.05), h * 0.1, '#ffc850'); poly(y, [[m - b * 1.8, a + h * 0.13], [m - b, a], [m + b, a], [m + b * 1.8, a + h * 0.13]], '#c8443c'); poly(y, [[m - b * 1.8, a + h * 0.13], [m - b, a], [m, a], [m - b * 0.6, a + h * 0.08]], '#f07458'); } R(y, m - h * 0.015, 1, Math.max(1, h * 0.03), h * 0.13, '#f0b83c'); }
    if (typ === 2) { const r = ramp('#ecc070'); poly(y, [[m, q(0.35)], [m + h * 0.45, B], [m - h * 0.45, B]], r.hi); poly(y, [[m, q(0.35)], [m + h * 0.45, B], [m + h * 0.14, B]], r.lo); if (s > 2) for (let j = 1; j < 6; j++) { const v = j / 6; R(y, m - h * 0.45 * v, q(0.35) + h * 0.65 * v, h * 0.56 * v, 1, r.base); } poly(y, [[m, q(0.35)], [m + h * 0.07, q(0.45)], [m - h * 0.07, q(0.45)]], '#fff4b8'); }
    if (typ === 3) { for (let j = 0; j < h * 0.66; j++) { const v = j / (h * 0.66), X = m - h * 0.12 + Math.sin(v * 1.5) * h * 0.14; R(y, X, B - j, Math.max(1, h * 0.09 * (1.1 - v * 0.5)), 1, (j >> 1) % 2 ? '#a87048' : '#8c5840'); } const cx = m + h * 0.05, cy = q(0.36); for (const [dx, dy, c] of [[-0.4, 0.12, 0], [0.42, 0.14, 2], [-0.34, -0.14, 1], [0.34, -0.14, 1], [-0.16, 0.24, 2], [0.2, 0.26, 2], [0, -0.26, 0]]) for (let i = 0; i <= 12; i++) { const v = i / 12, th = Math.max(1, h * 0.09 * Math.sin(v * 2.6 + 0.5)); R(y, cx + dx * h * v, cy + dy * h * v + v * v * h * 0.1, th, th, ['#7cd068', '#54b058', '#3c8c54'][c]); } if (s > 2) for (const d of [-0.05, 0.05]) klot(y, cx + d * h, cy + h * 0.05, h * 0.045, h * 0.045, '#8c5444'); }
    if (typ === 4) { const a = h * 0.11; for (let j = 0; j < h * 0.7; j++) { const v = j / (h * 0.7), b = a * (1 + v * 0.7), c = Math.floor(v * 5) % 2 ? '#e05848' : '#fbf4e8', r = ramp(c); R(y, m - b, q(0.3) + j, b * 2, 1, r.base); R(y, m - b, q(0.3) + j, b * 0.5, 1, r.hi); R(y, m + b * 0.4, q(0.3) + j, b * 0.6, 1, r.lo); } R(y, m - a * 1.3, q(0.28), a * 2.6, Math.max(1, h * 0.03), '#5c5080'); R(y, m - a * 0.8, q(0.16), a * 1.6, h * 0.12, '#ffe07c'); R(y, m - a * 0.8, q(0.16), a * 0.5, h * 0.12, '#fffbe0'); poly(y, [[m - a * 1.2, q(0.16)], [m, q(0.04)], [m + a * 1.2, q(0.16)]], '#c8443c'); }
    if (typ === 5) { cyl(y, Math.round(m - h * 0.05), q(0.8), Math.max(1, Math.round(h * 0.1)), h * 0.2, '#7a5040'); for (let k = 2; k >= 0; k--) { const a = q(0.02 + k * 0.22), b = h * (0.18 + k * 0.08), e = a + h * 0.34; poly(y, [[m, a], [m + b, e], [m - b, e]], '#4c9c7c'); poly(y, [[m + b * 0.2, a + h * 0.1], [m + b, e], [m + b * 0.2, e]], '#347868'); poly(y, [[m, a], [m + b * 0.6, a + h * 0.2], [m + b * 0.15, a + h * 0.16], [m - b * 0.25, a + h * 0.24], [m - b * 0.6, a + h * 0.2]], '#fbfaff'); } }
  });
}
// kart bakifrån. sort 0 = Pipo, 1 = björnen, 2 = kaninen, 3 = grodan; s = skala
function pkKart(sort, s, luta = 0) {
  const w = Math.round(58 * s) + 4, h = Math.round(56 * s) + 4;
  return figur(['pk-kart', sort, s, luta].join('-'), w, h, (y) => {
    const X = (v) => 2 + v * s, B = (v) => 2 + v * s, K = ['#f4bc3c', '#4cb878', '#e878a8', '#5c8ce8'][sort], r = ramp(K), D = ['#3c94e4', '#a86c48', '#f4ece8', '#78c850'][sort], d = ramp(D), S = Math.round(luta * s * 2);
    // framhjul och axel
    R(y, X(6), B(40), 46 * s, 3 * s, '#6c6088');
    // kroppen
    const kx = X(29) + S;
    if (sort === 2) { for (const e of [-6, 4]) { ell(y, kx + (e + 1) * s, B(9), 2.8 * s, 8.5 * s, d.base); ell(y, kx + (e + 1.4) * s, B(10), 1.4 * s, 6 * s, '#f4a8b8'); } }
    klot(y, kx, B(31), 12 * s, 12 * s, D, false);
    if (sort === 1) for (const e of [-7.5, 7.5]) klot(y, kx + e * s, B(9), 3.6 * s, 3.6 * s, D, false);
    if (sort === 3) for (const e of [-5.5, 5.5]) { klot(y, kx + e * s, B(9), 4 * s, 4 * s, D, false); }
    klot(y, kx, B(16), 10.4 * s, 9.6 * s, D);
    if (sort === 0) {
      // huvudet är vridet åt höger: kind, öga, näbb; tofs och röd halsduk
      ell(y, kx + 7 * s, B(17), 4 * s, 5.4 * s, '#fbf4e8'); R(y, kx + 6 * s, B(14), 2 * s, 4 * s, '#2a2444'); P(y, kx + 6 * s, B(14), '#ffffff'); poly(y, [[kx + 10 * s, B(16)], [kx + 17 * s, B(18.5)], [kx + 10 * s, B(21)]], '#f8a030'); R(y, kx + 10 * s, B(16), 4 * s, 1, '#ffd078');
      for (const [a, b] of [[-3, 3], [0, 1], [3, 4]]) linje(y, kx + a * 0.3 * s, B(8), kx + a * s, B(b), d.hi, Math.max(1, Math.round(1.6 * s)));
      R(y, kx - 10 * s, B(23), 20 * s, 5 * s, '#e04848'); R(y, kx - 10 * s, B(23), 18 * s, 1.5 * s, '#ff8470'); R(y, kx - 9 * s, B(27), 19 * s, 1 * s, '#a02c4c');
      for (const e of [-1, 1]) klot(y, kx + e * 13 * s, B(34), 3.4 * s, 5.6 * s, e < 0 ? D : d.lo, false);
    } else { R(y, kx - 9 * s, B(24), 18 * s, 3 * s, ['', '#f4d04c', '#5cc0e8', '#f08040'][sort]); for (const e of [-1, 1]) klot(y, kx + e * 12 * s, B(34), 3.2 * s, 4 * s, D, false); if (sort === 2) klot(y, kx, B(35), 3 * s, 3 * s, '#ffffff'); }
    // lådbilen: rundad låda med träram, avgasrör och nummer
    for (let j = 0; j < 14 * s; j++) { const v = j / (14 * s), e = (v < 0.15 ? 2 : 0) + (v > 0.75 ? (v - 0.75) * 14 : 0); R(y, X(11 + e), B(36) + j, (36 - 2 * e) * s, 1, v < 0.12 ? r.ljus : v < 0.3 ? r.hi : v < 0.62 ? r.base : v < 0.85 ? r.lo : r.dk); }
    R(y, X(13), B(40), 1.5 * s, 6 * s, r.ljus);
    if (s > 0.5) { ell(y, X(29), B(43), 5 * s, 5 * s, '#fbf4e8'); if (sort === 0) { ell(y, X(28), B(43), 3 * s, 1.8 * s, '#3c94e4'); poly(y, [[X(30), B(43)], [X(33), B(41)], [X(33), B(45)]], '#3c94e4'); } for (const e of [16, 38]) { ell(y, X(e + 2), B(47), 3 * s, 3 * s, '#b4a8c8'); ell(y, X(e + 2), B(47), 1.8 * s, 1.8 * s, '#3a2c50'); } }
    // bakhjulen
    for (const e of [2, 45]) { R(y, X(e), B(38), 11 * s, 15 * s, '#3a3050'); R(y, X(e), B(38), 11 * s, 1.6 * s, '#6c6088'); R(y, X(e), B(39), 2 * s, 13 * s, '#544870'); R(y, X(e + 9), B(39), 2 * s, 13 * s, '#2a2040'); if (s > 0.5) for (let k = 0; k < 4; k++) R(y, X(e + 3), B(41 + k * 3), 5 * s, 1, '#544870'); }
  });
}
function pipoKartVarld(x, t) {
  const W = 192, H = 108, L = 8, f = mod(t, L) / L, far = f * 48, sv = Math.sin(f * TAU), H0 = 45, RX = 172, RY = 124, TOPP = 50;
  x.drawImage(fast('pk-himmel', W, 90, (y) => {
    toning(y, 0, 0, W, 90, ['#3c78d4', '#5ca0e8', '#8cc8f4', '#c4e8f4', '#fdf0d0']); ell(y, 66, 15, 10, 10, '#fff0b0'); ell(y, 66, 15, 7.5, 7.5, '#fffbe4');
    moln(y, 62, 32, [[0, 0, 6], [10, 0, 9], [21, 0, 5]], '#ffffff', '#f0f4fc', '#b8d0ec'); moln(y, 150, 44, [[-12, 0, 6], [0, 0, 10], [13, 0, 7], [24, 0, 4]], '#ffffff', '#f0f4fc', '#b8d0ec'); moln(y, 6, 58, [[0, 0, 8], [12, 0, 6]], '#ffffff', '#f4f4f8', '#c8d8ec');
  }), 0, 0);
  // luftballonger
  for (const [X, Y, c, d, k] of [[128, 20, '#e8584c', '#fbe4b0', 0], [104, 13, '#8c6cd0', '#a4e4e0', 1], [36, 47, '#40b098', '#fbf0dc', 2]]) { const s = [1, 0.6, 0.75][k], b = figur('pk-ballong' + k, 30, 42, (y) => { const m = 14; klot(y, m, 13 * s + 1, 12 * s, 12 * s, c); for (let j = 0; j < 24 * s; j++) { const v = (j + 0.5 - 12 * s) / (12 * s), w = Math.sqrt(Math.max(0, 1 - v * v)) * 12 * s; for (const [a, e] of [[-0.62, -0.25], [0.2, 0.58]]) R(y, m + a * w, 1 + s + j, (e - a) * w, 1, v < 0.3 ? d : ramp(d).lo); } poly(y, [[m - 7 * s, 22 * s], [m + 7 * s, 22 * s], [m + 2.5 * s, 30 * s], [m - 2.5 * s, 30 * s]], ramp(c).lo); R(y, m - 2.5 * s, 32 * s, 5 * s, 4 * s, '#a86c48'); }); x.drawImage(b, X - 14, Math.round(Y - 14 + Math.sin(f * TAU * 2 + k * 2) * 2)); }
  const M = (k) => { const n = Math.max(0, 1 - k); return 96 + Math.sin(f * TAU + 0.6) * -6 * k + sv * 58 * n * n; }, bage = (X) => RY - RY * Math.sqrt(Math.max(0, 1 - ((X - 96) / RX) * ((X - 96) / RX)));
  // sakerna vid vägen, längst bort först; de längst bort sticker upp bakom globens kant
  const saker = []; for (let i = 0; i < 16; i++) { const d = mod(i * 1 - far / 3, 16) * 0.62 + 0.8; saker.push([d, i]); } for (const [i, dd, o] of [[1, 2.1, -0.42], [2, 2.9, 0.3], [3, 4.6, -0.1]]) saker.push([dd + Math.sin(f * TAU + i * 2) * 0.3, -i, o + Math.sin(f * TAU * 2 + i) * 0.12]); for (let i = 0; i < 8; i++) saker.push([mod(i * 0.5 + (i > 3 ? 3 : 0) - far / 3 * 0.62, 9.92) + 0.8, 100 + i]);
  saker.sort((a, b) => b[0] - a[0]);
  const rita = ([d, i, o]) => {
    const k = 1 / d; if (d > 9.6) return; const over = d > 6.2 ? (d - 6.2) * 2.6 : 0;
    if (i >= 100) { const X = M(k) + (i > 103 ? 26 : -26) * k, Y = H0 + 63 * k - 12 * k + Math.sin(f * TAU * 6 + i) * 1.5 * k, r = 6 * k; if (over || d < 1) return; ell(x, X, Y, r + 1, r * 0.6 + 1, '#a84c5c'); ell(x, X, Y, r, r * 0.6, '#ff9c80'); poly(x, [[X - r * 0.8, Y], [X - r * 1.8, Y - r * 0.7], [X - r * 1.8, Y + r * 0.7]], '#f0705c'); if (r > 2) { R(x, X - r * 0.3, Y - r * 0.35, r * 0.6, 1, '#ffe0cc'); P(x, X + r * 0.5, Y - 1, '#3a2444'); } return; }
    if (i < 0) { const s = Math.max(0.2, Math.round(k * 12) / 12), b = pkKart(-i, s), X = M(k) + o * 70 * k, Y = H0 + 63 * k; ell(x, X, Y, 26 * s, 3 * s, 'rgba(40,24,70,0.4)'); x.drawImage(b, Math.round(X - b.width / 2), Math.round(Y - b.height + 3 + (Math.floor(t * 10 + i) % 2) * (s > 0.3 ? 1 : 0))); return; }
    const sida = i % 2 ? 1 : -1, X = M(k) + sida * (84 + ((i * 37) % 60)) * k, h = 62 * k, s = Math.min(6, Math.max(0, PK_S.findIndex((v) => v >= h * 0.86))), b = pkLand([0, 3, 1, 4, 2, 5, 3, 1, 5, 0, 4, 3, 1, 2, 3, 5][i], h > 60 ? 6 : s), Y = H0 + 63 * k + bage(X) * (1 - k * 0.6) + over; if (X < -40 || X > W + 40) return;
    if (!over) ell(x, X, Y, b.width * 0.42, Math.max(1, k * 4), 'rgba(40,50,70,0.35)'); x.drawImage(b, Math.round(X - b.width / 2), Math.round(Y - b.height + 2));
  };
  for (const s of saker) if (s[0] > 6.2) rita(s);
  // jordgloben i gröna band, sedan vägen rad för rad
  const glob = (Y0, c) => { for (let j = Math.max(TOPP, Math.floor(Y0)); j < H; j++) { const v = 1 - (j + 0.5 - Y0) / RY; if (v >= 1) continue; const w = RX * Math.sqrt(1 - v * v); R(x, 96 - w, j, w * 2, 1, c); } };
  glob(TOPP - 1, '#d8f4a0'); { const n = Math.floor(far / 3), b0 = mod(far / 3, 1); for (let q = 12; q >= 0; q--) { const d = (q + 1 - b0) * 0.62 + 0.4, Y = H0 + 63 / d; if (Y < H + 2) glob(Math.max(TOPP, Y), (q + n) % 2 ? '#7ccc64' : '#6cbc5c'); } }
  for (let j = TOPP; j < H; j++) {
    const k = (j + 0.5 - H0) / 63, d = 1 / k, w = 62 * k, m = M(k), z = mod(d / 0.62 + far / 3, 2) < 1, z2 = mod(d / 0.31 + (far / 3) * 2, 2) < 1, l = Math.round(m - w), r = Math.round(m + w), kb = Math.max(1, Math.round(w * 0.1));
    R(x, l - kb * 2, j, r - l + kb * 4, 1, z ? '#f0d49c' : '#e4c48c'); R(x, l, j, r - l, 1, z ? '#8c84b0' : '#847ca8'); R(x, l, j, kb, 1, z2 ? '#fbf4e8' : '#f07858'); R(x, r - kb, j, kb, 1, z2 ? '#fbf4e8' : '#f07858'); if (z2) R(x, m - kb * 0.3, j, Math.max(1, kb * 0.6), 1, '#d8d0ec');
  }
  for (const s of saker) if (s[0] <= 6.2 && s[0] > 1) rita(s);
  // Pipo i förgrunden: studsar, lutar i kurvan, halsduken fladdrar och avgasrören gnistrar
  const lu = Math.round(sv * 1.4), px = 96 - sv * 14, hopp = Math.floor(t * 9) % 2, b = pkKart(0, 1, lu), Y = 104;
  ell(x, px, Y, 30, 3.6, 'rgba(40,24,70,0.45)');
  x.drawImage(b, Math.round(px - b.width / 2), Y - b.height + 4 - hopp);
  for (let q = 0; q < 10; q++) { const p = mod(f * 16 + q / 10, 1), s = q % 2 ? 1 : -1; const X = px + s * (11 + p * 13) + sv * p * 8, r = 3.8 * (1 - p); if (r > 0.6) ell(x, X, 97 + p * 9, r, r, p < 0.25 ? '#fffbe0' : p < 0.55 ? '#ffc84c' : '#f07858'); }
  for (const [o, l] of [[0, 20], [4, 15]]) for (let i = 0; i < l; i++) { const v = Math.sin(i * 0.42 - f * TAU * 16 + o) * (0.5 + i * 0.12); R(x, px - 9 - i + lu * 2, Y - 31 + o - hopp + v - i * 0.12, 1, 4, o ? '#b83450' : '#e04848'); R(x, px - 9 - i + lu * 2, Y - 31 + o - hopp + v - i * 0.12, 1, 1, o ? '#d84c58' : '#ff8470'); }
  // varvet, fiskarna och en liten jordglob som visar hur långt man kommit
  const v = $t('VARV 2/3'), vw = Math.max(TW(v) + 8, 34); R(x, 4, 5, vw, 22, '#2c2c68'); R(x, 5, 4, vw - 2, 24, '#2c2c68'); R(x, 5, 4, vw - 2, 1, '#8cb4f4'); T(x, v, 8, 8, '#ffffff');
  ell(x, 13, 20.5, 4, 2.6, '#ff9c80'); poly(x, [[10, 20.5], [6, 17], [6, 24]], '#f0705c'); P(x, 15, 19, '#3a2444'); T(x, String(10 + Math.floor(f * 8)), 21, 17, '#ffe07c', BIG);
  ell(x, 175, 16, 11, 11, '#2c2c68'); klot(x, 175, 16, 8, 8, '#4ca0e4', false); ell(x, 173, 13, 3.6, 2.4, '#7ccc64'); ell(x, 178, 18, 2.6, 3, '#7ccc64'); { const a = -Math.PI / 2 + f * TAU, c = [175 + Math.cos(a) * 10, 16 + Math.sin(a) * 10]; ell(x, c[0], c[1], 2.6, 2.6, '#ffffff'); ell(x, c[0], c[1], 1.6, 1.6, '#e04848'); }
}

export const GLIMTAR = [
  { id: 'blandoss', titel: $t('RYMDSABOTAGE'), ar: 2018, studio: $t('LITTLE SHIP'), w: 192, h: 108, rita: blandOss },
  { id: 'astrobotten', titel: $t('RYMDROBOTEN'), ar: 2024, studio: $t('TOYBOX'), w: 192, h: 108, rita: astroBotten },
  { id: 'marcokartvarld', titel: $t('PIPO KART JORDEN RUNT'), ar: 2025, studio: $t('SVAMPSTUDION'), w: 192, h: 108, rita: pipoKartVarld },
];
