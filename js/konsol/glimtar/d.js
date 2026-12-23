// Spelglimtar, grupp D (omritade i 0.24.0). Samma format som BAS i ../glimtar.js. Verktygen finns i ../pix.js och c.js.
import { BIG, R, P, TW, mod, hash, toning, fast, ramp, klot, cyl, figur, speglad } from '../pix.js';
import { $t } from '../../core/i18n.js';
import { PI2, klamp, vag, poly, ellips, streck, moln, mark, rulla, krona, stjarna, platt, skylt } from './c.js';

// ---------- 2008 TYGDOCKAN ----------
// En liten tygdocka med garnflätor springer över sybordet: upp på tygtraven, över linjalen som ligger på två trådrullar
// och ner igen. Knappar i alla färger att samla. Bakom henne syrummet i eftermiddagsljus.
const TD = { W: 176, H: 99, L: 352, P: 8, X: 58, G: 83 };
const TD_VAG = [[0, 84, 83, 83, 0], [84, 112, 83, 61, 11], [112, 144, 61, 61, 0], [144, 186, 61, 49, 13], [186, 236, 49, 49, 0], [236, 284, 49, 83, 7], [284, 352, 83, 83, 0]];
const TD_KNAPP = [[34, 70], [50, 70], [66, 70], [98, 45], [126, 46], [165, 30], [200, 34], [214, 34], [228, 34], [264, 45], [310, 70], [326, 70]];
const TD_FARG = ['#e85c6c', '#f8c040', '#40a8b8', '#8c6cc8'];
const tdFot = (w) => { for (const [a, b, y0, y1, h] of TD_VAG) if (w >= a && w < b) { const p = (w - a) / (b - a); return { y: y0 + (y1 - y0) * p - Math.sin(p * Math.PI) * h, luft: h > 0, p }; } return { y: 83, luft: false, p: 0 }; };
const rulle = (h, b, f) => figur('td-rulle' + h + f + b, b + 6, h + 6, (y) => {
  const r = ramp(f), T5 = '#d8a468'; cyl(y, 4, 5, b - 2, h - 5, f); for (let j = 6; j < h - 1; j += 2) { R(y, 4, j, b - 2, 1, r.lo); R(y, 4 + (b >> 3), j - 1, b >> 2, 1, r.ljus); }
  for (const Y of [1, h - 1]) { cyl(y, 2, Y, b + 2, 4, T5); R(y, 2, Y, b + 2, 1, ramp(T5).ljus); R(y, 2, Y + 3, b + 2, 1, ramp(T5).dk); }
});
function tdVagg(y) {
  const W = 176, H = 84;
  R(y, 0, 0, W, H, '#f4d4b8'); for (let i = 0; i < W; i += 16) R(y, i, 0, 8, H, '#f8e0c4');
  for (let j = 6; j < 60; j += 14) for (let i = 4; i < W; i += 16) { const a = i + (j % 28 > 10 ? 8 : 0); P(y, a, j - 1, '#e89c94'); P(y, a - 1, j, '#e89c94'); P(y, a + 1, j, '#e89c94'); P(y, a, j + 1, '#a4b88c'); }
  // panelen
  R(y, 0, 62, W, 22, '#90b4ac'); R(y, 0, 60, W, 3, '#c8dcc8'); R(y, 0, 63, W, 1, '#64909c'); for (let i = 6; i < W; i += 22) { R(y, i, 67, 16, 14, '#7ca4a4'); R(y, i, 67, 16, 1, '#64848f'); R(y, i, 67, 1, 14, '#64848f'); }
  // fönstret med trädgården och ljusa gardiner
  toning(y, 20, 6, 46, 42, ['#6cb8ec', '#a4d8f0', '#fcecc8']); moln(y, 50, 17, 0.6, ['#ffffff', '#f8fafc', '#c8e0f0']);
  for (let i = 0; i < 46; i++) { const h = Math.round(37 + Math.sin(i / 6) * 2); R(y, 20 + i, h, 1, 48 - h, '#7cc074'); P(y, 20 + i, h, '#a8dc88'); } krona(y, 30, 33, 6, '#58a464'); krona(y, 58, 35, 5, '#58a464');
  for (const [a, b, c, d] of [[17, 3, 52, 4], [17, 46, 52, 4], [17, 3, 4, 46], [65, 3, 4, 46], [42, 6, 2, 42], [20, 25, 46, 2]]) { R(y, a, b, c, d, '#fff4e0'); R(y, a, b + d - 1, c, 1, '#d8b4a4'); }
  R(y, 14, 49, 58, 4, '#fff4e0'); R(y, 14, 52, 58, 1, '#c89c98');
  for (const s of [0, 1]) for (let j = 0; j < 44; j++) { const w = 14 - Math.sin((j / 44) * Math.PI) * 7 - (j > 28 ? 0 : 0); for (let i = 0; i < w; i++) P(y, s ? 72 - i : 13 + i, 3 + j, i % 4 === 0 ? '#e87c80' : i % 4 === 1 ? '#fcb0a0' : '#f49490'); }
  R(y, 10, 1, 66, 2, '#a86c4c'); R(y, 10, 1, 66, 1, '#d89c68'); klot(y, 10, 2, 2.4, 2.4, '#d89c68'); klot(y, 76, 2, 2.4, 2.4, '#d89c68');
  for (const [a, f] of [[22, '#d87c5c'], [58, '#d87c5c']]) { R(y, a, 44, 7, 5, f); R(y, a, 44, 7, 1, ramp(f).hi); krona(y, a + 3, 41, 4, '#64a85c'); }
  // hyllan med tygrullar, burk med knappar och symaskin
  for (const [Y, a, b] of [[30, 92, 76], [55, 92, 76]]) { R(y, a, Y, b, 3, '#c08858'); R(y, a, Y, b, 1, '#e8bc84'); R(y, a, Y + 3, b, 1, '#d8a898'); }
  [['#d86c74', 12], ['#5c98b0', 15], ['#f0b850', 11], ['#8c74b4', 14], ['#74ac78', 12]].forEach(([f, h], i) => { cyl(y, 95 + i * 8, 30 - h, 7, h, f); R(y, 97 + i * 8, 30 - h, 3, 1, '#fff4e0'); for (let j = 3; j < h; j += 4) R(y, 95 + i * 8, 30 - h + j, 7, 1, ramp(f).lo); });
  R(y, 142, 17, 12, 13, '#c8dce0'); R(y, 142, 17, 2, 13, '#f4fcfc'); R(y, 152, 17, 2, 13, '#98b4c4'); R(y, 141, 14, 14, 3, '#c85c64'); for (let k = 0; k < 9; k++) R(y, 144 + (k % 4) * 2, 27 - (k >> 2) * 3, 2, 2, TD_FARG[k % 4]);
  y.drawImage(figur('td-maskin', 46, 28, (z) => { const r = ramp('#3c5c88'); R(z, 2, 21, 42, 5, r.base); R(z, 2, 21, 42, 1, r.ljus); R(z, 2, 25, 42, 1, r.dk); R(z, 31, 4, 10, 18, r.base); R(z, 31, 4, 3, 18, r.hi); R(z, 39, 4, 2, 18, r.lo); R(z, 7, 3, 32, 8, r.base); R(z, 7, 3, 32, 1, r.ljus); R(z, 7, 9, 26, 2, r.lo); R(z, 7, 9, 7, 6, r.base); R(z, 9, 15, 1, 6, '#e8e4f0'); klot(z, 41.5, 10, 3.6, 4.6, '#e8b850'); R(z, 17, 5, 9, 2, '#f0c868'); R(z, 23, 0, 4, 3, '#e85c6c'); }), 98, 29);
  klot(y, 153, 49, 7, 6, '#e87c80'); for (const [a, b, f] of [[149, 41, '#f8d050'], [154, 39, '#fff4e0'], [158, 42, '#5cb0c0']]) { R(y, a, b + 1, 1, 4, '#c8c4d0'); R(y, a, b, 2, 2, f); }
}
function tdBord(y) {
  const W = 352, G = TD.G;
  // bordsskivan med ådring och en spetsduk i kanten
  R(y, 0, G, W, 5, '#dca06c'); R(y, 0, G, W, 1, '#fcd8a0'); R(y, 0, G + 5, W, 11, '#b87850'); R(y, 0, G + 5, W, 1, '#804c44'); R(y, 0, G + 15, W, 1, '#603848');
  for (let k = 0; k < 44; k++) { const a = Math.floor(hash(k, 5) * W), l = 8 + hash(k, 6) * 18, b = G + 7 + Math.floor(hash(k, 7) * 7); R(y, a, b, Math.min(l, W - a), 1, k % 3 ? '#a06848' : '#cc9060'); } for (let k = 0; k < 20; k++) R(y, Math.floor(hash(k, 8) * (W - 16)), G + 2 + (k % 2), 12, 1, '#c88c5c');
  // tygtraven
  y.drawImage(figur('td-trav', 50, 28, (z) => { [['#f0b850', 0], ['#5c98b0', 1], ['#e87480', 2], ['#f8ecd8', 3]].forEach(([f, k]) => { const r = ramp(f), Y = 2 + k * 5.6, o = [2, 0, 1, 0][k]; R(z, 2 + o, Y, 44 - o, 6, r.base); R(z, 2 + o, Y, 44 - o, 2, r.hi); R(z, 2 + o, Y, 44 - o, 1, r.ljus); R(z, 2 + o, Y + 5, 44 - o, 1, r.lo); R(z, 44, Y + 1, 2, 4, r.lo); if (k === 0) for (let i = 6; i < 44; i += 6) R(z, i, Y + 3, 2, 2, '#fff4e0'); if (k === 1) for (let i = 4; i < 44; i += 4) R(z, i, Y + 2, 1, 3, r.lo); if (k === 2) for (let i = 5; i < 44; i += 5) P(z, i, Y + 3, '#fff4e0'); }); }), 104, G - 24);
  // bron: två trådrullar och en gul linjal
  y.drawImage(rulle(28, 18, '#48a8a8'), 180, G - 31); y.drawImage(rulle(28, 18, '#d85c74'), 216, G - 31);
  y.drawImage(figur('td-linjal', 74, 9, (z) => { R(z, 2, 2, 70, 5, '#f8d060'); R(z, 2, 2, 70, 1, '#fff4b8'); R(z, 2, 6, 70, 1, '#c88c3c'); for (let i = 0; i < 68; i += 3) R(z, 4 + i, 3, 1, i % 15 ? 1 : 3, '#8c5c44'); }), 173, G - 36);
  // småsaker på bordet: nåldyna, fingerborg, sax, måttband
  y.drawImage(figur('td-dyna', 34, 28, (z) => { klot(z, 16, 18, 13, 8.5, '#e85c5c'); for (const a of [-7, 0, 7]) streck(z, 16 + a * 0.3, 10, 16 + a, 24, '#b03c54'); R(z, 13, 9, 6, 2, '#5ca868'); for (const [a, b, f] of [[7, 3, '#f8d050'], [23, 2, '#5cb0c0'], [28, 7, '#fff4e0']]) { streck(z, a, b + 2, a + (16 - a) * 0.3, b + 9, '#d8d4e0'); klot(z, a + 0.5, b + 1, 1.8, 1.8, f); } }), 10, G - 25);
  y.drawImage(figur('td-borg', 16, 17, (z) => { for (let j = 0; j < 14; j++) { const w = j < 3 ? 3 + j : 5.4 + j * 0.08; R(z, 8 - w, 1 + j, w * 2, 1, '#b8bccc'); R(z, 8 - w, 1 + j, w * 0.6, 1, '#f0f0f8'); R(z, 8 + w * 0.4, 1 + j, w * 0.6, 1, '#7c7c9c'); } for (let j = 4; j < 11; j += 2) for (let i = 4; i < 12; i += 2) P(z, i + ((j / 2) % 2), j, '#8c8cac'); R(z, 2, 13, 12, 2, '#d8d8e8'); }), 300, G - 15);
  y.drawImage(figur('td-band', 34, 24, (z) => { klot(z, 14, 12, 10.5, 10, '#f4ecd8'); klot(z, 14, 12, 7, 6.6, '#e85c6c', false); klot(z, 14, 12, 3, 3, '#f8ecd8', false); R(z, 14, 19, 18, 3, '#f8d060'); R(z, 14, 21, 18, 1, '#c88c3c'); for (let i = 16; i < 31; i += 3) P(z, i, 19, '#8c5c44'); }), 320, G - 22);
  y.drawImage(rulle(18, 13, '#8c6cc8'), 62, G - 21); y.drawImage(rulle(14, 11, '#f0a040'), 76, G - 17); y.drawImage(rulle(20, 14, '#e87c50'), 262, G - 23);
}
const GARN = '#e8703c';
const tdDocka = (n) => figur('td-docka' + n, 32, 38, (y) => {
  // n = 0–5 springer, 6 uppåt, 7 neråt
  const luft = n > 5, f = (n / 6) * PI2, s = luft ? 0.8 : Math.sin(f), up = luft ? 0 : Math.round(Math.abs(Math.cos(f))), H = '#fce4cc', h = ramp(H), K = '#2c9ca4', g = ramp(GARN), oy = 1 - up;
  const ben = (d, c, q) => { const l = luft ? (q ? 5 : 2) : Math.max(0, Math.cos(f + q)) * 4, X = 15 + d, fx = 15 + (luft ? (q ? -6 : 6) : Math.sin(f + q) * 6), fy = 34 - l; for (let k = 0; k <= 8; k++) { const u = k / 8; R(y, X + (fx - X) * u - 1, 26 + oy + (fy - 26 - oy) * u, 3, 1.5, k % 3 === 2 ? '#d85068' : c); } R(y, fx - 1, fy, 5, 3, '#74405c'); R(y, fx - 1, fy, 4, 1, '#a8607c'); };
  // garnflätorna slänger bakåt
  const fl = (x0, y0, c) => { for (let k = 0; k < 4; k++) klot(y, x0 - k * 2.3, y0 + (n === 6 ? k * 2.6 : n === 7 ? -k * 1.6 : k * 0.9 + s * k * 0.5), 2.5 - k * 0.12, 2.3, k === 3 ? '#f8c850' : c, false); };
  fl(9, 12 + oy, g.lo);
  streck(y, 18, 20 + oy, luft ? 24 : 18 - s * 6, luft ? 14 : 24 + oy, h.lo, 3);
  ben(2, h.lo, Math.PI); ben(-1, h.base, 0);
  // klänningen med lapp och stygn
  for (let j = 0; j < 11; j++) { const w = 4 + j * 0.45; R(y, 15 - w, 17 + oy + j, w * 2 + 1, 1, j === 10 ? '#fff4e0' : K); R(y, 15 - w, 17 + oy + j, w * 0.6, 1, ramp(K).hi); R(y, 15 + w * 0.6, 17 + oy + j, w * 0.4 + 1, 1, ramp(K).lo); } R(y, 15, 21 + oy, 4, 4, '#f8c850'); P(y, 14, 21 + oy, '#fff4e0'); P(y, 19, 24 + oy, '#fff4e0'); R(y, 11, 17 + oy, 9, 1, '#fff4e0');
  streck(y, 12, 20 + oy, luft ? 6 : 12 + s * 6, luft ? 13 : 25 + oy, h.base, 3);
  // huvudet: ljust tyg, knappögon, garnlugg
  platt(y, 16, 10 + oy, 8.6, 7.8, H, '#e8b49c'); for (let i = -8; i <= 6; i++) { const t0 = Math.sqrt(Math.max(0, 1 - (i / 9.4) ** 2)) * 8.6; R(y, 16 + i, 10 + oy - t0, 1, i < -5 ? t0 + 3 : i < -2 ? 5.5 : i < 2 ? 4.6 : 4, i % 3 === 0 ? g.lo : i < 0 ? g.hi : g.base); } R(y, 21, 4 + oy, 2, 4, g.lo);
  R(y, 15, 9 + oy, 3, 4, '#2c2040'); P(y, 15, 9 + oy, '#ffffff'); R(y, 21, 9 + oy, 3, 4, '#2c2040'); P(y, 21, 9 + oy, '#ffffff'); R(y, 13, 13 + oy, 2, 1, '#f49490'); R(y, 23, 13 + oy, 1, 1, '#f49490'); R(y, 18, 14 + oy, 3, 1, '#c05060'); P(y, 17, 13 + oy, '#c05060');
  fl(9, 10 + oy, g.base); klot(y, 9, 9 + oy, 2, 2, '#f8c850');
});
const tdKnapp = (k, b) => figur('td-knapp' + k + '-' + b, 13, 13, (y) => { const f = TD_FARG[k], r = ramp(f), w = [4.6, 3.4, 1.4][b]; klot(y, 6.5, 6.5, w, 4.6, f); if (b < 2) { for (let j = -2; j <= 2; j++) R(y, 6.5 - w * 0.5, 6 + j, w, 1, r.lo); for (const [a, c] of [[0, 0], [2, 0], [0, 2], [2, 2]]) if (b === 0 || a === 0) P(y, 5 + a, 5 + c, r.kant); } });
function tygdockan(x, t) {
  const { W, H, L, X, G } = TD, fas = mod(t, 8), cam = fas * 44, w = mod(cam + X, L);
  rulla(x, fast('td-vagg', 176, 84, tdVagg), fas * 22, W);
  // ljusstråket från fönstret med damm som svävar
  const lx = mod(20 - fas * 22 + 60, 176) - 60; for (const o of [0, 176]) poly(x, [[lx + o + 4, 6], [lx + o + 44, 6], [lx + o + 84, G], [lx + o + 34, G]], 'rgba(255,240,190,0.16)');
  for (let i = 0; i < 9; i++) { const a = mod(i * 23 - fas * 22, W), b = 20 + (i * 17) % 50 + vag(fas, 8, 1 + (i % 2), i) * 4; P(x, a, b, '#fff8e0'); }
  rulla(x, fast('td-bord', L, H, tdBord), cam, W);
  let tagna = 0; TD_KNAPP.forEach(([a, b], i) => {
    const bak = w - a; if (bak > 0) tagna++; const sx = Math.round(mod(a - cam + 40, L) - 40); if (sx > W + 8) return;
    if (sx < X) { const d = X - sx; if (d < 16) { stjarna(x, sx + 1, b - d * 0.5, '#fff8d0', d < 9 ? 2 : 1); stjarna(x, sx - 5, b + 3 - d * 0.3, TD_FARG[i % 4], 1); stjarna(x, sx + 6, b + 2 - d * 0.4, TD_FARG[i % 4], 1); } return; }
    const q = mod(Math.floor(t * 7 + i), 6); x.drawImage(tdKnapp(i % 4, [0, 0, 1, 2, 1, 0][q]), sx - 6, Math.round(b - 6 + vag(fas, 8, 6, i)));
  });
  const fot = tdFot(w), ner = w < 84 || w > 284 ? G : w < 150 ? 61 : 49;
  ellips(x, X, (fot.luft ? (w < 104 ? G : w < 150 ? 60 : w < 172 ? G : w < 246 ? 48 : G) : ner) + 1, fot.luft ? 5 : 8, 1, 'rgba(70,36,52,0.4)');
  x.drawImage(tdDocka(fot.luft ? (fot.p < 0.55 ? 6 : 7) : Math.floor(t * 13) % 6), X - 16, Math.round(fot.y) - 36);
  if (!fot.luft) for (let k = 0; k < 2; k++) { const a = mod(t * 3 + k / 2, 1); klot(x, X - 8 - a * 9, fot.y - 1 - a * 3, 1.8 * (1 - a) + 0.4, 1.6 * (1 - a) + 0.4, '#fce4cc', false); }
  x.drawImage(tdKnapp(0, 0), 3, 2); skylt(x, String(1030 + tagna * 10), 18, 5, '#fff8ec', '#74405c', BIG);
}

