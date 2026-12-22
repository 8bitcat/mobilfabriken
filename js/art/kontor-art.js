// Kontoret i pixel: rummet (vägg + golv efter vald typ), platserna för bord/golv/väggsaker per kontorsnivå
// och den fasta rekvisitan. Omritat i 0.22.0: lugna, platta väggar som låter möblerna synas, stora fönster med utsikt
// (kvarteret från garaget, hela stan från huvudkontoret), solfläckar på golvet och skugga under taket.
// Rummet målas en gång och cachas.
import { Pix, mix, mul, hash, ramp, kant, lada, adring, reflex, disc, glod, VARM, DJUP, SKUGGA } from './kit.js';

export const TAK = 14, VAGG_BOTTEN = 92, GOLV_SLUT = 202;
const W = 384;

// platserna per nivå: bord = arbetsplats (x = bordets vänsterkant, fy = personens fötter),
// golv = (x = mitt, fy = golvkontakt), vagg = (x = mitt, y = överkant). bredd/hojd = världens storlek
// (större kontor går att panorera; panelen nertill täcker de understa 40 pixlarna).
export function layout(niva) {
  switch (niva) {
    case 'garage': return {
      bredd: W, hojd: 202,
      bord: [{ x: 34, fy: 128 }, { x: 150, fy: 128 }],
      golv: [{ x: 14, fy: 106 }, { x: 118, fy: 102 }, { x: 250, fy: 118 }, { x: 338, fy: 150 }],
      vagg: [{ x: 132, y: 30 }, { x: 196, y: 24 }, { x: 258, y: 30 }],
      port: { x: 298, w: 82 }, fonster: [{ x: 60, y: 28, w: 38, h: 32 }], verktyg: { x: 8, y: 36 },
    };
    case 'litet': return rader(W, 2, 3, 8, 4, 38);
    case 'vaning': return rader(W, 3, 4, 12, 5, 44);
    case 'studio': return rader(448, 4, 5, 16, 7, 50);
    default: return rader(576, 4, 8, 18, 9, 54);
  }
}
const STEG_X = 66, RAD_Y = 44, FORSTA = 130;
function rader(bredd, nRader, perRad, nGolv, nVagg, fh) {
  const bord = [];
  const x0 = Math.round((bredd - perRad * STEG_X) / 2) + 2;
  for (let r = 0; r < nRader; r++) for (let k = 0; k < perRad; k++) bord.push({ x: x0 + k * STEG_X, fy: FORSTA + r * RAD_Y });
  const golv = [];
  for (let r = 0; r < nRader && golv.length < nGolv; r++) { golv.push({ x: 14, fy: FORSTA - 6 + r * RAD_Y }); if (golv.length < nGolv) golv.push({ x: bredd - 14, fy: FORSTA - 6 + r * RAD_Y }); }
  const kvar = nGolv - golv.length;
  for (let i = 0; i < kvar; i++) golv.push({ x: Math.round(34 + (i + 0.5) * (bredd - 68) / kvar), fy: 102 });
  const vagg = []; for (let i = 0; i < nVagg; i++) vagg.push({ x: Math.round(56 + (i + 0.5) * (bredd - 112) / nVagg), y: 24 + (i % 2) * 5 });
  const hojd = Math.max(202, FORSTA + (nRader - 1) * RAD_Y + 62);
  return { bredd, hojd, bord, golv, vagg, fonster: [{ x: 7, y: 27, w: 38, h: fh }, { x: bredd - 45, y: 27, w: 38, h: fh }] };
}

