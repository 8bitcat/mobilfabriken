// Spelglimtar för konsolläget: korta animerade klipp av kända spel (med egna parodinamn) som visas i
// reklamfilmer, på TV:n i vardagsrummet och i spelbiblioteket. Varje glimt ritar sig i sin egen
// upplösning – äldre eror i grövre pixlar – och förstoras av den som visar den (hela steg, inga suddiga pixlar).
//   GLIMTAR: [{ id, titel, ar, studio, w, h, rita(ctx, t) }]   t = sekunder
//   glimtBild(id, t) → canvas i glimtens upplösning med bildrutan för tiden t
import { SMALL, BIG, R, P, T, TW, TK, spr, tri, mod, disc, hash, toning, fast } from './pix.js';
import { $t } from '../core/i18n.js';
import { GLIMTAR as G_A } from './glimtar/a.js';
import { GLIMTAR as G_B } from './glimtar/b.js';
import { GLIMTAR as G_C } from './glimtar/c.js';
import { GLIMTAR as G_D } from './glimtar/d.js';
import { GLIMTAR as G_E } from './glimtar/e.js';
import { GLIMTAR as G_F } from './glimtar/f.js';
import { GLIMTAR as G_G } from './glimtar/g.js';
import { GLIMTAR as G_MOBIL } from './glimtar/mobil.js';

// ---------- 1982 PANG! – ert eget första spel ----------
function pang(x, t) {
  const V = '#e8f4e8';
  R(x, 0, 0, 64, 48, '#050805');
  for (let y = 2; y < 46; y += 4) R(x, 31, y, 2, 2, '#4a5a4a');
  const bx = 5 + tri(t * 0.9) * 52, by = 3 + tri(t * 1.31 + 0.3) * 41;
  const vl = Math.max(2, Math.min(37, by - 4 + Math.sin(t * 2.1) * 3)), hr = Math.max(2, Math.min(37, by - 4 - Math.sin(t * 1.7) * 4));
  R(x, 3, vl, 2, 9, V); R(x, 59, hr, 2, 9, V);
  R(x, bx, by, 2, 2, '#ffffff');
  const p = Math.floor(t / 2.25);
  T(x, String(p % 10), 23, 5, V, BIG); T(x, String((p + 3) % 10), 37, 5, V, BIG);
}

// ---------- 1982 GLUFS ----------
const PM_BLOCK = [[9, 9, 20, 10], [35, 9, 26, 10], [67, 9, 20, 10], [9, 29, 20, 13], [67, 29, 20, 13], [9, 52, 20, 10], [35, 52, 26, 10], [67, 52, 20, 10]];
function pacMunch(x, t) {
  const VAGG = '#2121de', PRICK = '#ffb8ae';
  const bak = fast('pac', 96, 72, (y) => {
    R(y, 0, 0, 96, 72, '#000000');
    const ruta = (X, Y, W, H, f) => { R(y, X + 1, Y, W - 2, 1, f); R(y, X + 1, Y + H - 1, W - 2, 1, f); R(y, X, Y + 1, 1, H - 2, f); R(y, X + W - 1, Y + 1, 1, H - 2, f); };
    ruta(1, 1, 94, 70, VAGG); ruta(3, 3, 90, 66, VAGG);
    for (const [X, Y, W, H] of PM_BLOCK) { ruta(X, Y, W, H, VAGG); if (H > 6) ruta(X + 2, Y + 2, W - 4, H - 4, VAGG); }
    // spökhuset med rosa dörr
    ruta(36, 30, 24, 11, VAGG); R(y, 45, 30, 6, 1, '#ffb8de');
    // tunnlar ut ur vänster och höger kant
    R(y, 0, 44, 4, 6, '#000000'); R(y, 92, 44, 4, 6, '#000000');
  });
  x.drawImage(bak, 0, 0);
  // prickar i gångarna (de på nedre raden äts upp bakom Pac)
  const pacX = mod(t * 26, 116) - 10;
  for (let X = 7; X < 90; X += 4) {
    P(x, X, 24, PRICK); P(x, X, 47, PRICK);
    if (X > pacX + 3 || pacX < 0) P(x, X, 47, PRICK); else R(x, X, 47, 1, 1, '#000000');
  }
  for (let Y = 7; Y < 66; Y += 4) { P(x, 6, Y, PRICK); P(x, 89, Y, PRICK); P(x, 32, Y, PRICK); P(x, 64, Y, PRICK); }
  if (Math.floor(t * 4) % 2) for (const [X, Y] of [[5, 6], [88, 6], [5, 63], [88, 63]]) R(x, X, Y, 3, 3, PRICK);
  // Pac: gul med mun som öppnas och stängs
  const mun = Math.abs(Math.sin(t * 14)) * 0.85;
  disc(x, Math.round(pacX), 47, 4, '#ffff00', (i, j) => i > 0 && Math.abs(Math.atan2(j, i)) < mun);
  // spöket efter
  const gx = Math.round(pacX - 18), gy = 47, fot = Math.floor(t * 8) % 2;
  for (let j = -4; j <= 0; j++) for (let i = -4; i <= 4; i++) if (i * i + j * j <= 18) P(x, gx + i, gy + j, '#ff0000');
  R(x, gx - 4, gy, 9, 3, '#ff0000');
  for (let i = 0; i < 9; i++) if ((i + fot) % 3 !== 0) P(x, gx - 4 + i, gy + 3, '#ff0000');
  R(x, gx - 3, gy - 3, 3, 3, '#ffffff'); R(x, gx + 1, gy - 3, 3, 3, '#ffffff'); R(x, gx - 1, gy - 2, 1, 2, '#2121de'); R(x, gx + 3, gy - 2, 1, 2, '#2121de');
}

