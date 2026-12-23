// Ritar Smartphone Empires appikon (omritad 2026-12-23 i spelets nya stil: ramper, varm kontur, inget svart) och sparar
// den i icons/: node tools/ikon.mjs. 64×64 bildpunkter med spelets egna verktyg (js/art/kit.js), bara hela förstoringar:
// 1024 = ×16 (App Store, app/variant/telefon), 512 = ×8, 192 = ×3. 180 = ×2 och 32 = halva, på samma botten.
import { createRequire } from 'node:module';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { starta } from './webblasare.mjs';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { chromium } = createRequire('D:/Qisy/QISYFrontend/QISYFrontend-1/package.json')('playwright');
const srv = http.createServer((q, r) => {
  const f = path.join(root, decodeURIComponent(q.url.split('?')[0]));
  if (q.url === '/__tom') { r.writeHead(200, { 'content-type': 'text/html' }); return r.end('<!doctype html><meta charset="utf-8">'); }
  if (!f.startsWith(root) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': 'text/javascript' }); fs.createReadStream(f).pipe(r);
});
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const b = await starta(chromium);
const p = await b.newPage();
await p.goto(`http://127.0.0.1:${srv.address().port}/__tom`);
const ut = await p.evaluate(async () => {
  const { Pix, ramp, mix, disc, klot, glod, kontur, reflex } = await import('/js/art/kit.js');
  const N = 64, B = new Pix(N, N);
  // scenen: lila vägg i platta band med ett varmt strålkastarljus bakom telefonen
  B.rect(0, 0, N, N, 0x2a1f5c);
  disc(B, 32, 28, 46, 44, (x, y) => B.px(x, y, 0x3a2a7a)); disc(B, 32, 28, 36, 35, (x, y) => B.px(x, y, 0x503a9c)); disc(B, 32, 28, 27, 28, (x, y) => B.px(x, y, 0x7050c0));
  // två ljuskäglor uppifrån
  for (const s of [-1, 1]) for (let y = 0; y < 50; y++) { const m = 32 + s * (30 - y * 0.42), w = 2 + y * 0.16; for (let x = Math.round(m - w); x < Math.round(m + w); x++) B.px(x, y, 0xffe8b0, 0.16); }
  // golvet och podiet i två steg med guldlist
  B.rect(0, 53, N, 11, 0x241a48); B.hl(0, 53, N, 0x5a4494);
  const steg = (y, r, h, c) => {   // sidan är ovansidans ellips flyttad nedåt, sedan ovansidan med ljus kant
    const R = ramp(c), ell = (cy, f) => { for (let d = -3; d <= 3; d++) { const w = Math.round(r * Math.sqrt(1 - (d / 3.6) * (d / 3.6))); f(w, cy + d); } };
    for (let k = h; k >= 0; k--) ell(y + k, (w, yy) => { const c1 = k === h ? 0xf0b838 : R.base; B.hl(32 - w, yy, w * 2, c1); if (k < h) { B.hl(32 - w, yy, Math.round(w * 0.5), R.hi); B.hl(32 + Math.round(w * 0.5), yy, w - Math.round(w * 0.5), R.lo); } });
    ell(y, (w, yy) => { B.hl(32 - w, yy, w * 2, R.ljus); }); for (let d = -2; d <= 2; d++) { const w = Math.round((r - 2) * Math.sqrt(1 - (d / 2.9) * (d / 2.9))); B.hl(32 - w, y + d, w * 2, R.hi); }
  };
  steg(56, 27, 5, 0x6a48b8); steg(52, 21, 3, 0x8460d4);
  glod(B, 32, 52, 17, 3, 0xffe8b0, 0.5, 3);
  // telefonen: egen yta så att konturen följer kroppen
  const P = new Pix(N, N), X = 18, Y = 6, W = 28, H = 46, K = ramp(0xe4dcec);
  const rund = (x, y, w, h, r, c) => { for (let j = 0; j < h; j++) { const k = j < r ? r - j : j >= h - r ? r - (h - 1 - j) : 0, i = k > 0 ? Math.round(r - Math.sqrt(Math.max(0, r * r - (k - 0.5) * (k - 0.5)))) : 0; P.hl(x + i, y + j, w - i * 2, c); } };
  rund(X, Y, W, H, 4, K.lo); rund(X, Y, W - 2, H - 1, 4, K.base); rund(X, Y, W - 3, H - 2, 4, 0xfff8ec); rund(X + 2, Y + 2, W - 5, H - 4, 3, 0xf0e8f0);
  P.vl(X + W - 1, Y + 9, 6, K.dk);
  // skärmen: solnedgång i platta band
  const sx = X + 3, sy = Y + 6, sw = W - 7, sh = H - 14;
  P.rect(sx - 1, sy - 1, sw + 2, sh + 2, 0x33285a);
  const band = [0x3c90f4, 0x4c7cf0, 0x6468ea, 0x8058e0, 0xa450d0, 0xcc54b8, 0xf0649c, 0xff8c84];
  for (let y = 0; y < sh; y++) P.hl(sx, sy + y, sw, band[Math.floor(y * band.length / sh)]);
  // apparna 3×3 med ljus kant uppe och skugga nere, och dockan
  const app = [0x4cd070, 0xffc83c, 0xff7050, 0xfff8ec, 0x40d8e8, 0xb478f4, 0xff5c7c, 0x58b0ff, 0xffa040];
  app.forEach((c, i) => { const R = ramp(c), a = sx + 2 + (i % 3) * 6, d = sy + 3 + Math.floor(i / 3) * 7; P.rect(a, d, 5, 5, R.base); P.hl(a, d, 5, R.ljus); P.vl(a, d + 1, 3, R.hi); P.hl(a, d + 4, 5, R.lo); });
  P.rect(sx + 2, sy + sh - 7, sw - 4, 5, 0xffe4ec, 0.55); [0x4cd070, 0xfff8ec, 0xff5c7c].forEach((c, i) => P.rect(sx + 4 + i * 5, sy + sh - 6, 3, 3, c));
  // hörlur, kamera och hemknapp
  P.rect(X + 10, Y + 3, 7, 1, 0x8c80a8); P.px(X + 19, Y + 3, 0x4c7cf0);
  P.rect(X + 11, Y + H - 6, 4, 4, 0xb4a8c4); P.rect(X + 12, Y + H - 5, 2, 2, 0xfff8ec); for (const [a, d] of [[0, 0], [3, 0], [0, 3], [3, 3]]) P.px(X + 11 + a, Y + H - 6 + d, 0xf0e8f0);
  kontur(P);
  // gnistor i guld och rosa
  const gn = (x, y, r, c, l) => { for (let k = -r; k <= r; k++) { P.px(x + k, y, Math.abs(k) < r ? l : c); P.px(x, y + k, Math.abs(k) < r ? l : c); } if (r > 2) for (const [a, d] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) P.px(x + a, y + d, c); };
  const cv = B.flush(), t = document.createElement('canvas'); t.width = t.height = N; const tx = t.getContext('2d'); tx.drawImage(cv, 0, 0); tx.drawImage(P.flush(), 0, 0);
  const G = new Pix(N, N); { const px = P.px; P.px = G.px.bind(G); gn(53, 13, 4, 0xf0b838, 0xffe898); gn(10, 26, 3, 0xff7cc0, 0xffd0e8); gn(54, 34, 2, 0x58d8f0, 0xd0f8ff); P.px = px; }
  tx.drawImage(G.flush(), 0, 0);
  const skala = (total, k) => { const d = document.createElement('canvas'); d.width = d.height = total; const y = d.getContext('2d'); y.imageSmoothingEnabled = k < 1; y.imageSmoothingQuality = 'high'; y.fillStyle = '#2a1f5c'; y.fillRect(0, 0, total, total); const s = Math.round(N * k), o = Math.floor((total - s) / 2); y.drawImage(t, o, o, s, s); return d.toDataURL('image/png'); };
  // 180: ×3 = 192 beskuren 6 punkter runt om (inga tomma kanter)
  return { 1024: skala(1024, 16), 512: skala(512, 8), 192: skala(192, 3), 180: skala(180, 3), 32: skala(32, 0.5) };
});
fs.mkdirSync(path.join(root, 'icons'), { recursive: true });
for (const [s, d] of Object.entries(ut)) fs.writeFileSync(+s === 1024 ? path.join(root, 'tools', 'out', 'ikon-1024.png') : path.join(root, 'icons', `ikon-${s}.png`), Buffer.from(d.split(',')[1], 'base64'));
console.log('icons/ikon-{32,180,192,512}.png + tools/out/ikon-1024.png');
await b.close(); srv.close(); process.exit(0);
