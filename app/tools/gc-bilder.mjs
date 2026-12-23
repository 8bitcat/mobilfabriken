// 🏅 Prestationernas bilder i Game Center: 512×512 PNG, 64×64 bildpunkter (×8) ritade med spelets egna verktyg
// (js/art/kit.js: ramper, ljus uppifrån vänster, varm kontur). Omritade 2026-12-23 i samma stil som appikonen (tools/ikon.mjs).
//   node app/tools/gc-bilder.mjs [mapp]     → app/store/gamecenter/<id>.png (standard)
// asc-gamecenter.mjs prestationsbilder --om laddar upp dem till varje språkversion av prestationen.
import { createRequire } from 'node:module';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { starta } from '../../tools/webblasare.mjs';

const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), ROOT = path.resolve(APP, '..');
const UT = process.argv[2] || path.join(APP, 'store', 'gamecenter');
const { chromium } = createRequire('D:/Qisy/QISYFrontend/QISYFrontend-1/package.json')('playwright');
const srv = http.createServer((q, r) => {
  if (q.url === '/__tom') { r.writeHead(200, { 'content-type': 'text/html' }); return r.end('<!doctype html><meta charset="utf-8">'); }
  const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': 'text/javascript' }); fs.createReadStream(f).pipe(r);
});
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const b = await starta(chromium), p = await b.newPage();
await p.goto(`http://127.0.0.1:${srv.address().port}/__tom`);
const ut = await p.evaluate(async () => {
  const { Pix, ramp, disc, klot, glod, kontur, lada, cyl, reflex } = await import('/js/art/kit.js');
  const N = 64;
  // bakgrunden: mörk botten med platta ljusband i prestationens färg och en golvkant
  const botten = (c) => { const B = new Pix(N, N), [m, a, d, e] = c; B.rect(0, 0, N, N, m); disc(B, 32, 30, 44, 42, (x, y) => B.px(x, y, a)); disc(B, 32, 30, 33, 32, (x, y) => B.px(x, y, d)); disc(B, 32, 30, 23, 23, (x, y) => B.px(x, y, e)); return B; };
  const LILA = [0x2a1f5c, 0x3a2a7a, 0x503a9c, 0x7050c0], BLA = [0x182450, 0x203474, 0x2c4a9c, 0x4470c8], TEAL = [0x143848, 0x1c5060, 0x2c7480, 0x48a09c], ROD = [0x481c3c, 0x68284c, 0x903c5c, 0xc05c6c];
  const rund = (P, x, y, w, h, r, c) => { for (let j = 0; j < h; j++) { const k = j < r ? r - j : j >= h - r ? r - (h - 1 - j) : 0, i = k > 0 ? Math.round(r - Math.sqrt(Math.max(0, r * r - (k - 0.5) * (k - 0.5)))) : 0; P.hl(x + i, y + j, w - i * 2, c); } };
  const poly = (P, pt, f) => { for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let i = false; for (let k = 0, j = pt.length - 1; k < pt.length; j = k++) { const [ax, ay] = pt[k], [bx, by] = pt[j]; if ((ay > y + 0.5) !== (by > y + 0.5) && x + 0.5 < (bx - ax) * (y + 0.5 - ay) / (by - ay) + ax) i = !i; } if (i) P.px(x, y, typeof f === 'function' ? f(x, y) : f); } };
  const stjarna = (P, x, y, R, r) => { const pt = [], G = ramp(0xf4b83c); for (let k = 0; k < 10; k++) { const v = -Math.PI / 2 + k * Math.PI / 5, q = k % 2 ? r : R; pt.push([x + Math.cos(v) * q, y + Math.sin(v) * q]); }
    poly(P, pt, (a, d) => { const v = Math.atan2(d + 0.5 - y, a + 0.5 - x) + Math.PI / 2, s = Math.floor(((v + Math.PI * 4) % (Math.PI * 2)) / (Math.PI / 5)); return [G.base, G.lo, G.base, G.lo, G.base, G.hi, G.base, G.ljus, G.hi, G.ljus][s] ?? G.base; }); };
  const RITA = {
    forsta: [BLA, (P) => { const K = ramp(0xd8d4e8); rund(P, 19, 7, 27, 47, 4, K.lo); rund(P, 19, 7, 25, 46, 4, K.base); rund(P, 19, 7, 24, 45, 4, 0xfff8ec); rund(P, 21, 9, 22, 42, 3, 0xf0e8f0); P.rect(22, 14, 20, 29, 0x33285a);
      const band = [0x3c90f4, 0x5878f0, 0x7c5ce4, 0xb050c8, 0xf0649c, 0xff8c84]; for (let y = 0; y < 27; y++) P.hl(23, 15 + y, 18, band[Math.floor(y * 6 / 27)]); P.rect(28, 11, 7, 1, 0x8c80a8); P.rect(30, 46, 4, 4, 0xb4a8c4); P.rect(31, 47, 2, 2, 0xfff8ec);
      klot(P, 32, 28, 7, 7, 0xf4b83c); P.rect(31, 24, 2, 8, 0x8c5418); P.rect(29, 25, 2, 2, 0x8c5418); P.rect(29, 32, 6, 1, 0x8c5418); }],
    miljon: [LILA, (P) => { const G = ramp(0xf0b03c); for (const [x, y, n] of [[18, 52, 5], [46, 52, 4], [32, 55, 8]]) for (let k = 0; k < n; k++) { const yy = y - k * 4; disc(P, x, yy, 11, 4, (a, d) => P.px(a, d, a < x - 5 ? G.hi : a < x + 5 ? G.base : G.lo)); P.rect(x - 11, yy - 3, 22, 3, G.base); P.rect(x - 11, yy - 3, 4, 3, G.hi); P.rect(x + 6, yy - 3, 5, 3, G.lo); for (let q = -9; q < 10; q += 4) P.px(x + q, yy - 1, G.dk); disc(P, x, yy - 3, 11, 4, (a, d, t) => P.px(a, d, t > 0.8 ? G.ljus : G.hi)); P.hl(x - 11, yy + 1, 5, G.lo); P.hl(x + 7, yy + 1, 4, G.dk); }
      disc(P, 32, 17, 12, 12, (a, d, t) => { const l = -(a - 32) - (d - 17); P.px(a, d, t > 0.82 ? (l > 0 ? G.ljus : G.lo) : G.base); }); const M = 0x8c4c14; P.rect(26, 11, 3, 13, M); P.rect(35, 11, 3, 13, M); for (let k = 0; k < 4; k++) { P.rect(28 + k, 11 + k * 2, 2, 4, M); P.rect(34 - k, 11 + k * 2, 2, 4, M); } }],
    hk: [BLA, (P) => { const S = ramp(0x8c9cd0); P.rect(20, 14, 22, 42, S.base); P.rect(42, 14, 6, 42, S.lo); P.hl(20, 14, 28, S.ljus); P.vl(20, 14, 42, S.hi); P.rect(11, 32, 9, 24, 0xc88468); P.hl(11, 32, 9, 0xf0b08c); P.vl(11, 32, 24, 0xe09c7c); P.rect(48, 38, 7, 18, 0x9c5c58); P.hl(48, 38, 7, 0xc88074);
      for (let r = 0; r < 7; r++) for (let k = 0; k < 4; k++) { const on = (r * 3 + k * 5) % 4; P.rect(23 + k * 5, 18 + r * 4, 3, 3, on ? 0xffe08c : 0x4c5c9c); P.px(23 + k * 5, 18 + r * 4, on ? 0xfff8dc : 0x7c90d0); } for (let r = 0; r < 4; r++) { P.rect(13, 36 + r * 5, 2, 3, 0xffd078); P.rect(16, 36 + r * 5, 2, 3, r % 2 ? 0xffd078 : 0x7c4848); P.rect(50, 42 + r * 4, 3, 2, 0xffd078); }
      P.rect(28, 47, 8, 9, 0x3c3468); P.rect(29, 48, 3, 8, 0x8cd8f8); P.rect(33, 48, 2, 8, 0x64a8e0); P.rect(26, 45, 12, 2, 0xe85870); P.rect(24, 10, 18, 4, 0x6474b0); P.rect(33, 3, 1, 7, 0xd8d4e8); P.rect(34, 3, 9, 5, 0xf0586c); P.hl(34, 3, 9, 0xff94a0); P.rect(8, 56, 48, 2, 0x6c5c94); }],
    tia: [ROD, (P) => { stjarna(P, 32, 31, 27, 12.5); const m = 0x7c3c10; P.rect(24, 26, 3, 13, m); P.rect(22, 28, 2, 2, m); P.rect(22, 38, 7, 2, m); P.rect(32, 26, 9, 14, m); P.rect(35, 29, 3, 8, 0xffe898); }],
    husdjur: [TEAL, (P) => { const O = ramp(0xe8944c); for (const s of [-1, 1]) { poly(P, [[32 + s * 21, 8], [32 + s * 6, 19], [32 + s * 20, 31]], s < 0 ? O.hi : O.base); poly(P, [[32 + s * 18, 14], [32 + s * 11, 20], [32 + s * 18, 26]], 0xf4a0a0); }
      klot(P, 32, 34, 21, 18, 0xe8944c, { glans: false }); for (const k of [-5, 0, 5]) P.rect(31 + k, 17 + Math.abs(k) / 5, 2, 7, O.dk); for (const y of [33, 38]) { P.rect(12, y, 5, 2, O.lo); P.rect(47, y, 5, 2, O.dk); } disc(P, 32, 43, 11, 7, (x, y) => P.px(x, y, x < 36 ? 0xfff4e0 : 0xecd4c0));
      for (const s of [-1, 1]) { disc(P, 32 + s * 9, 32, 4.4, 5, (x, y) => P.px(x, y, 0x8ce070)); P.rect(31 + s * 9, 28, 3, 8, 0x2c2444); P.rect(31 + s * 9, 29, 1, 2, 0xffffff); } P.rect(30, 38, 5, 2, 0xf07c8c); P.rect(31, 40, 3, 1, 0xf07c8c); P.rect(32, 41, 1, 3, 0x7c4030); P.rect(28, 44, 4, 1, 0x7c4030); P.rect(33, 44, 4, 1, 0x7c4030); P.rect(18, 51, 28, 4, 0x4c84e8); P.hl(18, 51, 28, 0x8cb8ff); klot(P, 32, 55, 3.4, 3.4, 0xf4b83c); }],
    framtid: [LILA, (P) => { const V = ramp(0xe4dcec), R = ramp(0xf0586c); poly(P, [[22, 30], [12, 42], [12, 49], [24, 44]], R.hi); poly(P, [[42, 30], [52, 42], [52, 49], [40, 44]], R.lo); for (let y = 4; y < 46; y++) { const w = Math.round(y < 26 ? 11 * Math.sqrt(1 - ((26 - y) / 23) ** 2) || 1 : 11 - (y - 26) * 0.12); for (let x = 32 - w; x < 32 + w; x++) { const u = (x - 32) / w; P.px(x, y, y < 13 ? (u < -0.2 ? R.hi : u < 0.5 ? R.base : R.lo) : u < -0.6 ? V.hi : u < -0.3 ? 0xffffff : u < 0.35 ? V.base : u < 0.75 ? V.lo : V.dk); } }
      klot(P, 32, 23, 6, 6, 0xf4b83c); klot(P, 32, 23, 4.3, 4.3, 0x4ca0f0); P.rect(22, 38, 20, 2, R.base); P.rect(30, 32, 4, 14, R.base); P.vl(30, 32, 14, R.hi); P.rect(26, 46, 12, 3, 0x6c6488); poly(P, [[26, 49], [38, 49], [32, 62]], 0xff9c40); poly(P, [[29, 49], [35, 49], [32, 57]], 0xffe88c); }],
    nova: [ROD, (P) => { const L = ramp(0x9470e8); P.rect(31, 5, 3, 8, 0xb4a8c4); klot(P, 32, 6, 4, 4, 0xf0586c); rund(P, 13, 12, 38, 28, 6, L.lo); rund(P, 13, 12, 36, 27, 6, L.base); P.hl(19, 12, 24, L.ljus); P.vl(13, 18, 16, L.hi); rund(P, 18, 17, 27, 17, 4, 0x2c2454); for (const x of [23, 35]) { P.rect(x, 21, 5, 6, 0x5ce8f8); P.rect(x, 21, 2, 2, 0xe0ffff); } P.rect(27, 30, 9, 2, 0xf07cc0); P.rect(9, 20, 4, 11, L.lo); P.rect(51, 20, 4, 11, L.dk); P.rect(27, 40, 10, 4, 0x6c6488); rund(P, 18, 44, 28, 14, 4, L.base); P.hl(21, 44, 22, L.ljus); P.rect(42, 47, 4, 10, L.lo);
      stjarna(P, 32, 51, 7, 3.2); }],
    samlare: [TEAL, (P) => { [[0xf46cb8, 0], [0x5ce8b0, 1], [0x4c8cf4, 2], [0xf4b83c, 3], [0x9c70f0, 4], [0xf07850, 5]].forEach(([c, i]) => { const R = ramp(c), x = 9 + (i % 3) * 16, y = 8 + Math.floor(i / 3) * 25; rund(P, x, y, 14, 22, 3, R.lo); rund(P, x, y, 13, 21, 3, R.base); P.hl(x + 3, y, 8, R.ljus); P.vl(x, y + 3, 15, R.hi); rund(P, x + 2, y + 2, 5, 7, 2, R.dk); P.rect(x + 3, y + 3, 2, 2, 0xd8f4ff); P.rect(x + 3, y + 6, 2, 2, 0xa8c8f0); for (let k = 0; k < 7; k++) P.rect(x + 11 - k, y + 11 + k, 2, 1, R.ljus); }); }],
    kapitel2: [BLA, (P) => { const G = ramp(0xf4b83c); for (const s of [-1, 1]) disc(P, 32 + s * 16, 18, 8, 9, (x, y, t) => { if (t > 0.55) P.px(x, y, s < 0 ? G.hi : G.lo); }); for (let y = 7; y < 38; y++) { const w = y < 22 ? 15 : Math.round(15 * Math.sqrt(1 - ((y - 22) / 17) ** 2)); for (let x = 32 - w; x < 32 + w; x++) { const u = (x - 32) / w; P.px(x, y, u < -0.7 ? G.base : u < -0.35 ? G.ljus : u < 0.1 ? G.hi : u < 0.6 ? G.base : G.lo); } } disc(P, 32, 7, 15, 3, (x, y, t) => P.px(x, y, t > 0.8 ? G.ljus : G.dk));
      P.rect(29, 38, 6, 8, G.base); P.vl(29, 38, 8, G.hi); P.vl(34, 38, 8, G.lo); klot(P, 32, 41, 5, 3, 0xf4b83c); lada(P, 21, 46, 22, 8, 3, 0x7c4cc0); P.rect(27, 51, 10, 3, G.hi); const m = 0x7c3c10; P.rect(28, 15, 8, 2, m); P.rect(34, 16, 3, 5, m); P.rect(31, 20, 4, 2, m); P.rect(28, 22, 4, 3, m); P.rect(28, 25, 9, 2, m); }],
  };
  const ut = {};
  for (const [id, [c, f]] of Object.entries(RITA)) {
    const B = botten(c), P = new Pix(N, N); glod(B, 32, 57, 24, 4, 0x140c28, 0.4, 2); f(P); kontur(P);
    const d = document.createElement('canvas'); d.width = d.height = 512; const x = d.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(B.flush(), 0, 0, 512, 512); x.drawImage(P.flush(), 0, 0, 512, 512);
    ut[id] = d.toDataURL('image/png');
  }
  return ut;
});
fs.mkdirSync(UT, { recursive: true });
for (const [id, d] of Object.entries(ut)) fs.writeFileSync(path.join(UT, id + '.png'), Buffer.from(d.split(',')[1], 'base64'));
console.log(`${Object.keys(ut).length} bilder i ${UT}`);
await b.close(); srv.close(); process.exit(0);