// ---------- 1985 SUPER PIPO ----------
// Skymning över klippiga kullar: Pipo, en rund himmelsblå fågel med ett skott på huvudet, springer åt höger,
// hoppar över en skalbagge och en trädstubbe och plockar bären som hänger i bågar i luften.
const PIPO = [
  '......GG....',
  '.....GG.....',
  '...KKKKKK...',
  '..KBBBBBBK..',
  '.KBBBBBEEBK.',
  '.KBBBBBEkBOO',
  'KbBBBBBBBOOO',
  'KbBBWWWWBBK.',
  'KbBWWWWWWBK.',
  '.KbWWWWWBK..',
  '..KKKKKKK...',
];
const PIPO_BEN = [['...O...O....', '..OO..OO....'], ['....O.O.....', '...OO.OO....'], ['..O.....O...', '.OO....OO...']];
const PIPO_PAL = { K: '#1a1838', B: '#40a8f0', b: '#2070c8', W: '#f8f4e4', E: '#ffffff', k: '#101018', O: '#f8a020', G: '#58c848' };
const BAGGE = ['...KKKK...', '.KKNNNNKK.', 'KNNYNNYNNK', 'KNNNNNNNNK', 'KKKKKKKKKK'];
const BAGGE_BEN = [['.K.K..K.K.'], ['..K.KK.K..']];
const BAGGE_PAL = { K: '#1a1430', N: '#4a3aa8', Y: '#f8d838' };
const PIPO_HOPP = [[96, 128, 30], [182, 222, 26], [246, 318, 44]];
function pipo(x, t) {
  const W = 128, MARK = 72, VARLD = 384, cx = t * 42, mx = cx + 32;
  x.drawImage(fast('pipo-himmel', W, MARK, (y) => {
    toning(y, 0, 0, W, MARK, ['#22184a', '#3a2466', '#6a3482', '#b25088', '#ea8466', '#f8b878']);
    disc(y, 98, 15, 6, '#f8ecc4', (i, j) => (i - 3) * (i - 3) + (j + 2) * (j + 2) < 20);
  }), 0, 0);
  for (let i = 0; i < 16; i++) { const X = mod(hash(i, 1) * 256 - cx * 0.05, W), Y = 2 + hash(i, 2) * 30; if (Math.floor(t * 2 + i * 1.7) % 4) P(x, X, Y, '#f8f0d0'); }
  // bergskam långt bort och gröna kullar närmare, i parallax
  for (let i = 0; i < W; i++) {
    const w1 = i + cx * 0.15, h1 = 20 + Math.round(Math.sin(w1 / 21) * 5 + Math.sin(w1 / 8) * 2);
    R(x, i, MARK - h1, 1, h1, '#4a2a62');
    const w2 = i + cx * 0.45, h2 = 6 + Math.round(Math.abs(Math.sin(w2 / 26)) * 12);
    R(x, i, MARK - h2, 1, h2, '#2e6a5c'); P(x, i, MARK - h2, '#4a9a78');
  }
  // marken: gräskant och jord i skikt med småsten
  R(x, 0, MARK, W, 96 - MARK, '#7a4a2a');
  for (let j = MARK + 7; j < 96; j += 6) R(x, 0, j, W, 1, '#6a3e22');
  R(x, 0, MARK, W, 3, '#62b840'); R(x, 0, MARK + 3, W, 1, '#3c8a2c');
  for (let i = 0; i < W; i++) {
    const wx = Math.floor(i + cx);
    if (hash(wx, 1) > 0.72) P(x, i, MARK - 1, '#62b840');
    if (hash(wx, 2) > 0.8) P(x, i, MARK + 4, '#3c8a2c');
    if (hash(wx >> 2, 5) > 0.86 && (wx & 3) < 2) P(x, i, MARK + 10 + Math.floor(hash(wx >> 2, 6) * 10), '#b0845a');
  }
  const sx = (wx) => Math.round(wx - mod(cx, VARLD) + (wx < mod(cx, VARLD) - 64 ? VARLD : 0));
  const fasJ = mod(mx, VARLD);
  // en svävande stock
  const fx = sx(124);
  if (fx > -48 && fx < W) {
    R(x, fx, 30, 40, 5, '#9a6232'); R(x, fx, 30, 40, 1, '#c88a4a'); R(x, fx, 34, 40, 1, '#5a3418');
    for (let k = 6; k < 40; k += 11) R(x, fx + k, 31, 1, 3, '#7a4a24');
    R(x, fx - 2, 31, 2, 3, '#e0b070'); P(x, fx - 1, 32, '#b07a40'); R(x, fx + 40, 31, 1, 3, '#5a3418');
    R(x, fx + 14, 26, 1, 4, '#3c8a2c'); P(x, fx + 15, 25, '#62b840');
  }
  // trädstubben
  const rx = sx(272);
  if (rx > -32 && rx < W) {
    R(x, rx + 3, MARK - 22, 26, 22, '#7a4a24'); R(x, rx + 3, MARK - 22, 2, 22, '#9a6436');
    for (const k of [8, 14, 21, 26]) R(x, rx + k, MARK - 20, 1, 20, '#5a3418');
    R(x, rx, MARK - 3, 32, 3, '#7a4a24'); R(x, rx + 1, MARK - 5, 4, 2, '#7a4a24'); R(x, rx + 27, MARK - 5, 4, 2, '#7a4a24');
    for (let j = -3; j <= 3; j++) { const hw = Math.round(13 * Math.sqrt(Math.max(0, 1 - (j / 3.5) ** 2))); R(x, rx + 16 - hw, MARK - 24 + j, hw * 2, 1, '#e0b070'); }
    for (const r of [4, 9]) for (let a = 0; a < 28; a++) { const v = (a / 28) * Math.PI * 2; P(x, rx + 16 + Math.cos(v) * r, MARK - 24 + Math.sin(v) * r * 0.28, '#b07a40'); }
    R(x, rx + 3, MARK - 21, 26, 1, '#5a3418');
    R(x, rx + 22, MARK - 31, 1, 6, '#3c8a2c'); R(x, rx + 23, MARK - 32, 2, 1, '#62b840'); R(x, rx + 20, MARK - 30, 2, 1, '#62b840');
  }
  // bären hänger i bågar över hoppen och plockas när Pipo når dem
  let plockade = 0;
  for (const [a, b, h] of PIPO_HOPP) for (let k = 1; k <= 3; k++) {
    const bx = a + ((b - a) * k) / 4, by = Math.round(MARK - 9 - Math.sin((k / 4) * Math.PI) * h + Math.sin(t * 4 + k));
    if (fasJ > bx) { plockade++; continue; }
    const X = sx(bx); if (X < -4 || X > W + 4) continue;
    disc(x, X, by, 2, '#c8286a'); P(x, X - 1, by - 1, '#f888b8'); R(x, X, by - 4, 1, 2, '#3c8a2c'); P(x, X + 1, by - 4, '#62b840');
  }
  // skalbaggen som patrullerar
  const bvx = sx(200 + Math.sin(t * 0.8) * 10);
  if (bvx > -16 && bvx < W) {
    spr(x, BAGGE, bvx, MARK - 7, BAGGE_PAL); spr(x, BAGGE_BEN[Math.floor(t * 6) % 2], bvx, MARK - 2, BAGGE_PAL);
    R(x, bvx - 2, MARK - 5, 3, 3, '#1a1430'); P(x, bvx - 2, MARK - 5, '#f8f8f8'); P(x, bvx - 3, MARK - 7, '#1a1430');
  }
  // Pipo springer, hoppar och flaxar med vingen
  let hopp = 0;
  for (const [a, b, h] of PIPO_HOPP) if (fasJ > a && fasJ < b) hopp = Math.sin(((fasJ - a) / (b - a)) * Math.PI) * h;
  const my = MARK - 13 - Math.round(hopp), luft = hopp > 1;
  spr(x, PIPO, 32, my, PIPO_PAL); spr(x, PIPO_BEN[luft ? 2 : Math.floor(t * 9) % 2], 32, my + 11, PIPO_PAL);
  if (luft) { const v = Math.floor(t * 12) % 2; R(x, 30, my + 5 + v * 2, 3, 2, '#2070c8'); P(x, 29, my + 5 + v * 3, '#1a1838'); }
  T(x, $t('PIPO'), 4, 4, '#000000'); T(x, $t('PIPO'), 3, 3, '#fcfcfc');
  const antal = '×' + String(4 + plockade).padStart(2, '0');
  disc(x, 6, 14, 2, '#c8286a'); P(x, 5, 13, '#f888b8'); T(x, antal, 11, 13, '#000000'); T(x, antal, 10, 12, '#fcfcfc');
  T(x, $t('BANA 1-1'), W - 4 - TW($t('BANA 1-1')) + 1, 4, '#000000'); T(x, $t('BANA 1-1'), W - 4 - TW($t('BANA 1-1')), 3, '#fcfcfc');
}