// ---------- väggar ----------
function vagg(P, typ, x0, x1) {
  const h = VAGG_BOTTEN - 3 - TAK, w = x1 - x0;
  switch (typ) {
    case 'puts': {
      const c = 0xe2d2b8; P.rect(x0, TAK, w, h, c);
      P.rect(x0, 70, w, 22, 0xb9c4b4); P.hl(x0, 69, w, 0xf6ead2); P.hl(x0, 70, w, 0x94a294);   // målad bröstning
      for (let i = 0; i < w / 14; i++) { const x = x0 + Math.floor(hash(i, 1, 3) * w), y = TAK + Math.floor(hash(i, 2, 3) * 50); P.hl(x, y, 4 + (i % 3) * 2, mix(c, i % 2 ? VARM : SKUGGA, i % 2 ? 0.35 : 0.07)); }
      break;
    }
    case 'panel': {
      const c = 0xa8714a, R = ramp(c);
      for (let x = x0; x < x1; x += 14) {
        P.rect(x, TAK, 14, h, hash(x, 4, 1) > 0.5 ? c : mix(c, R.hi, 0.35)); adring(P, x + 2, TAK, 10, h, c, true);
        P.vl(x, TAK, h, R.dk); P.vl(x + 1, TAK, h, R.hi); P.vl(x + 13, TAK, h, R.lo);
      }
      break;
    }
    case 'kakel':
      for (let y = TAK; y < TAK + h; y += 8) for (let x = x0 - ((y >> 3) & 1) * 6; x < x1; x += 12) {
        const gron = y >= 62 && y < 70, c = gron ? 0x5aa89a : hash(x, y, 6) > 0.82 ? 0xe2eaea : 0xf0f2ee, R = ramp(c);
        P.rect(Math.max(x0, x), y, 12, 8, 0xb4bcc0); P.rect(Math.max(x0, x), y, 11, 7, c); P.hl(Math.max(x0, x), y, 11, gron ? R.hi : 0xffffff); P.hl(Math.max(x0, x), y + 6, 11, gron ? R.lo : 0xd4dcde);
      }
      break;
    case 'glasvagg':
      P.rect(x0, TAK, w, h, 0x9ccdf0); stad(P, x0, TAK, w, h, 'hog');
      for (let x = x0; x < x1; x += 48) { reflex(P, x + 3, TAK, 44, h, 0xffffff, 0.16, (x * 7) % 20 - 8); P.rect(x, TAK, 3, h, 0x5a6478); P.vl(x, TAK, h, 0x98a4b8); P.vl(x + 2, TAK, h, 0x3c4458); }
      P.rect(x0, 54, w, 2, 0x5a6478); P.hl(x0, 54, w, 0x98a4b8);
      break;
    case 'betongvagg': {
      const c = 0x8c8f9c, R = ramp(c); P.rect(x0, TAK, w, h, c);
      for (let x = x0; x < x1; x += 40) { P.rect(x, TAK, 40, h, hash(x, 2, 2) > 0.5 ? c : mix(c, R.hi, 0.25)); P.vl(x, TAK, h, R.lo); P.vl(x + 1, TAK, h, R.hi); for (const y of [34, 72]) for (const dx of [8, 31]) { P.rect(x + dx, y, 2, 2, R.dk); P.px(x + dx, y + 2, R.hi); } }
      P.hl(x0, 54, w, R.lo); P.hl(x0, 55, w, R.hi);
      glod(P, (x0 + x1) / 2, VAGG_BOTTEN - 7, w * 0.7, 12, 0x4ff0ff, 0.22, 3); P.hl(x0, VAGG_BOTTEN - 7, w, 0xc8fbff); P.hl(x0, VAGG_BOTTEN - 6, w, 0x4ff0ff);
      break;
    }
    default: {   // tegel: dämpat, så att möblerna syns – stora stenar i fyra toner och mörkare fog
      const fog = 0x8a5548; P.rect(x0, TAK, w, h, fog);
      const T = [0xb0705a, 0xa96853, 0xb87a62, 0xa06050];
      for (let y = TAK, r = 0; y < TAK + h; y += 6, r++) for (let x = x0 - (r & 1) * 7; x < x1; x += 14) {
        const c = T[Math.floor(hash(x, r, 3) * 4)], a = Math.max(x0, x), b = Math.min(x1, x + 13), hh = Math.min(5, TAK + h - y);
        P.rect(a, y, b - a, hh, c); P.hl(a, y, b - a, mix(c, VARM, 0.17)); if (hh > 4) P.hl(a, y + 4, b - a, mix(c, SKUGGA, 0.16));
        if (hash(x, r, 8) > 0.9) P.hl(a + 3, y + 2, 5, mix(c, SKUGGA, 0.14));
      }
    }
  }
  // skuggan under taket i tre steg, och golvlisten
  P.rect(x0, TAK, w, 12, DJUP, 0.24); P.rect(x0, TAK + 12, w, 5, DJUP, 0.14); P.rect(x0, TAK + 17, w, 5, DJUP, 0.07);
  P.rect(x0, VAGG_BOTTEN - 5, w, 5, 0x6a4c48); P.hl(x0, VAGG_BOTTEN - 5, w, 0xc89c80); P.hl(x0, VAGG_BOTTEN - 4, w, 0x8f6a5c); P.hl(x0, VAGG_BOTTEN - 1, w, 0x3a2838);
}
// ---------- golv ----------
function golv(P, typ, x0, x1, y1 = GOLV_SLUT) {
  const y0 = VAGG_BOTTEN, w = x1 - x0, h = y1 - y0;
  const rutor = (rw, rh, fog, farg) => {
    P.rect(x0, y0, w, h, fog);
    for (let y = y0, r = 0; y < y1; y += rh, r++) for (let x = x0, k = 0; x < x1; x += rw, k++) {
      const c = farg(k, r), R = ramp(c), hh = Math.min(rh - 1, y1 - y);
      P.rect(x, y, rw - 1, hh, c); P.hl(x, y, rw - 1, mix(c, R.hi, 0.75)); P.vl(x, y, hh, mix(c, R.hi, 0.45)); if (hh === rh - 1) P.hl(x, y + hh - 1, rw - 1, mix(c, R.lo, 0.4));
    }
  };
  switch (typ) {
    case 'klinker': rutor(18, 12, 0x9c7a64, (k, r) => [0xd8a884, 0xcf9c78, 0xe0b492][Math.floor(hash(k, r, 2) * 3)]); break;
    case 'schack': rutor(16, 11, 0x5a5668, (k, r) => ((k + r) & 1 ? 0x3c3a4c : 0xe9e2d4)); break;
    case 'stal':
      rutor(48, 22, 0x59607a, (k, r) => ((k + r) & 1 ? 0x8d97ac : 0x9aa4b8));
      for (let y = y0 + 4, r = 0; y < y1 - 2; y += 6, r++) for (let x = x0 + 5 + (r & 1) * 6; x < x1 - 4; x += 12) { P.px(x, y + 1, 0xc4ccdc); P.px(x + 1, y, 0xc4ccdc); P.px(x + 2, y + 1, 0x6e7890); }
      break;
    case 'grasmatta':
      P.rect(x0, y0, w, h, 0x5aa84e);
      for (let y = y0; y < y1; y += 22) P.rect(x0, y, w, 11, 0x66b657);
      for (let i = 0; i < w * h / 34; i++) { const x = x0 + Math.floor(hash(i, 1, 4) * w), y = y0 + 1 + Math.floor(hash(i, 2, 4) * (h - 3)), c = i % 3 ? 0x3f8a42 : 0x92d46c; P.px(x, y, c); P.px(x + 1, y + 1, c); P.px(x + 2, y, c); }
      for (let i = 0; i < w / 22; i++) { const x = x0 + 4 + Math.floor(hash(i, 5, 4) * (w - 8)), y = y0 + 6 + Math.floor(hash(i, 6, 4) * (h - 12)); P.px(x - 1, y, 0xfff8ec); P.px(x + 1, y, 0xfff8ec); P.px(x, y - 1, 0xfff8ec); P.px(x, y + 1, 0xfff8ec); P.px(x, y, 0xffc83c); }
      break;
    case 'parkett': {
      for (let y = y0, r = 0; y < y1; y += 7, r++) for (let x = x0 - (r % 3) * 15; x < x1; x += 45) {
        const c = [0xb87c4c, 0xc48a58, 0xac7042][Math.floor(hash(x, r, 3) * 3)], R = ramp(c), a = Math.max(x0, x), b = Math.min(x1, x + 45), hh = Math.min(7, y1 - y);
        P.rect(a, y, b - a, hh, c); P.hl(a, y, b - a, R.hi); if (hh === 7) P.hl(a, y + 6, b - a, R.dk); if (x > x0) P.vl(x, y, hh, R.dk);
        for (let k = 0; k < 3; k++) { const l = 6 + Math.floor(hash(x, r, k + 5) * 10), s = a + 3 + Math.floor(hash(x, r, k + 9) * 26); if (s + l < b) P.hl(s, y + 2 + k, l, mix(c, R.lo, 0.45)); }
      }
      break;
    }
    case 'marmor':
      rutor(36, 20, 0xb4aab4, (k, r) => ((k + r) & 1 ? 0xefe8e2 : 0xe5dcd8));
      for (let i = 0; i < w * h / 700; i++) { let x = x0 + Math.floor(hash(i, 1, 6) * w), y = y0 + Math.floor(hash(i, 2, 6) * h); for (let k = 0; k < 9; k++) { P.px(x, y, 0xc4b8c4); x += 1; if (hash(i, k, 7) > 0.5) y += hash(i, k, 8) > 0.35 ? 1 : -1; } }
      break;
    case 'neongolv':
      rutor(32, 18, 0x2a1c52, (k, r) => ((k + r) & 1 ? 0x1c1a38 : 0x221f44));
      for (let y = y0 + 17, r = 0; y < y1; y += 18, r++) { P.hl(x0, y, w, r & 1 ? 0xff40c8 : 0x4ff0ff, 0.75); P.hl(x0, y - 1, w, r & 1 ? 0xff40c8 : 0x4ff0ff, 0.16); P.hl(x0, y + 1, w, r & 1 ? 0xff40c8 : 0x4ff0ff, 0.16); }
      for (let x = x0 + 31, k = 0; x < x1; x += 64, k++) P.vl(x, y0, h, k & 1 ? 0x4ff0ff : 0xff40c8, 0.4);
      break;
    default: {   // betong: stora gjutna plattor, några sprickor
      rutor(48, 22, 0x5c5f70, (k, r) => [0x868998, 0x8d90a0, 0x7f8292][Math.floor(hash(k, r, 1) * 3)]);
      for (let i = 0; i < w / 60; i++) { let x = x0 + Math.floor(hash(i, 3, 1) * w), y = y0 + 8 + Math.floor(hash(i, 4, 1) * (h - 20)); for (let k = 0; k < 8; k++) { P.px(x, y, 0x676a7c); P.px(x, y + 1, 0x9a9dac); x += 1; y += hash(i, k, 5) > 0.6 ? 1 : 0; } }
    }
  }
  // väggens skugga på golvet
  P.rect(x0, y0, w, 2, DJUP, 0.34); P.rect(x0, y0 + 2, w, 2, DJUP, 0.2); P.rect(x0, y0 + 4, w, 2, DJUP, 0.1);
}

