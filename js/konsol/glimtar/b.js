// Spelglimtar, grupp B. Samma format som BAS i ../glimtar.js. Verktygen finns i ../pix.js.
// PIPO KART (1992), TORA RALLY (1995), KRASCH KOALA (1996), PIPO 64 (1996), MONSTERKOMPIS GUL (1998).
import { SMALL, BIG, R, P, T, TW, TK, spr, tri, mod, disc, hash, toning, fast } from '../pix.js';
import { $t } from '../../core/i18n.js';

// ---------- gemensamma småverktyg ----------
// fyller en polygon rad för rad med skarpa pixelkanter (platta, "lågpolygon"-ytor)
function poly(x, pts, f) {
  let y0 = Infinity, y1 = -Infinity;
  for (const [, py] of pts) { y0 = Math.min(y0, py); y1 = Math.max(y1, py); }
  x.fillStyle = f;
  for (let y = Math.ceil(y0 - 0.5); y <= Math.floor(y1 - 0.5); y++) {
    const cy = y + 0.5, xs = [];
    for (let i = 0; i < pts.length; i++) {
      const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % pts.length];
      if ((ay <= cy && by > cy) || (by <= cy && ay > cy)) xs.push(ax + ((cy - ay) / (by - ay)) * (bx - ax));
    }
    xs.sort((a, b) => a - b);
    for (let k = 0; k + 1 < xs.length; k += 2) { const a = Math.round(xs[k]), b = Math.round(xs[k + 1]); if (b > a) x.fillRect(a, y, b - a, 1); }
  }
}
// sprite (strängrader) sparad i en egen duk så att den kan skalas med drawImage
const sprDuk = (nyckel, rader, pal, spegel = false) => fast('b-' + nyckel, rader[0].length, rader.length, (y) => spr(y, rader, 0, 0, pal, spegel));
// skalad duk med fötterna mitt på (cx, fot)
function skala(x, duk, cx, fot, s) {
  const w = Math.max(1, Math.round(duk.width * s)), h = Math.max(1, Math.round(duk.height * s));
  x.drawImage(duk, Math.round(cx - w / 2), Math.round(fot - h), w, h);
}
// vänsterhalvor speglas till hela, symmetriska rader
const spegla = (halvor) => halvor.map((r) => r + [...r].reverse().join(''));
const rgb = (f) => [parseInt(f.slice(1, 3), 16), parseInt(f.slice(3, 5), 16), parseInt(f.slice(5, 7), 16)];
// text med skugga ett steg ner till höger
const TS = (x, s, X, Y, f, sk = '#000000', F = SMALL) => { T(x, s, X + 1, Y + 1, sk, F); T(x, s, X, Y, f, F); };

// ======================================================================
// ---------- 1992 PIPO KART ----------
// Mode 7: golvet räknas fram pixel för pixel med perspektiv och vridning; karten bakifrån. Ökenbana i solnedgång:
// grusväg mellan jordvallar, kaktusar vid sidan, blå ädelstenar på vägen och fartplattor med pilar.
const MK = { W: 160, H: 120, HOR: 38, F: 110, CH: 6, L: 640, PER: 8, RW: 9 };
const mkMitt = (v) => 26 * Math.sin((v / MK.L) * Math.PI * 4);                    // banans mittlinje: två kurvor per varv
const mkRikt = (v) => Math.atan(26 * ((Math.PI * 4) / MK.L) * Math.cos((v / MK.L) * Math.PI * 4));
const mkVav = (v) => 3 * Math.sin((v / MK.L) * Math.PI * 10);                      // karten slingrar och tar stenarna
const MK_ADEL = [92, 98, 104, 110, 266, 272, 278, 520, 526, 532, 538];
const MK_PANEL = [200, 460];
// färgerna i golvet (index i MK_PAL)
const MK_PAL = ['#b8784a', '#b0714a', '#b4754a', '#f8f8f8', '#101010', '#5a3418', '#8a5a30', '#e8c478', '#dcb46a', '#e2bc70', '#1c2a58', '#38d8f0', '#a8f0ff'].map(rgb);
function mkGolv(u, v, langt, pil) {
  const vv = mod(v, MK.L), d = u - mkMitt(v), ad = Math.abs(d);
  if (ad < MK.RW) {
    if (vv < 4) return (Math.floor(u) + Math.floor(vv)) & 1 ? 3 : 4;                 // mållinjen rutig
    for (const pv of MK_PANEL) if (vv >= pv && vv < pv + 8 && ad < 4) return mod(((vv - pv) / 8) * 3 + ad / 4, 1) < 0.45 ? pil : 10;   // fartplattan: pilar framåt
    if (langt) return 2;
    return (Math.floor(u * 0.5) + Math.floor(v * 0.5)) & 1 ? 0 : 1;
  }
  if (ad < MK.RW + 1.4) return Math.floor(v / 2) & 1 ? 6 : 5;                       // vall av packad jord
  if (langt) return 9;
  return (Math.floor(u / 4) + Math.floor(v / 4)) & 1 ? 7 : 8;
}
// karten bakifrån (vänsterhalvor som speglas): föraren är ett runt huvud med ett skott, halsduk, kartens bakdel
function mkKart(lut, hjul) {
  const topp = ['.............G', '............GG', '..........bbbb', '.........bBBBB', '........bBBBBB', '........bBBBBB', '........bbBBBB', '.......WWWWWWW', '......YYYTTTTT'];
  const a = hjul ? 'KKkKKK' : 'KkKKKK', b = hjul ? 'KkKKKK' : 'KKkKKK';
  const botten = ['.KKKK.TTTTTTTT', a + 'TTTTYYYY', b + 'TtttTTTT', a + 'TTEEtTTT', b + 'TTEEtTTT', a + 'tttttttt', b + '.ttttttt', '.KKKK.YYYYYYYY', '..............'];
  const skift = (s) => (lut > 0 ? '.' + s.slice(0, -1) : lut < 0 ? s.slice(1) + '.' : s);
  return [...spegla(topp).map(skift), ...spegla(botten)];
}
const MK_PIPO = { B: '#40a8f0', b: '#2070c8', G: '#58c848', W: '#f8f4e4', T: '#20a8a0', t: '#107068', Y: '#f8c820', E: '#606068', K: '#181818', k: '#686868' };
const MK_RIVAL = { ...MK_PIPO, B: '#d08838', b: '#8a5020', G: '#8a5020', T: '#9048c0', t: '#602888' };
const MK_KAKTUS = ['......GG......', '.....GGGG.....', '.....GgGG.....', '.GG..GgGG.....', 'GGGG.GgGG..GG.', 'GgGG.GgGG.GGGG', 'GgGG.GgGG.GgGG', 'GgGGGGgGG.GgGG',
  '.GGGGGgGGGGgGG', '.....GgGGGGGG.', '.....GgGG.....', ...Array(7).fill('.....GgGD.....')];
