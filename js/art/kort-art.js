// De stora kortens bilder (Console Empire), omritade av Opus 5.6: handslaget, galapokalen, mässmontern, retrominins
// scen och hederssalens podier. Allt ritas en gång per storlek och sparas som en bild.
import { mix, mul, ramp, klot, cyl, disc, glod, golvSkugga, sprite, ritaSprite } from './kit.js';

// en hand från vänster, 22×15: kavajärm, vit manschett, handrygg med tumme. Fram: fingrarna sluter sig om den andra handen
function hand(arm, hud, fram) {
  return sprite(`hand${arm}-${hud}-${fram}`, 24, 17, 1, 1, (P) => {
    const a = ramp(arm), h = ramp(hud);
    P.rect(1, 3, 7, 11, a.base); P.hl(1, 3, 7, a.ljus); P.hl(1, 4, 7, a.hi); P.rect(1, 11, 7, 3, a.lo); P.px(5, 9, 0xf4c04a); P.px(5, 12, 0xf4c04a);
    P.rect(8, 4, 3, 9, 0xfff4e4); P.rect(8, 10, 3, 3, 0xd4c4cc); P.vl(10, 4, 9, 0xe6d8d8);
    disc(P, 14, 8.5, 5, 4.6, (x, y) => P.px(x, y, y < 6 ? h.ljus : y < 9 ? h.hi : y < 11 ? h.base : h.lo));
    if (fram) {   // fyra fingrar runt den andra handens kant, och tummen överst
      for (let i = 0; i < 4; i++) { const y = 5 + i * 2, l = [4, 5, 5, 4][i]; P.hl(16, y, l, h.hi); P.hl(16, y + 1, l, h.lo); P.px(15 + l, y, h.ljus); }
      P.rect(12, 3, 6, 2, h.hi); P.hl(12, 3, 5, h.ljus); P.px(18, 4, h.base); P.hl(12, 5, 5, h.lo);
    } else { P.rect(16, 6, 5, 6, h.base); P.hl(16, 6, 5, h.hi); P.hl(16, 11, 4, h.lo); P.rect(13, 3, 5, 2, h.hi); }
  });
}
// x, y = övre vänstra hörnet av hela handslaget (36×15). t i sekunder: glider in, skakar tre gånger, släpper med en gnista
export function handslag(ctx, x, y, t, egen, deras) {
  const in_ = Math.max(0, 1 - t / 0.3), skak = t >= 0.3 && t < 1.5, slapp = Math.min(1, Math.max(0, (t - 1.5) / 0.25));
  const dy = skak ? Math.round(Math.sin((t - 0.3) / 1.2 * Math.PI * 6) * 2) : 0, isar = Math.round(in_ * 10 + slapp * 2);
  ctx.save(); ctx.translate(x + 36 + isar, y + dy); ctx.scale(-1, 1); ritaSprite(ctx, hand(deras, 0xb87848, false), 0, 0); ctx.restore();
  ritaSprite(ctx, hand(egen, 0xf0bc92, true), x - isar, y + dy);
  if (t >= 1.5 && t < 2.3) {
    const g = (t - 1.5) / 0.8, cx = x + 18, cy = y - 2 - Math.round(g * 4);
    for (let k = 0; k < 8; k++) { const r = 3 + g * 9, a = k * Math.PI / 4; ctx.fillStyle = k % 2 ? '#ffd23e' : '#fff8ec'; const s = g < 0.5 ? 2 : 1; ctx.fillRect(Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r * 0.8), s, s); }
  }
}