// ---------- utsikten ----------
// himmel i band, moln och hus: 'lag' = villakvarter (garaget), 'mitt' = tak, 'hog' = skyline
function stad(P, x, y, w, h, typ) {
  const B = [0x6fb4ea, 0x8cc6f0, 0xaad8f4, 0xc8e6f4, 0xe6f0e4];
  for (let j = 0; j < h; j++) P.hl(x, y + j, w, B[Math.min(4, Math.floor(j / h * 5))]);
  P.clip(x, y, x + w, y + h);
  for (let i = 0; i < Math.max(1, w / 34); i++) { const mx = x + 6 + i * 34 + Math.floor(hash(i, 2, w) * 10), my = y + 5 + Math.floor(hash(i, 1, w) * h * 0.22); P.rect(mx, my + 2, 13, 3, 0xf8fbff); P.rect(mx + 3, my, 6, 2, 0xffffff); P.hl(mx + 1, my + 5, 11, 0xd4e6f4); }
  const bas = y + h;
  if (typ === 'lag') {
    P.rect(x, bas - 9, w, 9, 0x6cae58); P.hl(x, bas - 9, w, 0x96d070);
    for (let i = 0; i * 19 < w; i++) { const hx = x + i * 19 + 2, c = [0xe8d2a8, 0xd88c74, 0xa8c4d0][i % 3], t = [0xb8503c, 0x6a5468, 0x9a5a3c][i % 3]; P.rect(hx, bas - 14, 13, 8, c); P.vl(hx + 12, bas - 14, 8, mix(c, SKUGGA, 0.25)); for (let k = 0; k < 5; k++) P.hl(hx - 1 + k, bas - 15 - k, 15 - k * 2, k === 4 ? mix(t, VARM, 0.3) : t); P.rect(hx + 2, bas - 11, 3, 3, 0x5a7a9a); P.rect(hx + 8, bas - 10, 3, 4, 0x6a4438); }
  } else {
    const lager = typ === 'hog' ? [[0xa4c0dc, 0.62, 9], [0x7e9cc4, 0.46, 12], [0x5a769e, 0.3, 14]] : [[0xa4c0dc, 0.42, 10], [0x7a90b4, 0.26, 14]];
    lager.forEach(([c, hf, bw], n) => { for (let i = 0; i * bw < w + bw; i++) { const bh = Math.round(h * hf * (0.55 + hash(i, n, 9) * 0.45)), bx = x + i * bw - (n * 4), by = bas - bh; P.rect(bx, by, bw - 1, bh, c); P.vl(bx, by, bh, mix(c, VARM, 0.3)); P.hl(bx, by, bw - 1, mix(c, VARM, 0.35)); if (n) for (let yy = by + 3; yy < bas - 1; yy += 4) for (let xx = bx + 2; xx < bx + bw - 3; xx += 3) P.px(xx, yy, hash(xx, yy, 4) > 0.55 ? 0xffe9a8 : mix(c, SKUGGA, 0.25)); if (hash(i, n, 3) > 0.75) P.vl(bx + (bw >> 1), by - 4, 4, c); } });
  }
  P.clip();
}
// ---------- fast rekvisita ----------
function fonster(P, x, y, w, h, typ) {
  const k = 0xeae0cc, R = ramp(k);
  P.rect(x - 2, y - 2, w + 4, h + 4, kant(0x9a7a68)); P.rect(x - 1, y - 1, w + 2, h + 2, k); P.hl(x - 1, y - 1, w + 2, R.ljus); P.vl(x + w, y - 1, h + 2, R.lo);
  stad(P, x + 1, y + 1, w - 2, h - 2, typ); reflex(P, x + 1, y + 1, w - 2, h - 2, 0xffffff, 0.26);
  const mx = x + (w >> 1) - 1, my = y + Math.round(h * 0.42);
  P.vl(mx, y, h, k); P.vl(mx + 1, y, h, R.lo); P.hl(x, my, w, k); P.hl(x, my + 1, w, R.lo);
  P.hl(x + 1, y + 1, w - 2, DJUP, 0.22);
  // fönsterbänk med skugga
  P.rect(x - 4, y + h + 1, w + 8, 3, k); P.hl(x - 4, y + h + 1, w + 8, R.ljus); P.hl(x - 4, y + h + 3, w + 8, R.lo); P.hl(x - 4, y + h + 4, w + 8, kant(0x9a7a68)); P.rect(x - 2, y + h + 5, w + 6, 2, DJUP, 0.2);
  // en liten växt på bänken
  P.rect(x + 3, y + h - 2, 5, 3, 0xd07a4c); P.hl(x + 3, y + h - 2, 5, 0xf0a878); for (const [a, b] of [[2, -4], [4, -6], [6, -4], [8, -5], [5, -3]]) { P.px(x + a, y + h + b, 0x6cc05c); P.px(x + a, y + h + b + 1, 0x3f8f4a); }
}
// solfläcken på golvet: fönstrets rutor snett åt höger
function sol(P, x, y, w, len) {
  for (let j = 0; j < len; j++) { if (j === Math.round(len * 0.44)) continue; const ox = Math.floor(j * 0.7); for (let i = 0; i < w; i++) if (i !== (w >> 1)) P.px(x + ox + i, y + j, 0xffeeb4, 0.2 - 0.09 * (j / len)); }
}
function garageport(P, x, y, w, h) {
  const c = 0x8894ac, R = ramp(c);
  P.rect(x - 5, y - 4, w + 9, h + 4, 0x4c4860); P.vl(x - 5, y - 4, h + 4, 0x7c7894); P.hl(x - 5, y - 4, w + 9, 0x7c7894); P.vl(x - 1, y, h, 0x332f48);
  for (let j = 0, r = 0; j < h; j += 13, r++) {
    const hh = Math.min(13, h - j); P.rect(x, y + j, w, hh, c); P.hl(x, y + j, w, R.ljus); P.hl(x, y + j + 1, w, R.hi); if (hh > 11) { P.hl(x, y + j + 11, w, R.lo); P.hl(x, y + j + 12, w, R.dk); }
    for (let k = 0; k < 4; k++) {
      const px = x + 4 + k * 19;
      if (r === 1) { P.rect(px, y + j + 3, 15, 7, 0x3c4a6c); P.hl(px, y + j + 3, 15, 0x28304c); reflex(P, px, y + j + 4, 15, 6, 0xbfe0ff, 0.45); P.hl(px, y + j + 10, 15, R.ljus); }
      else if (hh > 9) { P.box(px, y + j + 3, 15, 7, R.lo); P.hl(px, y + j + 9, 15, R.hi); P.vl(px + 14, y + j + 3, 7, R.hi); }
    }
  }
  P.rect(x + (w >> 1) - 7, y + h - 6, 14, 3, 0x3a3850); P.hl(x + (w >> 1) - 7, y + h - 6, 14, 0xd8e0ee);
  P.rect(x, y + h - 2, w, 2, 0x2c2840);
}
function verktygstavla(P, x, y) {
  const w = 44, h = 32, c = 0xc99a62, R = ramp(c);
  P.rect(x + 2, y + 2, w, h, DJUP, 0.25); P.rect(x - 1, y - 1, w + 2, h + 2, kant(c)); P.rect(x, y, w, h, R.lo); P.rect(x + 1, y + 1, w - 2, h - 2, c); P.hl(x, y, w, R.ljus);
  for (let j = 3; j < h - 2; j += 4) for (let i = 3; i < w - 2; i += 4) P.px(x + i, y + j, R.lo);
  // hammare, skiftnyckel, skruvmejsel, såg, tejp
  P.rect(x + 7, y + 9, 2, 12, 0x9c5a34); P.vl(x + 7, y + 9, 12, 0xd08a54); P.rect(x + 4, y + 5, 8, 4, 0x8890a4); P.hl(x + 4, y + 5, 8, 0xdde4f0); P.hl(x + 4, y + 8, 8, 0x50566c);
  P.rect(x + 15, y + 9, 2, 12, 0xa8b0c2); P.vl(x + 15, y + 9, 12, 0xe4eaf4); P.rect(x + 14, y + 5, 4, 2, 0xa8b0c2); P.px(x + 13, y + 6, 0xa8b0c2); P.px(x + 18, y + 6, 0xa8b0c2); P.rect(x + 14, y + 7, 4, 2, 0x8890a4);
  P.rect(x + 21, y + 5, 3, 7, 0xd84a3c); P.vl(x + 21, y + 5, 7, 0xff9a78); P.vl(x + 22, y + 12, 8, 0xc4ccda);
  P.rect(x + 28, y + 6, 12, 5, 0xc4ccda); P.hl(x + 28, y + 6, 12, 0xf0f4fa); for (let i = 0; i < 12; i += 2) P.px(x + 28 + i, y + 11, 0x9098ac); P.rect(x + 27, y + 6, 3, 5, 0x9c5a34);
  disc(P, x + 34, y + 20, 5, 5, (px, py, t) => P.px(px, py, t < 0.45 ? c : t < 0.75 ? 0xf0b838 : 0xc88a24)); P.px(x + 31, y + 17, 0xffe9a8);
  P.rect(x + 5, y + 24, 16, 4, 0x3c78c8); P.hl(x + 5, y + 24, 16, 0x8cc0f4); P.rect(x + 11, y + 25, 4, 2, 0xf0b838);
}
// glödlampor på en lina, precis under tidningsremsan
function ljusslinga(P, bredd) {
  const S = 96, topp = (x) => { const t = (x % S) / S; return 24 + Math.round(5 * 4 * t * (1 - t)); };
  for (let x = 0; x < bredd; x++) P.px(x, topp(x), 0x3a2838);
  const C = [0xfff0b8, 0xffc848, 0xff9a6c, 0xfff0b8, 0x8cdcb0];
  for (let x = 8, k = 0; x < bredd; x += 16, k++) { const y = topp(x) + 1, c = C[k % 5]; glod(P, x + 1, y + 2, 7, 6, c, 0.3, 3); P.hl(x, y, 2, 0x5a4458); P.rect(x, y + 1, 2, 2, c); P.px(x, y + 1, 0xffffff); }
}
function kartonger(P) {
  const lock = (x, y, w, h, c) => { const R = lada(P, x, y, w, h, 4, c); P.vl(x + (w >> 1) - 1, y, h + 4, 0xf0dcb0); P.vl(x + (w >> 1), y, h + 4, 0xd8bc8c); P.hl(x + 3, y + h, 5, R.dk); P.box(x - 1, y - 1, w + 2, h + 6, kant(c)); };
  P.rect(306, 118, 30, 4, DJUP, 0.26);
  lock(306, 98, 24, 15, 0xc08a56); lock(309, 82, 18, 11, 0xd09a64);
}
// garagets golv: gul parkeringslinje och en oljefläck
function garagegolv(P) {
  P.rect(8, 157, 282, 3, 0xe8b034); P.hl(8, 157, 282, 0xffdc7c); for (let x = 20; x < 288; x += 37) P.hl(x, 158, 6, 0xa8a090);
  disc(P, 262, 142, 15, 4, (x, y, t) => P.px(x, y, 0x3c3c54, t > 0.7 ? 0.3 : 0.5)); P.hl(254, 141, 7, 0xa8a4d0, 0.5);
}
// pelare mellan fönstren i de större kontoren
function pelare(P, x) { const c = 0xd8c6b0, R = ramp(c); P.rect(x, TAK, 9, VAGG_BOTTEN - TAK, c); P.vl(x, TAK, 78, R.ljus); P.vl(x + 1, TAK, 78, R.hi); P.vl(x + 7, TAK, 78, R.lo); P.vl(x + 8, TAK, 78, R.dk); P.vl(x + 9, TAK, 78, DJUP, 0.25); P.vl(x + 10, TAK, 78, DJUP, 0.15); P.rect(x - 1, 86, 11, 6, R.base); P.hl(x - 1, 86, 11, R.ljus); P.hl(x - 1, 91, 11, R.dk); P.rect(x, TAK, 9, 14, DJUP, 0.22); }