const MK_KAKTUS_PAL = { G: '#3a9a48', g: '#7ad070', D: '#246a30' };
// ädelsten som snurrar: bredden följer cos
function mkAdel(x, cx, cy, r, v) {
  const b = Math.max(0.25, Math.abs(Math.cos(v)));
  for (let j = -r; j <= r; j++) { const w = Math.round((r - Math.abs(j)) * b); R(x, cx - w, cy + j, w * 2 + 1, 1, j < 0 ? '#80e0ff' : '#30a0e0'); }
  P(x, cx, cy - r, '#e8fcff'); if (b > 0.5 && r > 2) P(x, cx - 1, cy - 1, '#e8fcff');
}
let mkBild = null;
function pipoKart(x, t) {
  const { W, H, HOR, F, CH, L, PER, RW } = MK, fas = mod(t, PER), s = (fas / PER) * L;
  // karten och kameran (kameran följer vägen och halva slingrandet)
  const th = mkRikt(s), sn = Math.sin(th), cs = Math.cos(th);
  const uk = mkMitt(s) + mkVav(s), ucb = mkMitt(s) + mkVav(s) * 0.5;
  const uc = ucb - 12 * sn, vc = s - 12 * cs;
  // himlen i solnedgång och platåberg (vrids med kameran)
  const bak = fast('b-mk-bak', 320, HOR, (y) => {
    toning(y, 0, 0, 320, HOR, ['#3a2a6a', '#7a3a7a', '#d0607a', '#f8a060', '#f8d080']);
    disc(y, 150, HOR - 8, 9, '#fff0b0');
    for (let i = 0; i < 320; i++) { const h = 5 + Math.round(Math.sin(i / 17) * 2 + Math.sin(i / 5) * 1); R(y, i, HOR - h, 1, h, '#a05868'); }
    for (let k = 0; k < 7; k++) {
      const x0 = k * 46 + Math.floor(hash(k, 7) * 18), w = 22 + Math.floor(hash(k, 8) * 20), h = 10 + Math.floor(hash(k, 9) * 12);
      poly(y, [[x0, HOR], [x0 + 4, HOR - h], [x0 + w - 4, HOR - h], [x0 + w, HOR]], '#8a4a50');
      poly(y, [[x0 + w * 0.6, HOR - h], [x0 + w - 4, HOR - h], [x0 + w, HOR], [x0 + w * 0.6 + 3, HOR]], '#6a3448');
      R(y, x0 + 4, HOR - h, w - 8, 1, '#c87a68'); for (let j = HOR - h + 4; j < HOR; j += 4) R(y, x0 + 3, j, w * 0.55, 1, '#7a4048');
    }
    R(y, 0, HOR - 1, 320, 1, '#6a3448');
  });
  const ox = Math.round(mod(th * F + 40, 320));
  x.drawImage(bak, -ox, 0); x.drawImage(bak, 320 - ox, 0);
  // golvet (Mode 7)
  if (!mkBild || mkBild.width !== W) mkBild = x.createImageData(W, H - HOR);
  const d = mkBild.data, pil = Math.floor(t * 8) % 2 ? 11 : 12;
  for (let y = HOR; y < H; y++) {
    const f = (CH * F) / (y - HOR + 0.5), langt = f > 140;
    for (let px = 0; px < W; px++) {
      const r = ((px + 0.5 - W / 2) * f) / F, c = MK_PAL[mkGolv(uc + r * cs + f * sn, vc - r * sn + f * cs, langt, pil)], i = ((y - HOR) * W + px) * 4;
      d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255;
    }
  }
  x.putImageData(mkBild, 0, HOR);
  // projektion världen → skärmen
  const proj = (u, v) => { const du = u - uc, dv = v - vc, f = du * sn + dv * cs, r = du * cs - dv * sn; return f > 1 ? { x: W / 2 + (r * F) / f, y: HOR + (CH * F) / f, s: F / f, f } : null; };
  const ritas = [];
  // kaktusar vid sidan, ädelstenar på vägen, rivalen
  for (const v0 of [60, 150, 330, 420, 590]) for (const sida of [-1, 1]) {
    const v = s - 14 + mod(v0 - (s - 14), L);
    const p = proj(mkMitt(v) + sida * (RW + 5 + (v0 % 3)), v); if (p) ritas.push({ f: p.f, rita: () => skala(x, sprDuk('mk-kaktus', MK_KAKTUS, MK_KAKTUS_PAL), p.x, p.y, (p.s * 2) / 14) });
  }
  const sv = mod(s, L);
  let tagna = 0;
  for (const mv of MK_ADEL) {
    if (mv <= sv) { tagna++; continue; }
    const p = proj(mkMitt(mv) + mkVav(mv), mv);
    if (p && p.f > 12.5) ritas.push({ f: p.f, rita: () => { const r = Math.max(1, Math.round(p.s * 0.6)); mkAdel(x, Math.round(p.x), Math.round(p.y - r - p.s * 0.3), r, t * 5 + mv); } });
  }
  const vr = s + 26 + 12 * Math.sin((fas / PER) * Math.PI * 2), ur = mkMitt(vr) + 3.5 * Math.sin((fas / PER) * Math.PI * 4 + 1);
  const pr = proj(ur, vr);
  if (pr) ritas.push({ f: pr.f, rita: () => { R(x, pr.x - pr.s * 1.4, pr.y - 1, pr.s * 2.8, Math.max(1, pr.s * 0.25), 'rgba(0,0,0,0.3)'); skala(x, sprDuk('mk-rival' + (Math.floor(t * 10) % 2), mkKart(0, Math.floor(t * 10) % 2), MK_RIVAL), pr.x, pr.y, (pr.s * 3.05) / 28); } });
  ritas.sort((a, b) => b.f - a.f).forEach((o) => o.rita());
  // fart efter fartplattorna
  const turbo = (sv > 204 && sv < 270) || (sv > 464 && sv < 530);
  if (turbo) for (let i = 0; i < 10; i++) { const fy = mod(i * 23 + t * 260, H - HOR) + HOR, fx = i % 2 ? 4 + (i * 7) % 18 : W - 6 - (i * 5) % 18; R(x, fx, fy, 1, 6, '#a8f0ff'); }
  // spelarens kart
  const pk = proj(uk, s), kurva = mkRikt(s + 30) - th, lut = kurva > 0.05 ? 1 : kurva < -0.05 ? -1 : 0, hjul = Math.floor(t * 12) % 2;
  const kx = Math.round(pk.x), ky = Math.round(pk.y) + (Math.floor(t * 9) % 4 === 0 ? -1 : 0);
  R(x, kx - 12, Math.round(pk.y) - 1, 24, 2, 'rgba(0,0,0,0.35)');
  spr(x, mkKart(lut, hjul), kx - 14, ky - 18, MK_PIPO);
  if (turbo) for (const s2 of [-1, 1]) { const fl = 3 + Math.floor(hash(Math.floor(t * 20), s2 + 2) * 4); R(x, kx + s2 * 5 - 1, ky - 3, 3, fl, '#38d8f0'); R(x, kx + s2 * 5, ky - 3, 1, fl + 2, '#e8fcff'); }
  // HUD: varv och tid, fartmätaren, ädelstenarna och placeringen
  const tid = fas * 3.4, sek = Math.floor(tid), hund = Math.floor((tid - sek) * 100);
  const tidS = `0'${String(sek).padStart(2, '0')}"${String(hund).padStart(2, '0')}`;
  TK(x, tidS, W - 4 - TW(tidS, SMALL), 3, '#f8f8f8', '#101010', SMALL);
  TK(x, $t('VARV 3/5'), 4, 3, '#f8f8f8', '#101010', SMALL);
  const fart = turbo ? 1 : 0.62 + 0.08 * Math.sin(t * 3);
  R(x, W / 2 - 17, 4, 34, 6, '#101018'); R(x, W / 2 - 16, 5, Math.round(32 * fart), 4, turbo ? '#38d8f0' : '#f8c820');
  for (let i = 1; i < 4; i++) P(x, W / 2 - 16 + i * 8, 9, '#101018');
  mkAdel(x, 8, H - 9, 4, 0);
  TK(x, '×' + String(2 + tagna).padStart(2, '0'), 15, H - 12, '#f8f8f8', '#101010', SMALL);
  TK(x, '2', W - 16, H - 19, '#f8d020', '#101010', BIG, 2);
}