// ---------- 1989 BLOCKFALL på fickkonsolen ----------
// Pusselspel i en rundad brunn: par av runda brickor faller, tre likadana i rad smälter bort. Kall gråmint skärm.
const BF = ['#1c2a38', '#3e5a6e', '#7ea0a8', '#c8e0d6'];
const BF_STAPEL = [[0, 1, 2, 0], [1, 0, 1], [2, 0, 2, 1], [0, 2, 0, 1], [1, 2, 0], [2, 1]];   // per kolumn, nerifrån
function bfBit(x, X, Y, typ, ljus = false) {
  const C = 6;
  R(x, X + 1, Y, C - 2, C, BF[0]); R(x, X, Y + 1, C, C - 2, BF[0]);
  if (ljus) { R(x, X + 1, Y + 1, C - 2, C - 2, BF[3]); return; }
  if (typ === 0) { R(x, X + 1, Y + 1, C - 2, C - 2, BF[1]); P(x, X + 1, Y + 1, BF[2]); }
  else if (typ === 1) { R(x, X + 1, Y + 1, C - 2, C - 2, BF[3]); R(x, X + 2, Y + 2, 2, 2, BF[0]); }
  else for (let j = 1; j < C - 1; j++) for (let i = 1; i < C - 1; i++) P(x, X + i, Y + j, (i + j) % 2 ? BF[2] : BF[1]);
}
function tetrix(x, t) {
  R(x, 0, 0, 80, 72, BF[3]);
  const FX = 6, FY = 3, C = 6, KOL = 6, RAD = 11, fas = mod(t, 5.2), LAND = 2.4, POP = 3.2, NER = 3.5;
  R(x, FX - 3, FY - 2, KOL * C + 6, RAD * C + 4, BF[1]); R(x, FX - 2, FY - 1, KOL * C + 4, RAD * C + 2, BF[0]); R(x, FX, FY, KOL * C, RAD * C, BF[3]);
  P(x, FX - 3, FY - 2, BF[3]); P(x, FX + KOL * C + 2, FY - 2, BF[3]); P(x, FX - 3, FY + RAD * C + 1, BF[3]); P(x, FX + KOL * C + 2, FY + RAD * C + 1, BF[3]);
  for (let k = 1; k < KOL; k++) for (let r = 1; r < RAD; r++) P(x, FX + k * C, FY + r * C, BF[2]);
  const ruta = (k, r) => [FX + k * C, FY + r * C], poppad = fas > POP, blink = fas > LAND && fas < POP && Math.floor(fas * 10) % 2 === 1;
  BF_STAPEL.forEach((kol, k) => kol.forEach((typ, i) => {
    const r = RAD - 1 - i, traff = r === 7 && (k === 2 || k === 3);
    if (traff && poppad) return;
    const [X, Y] = ruta(k, r); bfBit(x, X, Y, typ, traff && blink);
  }));
  // paret faller i kolumn 4: ringen nederst, den rutiga överst
  if (!poppad) {
    const steg = Math.min(7, Math.floor(fas / (LAND / 7))), [X, Y] = ruta(4, steg);
    bfBit(x, X, Y, 1, blink);
    if (steg >= 1) { const [X2, Y2] = ruta(4, steg - 1); bfBit(x, X2, Y2, 2); }
  } else { const ned = Math.min(1, (fas - POP) / (NER - POP)), [X, Y] = ruta(4, 6 + ned); bfBit(x, X, Math.round(Y), 2); }
  if (poppad && fas < POP + 0.5) { const k = (fas - POP) / 0.5; for (const kk of [2, 3, 4]) { const [X, Y] = ruta(kk, 7); for (let a = 0; a < 6; a++) P(x, X + 3 + Math.cos(a * 1.05) * k * 7, Y + 3 + Math.sin(a * 1.05) * k * 7, BF[0]); } }
  // panelen: poäng, nästa par och en nivåstapel
  const PX = 50;
  R(x, PX, 3, 27, 66, BF[1]); R(x, PX + 1, 4, 25, 64, BF[3]);
  T(x, $t('POÄNG'), PX + 3, 7, BF[0]); T(x, String(poppad ? 2190 : 2160).padStart(5, '0'), PX + 3, 15, BF[0]);
  T(x, $t('NÄSTA'), PX + 3, 27, BF[0]); R(x, PX + 6, 34, 14, 17, BF[2]); bfBit(x, PX + 10, 36, 0); bfBit(x, PX + 10, 42, 2);
  for (let i = 0; i < 5; i++) R(x, PX + 3 + i * 4, 64 - (3 + i * 2), 3, 3 + i * 2, i < 3 ? BF[0] : BF[2]);
  if (poppad && fas < POP + 1.3) { const s = $t('BLOCKFALL!'), w = TW(s); R(x, FX + 18 - w / 2 - 2, 26, w + 4, 11, BF[0]); T(x, s, FX + 18 - w / 2, 29, BF[3]); }
}