// ---------- 2015 KLADDKRIGET ----------
// Färgvarelsen Kladd studsar genom jätteateljén och lämnar en korallröd fläck vid varje landning. Turkosa laget kladdar
// tillbaka i bakgrunden.
const KK = { W: 192, H: 108, P: 8, V: 30, X: 72, G: 95 };
const KOR = '#fc5c6c', TUR = '#1cb4b0';
const klatt = (f, r, s) => figur('kk-klatt' + f + r + '-' + s, Math.ceil(r * 3.4) + 4, Math.ceil(r * 1.7) + 4, (y) => {
  const c = ramp(f), cx = Math.round(r * 1.7) + 2, cy = Math.round(r * 0.85) + 1, former = [[0, 0, r]];
  for (let i = 0; i < 9; i++) { const v = (i / 9) * PI2 + hash(s, i) * 0.4, d = r * (0.85 + hash(s, i + 9) * 0.35), q = r * (0.16 + hash(s, i + 20) * 0.2); former.push([Math.cos(v) * d, Math.sin(v) * d * 0.45, q]); if (i % 3 === 0) former.push([Math.cos(v) * r * 1.45, Math.sin(v) * r * 0.65, Math.max(1, q * 0.55)]); }
  for (const [a, b, q] of former) ellips(y, Math.round(cx + a), Math.round(cy + b + 1), q, q * 0.46, c.lo); for (const [a, b, q] of former) ellips(y, Math.round(cx + a), Math.round(cy + b), q, q * 0.46, c.base);
  ellips(y, cx - Math.round(r * 0.35), cy - Math.round(r * 0.18), r * 0.35, 1, c.hi); R(y, cx - r * 0.55, cy - r * 0.25, Math.max(1, r * 0.25), 1, c.ljus);
}, false);
function kkVagg(y) {
  const W = 240;
  R(y, 0, 0, W, 60, '#dce8ec'); toning(y, 0, 0, W, 40, ['#b8d4e4', '#d0e4ec', '#ecf0ec']);
  // höga takfönster med himmel
  for (const a of [6, 86, 166]) { toning(y, a, 2, 62, 32, ['#5cb4ec', '#94d4f4', '#d4f0f8']); moln(y, a + 24 + (a % 3) * 8, 20, 0.8, ['#ffffff', '#f8fafc', '#c4e0f0']); for (const i of [0, 20, 41, 60]) { R(y, a + i, 2, 2, 32, '#fff8ec'); R(y, a + i + 1, 2, 1, 32, '#a4b4c8'); } R(y, a, 17, 62, 1, '#fff8ec'); R(y, a - 2, 33, 66, 3, '#fff8ec'); R(y, a - 2, 35, 66, 1, '#9cacc4'); }
  // staffli med målning, jätteburk med penslar och kritor längs väggen
  const staffli = (X, rita) => { streck(y, X + 6, 22, X, 60, '#b07c50', 2); streck(y, X + 30, 22, X + 36, 60, '#805440', 2); R(y, X - 1, 24, 38, 27, '#fffaf0'); R(y, X + 35, 24, 2, 27, '#ccc0c8'); R(y, X - 1, 50, 38, 1, '#b4a4b4'); rita(X + 1, 26); R(y, X - 3, 51, 42, 3, '#d8a468'); R(y, X - 3, 53, 42, 1, '#805440'); };
  staffli(20, (a, b) => { toning(y, a, b, 33, 14, ['#fcc060', '#fc9468']); klot(y, a + 22, b + 9, 5, 5, '#fff0a0'); for (let i = 0; i < 33; i++) { const h = Math.round(13 + Math.sin(i / 5) * 3); R(y, a + i, b + h, 1, 23 - h, i % 9 < 5 ? '#48a878' : '#58b880'); } });
  staffli(142, (a, b) => { R(y, a, b, 33, 23, '#f8e0e8'); for (const [i, j, f] of [[8, 8, '#8c6cd8'], [17, 6, '#fcc040'], [25, 9, '#fc8050']]) { R(y, a + i, b + j, 1, 14, '#58a868'); klot(y, a + i + 0.5, b + j, 3.6, 3.6, f); klot(y, a + i + 0.5, b + j, 1.4, 1.4, '#fff4c0'); } });
  y.drawImage(figur('kk-burk', 44, 58, (z) => { for (const [a, b, dx, f, g] of [[13, 6, -5, '#f8c040', '#8c6cd8'], [21, 2, 0, '#e8705c', '#fcc040'], [29, 8, 6, '#58a8d8', '#48b880']]) { streck(z, 20 + (a - 20) * 0.4, 36, a, b + 14, f, 3); streck(z, a, b + 13, a + dx * 0.2, b + 9, '#d0d0dc', 4); klot(z, a + dx * 0.3 + 0.5, b + 5, 3, 5, g); } cyl(z, 8, 28, 26, 27, '#a4c4dc'); R(z, 7, 27, 28, 3, '#e4f4fc'); R(z, 8, 39, 26, 9, '#fff4e0'); R(z, 30, 39, 4, 9, '#ccb8c0'); klot(z, 21, 43.5, 3.4, 3.4, KOR); }), 88, 5);
  // väggens fotlist och kritstaketet
  R(y, 0, 56, W, 4, '#a89cb8'); for (let i = 0; i < W; i += 12) { const f = ['#fcc040', '#58b8e8', '#a07ce0', '#fc9048', '#68c078'][(i / 12) % 5]; cyl(y, i + 1, 47, 9, 13, f); for (let j = 0; j < 4; j++) R(y, i + 1 + j, 46 - j, 9 - j * 2, 1, j ? ramp(f).hi : ramp(f).base); R(y, i + 1, 51, 9, 3, '#fff4e0'); R(y, i + 8, 51, 2, 3, '#ccb8c0'); }
}
function kkGolv(y) {
  const W = 240; R(y, 0, 0, W, 48, '#f4ece0'); R(y, 0, 0, W, 3, '#b8a8b8'); R(y, 0, 3, W, 2, '#d8ccd0');
  for (let j = 5; j < 48; j++) for (let i = 0; i < W; i++) { const X = mod(i - (j - 48) * 0.55, 40); if (X < 1) P(y, i, j, '#d4c4c8'); }
  for (const j of [10, 20, 33]) R(y, 0, j, W, 1, '#d4c4c8'); R(y, 0, 46, W, 2, '#e4d8d4');
  for (const [a, b, r, f, s] of [[30, 12, 6, TUR, 3], [92, 15, 8, TUR, 5], [150, 11, 6, KOR, 4], [206, 16, 8, TUR, 8], [60, 25, 5, '#fcc040', 9], [178, 27, 6, TUR, 11], [122, 41, 7, TUR, 13], [12, 42, 6, TUR, 6]]) { const c = klatt(f, r, s); for (const o of [-W, 0, W]) y.drawImage(c, Math.round(a - c.width / 2 + o), Math.round(b - c.height / 2)); }
}
// Kladd: droppformad, k = utsträckning (−3 hoptryckt … 2 utdragen)
const kladd = (k, f, typ) => figur('kk-kladd' + k + typ, 46, 48, (y) => {
  const r = ramp(f), rx = 13 - k * 1.1, ry = 12 + k * 1.3, cx = 22, bot = 44, cy = bot - 2 - ry;
  if (typ === 0) { // lagkamraternas hjälte: lång tofs som en droppe, breda fötter, stor mun
    for (const s of [-1, 1]) { klot(y, cx + s * 6 + 1, bot - 1, 4.4, 2.4, s < 0 ? r.lo : r.base, false); }
    if (k > 0) { streck(y, cx + rx - 3, cy + 1, cx + rx + 5, cy - 7, r.lo, 4); klot(y, cx + rx + 5.5, cy - 8, 3, 3, r.base); } else klot(y, cx + rx + 0.5, cy + 3, 3.4, 3, r.base);
    for (let i = 0; i < 9; i++) klot(y, cx - 1 - i * 0.5 - (k > 0 ? 0 : i * 0.35), cy - ry + 3 - i * (1 + k * 0.12), 5.4 - i * 0.48, 4 - i * 0.3, f, false); klot(y, cx - 8 + (k > 0 ? 3 : 0), cy - ry - 5 - k * 0.8, 2.6, 2.6, f);
  } else { for (const s of [-1, 1]) { klot(y, cx + s * 6, bot - 1, 4, 2.4, r.lo, false); klot(y, cx + s * (rx - 5), cy - ry + 1, 4, 5.4, s < 0 ? r.base : r.lo, false); } }
  klot(y, cx, cy, rx, ry, f);
  if (typ === 0) { if (k > 0) { streck(y, cx - rx + 2, cy + 2, cx - rx - 4, cy - 5, r.hi, 4); klot(y, cx - rx - 4, cy - 7, 3, 3, f); } else klot(y, cx - rx - 0.5, cy + 4, 3.4, 3, r.hi); }
  // drypande undersida
  for (const [a, l] of [[-8, 3], [-3, 2], [5, 4]]) R(y, cx + a, cy + ry * 0.62, 2, l, r.lo);
  for (const [a, b] of [[1, 5], [9, 4.4]]) { platt(y, cx + a, cy - 3, b * 0.86, b, '#fffaf4', '#d8c4dc'); R(y, cx + a, cy - 4, 3, 4, '#2c1c40'); P(y, cx + a, cy - 4, '#ffffff'); }
  const m = k > 0 ? 6 : 4; for (let j = 0; j < m; j++) R(y, cx - 2 + j * 0.8, cy + 3 + j, 12 - j * 1.7, 1, j > m - 3 ? '#fc9c94' : '#5c1c40'); R(y, cx, cy + 3, 2, 2, '#fffaf4'); R(y, cx + 6, cy + 3, 2, 1, '#fffaf4');
  R(y, cx - 6, cy + 2, 3, 1, r.ljus); R(y, cx - rx * 0.6, cy - ry * 0.55, 3, 2, '#fff4e8');
});
function kladdkriget(x, t) {
  const { W, H, V, X, G } = KK, fas = mod(t, 8), cam = fas * V;
  rulla(x, fast('kk-vagg', 240, 60, kkVagg), cam, W);
  rulla(x, fast('kk-golv', 240, 48, kkGolv), cam, W, 60);
  // turkosa motståndaren studsar åt vänster längst bort
  const studs = (u) => (u < 0.16 ? { h: 0, k: -3 } : u < 0.26 ? { h: 2, k: 1 } : { h: Math.sin(((u - 0.16) / 0.84) * Math.PI) * 22, k: u < 0.5 ? 2 : u < 0.8 ? 0 : 1 });
  { const u = mod(fas + 0.5, 1), s = studs(u), T0 = klamp(fas / 8), mx = Math.round(232 - T0 * 290), my = 74; for (let k = 0; k < 7; k++) { const n = Math.floor(fas + 0.5) - k, wx = 232 - ((n - 0.5) / 8) * 290 - (fas - n + 0.5) * V; if (n < 0) continue; const c = klatt(TUR, 9, 20 + (n % 3)); x.drawImage(c, Math.round(wx - c.width / 2), Math.round(my - c.height / 2)); }
    ellips(x, mx, my, 9 - s.h * 0.15, 1, 'rgba(50,30,70,0.3)'); speglad(x, kladd(Math.max(-2, s.k - 1), TUR, 1), mx - 22, my - 44 - Math.round(s.h * 0.7)); }
  // Kladds egna fläckar: en per landning, den nya växer fram
  const u = mod(fas, 1), n0 = Math.floor(fas), s = studs(u);
  for (let k = 5; k >= 0; k--) { const n = n0 - k, sx = X + (n - fas) * V, r = k === 0 ? Math.round(6 + klamp(u / 0.15) * 8) : 14, c = klatt(KOR, r, 40 + mod(n, 4)); x.drawImage(c, Math.round(sx - c.width / 2), Math.round(G + 1 - c.height / 2)); }
  // färgballongen kommer från höger och spricker mot väggen
  { const b = (fas - 3) / 1.1; if (b > 0 && b < 1) { const bx = 196 - b * 62, by = 66 - Math.sin(b * 2.2) * 42; klot(x, bx, by, 4.4, 5, TUR); R(x, bx + 3, by + 4, 2, 2, '#14847c'); } else if (b >= 1 && b < 5) { const bx = 134 - (fas - 4.1) * V, q = klamp((fas - 4.1) / 0.15); const c = figur('kk-vk' + Math.round(q * 2), 34, 44, (y) => { const r = 5 + Math.round(q * 2) * 2; klot(y, 17, 14, r, r * 0.9, TUR); for (let i = 0; i < 7; i++) { const v = i * 0.9; klot(y, 17 + Math.cos(v) * r * 1.15, 14 + Math.sin(v) * r, 2.4, 2.4, TUR, false); } for (const [a, l] of [[-6, 10], [-1, 17], [5, 12]]) { R(y, 17 + a, 15, 2, l * q, TUR); klot(y, 18 + a, 15 + l * q, 1.8, 2.2, TUR, false); } R(y, 12, 9, 4, 2, '#b8fcec'); }, false); x.drawImage(c, Math.round(bx - 17), 14); } }
  // stänk vid landningen
  if (u < 0.42) for (let k = 0; k < 11; k++) { const v = -Math.PI * ((k + 0.5) / 11), q = u / 0.42, d = (9 + hash(k, n0 % 4) * 9) * (0.5 + q), px = X - u * V * 0.5 + Math.cos(v) * d * 1.5, py = G - 1 + Math.sin(v) * d * 1.3 + q * q * 15, r = (1.4 + hash(k, 7) * 1.2) * (1 - q * 0.6); if (py < G + 3) klot(x, px, py, r + 0.5, r + 0.5, KOR, false); }
  ellips(x, X, G + 1, 12 - s.h * 0.25, 2, 'rgba(110,20,60,0.4)');
  x.drawImage(kladd(s.k, KOR, 0), X - 22, G - 44 - Math.round(s.h * 1.15));
  // överst: tiden och hur mycket varje lag har målat, som en färgtub
  const kvar = 167 - Math.floor(fas), tid = `${Math.floor(kvar / 60)}:${String(kvar % 60).padStart(2, '0')}`, w = TW(tid, BIG), del = Math.round(100 + vag(fas, 8, 1) * 7);
  skylt(x, tid, 97 - (w >> 1), 4, '#fff8ec', '#4c2c58', BIG);
  R(x, 45, 16, 104, 8, '#4c2c58'); R(x, 44, 17, 106, 6, '#4c2c58'); R(x, 46, 17, del - 46, 6, KOR); R(x, 46, 18, del - 46, 1, '#ffb0a4'); R(x, 46, 22, del - 46, 1, '#c03c5c'); R(x, del, 17, 148 - del, 6, TUR); R(x, del, 18, 148 - del, 1, '#94ecdc'); R(x, del, 22, 148 - del, 1, '#147c84');
  for (let j = 0; j < 6; j++) R(x, del + Math.round(Math.sin(j * 1.4 + fas * PI2) * 1.4) - 1, 17 + j, 2, 1, '#fffaf4');
  klot(x, 39, 20, 5, 5, KOR); klot(x, 155, 20, 5, 5, TUR); for (const a of [39, 155]) { R(x, a - 2, 18, 2, 3, '#fffaf4'); R(x, a + 1, 18, 2, 3, '#fffaf4'); P(x, a - 1, 19, '#2c1c40'); P(x, a + 2, 19, '#2c1c40'); }
}

