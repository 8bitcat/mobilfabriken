// Pixelstilens verktyg. Omritade i 0.22.0: varje material har en ramp på fem toner där ljuset drar mot varmt gult och
// skuggan mot blålila, ytorna är platta (inget brus) och formen kommer av tydliga toner. Ljuset kommer från vänster uppe.
// Konturen läggs av kontur() efteråt: en mörk ton av grannfärgen, ljusare på den belysta sidan, aldrig svart.
import { Pix, hash, bayer, mix, mul, hex, css } from '../core/floor-pix.js';
export { Pix, hash, bayer, mix, mul, hex, css };

export const VARM = 0xfff0cc, SKUGGA = 0x2c1f42, DJUP = 0x1a1428;
export const cl = (v) => Math.max(0, Math.min(1, v));
// ljus (glans), hi, base, lo, dk
export const ramp = (c) => ({
  ljus: mix(mul(c, 1.3), VARM, 0.42), hi: mix(mul(c, 1.15), VARM, 0.18), base: c,
  lo: mix(mul(c, 0.76), SKUGGA, 0.16), dk: mix(mul(c, 0.54), SKUGGA, 0.3),
});
export const kant = (c) => mix(mul(c, 0.4), SKUGGA, 0.42);
export const nz = (c) => c;   // bruset är borta: ytorna är platta
export function qmix(a, b, t, x, y, steps = 4) { return mix(a, b, cl(Math.floor(cl(t) * steps + 0.5) / steps)); }
export function tex(P, x, y, w, h, c) { P.rect(x, y, w, h, c); }
export function disc(P, cx, cy, rx, ry, fn) {
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
    const t = Math.hypot((x + 0.5 - cx) / rx, (y + 0.5 - cy) / ry);
    if (t < 1) fn(x, y, t);
  }
}
export const glod = (P, cx, cy, rx, ry, c, a = 0.3, steg = 4) => P.ell(cx, cy, rx, ry, c, a, steg);
export const skugga = (P, cx, cy, rx, ry = 2) => P.ell(cx, cy, rx, ry, DJUP, 0.34, 2);