// ---------- 1991 ZIPPY IGELKOTTEN ----------
// Höstskog i fart: Zippy, en brun igelkott med röd halsduk, åker skateboard över mjuka kullar och tar äpplen.
const ZIPPY = [
  '....SsSsS.......',
  '..SsSSsSSs......',
  '.SSsSSSsSSs.....',
  'SsSSsSSSSsSFF...',
  'SSsSSSSsSSFFFF..',
  'SsSSSsSSSFFEkF..',
  'SSSsSSSSFFFFFFFN',
  '.SSSSsSSFFFFFFF.',
  '..SSSSSSFFFFFF..',
  '...RRRRRRRRR....',
  '....FFFFFFFF....',
  '....FF....FF....',
  '...kkk...kkk....',
];
const ZIPPY_PAL = { S: '#7a4a28', s: '#c88a50', F: '#f2dcb0', E: '#ffffff', k: '#201010', N: '#201010', R: '#d83030' };
function sonny(x, t) {
  const W = 128, H = 90, cx = t * 70, ZX = 40;
  const mark = (wx) => 68 + Math.round(Math.sin(wx / 37) * 5 + Math.sin(wx / 13) * 1.5);
  x.drawImage(fast('zippy-himmel', W, 56, (y) => {
    toning(y, 0, 0, W, 56, ['#7cc0ec', '#a4d4f0', '#d4e6e8', '#f4dcb8']);
    disc(y, 104, 20, 7, '#fff0c8'); disc(y, 104, 20, 5, '#fff8e0');
  }), 0, 0);
  for (let i = 0; i < W; i++) { const w = i + cx * 0.1, h = 14 + Math.round(Math.sin(w / 31) * 5 + Math.sin(w / 11) * 2); R(x, i, 50 - h, 1, h + 6, '#8a8cc0'); }
  // höstträd i mellanplanet
  const steg = 34, forsk = cx * 0.5, forsta = Math.floor(forsk / steg);
  for (let k = -1; k < 6; k++) {
    const id = forsta + k, tx = Math.round(id * steg - forsk) + 10, f = ['#e0702a', '#c83a2a', '#f0b030', '#d05828'][mod(id, 4)];
    R(x, tx - 1, 38, 2, 18, '#5a3a28'); disc(x, tx, 34, 8, f); disc(x, tx - 3, 31, 3, '#f8c860'); P(x, tx + 4, 37, '#8a3a1a');
  }
  for (let i = 0; i < W; i++) { const w = i + cx * 0.5, h = 54 + Math.round(Math.sin(w / 29) * 3); R(x, i, h, 1, H - h, '#b89a48'); P(x, i, h, '#d8b860'); }
  // marken under brädan
  for (let i = 0; i < W; i++) {
    const wx = Math.floor(i + cx), y0 = mark(wx);
    R(x, i, y0, 1, H - y0, '#8a5a30'); R(x, i, y0, 1, 2, '#d8a040'); P(x, i, y0 + 2, '#a8702e');
    if (hash(wx, 3) > 0.9) P(x, i, y0 + 6 + Math.floor(hash(wx, 4) * 12), '#6a4020');
  }
  // äpplen längs vägen
  const VARV = 420, fasV = mod(cx, VARV);
  let tagna = 0;
  for (let i = 0; i < 14; i++) {
    const wx = i * 30 + 60;
    if (wx < fasV + ZX + 2) { tagna++; continue; }
    const X = Math.round(wx - fasV), Y = mark(cx + X) - 12 - Math.round(Math.abs(Math.sin(i * 1.3)) * 5);
    if (X > W + 4) continue;
    disc(x, X, Y, 2, '#d83028'); P(x, X - 1, Y - 1, '#f87868'); P(x, X, Y - 3, '#5a3418'); P(x, X + 1, Y - 4, '#58b840');
  }
  // löv som faller
  for (let i = 0; i < 10; i++) { const lx = mod(hash(i, 7) * 200 - t * (20 + i * 3), W + 20) - 10, ly = mod(hash(i, 8) * 90 + t * (12 + i), H); R(x, lx, ly, 2, 1, i % 2 ? '#e0702a' : '#f0b030'); }
  // Zippy på brädan; ett litet hopp då och då
  const jf = mod(t, 2.3), hopp = jf < 0.6 ? Math.sin((jf / 0.6) * Math.PI) * 12 : 0, gy = mark(cx + ZX), by = gy - 1 - Math.round(hopp);
  if (hopp < 1) for (let i = 0; i < 4; i++) P(x, ZX - 11 - i * 3 - mod(t * 30, 3), gy - 1 - (i % 2), 'rgba(240,220,180,0.8)');
  R(x, ZX - 8, by - 3, 17, 2, '#d83a3a'); R(x, ZX - 10, by - 4, 2, 1, '#d83a3a'); R(x, ZX + 9, by - 4, 2, 1, '#d83a3a'); R(x, ZX - 8, by - 2, 17, 1, '#8a1a1a');
  for (const hx of [ZX - 5, ZX + 5]) { R(x, hx - 1, by - 1, 3, 2, '#303038'); P(x, hx, by - 1, '#a0a0a8'); }
  spr(x, ZIPPY, ZX - 8, by - 16, ZIPPY_PAL);
  const vift = Math.floor(t * 10) % 2;
  R(x, ZX - 12, by - 7 - vift, 4, 1, '#d83030'); R(x, ZX - 15, by - 8 + vift, 3, 1, '#d83030');
  // äppelräknaren
  disc(x, 7, 8, 3, '#d83028'); P(x, 6, 7, '#f87868'); P(x, 7, 4, '#5a3418'); P(x, 8, 3, '#58b840');
  const s = String(12 + tagna); T(x, s, 14, 6, '#ffffff', BIG); T(x, s, 13, 5, '#5a2a10', BIG);
}