// rummet (vägg + golv + fast rekvisita) för kontoret – cachas per nivå/golv/vägg
const RUM = new Map();
export function rum(kontor) {
  const L = layout(kontor.niva), key = kontor.niva + kontor.golvtyp + kontor.vaggtyp, n = kontor.niva;
  let c = RUM.get(key); if (c) return { bild: c, L };
  const P = new Pix(L.bredd, L.hojd);
  vagg(P, kontor.vaggtyp, 0, L.bredd); golv(P, kontor.golvtyp, 0, L.bredd, L.hojd);
  if (n === 'studio' || n === 'hk') for (const x of [50, L.bredd - 59]) pelare(P, x);
  if (n === 'hk') pelare(P, (L.bredd >> 1) - 4);
  const utsikt = n === 'garage' ? 'lag' : n === 'litet' || n === 'vaning' ? 'mitt' : 'hog';
  for (const f of L.fonster || []) { if (kontor.vaggtyp !== 'glasvagg') fonster(P, f.x, f.y, f.w, f.h, utsikt); sol(P, f.x + 4, VAGG_BOTTEN + 4, f.w, 34); }
  if (L.verktyg) verktygstavla(P, L.verktyg.x, L.verktyg.y);
  if (L.port) garageport(P, L.port.x, TAK + 8, L.port.w, VAGG_BOTTEN - TAK - 10);
  if (n === 'garage') { garagegolv(P); kartonger(P); }
  ljusslinga(P, L.bredd);
  c = P.flush(); RUM.set(key, c);
  return { bild: c, L };
}
export function rensaRum() { RUM.clear(); }
