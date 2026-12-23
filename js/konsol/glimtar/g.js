// Spelglimtar för konsolkapitel 2 (js/data/konsolkap2.js): bolagets egna PANG! 50 ÅR och DRÖMSPELET.
import { BIG, R, P, T, TW, TK, spr, tri, mod, disc, hash, toning, fast } from '../pix.js';
import { $t } from '../../core/i18n.js';

const W = 192, H = 108;

// ---------- 2032 PANG! 50 ÅR ----------
// Det allra första spelet i festkostym: samma boll och samma två racketar, men banan ligger på en scen
// med publik, bollen lämnar ett färgspår och varje träff kastar upp konfetti.
const KONF = ['#ff6a5a', '#ffd040', '#5ad8a0', '#58b8ff', '#f49ad0'];
function pang50(x, t) {
  x.drawImage(fast('pang50', W, H, (y) => {
    toning(y, 0, 0, W, 84, ['#2a1840', '#4a2458', '#7a3460', '#b0525a']);
    // girlander med lampor
    for (let i = 0; i < W; i++) { const s = Math.round(8 + Math.sin(((i % 48) / 48) * Math.PI) * 7); P(y, i, s, '#2a1420'); if (i % 8 === 4) { R(y, i - 1, s + 1, 3, 3, KONF[(i >> 3) % 5]); P(y, i - 1, s + 1, '#fff4d8'); } }
    // banan
    R(y, 18, 24, 156, 62, '#1c1220'); R(y, 20, 26, 152, 58, '#12241e');
    R(y, 20, 26, 152, 1, '#e8d8a8'); R(y, 20, 83, 152, 1, '#e8d8a8');
    for (let j = 29; j < 82; j += 6) R(y, 95, j, 2, 3, '#4a6a58');
    // golvet framför scenen
    R(y, 0, 86, W, 22, '#3a1c30'); R(y, 0, 86, W, 1, '#c8786a');
  }), 0, 0);
  const V = '#fff8ec';
  const pos = (s) => [27 + tri(s * 0.55) * 134, 30 + tri(s * 0.83 + 0.3) * 47];
  // färgspåret efter bollen
  for (let i = 9; i > 0; i--) { const [a, b] = pos(t - i * 0.045); R(x, a, b, 4, 4, KONF[i % 5]); if (i > 5) R(x, a, b, 4, 2, '#12241e'); }
  const [bx, by] = pos(t);
  const rack = (s) => Math.max(28, Math.min(66, s - 6));
  const vy = rack(by + Math.sin(t * 2.1) * 3), hy = rack(by - Math.sin(t * 1.7) * 3);
  R(x, 23, vy, 4, 16, '#ff8a5a'); R(x, 23, vy, 1, 16, '#ffd0a0'); R(x, 165, hy, 4, 16, '#58b8ff'); R(x, 165, hy, 1, 16, '#c0e8ff');
  R(x, bx, by, 4, 4, V);
  // konfetti från senaste träffen
  const slag = Math.floor(t * 0.55), sedan = (t * 0.55 - slag) / 0.55, kx = slag % 2 ? 164 : 27, ky = pos(slag / 0.55)[1];
  if (sedan < 1.1) for (let i = 0; i < 16; i++) {
    const v = (hash(i, slag) - 0.5) * 2.4, f = 18 + hash(i, slag + 9) * 34, X = kx + (slag % 2 ? -1 : 1) * Math.cos(v) * f * sedan, Y = ky + Math.sin(v) * f * sedan + 26 * sedan * sedan;
    if (Y > 27 && Y < 82) R(x, X, Y, 2, 2, KONF[i % 5]);
  }
  const p = Math.floor(t / 3.6);
  T(x, String(p % 10), 72, 32, V, BIG, 1); T(x, String((p + 3) % 10), 114, 32, V, BIG, 1);
  // publiken guppar i takt
  for (let i = 0; i < 17; i++) {
    const X = 2 + i * 11 + Math.round(hash(i, 3) * 3), g = Math.floor(t * 3 + hash(i) * 2) % 2, Y = 97 - g + Math.round(hash(i, 7) * 3);
    disc(x, X + 4, Y, 4, ['#2a1420', '#4a2a20', '#241830'][i % 3]); R(x, X - 1, Y + 4, 11, 14, KONF[i % 5]); R(x, X - 1, Y + 4, 11, 1, '#fff4d8');
    if (i % 4 === 1 && g) { R(x, X - 2, Y - 4, 2, 9, KONF[i % 5]); R(x, X + 9, Y - 4, 2, 9, KONF[i % 5]); }
  }
  // fallande konfetti
  for (let i = 0; i < 26; i++) { const Y = mod(hash(i, 1) * 120 + t * (9 + hash(i, 2) * 12), 116) - 6; R(x, hash(i, 4) * W + Math.sin(t * 2 + i) * 3, Y, (Math.floor(t * 5 + i) % 2) + 1, 2, KONF[i % 5]); }
  TK(x, '50', Math.round((W - TW('50', BIG, 2)) / 2), 88, '#ffd040', '#5a2418', BIG, 2);
}