// ---------- 2006 VIVA SPORT ----------
// Curling i en hall med publik: stenen glider fram över isen med två sopare bredvid och knuffar ut motståndarens sten.
function vsSten(x, cx, cy, s, handtag) {
  const rx = Math.max(2, Math.round(6 * s)), ry = Math.max(1, Math.round(3.2 * s));
  for (let j = -ry; j <= ry; j++) { const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (j / (ry + 0.4)) ** 2))); R(x, cx - w, cy + j, w * 2, 1, j < 0 ? '#b4b6be' : '#8a8c96'); }
  R(x, cx - rx, cy, rx * 2, 1, '#5a5c66');
  R(x, cx - Math.round(2 * s), cy - ry - 1, Math.max(2, Math.round(4 * s)), Math.max(1, Math.round(1.5 * s)), handtag);
}
function vsSopare(x, X, Y, k, t) {
  R(x, X - 2, Y - 9, 4, 6, '#2a9a9a'); R(x, X - 2, Y - 9, 4, 1, '#f0f0f0'); R(x, X - 2, Y - 3, 2, 3, '#202838'); R(x, X, Y - 3, 2, 3, '#202838');
  R(x, X - 1, Y - 12, 3, 3, '#e8b890'); R(x, X - 1, Y - 13, 3, 2, '#c83838'); P(x, X, Y - 14, '#f8f8f8');
  const sv = Math.round(Math.sin(t * 16 + k) * 2), bx = X + k * 4 + sv;
  for (let i = 0; i < 6; i++) P(x, X + k + (bx - X - k) * (i / 5), Y - 7 + i, '#8a5a30');
  R(x, bx - 1, Y - 1, 3, 1, '#303030');
}
function viSport(x, t) {
  const W = 160, H = 90, fas = mod(t, 6), HX = W / 2, HY = 40;
  x.drawImage(fast('viva-curling', W, H, (y) => {
    R(y, 0, 0, W, 30, '#2a3050');
    for (let j = 5; j < 25; j += 4) for (let i = (j % 8 ? 1 : 0); i < W; i += 3) { const h = hash(i, j); P(y, i, j, h > 0.66 ? '#e8a070' : h > 0.33 ? '#f0d0a0' : '#8a6a5a'); P(y, i, j + 1, h > 0.5 ? '#d84848' : '#4870d8'); }
    R(y, 0, 26, W, 4, '#e8e8f0'); for (let i = 0; i < W; i += 20) R(y, i + 2, 27, 16, 2, i % 40 ? '#3a8ad8' : '#e05050');
    for (let j = 30; j < H; j++) {
      const p = (j - 30) / (H - 30), hw = Math.round(18 + p * 70);
      R(y, 0, j, W, 1, '#b8c8d8'); R(y, HX - hw, j, hw * 2, 1, j % 3 ? '#eef4fa' : '#e6eef6'); P(y, HX - hw, j, '#7890b0'); P(y, HX + hw - 1, j, '#7890b0');
    }
    for (const [rx, ry, f] of [[22, 6, '#3a78d8'], [16, 4.4, '#eef4fa'], [10, 2.8, '#d83848'], [4, 1.2, '#eef4fa']])
      for (let j = -Math.ceil(ry); j <= Math.ceil(ry); j++) { const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (j / (ry + 0.4)) ** 2))); R(y, HX - w, HY + j, w * 2, 1, f); }
    R(y, HX - 34, 58, 68, 1, '#d83848'); R(y, HX, 32, 1, 56, 'rgba(120,144,176,0.5)');
  }), 0, 0);
  // vår sten (gult handtag) glider in och kurvar lite; motståndarens (rött) knuffas ut
  const SL = 3.2, p = Math.min(1, fas / SL), e = 1 - (1 - p) * (1 - p);
  const sy = Math.round(86 - e * 45), sxx = Math.round(HX - 2 + Math.sin(p * 2.4) * 9 * (1 - p)), s = 0.45 + ((sy - 30) / 60) * 0.9;
  const traff = Math.max(0, fas - SL * 0.93);
  if (traff < 1.6) vsSten(x, Math.round(HX + 5 + traff * 34), Math.round(HY - 1 - traff * 4), 0.6, '#d83848');
  vsSten(x, sxx, sy, s, '#f8d038');
  // soparna springer bredvid stenen tills den stannar
  if (p < 0.85) { const k = 1 - p; vsSopare(x, sxx - 10 - Math.round(k * 4), sy - 2, 1, t); vsSopare(x, sxx + 11 + Math.round(k * 4), sy - 4, -1, t); }
  // utkastaren i förgrunden, bakifrån: stickad mössa, kliver fram på ett knä
  const UX = 30, UY = 90;
  R(x, UX - 5, UY - 6, 5, 6, '#202838'); R(x, UX + 1, UY - 3, 7, 3, '#202838'); R(x, UX + 6, UY - 3, 3, 3, '#f0f0f0');
  R(x, UX - 6, UY - 17, 12, 11, '#2a9a9a'); R(x, UX - 6, UY - 13, 12, 2, '#f0f0f0');
  R(x, UX + 5, UY - 15, 9, 3, '#2a9a9a'); R(x, UX + 14, UY - 15, 2, 3, '#e8b890');
  R(x, UX - 4, UY - 23, 8, 6, '#6a3a20'); R(x, UX - 4, UY - 26, 8, 4, '#c83838'); R(x, UX - 4, UY - 24, 8, 1, '#f0f0f0'); disc(x, UX, UY - 27, 1, '#f8f8f8');
  // tavlan: gult mot rött
  R(x, W - 40, 3, 37, 13, '#101828'); R(x, W - 38, 5, 6, 4, '#f8d038'); R(x, W - 38, 10, 6, 4, '#d83848');
  const ny = fas > SL + 0.3;
  T(x, ny ? '4' : '3', W - 29, 5, '#f8f8f8'); T(x, '2', W - 29, 10, '#f8f8f8');
  for (let i = 0; i < 6; i++) R(x, W - 22 + i * 3, 6, 2, 2, i < 4 ? '#5a6a8a' : '#2a3448');
  if (ny && fas < 5.6) TK(x, '+1', HX - 6, 18, '#f8d038', '#2a3050', BIG);
}

