// Spelglimtar, grupp A. Samma format som BAS i ../glimtar.js. Verktygen finns i ../pix.js.
// Omritade från grunden: RYMDANFALL (1980), APTORNET (1981) och KID KOSMO I MIRAKELLANDET (1986).
import { SMALL, R, P, T, TW, TK, spr, tri, mod, disc, hash, toning, fast, ramp, klot, cyl, figur, speglad } from '../pix.js';
import { $t } from '../../core/i18n.js';

const PI2 = Math.PI * 2, mjuk = (p) => { const q = Math.max(0, Math.min(1, p)); return q * q * (3 - 2 * q); };
// platt ellips och tjock linje, båda med skarpa pixlar
function ell(x, cx, cy, rx, ry, f) {
  for (let j = Math.floor(cy - ry); j <= Math.ceil(cy + ry); j++) { const v = (j + 0.5 - cy) / ry; if (v * v >= 1) continue; const h = rx * Math.sqrt(1 - v * v), a = Math.round(cx - h), b = Math.round(cx + h); R(x, a, j, b - a, 1, f); }
}
function lin(x, x0, y0, x1, y1, w, f) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), d = (w - 1) / 2;
  for (let i = 0; i <= n; i++) R(x, x0 + ((x1 - x0) * i) / n - d, y0 + ((y1 - y0) * i) / n - d, w, w, f);
}

// ---------- 1980 RYMDANFALL ----------
// Tolv rymdvarelser cirklar runt sin stora mor ovanför en liten planet. Hem under glaskupoler på marken och en svävare
// med lykta som skjuter ljusbubblor: den som träffas blir en stjärna. Svart botten och få, klara färger.
const RA_P = 12, RA_SKOTT = [[1.4, 2], [2.9, 1], [4.4, 11], [5.9, 9], [7.4, 8], [8.9, 6]], RA_FLYG = 0.55, RA_Y = 95;
const MANET = [['....mmmmm....', '..mmMMMMMmm..', '.mMHHMMMMMMm.', '.mMHMMMMMMMm.', 'mMMWKMMMWKMMm', 'mMMKKMMMKKMMm', 'mmmmmmmmmmmmm', '.m.mm.m.mm.m.', '.m..m.m.m..m.', '..m..m...m.m.'],
  ['....mmmmm....', '..mmMMMMMmm..', '.mMHHMMMMMMm.', '.mMHMMMMMMMm.', 'mMMWKMMMWKMMm', 'mMMKKMMMKKMMm', 'mmmmmmmmmmmmm', '.mm.m.m.m.mm.', '..m.m.m.m.m..', '.m..m...m..m.']];
const MAL = [['.....h.h.....', 'mm...h.h...mm', 'MMm..MMM..mMM', 'MHMm.WMW.mMHM', 'MHHMmKMKmMHHM', '.MMMMMMMMMMM.', '..mMMMHMMMm..', '.mMMmMMMmMMm.', '.mMm.mMm.mMm.', '..m...m...m..'],
  ['.....h.h.....', '.....h.h.....', '.....MMM.....', '.mmm.WMW.mmm.', 'mMMMmKMKmMMMm', 'MHHMMMMMMMHHM', 'MHMMMMHMMMMHM', 'mMMmmMMMmmMMm', '.mm..mMm..mm.', '......m......']];
const OGA = [['....mmmmm....', '..mMMMMMMMm..', '.mMHHWWWMMMm.', 'mMMHWWWWWMMMm', 'mMMWWKKWWWMMm', 'mMMWWKKKWWMMm', 'mMMMWWWWWMMMm', '.mMMMWWWMMMm.', '..mmMMMMMmm..', '..m..mmm..m..'],
  ['....mmmmm....', '..mMMMMMMMm..', '.mMHHMMMMMMm.', 'mMMHMMMMMMMMm', 'mMMWWWWWWWMMm', 'mMMWWKKKWWMMm', 'mMMMWWWWWMMMm', '.mMMMMMMMMMm.', '..mmMMMMMmm..', '.m...mmm...m.']];