// ---------- 2055 DRÖMSPELET ----------
// En jättelik himmelsval bär en liten by på ryggen genom gryningen. Barnet med röd halsduk flyger bredvid
// på en pappersdrake och fångar stjärnor.
const BARN = [
  '...HHHH...',
  '..HHHHHH..',
  '..HSSSSH..',
  '..SkSkSS..',
  'RRRSSSS...',
  '.RRRRRR...',
  '...BBBB...',
  '..BBBBBSS.',
  '..BBBB....',
  '.NN..NN...',
];
const BARN_PAL = { H: '#5a3020', S: '#f4c8a0', k: '#2a1c1e', R: '#e0483c', B: '#fff0c8', N: '#6a4030' };
const VAL_B = 104;   // halva längden avrundas av profilen nedan
function dromspelet(x, t) {
  x.drawImage(fast('drom-himmel', W, H, (y) => {
    toning(y, 0, 0, W, H, ['#2c2a5a', '#5a4488', '#a8609a', '#f09088', '#ffd098', '#fff0c8']);
    for (let i = 0; i < 44; i++) { const a = hash(i, 5) * W, b = hash(i, 6) * 40; P(y, a, b, i % 5 ? '#e8d0f0' : '#fff8ec'); if (i % 11 === 0) { P(y, a - 1, b, '#c0a0d8'); P(y, a + 1, b, '#c0a0d8'); P(y, a, b - 1, '#c0a0d8'); P(y, a, b + 1, '#c0a0d8'); } }
    disc(y, 150, 74, 15, '#ffe0a0'); disc(y, 150, 74, 12, '#fff8dc');
  }), 0, 0);
  // moln i tre lager
  const moln = (n, bredd, fart, Y, f, ljus, r) => { for (let i = 0; i < n; i++) { const X = Math.round(mod(i * bredd + hash(i, r) * 20 - t * fart, n * bredd) - 40); for (const [a, b, q] of [[0, 2, r - 2], [r, -1, r], [r * 2 + 1, 1, r - 1], [r * 3, 3, r - 3]]) { disc(x, X + a, Y + b, q, ljus); disc(x, X + a, Y + b + 2, q, f); } R(x, X - r, Y + r - 1, r * 5, 5, f); } };
  moln(6, 46, 3, 84, '#e8a0a0', '#ffd0b8', 6);
  // valen
  const vx = 22, vy = 50 + Math.round(Math.sin(t * 0.9) * 2);
  for (let i = 0; i < VAL_B; i++) {
    const u = i / VAL_B, prof = Math.sin(Math.pow(u, 0.62) * Math.PI), topp = Math.round(prof * 11), bott = Math.round(prof * 17), sv = u < 0.3 ? Math.round(Math.sin(t * 1.6 + 1) * (0.3 - u) * 14) : 0, X = vx + i, Y = vy + 8 + sv;
    R(x, X, Y - topp - 1, 1, topp + bott + 2, '#2c3a68');
    R(x, X, Y - topp, 1, topp + bott, '#4a68a8'); R(x, X, Y - topp, 1, Math.max(1, topp - 6), '#6a90cc');
    if (u > 0.3) { R(x, X, Y + bott - Math.round(bott * 0.5), 1, Math.round(bott * 0.5), i % 4 === 0 ? '#c8b8d0' : '#f0e0e0'); }
  }
  const st = Math.round(Math.sin(t * 1.6 + 1) * 4);
  for (let j = 0; j < 9; j++) { R(x, vx - 12 + j, vy + 6 + st - 9 + j, 6, 2, '#4a68a8'); R(x, vx - 12 + j, vy + 9 + st + 8 - j, 6, 2, '#3a5490'); }   // stjärtfenan
  const fe = Math.round(Math.sin(t * 1.6) * 3);
  for (let j = 0; j < 12; j++) R(x, vx + 62 - j, vy + 18 + Math.round(j * (0.8 + fe * 0.1)), 9 - Math.floor(j / 2), 2, '#3a5490');   // bröstfenan
  R(x, vx + 88, vy + 8, 4, 3, '#fff8ec'); R(x, vx + 90, vy + 8, 2, 3, '#1c2040'); R(x, vx + 86, vy + 15, 13, 1, '#2c3a68'); P(x, vx + 85, vy + 14, '#2c3a68');
  // byn på ryggen
  for (let i = 26; i < 80; i++) { const u = i / VAL_B, g = Math.round(Math.sin(Math.pow(u, 0.62) * Math.PI) * 11); R(x, vx + i, vy + 7 - g, 1, 3, '#5ab060'); P(x, vx + i, vy + 6 - g, '#98d878'); }
  const hus = (X, Y, b, h, tak) => { R(x, X, Y - h, b, h, '#fff0d0'); R(x, X + b - 2, Y - h, 2, h, '#d8b890'); for (let j = 0; j < 4; j++) R(x, X - 1 + j, Y - h - 1 - j, b + 2 - j * 2, 1, j === 3 ? '#ffb088' : tak); R(x, X + 2, Y - h + 2, 2, 2, '#ffb030'); R(x, X + b - 4, Y - 3, 2, 3, '#7a4a30'); };
  const trad = (X, Y) => { R(x, X, Y - 3, 2, 4, '#7a4a30'); disc(x, X + 1, Y - 6, 3, '#3a8a58'); disc(x, X, Y - 7, 2, '#70c070'); };
  trad(vx + 28, vy + 1); hus(vx + 33, vy - 1, 9, 7, '#d85a48'); hus(vx + 45, vy - 3, 10, 10, '#4a78b8'); trad(vx + 58, vy - 2); hus(vx + 63, vy - 1, 8, 6, '#c88830'); trad(vx + 74, vy);
  for (let i = 0; i < 4; i++) { const q = mod(t * 0.6 + i / 4, 1); R(x, vx + 50 - q * 12, vy - 19 - q * 12, 2 - Math.floor(q * 1.5), 2 - Math.floor(q * 1.5), '#fff0e0'); }   // skorstensrök
  // stjärnorna som barnet fångar
  const dx = 146, dy = 32 + Math.round(Math.sin(t * 1.3) * 5);
  for (let i = 0; i < 5; i++) { const X = Math.round(mod(i * 40 - t * 26, 200) - 4), Y = 32 + Math.round(Math.sin((t + (X - dx) / 26) * 1.3) * 5) + 3; if (X > dx + 8 || X < dx - 40) { if (X < dx) continue; R(x, X - 1, Y - 3, 3, 7, '#ffd040'); R(x, X - 3, Y - 1, 7, 3, '#ffd040'); R(x, X - 1, Y - 1, 2, 2, '#fff8dc'); } }
  // pappersdraken och barnet
  for (let j = 0; j < 7; j++) { R(x, dx - 15 + j * 2, dy + 8 + j, 32 - j * 4, 1, j < 2 ? '#fff8ec' : '#f0c8a8'); } R(x, dx - 15, dy + 7, 32, 1, '#7a4a30'); R(x, dx, dy + 8, 1, 7, '#c88868');
  for (let i = 0; i < 14; i++) P(x, dx - 15 - i, dy + 9 + Math.sin(t * 6 - i * 0.6) * 2, i % 4 < 2 ? '#e0483c' : '#fff0c8');
  spr(x, BARN, dx - 5, dy - 2, BARN_PAL);
  for (let i = 0; i < 7; i++) R(x, dx - 6 - i, dy + 2 + Math.sin(t * 7 - i * 0.8) * 1.4, 1, 2, '#e0483c');
  moln(5, 58, 14, 101, '#ffe0c8', '#fff8ec', 8);
}

export const GLIMTAR = [
  { id: 'pang50', titel: $t('PANG! 50 ÅR'), ar: 2032, studio: $t('ERT EGET'), w: W, h: H, rita: pang50 },
  { id: 'dromspelet', titel: $t('DRÖMSPELET'), ar: 2055, studio: $t('ERT EGET'), w: W, h: H, rita: dromspelet },
];