// ---------- 2011 BLOCKRIKET ----------
const GK_HOJD = [7, 7, 6, 6, 6, 7, 8, 8, 7, 7, 7, 6, 6, 7, 7, 8, 8, 8, 7, 7];
function gruvkraft(x, t) {
  const W = 160, H = 90, B = 8, MARK = H - 20;
  const bak = fast('gruv', W, H, (y) => {
    toning(y, 0, 0, W, H, ['#6a98f0', '#86acf6', '#a6c4fa']);
    R(y, 142, 5, 14, 14, '#f8f4c0'); R(y, 144, 7, 10, 10, '#fffff0');
    for (const [cx, cy, w] of [[14, 12, 30], [70, 6, 38]]) { R(y, cx, cy, w, 5, '#ffffff'); R(y, cx + 4, cy - 3, w - 12, 3, '#ffffff'); }
    for (let k = 0; k < GK_HOJD.length; k++) {
      const hojd = GK_HOJD[k], X = k * B;
      for (let r = 0; r < hojd; r++) {
        const Y = H - (r + 1) * B, ytan = r === hojd - 1, djup = hojd - 1 - r;
        for (let j = 0; j < B; j++) for (let i = 0; i < B; i++) {
          const h = hash(X + i, Y + j);
          let f;
          if (djup >= 3) f = h < 0.2 ? '#6a6a6a' : h < 0.75 ? '#7f7f7f' : '#939393';
          else f = h < 0.25 ? '#6c4f35' : h < 0.8 ? '#866043' : '#9b7653';
          if (ytan && (j < 2 || (j < 4 && hash(X + i, 99) < 0.45))) f = h < 0.3 ? '#4f8a28' : h < 0.8 ? '#5d9b31' : '#6fb23c';
          P(y, X + i, Y + j, f);
        }
      }
    }
    // ek: stam och lövkrona
    const tx = 3 * B, tb = H - 6 * B;
    for (let r = 0; r < 3; r++) for (let j = 0; j < B; j++) for (let i = 0; i < B; i++) P(y, tx + i, tb - (r + 1) * B + j, i % 3 === 0 ? '#4e3a22' : hash(i, j + r * 9) < 0.3 ? '#5c4428' : '#6b5233');
    for (let by = 0; by < 3; by++) for (let bx = -1; bx < 2; bx++) for (let j = 0; j < B; j++) for (let i = 0; i < B; i++) {
      const h = hash(tx + bx * B + i, tb - 5 * B + by * B + j); if (h < 0.12 || (by === 0 && bx !== 0 && h < 0.5)) continue;
      P(y, tx + bx * B + i, tb - 5 * B + by * B + j, h < 0.4 ? '#2f6a20' : h < 0.85 ? '#3d7a2b' : '#4f9238');
    }
  });
  x.drawImage(bak, 0, 0);
  const mark = (k) => H - GK_HOJD[k] * B;   // markytans y i kolumn k
  // gubben (huvud, kropp, ben – 22 hög) som hackar ett stenblock
  const gx = 9 * B + 1, gy = mark(9) - 22, sving = Math.sin(t * 9);
  R(x, gx, gy, 6, 6, '#c69c6d'); R(x, gx, gy, 6, 2, '#4a3420'); P(x, gx, gy + 2, '#4a3420'); P(x, gx + 5, gy + 2, '#4a3420');
  P(x, gx + 1, gy + 3, '#ffffff'); P(x, gx + 2, gy + 3, '#4a3ec8'); P(x, gx + 3, gy + 3, '#4a3ec8'); P(x, gx + 4, gy + 3, '#ffffff'); R(x, gx + 2, gy + 5, 2, 1, '#6a4a30');
  R(x, gx, gy + 6, 6, 8, '#00a7a7'); R(x, gx, gy + 6, 6, 1, '#20c0c0'); R(x, gx - 2, gy + 6, 2, 5, '#00a7a7'); R(x, gx - 2, gy + 11, 2, 3, '#c69c6d');
  const steg = Math.floor(t * 3) % 2;
  R(x, gx, gy + 14, 3, 7, '#3c3caa'); R(x, gx + 3, gy + 14, 3, 7, steg ? '#34349a' : '#3c3caa'); R(x, gx, gy + 21, 6, 1, '#6a6a6a');
  // armen med hackan
  const ax = gx + 5, ay = gy + 7;
  for (let i = 0; i < 5; i++) R(x, ax + Math.cos(-0.4 + sving * 0.7) * i, ay + Math.sin(-0.4 + sving * 0.7) * i, 2, 2, '#c69c6d');
  const hx = ax + Math.cos(-0.4 + sving * 0.7) * 6, hy = ay + Math.sin(-0.4 + sving * 0.7) * 6;
  R(x, hx - 2, hy - 2, 6, 2, '#8ab0b8'); R(x, hx, hy, 1, 4, '#6b5233');
  // stenblocket som spricker sönder och kommer tillbaka
  const fas = mod(t, 3), sx = 10 * B, sy = mark(10);
  if (fas < 2.4) {
    for (let j = 0; j < B; j++) for (let i = 0; i < B; i++) { const h = hash(i + 500, j); P(x, sx + i, sy + j - 8, h < 0.3 ? '#6a6a6a' : '#8a8a8a'); }
    const sp = Math.floor(fas / 0.4);
    for (let k = 0; k < sp; k++) { const a = hash(k, 3) * 6, b = hash(k, 4) * 6; R(x, sx + 1 + a, sy - 7 + b, 2, 1, '#202020'); P(x, sx + 2 + a, sy - 6 + b, '#202020'); }
  } else { const s = 1 + Math.sin(t * 8) * 1; R(x, sx + 2, sy - 4 + s, 4, 4, '#8a8a8a'); R(x, sx + 2, sy - 4 + s, 4, 1, '#a0a0a0'); }
  // smygaren står och väntar
  const cx = 16 * B, cy = mark(16) - 20;
  const gron = (X, Y, w, h, s) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const v = hash(X + i + s, Y + j); P(x, X + i, Y + j, v < 0.25 ? '#0b7a09' : v < 0.7 ? '#0da70b' : '#5fd35c'); } };
  gron(cx, cy, 8, 8, 200); gron(cx + 2, cy + 8, 4, 8, 300); gron(cx, cy + 16, 8, 4, 400);
  R(x, cx + 1, cy + 2, 2, 2, '#101010'); R(x, cx + 5, cy + 2, 2, 2, '#101010'); R(x, cx + 3, cy + 4, 2, 3, '#101010'); R(x, cx + 2, cy + 5, 1, 2, '#101010'); R(x, cx + 5, cy + 5, 1, 2, '#101010');
  R(x, cx + 3, cy + 19, 2, 1, '#101010');
  if (Math.floor(t * 1.5) % 4 === 3) R(x, cx, cy, 8, 8, 'rgba(255,255,255,0.5)');
  // hjärtan och snabbmenyn längst ner
  for (let i = 0; i < 10; i++) { const X = 30 + i * 6, Y = H - 18; R(x, X, Y + 1, 5, 2, '#d01818'); R(x, X + 1, Y, 1, 1, '#d01818'); R(x, X + 3, Y, 1, 1, '#d01818'); R(x, X + 1, Y + 3, 3, 1, '#d01818'); P(x, X + 2, Y + 4, '#d01818'); P(x, X + 1, Y + 1, '#ff8080'); }
  for (let i = 0; i < 9; i++) { const X = 26 + i * 12, Y = H - 11; R(x, X, Y, 12, 11, '#3a3a3a'); R(x, X + 1, Y + 1, 10, 9, '#8b8b8b'); }
  R(x, 25 + 1 * 12, H - 12, 14, 13, '#ffffff'); R(x, 26 + 1 * 12, H - 11, 12, 11, '#8b8b8b');
  R(x, 29, H - 8, 6, 6, '#5d9b31'); R(x, 29, H - 6, 6, 4, '#866043'); R(x, 41, H - 8, 6, 6, '#7f7f7f'); R(x, 53, H - 8, 6, 6, '#6b5233');
  R(x, 66, H - 9, 1, 7, '#6b5233'); R(x, 64, H - 9, 6, 2, '#8ab0b8');
}

