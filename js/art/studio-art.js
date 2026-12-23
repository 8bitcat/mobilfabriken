// STUDIOS, tv:n och arkadhallen (Console Empire), omritade av Opus 5.6: ett märke per spelstudio, tv-höljen i fyra
// eror, testbilden när ingen sänder, titelkortens målade landskap och arkadhallens maskiner och besökare.
import { Pix, hash, mix, mul, ramp, lada, klot, cyl, disc, glod, golvSkugga, sprite, ritaSprite, reflex } from './kit.js';

// ---------- studiomärken 13×13 ----------
// symbolen är 7×7: # vit, o accent, - mörk
const M = {
  taitoo: ['#5a4ad0', '..###../.#...#./#..o..#/#.ooo.#/#..o..#/.#...#./..###..'], namko: ['#e8823a', '...#.../..###../.#####./#######/.#####./..###../...o...'],
  activizion: ['#d84848', '....##./...##../..##.../.#####./...##../..##.../.##....'], elorga: ['#c83c50', '...o.../..###../.#####./#.###.#/..###../.#.#.#./#######'],
  svamp: ['#d0506a', '..###../.#o##o./#######/#o###o#/..---../..###../..###..'], sego: ['#3a7ad8', '#######/#.....#/#.###.#/#.#o#.#/#.###.#/#.....#/#######'],
  kapkom: ['#38507c', '......#/.....##/....##./...##../o.##.../.oo..../o..o...'], sonnyteam: ['#3a9ae8', '#....../##...../####.../######./####.../##...../#......'],
  idmjuk: ['#7a5ac8', '...#.../..#.#../..#.#../.#...#./.#.o.#./#.....#/#######'], stygga: ['#6a7488', '#.....#/##...##/#######/#o###o#/#######/.##-##./..###..'],
  karn: ['#48a068', '...#.../..#.#../.#.o.#./#.ooo.#/.#.o.#./..#.#../...#...'], square: ['#30a0a0', '#######/#.....#/#.oo..#/#.oo..#/#.....#/#.....#/#######'],
  polyfoni: ['#a058c0', '...####/...#..#/...#..#/...#..#/.###.##/####.##/.##....'], spelfreak: ['#e0a030', '.#...#./###.###/.#...#./..###../.#####./.#####./..###..'],
  konamo: ['#e86038', '......#/....###/..o###./.o.###./o.o##../.o...../o......'], bungo: ['#4868b8', '...#.../.#####./#..#..#/#.#o#.#/#..#..#/.#####./...#...'],
  rockstjarna: ['#54586c', '##...##/##...##/.##.##./.##.##./..###../..#o#../...#...'], ubisofft: ['#3088c0', '..###../.#.#.#./#..#..#/#######/#..#..#/.#.#.#./..###..'],
  molekyl: ['#e078a8', '.##..../#..#.../#..#..#/.##..#./..##.../.#...#./#.....#'], mojang: ['#8a6848', '...#.../.##.##./#..#..#/#.###.#/#..#..#/.##.##./...#...'],
  bethesta: ['#28407c', '...#.../...#.../.#.#.#./###o###/.#.#.#./...#.../...#...'], konster: ['#48b888', '...#.../..##o../..#.o../.##.oo./.#...o./##...oo/#######'],
  episka: ['#b08438', '#.....#/##.#.##/#######/.#####./.#ooo#./.#####./.#####.'], insomniak: ['#4a4080', '#.....#/#######/#-###-#/#######/.##o##./..###../..#.#..'],
  sallsynt: ['#c09830', '...#.../...#.../.#####./..###../..###../.##.##./.#...#.'], innerslott: ['#58a0c8', '...#.../...##../...###./...#.../#######/.#####./..o.o..'],
  takt: ['#d84890', '......#/....#.#/....#.#/..#.#.#/..#.#.#/#.#.#.#/#.#.#.#'], lekplatsen: ['#58a848', '..#.#../..#.#../.#.o.#./.#...#./.#.o.#./#.....#/#..o..#'],
  fromspel: ['#705060', '...#.../..##.../..###../.#.##.#/.##o##./.#ooo#./..###..'], lekteamet: ['#e06848', '#######/#..#..#/#.o.o.#/###.###/#.o.o.#/#..#..#/#######'],
};
export function studioMarke(ctx, id, x, y) {
  const [f, s] = M[id] || ['#6a5ac0', '..###../.#...#./#..#..#/#.###.#/#..#..#/.#...#./..###..'], c = parseInt(f.slice(1), 16);
  ritaSprite(ctx, sprite('studio' + id, 15, 15, 1, 1, (P) => {
    const r = ramp(c); for (let j = 0; j < 13; j++) { const k = j === 0 || j === 12 ? 2 : j === 1 || j === 11 ? 1 : 0; P.rect(1 + k, 1 + j, 13 - 2 * k, 1, j === 0 ? r.ljus : j < 4 ? r.hi : j > 10 ? r.dk : j > 8 ? r.lo : r.base); }
    s.split('/').forEach((rad, j) => [...rad].forEach((t, i) => { if (t === '.') return; P.px(4 + i, 5 + j, r.dk, 0.8); }));
    s.split('/').forEach((rad, j) => [...rad].forEach((t, i) => { if (t !== '.') P.px(4 + i, 4 + j, t === '#' ? 0xfff8ea : t === 'o' ? 0xffd35a : r.dk); }));
  }), x, y);
}