const RA_SORT = [[MANET, { m: '#a02898', M: '#f058c8', H: '#ffc0f0', W: '#ffffff', K: '#301040' }], [MAL, { m: '#1868b8', M: '#38c0f0', H: '#c8f8ff', W: '#ffffff', K: '#102048', h: '#38c0f0' }], [OGA, { m: '#b86810', M: '#f8b828', H: '#fff0a0', W: '#ffffff', K: '#402010' }]];
const SVAVARE = ['.......W.......', '......WYW......', '......yYy......', '....oOHHOOo....', '..oOOHHOOOOOo..', '.oOOOOOOOOOOOo.', 'ooCoooCoooCoooo', '..ddddddddddd..'];
const raMitt = (t) => [64 + Math.sin((t / RA_P) * PI2) * 8, 47 + Math.sin((t / RA_P) * PI2 * 2) * 3];
const raPlats = (i, t) => { const [cx, cy] = raMitt(t), a = ((i + t) / 12) * PI2; return [cx + Math.cos(a) * 44, cy + Math.sin(a) * 23]; };
const raMark = (i) => 119 - Math.round(Math.sqrt(1 - ((i - 63.5) / 90) ** 2) * 16 - 4);
function raStjarna(x, X, Y, r, f) { R(x, X - r, Y, r * 2 + 1, 1, f); R(x, X, Y - r, 1, r * 2 + 1, f); if (r > 2) { const q = Math.floor(r / 2); for (const a of [-1, 1]) for (const b of [-1, 1]) P(x, X + a * q, Y + b * q, f); } P(x, X, Y, '#ffffff'); }
function raMor(bild) {
  return figur('ra-mor' + bild, 44, 32, (y) => {
    // fenor som slår, kropp med lysande fläckar, ett stort öga och två spröt
    const d = [0, 2, 4, 2][bild];
    for (const s of [-1, 1]) for (let i = 0; i < 12; i++) { const X = 22 + s * (9 + i) - (s < 0 ? 1 : 0), Y = 15 + Math.round((i * i * (d - 1.5)) / 45); R(y, X, Y, 1, Math.max(2, 9 - Math.round(i * 0.55)), i > 9 ? '#c890ff' : '#7038c8'); P(y, X, Y, '#a870f0'); }
    for (const s of [-1, 1]) { lin(y, 22 + s * 3, 8, 22 + s * 6, 3, 1, '#a870f0'); R(y, 21 + s * 6, 1, 2, 2, '#f8e060'); }
    klot(y, 22, 16, 13, 10, '#8a4ce0');
    ell(y, 22, 23, 8, 3, '#4a2098'); for (let i = -2; i <= 2; i++) R(y, 21 + i * 4, 23 - (i ? 0 : -1), 2, 2, '#58f0c0');
    ell(y, 22, 14, 6, 5, '#ffffff'); ell(y, 22, 15, 3, 3.4, '#18a088'); R(y, 21, 14, 2, 3, '#101030'); P(y, 20, 13, '#ffffff');
    R(y, 17, 9, 10, 1, '#4a2098');
  });
}
function invaders(x, t) {
  const W = 128, H = 128, tt = mod(t, RA_P);
  x.drawImage(fast('ra-bak', W, H, (y) => {
    R(y, 0, 0, W, H, '#04040c');
    // en svag nebulosa i två platta toner och en liten ringplanet
    for (const [a, b, c, d] of [[96, 78, 30, 7], [70, 84, 26, 5], [116, 70, 20, 5]]) ell(y, a, b, c, d, '#0c0a20');
    for (const [a, b, c, d] of [[100, 77, 18, 3], [74, 84, 14, 2]]) ell(y, a, b, c, d, '#151030');
    klot(y, 13, 80, 6, 6, '#c05040', false); for (let i = -10; i <= 10; i++) { const Y = 80 - Math.round(i * 0.3); if (Math.abs(i) > 5 || i % 9 === 8) P(y, 13 + i, Y, '#f0b070'); else if (i > -6) P(y, 13 + i, Y + 1, '#f0b070'); }
    // planetens yta: ljus rand och två mörkare skikt
    for (let i = 0; i < W; i++) { const h = raMark(i); R(y, i, h, 1, H - h, '#0c4a48'); R(y, i, h, 1, 2, '#40e0a0'); R(y, i, h + 2, 1, 2, '#1c9078'); R(y, i, h + 8, 1, H - h - 8, '#083038'); }
    for (const [a, w] of [[4, 6], [42, 8], [84, 5], [120, 5]]) { const Y = raMark(a) + 5; R(y, a - w / 2, Y, w, 1, '#083038'); R(y, a - w / 2 + 1, Y + 1, w - 2, 1, '#1c9078'); }
    // tre små byar under glaskupoler
    for (const [k, X] of [[0, 23], [1, 64], [2, 105]]) {
      const Y = raMark(X) + 1;
      R(y, X - 13, Y - 1, 27, 2, '#205868');
      const hus = (hx, w, h, f, tak) => { R(y, hx, Y - h, w, h, f); R(y, hx + w - 1, Y - h, 1, h, '#183048'); R(y, hx, Y - h - 1, w, 1, tak); R(y, hx + 1, Y - h - 2, w - 2, 1, tak); for (let j = 2; j < h - 1; j += 3) P(y, hx + 1 + (j % 2), Y - h + j, '#f8e060'); };
      hus(X - 8, 5, 4 + (k % 2), '#4878a8', '#f07050'); hus(X - 2, 5, 7 - (k % 2), '#6898c0', '#f8b828'); hus(X + 4, 5, 4, '#4878a8', '#f058c8');
    }
    for (const X of [6, 20]) { R(y, X + 4, 119, 3, 1, '#f8e060'); R(y, X + 2, 120, 7, 1, '#ffc890'); R(y, X + 1, 121, 9, 1, '#f08030'); R(y, X, 122, 11, 1, '#c04820'); R(y, X + 2, 123, 7, 1, '#803018'); }
    T(y, $t('REKORD'), W - 4 - TW($t('REKORD')), 2, '#58f0c0'); T(y, '7650', W - 4 - TW('7650'), 9, '#f0f0f0');
  }), 0, 0);
  for (let i = 0; i < 26; i++) if (Math.floor(tt * 2 + i * 1.3) % 5) P(x, hash(i, 1) * W, 14 + hash(i, 2) * 76, ['#8088b8', '#f0f0ff', '#58607c'][i % 3]);
  let poang = 1180; for (const [ts, i] of RA_SKOTT) if (tt >= ts) poang += 30 + (i % 3) * 20;
  raStjarna(x, 6, 5, 2, '#f8e060'); T(x, String(poang), 12, 3, '#f0f0f0');
  // mor i mitten, sedan ringen: de bakre först
  const [cx, cy] = raMitt(tt); x.drawImage(raMor(Math.floor(tt * 4) % 4), Math.round(cx) - 22, Math.round(cy) - 16);
  for (let i = 0; i < 12; i++) {
    const k = RA_SKOTT.findIndex((s) => s[1] === i), ts = k >= 0 ? RA_SKOTT[k][0] : 99, ny = 10.3 + k * 0.17;
    let [X, Y] = raPlats(i, tt);
    if (tt >= ts && tt < ny) {   // blev en stjärna som singlar uppåt
      const d = tt - ts, [sx, sy] = raPlats(i, ts); if (d < 0.9) { raStjarna(x, Math.round(sx), Math.round(sy - d * 10), d < 0.15 ? 5 : d < 0.5 ? 3 : 1, d < 0.3 ? '#fff0a0' : '#f8b828'); for (let q = 0; q < 6; q++) { const a = q * PI2 / 6 + 0.4; if (d < 0.6) P(x, sx + Math.cos(a) * (4 + d * 16), sy + Math.sin(a) * (4 + d * 16), '#58f0c0'); } }
      continue;
    }
    if (k >= 0 && tt >= ny) { const p = mjuk((tt - ny) / 0.7); X = cx + (X - cx) * p; Y = cy + (Y - cy) * p; if (p < 0.5) { raStjarna(x, Math.round(X), Math.round(Y), 2, '#c890ff'); continue; } }
    const [bild, pal] = RA_SORT[i % 3]; spr(x, bild[Math.floor(tt * 3 + i * 0.5) % 2], Math.round(X) - 6, Math.round(Y) - 5, pal);
  }
  // kupolerna: tunt glas som blinkar till när en droppe landar
  const DROPP = [[2.2, 0], [5.0, 2], [7.0, 1], [9.6, 0]];
  for (const [k, X] of [[0, 23], [1, 64], [2, 105]]) {
    const Y = raMark(X), lyser = DROPP.some(([d, q]) => q === k && tt > d + 1 && tt < d + 1.35);
    for (let a = 0; a <= 40; a++) { const v = Math.PI + (a / 40) * Math.PI; P(x, X + Math.cos(v) * 13, Y + Math.sin(v) * 13, lyser ? '#ffffff' : a > 8 && a < 17 ? '#c8f8ff' : '#3890b8'); }
    if (lyser) for (let a = 0; a <= 24; a++) { const v = Math.PI + (a / 24) * Math.PI; P(x, X + Math.cos(v) * 15, Y + Math.sin(v) * 15, '#58f0c0'); }
  }
  for (const [d, k] of DROPP) { const p = tt - d; if (p < 0 || p > 1) continue; const X = Math.round(cx + ([23, 64, 105][k] - cx) * p), Y = Math.round(cy + 12 + (raMark([23, 64, 105][k]) - 26 - cy) * p); R(x, X - 1, Y, 3, 2, '#f058c8'); P(x, X, Y - 1, '#ffc0f0'); P(x, X, Y - 3, '#a02898'); P(x, X, Y - 5, '#601860'); }
  // svävaren glider till nästa mål
  const mal = RA_SKOTT.map(([ts, i]) => [ts - RA_FLYG, raPlats(i, ts)[0]]), M = mal.length;
  let kx = 64;
  for (let i = 0; i < M; i++) { const [t0, x0] = mal[i], nx = mal[(i + 1) % M], t1 = nx[0] + (i + 1 === M ? RA_P : 0), q = tt < t0 && i + 1 === M ? tt + RA_P : tt; if (q >= t0 && q < t1) { const via = i + 1 === M ? Math.sin(((q - t0) / (t1 - t0)) * Math.PI) * 26 : 0; kx = x0 + (nx[1] - x0) * mjuk((q - t0 - 0.2) / (t1 - t0 - 0.35)) + via; } }
  kx = Math.round(kx); const ky = RA_Y + (Math.floor(tt * 3) % 2 ? 0 : 1) - 6;
  for (const [ts, i] of RA_SKOTT) { const d = (tt - ts) / RA_FLYG + 1; if (d < 0 || d >= 1) continue; const [mx, my] = raPlats(i, ts), Y = Math.round(ky - 3 + (my - ky + 3) * d), X = Math.round(mx); disc(x, X, Y, 2, '#2f8f7c'); disc(x, X, Y, 1, '#58f0c0'); P(x, X, Y - 1, '#ffffff'); P(x, X, Y + 5, '#2f8f7c'); P(x, X, Y + 8, '#1c5850'); }
  spr(x, SVAVARE, kx - 7, ky, { W: '#ffffff', Y: '#f8e060', y: '#c89030', o: '#c04820', O: '#f08030', H: '#ffc890', C: '#58f0c0', d: '#803018' });
  for (const s of [-4, 0, 4]) R(x, kx + s, ky + 8, 1, 1 + (Math.floor(tt * 10 + s) % 2), '#58f0c0');
}