// ---------- 1995 TORA RALLY ----------
// klassisk pseudo-3D-väg: rader i perspektiv, kurvan skjuter vägen i sidled; bilen sladdar på grus.
const SR = { W: 160, H: 120, HOR: 46, PER: 8, FART: 70, LOOP: 560 };
function srTall(y) {
  const g = '#1e6a2a', l = '#2e8a3a', m = '#164e20', b = '#5a3a1a';
  for (let j = 0; j < 5; j++) { const w = 4 + j * 3, Y = 2 + j * 6; for (let k = 0; k < 8; k++) { const hw = Math.round((w * (k + 1)) / 8); R(y, 10 - hw, Y + k, hw * 2, 1, k < 2 ? l : g); P(y, 10 - hw, Y + k, l); P(y, 10 + hw - 1, Y + k, m); } }
  R(y, 9, 34, 2, 6, b); R(y, 9, 34, 1, 6, '#7a5a2a');
}
function rallyBil(x, cx, by, a) {
  // a: −1…1 hur mycket bilens sida syns (bilen sladdar); bakdelen alltid mot kameran
  const sw = Math.round(Math.abs(a) * 16), rw = 34 - Math.round(Math.abs(a) * 6), dir = a >= 0 ? 1 : -1;
  const L = Math.round(cx - (rw + sw) / 2), xr = dir > 0 ? L : L + sw, yT = by - 19;
  const VIT = '#f0f0f4', VSK = '#c4c4d0', GLAS = '#24345a', NAVY = '#18286a', LJB = '#38a0e8', ROD = '#e02020';
  // sidan (längs bilen, stiger mot horisonten)
  for (let i = 0; i < sw; i++) {
    const X = dir > 0 ? xr + rw + i : xr - 1 - i, lyft = Math.round(i * 0.35);
    if (i < sw - 2) R(x, X, yT + 2 - lyft, 1, 4, i % 5 === 4 ? VIT : GLAS);
    R(x, X, yT + 6 - lyft, 1, 3, VIT); R(x, X, yT + 9 - lyft, 1, 1, NAVY); R(x, X, yT + 10 - lyft, 1, 1, LJB); R(x, X, yT + 11 - lyft, 1, 1, ROD);
    R(x, X, yT + 12 - lyft, 1, 3, VSK);
  }
  if (sw > 4) {
    const bak = dir > 0 ? xr + rw + 3 : xr - 4, fram = dir > 0 ? xr + rw + sw - 4 : xr - sw + 3;
    disc(x, bak, by - 3, 3, '#141418'); P(x, bak, by - 3, '#8a8a90');
    if (sw > 10) { const ly = Math.round((sw - 4) * 0.35); disc(x, fram, by - 3 - ly, 3, '#141418'); P(x, fram, by - 3 - ly, '#8a8a90'); }
  }
  // bakdelen: vinge, bakruta, baklucka med Martini-ränder, lampor, nummerplåt
  R(x, xr + 2, yT, rw - 4, 1, VIT); R(x, xr + 2, yT + 1, rw - 4, 1, VSK);
  R(x, xr + 4, yT + 2, rw - 8, 4, VIT); R(x, xr + 7, yT + 2, rw - 14, 4, GLAS); R(x, xr + 8, yT + 2, 4, 1, '#6a88b8');
  R(x, xr + 1, yT + 6, rw - 2, 3, VIT); R(x, xr, yT + 7, rw, 2, VIT);
  R(x, xr, yT + 9, rw, 1, NAVY); R(x, xr, yT + 10, rw, 1, LJB); R(x, xr, yT + 11, rw, 1, ROD);
  for (const lx of [xr + 1, xr + rw - 5]) { R(x, lx, yT + 7, 4, 2, '#f03030'); R(x, lx, yT + 7, 4, 1, '#ff9090'); }
  R(x, xr, yT + 12, rw, 2, VSK); R(x, xr + Math.round(rw / 2) - 5, yT + 12, 10, 3, '#f8f0a0'); R(x, xr + Math.round(rw / 2) - 3, yT + 13, 6, 1, '#404040');
  R(x, xr, yT + 14, rw, 2, '#202024');
  for (const hx of [xr - 1, xr + rw - 3]) { R(x, hx, yT + 13, 4, 6, '#141418'); R(x, hx + 1, yT + 14, 2, 1, '#4a4a50'); }
  R(x, xr + 3, yT + 15, 3, 4, '#0c0c0e'); R(x, xr + rw - 6, yT + 15, 3, 4, '#0c0c0e');
  P(x, xr + 8, yT + 16, '#9a9aa0'); P(x, xr + 9, yT + 16, '#5a5a60');
}
function segoRally(x, t) {
  const { W, H, HOR, PER, FART, LOOP } = SR, fas = mod(t, PER), s = fas * FART;
  const bend = Math.sin((fas / PER) * Math.PI * 2), sladd = Math.sin((fas / PER) * Math.PI * 2 - 0.6);
  const lat = -0.18 * bend;                                                    // bilen skär kurvan
  // himmel, berg och skogsbryn (skjuts i sidled av kurvan)
  const bak = fast('b-sr-bak', 260, HOR, (y) => {
    toning(y, 0, 0, 260, HOR, ['#2e6ad8', '#4a86e8', '#78aaf0', '#a8ccf4']);
    for (const [cx, cy, w] of [[20, 8, 30], [100, 4, 40], [190, 10, 26]]) { R(y, cx, cy, w, 4, '#ffffff'); R(y, cx + 5, cy - 3, w - 12, 3, '#ffffff'); R(y, cx, cy + 4, w, 1, '#d8e4f4'); }
    for (let i = 0; i < 260; i++) { const h = 10 + Math.round(Math.sin(i / 17) * 5 + Math.sin(i / 7 + 1) * 2); R(y, i, HOR - h, 1, h, '#7888b0'); if (h > 13) R(y, i, HOR - h, 1, 2, '#e8ecf8'); }
    for (let i = 0; i < 260; i += 3) { const h = 4 + Math.floor(hash(i, 3) * 4); R(y, i, HOR - h, 3, h, '#1a5a2a'); P(y, i + 1, HOR - h - 1, '#1a5a2a'); }
  });
  const ox = Math.round(mod(-bend * 26 + 60, 260));
  x.drawImage(bak, -ox, 0); x.drawImage(bak, 260 - ox, 0);
  // vägen rad för rad
  const cxs = (p) => W / 2 + bend * 70 * (1 - p) * (1 - p) - lat * 62 * p, hw = (p) => 62 * p;
  for (let y = HOR; y < H; y++) {
    const p = (y - HOR + 1) / (H - HOR), z = 1 / p, w = s + z * 30, rand = Math.floor(w / 14) & 1;
    const c = cxs(p), b = hw(p), v = b * 1.22;
    R(x, 0, y, W, 1, rand ? '#4a8a30' : '#3e7c28');
    R(x, c - v * 1.6, y, v * 3.2, 1, rand ? '#5c9c3a' : '#4e8e32');
    R(x, c - v, y, v * 2, 1, rand ? '#b89060' : '#a88050');                    // grusvallen
    R(x, c - b, y, b * 2, 1, rand ? '#d0a870' : '#c49c64');                    // grusvägen
    for (const sp of [-0.42, 0.42]) R(x, c + sp * b - b * 0.07, y, Math.max(1, b * 0.14), 1, rand ? '#b08858' : '#a47c4c');   // hjulspåren
    const wi = Math.floor(w * 1.5);
    for (let k = 0; k < 4; k++) { const h = hash(wi, k); P(x, c - b + h * b * 2, y, k % 2 ? '#e8c890' : '#8a6a40'); }
  }
  // träd och checkpoint-portalen sorterade på djup
  const ritas = [];
  for (let i = 0; i < 20; i++) for (const sida of [-1, 1]) {
    const wr = mod(i * 28 + (sida > 0 ? 14 : 0) - s, LOOP), z = wr / 30 + 0.35; if (z < 0.6) continue;
    const p = 1 / z; if (p < 0.035 || p > 1.6) continue;
    const lx = sida * (1.45 + hash(i, sida + 5) * 0.9);
    ritas.push({ z, rita: () => skala(x, fast('b-sr-tall', 20, 40, srTall), cxs(p) + lx * hw(p), HOR + p * (H - HOR), p * 2.6) });
  }
  const zc = mod(280 - s, LOOP) / 30 + 0.35;
  if (zc > 0.6) {
    const p = 1 / zc, gy = HOR + p * (H - HOR), c = cxs(p), b = hw(p) * 1.25, topp = gy - p * 70;
    ritas.push({ z: zc, rita: () => {
      for (const sida of [-1, 1]) R(x, c + sida * b - Math.max(1, p * 3) / 2, topp, Math.max(1, p * 3), gy - topp, '#d8d8d8');
      const ban = fast('b-sr-ban', 72, 13, (y) => { R(y, 0, 0, 72, 13, '#d81818'); R(y, 0, 0, 72, 1, '#ff6060'); R(y, 0, 12, 72, 1, '#900808'); T(y, $t('CHECK POINT'), 3, 3, '#ffffff', BIG); });
      x.drawImage(ban, Math.round(c - b), Math.round(topp), Math.max(2, Math.round(b * 2)), Math.max(1, Math.round(p * 16)));
    } });
  }
  ritas.sort((a, b) => b.z - a.z).forEach((o) => o.rita());
  // bilen och dammet
  const bx = W / 2 + Math.round(sladd * 5), by = H - 8 + (Math.floor(t * 15) % 3 === 0 ? -1 : 0), vinkel = sladd * 0.9;
  for (let k = 0; k < 16; k++) {
    const liv = mod(t * 1.4 + k / 16, 1), sida = k % 2 ? 1 : -1;
    const px = bx + sida * 14 - vinkel * liv * 34 + sida * liv * 8 + (hash(k, 1) - 0.5) * 12 * liv, py = by - 1 - liv * 16 + hash(k, 2) * 3;
    disc(x, Math.round(px), Math.round(py), Math.round(2 + liv * 6), `rgba(222,190,138,${(0.6 * (1 - liv)).toFixed(2)})`);
  }
  R(x, bx - 17, by, 34, 2, 'rgba(40,24,8,0.35)');
  rallyBil(x, bx, by, vinkel);
  // HUD: TIME mitt upptill, position, varvräknare och fartmätare
  const tid = Math.ceil(40 - fas + (fas > 4 ? 8 : 0));
  TS(x, $t('TIME'), W / 2 - TW($t('TIME')) / 2, 2, '#f8f8f8');
  const ts = String(tid), tw = TW(ts, BIG, 2);
  TK(x, ts, W / 2 - tw / 2, 9, '#f8d000', '#401800', BIG, 2);
  TS(x, $t('POS'), 4, 3, '#f8f8f8'); TK(x, '3', 18, 3, '#f8d000', '#401800', BIG);
  TS(x, '/15', 25, 5, '#f8f8f8');
  TS(x, $t('LAP 1/3'), W - 4 - TW($t('LAP 1/3')), 3, '#f8f8f8');
  if (fas > 4 && fas < 5.3 && Math.floor(fas * 6) % 2 === 0) { const c = $t('CHECK POINT!'), cw = TW(c, BIG); TK(x, c, W / 2 - cw / 2, 40, '#f8f8f8', '#c01010', BIG); TS(x, $t('EXTENDED TIME'), W / 2 - TW($t('EXTENDED TIME')) / 2, 50, '#f8d000'); }
  // fartmätaren: halvcirkel med visare och siffror
  const MX = W - 20, MY = H - 4, varv = 0.55 + Math.sin(t * 2.3) * 0.2 + Math.abs(sladd) * 0.15;
  for (let a = 0; a <= 20; a++) { const v = Math.PI + (a / 20) * Math.PI; P(x, MX + Math.cos(v) * 15, MY + Math.sin(v) * 15, a > 16 ? '#f03030' : '#f8f8f8'); if (a % 5 === 0) P(x, MX + Math.cos(v) * 13, MY + Math.sin(v) * 13, '#f8f8f8'); }
  const nv = Math.PI + varv * Math.PI; for (let i = 0; i < 13; i++) P(x, MX + Math.cos(nv) * i, MY + Math.sin(nv) * i, '#f8a000');
  const fart = String(118 + Math.round(Math.sin(t * 1.7) * 14 + Math.abs(bend) * 10));
  TS(x, fart, MX - 30 - TW(fart), H - 12, '#f8f8f8'); TS(x, $t('KM/H'), MX - 30 - TW($t('KM/H')), H - 6, '#a8c8f8');
}