// ---------- tv:n ----------
const TV = { tra: [0x8a5632, 0x2a1c1c, 0xcabf9e], gra: [0x474a5c, 0x1a1a26, 0x5e6276], silver: [0xaab0c0, 0x30323e, 0x858c9e], platt: [0x262834, 0x0e0e16, 0x3a3e50] };
export const tvInsida = (typ) => (TV[typ] || TV.gra)[1];
// höljet: k = kanterna runt skärmen (tvKant i reklam.js), fot = false när tv:n hänger på väggen
export function tvHolje(ctx, typ, x, y, w, h, k, o = {}) {
  const [c, inre, panel] = TV[typ] || TV.gra, B = w + k.l + k.r, H = h + k.t + k.b, ant = typ === 'tra' && h >= 24 ? 9 : 0, fot = o.fot !== false;
  const s = sprite(`tv${typ}${w}x${h}${fot}${o.skugga !== false}`, B + 6, H + 9 + ant, k.l + 2, k.t + 1 + ant, (P) => {
    const X = 2, Y = 1 + ant, r = ramp(c), rund = typ === 'platt' ? 1 : 2, q = ramp(panel);
    if (o.skugga !== false) golvSkugga(P, X + 1, Y + H + (typ === 'platt' && fot ? 5 : 2), B - 2, 2);
    for (let i = 0; i < ant; i++) { P.px(X + Math.round(B / 2) - 2 - i, Y - 1 - i, 0xc8ccd8); P.px(X + Math.round(B / 2) + 2 + i, Y - 1 - i, 0xe8ecf4); }
    for (let j = 0; j < H; j++) { const e = Math.max(0, rund - j, rund - (H - 1 - j)); P.rect(X + e, Y + j, B - 2 * e, 1, j === 0 ? r.ljus : j < 2 ? r.hi : j === H - 1 ? r.dk : j > H - 4 ? r.lo : r.base); if (j > 1 && j < H - 2) { P.px(X, Y + j, r.hi); P.px(X + B - 1, Y + j, r.lo); } }
    if (typ === 'tra') for (let j = 4; j < H - 3; j += 4) for (let i = 3 + (j % 3) * 4; i < B - 6; i += 17) P.hl(X + i, Y + j, 9, j % 8 ? r.lo : r.hi);
    P.rect(X + k.l - 1, Y + k.t - 1, w + 2, h + 2, inre); P.hl(X + k.l - 1, Y + k.t + h, w + 2, r.hi); if (typ !== 'platt') { P.hl(X + k.l - 2, Y + k.t - 2, w + 4, r.dk); P.vl(X + k.l - 2, Y + k.t - 2, h + 4, r.lo); }
    if (typ === 'platt') { P.rect(X + B - 7, Y + H - 2, 3, 1, 0x5ae0a0); if (fot) { P.rect(X + (B >> 1) - 3, Y + H, 7, 3, r.lo); P.rect(X + (B >> 1) - 13, Y + H + 3, 27, 1, r.ljus); P.rect(X + (B >> 1) - 13, Y + H + 4, 27, 1, r.lo); } return; }
    const px = X + k.l + w + 3, pw = k.r - 5; P.rect(px, Y + k.t, pw, h, q.base); P.hl(px, Y + k.t, pw, q.ljus); P.vl(px, Y + k.t + 1, h - 1, q.hi); P.hl(px, Y + k.t + h - 1, pw, q.dk);
    if (h >= 24) { for (const a of [5, 12]) { klot(P, px + pw / 2, Y + k.t + a, 3, 3, typ === 'tra' ? 0xa8703a : 0xd0d6e4); P.vl(px + (pw >> 1), Y + k.t + a - 2, 2, 0x2a2030); } for (let j = 18; j < h - 5; j += 2) { P.hl(px + 1, Y + k.t + j, pw - 2, q.dk); P.hl(px + 1, Y + k.t + j + 1, pw - 2, q.hi); } P.px(px + (pw >> 1), Y + k.t + h - 3, 0xff6a50); }
    P.rect(X + 5, Y + H, 4, 2, r.dk); P.rect(X + B - 9, Y + H, 4, 2, r.dk);
  });
  ritaSprite(ctx, s, x, y);
}
// testbilden när ingen sänder: färgfält och en sovande figur, med ett Z som stiger
export function testbild(ctx, x, y, w, h, t) {
  const s = sprite(`testbild${w}x${h}`, w + 2, h + 2, 1, 1, (P) => {
    const F = [0xf0ead8, 0xe8c04a, 0x4ab8c0, 0x58b060, 0xb868b8, 0xd85a50, 0x4a68c0], b = Math.round(h * 0.62);
    for (let i = 0; i < w; i++) { const c = F[Math.min(6, Math.floor((i / w) * 7))]; P.vl(1 + i, 1, b, c); P.vl(1 + i, 1, 2, mix(c, 0xffffff, 0.35)); P.vl(1 + i, 1 + b, Math.round(h * 0.1), mix(F[6 - Math.min(6, Math.floor((i / w) * 7))], 0x1a1428, 0.55)); P.vl(1 + i, 1 + b + Math.round(h * 0.1), h - b - Math.round(h * 0.1), i < w * 0.3 ? 0x2a2448 : i < w * 0.55 ? 0xe8e4f0 : 0x1c1830); }
    const cx = 1 + (w >> 1), cy = 1 + Math.round(h * 0.46), q = Math.min(w, h) * 0.3; disc(P, cx, cy, q + 2, q + 2, (a, c) => P.px(a, c, 0x2a2040)); klot(P, cx, cy, q, q, 0x8a90b0, { glans: true });
    for (const e of [-1, 1]) { const ex = Math.round(cx + e * q * 0.42); P.hl(ex - 2, Math.round(cy - q * 0.1), 4, 0x2a2040); P.px(ex - 3, Math.round(cy - q * 0.1) - 1, 0x2a2040); P.px(ex + 2, Math.round(cy - q * 0.1) - 1, 0x2a2040); }
    P.rect(cx - 1, Math.round(cy + q * 0.35), 3, 2, 0x2a2040); P.hl(Math.round(cx - q * 0.75), Math.round(cy + q * 0.25), 3, 0xe08aa0); P.hl(Math.round(cx + q * 0.5), Math.round(cy + q * 0.25), 3, 0xe08aa0);
  });
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ritaSprite(ctx, s, x, y);
  for (let i = 0; i < 2; i++) { const u = (t * 0.4 + i / 2) % 1, n = 3 + Math.round(u * 2), X = Math.round(x + w * 0.64 + u * w * 0.12), Y = Math.round(y + h * 0.34 - u * h * 0.26); for (const [f, d] of [['#2a2040', 1], ['#ffffff', 0]]) { ctx.fillStyle = f; ctx.fillRect(X + d, Y + d, n, 1); ctx.fillRect(X + d, Y + n - 1 + d, n, 1); for (let k = 1; k < n - 1; k++) ctx.fillRect(X + n - 1 - k + d, Y + k + d, 1, 1); } }
  ctx.restore();
}