// ---------- 1981 APTORNET ----------
// En liten apa med röd väst klättrar upp för ett gammalt stentorn i djungeln, plockar bananer, ringer i klockan högst
// upp och åker linbana ner igen. Månsken, svart botten och få färger.
const TO_V = [114, 90, 66, 42], TO_P = 10;             // våningarnas golv
const TO_KANT = [[0, 128], [22, 106], [26, 102], [31, 97]];
const TO_BANAN = [[0, 40], [0, 78], [1, 84], [1, 46], [2, 46], [2, 80], [3, 88]];
const TO_BANANBILD = ['....k.', '....yY', '...yYY', 'yyyYYH', 'YYYYH.', '.YYH..'];
function toApa(namn, bild) {
  return figur('to-' + namn + bild, 24, 24, (y) => {
    const B = '#a85c28', L = '#d88c48', D = '#74381c', S = '#ffd8a0', V = '#e03838', a = (bild / 6) * PI2, s = Math.sin(a), c = Math.cos(a);
    if (namn === 'spring' || namn === 'hopp') {
      const h = namn === 'hopp', g = h ? 0 : Math.round(Math.abs(c) * 1.4);
      // svans i båge, bakre arm och ben, kropp, främre ben och arm, huvud
      lin(y, 8, 17 - g, 4, 16 - g, 2, D); lin(y, 4, 16 - g, 2, 11 - g + (h ? -2 : 0), 1, D); R(y, 3, 9 - g + (h ? -2 : 0), 2, 2, D);
      if (h) { lin(y, 10, 18, 6, 20, 2, D); lin(y, 13, 18, 17, 18, 2, B); R(y, 17, 17, 2, 3, L); R(y, 4, 19, 2, 3, D); }
      else { lin(y, 10, 18 - g, 10 - s * 4, 21 - Math.max(0, c) * 2, 2, D); R(y, 9 - s * 4, 21 - Math.max(0, c) * 2, 4, 2, D); lin(y, 11, 18 - g, 11 + s * 4, 21 - Math.max(0, -c) * 2, 2, B); R(y, 10 + s * 4, 21 - Math.max(0, -c) * 2, 4, 2, L); }
      ell(y, 11, 16 - g, 4, 4.4, V); R(y, 13, 14 - g, 2, 4, '#f8c040'); R(y, 8, 18 - g, 6, 1, '#982040');
      if (h) lin(y, 11, 14, 17, 9, 2, L); else { lin(y, 11, 14 - g, 11 - s * 4, 17 - g, 2, L); }
      klot(y, 12, 8 - g, 6, 5.4, B, false); ell(y, 7, 8 - g, 2, 2.4, L); P(y, 7, 8 - g, S); ell(y, 14.5, 9.5 - g, 4, 3.3, S); R(y, 14, 7 - g, 1, 2, '#201018'); R(y, 17, 7 - g, 1, 2, '#201018'); P(y, 17, 9 - g, D); R(y, 14, 11 - g, 3, 1, D); R(y, 11, 2 - g, 3, 1, D);
    } else if (namn === 'klattra') {
      const k = bild ? 1 : -1;
      lin(y, 12, 18, 12 + k * 4, 21, 1, D); lin(y, 12 + k * 4, 21, 15 + k * 2, 22, 1, D);
      for (const q of [-1, 1]) { const u = q * k; lin(y, 11 + q * 3, 13, 11 + q * 5, 8 - u * 2, 2, B); R(y, 11 + q * 4, 5 - u * 2, 2, 3, L); lin(y, 11 + q * 2, 18, 11 + q * 4, 19 + u, 2, B); R(y, 11 + q * 4, 19 + u, 2, 3, L); }
      ell(y, 12, 15, 4, 4.6, V); R(y, 8, 17, 8, 1, '#982040'); klot(y, 12, 8, 5.6, 5, B, false); for (const q of [-1, 1]) ell(y, 12 + q * 6, 8, 1.8, 2.2, L); R(y, 11, 3, 2, 1, D);
    } else {   // hänger i linan med båda händerna
      lin(y, 9, 3, 11, 13, 2, B); lin(y, 14, 3, 13, 13, 2, L); R(y, 8, 1, 3, 3, L); R(y, 13, 1, 3, 3, L);
      lin(y, 13, 19, 17, 21, 2, B); lin(y, 11, 19, 14, 22, 2, D); R(y, 17, 20, 3, 2, L); lin(y, 14, 17, 19, 15, 1, D); R(y, 19, 13, 1, 2, D);
      ell(y, 12, 16, 4, 4.4, V); klot(y, 11, 9, 6, 5.2, B, false); ell(y, 17, 9, 1.8, 2.2, L); ell(y, 9, 10.4, 4, 3.2, S); R(y, 7, 8, 1, 2, '#201018'); R(y, 10, 8, 1, 2, '#201018'); R(y, 7, 11, 4, 2, '#982040');
    }
  });
}
function toTorn(y) {
  const W = 128, H = 124;
  R(y, 0, 0, W, H, '#060612');
  for (let i = 0; i < 24; i++) P(y, hash(i, 11) * W, 14 + hash(i, 12) * 70, i % 3 ? '#4a5080' : '#c8d0f0');
  // månen med ljusgård och kratrar
  ell(y, 104, 36, 20, 20, '#0e1028'); ell(y, 104, 36, 16, 16, '#1a1c40'); klot(y, 104, 36, 13, 13, '#f0dc98', false); for (const [a, b, r] of [[99, 32, 2.6], [108, 40, 3], [103, 42, 1.6], [109, 31, 1.6]]) { ell(y, a, b, r, r * 0.85, '#c0a870'); }
  // djungeln i två silhuetter med palmblad
  for (let i = 0; i < W; i++) { const h = 24 + Math.round(Math.sin(i / 9) * 4 + Math.sin(i / 4 + 1) * 2 + Math.abs(i - 64) * 0.2); R(y, i, 114 - h, 1, h, '#0c2030'); }
  for (let i = 0; i < W; i++) { const h = 9 + Math.round(Math.abs(Math.sin(i / 7)) * 6 + Math.abs(i - 64) * 0.12); R(y, i, 114 - h, 1, h, '#0e3a34'); P(y, i, 114 - h, '#1c6448'); }
  for (const [px, py] of [[8, 70], [118, 78]]) { lin(y, px, 112, px + (px < 60 ? 2 : -2), py, 2, '#1a2a30'); for (let k = 0; k < 7; k++) { const a = Math.PI + (k / 6) * Math.PI; for (let i = 0; i < 12; i++) R(y, px + 1 + Math.cos(a) * i, py + Math.sin(a) * i * 0.6 + (i * i) / 16, 2, 1, k % 2 ? '#1c6448' : '#14503e'); } }
  // tornet: varje våning lite smalare, stenblock med ljus till vänster
  const sten = ['#8890b0', '#6c7498', '#505880', '#3a4068', '#282c50'];
  for (let v = 0; v < 3; v++) {
    const X = 31 + v * 5, w = 66 - v * 10, y0 = TO_V[v + 1] + 3, y1 = TO_V[v];
    for (let j = y0; j < y1; j++) for (let i = 0; i < w; i++) { const u = i / w; P(y, X + i, j, sten[u < 0.05 ? 1 : u < 0.3 ? 1 : u < 0.62 ? 2 : u < 0.88 ? 3 : 4]); }
    for (let r = 0, j = y0; j < y1; j += 5, r++) { for (let i = 0; i < w; i++) P(y, X + i, j, sten[i / w < 0.3 ? 2 : i / w < 0.62 ? 3 : 4]); for (let i = (r % 2) * 5 + 3; i < w; i += 10) { R(y, X + i, j, 1, Math.min(5, y1 - j), sten[i / w < 0.3 ? 2 : i / w < 0.62 ? 3 : 4]); if (i / w < 0.5 && i + 1 < w) P(y, X + i + 1, j + 1, sten[0]); } }
    // fönster med varmt ljus i välvda nischer
    for (const fx of v === 0 ? [40, 82] : [48 + v, 74 - v]) { ell(y, fx + 3, y0 + 7, 5, 5, '#282c50'); R(y, fx - 2, y0 + 7, 10, 8, '#282c50'); ell(y, fx + 3, y0 + 7.5, 3.4, 3.6, '#f8c040'); R(y, fx, y0 + 7, 6, 7, '#f8c040'); R(y, fx, y0 + 11, 6, 3, '#e08028'); R(y, fx + 3, y0 + 4, 1, 10, '#6a3018'); R(y, fx, y0 + 9, 6, 1, '#6a3018'); R(y, fx - 3, y0 + 14, 12, 1, sten[0]); }
  }
  // porten
  ell(y, 64, 103, 8, 7, '#282c50'); R(y, 56, 103, 16, 11, '#282c50'); ell(y, 64, 103, 6, 5.4, '#6a3018'); R(y, 58, 103, 12, 11, '#6a3018'); for (const i of [61, 64, 67]) R(y, i, 98, 1, 16, '#4a2010'); R(y, 58, 104, 12, 1, '#a05828'); P(y, 67, 108, '#f8c040');
  // trägolven: planka, framkant och stöttor
  for (let v = 1; v < 4; v++) { const [a, b] = TO_KANT[v], Y = TO_V[v]; R(y, a, Y, b - a, 1, '#f0b060'); R(y, a, Y + 1, b - a, 2, '#b06830'); R(y, a, Y + 3, b - a, 1, '#5c2c1c'); for (let i = a + 6; i < b; i += 9) R(y, i, Y + 1, 1, 2, '#74381c'); for (const [q, s] of [[a + 3, 1], [b - 4, -1]]) for (let i = 0; i < 6; i++) R(y, q + s * i, Y + 4 + i, 1, 2, '#74381c'); }
  for (const [q, v] of [[24, 1], [36, 2], [88, 3], [102, 1]]) for (let i = 0; i < 4; i++) { const h = 3 + Math.floor(hash(i, q) * 6); R(y, q + i * 2, TO_V[v] + 4, 1, h, '#1c8050'); P(y, q + i * 2, TO_V[v] + 3 + h, '#50d070'); }
  // klockstapeln: två stolpar och ett halmtak
  for (const px of [50, 76]) cyl(y, px, 24, 3, 18, '#9a5a2c');
  for (let j = 0; j < 9; j++) { const w = 7 + j * 2; R(y, 64.5 - w, 15 + j, w * 2, 1, j > 7 ? '#8a5020' : j % 3 === 2 ? '#c88830' : '#f0c050'); R(y, 64 + Math.round(w * 0.3), 15 + j, w - Math.round(w * 0.3), 1, j > 7 ? '#5c2c1c' : '#b87028'); }
  R(y, 62, 13, 5, 2, '#f8e080'); R(y, 53, 25, 23, 1, '#74381c');
  // marken
  R(y, 0, 114, W, 10, '#3a2030'); R(y, 0, 114, W, 2, '#50d070'); R(y, 0, 116, W, 1, '#1c8050'); for (let i = 0; i < W; i += 4) R(y, i + (i % 3), 117, 2, 1, '#1c8050'); for (const i of [9, 34, 57, 83, 112]) { R(y, i, 120, 5, 1, '#5c3848'); }
  T(y, $t('REKORD'), W - 3 - TW($t('REKORD')), 2, '#f05858'); T(y, '7650', W - 3 - TW('7650'), 9, '#f0f0f0');
}
const TO_LIAN = [100, 29, 94];
// apans väg: [slut, typ, våning, från, till]
const TO_VAG = [[1.8, 's', 0, 12, 100], [2.55, 'k', 0], [4.05, 's', 1, 100, 29], [4.8, 'k', 1], [6.15, 's', 2, 29, 94], [6.9, 'k', 2], [7.3, 's', 3, 94, 82], [8.2, 'ring'], [8.8, 's', 3, 82, 36], [9.7, 'lina'], [10, 'land']];
const TO_DJUR = [[0, 58], [1, 66], [2, 63]], TO_SKJUT = [0.94, 3.27, 5.36];
function toLage(tt) {
  let a = 0, i = 0; while (tt >= TO_VAG[i][0] && i < TO_VAG.length - 1) a = TO_VAG[i++][0];
  const s = TO_VAG[i], p = (tt - a) / (s[0] - a);
  if (s[1] === 's') { let h = 0; for (const d of TO_SKJUT) { const q = (tt - d) / 0.32; if (Math.abs(q) < 1) h = (1 - q * q) * 13; } return { X: s[3] + (s[4] - s[3]) * p, Y: TO_V[s[2]] - h, v: s[4] < s[3], b: h ? 'hopp' : 'spring' }; }
  if (s[1] === 'k') return { X: TO_LIAN[s[2]], Y: TO_V[s[2]] + (TO_V[s[2] + 1] - TO_V[s[2]]) * p, b: 'klattra' };
  if (s[1] === 'ring') return { X: 82 - Math.sin(p * Math.PI) * 5, Y: 42 - Math.sin(p * Math.PI) * 5, v: true, b: 'hopp' };
  if (s[1] === 'lina') { const q = p * p * 0.5 + p * 0.5; return { X: 36 - q * 24, Y: 50 + q * 64, b: 'lina' }; }
  return { X: 12, Y: 114, b: 'spring', still: true };
}
function donkey(x, t) {
  const W = 128, tt = mod(t, TO_P);
  x.drawImage(fast('to-bak', W, 124, toTorn), 0, 0);
  // eldflugor
  for (let i = 0; i < 7; i++) { const a = tt / TO_P * PI2 * (1 + (i % 2)) + i * 2; if (Math.floor(tt * 3 + i * 1.7) % 4) P(x, (i % 2 ? 112 : 14) + Math.cos(a) * 9, 96 - i * 6 + Math.sin(a * 2) * 4, '#d8f870'); }
  // lianer som vajar lite när apan klättrar i dem
  const L = toLage(tt);
  TO_LIAN.forEach((lx, v) => { const y0 = TO_V[v + 1] - 2, y1 = TO_V[v] - 1, hang = L.b === 'klattra' && L.X === lx; for (let j = y0; j < y1; j++) { const d = hang ? 0 : Math.round(Math.sin(tt / TO_P * PI2 * 4 + j / 7) * 0.7 * ((j - y0) / 24)); R(x, lx + d, j, 2, 1, (j >> 1) % 2 ? '#50d070' : '#1c8050'); if ((j - y0) % 6 === 3) R(x, lx + d + (j % 4 < 2 ? -2 : 2), j, 2, 1, '#50d070'); } });
  // linan till marken
  lin(x, 36, 27, 6, 107, 1, '#c8a878'); R(x, 5, 105, 2, 9, '#9a5a2c'); lin(x, 36, 27, 50, 26, 1, '#c8a878');
  // klockan svänger när apan slår i den
  const kr = tt > 7.75 ? Math.exp(-(tt - 7.75) * 1.4) : 0, sv = Math.round(Math.sin((tt - 7.75) * 11) * 3 * kr);
  x.drawImage(figur('to-klocka', 14, 15, (y) => { R(y, 6, 1, 2, 2, '#a06018'); ell(y, 7, 6.5, 4, 4.5, '#f0b030'); R(y, 3, 6, 8, 4, '#f0b030'); R(y, 2, 10, 10, 2, '#c07820'); R(y, 4, 4, 2, 6, '#fff0a0'); R(y, 9, 4, 2, 6, '#c07820'); R(y, 6, 12, 2, 2, '#804018'); }), 57 + sv, 26);
  if (kr > 0.15) for (let i = 0; i < 8; i++) { const a = i * PI2 / 8 + 0.2, r = 13 + mod((tt - 7.75) * 14, 8); P(x, 64 + Math.cos(a) * r, 33 + Math.sin(a) * r * 0.8, '#f8e060'); R(x, 64 + Math.cos(a) * (r + 2), 33 + Math.sin(a) * (r + 2) * 0.8, 1, 1, '#fff8c0'); }
  // bananerna plockas när apan passerar, och kommer tillbaka när den ringt i klockan
  let poang = 300; const TB = TO_BANAN.map(([v, bx]) => { const s = TO_VAG.find((q) => q[1] === 's' && q[2] === v), i = TO_VAG.indexOf(s), a = i ? TO_VAG[i - 1][0] : 0; return a + (s[0] - a) * ((bx - s[3]) / (s[4] - s[3])); });
  TO_BANAN.forEach(([v, bx], i) => {
    const d = tt - TB[i], Y = TO_V[v] - 11 + Math.round(Math.sin(tt / TO_P * PI2 * 5 + i));
    if (d > 0) poang += 100;
    if (d > 0 && tt < 9.3 + i * 0.08) { if (d < 0.5) T(x, '100', bx - 5, Y - 4 - d * 12, '#f8f8f8'); return; }
    spr(x, TO_BANANBILD, bx - 3, Y, { k: '#6a3018', y: '#c88818', Y: '#f8d838', H: '#fff8b0' });
  });
  // tre djur att hoppa över: groda, igelkott och skalbagge
  TO_DJUR.forEach(([v, dx], i) => {
    const f = Math.floor(tt * 4 + i) % 2, Y = TO_V[v];
    if (i === 0) spr(x, f ? ['..W....W..', '.gKg..gKg.', '.gGGGGGGg.', 'gGHGGGGGGg', 'gGLLLLLLGg', '.gg.gg.gg.'] : ['..W....W..', '.gKg..gKg.', 'gGGGGGGGGg', 'gGHGGGGGGg', 'gLLLLLLLLg', 'gg..gg..gg'], dx - 5, Y - 6, { W: '#f8f8f8', K: '#101820', g: '#1c8050', G: '#40c058', H: '#b0f080', L: '#e0f0a0' });
    else if (i === 1) spr(x, [f ? '..n.n.n...' : '...n.n.n..', '.nNnNnNn..', 'nNNnNnNNnS', 'NnNNNNNSKS', 'NNNNNNSSSk', f ? '.S..S..S..' : '..S..S.S..'], dx - 5, Y - 6, { n: '#e8c890', N: '#885830', S: '#ffd8a0', K: '#201018', k: '#201018' }, true);
    else spr(x, [f ? 'h........h' : '.h......h.', '..hrrrrh..', '.rRHrRRRr.', 'rRRKrRKRRr', 'rRRRrRRRRr', f ? '.k..kk..k.' : 'k..k..k..k'], dx - 5, Y - 6, { h: '#c8a0f0', r: '#701890', R: '#b050e0', H: '#f0c0ff', K: '#381050', k: '#c8a0f0' });
  });
  // apan
  if (L.b !== 'lina' && L.b !== 'klattra') { const g = TO_V.find((q, i) => q >= L.Y - 1 && (i === 3 || TO_V[i + 1] < L.Y - 1)); if (g) R(x, L.X - 4, g, 9, 1, '#5c2c1c'); }
  if (L.b === 'klattra') x.drawImage(toApa('klattra', Math.floor(L.Y / 4) % 2), Math.round(L.X) - 11, Math.round(L.Y) - 23);
  else if (L.b === 'lina') x.drawImage(toApa('lina', 0), Math.round(L.X) - 12, Math.round(L.Y) - 25);
  else { const c = toApa(L.b, L.b === 'hopp' ? 0 : L.still ? 0 : Math.floor(tt * 14) % 6), Y = Math.round(L.Y) - 23; if (L.v) speglad(x, c, L.X - 12, Y); else x.drawImage(c, Math.round(L.X) - 12, Y); }
  spr(x, TO_BANANBILD, 3, 3, { k: '#6a3018', y: '#c88818', Y: '#f8d838', H: '#fff8b0' }); T(x, String(poang).padStart(6, '0'), 12, 4, '#f0f0f0');
}