// ======================================================================
// ---------- 1996 KRASCH KOALA ----------
// djungelstigen i pseudo-3D: Koalan springer mot kameran, lådor och frukt kommer underifrån och glider bort mot honom.
const CB = { W: 160, H: 120, HOR: 40, PER: 6, VZ: 2.1, ZC: 1 / 0.6 };
const CB_SAKER = [
  { typ: 'fraga', tid: 1.4, lat: -0.42 }, { typ: 'frukt', tid: 2.25, lat: 0 }, { typ: 'frukt', tid: 2.45, lat: 0.04 }, { typ: 'frukt', tid: 2.65, lat: 0.08 },
  { typ: 'lada', tid: 3.7, lat: 0.42 }, { typ: 'frukt', tid: 4.6, lat: 0.22 }, { typ: 'frukt', tid: 4.8, lat: 0.16 }, { typ: 'frukt', tid: 5.0, lat: 0.1 },
];
const CB_FRUKT = ['...gg...', '..RRRR..', '.RYYRRR.', 'RYYRRRRr', 'RYRRRRRr', 'RRRRRRrr', '.RRRRrr.', '..rrrr..'];
const CB_FRUKT_PAL = { R: '#f05018', Y: '#f8b830', r: '#a02810', g: '#3a7020' };
function cbLada(y, fraga) {
  const kant = '#5a2c10', ljus = fraga ? '#c07830' : '#e8a858', mork = fraga ? '#8a4c18' : '#b87830';
  R(y, 0, 0, 16, 16, kant); R(y, 1, 1, 14, 14, ljus); R(y, 3, 3, 10, 10, mork);
  for (const i of [5, 8, 11]) R(y, i, 3, 1, 10, fraga ? '#7a4010' : '#a06828');
  R(y, 1, 1, 14, 1, '#f8d098'); R(y, 1, 1, 1, 14, '#f8d098');
  for (const [a, b] of [[2, 2], [13, 2], [2, 13], [13, 13]]) P(y, a, b, '#3a1a08');
  if (fraga) { T(y, '?', 6, 4, '#3a1a08', BIG); T(y, '?', 5, 4, '#f8e8a0', BIG); }
}
// Koalan framifrån: springer mot kameran (steg 0–1), eller snurrar
function koala(x, cx, fy, t, snurr) {
  const OR = '#f07a18', ORM = '#c05410', TAN = '#f8cc88', JE = '#3458c0', JEM = '#22388a', SKO = '#d82828', HAND = '#8a4a20';
  const steg = (t * 3.4) % 1, sv = Math.sin(steg * Math.PI * 2), studs = Math.round(Math.abs(Math.cos(steg * Math.PI * 2)) * 2);
  const hy = fy - 34 - studs;
  if (snurr) {
    // virvelvinden: band i hans färger som roterar
    for (let j = 0; j < 30; j++) {
      const bw = Math.round(9 + Math.sin((j / 30) * Math.PI) * 7), Y = fy - 30 + j;
      for (let i = -bw; i < bw; i++) {
        const v = mod(i / bw + t * 9 + j * 0.05, 1);
        P(x, cx + i, Y, j > 24 ? (v < 0.5 ? SKO : '#f8f8f8') : j > 15 ? (v < 0.6 ? JE : JEM) : v < 0.5 ? OR : v < 0.75 ? TAN : ORM);
      }
    }
    for (const s of [-1, 1]) for (let j = 0; j < 4; j++) R(x, cx + s * (18 + j * 2), fy - 24 + j * 6, 1, 4, '#f8f8f8');
    for (let i = 0; i < 3; i++) R(x, cx - 3 + i * 2 + Math.round(Math.sin(t * 40 + i) * 3), fy - 34 + i, 2, 4, '#7a2a08');
    return;
  }
  // ben: det ena kommer mot kameran (större, lägre), det andra bakåt
  for (const s of [-1, 1]) {
    const fram = s * sv > 0, lx = cx + s * 4, ly = fy - 13;
    const fot = fram ? fy + 1 : fy - 5;
    R(x, lx - 2, ly, 4, fot - ly - 2, s * sv > 0 ? JE : JEM);
    const fw = fram ? 7 : 5;
    R(x, lx - fw / 2, fot - 3, fw, 3, SKO); R(x, lx - fw / 2, fot - 1, fw, 1, '#f8f8f8'); P(x, lx, fot - 3, '#f8f8f8');
  }
  // byxorna och kroppen
  R(x, cx - 6, fy - 17, 12, 5, JE); R(x, cx - 6, fy - 17, 12, 1, JEM);
  R(x, cx - 5, fy - 26, 10, 9, OR); R(x, cx + 2, fy - 26, 3, 9, ORM); R(x, cx - 3, fy - 24, 5, 5, TAN);
  // armar som pendlar
  for (const s of [-1, 1]) {
    const fram = s * sv < 0, ax = cx + s * 6, ay = fy - 25;
    const hx = ax + s * (fram ? 3 : 2), hyy = fram ? fy - 15 : fy - 22;
    for (let i = 0; i <= 4; i++) R(x, ax + ((hx - ax) * i) / 4 - 1, ay + ((hyy - ay) * i) / 4, 2, 2, OR);
    disc(x, hx, hyy + 1, fram ? 3 : 2, HAND);
  }
  // huvudet: öron, hårtofs, ansikte med nos, ögon och flin
  for (const s of [-1, 1]) { for (let i = 0; i < 5; i++) R(x, cx + s * (6 + i) - (s < 0 ? 1 : 0), hy + 3 - i, 2, 3, i > 3 ? ORM : OR); }
  for (const [dx, h] of [[-2, 4], [0, 6], [2, 4]]) R(x, cx + dx, hy - h + 1, 2, h, ORM);
  disc(x, cx, hy + 6, 7, OR); R(x, cx + 3, hy + 2, 3, 8, ORM);
  disc(x, cx, hy + 10, 5, TAN); R(x, cx - 5, hy + 9, 11, 4, TAN);
  for (const s of [-1, 1]) { R(x, cx + s * 3 - 2, hy + 2, 4, 5, '#f8f8f8'); R(x, cx + s * 3 - (s < 0 ? 0 : 1), hy + 3, 2, 3, '#2a9a3a'); P(x, cx + s * 3 - (s < 0 ? 0 : 1), hy + 4, '#101010'); R(x, cx + s * 3 - 2, hy + 1, 4, 1, '#3a1a08'); }
  R(x, cx - 1, hy + 7, 3, 2, '#101010');
  R(x, cx - 4, hy + 10, 9, 3, '#5a1008'); R(x, cx - 3, hy + 10, 7, 1, '#f8f8f8'); P(x, cx - 5, hy + 9, '#5a1008'); P(x, cx + 5, hy + 9, '#5a1008');
}
function cbVaxt(y, typ) {
  if (typ === 0) {        // stor ormbunke
    for (let k = 0; k < 7; k++) { const a = -Math.PI / 2 + (k - 3) * 0.42; for (let i = 0; i < 16; i++) { const X = 16 + Math.cos(a) * i * 1.1, Y = 30 + Math.sin(a) * i * 1.4 + (i * i) / 30; R(y, X - 1, Y, i < 12 ? 3 : 2, 2, k % 2 ? '#2a8a2a' : '#3aa83a'); P(y, X, Y, '#70d050'); } }
  } else if (typ === 1) { // palm
    for (let j = 0; j < 40; j++) R(y, 15 + Math.round(Math.sin(j / 12) * 2), 59 - j, 3, 1, j % 4 ? '#8a6030' : '#6a4420');
    for (let k = 0; k < 6; k++) { const a = Math.PI + (k / 5) * Math.PI; for (let i = 0; i < 14; i++) R(y, 16 + Math.cos(a) * i, 20 + Math.sin(a) * i * 0.5 + (i * i) / 18, 2, 2, k % 2 ? '#1e7a2a' : '#2e9a36'); }
  } else {                // totem i sten
    R(y, 8, 14, 16, 26, '#7a7a6a'); R(y, 8, 14, 3, 26, '#9a9a88'); R(y, 21, 14, 3, 26, '#5a5a4e');
    R(y, 11, 18, 4, 4, '#2a2a22'); R(y, 17, 18, 4, 4, '#2a2a22'); R(y, 12, 28, 8, 5, '#2a2a22'); R(y, 13, 29, 6, 1, '#d8d8c0');
    R(y, 6, 10, 20, 4, '#3a8a2a'); R(y, 10, 8, 12, 2, '#4aa83a');
  }
}
function kraschKoala(x, t) {
  const { W, H, HOR, PER, VZ, ZC } = CB, fas = mod(t, PER);
  const sving = Math.sin((fas / PER) * Math.PI * 2);
  const cxs = (p) => W / 2 + sving * 22 * (1 - Math.min(1, p)) * (1 - Math.min(1, p)), hw = (p) => p * 54;
  // djungeln bakom: himmelsglipor, kronor och stammar
  const BW = W + 12, bak = fast('b-cb-bak', BW, HOR + 6, (y) => {
    toning(y, 0, 0, BW, HOR + 6, ['#a8e0f8', '#c8f0f8', '#e8f8e0']);
    for (let i = 0; i < 28; i++) { const X = hash(i, 1) * BW, r = 6 + hash(i, 2) * 10, Y = hash(i, 3) * 20; disc(y, X, Y, r, i % 3 ? '#1a6a2a' : '#0e4a1e'); }
    for (let i = 0; i < 10; i++) { const X = 8 + i * 18 + hash(i, 4) * 6; R(y, X, 10, 3, HOR, '#4a3a20'); R(y, X, 10, 1, HOR, '#6a5430'); }
    for (let i = 0; i < 44; i++) { const X = hash(i, 5) * BW, r = 4 + hash(i, 6) * 6; disc(y, X, HOR - 2 + hash(i, 7) * 6, r, i % 2 ? '#2a8a2a' : '#1e7020'); }
    for (let i = 0; i < 30; i++) P(y, hash(i, 8) * BW, HOR - 4 + hash(i, 9) * 8, '#7ad060');
  });
  x.drawImage(bak, Math.round(sving * 5) - 6, 0);
  // marken rad för rad: snår, kantstenar och stigen
  for (let y = HOR + 4; y < H; y++) {
    const p = (y - HOR) / (H - HOR), z = 1 / p, w = z * 10 + fas * VZ * 10, rand = Math.floor(w / 3) & 1, c = cxs(p), b = hw(p);
    R(x, 0, y, W, 1, rand ? '#2a7a24' : '#24701e');
    R(x, c - b * 1.25, y, b * 2.5, 1, rand ? '#8a8a78' : '#7a7a6a');
    R(x, c - b, y, b * 2, 1, rand ? '#c89458' : '#bc884c');
    const wi = Math.floor(w * 2);
    for (let k = 0; k < 3; k++) P(x, c - b + hash(wi, k) * b * 2, y, k ? '#a87040' : '#e0b070');
  }
  // allt på stigen (lådor, frukt) och vid sidan (växter) sorterat på djup
  const ritas = [], djup = (tid) => { const dt = mod(fas - tid + PER / 2, PER) - PER / 2; return { dt, z: ZC + dt * VZ }; };
  for (let j = 0; j < 12; j++) for (const sida of [-1, 1]) {
    const { z } = djup(j * 0.5 + (sida > 0 ? 0.25 : 0)); if (z < 0.55) continue;
    const p = 1 / z, typ = (j + (sida > 0 ? 1 : 0)) % 3, lx = sida * (1.5 + hash(j, sida + 3) * 0.5);
    ritas.push({ z, rita: () => skala(x, fast('b-cb-vaxt' + typ, 32, typ === 1 ? 60 : 40, (y) => cbVaxt(y, typ)), cxs(p) + lx * hw(p), HOR + p * (H - HOR), p * (typ === 1 ? 2.4 : 1.7)) });
  }
  let frukter = 0, snurr = false;
  const koalaLat = (() => { let l = 0; for (const o of CB_SAKER) if (o.typ !== 'frukt') { const dt = fas - o.tid; l += o.lat * Math.max(0, 1 - Math.abs(dt + 0.1) / 0.6); } return Math.max(-0.45, Math.min(0.45, l * 1.4)); })();
  const pc = 1 / ZC, koalaX = Math.round(cxs(pc) + koalaLat * hw(pc)), koalaY = Math.round(HOR + pc * (H - HOR));
  for (const o of CB_SAKER) {
    const { dt, z } = djup(o.tid);
    if (o.typ === 'frukt') {
      if (dt >= 0 && dt < PER / 2) { frukter++; if (dt < 0.35) { const k = dt / 0.35; ritas.push({ z: 0, rita: () => spr(x, CB_FRUKT, Math.round(koalaX + (8 - koalaX) * k), Math.round(koalaY - 30 + (4 - koalaY + 30) * k), CB_FRUKT_PAL) }); } continue; }
      if (z < 0.55) continue;
      const p = 1 / z;
      ritas.push({ z, rita: () => skala(x, sprDuk('cb-frukt', CB_FRUKT, CB_FRUKT_PAL), cxs(p) + o.lat * hw(p), HOR + p * (H - HOR) - p * 22 + Math.sin(t * 5 + o.tid) * 1.5 * p, p * 1.5) });
      continue;
    }
    if (dt > -0.14 && dt < 0.3) snurr = true;
    if (dt < 0) {
      if (z < 0.55) continue;
      const p = 1 / z;
      ritas.push({ z, rita: () => skala(x, fast('b-cb-lada' + o.typ, 16, 16, (y) => cbLada(y, o.typ === 'fraga')), cxs(p) + o.lat * hw(p), HOR + p * (H - HOR), p * 1.7) });
    } else if (dt < 0.7) {
      // lådan går sönder: brädor flyger och en frukt studsar upp ur frågelådan
      const lx = cxs(pc) + o.lat * hw(pc), ly = koalaY - 8;
      ritas.push({ z: ZC - 0.01, rita: () => {
        for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2 + 0.3, v = 30 + hash(i, 9) * 20, bx = lx + Math.cos(a) * v * dt, by = ly + Math.sin(a) * v * dt * 0.6 - 30 * dt + 90 * dt * dt; R(x, bx, by, i % 2 ? 4 : 2, i % 2 ? 2 : 4, i % 3 ? '#e8a858' : '#8a4c18'); }
        if (o.typ === 'fraga' && dt < 0.5) spr(x, CB_FRUKT, Math.round(lx - 4), Math.round(ly - 6 - dt * 40), CB_FRUKT_PAL);
      } });
      if (o.typ === 'fraga' && dt > 0.25) frukter++;
    } else if (o.typ === 'fraga') frukter++;
  }
  ritas.push({ z: ZC, rita: () => { R(x, koalaX - 8, koalaY - 1, 16, 2, 'rgba(0,0,0,0.25)'); koala(x, koalaX, koalaY, t, snurr); } });
  ritas.sort((a, b) => b.z - a.z).forEach((o) => o.rita());
  // HUD: frukter uppe till vänster, liv uppe till höger
  spr(x, CB_FRUKT, 4, 3, CB_FRUKT_PAL);
  TK(x, String(12 + frukter), 15, 3, '#f8e070', '#5a2008', BIG);
  disc(x, W - 22, 8, 5, '#f07a18'); R(x, W - 25, 9, 7, 3, '#f8cc88'); R(x, W - 25, 6, 2, 2, '#f8f8f8'); R(x, W - 21, 6, 2, 2, '#f8f8f8'); R(x, W - 24, 11, 5, 1, '#5a1008');
  TK(x, '4', W - 12, 3, '#f8e070', '#5a2008', BIG);
}