// ---------- titelkortens landskap (spel utan egen glimt) ----------
// [himmel uppe, himmel nere, fjärran, nära, mark, text]
export const LANDSKAP = [
  [0x241c58, 0xd0688a, 0x5a3a80, 0x35265e, 0x1e1840, 0xffe27a], [0x1c3a78, 0x7ac8d8, 0x3a78a0, 0x255078, 0x16304e, 0xfff0b0],
  [0x4a1c3c, 0xf09050, 0x8a3c48, 0x5a2438, 0x341428, 0xfff0c0], [0x18444a, 0x8ad080, 0x3a8060, 0x22584c, 0x133632, 0xfff6c0],
  [0x2c1a4a, 0xa060c8, 0x5c3a90, 0x3e2468, 0x241444, 0xa8f8e8], [0x14204c, 0x5a78d0, 0x3a4c98, 0x24306c, 0x141c42, 0xc0f0ff],
  [0x3a1a5a, 0xe86a98, 0x7a3a80, 0x4c2460, 0x2c143e, 0xffe8f4], [0x3c3428, 0xe0b45a, 0x8a6a48, 0x5c4438, 0x382a28, 0xffffff],
];
export function landskap(ctx, n, x, y, w, h, t) {
  const L = LANDSKAP[n % LANDSKAP.length], typ = Math.floor(n / 8) % 5, stor = h >= 40;
  const s = sprite(`landskap${n % 8}-${typ}-${w}x${h}`, w + 2, h + 2, 1, 1, (P) => {
    const band = stor ? 8 : 5; for (let j = 0; j < h; j++) P.hl(1, 1 + j, w, mix(L[0], L[1], Math.min(1, Math.floor((j / (h * 0.75)) * band) / (band - 1))));
    for (let i = 0; i < (w * h) / 260; i++) P.px(1 + Math.floor(hash(i, 1, n) * w), 1 + Math.floor(hash(i, 2, n) * h * 0.42), i % 3 ? mix(L[1], 0xffffff, 0.4) : 0xffffff);
    const mr = Math.max(3, h * 0.13), mx = 1 + w * (0.2 + hash(n, 4) * 0.6), my = 1 + h * 0.3; glod(P, mx, my, mr * 2, mr * 2, L[5], 0.2, 3); klot(P, mx, my, mr, mr, mix(L[5], 0xffffff, 0.2));
    const lag = (bas, fn, c) => { for (let i = 0; i < w; i++) { const k = Math.max(1, Math.round(h * fn(i / w))); P.vl(1 + i, 1 + Math.round(h * bas) - k, h - Math.round(h * bas) + k, c); P.px(1 + i, 1 + Math.round(h * bas) - k, mix(c, L[1], 0.45)); } };
    const f = hash(n, 6) * 6;
    lag(0.74, (u) => (typ === 1 ? 0.1 + 0.16 * hash(Math.floor(u * 11), n) : 0.14 + 0.09 * Math.sin(u * 9 + f) + 0.05 * Math.abs(((u * 9) % 2) - 1)), L[2]);
    lag(0.84, (u) => (typ === 1 ? 0.06 + 0.17 * hash(Math.floor(u * 8), n + 3) : 0.08 + 0.06 * Math.sin(u * 7 + f + 2)), L[3]);
    const bas = 1 + Math.round(h * 0.82), k = h / 60, X = (u) => 1 + Math.round(u * w);
    if (typ === 0) for (const u of [0.06, 0.15, 0.82, 0.93]) { const H = Math.round(20 * k); for (let j = 0; j < H; j++) { const b = Math.round((j % (H / 3)) * 0.34 + j * 0.16); P.hl(X(u) - b, bas - H + j, 2 * b + 1, L[4]); P.px(X(u) - b, bas - H + j, L[2]); } }
    if (typ === 1 && stor) for (let i = 0; i < w; i += 3) for (let j = Math.round(h * 0.6); j < h * 0.84; j += 4) if (hash(i, j, n) > 0.68 && P.d[((j + 1) * P.w + i + 1) * 4] !== undefined) P.px(1 + i, 1 + j, L[5]);
    if (typ === 2) { const H = Math.round(22 * k), a = X(0.78), W = Math.round(18 * k); P.rect(a, bas - H, W, H, L[4]); P.vl(a, bas - H, H, L[2]); for (const b of [-0.25, 0.4, 1]) { const q = a + Math.round(W * b) - Math.round(3 * k), z = Math.max(3, Math.round(6 * k)); P.rect(q, bas - H - Math.round(8 * k), z, H + Math.round(8 * k), L[4]); P.vl(q, bas - H - Math.round(8 * k), H + Math.round(8 * k), L[2]); for (let j = 0; j < z; j++) P.hl(q + (j >> 1), bas - H - Math.round(8 * k) - j, z - 2 * (j >> 1), L[3]); } if (stor) { P.rect(a + (W >> 1) - 1, bas - 8, 4, 8, L[5]); P.rect(a + 3, bas - H + 5, 2, 3, L[5]); } }
    if (typ === 3) for (let j = Math.round(h * 0.8); j < h; j += 3) for (let i = (j * 7) % 11; i < w; i += 17) P.hl(1 + i, 1 + j, 7, mix(L[1], L[3], 0.3));
    if (typ === 4) for (const [u, v] of [[0.1, 0.62], [0.88, 0.5], [0.72, 0.66]]) { const W = Math.round(15 * k); for (let j = 0; j < 8 * k; j++) { const b = Math.round(W * (1 - j / (8 * k)) ** 0.7); P.hl(X(u) - b, 1 + Math.round(h * v) + j, 2 * b, j === 0 ? mix(L[5], L[1], 0.4) : j < 2 ? L[2] : L[4]); } }
    lag(1, (u) => 0.13 + 0.02 * Math.sin(u * 14 + f), L[4]);
  });
  ritaSprite(ctx, s, x, y);
  if (stor) for (let i = 0; i < 6; i++) { const u = (t * (0.05 + i * 0.01) + hash(i, n)) % 1, X = Math.round(x + ((hash(i, n, 2) + Math.sin(t + i) * 0.02) % 1) * w), Y = Math.round(y + h * (0.95 - u * 0.6)); if (X < x || X >= x + w) continue; ctx.fillStyle = `rgba(255,244,200,${(Math.sin(u * Math.PI) * 0.8).toFixed(2)})`; ctx.fillRect(X, Y, 1, 1); }
}