// ---------- 2017 BATTLE ISLAND ----------
function fortnajt(x, t) {
  const W = 160, H = 90, MARK = 70;
  toning(x, 0, 0, W, MARK, ['#3aa0f0', '#5ab4f8', '#84ccfc', '#b4e2ff']);
  for (const [cx, cy, w] of [[20, 14, 34], [104, 22, 42]]) { const X = mod(cx - t * 4, W + 60) - 30; R(x, X, cy, w, 6, '#ffffff'); R(x, X + 6, cy - 4, w - 14, 4, '#ffffff'); R(x, X, cy + 6, w, 1, '#d8eefc'); }
  // ön: kullar, träd
  R(x, 0, MARK - 10, W, 10, '#54c43c'); for (let i = 0; i < W; i += 1) R(x, i, MARK - 10 - Math.round(4 + Math.sin(i / 13) * 4), 1, 10, '#54c43c');
  for (const tx of [18, 46, 128, 148]) { R(x, tx, MARK - 20, 3, 10, '#7a4a20'); disc(x, tx + 1, MARK - 24, 7, '#2ea02a'); disc(x, tx - 1, MARK - 27, 4, '#46c03c'); }
  R(x, 0, MARK, W, H - MARK, '#3cae30'); for (let i = 0; i < W; i += 5) R(x, i + (i % 3), MARK + 3 + (i % 7), 2, 1, '#2a8c22');
  // stormen: lila vägg från vänster
  const sv = 10 + Math.sin(t * 0.7) * 3;
  for (let y = 0; y < H; y++) { const w = Math.round(sv + Math.sin(y / 6 + t * 3) * 2); R(x, 0, y, w, 1, 'rgba(140,40,220,0.55)'); P(x, w, y, '#d080ff'); }
  // stridsbussen under sin ballong
  const bx = Math.round(W + 30 - mod(t * 16 + 70, W + 80)), by = 30 + Math.round(Math.sin(t * 1.5) * 2);
  for (let j = 0; j < 16; j++) { const hw = Math.round(Math.sin((j / 16) * Math.PI * 0.95 + 0.15) * 9); for (let i = -hw; i < hw; i++) P(x, bx + 14 + i, by - 22 + j, (Math.floor((i + 20) / 3)) % 2 ? '#2a6ce0' : '#f0f4ff'); }
  R(x, bx + 8, by - 6, 1, 6, '#404040'); R(x, bx + 20, by - 6, 1, 6, '#404040');
  R(x, bx, by, 28, 10, '#2a7ae8'); R(x, bx, by, 28, 2, '#5ea4ff'); R(x, bx + 2, by + 2, 18, 4, '#cfefff'); for (let i = 0; i < 3; i++) R(x, bx + 4 + i * 6, by + 2, 1, 4, '#2a7ae8'); R(x, bx + 22, by + 2, 5, 4, '#cfefff');
  R(x, bx, by + 8, 28, 2, '#f8c000'); disc(x, bx + 6, by + 10, 2, '#202020'); disc(x, bx + 22, by + 10, 2, '#202020');
  // figuren som dansar standarddansen
  const fx = 84, fy = MARK + 8, f = Math.floor(t * 4) % 4;
  R(x, fx - 4, fy - 6, 3, 8, '#2a2a40'); R(x, fx + 1, fy - 6, 3, 8, '#2a2a40');
  if (f % 2) { R(x, fx - 6, fy - 4, 4, 3, '#2a2a40'); } else { R(x, fx + 2, fy - 4, 4, 3, '#2a2a40'); }
  R(x, fx - 5, fy - 18, 10, 12, '#f07828'); R(x, fx - 5, fy - 18, 10, 2, '#ff9a48'); R(x, fx + 4, fy - 17, 3, 8, '#4a6a30');
  disc(x, fx, fy - 23, 4, '#e8b088'); R(x, fx - 4, fy - 28, 9, 3, '#6a3818'); R(x, fx - 4, fy - 26, 2, 2, '#6a3818');
  P(x, fx - 2, fy - 23, '#202020'); P(x, fx + 2, fy - 23, '#202020'); R(x, fx - 1, fy - 20, 3, 1, '#a04030');
  const armar = [[[-9, -24], [9, -24]], [[-9, -10], [9, -10]], [[-2, -14], [2, -14]], [[-9, -24], [9, -12]]][f];
  for (const [ax, ay] of armar) { const sx = fx + Math.sign(ax) * 4, sy = fy - 16; for (let i = 0; i <= 6; i++) R(x, sx + (ax - Math.sign(ax) * 4) * i / 6, sy + (ay + 16) * i / 6, 2, 2, '#e8b088'); }
  if (mod(t, 6) > 3.5) { const s = $t('#1 SISTA KVAR'), w = TW(s, BIG); TK(x, s, W / 2 - w / 2 + 6, 6, '#ffe040', '#6a1a90', BIG); }
}