// ======================================================================
// ---------- 1996 PIPO 64 ----------
// Lågpolygonvärld: ett jätteträd med runda fönster och dörr på en kulle, granar och ett vattenfall som faller i en
// damm. Pipo springer in på stigen och tar tre hopp, det sista med flaxande vingar. Kristallen svävar och snurrar.
const P64 = {
  kropp: ['.......GG.......', '......GG........', '.....KKKKKK.....', '....KBBBBBBK....', '...KBBBBBEEBK...', '..KBBBBBBEkBOO..', '..KBBBBBBBBOOOO.',
    '..KbBBBBBBBOOO..', '..KbBBWWWWBBK...', '..KbBWWWWWWBK...', '..KbbWWWWWWBK...', '...KbWWWWWBK....', '....KKKKKKK.....'],
  ben: [['......O...O.....', '......O...O.....', '.....OO..OO.....'], ['.......O.O......', '.......O.O......', '......OO.OO.....'], ['......OOOO......', '................', '................']],
  pal: { K: '#1a1838', B: '#40a8f0', b: '#2070c8', W: '#f8f4e4', E: '#ffffff', k: '#101018', O: '#f8a020', G: '#58c848' },
};
// kristallen: sexkantig, smalnar när den vrider sig
function p64Kristall(x, cx, cy, r, v) {
  const sk = Math.max(0.2, Math.abs(Math.cos(v))), w = r * 0.55 * sk;
  poly(x, [[cx, cy - r], [cx + w, cy - r * 0.35], [cx + w, cy + r * 0.35], [cx, cy + r], [cx - w, cy + r * 0.35], [cx - w, cy - r * 0.35]], '#c048d8');
  poly(x, [[cx, cy - r], [cx + w, cy - r * 0.35], [cx + w, cy + r * 0.35], [cx, cy + r]], '#8a28b0');
  poly(x, [[cx - w * 0.6, cy - r * 0.3], [cx, cy - r * 0.8], [cx, cy], [cx - w * 0.6, cy + r * 0.2]], '#f0a8f8');
}
function p64Bar(x, cx, cy) { disc(x, cx - 2, cy, 2, '#c8286a'); disc(x, cx + 2, cy, 2, '#c8286a'); disc(x, cx, cy - 2, 2, '#e04080'); P(x, cx - 1, cy - 3, '#f8a8c8'); R(x, cx, cy - 6, 1, 2, '#3c8a2c'); R(x, cx + 1, cy - 6, 2, 1, '#62b840'); }
function p64Varld(y) {
  const W = 160;
  toning(y, 0, 0, W, 62, ['#58a8e8', '#88c4f0', '#b8dcf0', '#e8ecd8']);
  // blålila berg långt bort (platta ytor)
  poly(y, [[0, 52], [22, 30], [46, 52]], '#8a90c8'); poly(y, [[22, 30], [46, 52], [30, 52]], '#6a70a8');
  poly(y, [[100, 52], [134, 24], [160, 44], [160, 54]], '#8a90c8'); poly(y, [[134, 24], [160, 44], [160, 54], [140, 54]], '#6a70a8');
  poly(y, [[128, 30], [134, 24], [140, 29], [134, 31]], '#f0f4f8');
  // kullen
  poly(y, [[0, 62], [30, 48], [80, 42], [130, 50], [160, 60], [160, 120], [0, 120]], '#5aa848');
  for (const [a, b, c, f] of [[[0, 62], [30, 48], [50, 70], '#6ab850'], [[80, 42], [130, 50], [100, 70], '#4e9a3e'], [[30, 48], [80, 42], [60, 66], '#62b04a'], [[0, 90], [40, 76], [10, 120], '#4a9238'], [[120, 80], [160, 72], [160, 112], '#52a040']]) poly(y, [a, b, c], f);
  // vattenfallet till höger och dammen
  poly(y, [[132, 46], [160, 38], [160, 92], [138, 92]], '#8a7a6a'); poly(y, [[132, 46], [140, 46], [146, 92], [138, 92]], '#6a5a4e');
  R(y, 146, 40, 8, 52, '#7ac0f0'); for (let i = 146; i < 154; i += 2) R(y, i, 40, 1, 52, '#b8e4ff');
  for (let j = 88; j < 104; j++) { const w = Math.round(22 * Math.sqrt(Math.max(0, 1 - ((j - 96) / 8.5) ** 2))); R(y, 150 - w, j, w * 2, 1, j < 92 ? '#5aa0e0' : '#3a80d0'); }
  // stigen som slingrar upp till dörren
  poly(y, [[70, 70], [86, 70], [96, 92], [80, 120], [44, 120], [66, 92]], '#e8cc8a'); poly(y, [[86, 70], [96, 92], [80, 120], [74, 120], [88, 92]], '#d4b474');
  // jätteträdet: stam med rötter, runda fönster, dörr och en balkong
  poly(y, [[66, 72], [70, 26], [90, 26], [94, 72]], '#8a5a34'); poly(y, [[82, 26], [90, 26], [94, 72], [86, 72]], '#6a4224');
  poly(y, [[58, 74], [68, 62], [72, 74]], '#7a4c2a'); poly(y, [[88, 74], [92, 62], [102, 74]], '#6a4224');
  for (let j = 30; j < 70; j += 5) R(y, 72 + (j % 3), j, 1, 3, '#6a4224');
  for (const [fx, fy] of [[75, 36], [84, 48]]) { disc(y, fx, fy, 3, '#3a2414'); disc(y, fx, fy, 2, '#f8d878'); P(y, fx - 1, fy - 1, '#fff4c0'); }
  R(y, 76, 62, 8, 10, '#3a2414'); disc(y, 80, 62, 4, '#3a2414'); R(y, 77, 63, 6, 9, '#c87a3a'); disc(y, 80, 62, 3, '#c87a3a'); P(y, 82, 67, '#f8d878');
  R(y, 62, 52, 36, 2, '#c8945a'); R(y, 62, 54, 36, 1, '#6a4224'); for (let i = 63; i < 98; i += 4) R(y, i, 49, 1, 3, '#c8945a'); R(y, 62, 49, 36, 1, '#c8945a');
  // trädkronan: lager av lågpolygonblad
  for (const [cx, cy, r, f] of [[56, 22, 16, '#2e7a3a'], [104, 22, 16, '#2a7034'], [80, 12, 22, '#3a8a44'], [66, 6, 12, '#4a9e52'], [96, 8, 12, '#3e9048'], [80, 0, 14, '#58b060']]) {
    const pts = []; for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2 + cx; pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.7]); }
    poly(y, pts, f);
  }
  // granar
  for (const [tx, ty, h] of [[16, 88, 26], [36, 78, 18], [118, 78, 20]]) {
    R(y, tx - 1, ty - 2, 3, 6, '#5a3a20');
    for (let k = 0; k < 3; k++) { const top = ty - h + k * (h / 3.4), bas = top + h / 2.2, b = 5 + k * 2.5; poly(y, [[tx, top], [tx + b, bas], [tx - b, bas]], k % 2 ? '#2a7a3a' : '#349046'); poly(y, [[tx, top], [tx + b, bas], [tx, bas]], '#226a30'); }
  }
}
function pipo64(x, t) {
  const W = 160, H = 120, PER = 6, fas = mod(t, PER);
  x.drawImage(fast('b-p64', W, H, p64Varld), 0, 0);
  // moln som driver, skum vid vattenfallets fot
  for (const [cx, cy, w] of [[20, 10, 26], [96, 30, 30], [150, 6, 22]]) { const X = mod(cx + t * 3, W + 40) - 30; poly(x, [[X, cy + 4], [X + 6, cy - 2], [X + w - 6, cy - 3], [X + w, cy + 4]], '#ffffff'); R(x, X + 2, cy + 4, w - 4, 1, '#d8e8f8'); }
  for (let i = 0; i < 8; i++) { const a = mod(t * 1.5 + i / 8, 1); P(x, 146 + (i % 4) * 2 + Math.round(a * (i % 2 ? 4 : -4)), 90 - Math.round(a * 4), '#ffffff'); }
  for (let i = 0; i < 6; i++) { const X = mod(i * 7 + t * 5, 36) + 132; R(x, X, 97 + (i % 3) * 2, 3, 1, Math.floor(t * 3 + i) % 2 ? '#9ad0ff' : '#5aa0e0'); }
  // bär i en båge vid granarna
  for (let i = 0; i < 4; i++) p64Bar(x, 30 + i * 9, 96 - Math.round(Math.sin(i * 0.9) * 3) + Math.round(Math.sin(t * 3 + i)));
  // kristallen svävar ovanför balkongen med gnistor
  const kx = 112, ky = 64 + Math.round(Math.sin(t * 2.2) * 2);
  p64Kristall(x, kx, ky, 8, t * 2.4);
  for (let i = 0; i < 4; i++) { const a = t * 2 + (i * Math.PI) / 2, rr = 11 + Math.sin(t * 5 + i) * 2; if (Math.floor(t * 6 + i) % 3) P(x, kx + Math.cos(a) * rr, ky + Math.sin(a) * rr * 0.7, '#fff0ff'); }
  // Pipo springer uppför stigen och tar tre hopp, det sista med flaxande vingar
  const mx = -20 + (fas / PER) * 200, mark = 108;
  let hojd = 0, flax = false;
  for (const [a, b, h] of [[0.2, 0.33, 10], [0.36, 0.52, 18], [0.55, 0.8, 34]]) { const f = fas / PER; if (f > a && f < b) { hojd = Math.sin(((f - a) / (b - a)) * Math.PI) * h; flax = h > 30; } }
  const my = Math.round(mark - hojd), X = Math.round(mx) - 8, luft = hojd > 0.5;
  R(x, Math.round(mx) - 5, mark - 1, 10, 2, 'rgba(0,40,0,0.35)');
  spr(x, P64.kropp, X, my - 16, P64.pal);
  spr(x, P64.ben[luft ? 2 : Math.floor(t * 10) % 2], X, my - 3, P64.pal);
  if (luft) {
    const v = flax ? Math.floor(t * 14) % 2 : 0;
    for (const [dx, dy] of v ? [[-1, -1], [-2, -2], [-3, -3]] : [[-1, 0], [-2, 1], [-3, 1]]) R(x, X + 1 + dx, my - 8 + dy, 2, 2, '#2070c8');
  }
  // HUD: liv, bär och kristaller
  disc(x, 9, 8, 4, '#40a8f0'); R(x, 12, 8, 3, 2, '#f8a020'); P(x, 10, 6, '#ffffff'); R(x, 8, 2, 2, 2, '#58c848');
  TK(x, '×4', 16, 4, '#f8f8f8', '#202020', BIG);
  p64Bar(x, 64, 10); TK(x, '×12', 71, 4, '#f8f8f8', '#202020', BIG);
  p64Kristall(x, 118, 8, 5, 0.3); TK(x, '×7', 124, 4, '#f8f8f8', '#202020', BIG);
}