// ---------- arkadhallen ----------
export function arkadhall(ctx, x, y, w, h, golv, t) {
  ritaSprite(ctx, sprite(`hall${w}x${h}`, w + 2, h + 2, 1, 1, (P) => {
    for (let j = 0; j < golv; j++) P.hl(1, 1 + j, w, mix(0x35205a, 0x1c1238, Math.floor((j / golv) * 6) / 6)); for (let i = 0; i < w; i += 29) { P.vl(1 + i, 13, golv - 14, 0x2a1a4a); P.vl(2 + i, 13, golv - 14, 0x46306e); }
    P.rect(1, golv - 3, w, 3, 0x6a3a5a); P.hl(1, golv - 3, w, 0xb0688a);
    // heltäckningsmatta med rymdmönster
    for (let j = golv; j < h; j++) P.hl(1, 1 + j, w, mix(0x2a2058, 0x3c2e78, (j - golv) / (h - golv))); for (let i = 0; i < 46; i++) { const a = Math.floor(hash(i, 1) * (w - 5)), b = golv + 2 + Math.floor(hash(i, 2) * (h - golv - 5)), c = [0xe85a9a, 0x4ac0d8, 0xf0b83c][i % 3]; if (i % 3 === 0) { P.rect(1 + a, 1 + b, 3, 1, c); P.px(2 + a, b, c); P.px(2 + a, 2 + b, c); } else if (i % 3 === 1) { P.px(1 + a, 1 + b, c); P.px(2 + a, b, c); P.px(3 + a, 1 + b, c); } else P.rect(1 + a, 1 + b, 2, 1, c); }
  }), x, y);
  const p = 0.75 + Math.sin(t * 3) * 0.25; for (const [d, c, l] of [[2, '232,88,160', '255,190,220'], [6, '74,176,232', '190,236,255']]) { ctx.fillStyle = `rgba(${c},${0.25 * p})`; ctx.fillRect(x, y + d - 1, w, 3); ctx.fillStyle = `rgba(${c},1)`; ctx.fillRect(x, y + d, w, 1); ctx.fillStyle = `rgba(${l},${p})`; for (let i = 4; i < w; i += 22) ctx.fillRect(x + i, y + d, 14, 1); }
}
const MASKIN = [0xd84a44, 0x3c78d8, 0x3ca860, 0x9a58d0, 0xe09a30, 0x30a8a8];
export const maskinFarg = (i) => MASKIN[i % 6];
// 27×52, skärmen (19×15) börjar på (cx + 3, cy + 10) och ritas ovanpå av anroparen
export function maskin(ctx, i, cx, cy, t) {
  ritaSprite(ctx, sprite('maskin' + (i % 6), 33, 58, 3, 2, (P) => {
    const X = 3, Y = 2, c = MASKIN[i % 6], r = ramp(c), a = ramp(MASKIN[(i + 2) % 6]); golvSkugga(P, X, Y + 50, 26, 3);
    P.rect(X, Y, 25, 50, r.base); P.vl(X, Y, 50, r.ljus); P.vl(X + 1, Y, 50, r.hi); P.rect(X + 23, Y, 2, 50, r.lo); P.hl(X, Y + 49, 25, r.dk); P.hl(X, Y + 48, 25, r.lo);
    P.rect(X + 2, Y + 1, 21, 7, 0xfff0c8); P.hl(X + 2, Y + 7, 21, 0xe8b860); for (let k = 0; k < 4; k++) P.rect(X + 4 + k * 5, Y + 3, 3, 3, k % 2 ? a.base : r.base); P.rect(X + 2, Y + 9, 21, 17, 0x1a1428); P.hl(X + 2, Y + 26, 21, r.dk);
    P.rect(X - 1, Y + 27, 27, 3, r.hi); P.hl(X - 1, Y + 27, 27, r.ljus); P.rect(X - 1, Y + 30, 27, 3, r.lo); P.hl(X - 1, Y + 33, 27, r.dk); P.vl(X + 5, Y + 25, 4, 0x3a3448); klot(P, X + 5.5, Y + 24.5, 2, 2, 0xf05040); for (const [q, f] of [[12, 0xffd850], [16, 0x5ad8f8], [20, 0x7ae88a]]) { P.rect(X + q, Y + 28, 2, 1, f); P.px(X + q, Y + 28, 0xffffff); }
    for (let j = 0; j < 12; j++) P.hl(X + 3, Y + 35 + j, Math.max(1, 6 - Math.abs(6 - j)), a.base); for (let j = 0; j < 12; j++) P.hl(X + 22 - Math.max(1, 6 - Math.abs(6 - j)), Y + 35 + j, Math.max(1, 6 - Math.abs(6 - j)), a.lo); P.rect(X + 10, Y + 37, 5, 8, 0x2a2438); P.hl(X + 10, Y + 37, 5, 0x6a6480); P.vl(X + 12, Y + 39, 4, 0xffa040);
  }), cx, cy);
  ctx.fillStyle = `rgba(255,236,170,${0.16 + (Math.floor(t * 2 + i) % 2) * 0.12})`; ctx.fillRect(cx, cy - 1, 25, 10);
}
// besökare: fram = false visar ryggen (den som spelar), 11×20 med fötterna på y
const HUD = [0xf0c098, 0xc88a5c, 0x8a5638, 0xe8ac80], HAR = [0x4a2c20, 0x7a4424, 0xe0b058, 0x2a2230], TROJA = [0x4a8ae0, 0xe85a94, 0x48b068, 0xe89a38, 0x9a68d8];
export function besokare(ctx, n, fram, x, y, spelar = 0) {
  ritaSprite(ctx, sprite(`besok${n % 20}${fram}${spelar}`, 13, 21, 6, 20, (P) => {
    const h = ramp(HUD[n % 4]), k = ramp(HAR[(n * 3 + 1) % 4]), tr = ramp(TROJA[n % 5]), b = ramp(0x3c4a78);
    P.rect(4, 14, 2, 5, b.base); P.rect(7, 14, 2, 5, b.lo); P.rect(3, 19, 3, 1, 0xf0ece4); P.rect(7, 19, 3, 1, 0xd0c8c8); P.rect(3, 8, 7, 6, tr.base); P.hl(3, 8, 7, tr.ljus); P.vl(9, 9, 5, tr.lo); P.hl(3, 13, 7, tr.dk);
    if (spelar) { P.rect(2, 7 + (spelar - 1), 1, 4, tr.hi); P.rect(10, 8 - (spelar - 1), 1, 4, tr.lo); } else { P.vl(2, 9, 4, tr.hi); P.vl(10, 9, 4, tr.lo); P.px(2, 13, h.base); P.px(10, 13, h.lo); }
    P.rect(3, 2, 7, 6, h.base); P.vl(9, 3, 5, h.lo); P.rect(3, 1, 7, 2, k.base); P.hl(4, 1, 4, k.hi); P.px(3, 3, k.base); P.px(9, 3, k.lo);
    if (fram) { P.px(5, 5, 0x2a1c30); P.px(8, 5, 0x2a1c30); P.hl(6, 7, 2, h.dk); P.hl(4, 3, 3, k.base); } else { P.rect(3, 2, 7, 4, k.base); P.hl(4, 2, 4, k.hi); P.rect(5, 6, 3, 2, h.base); if (n % 2) P.rect(3, 6, 7, 2, k.lo); }
  }), x, y);
}
export function mynt(ctx, x, y, fas) { ritaSprite(ctx, sprite('mynt' + (fas % 4), 9, 9, 4, 4, (P) => { const b = [3, 2, 0.8, 2][fas % 4]; klot(P, 4.5, 4.5, b, 3, 0xf4bc34); if (b > 1.5) P.vl(4, 3, 3, 0xb87820); }), x, y); }