// ---------- former ----------
// klot: fem toner efter hur ytan vänder sig mot ljuset
export function klot(P, cx, cy, rx, ry, c, o = {}) {
  const R = ramp(c);
  disc(P, cx, cy, rx, ry, (x, y) => {
    const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry, l = -(u * 0.55 + v * 0.8);
    const d = l + Math.sqrt(Math.max(0, 1 - u * u - v * v)) * 0.35;
    P.px(x, y, d > 0.92 && o.glans !== false ? R.ljus : d > 0.5 ? R.hi : d > -0.12 ? R.base : d > -0.6 ? R.lo : R.dk);
  });
  return R;
}
// stående cylinder: ljus rand till vänster, skugga till höger
export function cyl(P, x, y, w, h, c) {
  const R = ramp(c);
  for (let i = 0; i < w; i++) { const t = (i + 0.5) / w; P.vl(x + i, y, h, t < 0.16 ? R.base : t < 0.4 ? R.hi : t < 0.66 ? R.base : t < 0.88 ? R.lo : R.dk); }
  if (w > 5) P.vl(x + Math.floor(w * 0.26), y, h, R.ljus);
  return R;
}
// låda i 3/4-vy: ovansida (d hög, ljusast), en ljus framkant, framsida med ljus vänsterkant och mörk botten
export function lada(P, x, y, w, h, d, c, o = {}) {
  const R = ramp(c);
  P.rect(x, y, w, d, R.hi); if (d > 1) { P.hl(x, y, w, mix(R.hi, R.base, 0.5)); P.vl(x + w - 1, y, d, R.base); }
  P.rect(x, y + d, w, h, R.base);
  P.hl(x, y + d, w, R.ljus);
  P.vl(x, y + d + 1, h - 1, R.hi); P.vl(x + w - 1, y + d, h, R.lo);
  if (h > 5) P.hl(x + 1, y + d + 1, w - 2, mix(R.base, R.lo, 0.6));
  P.hl(x, y + d + h - 1, w, R.dk); if (h > 7) P.hl(x + 1, y + d + h - 2, w - 2, R.lo);
  if (o.tra) adring(P, x + 1, y + d + 2, w - 2, h - 4, c);
  return R;
}
// träets ådring: korta strån i en ton mörkare och enstaka ljusa
export function adring(P, x, y, w, h, c, sta = false) {
  const R = ramp(c), n = Math.round(w * h / 26);
  for (let i = 0; i < n; i++) {
    const l = 3 + Math.floor(hash(i, 3, w) * 6), a = Math.floor(hash(i, 1, w + h) * (sta ? w : Math.max(1, w - l))), b = Math.floor(hash(i, 2, w + h) * (sta ? Math.max(1, h - l) : h));
    const f = i % 4 === 0 ? mix(R.base, R.hi, 0.7) : mix(R.base, R.lo, 0.55);
    if (sta) P.vl(x + a, y + b, Math.min(l, h - b), f); else P.hl(x + a, y + b, Math.min(l, w - a), f);
  }
}
// snedställd reflex på glas och polerad metall
export function reflex(P, x, y, w, h, c = 0xffffff, a = 0.3, fas = 0) {
  for (let j = 0; j < h; j++) for (const [o, b] of [[0, 3], [5, 1]]) for (let k = 0; k < b; k++) { const i = Math.round(w * 0.55 + fas - j * 0.6) + o + k; if (i >= 0 && i < w) P.px(x + i, y + j, c, a); }
}
// hård slagskugga på golvet (höger-ned, ljuset kommer från vänster uppe)
export function golvSkugga(P, x, y, w, h = 3) { for (let j = 0; j < h; j++) P.hl(x + 1 + j, y + j, w + 1 - (j ? j - 1 : 0), DJUP, 0.3 - j * 0.06); }

// ---------- kontur ----------
// Varje tom pixel intill en helt täckt pixel får grannens mörka ton. Pixlar som bara är sken eller skugga räknas som
// tomma, så att skenet hamnar bakom föremålet. Belyst sida (grannen ligger under eller till höger) blir lite ljusare.
export function kontur(P) {
  const { w, h, d } = P, src = new Uint8ClampedArray(d), full = (x, y) => x >= 0 && y >= 0 && x < w && y < h && src[(y * w + x) * 4 + 3] === 255;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (full(x, y)) continue;
    let g = -1, ljus = 0;
    if (full(x, y - 1)) g = (y - 1) * w + x; else if (full(x - 1, y)) g = y * w + x - 1;
    else if (full(x + 1, y)) { g = y * w + x + 1; ljus = 1; } else if (full(x, y + 1)) { g = (y + 1) * w + x; ljus = 1; }
    if (g < 0) continue;
    const c = (src[g * 4] << 16) | (src[g * 4 + 1] << 8) | src[g * 4 + 2], k = ljus ? mix(mul(c, 0.52), SKUGGA, 0.36) : kant(c), i = (y * w + x) * 4;
    d[i] = (k >> 16) & 255; d[i + 1] = (k >> 8) & 255; d[i + 2] = k & 255; d[i + 3] = 255;
  }
}
// cachad sprite: rita(P, ax, ay) med ankaret (ax, ay) i spriten
const CACHE = new Map();
export function sprite(nyckel, w, h, ax, ay, rita) {
  let s = CACHE.get(nyckel);
  if (!s) { const P = new Pix(w, h); rita(P, ax, ay); kontur(P); s = { c: P.flush(), w, h, ax, ay }; CACHE.set(nyckel, s); }
  return s;
}
export function ritaSprite(ctx, s, x, y) { ctx.drawImage(s.c, Math.round(x - s.ax), Math.round(y - s.ay)); }
