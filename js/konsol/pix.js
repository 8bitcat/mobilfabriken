// Pixelverktyg för spelglimtarna (js/konsol/glimtar.js och js/konsol/glimtar/*.js).
import { SMALL, BIG, eachTextPixel, textW } from '../core/floor-pix.js';
import { ramp as kitRamp, kant as kitKant, kontur as kitKontur } from '../art/kit.js';
export { SMALL, BIG };

// ---------- ritverktyg ----------
export const R = (x, X, Y, W, H, f) => { if (W <= 0 || H <= 0) return; x.fillStyle = f; x.fillRect(Math.round(X), Math.round(Y), Math.round(W), Math.round(H)); };
export const P = (x, X, Y, f) => { x.fillStyle = f; x.fillRect(Math.round(X), Math.round(Y), 1, 1); };
export const T = (x, s, X, Y, f, F = SMALL, k = 1) => { x.fillStyle = f; eachTextPixel(F, s, Math.round(X), Math.round(Y), k, (a, b) => x.fillRect(a, b, 1, 1)); };
export const TW = (s, F = SMALL, k = 1) => textW(F, s, k);
export const TK = (x, s, X, Y, f, kant, F = BIG, k = 1) => { for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) T(x, s, X + dx, Y + dy, kant, F, k); T(x, s, X, Y, f, F, k); };
export const spr = (x, rader, X, Y, pal, spegel = false) => {
  for (let j = 0; j < rader.length; j++) { const r = rader[j]; for (let i = 0; i < r.length; i++) { const c = pal[r[i]]; if (c) P(x, X + (spegel ? r.length - 1 - i : i), Y + j, c); } }
};
export const tri = (v) => { const m = ((v % 2) + 2) % 2; return m < 1 ? m : 2 - m; };
export const mod = (a, b) => ((a % b) + b) % b;
export const disc = (x, cx, cy, r, f, utom) => { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + r * 0.6 && !(utom && utom(i, j))) P(x, cx + i, cy + j, f); };
export const hash = (a, b = 0) => { let h = (a * 374761393 + b * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
// lodrät toning i färgband med ditherade övergångar (pixelhimmel)
export function toning(x, X, Y, W, H, farger) {
  const n = farger.length - 1;
  for (let j = 0; j < H; j++) {
    const v = (j / Math.max(1, H - 1)) * n, i = Math.min(n - 1, Math.floor(v)), f = v - i;
    if (f < 0.3) R(x, X, Y + j, W, 1, farger[i]);
    else if (f > 0.7) R(x, X, Y + j, W, 1, farger[i + 1]);
    else { R(x, X, Y + j, W, 1, farger[i]); for (let k = (j & 1); k < W; k += 2) P(x, X + k, Y + j, farger[i + 1]); }
  }
}
// statisk bakgrund som ritas en gång och sparas
const cache = new Map();
export function fast(nyckel, w, h, rita) {
  let c = cache.get(nyckel);
  if (!c) { c = document.createElement('canvas'); c.width = w; c.height = h; rita(c.getContext('2d')); cache.set(nyckel, c); }
  return c;
}


// ---------- omritningen (Opus 5.6): ramper, klot och figurer med färgad kontur ----------
// Samma regler som js/art/kit.js: fem toner, ljuset från vänster uppe, skuggan drar mot blålila och konturen är en mörk
// ton av grannfärgen, aldrig svart. Färgerna är '#rrggbb'.
const tal = (f) => parseInt(f.slice(1), 16), str = (n) => '#' + (n >>> 0).toString(16).padStart(6, '0');
const ramper = new Map();
export function ramp(f) {
  let r = ramper.get(f);
  if (!r) { const k = kitRamp(tal(f)); r = { ljus: str(k.ljus), hi: str(k.hi), base: f, lo: str(k.lo), dk: str(k.dk), kant: str(kitKant(tal(f))) }; ramper.set(f, r); }
  return r;
}
// klot eller ellips med fem toner
export function klot(x, cx, cy, rx, ry, f, glans = true) {
  const r = ramp(f);
  for (let j = Math.floor(cy - ry); j <= Math.ceil(cy + ry); j++) for (let i = Math.floor(cx - rx); i <= Math.ceil(cx + rx); i++) {
    const u = (i + 0.5 - cx) / rx, v = (j + 0.5 - cy) / ry, q = u * u + v * v; if (q >= 1) continue;
    const d = -(u * 0.55 + v * 0.8) + Math.sqrt(1 - q) * 0.35;
    P(x, i, j, d > 0.92 && glans ? r.ljus : d > 0.5 ? r.hi : d > -0.12 ? r.base : d > -0.6 ? r.lo : r.dk);
  }
}
// stående cylinder (stammar, pelare, rör)
export function cyl(x, X, Y, W, H, f) {
  const r = ramp(f);
  for (let i = 0; i < W; i++) { const t = (i + 0.5) / W; R(x, X + i, Y, 1, H, t < 0.16 ? r.base : t < 0.4 ? r.hi : t < 0.66 ? r.base : t < 0.88 ? r.lo : r.dk); }
}
// låda i 3/4-vy: ljus ovansida (d hög), framsida med ljus framkant och mörk botten
export function lada(x, X, Y, W, H, D, f) {
  const r = ramp(f);
  R(x, X, Y, W, D, r.hi); R(x, X, Y + D, W, H, r.base); R(x, X, Y + D, W, 1, r.ljus); R(x, X, Y + D + 1, 1, H - 1, r.hi);
  R(x, X + W - 1, Y + D, 1, H, r.lo); R(x, X, Y + D + H - 1, W, 1, r.dk);
}
// figur som ritas en gång per nyckel (t.ex. 'katt' + bildruta) och får färgad kontur; w och h ska ha 1 punkt luft runt om
// konturen läggs bara runt helt täckta pixlar. Rita den med x.drawImage(figur(…), X, Y).
export function figur(nyckel, w, h, rita, kontur = true) {
  return fast('fig:' + nyckel, w, h, (y) => {
    rita(y); if (!kontur) return;
    const b = y.getImageData(0, 0, w, h); kitKontur({ w, h, d: b.data }); y.putImageData(b, 0, 0);
  });
}
// spegelvänd ritning av en figur
export function speglad(x, c, X, Y) { x.save(); x.translate(Math.round(X) + c.width, Math.round(Y)); x.scale(-1, 1); x.drawImage(c, 0, 0); x.restore(); }