// ---------- 1998 MONSTERKOMPIS GUL ----------
// Byn uppifrån: barnet i grön toppluva går med VOLTIS (en rund gul fluffboll med en lockig antenn) efter sig in i
// högt gräs → mötet på ängen med hjärtan i namnskyltarna → smiter iväg.
const FM = { W: 160, H: 144, PER: 10.6, STEG: 0.27 };
const FM_KARTA = [
  'TTTTTTTTTTTTTTTTTTTT',
  'TTTTTTTTGGGGTTTTTTTT',
  'TT......GGGG....fTTT',
  'TT..GGGG.--.....GGTT',
  'TT..GGGG.--..ff.GGTT',
  'TT.......--.....GGTT',
  'TT.f.....--.......TT',
  'TT..hhhh.--..hhhh.TT',
  'TT..hhhh.--..hhhh.TT',
  'TT..hhhh.--..hhhh.TT',
  'TT..hhhh.--..hhhh.TT',
  'TT.......--..s....TT',
  'TT..xxxx.--.xxxxx.TT',
  'TT.......--....f..TT',
  'TT..f....--.......TT',
  'TTTTTTTTTTTTTTTTTTTT',
];
const FM_START = [9, 13], FM_VAG = ['U', 'U', 'U', 'U', 'U', 'U', 'U', 'U', 'L', 'U', 'U', 'U'];
const FMF = { mark: '#e6efc4', prick: '#cddca0', mork: '#202018', gras: '#4aa848', grasM: '#1e6a3a', grasL: '#7acc6a', gran: '#2e8a4a', granM: '#1a5a32', granL: '#5ab46a', stam: '#7a4e2a',
  vag: '#ecd8a8', vagM: '#c8ac78', tak: '#2a8a96', takM: '#1a5a66', takL: '#4ab0b8', vagg: '#f4ecdc', vaggM: '#c8b8a0', fonster: '#f8d878', staket: '#a8744a', staketM: '#6a4428', blom: '#f080c0' };