// ---------- 2018 SPINDELKUNGEN ----------
// En rund lila spindel med guldkrona och mantel svingar sig på silkestrådar mellan grenarna i en lyktlyst nattskog.
const SK = { W: 192, H: 108, P: 8, TS: 1.6, D: 64, LR: 43, AY: 9, X: 84 };
function skHimmel(y) {
  toning(y, 0, 0, 192, 100, ['#141438', '#1c2454', '#28407c', '#38689c', '#64a0b4', '#a8d0bc']);
  for (let i = 0; i < 40; i++) { const a = Math.floor(hash(i, 41) * 192), b = Math.floor(hash(i, 42) * 48); P(y, a, b, i % 4 ? '#7c94cc' : '#f4f4e0'); }
  for (const [r, f] of [[31, 'rgba(180,220,220,0.10)'], [26, 'rgba(200,230,220,0.14)']]) ellips(y, 136, 36, r, r, f);
  klot(y, 136.5, 36.5, 20, 20, '#f0e8bc'); for (const [a, b, r] of [[130, 30, 4], [143, 40, 5], [131, 46, 3], [145, 27, 2.4]]) { klot(y, a, b, r, r * 0.9, '#dccb9c', false); }
}
function skTrad(y, X, bot, b, f, rot = 1) {
  const r = ramp(f); for (let j = 0; j < bot; j++) { const u = j / bot, w = b * (0.72 + 0.18 * Math.sin(j / 11 + X)) + (u > 0.78 ? ((u - 0.78) / 0.22) ** 2 * b * 0.9 * rot : 0), c = X + Math.sin(j / 23 + X) * 2; R(y, c - w, j, w * 2, 1, r.base); R(y, c - w, j, Math.max(1, w * 0.45), 1, r.hi); R(y, c + w * 0.35, j, w * 0.65, 1, r.lo); R(y, c + w * 0.75, j, w * 0.25 + 1, 1, r.dk); }
  for (let k = 0; k < bot / 7; k++) { const j = Math.floor(hash(k, X) * bot * 0.9), a = X + (hash(k, X + 1) - 0.5) * b; R(y, a, j, 1, 5, r.lo); }
}
function skFjarran(y) { for (const [a, b] of [[8, 5], [31, 3], [52, 6], [78, 3], [99, 5], [121, 3], [143, 6]]) { skTrad(y, a, 98, b, '#386484', 0.8); } mark(y, 160, 108, (i) => 84 + Math.sin((i / 160) * PI2 * 3) * 3 + Math.sin((i / 160) * PI2 * 8), [[0, '#5488a0'], [1, '#386484'], [6, '#2c4c70']]); for (let i = 0; i < 160; i++) { const h = Math.round(9 + Math.sin((i / 160) * PI2 * 4) * 4 + Math.sin((i / 160) * PI2 * 11) * 2); R(y, i, 0, 1, h, '#2c4c70'); P(y, i, h, '#386484'); } }
function skMitt(y) {
  const W = 240, F = '#2c4460';
  for (const [a, b] of [[18, 11], [150, 13], [206, 6]]) skTrad(y, a, 98, b, F);
  // slottet i trädstammen: fönster, dörr, balkong
  for (const [a, b, w, h] of [[14, 40, 5, 7], [21, 56, 4, 6], [145, 34, 6, 8], [155, 48, 5, 7], [147, 62, 5, 7]]) { R(y, a - 1, b, w + 2, h + 1, '#1c2444'); R(y, a, b - 1, w, 1, '#1c2444'); R(y, a, b, w, h, '#fcc458'); R(y, a + 1, b, w - 2, h - 3, '#fff0a8'); R(y, a + (w >> 1), b, 1, h, '#a86840'); R(y, a - 2, b + h + 1, w + 4, 2, '#8c6458'); }
  R(y, 146, 80, 10, 14, '#1c2444'); R(y, 147, 79, 8, 1, '#1c2444'); R(y, 147, 81, 8, 13, '#b06840'); R(y, 147, 81, 2, 13, '#d89458'); P(y, 153, 88, '#fce490');
  mark(y, W, 108, (i) => 89 + Math.sin((i / W) * PI2 * 2 + 1) * 3 + Math.sin((i / W) * PI2 * 7), [[0, '#4c8c84'], [1, '#2c5c6c'], [5, '#203c58']]);
  // lysande svampar
  for (const [a, h, r, f] of [[52, 18, 9, '#e0685c'], [68, 10, 6, '#f0a050'], [104, 14, 8, '#e0685c'], [186, 12, 7, '#f0a050'], [226, 20, 9, '#e0685c']]) { const T0 = 91 - h, c = ramp(f); y.drawImage(figur('sk-svamp' + a, r * 2 + 6, h + r + 6, (z) => { const m = r + 3; cyl(z, m - 2, r, 5, h + 2, '#e8d8c4'); for (let j = 0; j < r; j++) { const w = r * Math.sqrt(1 - (1 - (j + 1) / r) ** 2); R(z, m - w, 1 + j, w * 2 + 1, 1, c.base); R(z, m - w, 1 + j, w * 0.8, 1, c.hi); R(z, m + w * 0.5, 1 + j, w * 0.5 + 1, 1, c.lo); } R(z, m - r + 1, r + 1, r * 2 - 1, 1, '#fce8c0'); for (const [i, j, q] of [[-0.45, 0.55, 2], [0.1, 0.3, 2], [0.5, 0.65, 2]]) R(z, m + i * r, 1 + j * r, q, q, '#fff4dc'); }), a - r - 3, T0 - r); }
}
function skNara(y) {
  const W = 320, GR = '#54405c', r = ramp(GR);
  // den långa grenen överst med löv, lyktor och spindelnät
  for (let i = 0; i < W; i++) { const h = 7 + Math.sin((i / W) * PI2 * 5) * 1.6, d = 5 + Math.sin((i / W) * PI2 * 7 + 1) * 1.4; R(y, i, h - d, 1, d * 2, r.base); R(y, i, h - d, 1, 2, r.hi); R(y, i, h + d - 3, 1, 3, r.lo); P(y, i, h + d - 1, r.dk); }
  for (let k = 0; k < 40; k++) { const a = k * 8 + hash(k, 51) * 5, b = hash(k, 52) * 5, f = ['#3c8474', '#2c6468', '#5ca880'][k % 3]; for (const o of [-W, 0, W]) klot(y, a + o, b, 5, 3.6, f, false); }
  for (const a of [18, 116, 214, 278]) { const l = 9 + (a % 7); R(y, a, 12, 1, l, '#241c3c'); y.drawImage(figur('sk-lykta', 15, 18, (z) => { R(z, 4, 1, 7, 2, '#6c4c50'); klot(z, 7.5, 8.5, 5.2, 5.6, '#fcb44c'); klot(z, 7, 8, 2.6, 3.2, '#fff4b8', false); for (const i of [4, 10]) R(z, i, 4, 1, 9, '#c87840'); R(z, 4, 14, 7, 1, '#6c4c50'); }), a - 7, 10 + l); }
  for (const a of [60, 250]) { const c = [a, 12]; for (let k = 0; k < 7; k++) { const v = (k / 6) * Math.PI; streck(y, c[0], c[1], c[0] + Math.cos(v) * 19, c[1] + Math.sin(v) * 17, 'rgba(214,232,240,0.55)'); } for (const q of [0.35, 0.62, 0.9]) for (let k = 0; k < 6; k++) { const p = (n) => { const v = (n / 6) * Math.PI; return [c[0] + Math.cos(v) * 19 * q, c[1] + Math.sin(v) * 17 * q]; }, [ax, ay] = p(k), [bx, by] = p(k + 1), mx = (ax + bx) / 2 * 0.9 + c[0] * 0.1, my = (ay + by) / 2 * 0.9 + c[1] * 0.1; streck(y, ax, ay, mx, my, 'rgba(214,232,240,0.5)'); streck(y, mx, my, bx, by, 'rgba(214,232,240,0.5)'); if (q > 0.6) P(y, bx, by, '#ffffff'); } }
  // marken med ormbunkar och kottar
  mark(y, W, 108, (i) => 99 + Math.sin((i / W) * PI2 * 3) * 2 + Math.sin((i / W) * PI2 * 10) * 0.8, [[0, '#58a078'], [1, '#2c5c5c'], [4, '#1c3448']]);
  for (const [a, s] of [[34, 1], [92, 0.7], [140, 1.1], [198, 0.8], [240, 1], [296, 0.9]]) y.drawImage(figur('sk-bunke' + a, 44, 26, (z) => { for (const [dx, h, f] of [[-18, 9, '#2c6860'], [18, 8, '#24505c'], [-12, 16, '#3c8470'], [12, 15, '#2c6860'], [-4, 20, '#64ac80'], [5, 19, '#3c8470']]) for (let k = 0; k <= 14; k++) { const u = k / 14, X = 21 + dx * s * u, Y = 25 - Math.sin(u * 1.9) * h * s, w = (1 - u) * 3.4 + 0.6; R(z, X, Y - (k % 2 ? w * 0.5 : 0), 1.6, k % 2 ? w : 1, f); } }), a - 21, 77);
}
const LILA = '#8c54c8';
// kungen: d = lutning −1, 0, 1 (bakåt, rakt, framåt), b = blinkar. Ankaret är tassarna som håller tråden (24, 4)
const kung = (d, b) => figur('sk-kung' + d + b, 58, 52, (y) => {
  const r = ramp(LILA), m = ramp('#d83c54'), o = -d * 3, X = 26 + o, G = '#f8c43c';
  // manteln fladdrar bakåt
  poly(y, [[X - 1, 21], [X - 12 - d * 3, 26 - d * 2], [X - 19 - d * 5, 38 - d * 5], [X - 10 - d * 4, 42 - d * 4], [X - 2, 38]], m.base); poly(y, [[X - 1, 21], [X - 12 - d * 3, 26 - d * 2], [X - 19 - d * 5, 38 - d * 5], [X - 15 - d * 5, 39 - d * 5], [X - 6, 27]], m.hi); streck(y, X - 18 - d * 5, 39 - d * 5, X - 8 - d * 4, 43 - d * 4, '#fff4dc', 2);
  // benen: bortre par i mörkare ton
  const ben = (sx, sy, kx, ky, fx, fy, f, tjock = 2) => { streck(y, X + sx, sy, X + kx, ky, f, tjock); streck(y, X + kx, ky, X + fx, fy, f, tjock); klot(y, X + fx + 0.5, fy + 0.5, 1.8, 1.8, '#f4c8f0', false); };
  ben(9, 30, 18, 27 + d, 22 - d * 2, 35 + d * 2, r.dk); ben(7, 34, 15, 36, 17 - d * 3, 45, r.dk); ben(-6, 34, -12, 38, -13 - d * 3, 47, r.dk);
  streck(y, X + 5, 24, X + 9 - o * 0.3, 14, r.lo, 3); streck(y, X + 9 - o * 0.3, 14, 25, 8, r.lo, 3);
  // bakkropp och huvud
  klot(y, X - 3, 32, 11.5, 10.5, LILA); for (const [a, c] of [[-9, 30], [-4, 26], [-7, 36]]) klot(y, X + a, c, 1.8, 1.6, '#c89cf0', false);
  klot(y, X + 4, 27.5, 10.4, 9.4, LILA); klot(y, X + 6, 32, 6, 4, r.hi, false);
  ben(-8, 34, -16, 33 + d, -20 - d * 3, 41, r.hi); ben(2, 36, 5, 42, 3 - d * 4, 48, r.hi); 
  streck(y, X - 2, 22, X - 5 - o * 0.3, 13, r.hi, 3); streck(y, X - 5 - o * 0.3, 13, 23, 4, r.hi, 3); klot(y, 24, 4.5, 2.6, 2.6, '#f4c8f0');
  // ansiktet: två stora och två små ögon, leende
  for (const a of [1, 9]) { if (b) { R(y, X + a - 2, 28, 5, 1, r.kant); } else { platt(y, X + a + 0.5, 27.5, 3.6, 4.2, '#fffaf0', '#d0bce4'); R(y, X + a, 26, 3, 4, '#241838'); P(y, X + a, 26, '#ffffff'); } } for (const a of [-3, 13]) { R(y, X + a, 23, 2, 2, '#241838'); P(y, X + a, 23, '#d8b8f8'); }
  R(y, X + 4, 33, 5, 1, '#4c1c54'); P(y, X + 3, 32, '#4c1c54'); P(y, X + 9, 32, '#4c1c54'); P(y, X + 5, 34, '#ffffff'); R(y, X - 2, 31, 2, 1, '#f48cb0'); R(y, X + 11, 31, 2, 1, '#f48cb0');
  // kronan
  poly(y, [[X - 3, 20], [X - 4, 12], [X, 15], [X + 4, 10], [X + 8, 15], [X + 12, 12], [X + 11, 20]], G); R(y, X - 3, 18, 14, 2, '#c87c30'); R(y, X - 3, 17, 14, 1, '#fff0a0'); R(y, X - 3, 14, 1, 3, '#fff0a0'); klot(y, X + 4.5, 10.5, 1.8, 1.8, '#f05068'); R(y, X + 3, 18, 3, 2, '#40c0c8');
});
function spindelkungen(x, t) {
  const { W, H, TS, D, LR, AY, X } = SK, fas = mod(t, 8), cam = (fas / TS) * D;
  x.drawImage(fast('sk-himmel', W, H, skHimmel), 0, 0);
  rulla(x, fast('sk-fjarran', 160, H, skFjarran), fas * 20, W);
  // dimslöja mellan lagren
  for (let k = 0; k < 4; k++) { const a = mod(k * 61 - fas * 8 * (240 / 64), 240) - 48; ellips(x, a, 78 + (k % 2) * 5, 34, 2, 'rgba(170,215,205,0.18)'); }
  rulla(x, fast('sk-mitt', 240, H, skMitt), fas * 30, W);
  // eldflugor
  for (let i = 0; i < 10; i++) { const a = mod(i * 43 - fas * 30, 240) - 20, b = 50 + (i * 19) % 38 + vag(fas, 8, 2 + (i % 2), i) * 4, l = vag(fas, 8, 5 + (i % 3), i * 2); if (l > -0.3) { if (l > 0.3) stjarna(x, a, b, 'rgba(200,250,140,0.45)', 1); P(x, a, b, '#f4ffb0'); } }
  rulla(x, fast('sk-nara', 320, H, skNara), cam, W);
  // svingen: handen följer en pendel runt fästet på grenen
  const q = fas / TS, i = Math.floor(q), s = q - i, th = -Math.asin(D / 2 / LR) * Math.cos(Math.PI * s), fast0 = i * D + D / 2 - cam + X, hx = fast0 + LR * Math.sin(th), hy = AY + LR * Math.cos(th);
  const slapp = klamp(s / 0.16), gx = fast0 - D;
  if (slapp < 1) { for (let k = 0; k <= 14; k++) { const u = k / 14, a = gx + (hx - gx) * u * (1 - slapp * 0.4) + Math.sin(u * 7 + slapp * 4) * 3 * slapp, b = AY + (hy - AY) * u * (1 - slapp * 0.5); P(x, a, b, '#c8dcec'); } }
  const n = klamp(s / 0.07); streck(x, hx, hy, hx + (fast0 - hx) * n, hy + (AY - hy) * n, '#f4fcff'); if (n === 1) { klot(x, fast0 + 0.5, AY + 0.5, 2.2, 1.8, '#e4f0f8', false); for (const u of [0.3, 0.6]) P(x, hx + (fast0 - hx) * u + 1, hy + (AY - hy) * u, '#a8d8f0'); }
  // daggdropparna i svingens båge
  let tagna = i * 3; for (let g = -1; g < 4; g++) for (let k = 0; k < 3; k++) { const v = [0.28, 0.5, 0.72][k], a2 = -Math.asin(D / 2 / LR) * Math.cos(Math.PI * v), dx = (i + g) * D + D / 2 - cam + X + LR * Math.sin(a2) + 6, dy = AY + LR * Math.cos(a2) + 26, forbi = g < 0 || (g === 0 && s > v); if (g === 0 && forbi) tagna++; if (forbi) { const e = g === 0 ? s - v : 9; if (e < 0.16) { stjarna(x, dx - 4, dy - e * 60, '#e8fcff', 2); stjarna(x, dx + 5, dy - 4 - e * 50, '#80d8f8', 1); } continue; } if (dx < W + 6) x.drawImage(figur('sk-dagg', 11, 13, (y) => { klot(y, 5.5, 7.5, 3.4, 3.6, '#58c4f4'); R(y, 5, 2, 1, 3, '#a8e8fc'); P(y, 4, 6, '#ffffff'); P(y, 4, 7, '#ffffff'); }), Math.round(dx - 5), Math.round(dy - 6 + vag(fas, 8, 5, k))); }
  const lut = s < 0.3 ? -1 : s < 0.68 ? 0 : 1; x.drawImage(kung(lut, fas > 3.1 && fas < 3.25 ? 1 : 0), Math.round(hx) - 24, Math.round(hy) - 4);
  // överst: kronan och daggdropparna
  R(x, 4, 5, 30, 11, 'rgba(20,20,56,0.6)'); R(x, 5, 4, 28, 13, 'rgba(20,20,56,0.45)'); poly(x, [[7, 14], [6, 7], [9, 10], [12, 6], [15, 10], [18, 7], [17, 14]], '#f8c43c'); R(x, 7, 12, 10, 1, '#fff0a0'); R(x, 7, 13, 10, 1, '#c87c30'); skylt(x, String(tagna + 10), 21, 7, '#fff8ec', '#2c2050', BIG);
}

export const GLIMTAR = [
  { id: 'lillastora', titel: $t('TYGDOCKAN'), ar: 2008, studio: $t('DOODLE'), w: TD.W, h: TD.H, rita: tygdockan },
  { id: 'blackklatt', titel: $t('KLADDKRIGET'), ar: 2015, studio: $t('SVAMPSTUDION'), w: KK.W, h: KK.H, rita: kladdkriget },
  { id: 'spindel', titel: $t('SPINDELKUNGEN'), ar: 2018, studio: $t('NIGHT OWL'), w: SK.W, h: SK.H, rita: spindelkungen },
];