// galapokalen 30×40 med lagerkrans på foten
export function pokal(ctx, x, y, t) {
  ritaSprite(ctx, sprite('pokal', 34, 44, 2, 2, (P) => {
    const g = ramp(0xf0b830), tr = ramp(0x8a5434);
    for (const s of [0, 1]) { const X = s ? 29 : 2; P.rect(s ? 25 : 3, 6, 5, 2, s ? g.base : g.hi); P.vl(X + (s ? 0 : 1), 7, 7, s ? g.lo : g.hi); P.vl(X + (s ? -1 : 2), 7, 7, s ? g.dk : g.base); P.rect(s ? 25 : 4, 14, 4, 2, g.lo); }
    for (let j = 0; j < 17; j++) { const b = j < 9 ? 9 : 9 - Math.round(((j - 8) ** 2) / 11); for (let i = -b; i < b; i++) { const u = (i + b) / (2 * b); P.px(16 + i, 4 + j, u < 0.14 ? g.hi : u < 0.3 ? g.ljus : u < 0.62 ? g.base : u < 0.86 ? g.lo : g.dk); } }
    P.rect(6, 2, 20, 2, g.hi); P.hl(6, 2, 14, g.ljus); P.hl(7, 4, 18, g.lo);
    cyl(P, 14, 21, 4, 5, 0xe0a428); klot(P, 16, 24, 3.4, 2, 0xf0b830); P.rect(10, 27, 12, 3, g.base); P.hl(10, 27, 12, g.ljus); P.hl(10, 29, 12, g.dk);
    P.rect(7, 30, 18, 9, tr.base); P.hl(7, 30, 18, tr.ljus); P.vl(7, 30, 9, tr.hi); P.rect(7, 37, 18, 2, tr.dk); P.rect(11, 32, 10, 4, g.hi); P.hl(11, 35, 10, g.lo);
    for (const [a, b] of [[0, -4], [-1, -2], [-3, -1], [-1, 0], [0, 2], [1, 0], [3, -1], [1, -2]]) P.px(16 + a, 11 + b, 0xfff8dc); P.rect(15, 9, 3, 3, 0xfff8dc);
  }), x, y);
  const f = (t * 0.7) % 1; if (f < 0.25) { const c = f < 0.12 ? 3 : 2; ctx.fillStyle = '#fff8ec'; ctx.fillRect(x + 7 - c, y + 6, c * 2 + 1, 1); ctx.fillRect(x + 7, y + 6 - c, 1, c * 2 + 1); }
}

// mässmontern: bakvägg med paneler, skylthållare, matta och bord. Returnerar inget, spelet ritar innehållet ovanpå
export function monterBas(ctx, x, y, w, h, golv, farg) {
  ritaSprite(ctx, sprite(`monter${w}x${h}-${farg}`, w, h, 0, 0, (P) => {
    const f = ramp(farg);
    for (let j = 0; j < golv; j++) P.hl(0, j, w, mix(0x2c2a5c, 0x1a1a3c, Math.floor((j / golv) * 5) / 5));
    // hallens tak: fackverk och lampor
    P.hl(0, 1, w, 0x4a4a7c); for (let i = 0; i < w; i += 6) { P.px(i, 2, 0x4a4a7c); P.px(i + 3, 3, 0x4a4a7c); }
    // andra montrar långt bort
    for (const [i, c] of [[0, 0x7a4a8c], [w - 9, 0x3a7a8c]]) { P.rect(i, 24, 9, golv - 24, mul(c, 0.7)); P.rect(i, 22, 9, 4, c); P.hl(i, 22, 9, mul(c, 1.3)); }
    // vår vägg
    P.rect(10, 17, w - 20, golv - 17, 0xe8dcd8); P.hl(10, 17, w - 20, 0xb8a8b8); for (let i = 10; i < w - 10; i += 18) P.vl(i, 17, golv - 17, 0xc8bcc4); P.rect(10, golv - 6, w - 20, 6, f.base); P.hl(10, golv - 6, w - 20, f.hi);
    glod(P, w / 2, golv - 22, 26, 16, 0xfff8e0, 0.5, 4);
    // skylten
    P.rect(8, 5, w - 16, 12, f.base); P.hl(8, 5, w - 16, f.ljus); P.vl(8, 5, 12, f.hi); P.hl(8, 15, w - 16, f.lo); P.hl(8, 16, w - 16, f.dk); P.vl(w - 9, 5, 12, f.lo);
    // golv och matta
    for (let j = golv; j < h; j++) P.hl(0, j, w, (j - golv) % 6 === 5 ? 0x3a3458 : 0x463e68); for (let j = 0; j < h - golv - 2; j++) P.hl(12 - j, golv + j, w - 24 + j * 2, j === 0 ? mul(farg, 0.95) : mul(farg, 0.72));
  }), x, y);
}
export function monterBord(ctx, x, y) {
  ritaSprite(ctx, sprite('monterbord', 54, 20, 2, 1, (P) => {
    const t = ramp(0xc88a50), d = ramp(0x8a4a6c); golvSkugga(P, 3, 15, 46, 3);
    P.rect(4, 4, 44, 12, d.base); for (let i = 4; i < 48; i += 6) { P.vl(i, 4, 12, d.hi); P.vl(i + 4, 4, 12, d.lo); } P.hl(4, 4, 44, d.dk); P.hl(4, 15, 44, d.dk);
    P.rect(2, 1, 48, 3, t.base); P.hl(2, 1, 48, t.ljus); P.hl(2, 3, 48, t.lo);
  }), x, y);
}