function fmKarta(y) {
  const B = 16;
  FM_KARTA.forEach((rad, j) => [...rad].forEach((c, i) => {
    const X = i * B, Y = j * B;
    R(y, X, Y, B, B, FMF.mark);
    for (let k = 0; k < 3; k++) P(y, X + 3 + k * 5, Y + 4 + ((k * 7) % 9), FMF.prick);
    if (c === 'T') {   // gran: tre lager som smalnar uppåt
      R(y, X + 7, Y + 12, 2, 4, FMF.stam);
      for (let k = 0; k < 3; k++) { const top = Y + 1 + k * 4, b = 3 + k * 2; for (let r = 0; r < 5; r++) { const w = Math.round((b * r) / 4); R(y, X + 8 - w, top + r, w * 2, 1, r === 4 ? FMF.granM : FMF.gran); } P(y, X + 7 - k, top + 2, FMF.granL); }
    } else if (c === 'G') {   // högt gräs: spretiga strån
      R(y, X, Y, B, B, '#8acb70');
      for (let k = 0; k < 6; k++) { const gx = X + 1 + ((k * 5) % 14), gy = Y + 2 + ((k * 7) % 10); R(y, gx, gy, 1, 4, FMF.grasM); P(y, gx + 1, gy, FMF.grasM); P(y, gx - 1, gy + 1, FMF.gras); R(y, gx + 1, gy + 2, 1, 2, FMF.gras); }
    } else if (c === '-') { R(y, X, Y, B, B, FMF.vag); for (let k = 0; k < 4; k++) R(y, X + 2 + k * 4, Y + ((k * 5 + j * 3) % 14) + 1, 2, 1, FMF.vagM); }
    else if (c === 'x') { R(y, X, Y + 7, B, 2, FMF.staket); R(y, X, Y + 9, B, 1, FMF.staketM); for (const sx of [1, 9]) { R(y, X + sx, Y + 4, 3, 9, FMF.staket); R(y, X + sx, Y + 12, 3, 1, FMF.staketM); P(y, X + sx + 1, Y + 3, FMF.staket); } }
    else if (c === 's') { R(y, X + 7, Y + 9, 2, 6, FMF.stam); disc(y, X + 8, Y + 6, 5, FMF.stam); disc(y, X + 8, Y + 6, 4, '#f4e2b8'); R(y, X + 6, Y + 5, 5, 1, FMF.stam); R(y, X + 6, Y + 7, 4, 1, FMF.stam); }
  }));
  // husen (4×4 rutor): rundat turkost tak med fjällmönster, vägg, runda fönster och dörr
  for (const [hx, hy] of [[4, 7], [13, 7]]) {
    const X = hx * B, Y = hy * B;
    R(y, X + 2, Y, 60, 30, FMF.tak); R(y, X, Y + 2, 64, 26, FMF.tak);
    for (let r = 0; r < 6; r++) for (let k = 0; k < 8; k++) { const fx = X + 2 + k * 8 + (r % 2) * 4, fy = Y + 3 + r * 4; R(y, fx, fy + 2, 6, 1, FMF.takM); P(y, fx + 1, fy, FMF.takL); }
    R(y, X - 1, Y + 28, 66, 3, FMF.takM);
    R(y, X + 4, Y + 31, 56, 33, FMF.vagg); R(y, X + 4, Y + 60, 56, 4, FMF.vaggM);
    for (const fx of [X + 15, X + 49]) { disc(y, fx, Y + 42, 6, FMF.mork); disc(y, fx, Y + 42, 5, FMF.fonster); R(y, fx, Y + 37, 1, 10, FMF.mork); }
    R(y, X + 26, Y + 46, 12, 18, FMF.mork); disc(y, X + 32, Y + 46, 6, FMF.mork); R(y, X + 27, Y + 47, 10, 17, '#5a8a3a'); disc(y, X + 32, Y + 47, 5, '#5a8a3a'); P(y, X + 35, Y + 55, '#f8d060');
  }
}
// spriterna 16×16: barnet (grön toppluva, orange jacka) och VOLTIS, bakifrån och från sidan, två steg vardera
const FM_BARN = {
  upp: [
    ['.......KK.......', '......KWWK......', '....KKGGGGKK....', '...KGGGGGGGGK...', '...KgGgGgGgGK...', '..KHHHHHHHHHHK..', '..KHHHHHHHHHHK..', '...KHHHHHHHHK...', '..KJJKJJJJKJJK..', '.KSKJJJJJJJJKSK.', '.KSKJJWWWWJJKSK.', '..KKJJJJJJJJKK..', '...KBBBBBBBBK...', '...KBBKK.KBBK...', '...KKK...KBBK...', '.........KKK....'],
    ['.......KK.......', '......KWWK......', '....KKGGGGKK....', '...KGGGGGGGGK...', '...KgGgGgGgGK...', '..KHHHHHHHHHHK..', '..KHHHHHHHHHHK..', '...KHHHHHHHHK...', '..KJJKJJJJKJJK..', '.KSKJJJJJJJJKSK.', '.KSKJJWWWWJJKSK.', '..KKJJJJJJJJKK..', '...KBBBBBBBBK...', '...KBBK.KKBBK...', '...KBBK...KKK...', '....KKK.........'],
  ],
  vanster: [
    ['.......KK.......', '......KWWK......', '....KKGGGGKK....', '...KGGGGGGGGK...', '...KgGgGgGgGK...', '...KSSSHHHHHK...', '...KSKSSHHHHK...', '...KSSSSSHHK....', '....KKSSSKK.....', '...KJJJJJJJK....', '...KJJSSKJJK....', '...KJJSSKJJK....', '....KBBBBBBK....', '....KBBKKBBK....', '...KKKK.KKKK....', '................'],
    ['.......KK.......', '......KWWK......', '....KKGGGGKK....', '...KGGGGGGGGK...', '...KgGgGgGgGK...', '...KSSSHHHHHK...', '...KSKSSHHHHK...', '...KSSSSSHHK....', '....KKSSSKK.....', '...KJJJJJJJK....', '...KJJJJSSJK....', '...KJJJJSSJK....', '....KBBBBBBK....', '.....KBBBBK.....', '.....KKKKK......', '................'],
  ],
};
const FM_VOLTIS = {
  upp: [
    ['................', '.......KK.......', '......KYK.......', '.......KYK......', '.....KKKKKK.....', '...KKYYYYYYKK...', '..KYYYYYYYYYYK..', '..KYYYYYYYYYYK..', '.KYYYYYYYYYYYYK.', '.KYYyYYYYYYyYYK.', '.KYYYYYYYYYYYYK.', '..KYYYYYYYYYYK..', '..KKYYYYYYYYKK..', '...KOKKKKKKOK...', '...KOK....KOK...', '................'],
    ['................', '.......KK.......', '......KYK.......', '.......KYK......', '.....KKKKKK.....', '...KKYYYYYYKK...', '..KYYYYYYYYYYK..', '..KYYYYYYYYYYK..', '.KYYYYYYYYYYYYK.', '.KYYyYYYYYYyYYK.', '.KYYYYYYYYYYYYK.', '..KYYYYYYYYYYK..', '..KKYYYYYYYYKK..', '...KKKOKKOKKK...', '.....KOK.KOK....', '................'],
  ],
  vanster: [
    ['................', '........KK......', '.......KYK......', '........KYK.....', '.....KKKKKK.....', '...KKYYYYYYKK...', '..KYYYYYYYYYYK..', '.KYEkYYYYYYYYK..', 'KOOYYYYYYYYYYYK.', '.KYYYYYYYYyYYYK.', '.KYYYYYYYyyYYYK.', '..KYYYYYYYYYYK..', '...KKYYYYYYKK...', '....KOK..KOK....', '....KK....KK....', '................'],
    ['................', '........KK......', '.......KYK......', '........KYK.....', '.....KKKKKK.....', '...KKYYYYYYKK...', '..KYYYYYYYYYYK..', '.KYEkYYYYYYYYK..', 'KOOYYYYYYYYYYYK.', '.KYYYYYYYYyYYYK.', '.KYYYYYYYyyYYYK.', '..KYYYYYYYYYYK..', '...KKYYYYYYKK...', '.....KOKKOK.....', '.....KK..KK.....', '................'],
  ],
};
const FM_PAL = { K: '#181818', G: '#3a9a4a', g: '#a8e080', W: '#f8f8f8', H: '#3a2418', S: '#f0b890', J: '#f08a28', B: '#2a6a8a', Y: '#f8d830', y: '#d8a818', O: '#f08020', E: '#ffffff', k: '#181818' };
// mötet: MUSKEN framifrån (en grådaskig mus med runda öron) och VOLTIS bakifrån
const FM_MUSKEN = ['...KKK.....KKK...', '..KLLLK...KLLLK..', '..KLPLK...KLPLK..', '...KLLKKKKKLLK...', '..KLLLLLLLLLLLK..', '.KLLLLLLLLLLLLLK.', '.KLLKEKLLLKEKLLK.', '.KLLKkKLLLKkKLLK.', '.KLLLLLLPLLLLLLK.', '.KLLLLLKKKLLLLLK.',
  '..KLLLLLLLLLLLK..', '..KLLCCCCCCCLLK..', '...KLCCCCCCCLK...', '....KLLLLLLLK....', '....KLK...KLK....', '....KKK...KKK....'];
