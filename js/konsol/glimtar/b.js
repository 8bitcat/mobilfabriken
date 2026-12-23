// Spelglimtar, grupp B. Samma format som BAS i ../glimtar.js. Verktygen finns i ../pix.js.
// Omritade från grunden: PIPO KART (1992), TORA RALLY (1995), KRASCH KOALA (1996), PIPO 64 (1996), MONSTERKOMPIS GUL (1998).
import { SMALL, BIG, R, P, T, TW, TK, spr, mod, hash, toning, fast, ramp, klot, cyl, figur, speglad } from '../pix.js';
import { $t } from '../../core/i18n.js';

// ---------- gemensamma småverktyg ----------
const PI2 = Math.PI * 2, rgb = (f) => [parseInt(f.slice(1, 3), 16), parseInt(f.slice(3, 5), 16), parseInt(f.slice(5, 7), 16)];
const mjuk = (p) => { const q = Math.max(0, Math.min(1, p)); return q * q * (3 - 2 * q); };
// fyller en polygon rad för rad med skarpa pixelkanter
function poly(x, pts, f) {
  let y0 = Infinity, y1 = -Infinity;
  for (const p of pts) { if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }
  x.fillStyle = f;
  for (let y = Math.max(-2, Math.ceil(y0 - 0.5)), e = Math.min(260, Math.floor(y1 - 0.5)); y <= e; y++) {
    const cy = y + 0.5; let a = Infinity, b = -Infinity;
    for (let i = 0, n = pts.length; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      if ((p[1] <= cy && q[1] > cy) || (q[1] <= cy && p[1] > cy)) { const v = p[0] + ((cy - p[1]) / (q[1] - p[1])) * (q[0] - p[0]); if (v < a) a = v; if (v > b) b = v; }
    }
    a = Math.round(a); b = Math.round(b); if (b > a) x.fillRect(a, y, b - a, 1);
  }
}
function ell(x, cx, cy, rx, ry, f) {
  for (let j = Math.floor(cy - ry); j <= Math.ceil(cy + ry); j++) { const v = (j + 0.5 - cy) / ry; if (v * v >= 1) continue; const h = rx * Math.sqrt(1 - v * v), a = Math.round(cx - h), b = Math.round(cx + h); R(x, a, j, b - a, 1, f); }
}
function lin(x, x0, y0, x1, y1, w, f) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), d = (w - 1) / 2;
  for (let i = 0; i <= n; i++) R(x, x0 + ((x1 - x0) * i) / n - d, y0 + ((y1 - y0) * i) / n - d, w, w, f);
}
// text med kant, sparad: hela ord för sig och siffror tecken för tecken
const tkBild = (s, f, kant, F, k) => fast(`b-tk${s}|${f}${kant}${F === BIG ? 'B' : 'S'}${k}`, TW(s, F, k) + 4, 12 * k + 6, (y) => TK(y, s, 2, 4, f, kant, F, k));
function TKS(x, s, X, Y, f, kant, F = SMALL, k = 1) {
  X = Math.round(X); Y = Math.round(Y);
  if (/[^0-9'"×]/.test(s)) { x.drawImage(tkBild(s, f, kant, F, k), X - 2, Y - 4); return; }
  for (let i = 0; i < s.length; i++) x.drawImage(tkBild(s[i], f, kant, F, k), X - 2 + TW(s.slice(0, i + 1), F, k) - TW(s[i], F, k), Y - 4);
}
// skalad duk med fötterna mitt på (cx, fot)
function skala(x, duk, cx, fot, s) {
  const w = Math.max(1, Math.round(duk.width * s)), h = Math.max(1, Math.round(duk.height * s));
  x.drawImage(duk, Math.round(cx - w / 2), Math.round(fot - h), w, h);
}

// ---------- liten 3D-motor för nittiotalets spel ----------
// yta: { p: [[x, y, z] …], c: formens mitt, f: färg, b: läggs närmare i sorteringen, plan: egen ljushet }
// kam: { v: vridning, h: kamerahöjd, d: avstånd, F: brännvidd, cx, cy }
const box = (x0, x1, y0, y1, z0, z1, f, o = {}) => stympa([x0, x1, z0, z1], y0, [x0, x1, z0, z1], y1, f, o);
function stympa([a0, a1, a2, a3], y0, [b0, b1, b2, b3], y1, f, o = {}) {
  const u = [[a0, y0, a2], [a1, y0, a2], [a1, y0, a3], [a0, y0, a3]], v = [[b0, y1, b2], [b1, y1, b2], [b1, y1, b3], [b0, y1, b3]];
  const c = [(a0 + a1 + b0 + b1) / 4, (y0 + y1) / 2, (a2 + a3 + b2 + b3) / 4], ut = [{ p: v, c, f: o.tak || f, b: o.b }];
  for (let i = 0; i < 4; i++) { const k = (i + 1) % 4; ut.push({ p: [u[i], u[k], v[k], v[i]], c, f: (o.sidor && o.sidor[i]) || f, b: o.b }); }
  return ut;
}
// kon eller stympad kon med n sidor
function kon(cx, cz, y0, y1, r0, r1, n, f, o = {}) {
  const ut = [], c = [cx, (y0 + y1) / 2, cz], h = (r, y, i) => { const a = (i / n) * PI2 + (o.a || 0); return [cx + Math.cos(a) * r, y, cz + Math.sin(a) * r]; };
  for (let i = 0; i < n; i++) ut.push({ p: r1 > 0 ? [h(r0, y0, i), h(r0, y0, i + 1), h(r1, y1, i + 1), h(r1, y1, i)] : [h(r0, y0, i), h(r0, y0, i + 1), [cx, y1, cz]], c, f: Array.isArray(f) ? f[i % f.length] : f, b: o.b });
  if (r1 > 0) ut.push({ p: Array.from({ length: n }, (_, i) => h(r1, y1, i)), c, f: o.tak || (Array.isArray(f) ? f[0] : f), b: o.b });
  return ut;
}
const LJUS3 = (() => { const l = [-0.55, 0.75, -0.42], n = Math.hypot(...l); return l.map((q) => q / n); })();
const punkt3 = (k, q) => { const c = Math.cos(k.v), s = Math.sin(k.v), X = q[0] * c + q[2] * s, Z = -q[0] * s + q[2] * c + k.d; return { x: k.cx + (X * k.F) / Z, y: k.cy - ((q[1] - k.h) * k.F) / Z, z: Z }; };
function rita3d(x, ytor, k) {
  const c = Math.cos(k.v), s = Math.sin(k.v), ut = [];
  for (const y of ytor) {
    const q = y.p.map((p) => [p[0] * c + p[2] * s, p[1], -p[0] * s + p[2] * c]);
    let mz = 0, mx = 0, my = 0, nara = false; for (const p of q) { mx += p[0]; my += p[1]; mz += p[2]; if (p[2] + k.d < 0.6) nara = true; } if (nara) continue;
    mx /= q.length; my /= q.length; mz /= q.length;
    const [a, b, d] = q, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
    let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const l = Math.hypot(...n) || 1;
    const cc = [y.c[0] * c + y.c[2] * s, y.c[1], -y.c[0] * s + y.c[2] * c], sg = (n[0] * (mx - cc[0]) + n[1] * (my - cc[1]) + n[2] * (mz - cc[2])) < 0 ? -1 / l : 1 / l; n = n.map((e) => e * sg);
    if (!y.dubbel && n[0] * mx + n[1] * (my - k.h) + n[2] * (mz + k.d) >= 0) continue;
    const lj = n[0] * LJUS3[0] + n[1] * LJUS3[1] + n[2] * LJUS3[2], r = ramp(y.f);
    ut.push({ z: mz - (y.b || 0), f: y.plan ? y.f : lj > 0.82 ? r.hi : lj > 0.38 ? r.base : lj > -0.1 ? r.lo : r.dk, p: q.map((p) => [k.cx + (p[0] * k.F) / (p[2] + k.d), k.cy - ((p[1] - k.h) * k.F) / (p[2] + k.d)]) });
  }
  ut.sort((a, b) => b.z - a.z); for (const o of ut) poly(x, o.p, o.f);
}

// ---------- pingvinen PIPO ----------
const PB = '#3c96ec', PV = '#f8f4e4', PO = '#f8a020', PR = '#e83440', PK = '#14183a';
// från sidan, springer åt höger: 'spring' med sex bilder, 'hopp' med två vinglägen, 'glid' på magen
function pipoSida(namn, b) {
  return figur('b-pipo-' + namn + b, 36, 34, (y) => {
    const a = (b / 6) * PI2, s = Math.sin(a), c = Math.cos(a), h = namn === 'hopp', g = h ? 0 : Math.round(Math.abs(c) * 1.6), r = ramp(PB);
    const fot = (X, Y, f) => { ell(y, X + 1, Y, 4, 2, f); R(y, X - 3, Y, 8, 2, f); };
    if (h) { lin(y, 14, 26, 11, 29, 2, '#c87010'); fot(9, 29, '#c87010'); } else fot(16 - s * 6, 30 - Math.max(0, c) * 4, '#c87010');
    // halsdukens snibbar fladdrar bakåt
    for (let i = 0; i < 9; i++) { const v = Math.sin(i * 0.8 - b * 1.1) * 1.5; R(y, 9 - i, 14 - g + v + i * 0.2, 1, 4, i % 4 === 3 ? '#f87868' : PR); R(y, 9 - i, 18 - g + v + i * 0.2, 1, 1, '#981838'); }
    ell(y, 7, 25 - g, 3, 2, r.dk);
    klot(y, 16, 19 - g, 9.5, 11, PB, false); ell(y, 20, 21 - g, 6, 8.4, PV); ell(y, 22, 24 - g, 4, 5, '#ffffff'); R(y, 15, 28 - g, 9, 1, '#d0c8c0');
    klot(y, 17, 9.5 - g, 9, 7.5, PB); ell(y, 21, 10 - g, 5.4, 5, PV); ell(y, 17.5, 8 - g, 3, 3, PV);
    R(y, 17, 7 - g, 2, 4, PK); R(y, 22, 7 - g, 2, 4, PK); P(y, 17, 7 - g, '#ffffff'); P(y, 22, 7 - g, '#ffffff'); R(y, 15, 12 - g, 2, 1, '#f0a0a0');
    ell(y, 24, 12 - g, 4.6, 2.2, PO); R(y, 21, 12 - g, 8, 1, '#c87010'); R(y, 21, 11 - g, 5, 1, '#ffd070');
    for (const [q, w] of [[-3, 5], [0, 7], [3, 7], [6, 5]]) R(y, 11 + q, 15 - g + (q > 4 ? 0 : 1), w, 3, PR); R(y, 9, 15 - g, 15, 1, '#f87868'); R(y, 10, 18 - g, 13, 1, '#981838');
    if (h) { const v = b ? -1 : 1; for (let i = 0; i < 8; i++) R(y, 12 - i, 20 - g + v * i * 0.8, 2, 5 - i * 0.4, i > 5 ? r.dk : r.lo); lin(y, 20, 28, 24, 29, 2, PO); fot(25, 28, PO); }
    else { for (let i = 0; i < 8; i++) R(y, 11 - s * i * 0.55, 19 - g + i, 4 - i * 0.3, 1, i < 1 ? r.hi : r.lo); fot(16 + s * 6, 30 - Math.max(0, -c) * 4, PO); }
  });
}

// ======================================================================
// ---------- 1992 PIPO KART ----------
// Golvet räknas fram pixel för pixel med perspektiv och vridning. Isbana i skymning: blank is mellan snövallar, granar
// med lyktor, norrsken och fartplattor som lyser. Pipo kör en gul kart och samlar guldfiskar.
const MK = { W: 160, H: 120, HOR: 40, F: 110, CH: 6, L: 640, PER: 8, RW: 9 };
const mkMitt = (v) => 26 * Math.sin((v / MK.L) * Math.PI * 4);
const mkRikt = (v) => Math.atan(26 * ((Math.PI * 4) / MK.L) * Math.cos((v / MK.L) * Math.PI * 4));
const mkVav = (v) => 3 * Math.sin((v / MK.L) * Math.PI * 10);
const MK_FISK = [92, 98, 104, 110, 266, 272, 278, 520, 526, 532, 538], MK_PANEL = [200, 460];
const MK_PAL = ['#8cc4f0', '#9cd0f6', '#b8e4ff', '#ffffff', '#28305c', '#e84858', '#f8f8ff', '#e4ecfc', '#d4e0f8', '#c4d2f2', '#28407c', '#38e098', '#c8ffd8', '#7898d8', '#a4c4ee'].map(rgb).map(([a, b, c]) => (0xff000000 | (c << 16) | (b << 8) | a) >>> 0);
const MK_TAB = Float32Array.from({ length: MK.L * 4 }, (_, i) => mkMitt(i / 4)), MK_VAG = Float32Array.from({ length: 1024 }, (_, i) => Math.sin((i / 1024) * PI2) * 4);
function mkGolv(u, v, langt, pil) {
  const vv = mod(v, MK.L), d = u - MK_TAB[(vv * 4) | 0], ad = Math.abs(d);
  if (ad < MK.RW) {
    if (vv < 4) return (Math.floor(u / 1.5) + Math.floor(vv / 1.34)) & 1 ? 3 : 4;
    for (const pv of MK_PANEL) if (vv >= pv && vv < pv + 10 && ad < 4) return ad > 3.5 ? 12 : mod(((vv - pv) / 10) * 3 + ad / 4, 1) < 0.45 ? pil : 10;
    if (ad > MK.RW - 0.6) return 2;
    if (langt) return 0;
    return mod(d * 0.9 + vv * 0.45, 16) < 2.2 ? 2 : mod(vv, 32) < 16 ? 0 : 1;       // isen blänker i sneda stråk
  }
  if (ad < MK.RW + 1.5) return mod(vv, 8) < 4 ? 5 : 6;                              // röd och vit kant
  if (ad < MK.RW + 2.6) return langt ? 9 : 13;                                     // snövallens skugga
  if (langt) return 8;
  return mod(vv + MK_VAG[Math.floor(u * 48.9) & 1023], 16) < 8 ? 7 : 8;
}
// karten bakifrån; vem: 0 = Pipo, 1 = räven
function mkKart(vem, lut, hjul) {
  return figur(`b-mk${vem}${lut}${hjul}`, 42, 38, (y) => {
    const f = vem ? '#9850d0' : '#f8c028', k = ramp(f), pals = vem ? '#f08030' : PB, l = lut * 2;
    // hjul med dubbar
    for (const s of [-1, 1]) { const X = s < 0 ? 4 : 31; R(y, X, 24, 7, 12, '#2c3050'); R(y, X + 1, 23, 5, 14, '#2c3050'); R(y, X + 1, 24, 2, 11, '#4a5078'); for (let j = 0; j < 4; j++) R(y, X + 1 + ((j + hjul) % 2) * 2, 24 + j * 3 + hjul, 2, 1, '#a8b0d0'); }
    // föraren: rygg, halsduk, huvud
    klot(y, 21 + l * 0.5, 19, 8, 8, pals, false);
    if (vem) { for (const s of [-1, 1]) { for (let j = 0; j < 7; j++) R(y, 21 + l + s * 6 - j * 0.45, 2 + j, 1 + j * 0.9, 1, j < 2 ? '#4a2030' : pals); } klot(y, 21 + l, 11, 9, 7.5, pals); ell(y, 21 + l, 16, 6, 2, '#c85818'); R(y, 13 + l, 16, 16, 3, '#38c8a0'); R(y, 13 + l, 18, 16, 1, '#187868'); }
    else {
      for (const q of [-1, 1]) for (let i = 0; i < 8; i++) R(y, 21 + q * (7 + i * 0.75) - (q < 0 ? 3 : 0), 18 + i * 0.8, 3, 3, q < 0 ? '#2c7cd0' : '#1c5cac');
      klot(y, 21 + l, 11, 9.5, 8, pals); for (const [a, b] of [[-3, 1], [0, 0], [3, 1]]) lin(y, 21 + l + a * 0.4, 5, 21 + l + a, 1 + b, 2, a > 0 ? '#2c7cd0' : '#74bcf8');
      if (lut) { R(y, 21 + l + (lut > 0 ? 7 : -11), 11, 4, 3, PO); R(y, 21 + l + (lut > 0 ? 7 : -11), 13, 4, 1, '#c87010'); }
      R(y, 13 + l, 16, 16, 3, PR); R(y, 13 + l, 16, 16, 1, '#f87868'); R(y, 14 + l, 19, 14, 1, '#981838'); for (let i = 0; i < 12; i++) R(y, 27 + l + i, 15 - i * 0.35 + Math.sin(i * 0.7 + hjul * 2.4) * 1.3, 1, 4, i % 4 === 3 ? '#ffb0a0' : i > 8 ? '#c02840' : PR); }
    // karossen: rundad bak med två avgasrör, stötfångare och nummerskylt
    ell(y, 21, 27, 13, 6, k.base); R(y, 9, 27, 24, 6, k.base); R(y, 11, 22, 20, 2, k.ljus); R(y, 9, 25, 3, 7, k.hi); R(y, 29, 25, 3, 7, k.lo); R(y, 9, 32, 24, 2, k.dk);
    R(y, 16, 25, 10, 6, '#f8f8ff'); R(y, 16, 30, 10, 1, '#b8c0e0'); T(y, vem ? '4' : '1', 20, 25.5, '#28305c', SMALL);
    for (const X of [12, 28]) { ell(y, X + 1, 28, 2, 2, '#f04050'); P(y, X, 27, '#ffb0a8'); } for (const X of [14, 25]) { R(y, X, 32, 3, 3, '#8890b0'); R(y, X + 1, 33, 1, 1, '#14183a'); }
  });
}
const mkGran = () => figur('b-mk-gran', 30, 44, (y) => {
  R(y, 13, 38, 4, 5, '#6a4030');
  for (let k = 0; k < 4; k++) { const t0 = 2 + k * 8, b = 6 + k * 2.4; for (let j = 0; j < 13; j++) { const w = (b * j) / 12, Y = t0 + j; if (Y > 39) break; R(y, 15 - w, Y, w * 2, 1, j > 10 ? '#143c50' : '#1f6460'); R(y, 15 - w, Y, w * 0.9, 1, j > 10 ? '#1f6460' : '#38907c'); if (j < 6) R(y, 15 - w, Y, w * 2, 1, '#e8f0ff'); if (j < 5) R(y, 15 + w * 0.2, Y, w * 0.8, 1, '#a8bce8'); } }
  for (const [a, b, f] of [[10, 14, '#ffe070'], [18, 21, '#ff8060'], [8, 28, '#80f0ff'], [20, 34, '#ffe070'], [13, 36, '#ff8060']]) { R(y, a, b, 2, 2, f); }
});
const mkLykta = () => figur('b-mk-lykta', 14, 34, (y) => { R(y, 6, 9, 2, 24, '#3c4478'); R(y, 4, 31, 6, 2, '#e8f0ff'); R(y, 3, 3, 8, 8, '#ffd860'); R(y, 4, 4, 3, 5, '#fff8d0'); R(y, 2, 2, 10, 2, '#e8f0ff'); R(y, 3, 10, 8, 1, '#3c4478'); });
function mkFisk(x, cx, cy, r, v) {
  const b = Math.cos(v), w = Math.max(1, Math.round(r * 1.5 * Math.abs(b)));
  for (let j = -r; j <= r; j++) { const q = Math.round(w * Math.sqrt(1 - (j / (r + 0.6)) ** 2)); R(x, cx - q, cy + j, q * 2 + 1, 1, j < -r * 0.3 ? '#fff0a0' : j < r * 0.5 ? '#f8b820' : '#c87010'); }
  const s = b > 0 ? -1 : 1; if (w > 2) { for (let i = 0; i < r; i++) R(x, cx + s * (w + i), cy - i, 1, i * 2 + 1, '#f8b820'); if (r > 2) P(x, cx - s * Math.round(w * 0.55), cy - 1, '#28305c'); }
}
let mkBild = null;
function pipoKart(x, t) {
  const { W, H, HOR, F, CH, L, PER, RW } = MK, fas = mod(t, PER), s = (fas / PER) * L;
  const th = mkRikt(s), sn = Math.sin(th), cs = Math.cos(th), uk = mkMitt(s) + mkVav(s), uc = mkMitt(s) + mkVav(s) * 0.5 - 12 * sn, vc = s - 12 * cs;
  const bak = fast('b-mk-bak', 320, HOR, (y) => {
    toning(y, 0, 0, 320, HOR, ['#182058', '#2c3480', '#5c50a8', '#b070b8', '#f8a8a8']);
    for (let i = 0; i < 40; i++) P(y, hash(i, 31) * 320, hash(i, 32) * 18, i % 3 ? '#a0a8e0' : '#ffffff');
    for (let i = 0; i < 320; i++) { const Y = 9 + Math.sin(i / 320 * PI2 * 3) * 4 + Math.sin(i / 320 * PI2 * 7) * 2, h = 5 + Math.round(Math.sin(i / 320 * PI2 * 11) * 2); if (i % 2 === 0) R(y, i, Y - h, 1, h, '#2c7890'); R(y, i, Y, 1, 2, '#40d8a0'); P(y, i, Y + 2, '#a8ffc8'); }
    // fjäll i två led med snö på den ljusa sidan
    for (let k = 0; k < 9; k++) { const X = k * 36 + 10, h = 11 + Math.floor(hash(k, 8) * 9); for (let j = 0; j < h; j++) { const w = j * 1.25; for (const o of [-320, 0, 320]) { R(y, X + o - w, HOR - h + j, w, 1, j < h * 0.55 ? '#ffd8e0' : '#a890d0'); R(y, X + o, HOR - h + j, w + 1, 1, j < h * 0.4 ? '#c0a0d8' : '#7868b8'); } } }
    for (let i = 0; i < 320; i++) { const h = 3 + Math.round(Math.sin(i / 320 * PI2 * 9) * 1.4 + 1); R(y, i, HOR - h, 1, h, '#4c5c9c'); if (i % 5 === 0) { R(y, i, HOR - h - 3, 1, 3, '#3c4c8c'); R(y, i - 1, HOR - h - 1, 3, 1, '#3c4c8c'); } }
  });
  const ox = Math.round(mod(th * F + 40, 320)); x.drawImage(bak, -ox, 0); if (ox > 160) x.drawImage(bak, 320 - ox, 0);
  if (!mkBild) mkBild = x.createImageData(W, H - HOR);
  const d = new Uint32Array(mkBild.data.buffer), pil = Math.floor(t * 8) % 2 ? 11 : 12;
  for (let y = HOR; y < H; y++) { const f = (CH * F) / (y - HOR + 0.5), langt = f > 130; for (let px = 0; px < W; px++) { const r = ((px + 0.5 - W / 2) * f) / F, c = MK_PAL[mkGolv(uc + r * cs + f * sn, vc - r * sn + f * cs, langt, pil)]; d[(y - HOR) * W + px] = c; } }
  x.putImageData(mkBild, 0, HOR);
  const proj = (u, v) => { const du = u - uc, dv = v - vc, f = du * sn + dv * cs, r = du * cs - dv * sn; return f > 5 ? { x: W / 2 + (r * F) / f, y: HOR + (CH * F) / f, s: F / f, f } : null; };
  const ritas = [];
  for (let k = 0; k < 16; k++) for (const sida of [-1, 1]) {
    const v0 = k * 40 + (sida > 0 ? 20 : 0), v = s - 6 + mod(v0 - s + 6, L); if (v - s > 260) continue;
    const lykta = k % 4 === 1, p = proj(mkMitt(v) + sida * (RW + (lykta ? 3.4 : 7 + hash(k, sida + 3) * 7)), v);
    if (p) ritas.push({ f: p.f, rita: () => { if (!lykta) ell(x, p.x + p.s * 0.8, p.y, p.s * 2.4, Math.max(1, p.s * 0.4), '#a8bce8'); skala(x, lykta ? mkLykta() : mkGran(), p.x, p.y + 1, (p.s * (lykta ? 5 : 8 + hash(k, 5) * 3)) / 44); } });
  }
  const sv = mod(s, L); let tagna = 0;
  for (const mv of MK_FISK) { if (mv <= sv) { tagna++; continue; } const p = proj(mkMitt(mv) + mkVav(mv), mv); if (p && p.f > 12.5 && p.f < 160) ritas.push({ f: p.f, rita: () => { const r = Math.max(1, Math.round(p.s * 0.5)); ell(x, p.x + 0.5, p.y, r * 1.4, Math.max(1, r * 0.4), '#6898d0'); mkFisk(x, Math.round(p.x), Math.round(p.y - r - p.s * 0.5), r, t * PI2 * 0.75 + mv); } }); }
  const vr = s + 26 + 12 * Math.sin((fas / PER) * PI2), pr = proj(mkMitt(vr) + 3.5 * Math.sin((fas / PER) * PI2 * 2 + 1), vr), hjul = Math.floor(t * 12) % 2;
  if (pr) ritas.push({ f: pr.f, rita: () => { ell(x, pr.x, pr.y, pr.s * 1.9, Math.max(1, pr.s * 0.35), '#6898d0'); skala(x, mkKart(1, 0, hjul), pr.x, pr.y + 1, (pr.s * 3.6) / 42); } });
  ritas.sort((a, b) => b.f - a.f).forEach((o) => o.rita());
  const turbo = (sv > 204 && sv < 270) || (sv > 464 && sv < 530);
  if (turbo) for (let i = 0; i < 12; i++) { const a = i * 0.52 + 0.2, r = 60 + mod(i * 23 + t * 160, 50); lin(x, 80 + Math.cos(a) * r, 60 + Math.sin(a) * r * 0.75, 80 + Math.cos(a) * (r + 8), 60 + Math.sin(a) * (r + 8) * 0.75, 1, '#e0fff0'); }
  // spelarens kart med snörök bakom hjulen
  const pk = proj(uk, s), kurva = mkRikt(s + 30) - th, lut = kurva > 0.05 ? 1 : kurva < -0.05 ? -1 : 0, kx = Math.round(pk.x), ky = Math.round(pk.y) + 2;
  ell(x, kx, ky, 20, 3, '#6898d0');
  for (let i = 0; i < 10; i++) { const l = mod(t * 2.5 + i / 10, 1), q = i % 2 ? 1 : -1, r = 1 + l * 3; ell(x, kx + q * (15 + l * 9) - lut * l * 8, ky - 1 - l * 7, r, r * 0.8, l < 0.5 ? '#ffffff' : '#c8dcf8'); }
  const kb = mkKart(0, lut, hjul); x.drawImage(kb, kx - 21, ky - 37 + (Math.floor(t * 9) % 4 === 0 ? -1 : 0));
  if (turbo) for (const q of [-6, 5]) { const fl = 3 + Math.floor(t * 20 + q) % 3; ell(x, kx + q + 0.5, ky - 1, 2.4, fl, '#38e098'); ell(x, kx + q + 0.5, ky - 2, 1.4, fl - 1, '#e8fff0'); }
  // tid, varv, fart, fiskar och placering
  const tid = fas * 3.4, sek = Math.floor(tid), tidS = `0'${String(sek).padStart(2, '0')}"${String(Math.floor((tid - sek) * 100)).padStart(2, '0')}`;
  TKS(x, tidS, W - 4 - TW(tidS, SMALL), 4, '#ffffff', '#28305c', SMALL); TKS(x, $t('VARV 3/5'), 4, 4, '#ffffff', '#28305c', SMALL);
  mkFisk(x, 9, H - 9, 3, 0); TKS(x, '×' + String(2 + tagna).padStart(2, '0'), 19, H - 12, '#ffffff', '#28305c', SMALL);
  TKS(x, '2', W - 16, H - 19, '#ffd840', '#28305c', BIG, 2);
}

// ======================================================================
// ---------- 1995 TORA RALLY ----------
// Höstrally längs kusten: gyllene gräs, lönnar och björkar i rött och gult, hav och fyr i fjärran. Egen rund rallybil i
// turkost och orange, byggd av ytor i 3D som vrids när den sladdar.
const SR = { W: 160, H: 120, HOR: 48, PER: 8, FART: 70, LOOP: 560 };
const srBil = (() => {
  const TU = '#18a8a0', OR = '#f08028', KR = '#f8ecd0', GL = '#284868', SV = '#282838';
  const y = [
    ...stympa([-0.92, 0.92, -1.95, 2.0], 0.42, [-0.9, 0.9, -1.9, 1.9], 0.72, OR), ...stympa([-0.92, 0.92, -1.95, 2.0], 0.72, [-0.84, 0.84, -1.8, 1.75], 1.08, TU, { b: 0.02 }),
    ...stympa([-0.8, 0.8, -1.6, 0.85], 1.08, [-0.62, 0.62, -1.05, 0.15], 1.62, GL, { tak: KR, b: 0.3 }), ...box(-0.95, 0.95, 0.28, 0.42, -1.98, 1.98, SV),
    ...box(-0.8, 0.8, 1.3, 1.37, -1.98, -1.68, OR, { b: 0.6 }), ...box(-0.62, -0.54, 1.05, 1.3, -1.9, -1.72, SV, { b: 0.5 }), ...box(0.54, 0.62, 1.05, 1.3, -1.9, -1.72, SV, { b: 0.5 }),
  ];
  const lapp = (p, f, n, b = 0.9) => y.push({ p, f, c: [p[0][0] - n[0], p[0][1] - n[1], p[0][2] - n[2]], b, plan: true });
  for (const s of [-1, 1]) {
    // stolpar, ränder längs sidan, rund startskylt, hjul
    lapp([[s * 0.93, 0.7, -1.9], [s * 0.93, 0.7, 1.9], [s * 0.91, 0.8, 1.85], [s * 0.91, 0.8, -1.88]], KR, [s, 0, 0], 0.3);
    lapp(Array.from({ length: 8 }, (_, i) => { const a = i * PI2 / 8 + 0.39; return [s * 0.95, 0.74 + Math.sin(a) * 0.29, -0.1 + Math.cos(a) * 0.34]; }), KR, [s, 0, 0], 0.4);
    lapp([[-0.14, 0.84], [0.16, 0.84], [0.16, 0.74], [-0.02, 0.58], [-0.12, 0.58], [0.02, 0.76]].map(([z, h]) => [s * 0.96, h, -0.1 + s * z]), '#c03828', [s, 0, 0], 0.5);
    lapp([[s * 0.8, 1.1, -0.42], [s * 0.8, 1.1, -0.28], [s * 0.64, 1.6, -0.38], [s * 0.64, 1.6, -0.5]], KR, [s, 0.3, 0], 0.7);
    for (const z of [-1.25, 1.25]) { lapp(Array.from({ length: 8 }, (_, i) => { const a = i * PI2 / 8 + 0.39; return [s * 0.97, 0.36 + Math.sin(a) * 0.38, z + Math.cos(a) * 0.4]; }), '#20202c', [s, 0, 0], 0.55); lapp(Array.from({ length: 6 }, (_, i) => { const a = i * PI2 / 6; return [s * 0.99, 0.36 + Math.sin(a) * 0.19, z + Math.cos(a) * 0.2]; }), '#f8d050', [s, 0, 0], 0.65); }
    // bakhjul och stänkskydd, runda bakljus
    lapp([[s * 0.95, 0, -1.7], [s * 0.6, 0, -1.7], [s * 0.6, 0.45, -1.7], [s * 0.95, 0.45, -1.7]], '#20202c', [0, 0, -1], 0.2);
    lapp([[s * 0.8, 0.8, -1.93], [s * 0.5, 0.8, -1.93], [s * 0.5, 1.0, -1.9], [s * 0.8, 1.0, -1.9]], '#e02838', [0, 0, -1], 0.3); lapp([[s * 0.76, 0.92, -1.94], [s * 0.62, 0.92, -1.94], [s * 0.62, 1.0, -1.92], [s * 0.76, 1.0, -1.92]], '#ffb0a0', [0, 0, -1], 0.4);
  }
  lapp([[-0.62, 1.16, -1.5], [0.62, 1.16, -1.5], [0.52, 1.55, -1.14], [-0.52, 1.55, -1.14]], '#4878a0', [0, 0.5, -1], 0.35); lapp([[-0.5, 1.2, -1.5], [-0.3, 1.2, -1.5], [-0.1, 1.53, -1.16], [-0.35, 1.53, -1.16]], '#a8d8e8', [0, 0.5, -1], 0.4);
  lapp([[-0.38, 0.5, -1.96], [0.38, 0.5, -1.96], [0.38, 0.7, -1.95], [-0.38, 0.7, -1.95]], '#f8f8f0', [0, 0, -1], 0.3); lapp([[-0.26, 0.57, -1.97], [0.26, 0.57, -1.97], [0.26, 0.64, -1.97], [-0.26, 0.64, -1.97]], '#404050', [0, 0, -1], 0.4);
  lapp([[-0.2, 1.63, -1.0], [0.2, 1.63, -1.0], [0.2, 1.63, 0.1], [-0.2, 1.63, 0.1]], OR, [0, 1, 0], 0.7);
  return y;
})();
const srBild = (i) => figur('b-sr-bil' + i, 64, 46, (y) => rita3d(y, srBil, { v: i * 0.085, h: 2.5, d: 7.5, F: 118, cx: 32, cy: -9.5 }));
const srTrad = (typ) => figur('b-sr-trad' + typ, 40, 56, (y) => {
  if (typ === 2) { for (let k = 0; k < 5; k++) { const Y = 6 + k * 9, b = 5 + k * 2.4; for (let j = 0; j < 14; j++) { const w = (b * j) / 13; if (Y + j > 51) break; R(y, 20 - w, Y + j, w * 2, 1, j > 11 ? '#1c4440' : '#2c6c50'); R(y, 20 - w, Y + j, w * 0.8, 1, '#50946a'); } } R(y, 18, 50, 4, 5, '#5c3830'); return; }
  const bj = typ === 1; cyl(y, bj ? 18 : 17, 26, bj ? 4 : 6, 29, bj ? '#e8e0d8' : '#8a5438'); if (bj) for (const j of [32, 37, 43, 48]) R(y, 18 + (j % 3), j, 2, 1, '#484048');
  lin(y, 20, 34, 27, 27, 2, bj ? '#c8c0c0' : '#6c3c30'); lin(y, 19, 36, 12, 29, 2, bj ? '#f0e8e0' : '#8a5438');
  const f = bj ? '#f0b828' : '#e06028'; klot(y, 26, 24, 11, 9, f, false); klot(y, 12, 23, 10, 9, f, false); klot(y, 20, 14, 13, 11, f, false); klot(y, 17, 24, 8, 6, f, false);
  const r = ramp(f); for (const [a, b] of [[10, 18], [15, 9], [22, 7], [25, 19], [8, 25], [18, 20], [29, 23]]) { R(y, a, b, 3, 1, r.ljus); R(y, a + 1, b + 1, 3, 1, r.lo); }
});
const srMur = () => figur('b-sr-mur', 34, 13, (y) => { for (const [a, b, w, h, f] of [[1, 5, 9, 7, '#9890a0'], [10, 6, 8, 6, '#b0a8b0'], [18, 5, 8, 7, '#888098'], [26, 6, 7, 6, '#a8a0a8'], [4, 1, 9, 5, '#b8b0b8'], [13, 2, 9, 4, '#9890a0'], [22, 1, 8, 5, '#b0a8b0']]) { const r = ramp(f); R(y, a, b, w, h, r.base); R(y, a, b, w, 1, r.ljus); R(y, a, b + h - 1, w, 1, r.dk); R(y, a + w - 1, b, 1, h, r.lo); } });
function segoRally(x, t) {
  const { W, H, HOR, PER, FART, LOOP } = SR, fas = mod(t, PER), s = fas * FART, a0 = (fas / PER) * PI2, bend = Math.sin(a0), sladd = Math.sin(a0 - 0.6), lat = -0.18 * bend;
  const bak = fast('b-sr-bak', 260, HOR, (y) => {
    toning(y, 0, 0, 260, HOR - 8, ['#3c80d8', '#68a8e8', '#a0d0f0', '#f8e8c8', '#ffd8a0']);
    for (const [X, Y, w] of [[28, 13, 17], [112, 7, 22], [206, 17, 15]]) { for (const [q, h, z] of [[-0.6, 0, 0.42], [0.1, -3, 0.55], [0.7, 0, 0.36]]) klot(y, X + q * w, Y + h, w * z, w * z * 0.55, '#fff4e4', false); R(y, X - w, Y + 3, w * 2, 2, '#e8d0d0'); }
    R(y, 0, HOR - 13, 260, 13, '#3888b8'); R(y, 0, HOR - 13, 260, 1, '#a8e0e8'); for (let i = 0; i < 40; i++) R(y, hash(i, 1) * 256, HOR - 11 + Math.floor(hash(i, 2) * 8), 4 + hash(i, 3) * 6, 1, i % 3 ? '#58a8d0' : '#d8f0e8');
    // uddar och en fyr
    for (const [X, w, h, f] of [[60, 34, 11, '#8878a8'], [220, 46, 15, '#8878a8'], [30, 26, 7, '#a07868'], [188, 38, 9, '#a07868']]) { const r = ramp(f); for (let i = -w; i <= w; i++) { const q = Math.max(0, Math.round(h * (1 - (i / w) ** 2) + Math.sin(i / 4))); R(y, X + i, HOR - 5 - q, 1, q, i > w * 0.25 ? r.lo : r.base); R(y, X + i, HOR - 5 - q, 1, 2, r.hi); } }
    R(y, 198, HOR - 32, 6, 18, '#f8f4e8'); R(y, 202, HOR - 32, 2, 18, '#c8b8c0'); for (const j of [28, 20]) { R(y, 198, HOR - j, 6, 4, '#d84038'); R(y, 202, HOR - j, 2, 4, '#982838'); } R(y, 197, HOR - 33, 8, 1, '#403848'); R(y, 199, HOR - 37, 4, 4, '#ffe890'); R(y, 198, HOR - 39, 6, 2, '#d84038');
    for (let i = 0; i < 260; i++) { const h = 4 + Math.round(Math.sin(i / 260 * PI2 * 6) * 1.6 + Math.sin(i / 260 * PI2 * 17)); R(y, i, HOR - h, 1, h, '#b89038'); P(y, i, HOR - h, '#e8c860'); } for (let i = 4; i < 260; i += 13) { ell(y, i, HOR - 5, 3.5, 3, i % 3 ? '#c85830' : '#d89828'); ell(y, i - 1, HOR - 6, 2, 1.4, i % 3 ? '#e88848' : '#f0c850'); }
  });
  const ox = Math.round(mod(-bend * 26 + 60, 260)); x.drawImage(bak, -ox, 0); if (ox > 100) x.drawImage(bak, 260 - ox, 0);
  const cxs = (p) => W / 2 + bend * 70 * (1 - p) * (1 - p) - lat * 62 * p, hw = (p) => 62 * p;
  for (let y = HOR; y < H; y++) {
    const p = (y - HOR + 1) / (H - HOR), w = s + 30 / p, q = Math.floor(w / 14) & 1, c = cxs(p), b = hw(p);
    R(x, 0, y, W, 1, q ? '#d0a840' : '#c49a38'); R(x, c - b * 1.75, y, b * 3.5, 1, q ? '#b8a048' : '#a89040'); R(x, c - b * 1.22, y, b * 2.44, 1, q ? '#9c6c48' : '#8c6040');
    R(x, c - b, y, b * 2, 1, q ? '#dcb488' : '#d4aa7e'); R(x, c + b * 0.72, y, b * 0.28, 1, q ? '#c89c74' : '#c0926c'); R(x, c - b, y, Math.max(1, b * 0.05), 1, '#f0d0a4');
    for (const sp of [-0.42, 0.42]) { R(x, c + sp * b - b * 0.08, y, Math.max(1, b * 0.16), 1, q ? '#b48864' : '#ac805c'); if (b > 20) R(x, c + sp * b - b * 0.08, y, 1, 1, '#946848'); }
    if (p > 0.2) for (const sida of [-1, 1]) { const k = Math.floor(w / 2.2), h = hash(k, sida + 9); if (h > 0.5) R(x, c + sida * b * (1.3 + h * 0.9), y, Math.max(1, p * 5), 1, h > 0.75 ? '#f0d068' : '#8a7830'); }
  }
  const ritas = [];
  for (let i = 0; i < 20; i++) for (const sida of [-1, 1]) {
    const z = mod(i * 28 + (sida > 0 ? 14 : 0) - s, LOOP) / 30 + 0.35; if (z < 0.6 || z > 17) continue;
    const p = 1 / z, mur = i % 5 === 2, lx = sida * (mur ? 1.42 : 1.7 + hash(i, sida + 5) * 0.9), gx = cxs(p) + lx * hw(p), gy = HOR + p * (H - HOR); if (gx < -60 || gx > W + 60) continue;
    ritas.push({ z, rita: () => { if (mur) return skala(x, srMur(), gx, gy, p * 1.3); if (p > 0.1) ell(x, gx + p * 16, gy, p * 26, Math.max(1, p * 4), '#8a7830'); skala(x, srTrad((i * 7 + (sida > 0 ? 1 : 0)) % 3), gx, gy + 1, p * 1.9); } });
  }
  const zc = mod(280 - s, LOOP) / 30 + 0.35;
  if (zc > 0.6) { const p = 1 / zc, gy = HOR + p * (H - HOR), c = cxs(p), b = hw(p) * 1.25, topp = gy - p * 74; ritas.push({ z: zc, rita: () => {
    for (const q of [-1, 1]) { const w = Math.max(1, p * 5); R(x, c + q * b - w / 2, topp, w, gy - topp, '#f8ecd0'); R(x, c + q * b + w * 0.1, topp, w * 0.4, gy - topp, '#c8a890'); R(x, c + q * b - w, gy - p * 6, w * 2, p * 6, '#18a8a0'); }
    const ban = fast('b-sr-ban', TW($t('CHECK POINT'), BIG) + 20, 15, (y) => { const w = y.canvas.width; R(y, 0, 0, w, 15, '#18a8a0'); R(y, 0, 0, w, 2, '#80e8d0'); R(y, 0, 13, w, 2, '#0c6470'); for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) for (const X of [0, w - 8]) R(y, X + j * 2, 3 + i * 3, 2, 3, (i + j) % 2 ? '#f8ecd0' : '#282838'); T(y, $t('CHECK POINT'), 10, 4, '#ffffff', BIG); });
    x.drawImage(ban, Math.round(c - b), Math.round(topp), Math.max(2, Math.round(b * 2)), Math.max(1, Math.round(p * 18)));
  } }); }
  ritas.sort((a, b) => b.z - a.z).forEach((o) => o.rita());
  // bilen med damm och höstlöv
  const bx = W / 2 + Math.round(sladd * 5), by = H - 7, i = Math.round(sladd * 8), sk = Math.floor(t * 15) % 3 === 0 ? 1 : 0;
  ell(x, bx, by, 23, 4, '#8c6040');
  for (let k = 0; k < 14; k++) { const l = mod(t * 1.5 + k / 14, 1), q = k % 2 ? 1 : -1, r = 2 + l * 5 * (0.6 + Math.abs(sladd) * 0.5); if (l > 0.86) continue; ell(x, bx + q * 13 + sladd * l * 30 + q * l * 9, by - 1 - l * 11, r, r * 0.75, l < 0.35 ? '#f0d4a8' : l < 0.65 ? '#e0bc90' : '#d0a87c'); }
  x.drawImage(srBild(i), bx - 32, by - 42 - sk);
  for (let k = 0; k < 7; k++) { const l = mod(t * 0.5 + k / 7, 1), X = mod(hash(k, 3) * W + l * 40 - bend * 30, W), Y = 30 + l * 70; R(x, X, Y, 2, 1, k % 2 ? '#e06028' : '#f0b828'); P(x, X + (Math.floor(t * 8 + k) % 2), Y + 1, '#a03820'); }
  const tid = Math.ceil(40 - fas + (fas > 4 ? 8 : 0)), ts = String(tid), MO = '#203050';
  TKS(x, $t('TIME'), W / 2 - TW($t('TIME')) / 2, 4, '#ffffff', MO, SMALL); TKS(x, ts, W / 2 - TW(ts, BIG, 2) / 2, 12, '#ffd840', MO, BIG, 2);
  TKS(x, $t('POS') + ' 3/15', 4, 4, '#ffffff', MO, SMALL); TKS(x, $t('LAP 1/3'), W - 4 - TW($t('LAP 1/3')), 4, '#ffffff', MO, SMALL);
  if (fas > 3.9 && fas < 5.4 && Math.floor(fas * 5) % 3) { const c = $t('CHECK POINT!'); TKS(x, c, W / 2 - TW(c, BIG) / 2, 34, '#ffffff', '#c03828', BIG); TKS(x, $t('EXTENDED TIME'), W / 2 - TW($t('EXTENDED TIME')) / 2, 46, '#ffd840', MO, SMALL); }
  const fart = String(118 + Math.round(Math.sin(a0 * 2) * 14 + Math.abs(bend) * 10)), va = 0.5 + Math.sin(a0 * 3) * 0.25;
  for (let k = 0; k < 10; k++) { const p = k / 9 < va + 0.1; R(x, W - 34 + k * 3, H - 6 - k * 0.7, 2, 3 + k * 0.7, !p ? MO : k > 7 ? '#f04838' : k > 5 ? '#ffd840' : '#40e0c0'); }
  TKS(x, fart, W - 5 - TW(fart, BIG), H - 23, '#ffffff', MO, BIG); TKS(x, $t('KM/H'), W - 26 - TW($t('KM/H')), H - 20, '#c8f0f0', MO, SMALL);
}

// ======================================================================
// ---------- 1996 KRASCH KOALA ----------
// Koalan balanserar framlänges på en jättestor rullande melon genom vildmarken i kvällssol och kraschar rakt igenom
// höbalar. Eukalyptusblad fångas i luften. Allt på stigen dyker upp under kameran och försvinner bort mot horisonten.
const CB = { W: 160, H: 120, HOR: 44, PER: 6, VZ: 2.1, ZC: 1 / 0.7 };
const CB_SAKER = [{ typ: 'ho', tid: 1.4, lat: -0.42 }, ...[2.25, 2.45, 2.65].map((tid, i) => ({ typ: 'blad', tid, lat: i * 0.04 })), { typ: 'ho', tid: 3.7, lat: 0.42 }, ...[4.6, 4.8, 5.0].map((tid, i) => ({ typ: 'blad', tid, lat: 0.22 - i * 0.06 }))];
// melonen: klot där ränderna räknas fram på den rullande ytan
const cbMelon = (b) => figur('b-cb-melon' + b, 42, 40, (y) => {
  const r = 18.5, v = (b / 12) * (PI2 / 6);
  for (let j = 0; j < 40; j++) for (let i = 0; i < 42; i++) {
    const X = (i + 0.5 - 21) / r, Y = (j + 0.5 - 20) / r, q = X * X + Y * Y; if (q >= 1) continue;
    const Z = Math.sqrt(1 - q), a = Math.atan2(Y, Z) - v, rand = mod(a + Math.sin(X * 9) * 0.09, PI2 / 6) < 0.42, d = -(X * 0.55 + Y * 0.8) + Z * 0.35, rp = ramp(rand ? '#287848' : '#78c048');
    P(y, i, j, d > 0.92 ? rp.ljus : d > 0.5 ? rp.hi : d > -0.12 ? rp.base : d > -0.6 ? rp.lo : rp.dk);
  }
});
// koalan framifrån; b = 0–7 i trampcykeln, krasch = armarna upp
const cbKoala = (b, krasch) => figur(`b-cb-koala${b}${krasch}`, 46, 46, (y) => {
  const G = '#98a0b8', L = '#e8e4ec', D = '#5c6080', s = Math.sin((b / 8) * PI2), g = Math.round(Math.abs(s) * 2), r = ramp(G);
  for (const q of [-1, 1]) { const u = q * s, Y = 40 - Math.max(0, u) * 5; lin(y, 23 + q * 4, 33 - g, 23 + q * 6, Y - 2, 5, u > 0 ? G : r.lo); ell(y, 23 + q * 7, Y, 4.6, 3, u > 0 ? L : r.hi); R(y, 23 + q * 7 - 2, Y + 1, 1, 1, D); R(y, 23 + q * 7 + 1, Y + 1, 1, 1, D); }
  klot(y, 23, 29 - g, 9, 8.5, G, false); ell(y, 23, 31 - g, 5.5, 6, L);
  for (const q of [-1, 1]) { const u = krasch ? -9 : Math.round(q * s * 4) - 1; lin(y, 23 + q * 8, 26 - g, 23 + q * 15, 27 - g + u, 4, q < 0 ? G : r.lo); ell(y, 23 + q * 16, 27 - g + u, 3, 3, q < 0 ? r.hi : G); }
  // orange halsduk med knut
  R(y, 15, 22 - g, 16, 4, '#f07828'); R(y, 15, 22 - g, 16, 1, '#ffb868'); R(y, 16, 25 - g, 14, 1, '#a84020'); lin(y, 27, 25 - g, 30, 30 - g, 3, '#f07828');
  // stora ludna öron, huvud, flygarglasögon i pannan, stor nos
  for (const q of [-1, 1]) { const X = 23 + q * 12; klot(y, X, 9 - g, 7, 7, G, false); ell(y, X, 10 - g, 4, 4.4, '#f0c0c8'); for (const [a, c] of [[-3, 13], [0, 15], [3, 13]]) R(y, X + a, c - g, 2, 2, L); }
  klot(y, 23, 14 - g, 12, 10, G, false); ell(y, 23, 19 - g, 7, 4, L);
  R(y, 13, 5 - g, 20, 3, '#6c4028'); for (const q of [-1, 1]) { ell(y, 23 + q * 5, 6.5 - g, 4.6, 3.6, '#d89838'); ell(y, 23 + q * 5, 6.5 - g, 3.2, 2.4, '#58c0e0'); R(y, 23 + q * 5 - 2, 5 - g, 2, 1, '#ffffff'); }
  for (const q of [-1, 1]) { ell(y, 23 + q * 6.5, 13.5 - g, 2.6, 3.2, '#ffffff'); R(y, 22 + q * 6, 12 - g, 2, 4, '#201c30'); P(y, 22 + q * 6, 12 - g, '#ffffff'); ell(y, 23 + q * 9, 18 - g, 1.8, 1.2, '#f0a0a8'); }
  ell(y, 23, 15.5 - g, 3, 4.4, '#383450'); R(y, 21, 13 - g, 2, 2, '#8884a8');
  if (krasch) { ell(y, 23, 21.5 - g, 3.4, 2.2, '#802838'); R(y, 21, 20 - g, 4, 1, '#ffffff'); } else { R(y, 20, 21 - g, 6, 1, '#803040'); P(y, 19, 20 - g, '#803040'); P(y, 26, 20 - g, '#803040'); }
});
const cbHo = () => figur('b-cb-ho', 34, 28, (y) => { klot(y, 17, 14, 14, 12.5, '#e8b848', false); ell(y, 15, 13, 10, 9.6, '#c89030'); ell(y, 15, 13, 8, 7.6, '#f0cc68'); ell(y, 15, 13, 5.6, 5.2, '#c89030'); ell(y, 15, 13, 4, 3.6, '#f0cc68'); ell(y, 15, 13, 1.6, 1.6, '#a06820'); for (const [a, b] of [[4, 24], [28, 22], [25, 3], [8, 2]]) lin(y, a, b, a + 3, b + 1, 1, '#ffe490'); R(y, 27, 7, 1, 14, '#a84020'); });
const CB_BLAD = ['....gG...', '..gGGGG..', '.gGHGGGg.', 'gGGGHGGg.', 'gGGGGHGg.', '.gGGGGHg.', '..ggGGgH.', '....gg.kk'], CB_BP = { g: '#287858', G: '#58b888', H: '#c0f0c0', k: '#886040' };
const cbVaxt = (typ) => figur('b-cb-v' + typ, 48, 64, (y) => {
  if (typ === 0) {   // eukalyptus med ljus, vriden stam och lövmoln
    for (let j = 0; j < 40; j++) { const X = 21 + Math.sin(j / 9) * 2.4, w = 5 + (j > 34 ? (j - 34) * 0.7 : 0); R(y, X, 23 + j, w, 1, '#e0c8b8'); R(y, X, 23 + j, 1, 1, '#fff0e0'); R(y, X + w - 2, 23 + j, 2, 1, '#a88088'); if (j % 9 < 4) R(y, X + 1, 23 + j, 2, 1, '#c89c88'); }
    lin(y, 22, 34, 12, 23, 3, '#e0c8b8'); lin(y, 25, 32, 36, 21, 3, '#b89090'); for (const [a, b, c, d] of [[12, 21, 10, 6], [36, 19, 10, 7], [24, 11, 14, 9], [22, 22, 8, 4]]) klot(y, a, b, c, d, '#688c68', false);
    for (const [a, b] of [[14, 8], [24, 5], [32, 14], [8, 18], [38, 17], [20, 13]]) { R(y, a, b, 4, 1, '#b0c890'); R(y, a + 1, b + 2, 3, 1, '#485c68'); }
  } else if (typ === 1) {   // termitstack
    for (let j = 0; j < 38; j++) { const w = 4 + j * 0.3 + Math.sin(j / 3) * 1.4; R(y, 24 - w, 25 + j, w * 2, 1, '#b85838'); R(y, 24 - w, 25 + j, w * 0.6, 1, '#e08850'); R(y, 24 + w * 0.35, 25 + j, w * 0.65, 1, '#7c3448'); } for (let j = 0; j < 16; j++) { R(y, 33 - 1 - j * 0.15, 46 + j, 5 + j * 0.3, 1, '#a04c38'); } for (const [a, b] of [[23, 34], [20, 45], [26, 52]]) ell(y, a, b, 1.6, 2, '#582438');
  } else for (let k = 0; k < 13; k++) { const a = -Math.PI * (0.12 + 0.76 * k / 12); lin(y, 24 + Math.cos(a) * 3, 62, 24 + Math.cos(a) * 19, 62 + Math.sin(a) * 17, 2, ['#a89838', '#d8c860', '#788040'][k % 3]); }
});
function kraschKoala(x, t) {
  const { W, H, HOR, PER, VZ, ZC } = CB, fas = mod(t, PER), sving = Math.sin((fas / PER) * PI2);
  const cxs = (p) => W / 2 + sving * 26 * (1 - Math.min(1, p)) ** 2, hw = (p) => p * 56, BW = W + 24;
  x.drawImage(fast('b-cb-bak', BW, HOR + 4, (y) => {
    toning(y, 0, 0, BW, HOR, ['#6060b0', '#b070b0', '#f08890', '#ffb878', '#ffe8a8']);
    ell(y, 62, 32, 13, 13, '#ffe090'); ell(y, 62, 32, 10, 10, '#fff4c8'); for (const [a, b, w] of [[30, 12, 26], [120, 9, 34], [96, 19, 18]]) { R(y, a, b, w, 2, '#ffc0a8'); R(y, a + 5, b - 1, w - 12, 1, '#ffe0c0'); R(y, a + 3, b + 2, w - 9, 1, '#d08098'); }
    // runda röda klippor i två led
    for (const [X, w, h, f] of [[26, 34, 15, '#a86098'], [140, 44, 19, '#a86098'], [96, 24, 10, '#a86098'], [4, 26, 13, '#c85848'], [172, 30, 15, '#c85848'], [118, 17, 9, '#c85848']]) { const r = ramp(f); for (let i = -w; i <= w; i++) { const q = Math.round(h * (1 - Math.abs(i / w) ** 3.4) + Math.sin(i / 3) * 0.7); R(y, X + i, HOR - q, 1, q, i < -w * 0.3 ? r.base : i < w * 0.45 ? (mod(i, 9) < 2 ? r.lo : r.base) : r.lo); if (q > 2) R(y, X + i, HOR - q, 1, 2, r.hi); } }
    for (let i = 0; i < BW; i++) { const h = 3 + Math.round(Math.sin(i / 7) + Math.sin(i / 3) * 0.8); R(y, i, HOR - h, 1, h + 4, '#687058'); P(y, i, HOR - h, '#a8a068'); }
  }), Math.round(sving * 7) - 12, 0);
  for (let y = HOR; y < H; y++) {
    const p = (y - HOR + 1) / (H - HOR), w = 10 / p - fas * VZ * 10, q = mod(w, 6.3) < 3.15, c = cxs(p), b = hw(p);
    R(x, 0, y, W, 1, q ? '#d08448' : '#c87840'); R(x, c - b * 1.7, y, b * 3.4, 1, q ? '#c06c40' : '#b86438'); R(x, c - b * 1.12, y, b * 2.24, 1, q ? '#8c4040' : '#84383c');
    R(x, c - b, y, b * 2, 1, q ? '#e8a468' : '#e09a60'); R(x, c + b * 0.7, y, b * 0.3, 1, q ? '#d08858' : '#c87e50'); R(x, c - b, y, Math.max(1, b * 0.05), 1, '#ffd098');
    R(x, c - b * 0.2, y, b * 0.4, 1, q ? '#d89460' : '#d08a58');
  }
  const ritas = [], djup = (tid) => { const dt = mod(fas - tid + PER / 2, PER) - PER / 2; return { dt, z: ZC + dt * VZ }; }, pc = 1 / ZC;
  for (let j = 0; j < 15; j++) for (const sida of [-1, 1]) { const { z } = djup(j * 0.4 + (sida > 0 ? 0.2 : 0)); if (z < 0.5) continue; const p = 1 / z, typ = [0, 2, 0, 1, 2][(j + (sida > 0 ? 2 : 0)) % 5], X = cxs(p) + sida * (1.55 + hash(j, sida + 3) * 0.7) * hw(p), Y = HOR + p * (H - HOR); ritas.push({ z, rita: () => { if (p > 0.15) ell(x, X + p * 12, Y, p * 22, Math.max(1, p * 4), '#8c4040'); skala(x, cbVaxt(typ), X, Y + 1, p * (typ ? 1.3 : 2)); } }); }
  let l = 0; for (const o of CB_SAKER) if (o.typ === 'ho') l += o.lat * Math.max(0, 1 - Math.abs(fas - o.tid + 0.1) / 0.7) * 1.2;
  const koalaX = Math.round(cxs(pc) + l * hw(pc)), koalaY = Math.round(HOR + pc * (H - HOR)); let blad = 0, krasch = 0;
  for (const o of CB_SAKER) {
    const { dt, z } = djup(o.tid), p = 1 / z;
    if (o.typ === 'blad') {
      if (fas >= o.tid) blad++; if (dt >= 0) { if (dt < 0.4) { const k = mjuk(dt / 0.4); ritas.push({ z: 0, rita: () => spr(x, CB_BLAD, Math.round(koalaX + (5 - koalaX) * k), Math.round(koalaY - 60 + (4 - koalaY + 60) * k), CB_BP) }); } continue; }
      if (z < 0.5) continue;
      ritas.push({ z, rita: () => skala(x, figur('b-cb-blad', 11, 10, (y) => spr(y, CB_BLAD, 1, 1, CB_BP)), cxs(p) + o.lat * hw(p), HOR + p * (H - HOR) - p * 58 + Math.sin(t * PI2 + o.tid) * 2 * p, p * 1.5) }); continue;
    }
    if (dt > -0.12 && dt < 0.5) krasch = 1;
    if (dt < 0) { if (z < 0.5) continue; ritas.push({ z, rita: () => { ell(x, cxs(p) + o.lat * hw(p), HOR + p * (H - HOR), p * 26, p * 4, '#a85c48'); skala(x, cbHo(), cxs(p) + o.lat * hw(p), HOR + p * (H - HOR) + 1, p * 1.5); } }); }
    else if (dt < 0.8) { const lx = cxs(pc) + o.lat * hw(pc), ly = koalaY - 12; ritas.push({ z: dt < 0.4 ? 0.1 : ZC + 0.01, rita: () => { for (let i = 0; i < 22; i++) { const a = hash(i, 1) * PI2, v = 24 + hash(i, 9) * 50, X = lx + Math.cos(a) * (12 + v * dt), Y = Math.min(koalaY + 4, ly + Math.sin(a) * (9 + v * dt * 0.7) - 46 * dt + 95 * dt * dt), s = i % 3; lin(x, X, Y, X + Math.cos(a + dt * 6) * 5, Y + Math.sin(a + dt * 6) * 3, s ? 1 : 2, ['#e8b848', '#ffe490', '#b87c28'][s]); } } }); }
  }
  ritas.push({ z: ZC, rita: () => {
    ell(x, koalaX + 3, koalaY + 1, 20, 4, '#8c4040'); const hopp = krasch ? 3 : 0;
    x.drawImage(cbMelon(Math.floor(mod(-fas * 24, 12))), koalaX - 21, koalaY - 38); x.drawImage(cbKoala(Math.floor(fas * 14) % 8, krasch), koalaX - 23 + Math.round(Math.sin(fas / PER * PI2 * 4) * 1.4), koalaY - 78 - hopp);
    for (let i = 0; i < 6; i++) { const q = mod(t * 2 + i / 6, 1); ell(x, koalaX + (i % 2 ? 1 : -1) * (13 + q * 9), koalaY - q * 5, 1.5 + q * 2, 1 + q * 1.6, '#f0b880'); }
  } });
  ritas.sort((a, b) => b.z - a.z).forEach((o) => o.rita());
  spr(x, CB_BLAD, 4, 4, CB_BP); TKS(x, String(12 + blad), 16, 4, '#fff0b0', '#582438', BIG);
  for (const q of [-1, 1]) { ell(x, W - 25 + q * 5, 6, 3, 3, '#98a0b8'); ell(x, W - 25 + q * 5, 6, 1.6, 1.6, '#f0c0c8'); } ell(x, W - 25, 9, 5.4, 4.6, '#98a0b8'); R(x, W - 26, 8, 2, 4, '#383450'); P(x, W - 28, 8, '#201c30'); P(x, W - 23, 8, '#201c30'); TKS(x, '4', W - 13, 4, '#fff0b0', '#582438', BIG);
}

// ======================================================================
// ---------- 1996 PIPO 64 ----------
// En hel ö i 3D: Pipo springer varvet runt på stranden medan kameran följer med. Fjäll med snö, vattenfall, kvarn med
// snurrande vingar, igloos och granar. Ett varv = en slinga.
const P64 = { PER: 12, N: 24, RING: [0, 1.5, 3, 4.8, 6.6, 8.2, 9.4, 10.9] };
const p64H = (r, i) => { const a = (i / P64.N) * PI2, n = Math.sin(a * 2 + 1) * 0.5 + Math.sin(a * 5) * 0.3 + (hash(i % P64.N, r) - 0.5) * 0.5; return [9, 7.5 + n * 0.5, 5 + n * 0.8, 3 + n * 0.8, 1.9 + n * 0.5, 1.2 + n * 0.25, 0.55, 0.05][r]; };
const p64Pkt = (r, i) => { const a = (i / P64.N) * PI2, q = P64.RING[r] * (r > 1 && r < 6 ? 1 + (hash(i % P64.N, r + 9) - 0.5) * 0.12 : 1); return [Math.cos(a) * q, p64H(r, i), Math.sin(a) * q]; };
const P64_O = (() => {
  const ut = [], F = ['#f0f4ff', '#e4ecfc', '#8c84a0', '#5cb050', '#50a448', '#68b850', '#f0d490'];
  for (let r = 0; r < 7; r++) for (let i = 0; i < P64.N; i++) {
    const fors = i === 5 && r > 1 && r < 7, sten = r === 3 && hash(i, 4) > 0.62, f = fors ? '#58b8f0' : r === 2 && hash(i, 3) > 0.6 ? '#e4ecfc' : sten ? '#988ca0' : F[r], c = [0, -14, 0];
    if (r === 0) ut.push({ p: [p64Pkt(0, 0), p64Pkt(1, i), p64Pkt(1, i + 1)], c, f });
    else ut.push({ p: [p64Pkt(r, i), p64Pkt(r + 1, i), p64Pkt(r + 1, i + 1), p64Pkt(r, i + 1)], c, f, plan: r === 6 || fors });
  }
  const pa = (r, a) => [Math.cos(a) * r, Math.sin(a) * r];
  // granar, igloos och kvarnens torn
  for (let i = 0; i < 17; i++) { const a = i * 0.77 + 0.3, r = i % 3 ? 7.4 : 5.6, d = Math.abs(mod(a - 1.44 + Math.PI, PI2) - Math.PI); if (d < 0.3) continue; const [X, Z] = pa(r, a), y = r > 7 ? 1.4 : 2.2, s = 0.8 + hash(i, 6) * 0.4; ut.push(...kon(X, Z, y - 0.4, y + 0.6, 0.14, 0.14, 4, '#7a4c34', { b: 0.6 }), ...kon(X, Z, y + 0.4, y + 1.7 * s, 0.8 * s, 0, 5, '#2c8058', { b: 0.8, a: i }), ...kon(X, Z, y + 1.2 * s, y + 2.5 * s, 0.55 * s, 0, 5, '#e8f0ff', { b: 0.9, a: i })); }
  for (const a of [2.6, 3.05, 5.7]) { const [X, Z] = pa(8.1, a), [dx, dz] = pa(8.95, a); ut.push(...kon(X, Z, 0.8, 1.7, 0.95, 0.85, 7, '#d8e8fc', { b: 0.6 }), ...kon(X, Z, 1.7, 2.25, 0.85, 0.3, 7, '#f4f8ff', { b: 0.7 }), ...kon(dx, dz, 0.7, 1.45, 0.4, 0.34, 6, '#c0d8f4', { b: 0.8 })); }
  const [kx, kz] = pa(7.2, 4.4); ut.push(...kon(kx, kz, 1.0, 4.2, 1.05, 0.7, 8, '#f8ecd8', { b: 1 }), ...kon(kx, kz, 4.2, 5.5, 0.95, 0, 8, '#e04848', { b: 1.2 }));
  return ut;
})();
function pipo64(x, t) {
  const W = 160, H = 120, { PER } = P64, fas = mod(t, PER), v = (fas / PER) * PI2, hopp = [[1.2, 1.9, 9], [2.1, 2.95, 16], [3.15, 4.3, 30], [7, 7.9, 18], [9.6, 10.7, 30]];
  x.drawImage(fast('b-p64', W, H, (y) => { toning(y, 0, 0, W, 60, ['#3888e0', '#68b0f0', '#a8dcf8', '#f0f4e0']); toning(y, 0, 58, W, 62, ['#a0e0e8', '#48b0d8', '#2890cc', '#2078b8']); R(y, 0, 57, W, 1, '#f0fcf0'); }), 0, 0);
  // moln och solglitter vrids med kameran
  for (let k = 0; k < 5; k++) { const X = Math.round(mod(k * 77 + (fas / PER) * 384, 384) - 60), Y = 14 + (k * 11) % 24, m = fast('b-p64-moln', 46, 18, (y) => { for (const [a, b, r] of [[12, 11, 8], [24, 8, 11], [35, 11, 8]]) klot(y, a, b, r, r * 0.62, '#ffffff', false); R(y, 4, 13, 38, 3, '#c8dcf0'); }); if (X < W) x.drawImage(m, X, Y); }
  for (let i = 0; i < 26; i++) { const q = hash(i, 2), Y = 60 + q * q * 56, X = mod(hash(i, 1) * 220 + (fas / PER) * 220 * (1 + (i % 2)), 220) - 30; if (Math.floor(t * 3 + i) % 4) R(x, X, Y, 3 + q * 9, 1, i % 2 ? '#d8f8f8' : '#70c8e0'); }
  const kam = { v, h: 3.5, d: 16.6, F: 112, cx: 80, cy: 56 };
  // skummet runt stranden, sedan ön och kvarnvingarna
  const skum = []; for (let i = 0; i < 48; i++) { const a = (i / 48) * PI2, r = 11.5 + Math.sin(i * 1.3 + t * PI2 * 0.5) * 0.25, q = punkt3(kam, [Math.cos(a) * r, 0, Math.sin(a) * r]); if (q.z > 1) skum.push([q.x, q.y]); } if (skum.length > 2) poly(x, skum, '#c8f8f0');
  const ka = 4.4, kc = [Math.cos(ka) * 7.2, 3.9, Math.sin(ka) * 7.2], ut = [Math.cos(ka), 0, Math.sin(ka)], tv = [-Math.sin(ka), 0, Math.cos(ka)], vingar = [];
  for (let k = 0; k < 4; k++) { const a = (fas / PER) * PI2 * 5 + k * Math.PI / 2, pk = (l, b) => { const X = Math.cos(a) * l - Math.sin(a) * b, Y = Math.sin(a) * l + Math.cos(a) * b; return [kc[0] + ut[0] * 1.05 + tv[0] * X, kc[1] + Y, kc[2] + ut[2] * 1.05 + tv[2] * X]; }; vingar.push({ p: [pk(0.3, -0.06), pk(2.3, -0.06), pk(2.3, 0.5), pk(0.5, 0.5)], c: kc, f: k % 2 ? '#f8d850' : '#ffffff', b: 2, dubbel: true, plan: true }); }
  rita3d(x, P64_O.concat(vingar), kam);
  // fiskar längs stranden; Pipo står framför kameran och ön vrids under honom
  let tagna = 0; const rf = 10.1; let hojd = 0; for (const [a, b, h] of hopp) if (fas > a && fas < b) hojd = Math.sin(((fas - a) / (b - a)) * Math.PI) * h;
  const fisk = []; for (const [n, h] of [[0.6, 0], [1.55, 9], [2.5, 16], [3.75, 30], [5, 0], [5.4, 0], [5.8, 0], [7.45, 18], [10.15, 30]]) { const a = -Math.PI / 2 + (n / PER) * PI2; if (fas > n) { tagna++; const d = fas - n; if (d < 0.35) for (let i = 0; i < 6; i++) { const q = i * PI2 / 6; P(x, 70 + Math.cos(q) * (5 + d * 26), 92 - h + Math.sin(q) * (5 + d * 26), '#fff8b0'); } continue; } const q = punkt3(kam, [Math.cos(a) * rf, 0.75, Math.sin(a) * rf]); if (q.z < 9) fisk.push([q, h]); }
  for (const [q, h] of fisk) { const s = 112 / q.z / 17; ell(x, q.x, q.y + 8 * s, 5 * s, 1.5, '#c09c68'); mkFisk(x, Math.round(q.x), Math.round(q.y - (h + 4) * s), Math.max(1, Math.round(4 * s)), t * PI2 * 0.5); }
  const PX = 70, PY = 109; ell(x, PX, PY, Math.max(5, 11 - hojd * 0.18), 2.4, '#b08c5c');
  const c = hojd > 1 ? pipoSida('hopp', Math.floor(t * (hojd > 18 ? 14 : 5)) % 2) : pipoSida('spring', Math.floor(t * 13) % 6); x.drawImage(c, PX - 17, PY - 32 - Math.round(hojd));
  if (hojd < 1) for (let i = 0; i < 4; i++) { const l = mod(t * 2 + i / 4, 1); ell(x, PX - 10 - l * 12, PY - 1 - l * 5, 1.5 + l * 2, 1.2 + l * 1.4, l < 0.5 ? '#fff0c0' : '#e8cc90'); }
  const M = '#183868'; klot(x, 10, 9, 5.5, 5, PB); ell(x, 12, 10, 3, 3, PV); R(x, 11, 8, 1, 2, PK); R(x, 14, 10, 3, 2, PO); R(x, 6, 13, 9, 2, PR); TKS(x, '×4', 19, 5, '#ffffff', M, BIG);
  mkFisk(x, W - 36, 9, 3, 0); TKS(x, '×' + String(12 + tagna), W - 6 - TW('×12', BIG), 5, '#ffffff', M, BIG);
}

// ======================================================================
// ---------- 1998 MONSTERKOMPIS GUL ----------
// En hamnby uppifrån: barnet i stråhatt går med VOLTIS, en gul salamander med lampa i svansen, in i det höga gräset.
// Där möter de MUSKEN, en blyg lila mus med löv till öron. VOLTIS lyser upp, hjärtan flyger och de blir vänner.
const FM = { W: 160, H: 144, PER: 10.6, STEG: 0.27 };
const FM_KARTA = [
  'TTTTTTTTTTTTTTTTTTTT', 'TTTTTTTTTTTTTTTTTTTT', 'TTTTTTGGGGGGTTTTTTTT', 'TT.f..GGGGGG..ff..TT', 'TT....GGGGGG......TT', 'TT..ff...--..wwww.TT', 'TT.......--..wwww.TT', 'TT..hhhh.--..wwww.TT', 'TT..hhhh.--....f..TT', 'TT..hhhh.--.hhhh..TT',
  'TT..hhhh.--.hhhh..TT', 'TT.......--.hhhh..TT', 'TT..f...s--.hhhh..TT', 'TT.xxxxx.--.......TT', 'TT.f.....--.xxxxx.TT', 'TT..f....--...f...TT', 'TTTTTTTT.--.TTTTTTTT', 'TTTTTTTT.--.TTTTTTTT', 'TTTTTTTT.--.TTTTTTTT', 'TTTTTTTT.--.TTTTTTTT'];
const FM_START = [9, 14], FM_VAG = [...'UUUUUUUUULUU'];
const FMG = { mark: '#a8dc88', markM: '#88c870', markL: '#c8f0a0', vag: '#f0dca8', vagM: '#d8b880', vagL: '#fff0c8', K: '#283048' };
function fmStra(y, X, Y) {
  for (const [a, b] of [[4, 0], [12, 3], [5, 8], [13, 11]]) for (const [d, h, f] of [[-3, 3, '#38885c'], [3, 3, '#38885c'], [-2, 5, '#4ca064'], [2, 5, '#38885c'], [-1, 6, '#80cc74'], [1, 6, '#4ca064'], [0, 8, '#a8e088']]) R(y, X + a + d, Y + b + 7 - h, 1, h, f);
}
function fmKarta(y) {
  const B = 16, ar = (i, j, c) => FM_KARTA[j] && FM_KARTA[j][i] === c;
  FM_KARTA.forEach((rad, j) => [...rad].forEach((c, i) => {
    const X = i * B, Y = j * B; R(y, X, Y, B, B, FMG.mark);
    if ((i + j) % 2) { for (const [a, b] of [[4, 5], [11, 11]]) { P(y, X + a, Y + b, FMG.markM); P(y, X + a + 1, Y + b + 1, FMG.markM); P(y, X + a + 2, Y + b, FMG.markM); } }
    if (c === 'G') { R(y, X, Y, B, B, '#78c070'); fmStra(y, X, Y); }
    else if (c === '-') { R(y, X, Y, B, B, FMG.vag); const v = !ar(i - 1, j, '-'); R(y, v ? X : X + 15, Y, 1, B, FMG.vagM); R(y, v ? X + 1 : X + 14, Y, 1, B, v ? FMG.vagL : FMG.vagM); if (j % 2 === (v ? 0 : 1)) { ell(y, X + 8, Y + 6, 3, 2, FMG.vagM); ell(y, X + 8, Y + 5.6, 2, 1.2, FMG.vagL); } }
    else if (c === 'w') { const L = !ar(i - 1, j, 'w'), H = !ar(i + 1, j, 'w'), U = !ar(i, j - 1, 'w'), N = !ar(i, j + 1, 'w'); R(y, X, Y, B, B, '#58b0e8'); if (U) { R(y, X, Y, B, 3, '#c8a070'); R(y, X, Y + 3, B, 2, '#3888c8'); } if (N) R(y, X, Y + 13, B, 3, '#d8f8f8'); if (L) R(y, X, Y, 2, B, '#c8a070'); if (H) R(y, X + 14, Y, 2, B, '#c8a070'); R(y, X + 4, Y + 8, 5, 1, '#b8e8f8'); if ((i + j) % 3 === 0) { ell(y, X + 10, Y + 7, 4, 2.6, '#38985c'); ell(y, X + 9, Y + 6.5, 2.4, 1.2, '#80d078'); R(y, X + 11, Y + 4, 2, 2, '#f8a0c0'); } }
    else if (c === 'x') { R(y, X, Y + 11, B, 2, FMG.markM); for (let k = 0; k < 2; k++) { const f = k ? '#b8b0c0' : '#a8a0b8'; R(y, X + k * 8, Y + 4, 8, 7, f); R(y, X + k * 8, Y + 4, 7, 2, '#e0d8e0'); R(y, X + k * 8 + 7, Y + 4, 1, 7, '#706888'); R(y, X + k * 8, Y + 10, 8, 1, '#706888'); } }
    else if (c === 's') { R(y, X + 7, Y + 9, 2, 6, '#805030'); R(y, X + 1, Y + 2, 14, 8, FMG.K); R(y, X + 2, Y + 3, 12, 6, '#f0c890'); R(y, X + 2, Y + 3, 12, 1, '#fff0c8'); R(y, X + 4, Y + 5, 8, 1, '#a06838'); R(y, X + 4, Y + 7, 5, 1, '#a06838'); }
  }));
  FM_KARTA.forEach((rad, j) => [...rad].forEach((c, i) => { if (c !== 'T') return; y.drawImage(figur('b-fm-trad', 20, 23, (z) => { R(z, 8, 16, 4, 6, '#885838'); R(z, 11, 16, 1, 6, '#603848'); klot(z, 10, 10, 8.6, 8.8, '#389060', false); for (const [a, b] of [[5, 7], [9, 4], [8, 10], [13, 8]]) { R(z, a, b, 3, 1, '#90d880'); P(z, a + 1, b + 1, '#90d880'); } }), i * B - 2, j * B - 6); }));
  // husen: korallrött tak med pannor, putsad vägg, blomlådor och vimpel
  for (const [hx, hy, tak] of [[4, 7, '#e86858'], [12, 9, '#5888d8']]) {
    const X = hx * B, Y = hy * B, r = ramp(tak);
    R(y, X + 3, Y + 60, 60, 5, FMG.markM); R(y, X + 3, Y + 28, 58, 34, FMG.K); R(y, X + 4, Y + 28, 56, 33, '#fff0d8'); R(y, X + 54, Y + 28, 6, 33, '#e0c8b8'); R(y, X + 4, Y + 57, 56, 4, '#b8a0a8'); R(y, X + 4, Y + 28, 56, 3, '#c8a898');
    for (let j = 0; j < 30; j++) { const w = 26 + Math.min(6, j * 0.5); R(y, X + 32 - w - 1, Y + j - 2, w * 2 + 2, 1, FMG.K); R(y, X + 32 - w, Y + j - 2, w * 2, 1, j < 3 ? r.ljus : j > 26 ? r.dk : j % 6 === 5 ? r.lo : r.base); if (j > 2 && j < 27 && j % 6 < 5) for (let k = (Math.floor(j / 6) % 2) * 4; k < w * 2; k += 8) { P(y, X + 32 - w + k, Y + j - 2, r.lo); if (j % 6 === 0) R(y, X + 33 - w + k, Y + j - 2, 4, 1, r.hi); } }
    R(y, X + 31 - 26, Y - 3, 54, 1, FMG.K); R(y, X + 44, Y - 8, 8, 12, FMG.K); R(y, X + 45, Y - 7, 6, 10, '#c8a898'); R(y, X + 45, Y - 7, 6, 2, '#fff0d8');
    for (const fx of [X + 9, X + 43]) { R(y, fx, Y + 36, 13, 12, FMG.K); R(y, fx + 1, Y + 37, 11, 10, '#80d0f0'); R(y, fx + 1, Y + 37, 11, 3, '#c8f4ff'); R(y, fx + 6, Y + 37, 1, 10, '#ffffff'); R(y, fx - 1, Y + 48, 15, 4, '#a06838'); for (let k = 0; k < 4; k++) R(y, fx + k * 4, Y + 46, 2, 2, k % 2 ? '#ffe060' : '#f87898'); }
    ell(y, X + 32, Y + 44, 7, 7, FMG.K); R(y, X + 25, Y + 44, 14, 17, FMG.K); ell(y, X + 32, Y + 44, 6, 6, '#a06838'); R(y, X + 26, Y + 44, 12, 17, '#a06838'); R(y, X + 28, Y + 41, 2, 20, '#c89058'); R(y, X + 35, Y + 51, 2, 2, '#ffe060');
  }
}
// barnet uppifrån: stråhatt med rött band, turkos tröja
const fmBarn = (hall, b) => figur(`b-fm-barn${hall}${b}`, 20, 24, (y) => {
  const u = hall === 'U', s = b ? 1 : -1;
  for (const q of [-1, 1]) { const f = q * s > 0; R(y, 10 + q * 3 - 2, 17, 4, f ? 5 : 3, '#3858a8'); R(y, 10 + q * 3 - 2 - (u ? 0 : 1), f ? 21 : 19, u ? 4 : 5, 2, '#805038'); }
  ell(y, 10, 15, u ? 5.6 : 4.8, 4.6, '#30b0a8'); R(y, u ? 6 : 5, 13, 2, 4, '#80e0c8'); if (u) { R(y, 7, 12, 6, 6, '#f08050'); R(y, 7, 12, 6, 1, '#ffc090'); R(y, 7, 17, 6, 1, '#a84840'); for (const q of [-1, 1]) R(y, 10 + q * 6 - 1, 13 + (q * s > 0 ? 2 : 0), 2, 4, '#f8c8a0'); } else { R(y, 9 + s * 2, 15, 3, 3, '#f8c8a0'); }
  if (u) { ell(y, 10, 8, 5.6, 5, '#884838'); } else { ell(y, 10, 8.5, 5.6, 5, '#884838'); ell(y, 7.6, 9.5, 4, 3.8, '#f8c8a0'); R(y, 6, 8, 1, 3, FMG.K); P(y, 6, 11, '#f09080'); }
  ell(y, 10, 6.5, 9, 3, '#f0c858'); R(y, 2, 7, 16, 1, '#c08c38'); ell(y, 10, 4.5, 5.4, 3.6, '#ffe088'); R(y, 5, 5, 10, 2, '#e84858');
});
const fmVolt = (hall, b) => figur(`b-fm-volt${hall}${b}`, 22, 22, (y) => {
  const u = hall === 'U', s = b ? 1 : -1; for (const q of [-1, 1]) R(y, 11 + q * 4 - 1, 17 + (q * s > 0 ? 1 : 0), 3, 3, '#e89028');
  if (u) { ell(y, 11, 14, 5, 5, '#f8d030'); R(y, 10, 11, 2, 7, '#e0a020'); lin(y, 11, 17, 14 + s, 19, 2, '#f8d030'); klot(y, 15 + s, 18, 2.6, 2.6, '#fff8b0'); } else { ell(y, 13, 14, 5.6, 4, '#f8d030'); lin(y, 17, 14, 19, 9 + b, 2, '#f8d030'); klot(y, 19, 7 + b, 2.6, 2.6, '#fff8b0'); }
  const X = u ? 11 : 8; for (const q of u ? [-1, 1] : [1]) for (const d of [-3, 0, 3]) lin(y, X + q * 5, 8 + d * 0.5, X + q * 9, 7 + d, 1, '#f07848'); klot(y, X, 9, 6, 5.4, '#f8d030'); if (!u) { R(y, 4, 8, 2, 3, FMG.K); P(y, 4, 8, '#ffffff'); P(y, 7, 11, '#f08858'); }
});
// de stora figurerna i mötet
const fmVoltis = (lyser, blink) => figur(`b-fm-V${lyser}${blink}`, 58, 50, (y) => {
  const G = '#f8d030', O = '#f07848';
  for (const [a, b, c, d] of [[14, 38, 7, 34], [7, 34, 5, 26], [5, 26, 8, 19]]) lin(y, a, b, c, d, 4, '#e0ac20'); for (const [a, b, c, d] of [[14, 37, 7, 33], [7, 33, 5, 25]]) lin(y, a, b, c, d, 1, '#ffe880'); R(y, 6, 16, 5, 4, '#886050'); klot(y, 8.5, 10.5, 6, 6.5, lyser ? '#fff080' : '#e8d8a0'); if (lyser) ell(y, 8, 10, 3, 3.4, '#ffffff');
  for (const X of [17, 33]) { ell(y, X + 1, 46, 4.6, 2.6, '#c88818'); R(y, X - 2, 40, 6, 6, '#e0ac20'); }
  klot(y, 25, 36, 14, 10, G, false); ell(y, 28, 40, 9, 5, '#fff4b8'); for (const X of [24, 39]) { R(y, X - 2, 40, 6, 6, G); ell(y, X + 2, 46, 5, 2.6, G); R(y, X + 4, 46, 1, 2, '#c88818'); }
  for (const [a, b] of [[17, 8], [15, 16], [18, 25]]) { lin(y, 25, 19, a, b, 3, '#c05038'); lin(y, 25, 18, a, b, 2, O); ell(y, a, b, 2.4, 2.4, '#ffa878'); }
  for (const [a, b] of [[48, 4], [54, 9]]) { lin(y, 45, 13, a, b, 2, O); ell(y, a, b, 2.2, 2.2, '#ffa878'); }
  klot(y, 37, 20, 14.5, 12.5, G); ell(y, 43, 26, 7.5, 5, '#fff4b8');
  if (blink) { R(y, 34, 19, 5, 1, FMG.K); R(y, 45, 19, 4, 1, FMG.K); } else for (const [X, w] of [[34, 5], [45, 4]]) { ell(y, X + w / 2, 18, w / 2 + 0.2, 4, FMG.K); R(y, X + 1, 15, 2, 2, '#ffffff'); P(y, X + w - 2, 20, '#7890c0'); }
  ell(y, 32, 25, 2.6, 1.6, '#f89868'); ell(y, 50, 24, 1.4, 1.6, '#f89868'); R(y, 40, 25, 6, 1, '#985038'); P(y, 39, 24, '#985038'); P(y, 46, 24, '#985038');
});
const fmMusken = (glad, blink) => figur(`b-fm-M${glad}${blink}`, 58, 54, (y) => {
  const L = '#a890e0', V = '#f4ecfc';
  // svans med maskrosboll, kropp, löv till öron, huvud med morrhår
  for (const [a, b, c, d] of [[42, 44, 50, 42], [50, 42, 53, 34], [53, 34, 49, 26]]) lin(y, a, b, c, d, 2, '#8068b8'); for (let k = 0; k < 10; k++) { const a = k * PI2 / 10; lin(y, 48, 21, 48 + Math.cos(a) * 6, 21 + Math.sin(a) * 6, 1, k % 2 ? '#ffffff' : '#d8e8f0'); } ell(y, 48, 21, 2.4, 2.4, '#f8e8b0');
  for (const X of [24, 38]) ell(y, X, 50, 5.6, 2.6, '#f0a0b8'); klot(y, 32, 40, 12, 11, L, false); ell(y, 28, 42, 7, 8, V);
  for (const [a, b, k] of [[13, 10, -0.5], [33, 9, 0.45]]) for (let j = -9; j <= 9; j++) { const w = 6 * Math.sqrt(1 - (j / 9.6) ** 2) * (j < 0 ? 0.55 + (j + 9) / 20 : 1), X = a - k * j * 0.7; R(y, X - w, b + j, w * 2, 1, '#58b068'); R(y, X - w, b + j, w * 0.8, 1, '#98dc80'); R(y, X, b + j, 1, 1, '#287858'); if (j % 4 === 0) R(y, X - 3, b + j, 6, 1, '#287858'); }
  klot(y, 22, 25, 15, 11.5, L); ell(y, 16, 30, 9, 5.6, V);
  if (glad || blink) for (const X of [11, 23]) { R(y, X, 23, 5, 1, FMG.K); if (glad) { P(y, X - 1, 24, FMG.K); P(y, X + 5, 24, FMG.K); } } else for (const [X, w] of [[11, 4], [23, 5]]) { ell(y, X + w / 2, 23, w / 2 + 0.2, 4, FMG.K); R(y, X + 1, 20, 2, 2, '#ffffff'); }
  ell(y, 17, 27.5, 2.2, 1.6, '#f07898'); R(y, 17, 29, 1, 2, '#704880'); R(y, 14, 31, 6, 1, '#704880'); if (glad) ell(y, 17, 32, 2, 1.6, '#d05878'); ell(y, 28, 29, 2.6, 1.6, '#f0a0c8'); ell(y, 8.6, 28, 1.6, 1.4, '#f0a0c8');
  for (const [a, b] of [[2, 27], [1, 31]]) lin(y, 8, 29, a, b, 1, '#706090'); for (const [a, b] of [[36, 27], [36, 32]]) lin(y, 30, 30, a, b, 1, '#706090');
  ell(y, 24, 39, 3, 2.4, L); ell(y, 33, 40, 3, 2.4, L);
});
function fmRuta(x, X, Y, w, h) { R(x, X + 1, Y, w - 2, h, FMG.K); R(x, X, Y + 1, w, h - 2, FMG.K); R(x, X + 1, Y + 1, w - 2, h - 2, '#f8c840'); R(x, X + 2, Y + 2, w - 4, h - 4, '#c88828'); R(x, X + 3, Y + 3, w - 6, h - 6, '#fffaf0'); }
const fmHjarta = (x, X, Y, f, h) => spr(x, ['.HH.FF.', 'HHFFFFF', 'HFFFFFF', '.FFFFF.', '..FFF..', '...F...'], Math.round(X), Math.round(Y), { F: f, H: h });
function fmSkylt(x, X, Y, namn, n) { fmRuta(x, X, Y, 66, 23); T(x, namn, X + 7, Y + 5, FMG.K, SMALL); for (let i = 0; i < 5; i++) fmHjarta(x, X + 7 + i * 10, Y + 12, i < n ? '#f04870' : '#e0d8d0', i < n ? '#ffa8b8' : '#e0d8d0'); }
function fmText(x, rader, n) {
  fmRuta(x, 0, 104, 160, 40); let kvar = n; rader.forEach((r, i) => { T(x, r.slice(0, Math.max(0, kvar)), 11, 113 + i * 13, FMG.K, BIG); kvar -= r.length; });
  if (n > rader.join('').length + 6 && Math.floor(n / 8) % 2) spr(x, ['#####', '.###.', '..#..'], 146, 133, { '#': '#e84858' });
}
function fickmonster(x, t) {
  const { W, H, PER, STEG } = FM, fas = mod(t, PER), GA0 = 0.5, GA1 = GA0 + FM_VAG.length * STEG;
  if (fas < GA1 + 0.5) {
    const n = Math.max(0, Math.min(FM_VAG.length, (fas - GA0) / STEG)), hel = Math.floor(n), pos = [[...FM_START]];
    for (const d of FM_VAG) { const [a, b] = pos[pos.length - 1]; pos.push(d === 'U' ? [a, b - 1] : [a - 1, b]); }
    const vid = (m) => { const h = Math.floor(m), d = m - h, a = pos[h], b = pos[Math.min(pos.length - 1, h + 1)]; return [(a[0] + (b[0] - a[0]) * d) * 16, (a[1] + (b[1] - a[1]) * d) * 16, FM_VAG[Math.min(FM_VAG.length - 1, h)], d > 0.25 && d < 0.75 ? 1 : 0]; };
    const [px, py, rT, fT] = vid(n), kx = Math.round(px - 72), ky = Math.max(0, Math.round(py - 64)); x.drawImage(fast('b-fm-karta', 320, 320, fmKarta), -kx, -ky);
    // blommor som vajar, glitter i dammen, rök ur skorstenarna
    FM_KARTA.forEach((rad, j) => { const Y = j * 16 - ky; if (Y < -16 || Y > H) return; [...rad].forEach((c, i) => { const X = i * 16 - kx, v = Math.floor(t * 2.5 + i) % 2; if (c === 'f') for (const [a, b, f] of [[3, 3, '#f87898'], [10, 8, '#ffe060']]) { R(x, X + a + 1, Y + b + 3, 1, 3, '#38885c'); R(x, X + a + v, Y + b, 3, 3, f); P(x, X + a + 1 + v, Y + b + 1, '#ffffff'); } else if (c === 'w' && (i + j) % 2) R(x, X + 3 + v * 3, Y + 11, 4, 1, '#d8f8ff'); }); });
    for (const [hx, hy] of [[4, 7], [12, 9]]) for (let i = 0; i < 3; i++) { const l = mod(t * 0.5 + i / 3, 1); ell(x, hx * 16 + 48 - kx + l * 7, hy * 16 - 10 - l * 16 - ky, 1.5 + l * 3, 1.5 + l * 2.4, l < 0.6 ? '#ffffff' : '#e0f0e0'); }
    const [qx, qy, rP, fP] = vid(Math.max(0, n - 1)), iGras = (X, Y) => FM_KARTA[Math.round(Y / 16)][Math.round(X / 16)] === 'G';
    const figurer = [[qx, n < 1 ? qy + 16 * (1 - n) : qy, fmVolt(n < 1 ? 'U' : rP, n > 0 && n < 12 ? (n < 1 ? fT : fP) : 0), 11, 20], [px, py, fmBarn(rT, n > 0 && n < 12 ? fT : 0), 10, 23]].sort((a, b) => a[1] - b[1]);
    for (const [X, Y, c, ax, ay] of figurer) { const sx = Math.round(X) + 8 - kx, sy = Math.round(Y) + 14 - ky; ell(x, sx, sy, 6, 2, '#70a868'); x.drawImage(c, sx - ax, sy - ay); if (iGras(X, Y)) for (const a of [-6, -2, 2, 6]) { R(x, sx + a, sy - 4 - (a % 4 ? 1 : 0), 1, 6, '#60b468'); R(x, sx + a + 1, sy - 3, 1, 5, '#38885c'); P(x, sx + a, sy - 5, '#f0e890'); } }
    if (hel >= 12) { const X = Math.round(px) + 8 - kx, Y = Math.round(py) - 20 - ky; R(x, X - 4, Y - 5, 9, 11, FMG.K); R(x, X - 3, Y - 4, 7, 9, '#ffffff'); R(x, X, Y - 3, 1, 4, '#e84858'); P(x, X, Y + 3, '#e84858'); }
    if (fas < GA0) { const k = fas / GA0; for (let j = 0; j < 9; j++) R(x, 0, j * 16, W, Math.round(16 * (1 - k)), '#fffaf0'); }
    if (fas > GA1 + 0.1) { const k = mjuk((fas - GA1 - 0.1) / 0.4); for (let j = 0; j < 9; j++) { const w = Math.round(W * k); R(x, j % 2 ? W - w : 0, j * 16, w, 16, '#fffaf0'); } }
    return;
  }
  // mötet på ängen
  const b0 = GA1 + 0.5, k = fas - b0, T1 = 0.7, T2 = 2.4, T3 = 3.5, in1 = mjuk(k / 0.6), vanner = k > T3 + 0.7;
  x.drawImage(fast('b-fm-ang', W, 104, (y) => {
    toning(y, 0, 0, W, 48, ['#78c8f0', '#b0e4f8', '#e8f8e8']); for (const [a, b] of [[34, 34], [128, 30]]) { klot(y, a, b, 9, 5, '#ffffff', false); klot(y, a + 11, b + 2, 7, 4, '#ffffff', false); }
    for (let i = 0; i < W; i++) { const h = 8 + Math.round(Math.sin(i / 19) * 4 + Math.sin(i / 7)); R(y, i, 52 - h, 1, h, '#68b888'); R(y, i, 52 - h, 1, 2, '#a0dc98'); }
    R(y, 0, 50, W, 54, '#a8dc88'); R(y, 0, 50, W, 1, '#d8f8b0'); for (let j = 0; j < 4; j++) R(y, 0, 56 + j * j * 4, W, 1 + j, '#98d07c'); for (let i = -1; i < 10; i++) fmStra(y, i * 16 + 3, 41); for (const [a, b, f] of [[8, 70, '#f87898'], [78, 66, '#ffe060'], [150, 92, '#f87898'], [72, 96, '#ffffff'], [92, 78, '#f87898']]) { R(y, a + 1, b + 3, 1, 3, '#38885c'); R(y, a, b, 3, 3, f); P(y, a + 1, b + 1, '#fff8c0'); }
  }), 0, 0);
  const lyser = k > T2 + 0.4 ? Math.floor(t * 5) % 3 > 0 ? 1 : 0 : 0, hv = vanner ? Math.abs(Math.sin(k * 7)) * 5 : k > T2 && k < T2 + 0.45 ? Math.sin(((k - T2) / 0.45) * Math.PI) * 9 : 0, hm = vanner ? Math.abs(Math.cos(k * 7)) * 5 : k < 0.6 ? 0 : k < 1 ? Math.abs(Math.sin((k - 0.6) * 8)) * 6 : 0;
  // ljusringar från lampan när VOLTIS kliver fram
  if (k > T2 + 0.4 && k < T3 + 0.7) for (let i = 0; i < 3; i++) { const r = mod((k - T2) * 26 + i * 12, 36) + 7; for (let a = 0; a < 30; a++) if (a % 3) P(x, 23 + Math.cos(a * PI2 / 30) * r, 56 + Math.sin(a * PI2 / 30) * r, r < 24 ? '#ffffff' : '#fff0a0'); }
  const vx = Math.round(14 - (1 - in1) * 80 + (k > T2 ? mjuk((k - T2) / 0.4) * 6 : 0)), mx = Math.round(96 + (1 - in1) * 80 - (vanner ? 8 * mjuk((k - T3 - 0.7) / 0.3) : 0)), bl = mod(k, 2.1) > 1.95 ? 1 : 0;
  ell(x, vx + 27, 97, 21, 4, '#70b868'); ell(x, mx + 31, 97, 19, 4, '#70b868');
  x.drawImage(fmVoltis(lyser, bl), vx, 49 - Math.round(hv)); x.drawImage(fmMusken(vanner ? 1 : 0, bl), mx, 44 - Math.round(hm));
  if (k > T1) fmSkylt(x, 90, 5, $t('MUSKEN'), Math.max(0, Math.min(5, Math.floor((k - T3) / 0.22)))); if (k > T2) fmSkylt(x, 4, 5, $t('VOLTIS'), 5);
  if (vanner) for (let i = 0; i < 6; i++) { const l = mod(k * 0.6 + i / 6, 1); fmHjarta(x, 76 + Math.sin(i * 2.4 + l * 4) * 18, 76 - l * 42, i % 2 ? '#f04870' : '#f8a030', '#ffd0d0'); }
  const skriv = (t0, r) => fmText(x, r, Math.floor((k - t0) * 28)); if (k < T1) fmRuta(x, 0, 104, 160, 40); else if (k < T2) skriv(T1, [$t('EN VILD MUSKEN'), $t('DÖK UPP!')]); else skriv(T2, [$t('KÖR, VOLTIS!')]);
  if (k < 0.25) for (let j = 0; j < 9; j++) R(x, 0, j * 16, W, Math.round(16 * (1 - k / 0.25)), '#fffaf0');
  const ut = (fas - PER + 0.45) / 0.45; if (ut > 0) for (let j = 0; j < 9; j++) R(x, 0, j * 16, W, Math.round(16 * ut), '#fffaf0');
}

export const GLIMTAR = [
  { id: 'marcokart', titel: $t('PIPO KART'), ar: 1992, studio: $t('SVAMPSTUDION'), w: MK.W, h: MK.H, rita: pipoKart },
  { id: 'segorally', titel: $t('TORA RALLY'), ar: 1995, studio: $t('TORA RACING'), w: SR.W, h: SR.H, rita: segoRally },
  { id: 'crash', titel: $t('KRASCH KOALA'), ar: 1996, studio: $t('GRAY WOLF'), w: CB.W, h: CB.H, rita: kraschKoala },
  { id: 'marco64', titel: $t('PIPO 64'), ar: 1996, studio: $t('SVAMPSTUDION'), w: 160, h: 120, rita: pipo64 },
  { id: 'fickmonster', titel: $t('MONSTERKOMPIS GUL'), ar: 1998, studio: $t('CRITTER LAB'), w: FM.W, h: FM.H, rita: fickmonster },
];