// retrominins scen: skymning, solnedgångsränder och ett rutgolv som löper bort
export function retroScen(ctx, x, y, w, h, t) {
  ritaSprite(ctx, sprite(`retro${w}x${h}`, w, h, 0, 0, (P) => {
    const g = h - 28, L = [0x2a1a52, 0x3c2068, 0x5c2a7c, 0x8c3a88, 0xc85488, 0xf08468];
    for (let j = 0; j < g; j++) P.hl(0, j, w, L[Math.min(5, Math.floor((j / g) * 6))]);
    for (let i = 0; i < 9; i++) P.px((i * 37 + 5) % w, (i * 11 + 3) % 24, 0xfff0d0);
    disc(P, w / 2, g - 14, 21, 21, (a, b) => { if (b < g && !(b > g - 14 && (b - g) % 4 === 0)) P.px(a, b, b < g - 24 ? 0xfff0a0 : b < g - 14 ? 0xffd068 : 0xffa060); });
    for (let j = g; j < h; j++) { const k = (j - g + 1) / (h - g), rad = Math.floor(Math.log2(1 + k * 14) * 1.6); for (let i = 0; i < w; i++) { const u = Math.floor((i - w / 2) / (4 + k * 10) + 40); P.px(i, j, (u + rad) % 2 ? 0x5a3088 : 0x3a2068); } }
    P.hl(0, g, w, 0xffc0d8); P.hl(0, g + 1, w, 0xc05898);
  }), x, y);
  ctx.fillStyle = `rgba(255,220,240,${0.35 + Math.sin(t * 4) * 0.2})`; ctx.fillRect(x, y + h - 28, w, 1);
}

// hederssalen: vägg med panel och pelare, blankt golv med röd matta
export function salen(ctx, x, y, w, h, golv) {
  ritaSprite(ctx, sprite(`salen${w}x${h}`, w, h, 0, 0, (P) => {
    for (let j = 0; j < golv; j++) P.hl(0, j, w, mix(0x46305c, 0x2e2044, Math.floor((j / golv) * 5) / 5));
    for (let i = 7; i < w - 20; i += 71) { P.rect(i + 14, 34, 48, golv - 52, 0x3a2850); P.hl(i + 14, 34, 48, 0x241834); P.vl(i + 14, 34, golv - 52, 0x241834); P.hl(i + 14, golv - 18, 48, 0x5c4478); P.vl(i + 61, 34, golv - 52, 0x5c4478); }
    P.rect(0, golv - 7, w, 7, 0x6a4058); P.hl(0, golv - 7, w, 0xa87888); P.hl(0, golv - 1, w, 0x42283c);
    for (let i = 4; i < w; i += 71) { cyl(P, i, 30, 8, golv - 34, 0xd8c4c8); const g = ramp(0xe8b040); P.rect(i - 2, 26, 12, 4, g.base); P.hl(i - 2, 26, 12, g.ljus); P.hl(i - 2, 29, 12, g.lo); P.rect(i - 2, golv - 4, 12, 4, g.base); P.hl(i - 2, golv - 4, 12, g.hi); P.hl(i - 2, golv - 1, 12, g.dk); }
    for (let j = golv; j < h; j++) P.hl(0, j, w, mix(0x6a4454, 0x46304a, Math.floor(((j - golv) / (h - golv)) * 4) / 4));
    P.rect(0, golv + 11, w, 9, 0xb03848); P.hl(0, golv + 11, w, 0xe06860); P.hl(0, golv + 12, w, 0xf0b848); P.hl(0, golv + 18, w, 0xc88830); P.hl(0, golv + 19, w, 0x702838);
  }), x, y);
}
export function podie(ctx, x, y) {   // x = mitten, y = golvlinjen
  ritaSprite(ctx, sprite('podie', 62, 26, 31, 13, (P) => {
    const m = ramp(0xd8c0b4), g = ramp(0xf0b830); golvSkugga(P, 3, 21, 54, 3);
    P.rect(4, 8, 54, 14, m.base); P.hl(4, 8, 54, m.ljus); P.vl(4, 8, 14, m.hi); P.hl(4, 9, 54, m.hi); P.rect(4, 19, 54, 3, m.lo); P.vl(57, 9, 13, m.dk); P.vl(56, 9, 13, m.lo);
    P.rect(8, 2, 46, 6, m.hi); P.hl(8, 2, 46, 0xfff8ec); P.hl(8, 7, 46, m.lo); P.vl(53, 3, 5, m.lo);
    P.rect(18, 11, 26, 9, g.base); P.hl(18, 11, 26, g.ljus); P.hl(18, 19, 26, g.dk); P.vl(43, 12, 7, g.lo);
  }), x, y);
}