// ---------- 1986 KID KOSMO I MIRAKELLANDET ----------
// Kosmo är ett rymdbarn med glaskupol på huvudet. Han springer genom ett land av jätteblommor och svävande öar, studsar
// på geléblommor och fångar stjärnor. Åttabitarsfärger: få toner, klara ytor.
const KK_V = 256, KK_P = 8, KK_M = 74, KK_AX = 36;
const KK_STUDS = [[70, 118, 40], [170, 222, 24]], KK_STJARNOR = [[82, 34], [94, 44], [106, 34], [20, 14], [32, 14], [184, 30], [196, 34], [208, 28]];
const KK_ST = ['...Y...', '...YH..', 'YYYYHHH', '.YYYYH.', '.YYYYY.', '.YY.YY.', '.Y...Y.'];
const KK_SP = { Y: '#f8c020', H: '#fff8a0' };
function kkKosmo(namn, b) {
  return figur('kk-' + namn + b, 24, 30, (y) => {
    const h = namn === 'luft', a = (b / 6) * PI2, s = Math.sin(a), c = Math.cos(a), g = h ? 1 : Math.round(Math.abs(c) * 1.5), DR = '#f07828', DM = '#b84818', ST = '#f8f0e0';
    // bakre ben och arm
    if (h) { lin(y, 9, 22, 5, 25, 3, DM); R(y, 3, 24, 4, 3, '#a8a0c0'); } else { lin(y, 11, 22 - g, 11 - s * 5, 26 - Math.max(0, c) * 3, 3, DM); R(y, 9 - s * 5, 26 - Math.max(0, c) * 3, 5, 3, '#a8a0c0'); }
    lin(y, 12, 18 - g, h ? 17 : 12 + s * 5, h ? 14 : 21 - g, 2, DM);
    // tub på ryggen, kropp med bälte
    R(y, 5, 16 - g, 4, 6, '#58c0c8'); R(y, 5, 16 - g, 1, 6, '#c0f8f0'); R(y, 5, 21 - g, 4, 1, '#287890');
    ell(y, 11.5, 19 - g, 4.5, 4.6, DR); R(y, 8, 16 - g, 2, 5, '#ffb868'); R(y, 8, 21 - g, 8, 1, ST); R(y, 13, 18 - g, 2, 2, '#f8e060');
    if (h) { lin(y, 13, 22, 17, 23, 3, DR); R(y, 17, 21, 3, 4, ST); lin(y, 10, 18, 5, 14, 2, '#ffb868'); R(y, 3, 12, 3, 3, ST); }
    else { lin(y, 12, 22 - g, 12 + s * 5, 26 - Math.max(0, -c) * 3, 3, DR); R(y, 10 + s * 5, 26 - Math.max(0, -c) * 3, 6, 3, ST); lin(y, 11, 18 - g, 11 - s * 5, 21 - g, 2, '#ffb868'); R(y, 10 - s * 5, 21 - g, 3, 3, ST); }
    // glaskupolen med ansikte, lugg och stjärnantenn
    R(y, 6, 14 - g, 12, 2, ST);
    ell(y, 12, 9 - g, 8, 7, '#98e0f0'); ell(y, 12.5, 9.5 - g, 6.6, 5.8, '#4878b8'); ell(y, 13.5, 10.5 - g, 5, 4.6, '#ffc898');
    ell(y, 10.5, 7 - g, 5, 3, '#6a2868'); R(y, 7, 8 - g, 3, 4, '#6a2868'); R(y, 14, 6 - g, 3, 2, '#6a2868');
    R(y, 13, 9 - g, 2, 3, '#201838'); R(y, 17, 9 - g, 1, 3, '#201838'); P(y, 13, 9 - g, '#ffffff'); P(y, 12, 12 - g, '#f08878'); R(y, 15, 13 - g, 2, 1, '#a03838');
    R(y, 6, 5 - g, 1, 4, '#ffffff'); R(y, 7, 4 - g, 2, 1, '#ffffff');
    R(y, 11, 1, 1, Math.max(1, 2 - g), '#c0f8f0');
  });
}
function kkBlomma(y, X, Y, h, r, f, mitt) {
  const s = ramp('#38a868'); R(y, X - 1, Y - h, 1, h, s.hi); R(y, X, Y - h, 1, h, s.base); R(y, X + 1, Y - h, 1, h, s.dk);
  for (const q of [-1, 1]) { ell(y, X + q * 5, Y - h * 0.35, 5, 2.4, s.base); ell(y, X + q * 5, Y - h * 0.35 - 1, 4, 1, s.hi); }
  for (let k = 0; k < 6; k++) { const a = k * PI2 / 6 + 0.3; klot(y, X + Math.cos(a) * r * 0.72, Y - h + Math.sin(a) * r * 0.72, r * 0.48, r * 0.48, f, false); }
  klot(y, X, Y - h, r * 0.42, r * 0.42, mitt);
}
function kidKosmo(x, t) {
  const W = 128, H = 96, tt = mod(t, KK_P), cam = tt * 32;
  const lager = (c, w, k, Y = 0) => { const o = Math.round(mod(cam * k, w)); for (let X = -o; X < W; X += w) x.drawImage(c, X, Y); };
  // himlen med en stor ringplanet
  x.drawImage(fast('kk-himmel', W, H, (y) => {
    toning(y, 0, 0, W, 72, ['#3858c8', '#5890e8', '#80c8f0', '#c8f0e8', '#fff0c8']);
    for (let i = 0; i < 12; i++) P(y, hash(i, 1) * W, hash(i, 2) * 24, '#d8f0ff');
    klot(y, 98, 24, 13, 13, '#f0a0b0', false); for (const [j, w] of [[-5, 10], [1, 12], [6, 9]]) R(y, 98 - w, 24 + j, w * 1.4, 1, '#f8c8c0');
    for (let a = 0; a < 90; a++) { const v = (a / 90) * PI2, X = 98 + Math.cos(v) * 21, Y = 24 + Math.sin(v) * 5 - Math.cos(v) * 4; if (Math.sin(v) > -0.1 || Math.abs(Math.cos(v)) > 0.62) R(y, X, Y, 2, 1, a % 90 < 24 ? '#ffe8a8' : '#e8b070'); }
    klot(y, 70, 12, 3, 3, '#c0d8f8', false);
  }), 0, 0);
  // svävande öar långt bort (64 punkter per varv)
  lager(fast('kk-oar', 64, 70, (y) => {
    for (const [X, Y, w, f] of [[20, 40, 12, '#8878d0'], [48, 26, 8, '#9888d8']]) { const r = ramp(f); for (let j = 0; j < w; j++) { const b = Math.round(w * Math.sqrt(1 - (j / w) ** 1.4)); R(y, X - b, Y + j, b * 2, 1, r.base); R(y, X + Math.round(b * 0.3), Y + j, b - Math.round(b * 0.3), 1, r.lo); if (j % 4 === 1) R(y, X - b + 1, Y + j, Math.round(b * 0.7), 1, r.hi); } ell(y, X, Y, w + 1, 2.4, '#78d0a8'); ell(y, X - 2, Y - 1, w - 3, 1.2, '#b8f0b8'); for (const [q, z] of [[-4, 5], [2, 7]]) { for (let j = 0; j < z; j++) { const b = Math.min(2, j / 2); R(y, X + q - b, Y - z + j - 1, b * 2 + 1, 1, '#c8f0f8'); P(y, X + q + b, Y - z + j - 1, '#70a8e0'); } } }
  }), 64, 0.25);
  // jätteblommor och rundade kullar (128 per varv)
  lager(fast('kk-kullar', 128, KK_M, (y) => {
    for (let i = 0; i < 128; i++) { const h = 15 + Math.round(Math.sin(i / 128 * PI2) * 5 + Math.sin(i / 128 * PI2 * 3) * 3); R(y, i, KK_M - h, 1, h, '#48a898'); R(y, i, KK_M - h, 1, 2, '#88d8b0'); if (mod(i, 32) > 18) R(y, i, KK_M - h + 6, 1, h, '#388890'); }
    kkBlomma(y, 22, KK_M, 30, 10, '#e870a8', '#f8d050'); kkBlomma(y, 62, KK_M, 20, 8, '#f8a048', '#8a4890'); kkBlomma(y, 102, KK_M, 36, 11, '#a878e8', '#f8e078');
  }), 128, 0.5);
  // marken: böljande torv med lila jord, ädelstenar och små lyktor
  lager(fast('kk-mark', 256, H - KK_M + 14, (y) => {
    const G = 14; R(y, 0, G, 256, 22, '#6a3a80');
    for (let i = 0; i < 256; i += 32) { const X = i + 4; ell(y, X + 10, G + 13, 9, 4, '#84509a'); ell(y, X + 9, G + 12, 7, 2, '#a068b0'); ell(y, X + 26, G + 18, 6, 2.6, '#84509a'); }
    R(y, 0, H - KK_M + 13, 256, 1, '#40205a');
    for (let i = 0; i < 256; i++) { const b = 4 + Math.round(Math.abs(Math.sin(i / 256 * PI2 * 8)) * 3); R(y, i, G, 1, b, '#30b070'); R(y, i, G + b, 1, 1, '#187060'); R(y, i, G, 1, 2, '#90f090'); }
    for (const [X, f] of [[24, '#58d8f0'], [88, '#f8e060'], [152, '#f078b0'], [216, '#58d8f0']]) { const r = ramp(f); for (let j = 0; j < 6; j++) { const b = j < 3 ? j + 1 : 6 - j; R(y, X - b, G + 12 + j, b * 2, 1, j < 3 ? r.hi : r.lo); } P(y, X - 1, G + 13, '#ffffff'); }
    for (const X of [8, 48, 134, 240]) { R(y, X, G - 6, 1, 6, '#187060'); ell(y, X + 0.5, G - 7, 2.6, 2.6, '#fff0a0'); P(y, X, G - 8, '#ffffff'); P(y, X + 1, G - 6, '#f8b048'); }
    for (let X = 14; X < 256; X += 22) { R(y, X, G - 2, 1, 2, '#30b070'); R(y, X + 2, G - 3, 1, 3, '#90f090'); R(y, X + 4, G - 2, 1, 2, '#30b070'); }
  }), 256, 1, KK_M - 14);
  const fas = mod(cam + KK_AX, KK_V), rel = (wx, m = 128) => mod(wx - fas + m, KK_V) - m;
  let hojd = 0, luft = false; for (const [a, b, h] of KK_STUDS) if (fas > a && fas < b) { const p = (fas - a) / (b - a); hojd = Math.sin(p * Math.PI) * h; luft = true; }
  // geléblommor som trycks ihop när Kosmo studsar
  for (const wx of [KK_STUDS[0][0], KK_STUDS[1][0]]) {
    const r = rel(wx), X = KK_AX + r; if (X < -16 || X > W + 16) continue;
    const kl = r > -20 && r < 8 ? (r > 0 ? 3 : Math.round(Math.sin(r * 0.6) * 2 * (1 + r / 20))) : Math.round(Math.sin(tt * PI2 * 1.5) * 0.6), hh = 8 - kl;
    R(x, X - 2, KK_M - 3, 4, 3, '#187060'); klot(x, X, KK_M - 1, 11 + kl, hh, '#f05890'); R(x, X - 11 - kl, KK_M, 24 + kl * 2, 1, '#30b070'); for (const q of [-6, 0, 5]) ell(x, X + q, KK_M - hh + 4 - (q ? 0 : 1), 1.8, 1.4, '#ffc0d8');
  }
  // en snäll robotsnigel
  { const X = Math.round(KK_AX + rel(196, 100)); if (X > -20 && X < W + 4) { const f = Math.floor(tt * 4) % 2; x.drawImage(figur('kk-snigel' + f, 22, 17, (y) => { ell(y, 9, 14, 8 + f, 2.4, '#b8c0d8'); lin(y, 4, 13, 3 - f, 6, 2, '#b8c0d8'); R(y, 1 - f + 1, 4, 3, 3, '#ffffff'); P(y, 2, 5, '#201838'); klot(y, 12, 8, 6.4, 6.4, '#48a0d8'); ell(y, 12.5, 8.5, 3, 3, '#285890'); ell(y, 12, 8, 1.6, 1.6, '#c0f0ff'); }), X - 11, KK_M - 16); } }
  // stjärnorna; de blir gnistor när de fångas
  let fangade = 0;
  KK_STJARNOR.forEach(([wx, h], i) => {
    const r = rel(wx, 60), X = KK_AX + r, Y = KK_M - h - 4 + Math.round(Math.sin(tt * PI2 * 0.75 + i)); if (fas > wx) fangade++;
    if (r > 2) { if (X < W + 6) spr(x, KK_ST, X - 3, Y - 3, KK_SP); } else if (r > -14) for (let q = 0; q < 6; q++) { const a = q * PI2 / 6; P(x, X + Math.cos(a) * (4 - r * 0.7), Y + Math.sin(a) * (4 - r * 0.7), q % 2 ? '#ffffff' : '#f8e060'); }
  });
  // Kosmo med skugga
  const sk = Math.max(3, 7 - hojd / 9); R(x, KK_AX - sk, KK_M, sk * 2, 1, '#187060');
  x.drawImage(kkKosmo(luft ? 'luft' : 'spring', luft ? 0 : Math.floor(tt * 12) % 6), KK_AX - 12, KK_M - 29 - Math.round(hojd));
  spr(x, KK_ST, KK_AX - 4, KK_M - 34 - Math.round(hojd) + (luft ? 1 : 0), KK_SP);
  // förgrund: mjuka blad i underkanten
  lager(fast('kk-fram', 128, 12, (y) => { for (const [X, f] of [[14, '#187060'], [26, '#208868'], [84, '#187060']]) for (const q of [-2, -1, 0, 1, 2]) lin(y, X, 12, X + q * 5, 3 + Math.abs(q) * 2, 2, f); }), 128, 1.5, H - 12);
  spr(x, KK_ST, 4, 3, KK_SP); TK(x, String(24 + fangade), 13, 4, '#ffffff', '#283878', SMALL);
  ell(x, W - 21, 7, 5, 4.6, '#98e0f0'); ell(x, W - 20.5, 7.5, 3.6, 3.4, '#ffc898'); R(x, W - 24, 4, 6, 2, '#6a2868'); P(x, W - 21, 7, '#201838'); P(x, W - 19, 7, '#201838'); TK(x, '×3', W - 13, 4, '#ffffff', '#283878', SMALL);
}

export const GLIMTAR = [
  { id: 'invaders', titel: $t('RYMDANFALL'), ar: 1980, studio: $t('ARCADIA'), w: 128, h: 128, rita: invaders },
  { id: 'donkey', titel: $t('APTORNET'), ar: 1981, studio: $t('SVAMPSTUDION'), w: 128, h: 124, rita: donkey },
  { id: 'alexkidz', titel: $t('KID KOSMO I MIRAKELLANDET'), ar: 1986, studio: $t('TORA'), w: 128, h: 96, rita: kidKosmo },
];