const FM_MOTE_PAL = { K: '#181818', L: '#7aa0b0', P: '#f0a0b8', E: '#ffffff', k: '#181818', C: '#d8e8ec' };
function fmRuta(x, X, Y, w, h, kant = '#2a8a96') { R(x, X + 2, Y, w - 4, h, kant); R(x, X, Y + 2, w, h - 4, kant); R(x, X + 1, Y + 1, w - 2, h - 2, kant); R(x, X + 3, Y + 2, w - 6, h - 4, '#fffaf0'); R(x, X + 2, Y + 3, w - 4, h - 6, '#fffaf0'); }
function fmHjartan(x, X, Y, n, av) {
  for (let i = 0; i < av; i++) { const f = i < n ? '#e83868' : '#d8d0c8', hx = X + i * 8; R(x, hx, Y + 1, 7, 2, f); R(x, hx + 1, Y, 2, 1, f); R(x, hx + 4, Y, 2, 1, f); R(x, hx + 1, Y + 3, 5, 1, f); R(x, hx + 2, Y + 4, 3, 1, f); P(x, hx + 3, Y + 5, f); }
}
function fmSkylt(x, X, Y, namn, n) {
  fmRuta(x, X, Y, 70, 22, '#e0a040'); T(x, namn, X + 6, Y + 4, '#3a2418', BIG); fmHjartan(x, X + 6, Y + 13, n, 5);
}
function fmText(x, rader, n) {
  fmRuta(x, 0, 100, 160, 44);
  let kvar = n;
  rader.forEach((r, i) => { const s = r.slice(0, Math.max(0, kvar)); kvar -= r.length; T(x, s, 10, 110 + i * 14, '#203040', BIG); });
  if (n > rader.join('').length + 6 && Math.floor(n / 8) % 2) disc(x, 148, 134, 2, '#2a8a96');
}
function fickmonster(x, t) {
  const { W, H, PER, STEG } = FM, fas = mod(t, PER), GA0 = 0.5, GA1 = GA0 + FM_VAG.length * STEG;
  if (fas < GA1 + 0.5) {
    // ---- byn ----
    const n = Math.max(0, Math.min(FM_VAG.length, (fas - GA0) / STEG)), hel = Math.floor(n), del = n - hel;
    const pos = [[...FM_START]];
    for (const d of FM_VAG) { const [a, b] = pos[pos.length - 1]; pos.push(d === 'U' ? [a, b - 1] : d === 'L' ? [a - 1, b] : [a + 1, b]); }
    const pa = pos[hel], pb = pos[Math.min(pos.length - 1, hel + 1)], px = (pa[0] + (pb[0] - pa[0]) * del) * 16, py = (pa[1] + (pb[1] - pa[1]) * del) * 16;
    const kx = Math.round(px - 64), ky = Math.round(py - 64);
    x.drawImage(fast('b-fm-karta', 320, 256, fmKarta), -kx, -ky);
    // blommor som vajar
    FM_KARTA.forEach((rad, j) => [...rad].forEach((c, i) => { if (c !== 'f') return; const X = i * 16 - kx, Y = j * 16 - ky, v = Math.floor(t * 2.5) % 2; for (const [fx, fy] of [[3, 3], [10, 9]]) { R(x, X + fx + v, Y + fy, 3, 3, FMF.blom); P(x, X + fx + 1 + v, Y + fy + 1, '#fff8c0'); R(x, X + fx + 1, Y + fy + 3, 1, 2, FMF.gras); } }));
    // VOLTIS går en ruta efter barnet
    const n2 = Math.max(0, n - 1), h2 = Math.floor(n2), d2 = n2 - h2, qa = pos[h2], qb = pos[Math.min(pos.length - 1, h2 + 1)];
    const qx = (qa[0] + (qb[0] - qa[0]) * d2) * 16 - kx, qy = (qa[1] + (qb[1] - qa[1]) * d2) * 16 - ky;
    const riktT = FM_VAG[Math.min(FM_VAG.length - 1, hel)], riktP = n < 1 ? 'U' : FM_VAG[Math.min(FM_VAG.length - 1, h2)];
    const gar = n > 0 && n < FM_VAG.length, fotT = gar && del > 0.25 && del < 0.75 ? 1 : 0, fotP = gar && n > 1 && d2 > 0.25 && d2 < 0.75 ? 1 : 0;
    spr(x, riktP === 'L' ? FM_VOLTIS.vanster[fotP] : FM_VOLTIS.upp[fotP], Math.round(qx), Math.round(qy) - 2, FM_PAL);
    spr(x, riktT === 'L' ? FM_BARN.vanster[fotT] : FM_BARN.upp[fotT], 64, 60 - (fotT ? 1 : 0), FM_PAL);
    // i gräset: gräset täcker benen
    const iGras = FM_KARTA[Math.round(py / 16)] && FM_KARTA[Math.round(py / 16)][Math.round(px / 16)] === 'G';
    if (iGras && n >= FM_VAG.length - 1) { R(x, 65, 70, 14, 6, '#8acb70'); for (let k = 0; k < 3; k++) R(x, 67 + k * 5, 69, 1, 5, FMF.grasM); }
    // in- och uttoning; när något dyker upp i gräset växer en ring ut från mitten
    if (fas < GA0) R(x, 0, 0, W, H, `rgba(255,250,240,${(1 - fas / GA0).toFixed(2)})`);
    if (fas > GA1 + 0.05) { const k = Math.min(1, (fas - GA1 - 0.05) / 0.45); for (let j = 0; j < H; j++) for (let i = 0; i < W; i += 4) if (Math.hypot(i - 72, j - 68) < k * 120) R(x, i, j, 4, 1, (Math.floor(j / 4) + i / 4) % 2 ? '#2a8a96' : '#fffaf0'); }
    return;
  }
  // ---- mötet på ängen ----
  const b0 = GA1 + 0.5, k = fas - b0;
  toning(x, 0, 0, W, 60, ['#a8dcf8', '#c8ecf8', '#e8f8f0']);
  R(x, 0, 60, W, H - 60, '#9ad068'); for (let i = 0; i < 40; i++) R(x, hash(i, 1) * W, 62 + hash(i, 2) * 36, 1, 2, '#6aa848');
  // MUSKEN hoppar in från höger, barnet (sedan VOLTIS) från vänster
  const in1 = Math.min(1, k / 0.6), mx = Math.round(170 - in1 * 54);
  for (let j = -4; j <= 4; j++) { const w = Math.round(22 * Math.sqrt(1 - (j / 4.5) ** 2)); R(x, 116 - w, 58 + j, w * 2, 1, '#7ab858'); }
  skala(x, sprDuk('fm-musken', FM_MUSKEN, FM_MOTE_PAL), mx, 58 + (Math.floor(t * 3) % 2), 2);
  const T1 = 0.7, T2 = 2.4, T3 = 3.3, T4 = 4.6, T5 = 5.4;
  if (k > T1) fmSkylt(x, 6, 6, $t('MUSKEN'), 5);
  for (let j = -4; j <= 4; j++) { const w = Math.round(26 * Math.sqrt(1 - (j / 4.5) ** 2)); R(x, 40 - w, 94 + j, w * 2, 1, '#7ab858'); }
  if (k < T2) { const tx = Math.round(40 - (1 - in1) * 80 - Math.max(0, k - T2 + 0.4) * 120); skala(x, sprDuk('fm-barn', FM_BARN.upp[0], FM_PAL), tx, 96, 2.5); }
  if (k >= T2) {
    const up = Math.min(1, (k - T2) / 0.3);
    x.save(); x.beginPath(); x.rect(0, 0, W, 98); x.clip();
    skala(x, sprDuk('fm-voltis', FM_VOLTIS.upp[0], FM_PAL), 40, Math.round(98 + (1 - up) * 40), 2.6); x.restore();
    fmSkylt(x, 84, 70, $t('VOLTIS'), 5);
  }
  // textrutan: något dök upp, VOLTIS kliver fram, valen, och sedan smiter vi
  const skriv = (t0, rader) => fmText(x, rader, Math.floor((k - t0) * 28));
  if (k < T1) fmRuta(x, 0, 100, 160, 44);
  else if (k < T2) skriv(T1, [$t('EN VILD MUSKEN'), $t('DÖK UPP!')]);
  else if (k < T3) skriv(T2, [$t('KÖR, VOLTIS!')]);
  else if (k < T4) {
    fmRuta(x, 0, 100, 160, 44);
    const val = [[$t('KAMP'), 12], [$t('VÄSKA'), 58], [$t('FLY'), 112]], i = k - T3 < 0.6 ? 0 : 2;
    val.forEach(([s, X], j) => { const w = TW(s, BIG) + 10; R(x, X - 3, 112, w, 16, j === i ? '#2a8a96' : '#e8e0d0'); T(x, s, X + 2, 117, j === i ? '#fffaf0' : '#203040', BIG); });
  } else skriv(T4, [$t('DU KOM UNDAN!')]);
  if (k > T5) R(x, 0, 0, W, H, `rgba(255,250,240,${Math.min(1, (k - T5) / Math.max(0.1, PER - b0 - T5)).toFixed(2)})`);
}

export const GLIMTAR = [
  { id: 'marcokart', titel: $t('PIPO KART'), ar: 1992, studio: $t('SVAMPSTUDION'), w: MK.W, h: MK.H, rita: pipoKart },
  { id: 'segorally', titel: $t('TORA RALLY'), ar: 1995, studio: $t('TORA RACING'), w: SR.W, h: SR.H, rita: segoRally },
  { id: 'crash', titel: $t('KRASCH KOALA'), ar: 1996, studio: $t('GRAY WOLF'), w: CB.W, h: CB.H, rita: kraschKoala },
  { id: 'marco64', titel: $t('PIPO 64'), ar: 1996, studio: $t('SVAMPSTUDION'), w: 160, h: 120, rita: pipo64 },
  { id: 'fickmonster', titel: $t('MONSTERKOMPIS GUL'), ar: 1998, studio: $t('CRITTER LAB'), w: FM.W, h: FM.H, rita: fickmonster },
];