// ---------- 2026 BILTJUVEN VI ----------
function gta6(x, t) {
  const W = 192, H = 108, HOR = 62;
  const bak = fast('gta6', W, H, (y) => {
    toning(y, 0, 0, W, HOR, ['#24124a', '#4a1e6e', '#8a2c80', '#d0447e', '#f4705e', '#ffa050', '#ffd27a']);
    // solen: halv, med synthwave-ränder
    for (let j = -22; j <= 0; j++) {
      const hw = Math.round(Math.sqrt(22 * 22 - j * j)), rad = HOR + j;
      if (j > -14 && (-j) % 4 === 1 + Math.floor((14 + j) / 6)) continue;
      R(y, 128 - hw, rad, hw * 2, 1, j < -12 ? '#fff0a0' : j < -6 ? '#ffd070' : '#ffa058');
    }
    // havet och solens spegling
    toning(y, 0, HOR, W, 18, ['#3a2266', '#2a1a52', '#1c1440']);
    // skyline till vänster med neonfönster
    let bx = 0;
    for (let k = 0; bx < 92; k++) {
      const bw = 8 + Math.floor(hash(k, 1) * 10), bh = 8 + Math.floor(hash(k, 2) * 15) + (bx > 50 ? Math.floor(hash(k, 5) * 10) : 0);
      R(y, bx, HOR - bh, bw, bh, '#180c2c');
      if (hash(k, 3) > 0.6) R(y, bx + bw / 2 - 1, HOR - bh - 6, 1, 6, '#180c2c');
      for (let wy = HOR - bh + 3; wy < HOR - 2; wy += 3) for (let wx = bx + 2; wx < bx + bw - 1; wx += 2) { const h = hash(wx, wy); if (h > 0.62) P(y, wx, wy, h > 0.9 ? '#4ff0ff' : h > 0.8 ? '#ff6ad0' : '#ffd890'); }
      bx += bw + 1;
    }
    // strand och väg
    R(y, 0, 80, W, 3, '#5a3456'); R(y, 0, 83, W, 15, '#26203c'); R(y, 0, 83, W, 1, '#3c3458'); R(y, 0, 97, W, 1, '#4a3c64');
    R(y, 0, 98, W, 10, '#1a1228');
  });
  x.drawImage(bak, 0, 0);
  // solens spegling glittrar på vattnet
  for (let j = 0; j < 7; j++) { const w = 26 - j * 3 + Math.round(Math.sin(t * 3 + j) * 3), Y = HOR + 2 + j * 2; R(x, 128 - w / 2 + Math.sin(t * 2 + j) * 2, Y, w, 1, j < 3 ? '#ffb060' : '#e06a6a'); }
  // vägrenen rör sig (bilen åker åt höger)
  const v = t * 90;
  for (let i = -mod(v, 24); i < W; i += 24) R(x, i, 90, 12, 1, '#e8d890');
  for (let i = -mod(v * 0.6, 14); i < W; i += 14) { R(x, i, 79, 1, 4, '#8a6a7a'); }
  R(x, 0, 79, W, 1, '#8a6a7a');
  // palmer som siluetter i förgrunden, de svajar lite
  for (let k = 0; k < 4; k++) {
    const px = Math.round(mod(k * 70 + 40 - v * 0.9, W + 80) - 40), topp = 22 + (k % 2) * 8, sw = Math.sin(t * 1.3 + k) * 1.5;
    for (let j = 0; j < 98 - topp; j++) R(x, px + Math.round(Math.sin(j / 18) * 4 + (j / (98 - topp)) * 0) , 98 - j, j < 30 ? 3 : 2, 1, '#120a20');
    const tx = px + Math.round(Math.sin((98 - topp) / 18) * 4), ty = topp;
    for (const [dx, dy] of [[-16, 8], [-12, 3], [-5, -2], [5, -2], [12, 3], [16, 8], [-8, 10], [9, 10]]) for (let i = 0; i <= 10; i++) R(x, tx + (dx + sw) * i / 10, ty + dy * i / 10 + Math.sin(i / 10 * Math.PI) * -2 * Math.sign(dy + 1), 2, 1, '#120a20');
  }
  // cabrioleten
  const cx = 70, cy = 84, hjul = Math.floor(t * 12) % 2;
  R(x, cx + 2, cy + 2, 36, 6, '#d81e3c'); R(x, cx, cy + 4, 40, 5, '#d81e3c'); R(x, cx + 2, cy + 2, 36, 1, '#ff6a7a'); R(x, cx, cy + 8, 40, 1, '#8a0c20');
  R(x, cx + 14, cy - 1, 2, 3, '#a8e0ff'); R(x, cx + 15, cy - 2, 1, 1, '#a8e0ff');
  R(x, cx + 38, cy + 4, 2, 2, '#fff4c0'); R(x, cx, cy + 4, 1, 2, '#ff3050');
  disc(x, cx + 19, cy - 1, 2, '#2a1420'); R(x, cx + 16, cy - 1, 3, 4, '#2a1420');
  disc(x, cx + 26, cy - 1, 2, '#3a2018'); R(x, cx + 25, cy - 4, 3, 1, '#3a2018');
  for (const hx of [cx + 9, cx + 31]) { disc(x, hx, cy + 9, 3, '#101010'); P(x, hx + (hjul ? 1 : -1), cy + 9 + (hjul ? -1 : 1), '#a0a0a0'); P(x, hx, cy + 9, '#c0c0c0'); }
  // logotypen: GRAND THEFT AUTOMOBIL och ett stort VI i rosa till orange
  T(x, $t('BILTJUVEN'), 7, 8, '#120a20'); T(x, $t('BILTJUVEN'), 6, 7, '#ffffff');
  T(x, $t('DEL VI'), 7, 15, '#120a20'); T(x, $t('DEL VI'), 6, 14, '#ffffff');
  const VI = ['##.......##.####', '##.......##.####', '.##.....##...##.', '.##.....##...##.', '..##...##....##.', '..##...##....##.', '...##.##.....##.', '...##.##.....##.', '....###.....####', '....###.....####'];
  const grad = ['#ff4fa0', '#ff4fa0', '#ff5a90', '#ff6a80', '#ff7a6a', '#ff8a58', '#ff9a48', '#ffb048', '#ffc850', '#ffd860'];
  for (let j = 0; j < VI.length; j++) for (let i = 0; i < VI[j].length; i++) if (VI[j][i] === '#') { for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1]]) R(x, 6 + i * 2 + dx, 22 + j * 2 + dy, 2, 2, '#120a20'); }
  for (let j = 0; j < VI.length; j++) for (let i = 0; i < VI[j].length; i++) if (VI[j][i] === '#') R(x, 6 + i * 2, 22 + j * 2, 2, 2, grad[j]);
}

const BAS = [
  { id: 'pang', titel: $t('PANG!'), ar: 1982, studio: $t('ERT EGET'), w: 64, h: 48, rita: pang },
  { id: 'pac', titel: $t('GLUFS'), ar: 1982, studio: $t('MIRAI'), w: 96, h: 72, rita: pacMunch },
  { id: 'marco', titel: $t('SUPER PIPO'), ar: 1985, studio: $t('SVAMPSTUDION'), w: 128, h: 96, rita: pipo },
  { id: 'tetrix', titel: $t('BLOCKFALL'), ar: 1989, studio: $t('SOYUZ SOFT'), w: 80, h: 72, rita: tetrix },
  { id: 'sonny', titel: $t('ZIPPY IGELKOTTEN'), ar: 1991, studio: $t('BLUE DASH'), w: 128, h: 90, rita: sonny },
  { id: 'visport', titel: $t('VIVA SPORT'), ar: 2006, studio: $t('SVAMPSTUDION'), w: 160, h: 90, rita: viSport },
  { id: 'gruvkraft', titel: $t('BLOCKRIKET'), ar: 2011, studio: $t('BLOCKSMITH'), w: 160, h: 90, rita: gruvkraft },
  { id: 'fortnajt', titel: $t('BATTLE ISLAND'), ar: 2017, studio: $t('TITAN'), w: 160, h: 90, rita: fortnajt },
  { id: 'gta6', titel: $t('BILTJUVEN VI'), ar: 2026, studio: $t('ASFALT'), w: 192, h: 108, rita: gta6 },
];
export const GLIMTAR = [...BAS, ...G_A, ...G_B, ...G_C, ...G_D, ...G_E, ...G_F, ...G_G, ...G_MOBIL];
export const GLIMT = Object.fromEntries(GLIMTAR.map((g) => [g.id, g]));

const duk = new Map();
export function glimtBild(id, t) {
  const g = GLIMT[id]; if (!g) return null;
  let c = duk.get(id);
  if (!c) { c = document.createElement('canvas'); c.width = g.w; c.height = g.h; duk.set(id, c); }
  const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
  g.rita(x, t);
  return c;
}
