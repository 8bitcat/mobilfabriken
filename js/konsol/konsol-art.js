// Konsolerna som pixelbilder (40×28), omritade av Opus 5.6: en egen bild per 3D-form, i samma färger och med samma
// detaljer som modellen i js/konsol/modeller/. Fem toner per material, ljus från vänster uppe och färgad kontur
// (js/art/kit.js). ART[modell-id] = ritfunktion; konsolBild(modell-id) → canvas 40×28.
import { R, P, ramp, klot, cyl, figur } from './pix.js';

// ---------- byggdelar ----------
const skugga = (x, X, W) => { R(x, X + 1, 26, W - 2, 1, 'rgba(20,14,40,0.42)'); R(x, X + 4, 27, W - 8, 1, 'rgba(20,14,40,0.24)'); };
// låda i 3/4-vy: ovansidan smalnar bakåt, hörnen rundas (rund = 0, 1 eller 2)
function box(x, X, Y, W, topp, fram, f, rund = 1, tf = f) {
  const t = ramp(tf), r = ramp(f);
  for (let j = 0; j < topp; j++) { const s = Math.round(((topp - 1 - j) * 2) / Math.max(1, topp - 1)) + (j === 0 ? rund : 0); R(x, X + s, Y + j, W - 2 * s, 1, j === 0 ? t.ljus : t.hi); P(x, X + W - 1 - s, Y + j, t.base); }
  for (let j = 0; j < fram; j++) { const s = j === fram - 1 ? rund : 0; R(x, X + s, Y + topp + j, W - 2 * s, 1, j === 0 ? r.hi : j === fram - 1 ? r.dk : j >= fram - 2 && fram > 4 ? r.lo : r.base); if (j && j < fram - 1) { P(x, X, Y + topp + j, r.hi); P(x, X + W - 1, Y + topp + j, r.lo); } }
}
// rund puck: ovansidan är en ellips, sidan får cylinderns toner
function puck(x, cx, cy, rx, ry, h, f, tf = f) {
  const r = ramp(f), t = ramp(tf);
  for (let i = -rx; i <= rx; i++) {
    const b = Math.round(ry * Math.sqrt(Math.max(0, 1 - (i / (rx + 0.5)) ** 2))), u = (i + rx) / (2 * rx);
    R(x, cx + i, cy, 1, b + h, u < 0.12 ? r.base : u < 0.34 ? r.hi : u < 0.68 ? r.base : u < 0.9 ? r.lo : r.dk); P(x, cx + i, cy + b + h - 1, r.dk);
  }
  for (let j = -ry; j <= ry; j++) { const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (j / (ry + 0.5)) ** 2))); R(x, cx - w, cy + j, 2 * w + 1, 1, t.hi); R(x, cx - w, cy + j, Math.max(1, Math.round(w * 0.5)), 1, j < 0 ? t.ljus : t.hi); P(x, cx + w, cy + j, t.base); }
}
const oval = (x, cx, cy, rx, ry, f) => { for (let j = -ry; j <= ry; j++) { const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (j / (ry + 0.5)) ** 2))); R(x, cx - w, cy + j, 2 * w + 1, 1, f); } };
// skärmmotiv i miniatyr
function motiv(x, X, Y, W, H, m = 'kulle') {
  const M = { kulle: ['#7cc4f0', '#b8e2f4', '#62b44a', '#3c8a3c', '#fff0a8'], natt: ['#2a1c52', '#8a3a78', '#3a2a5e', '#241a40', '#ffd060'], barnsten: ['#e8a444', '#f8c868', '#9c5a20', '#6e3a14', '#ffe8a8'], hav: ['#8ad8f0', '#d4f2f4', '#2a90b8', '#1c6a94', '#fff4c0'], rymd: ['#141030', '#2c2058', '#5a3a8a', '#3a2468', '#f0a850'] }[m];
  R(x, X, Y, W, H, M[0]); R(x, X, Y + Math.ceil(H * 0.35), W, Math.ceil(H * 0.3), M[1]);
  const h = Math.max(1, Math.round(H * 0.38)); for (let i = 0; i < W; i++) { const k = h + (Math.sin((i / W) * 5 + 1) > 0.35 ? 1 : 0); R(x, X + i, Y + H - k, 1, k, M[2]); } R(x, X, Y + H - 1, W, 1, M[3]);
  if (W > 5) { R(x, X + W - 3, Y + 1, W > 9 ? 2 : 1, H > 6 ? 2 : 1, M[4]); }
}
function skarm(x, X, Y, W, H, m) { R(x, X, Y, W, H, '#17141f'); motiv(x, X + 1, Y + 1, W - 2, H - 2, m); P(x, X + 1, Y + 1, '#ffffff'); }
// stående kassett med etikett
function kassett(x, X, Y, W, H, f, m) { const r = ramp(f); R(x, X, Y, W, H, f); R(x, X, Y, W, 1, r.ljus); R(x, X, Y + 1, 1, H - 1, r.hi); R(x, X + W - 1, Y + 1, 1, H - 1, r.lo); motiv(x, X + 1, Y + 2, W - 2, H - 3, m); }
const knapp = (x, X, Y, f) => { const r = ramp(f); R(x, X, Y, 2, 2, f); P(x, X, Y, r.ljus); P(x, X + 1, Y + 1, r.lo); };
const ratt = (x, X, Y, f) => { const r = ramp(f); R(x, X, Y, 3, 3, f); P(x, X, Y, r.ljus); P(x, X + 1, Y, r.hi); P(x, X + 2, Y + 2, r.dk); P(x, X + 1, Y + 1, r.dk); };
const kryss = (x, X, Y, f = '#2a2636') => { R(x, X, Y + 1, 3, 1, f); R(x, X + 1, Y, 1, 3, f); P(x, X + 1, Y + 1, ramp(f).hi); };
const springa = (x, X, Y, W, under = null) => { R(x, X, Y, W, 1, '#15121c'); if (under) R(x, X, Y + 1, W, 1, under); };
// liten handkontroll bredvid konsolen
function dosa(x, X, Y, f, k1 = '#2a2636', k2 = '#f0ece0', W = 10) { const r = ramp(f); R(x, X + 1, Y, W - 2, 1, r.ljus); R(x, X, Y + 1, W, 2, f); R(x, X + W - 1, Y + 1, 1, 2, r.lo); R(x, X + 1, Y + 3, W - 2, 1, r.dk); R(x, X + 2, Y + 1, 2, 1, k1); P(x, X + W - 4, Y + 1, k2); P(x, X + W - 3, Y + 2, k2); }

// ---------- formerna ----------
export const ART = {
  'konsol-ataro'(x) {   // avokadogrön låda, gräddvitt däck, kassett till höger, tre skjutreglage och senapsgul ratt
    skugga(x, 1, 38); kassett(x, 25, 3, 9, 10, '#ece2c6', 'rymd');
    box(x, 2, 11, 36, 6, 8, '#74843a', 1, '#8a9a4a'); R(x, 6, 12, 17, 4, '#e6dcc0'); R(x, 6, 12, 17, 1, '#fff8e4'); for (let i = 0; i < 5; i++) R(x, 8 + i * 3, 13, 2, 2, '#c4b893');
    R(x, 24, 13, 11, 2, '#2e3420'); R(x, 25, 11, 9, 2, '#cabf9f');
    R(x, 5, 18, 17, 5, '#2c3020'); R(x, 5, 18, 17, 1, '#1e2216'); [2, 0, 1].forEach((h, i) => { R(x, 8 + i * 5, 19, 1, 3, '#12140e'); R(x, 7 + i * 5, 19 + h, 3, 1, '#f0f0ea'); });
    ratt(x, 26, 19, '#e0a632'); P(x, 32, 20, '#ff8a3a'); P(x, 32, 19, '#ffd8a0');
  },
  'konsol-hemdator'(x) {   // kittvit brödlåda med skifferblå rygg och tangentbord
    skugga(x, 0, 40); kassett(x, 25, 2, 8, 8, '#f0ece2', 'natt');
    const s = ramp('#50627e'); R(x, 4, 7, 32, 1, s.ljus); R(x, 3, 8, 34, 2, s.hi); R(x, 2, 10, 36, 2, s.base); R(x, 2, 12, 36, 1, s.dk); R(x, 24, 8, 10, 1, '#1c2230'); R(x, 5, 10, 8, 1, '#1c2230'); P(x, 5, 10, '#f07a2c'); P(x, 7, 10, '#f0c03a');
    const k = ramp('#e2ddd0'); R(x, 2, 13, 36, 9, k.base); R(x, 2, 13, 36, 1, k.ljus); R(x, 1, 22, 38, 2, k.hi); R(x, 1, 24, 38, 1, k.dk);
    for (let r = 0; r < 3; r++) for (let i = 0; i < 10; i++) { R(x, 4 + (r % 2) + i * 2.6, 15 + r * 2, 2, 1, '#34405a'); }
    R(x, 9, 21, 15, 1, '#34405a'); for (let r = 0; r < 3; r++) R(x, 33, 15 + r * 2, 3, 1, '#e8b43a'); R(x, 30, 19, 2, 1, '#e8682c');
  },
  'konsol-koleko'(x) {   // grafitgrå låda, vit docka med två upprätta kontroller, isblå rand
    skugga(x, 0, 40); box(x, 2, 9, 36, 3, 5, '#dcdedc', 1);
    kassett(x, 15, 2, 10, 9, '#454b56', 'natt');
    for (const X of [5, 29]) { const r = ramp('#e8eae8'); R(x, X, 2, 6, 9, r.base); R(x, X, 2, 6, 1, '#ffffff'); R(x, X + 5, 3, 1, 8, r.lo); R(x, X + 1, 4, 4, 4, '#3a4050'); R(x, X + 2, 5, 2, 2, '#5ac8ec'); P(x, X + 2, 9, '#5ac8ec'); P(x, X + 3, 9, '#5ac8ec'); }
    box(x, 1, 15, 38, 4, 6, '#3c4250', 1, '#4a5160'); R(x, 4, 16, 8, 1, '#eceeec'); R(x, 4, 17, 5, 1, '#5ac8ec'); knapp(x, 28, 16, '#eceeec'); knapp(x, 33, 16, '#eceeec'); R(x, 1, 21, 38, 1, '#5ac8ec'); R(x, 1, 22, 38, 1, '#2e8cb4');
  },
  'konsol-lada'(x) {   // ockragul kapsel med chokladbrunt däck och rökbrun lucka
    skugga(x, 2, 36); kassett(x, 16, 2, 7, 9, '#f0e6cc', 'kulle');
    puck(x, 20, 13, 17, 4, 6, '#cc9430', '#e0ac48'); oval(x, 20, 13, 14, 3, '#5a382a'); oval(x, 20, 12, 13, 2, '#6e4836'); R(x, 13, 11, 14, 3, '#8a5228'); R(x, 13, 11, 14, 1, '#c08a58'); R(x, 16, 9, 7, 3, '#e0d4b6'); R(x, 15, 12, 9, 1, '#3a2218');
    for (let i = -17; i <= 17; i++) { const b = Math.round(4 * Math.sqrt(1 - (i / 17.5) ** 2)); P(x, 20 + i, 15 + b, '#4e3024'); } ratt(x, 28, 11, '#f0e6cc'); R(x, 7, 12, 3, 1, '#f0e6cc'); R(x, 8, 14, 3, 1, '#f0e6cc'); P(x, 15, 21, '#3a2218'); P(x, 24, 21, '#3a2218');
  },
  'konsol-mastersystem'(x) {   // benvit sockel, petrolblå kupa till vänster, korallröd strömratt
    skugga(x, 0, 40); kassett(x, 7, 1, 11, 10, '#2c4a54', 'kulle');
    box(x, 1, 16, 38, 4, 5, '#ddd7c6', 1); R(x, 2, 23, 36, 1, '#f0704e');
    box(x, 2, 8, 22, 5, 9, '#24606e', 1); R(x, 6, 10, 13, 1, '#15323a'); R(x, 6, 15, 9, 1, '#e8e4d6'); P(x, 19, 15, '#ff7a56');
    R(x, 26, 17, 11, 2, '#1e4c58'); puck(x, 33, 15, 3, 1, 2, '#e8603e'); knapp(x, 27, 17, '#e8e4d6'); R(x, 28, 21, 3, 1, '#2a2636'); R(x, 33, 21, 3, 1, '#2a2636');
  },
  'konsol-ficka'(x) {   // liggande korallröd kapsel med bärnstensskärm
    skugga(x, 2, 36); R(x, 34, 6, 4, 9, '#ece4d6'); R(x, 34, 6, 4, 1, '#ffffff'); R(x, 35, 8, 3, 4, '#74a840'); const r = ramp('#d0442e');
    for (let j = 0; j < 18; j++) { const s = Math.round(9 - Math.sqrt(Math.max(0, 81 - (j - 8.5) ** 2))); R(x, 2 + s, 7 + j, 35 - 2 * s, 1, j < 1 ? r.ljus : j < 4 ? r.hi : j > 15 ? r.dk : j > 12 ? r.lo : r.base); }
    R(x, 11, 7, 17, 2, '#efe6d6'); R(x, 11, 7, 17, 1, '#ffffff'); skarm(x, 12, 9, 15, 11, 'barnsten'); klot(x, 8, 14, 3.5, 3.5, '#e8e4dc'); kryss(x, 6, 13, '#5a4a4a'); knapp(x, 30, 11, '#ece8e0'); knapp(x, 31, 16, '#3a3038'); R(x, 15, 22, 3, 1, '#f6d8ea'); R(x, 20, 22, 3, 1, '#f6d8ea'); for (let i = 0; i < 3; i++) R(x, 6 + i * 2, 20, 1, 2, r.dk);
  },
  'konsol-megadrive'(x) {   // rund ljusgrå puck med grafitskiva och koboltblå rand
    skugga(x, 3, 34); oval(x, 20, 23, 13, 2, '#23202c'); puck(x, 20, 13, 17, 5, 5, '#c4bfb6', '#dcd8d0'); oval(x, 20, 13, 13, 3, '#30323c'); oval(x, 19, 12, 11, 2, '#40434f');
    for (let i = -17; i <= 17; i++) { const b = Math.round(5 * Math.sqrt(1 - (i / 17.5) ** 2)); P(x, 20 + i, 16 + b, '#3a78e0'); }
    kassett(x, 15, 3, 10, 10, '#343640', 'natt'); R(x, 14, 13, 12, 1, '#1c1c24'); R(x, 14, 19, 12, 3, '#2c2e38'); R(x, 15, 20, 3, 1, '#14141a'); R(x, 20, 20, 3, 1, '#14141a'); P(x, 24, 20, '#6ab0ff'); knapp(x, 28, 12, '#3a78e0'); R(x, 9, 13, 3, 1, '#9aa0ac');
  },
  'konsol-snes'(x) {   // smörgul platta med mjuka hörn på marinblå sockel, korallröd ratt
    skugga(x, 2, 36); kassett(x, 14, 2, 12, 10, '#2a3a64', 'hav'); R(x, 14, 2, 12, 2, '#ec7254'); for (let i = 0; i < 4; i++) R(x, 15 + i * 3, 3, 1, 1, '#b84a34');
    R(x, 5, 22, 30, 3, '#26365e'); R(x, 5, 24, 30, 1, '#18233f'); box(x, 2, 11, 36, 6, 6, '#e4c66a', 2, '#f0d88c'); R(x, 12, 12, 16, 2, '#2a3a64'); R(x, 2, 19, 36, 1, '#26365e');
    ratt(x, 6, 13, '#ec7254'); ratt(x, 31, 13, '#f6eed8'); for (let i = 0; i < 4; i++) R(x, 15 + i * 3, 15, 2, 1, '#a88c3c'); P(x, 18, 18, '#ec7254'); P(x, 20, 18, '#f4a45c'); P(x, 22, 18, '#fff4c0'); R(x, 9, 20, 3, 1, '#4a3c1c'); R(x, 28, 20, 3, 1, '#4a3c1c');
  },
  'konsol-saturnus'(x) {   // sandfärgad mjuk låda på chokladbrun botten, runt rökglaslock
    skugga(x, 1, 38); box(x, 1, 10, 38, 8, 7, '#4a342c', 2, '#d8b88e'); R(x, 1, 18, 38, 2, '#c8a478'); R(x, 1, 18, 38, 1, '#ecd2ac');
    oval(x, 18, 13, 11, 3, '#2c2830'); oval(x, 18, 13, 9, 2, '#4a5a6a'); R(x, 12, 12, 7, 1, '#a8c4d4'); R(x, 19, 14, 5, 1, '#c8a8e0'); oval(x, 18, 13, 1, 0, '#e8e8ee'); knapp(x, 32, 12, '#8a5230'); P(x, 5, 14, '#8a5230'); P(x, 7, 14, '#8a5230');
    for (let i = 0; i < 6; i++) R(x, 23 + i * 2, 21, 1, 2, '#2a1c18'); R(x, 5, 21, 3, 2, '#1e1412'); R(x, 10, 21, 3, 2, '#1e1412'); P(x, 17, 21, '#ffb040');
  },
  'konsol-skiva'(x) {   // petrolgrön låda med sluttande front, sanddäck och runt lock på tapp
    skugga(x, 1, 38); box(x, 2, 8, 36, 9, 8, '#2f626a', 1, '#3c747c'); R(x, 6, 9, 23, 7, '#dccba8'); R(x, 6, 9, 23, 1, '#f2e6cc'); R(x, 6, 15, 23, 1, '#b6a480');
    oval(x, 17, 12, 9, 3, '#4c6268'); oval(x, 17, 12, 7, 2, '#7494a0'); R(x, 11, 11, 6, 1, '#cfe6ee'); R(x, 18, 13, 5, 1, '#d8b4e8'); P(x, 17, 12, '#26343a'); knapp(x, 29, 11, '#c8ccd4');
    R(x, 2, 17, 36, 2, '#467c84'); for (const X of [23, 28, 33]) { R(x, X, 18, 3, 2, '#e6d8b8'); R(x, X, 18, 3, 1, '#fff6e0'); } ratt(x, 5, 18, '#e6d8b8'); P(x, 11, 19, '#ffb040'); R(x, 7, 22, 3, 1, '#122a2e'); R(x, 29, 22, 3, 1, '#122a2e');
  },
  'konsol-n64'(x) {   // tre skogsgröna våningar med orange lister och platt kassett
    skugga(x, 1, 38); box(x, 1, 16, 38, 3, 6, '#2e5244', 1); R(x, 1, 19, 38, 1, '#ee8234'); box(x, 6, 10, 28, 3, 5, '#345c4c', 1); R(x, 6, 13, 28, 1, '#ee8234'); box(x, 11, 3, 18, 3, 6, '#3a6654', 1); R(x, 12, 6, 16, 3, '#ee8234'); R(x, 13, 7, 14, 1, '#15121c');
    R(x, 13, 8, 14, 3, '#f0e8d4'); R(x, 14, 8, 12, 2, '#5a94dc'); R(x, 14, 9, 12, 1, '#56b050'); knapp(x, 9, 15, '#ee8234'); ratt(x, 28, 14, '#efe6d2'); for (const X of [4, 32]) { R(x, X, 21, 4, 2, '#14251e'); R(x, X, 21, 4, 1, '#ee8234'); }
  },
  'konsol-gbc'(x) {   // stående havsgrön fickkonsol med rundad topp
    skugga(x, 9, 22); const r = ramp('#24a07c'); for (let j = 0; j < 25; j++) { const s = j < 5 ? [5, 3, 2, 1, 1][j] : j > 23 ? 1 : 0; R(x, 11 + s, 1 + j, 18 - 2 * s, 1, j === 0 ? r.ljus : j < 2 ? r.hi : j > 23 ? r.dk : r.base); P(x, 11 + s, 1 + j, r.hi); P(x, 28 - s, 1 + j, r.lo); }
    R(x, 13, 3, 14, 12, '#1a2a30'); motiv(x, 14, 5, 12, 9, 'kulle'); P(x, 20, 3, '#ff7a5a'); kryss(x, 18, 17, '#1c3a38'); kryss(x, 19, 17, '#1c3a38'); knapp(x, 13, 17, '#ece8dc'); knapp(x, 25, 17, '#ece8dc'); for (let i = 0; i < 4; i++) R(x, 17 + i * 2, 22, 1, 2, r.dk); R(x, 13, 22, 2, 1, '#14584a');
  },
  'konsol-dromcast'(x) {   // körsbärsröd låda med runt glasfönster i kromring
    skugga(x, 3, 34); box(x, 3, 5, 34, 5, 15, '#c42e40', 2); for (let i = 0; i < 6; i++) R(x, 14 + i * 3, 6, 2, 2, '#8a1a2c');
    oval(x, 13, 17, 7, 6, '#8e94a4'); oval(x, 13, 17, 6, 5, '#eef0f6'); oval(x, 13, 17, 5, 4, '#3a2434'); oval(x, 13, 17, 4, 3, '#a8b4cc'); R(x, 10, 15, 3, 2, '#f4d44a'); R(x, 13, 17, 4, 2, '#5aa8ec'); R(x, 11, 19, 4, 1, '#e86a8a'); P(x, 13, 17, '#1e1824'); P(x, 9, 14, '#ffffff'); P(x, 10, 13, '#ffffff');
    R(x, 23, 13, 9, 1, '#f8e4e0'); R(x, 22, 15, 9, 2, '#2a1e26'); for (let i = 0; i < 4; i++) P(x, 23 + i * 2, 15, i < 3 ? '#ffc040' : '#ff5a48'); ratt(x, 32, 14, '#ffb83a'); R(x, 22, 20, 4, 2, '#2a1e26'); R(x, 28, 20, 4, 2, '#2a1e26'); R(x, 33, 21, 2, 1, '#f8e4e0');
  },
  'konsol-torn00'(x) {   // räfflad vinröd pelare på champagnefärgad sockel
    skugga(x, 5, 34); box(x, 6, 19, 22, 3, 3, '#c8b080', 1); cyl(x, 10, 5, 14, 15, '#8a3040'); for (let i = 1; i < 14; i += 3) R(x, 10 + i, 6, 1, 13, '#4e1824'); R(x, 9, 18, 16, 2, '#d8c294'); R(x, 9, 18, 16, 1, '#f8e8c2');
    puck(x, 17, 3, 8, 1, 3, '#d0b888', '#ecd8ac'); R(x, 12, 5, 9, 1, '#2a1016'); R(x, 15, 2, 4, 1, '#fff6dc'); const r = ramp('#963a4a'); R(x, 29, 19, 9, 1, r.ljus); R(x, 28, 20, 11, 2, r.base); R(x, 28, 22, 3, 2, r.lo); R(x, 36, 22, 3, 2, r.lo); knapp(x, 30, 20, '#e8d4a6'); knapp(x, 35, 20, '#e8d4a6'); P(x, 17, 21, '#ffffff');
  },
  'konsol-gamekub'(x) {   // ljusgrå kub med mintgrön romb runt locket
    skugga(x, 4, 32); box(x, 4, 5, 32, 10, 10, '#b4b8c4', 2, '#d2d6de'); for (let j = -4; j <= 4; j++) { const w = 11 - Math.abs(j) * 2.4; R(x, 20 - w, 10 + j, w * 2, 1, j < 0 ? '#a0ecd8' : '#5cc4aa'); } for (let j = -2; j <= 2; j++) { const w = 6 - Math.abs(j) * 2; R(x, 20 - w, 10 + j, w * 2, 1, '#5a7c88'); } R(x, 17, 9, 3, 1, '#d8f4f0');
    for (const X of [8, 25]) { R(x, X, 18, 6, 4, '#3a3e4c'); R(x, X + 1, 19, 4, 2, '#1c1e28'); } R(x, 17, 18, 5, 1, '#6a7080'); knapp(x, 7, 13, '#5cc4aa'); knapp(x, 31, 13, '#8a90a0'); R(x, 4, 23, 32, 1, '#5cc4aa');
  },
  'konsol-xlada'(x) {   // bronsfärgad stereolåda med champagnefront och valnötslock
    skugga(x, 0, 40); box(x, 1, 7, 38, 6, 12, '#d8c6a0', 0, '#54443a'); R(x, 13, 7, 14, 6, '#7a4a2e'); R(x, 13, 7, 14, 1, '#a87048'); for (const i of [16, 20, 24]) R(x, i, 8, 1, 5, '#56321e'); for (const j of [9, 11]) { R(x, 4, j, 8, 1, '#2a201c'); R(x, 28, j, 8, 1, '#2a201c'); }
    R(x, 1, 13, 1, 12, '#33261e'); R(x, 38, 13, 1, 12, '#33261e'); R(x, 4, 15, 16, 2, '#2a201c'); R(x, 5, 16, 14, 1, '#ffb23c'); R(x, 22, 15, 7, 3, '#1c1614'); R(x, 23, 16, 5, 1, '#ffc45c'); R(x, 4, 19, 16, 3, '#443630'); for (let i = 0; i < 4; i++) R(x, 5 + i * 4, 20, 2, 1, '#c8b694'); oval(x, 33, 18, 4, 4, '#ffac30'); klot(x, 33.5, 18.5, 3.2, 3.2, '#b8a888'); P(x, 23, 20, '#8a7858'); P(x, 26, 20, '#8a7858');
  },
  'konsol-ds'(x) {   // uppfälld fickkonsol i vitt och lime, två skärmar
    skugga(x, 4, 32); const v = ramp('#e8ecdc'), l = ramp('#9acc44');
    R(x, 6, 1, 28, 12, v.base); R(x, 6, 1, 28, 1, '#ffffff'); R(x, 6, 2, 1, 11, v.hi); R(x, 33, 2, 1, 11, v.lo); skarm(x, 10, 2, 20, 10, 'hav'); R(x, 6, 13, 28, 2, l.base); R(x, 6, 13, 28, 1, l.ljus); R(x, 12, 13, 1, 2, l.dk); R(x, 27, 13, 1, 2, l.dk);
    box(x, 4, 14, 32, 8, 3, '#9acc44', 1, '#e8ecdc'); skarm(x, 12, 15, 16, 7, 'kulle'); kryss(x, 7, 17); P(x, 31, 17, '#5a8a2a'); P(x, 33, 18, '#5a8a2a'); P(x, 31, 19, '#5a8a2a'); R(x, 6, 23, 3, 1, l.ljus);
  },
  'konsol-x360'(x) {   // champagnefärgad låda med fasade kanter och svart frontglas
    skugga(x, 1, 38); const r = ramp('#c8aa72'); for (let j = 0; j < 9; j++) R(x, 8 - Math.round(j * 0.6), 6 + j, 24 + Math.round(j * 1.2), 1, j === 0 ? r.ljus : r.hi); R(x, 12, 8, 16, 1, r.ljus); R(x, 11, 10, 18, 3, r.base);
    for (let j = 0; j < 9; j++) { const s = Math.round(j * 0.2); R(x, 3 - s, 15 + j, 34 + 2 * s, 1, j === 0 ? r.ljus : j > 7 ? r.dk : j > 5 ? r.lo : r.base); } R(x, 6, 17, 28, 5, '#241c20'); R(x, 6, 17, 28, 1, '#3e3438'); R(x, 9, 19, 12, 1, '#f0e2c4'); R(x, 24, 19, 2, 2, '#e24a3a'); R(x, 28, 19, 4, 1, '#ffd884'); R(x, 5, 24, 4, 1, '#5a4438'); R(x, 31, 24, 4, 1, '#5a4438');
  },
  'konsol-smal'(x) {   // liggande limegrönt prisma med petrolblå gavlar, ringkontroll
    skugga(x, 1, 38); const l = ramp('#c2d44a'), p = ramp('#2a7c86'); for (let j = 0; j < 16; j++) { const v = 10 - Math.round(j * 0.35), h = 33 - Math.round(j * 0.2), g = Math.round(j * 0.45) + 1; R(x, v, 7 + j, h - v, 1, j === 0 ? l.ljus : j < 4 ? l.hi : j > 13 ? l.lo : l.base); R(x, v - g, 7 + j, g, 1, j > 11 ? p.lo : p.base); P(x, v - g, 7 + j, p.hi); R(x, h, 7 + j, 1, 1, p.dk); }
    R(x, 11, 13, 14, 1, '#2a3024'); R(x, 11, 14, 14, 1, l.ljus); knapp(x, 27, 12, '#2a5a78'); P(x, 30, 12, '#ffffff'); R(x, 8, 18, 22, 1, l.ljus); R(x, 6, 23, 26, 1, '#20484e');
    klot(x, 35, 20.5, 4.4, 3.6, '#6a4a70', false); oval(x, 35, 20, 1, 1, '#2a1c38'); R(x, 36, 21, 3, 2, l.base); P(x, 36, 21, l.ljus);
  },
  'konsol-ps3'(x) {   // tvåfärgad kiselsten, vinröd ovanpå, sandsten under, mässingsfog
    skugga(x, 2, 36); oval(x, 20, 23, 12, 1, '#2c2428'); for (let j = 0; j < 14; j++) { const v = (j - 6) / 8, w = Math.round(18 * Math.sqrt(Math.max(0, 1 - v * v * 0.86))), r = ramp(j < 9 ? '#82303c' : '#9c9288'); R(x, 20 - w, 9 + j, 2 * w, 1, j === 9 ? '#d8b064' : j < 1 ? r.ljus : j < 4 ? r.hi : j > 11 ? r.dk : j === 8 || j > 10 ? r.lo : r.base); if (j > 0 && j !== 9) { P(x, 20 - w, 9 + j, r.hi); R(x, 18 + w, 9 + j, 2, 1, r.lo); } }
    R(x, 9, 10, 9, 1, '#e09aa0'); R(x, 8, 11, 4, 1, '#c87880'); R(x, 7, 18, 9, 1, '#f8dc9c'); springa(x, 11, 15, 14, '#fff0dc'); P(x, 28, 15, '#f0c878'); P(x, 31, 15, '#f0c878'); P(x, 20, 20, '#fff6e4');
  },
  'konsol-viu'(x) {   // koboltblå låda med vitt lock och orange rem, kontroll med rund skärm
    skugga(x, 0, 40); box(x, 1, 13, 21, 5, 7, '#2456c0', 1, '#ece8e4'); R(x, 14, 13, 3, 5, '#f2a63c'); R(x, 14, 18, 3, 1, '#c87a1c'); springa(x, 4, 21, 11, '#4a80e4'); knapp(x, 18, 21, '#f2a63c');
    const r = ramp('#e6e4ea'); R(x, 25, 9, 12, 1, r.ljus); R(x, 24, 10, 14, 8, r.base); R(x, 24, 17, 14, 1, r.lo); for (const X of [26, 36]) klot(x, X, 20, 3.4, 4, '#2456c0'); oval(x, 31, 14, 4, 4, '#f2a63c'); oval(x, 31, 14, 3, 3, '#1c2438'); motiv(x, 29, 12, 5, 5, 'hav'); P(x, 26, 20, '#ffffff'); P(x, 36, 20, '#ffffff'); kryss(x, 24, 11); P(x, 36, 12, '#f2a63c'); P(x, 36, 14, '#2456c0');
  },
  'konsol-xladaett'(x) {   // två plattor på varandra: grafit ovanpå champagne
    skugga(x, 3, 34); box(x, 4, 5, 32, 8, 5, '#54525e', 2, '#6a6876'); R(x, 9, 8, 9, 1, '#a8a6b8'); R(x, 9, 10, 5, 1, '#8c8a9a'); R(x, 5, 18, 30, 1, '#a8683c'); R(x, 5, 19, 30, 1, '#3a2420'); const r = ramp('#dcc4a0'); R(x, 4, 20, 32, 5, r.base); R(x, 4, 20, 32, 1, r.ljus); R(x, 4, 24, 32, 1, r.dk); R(x, 35, 21, 1, 3, r.lo); springa(x, 9, 22, 14, r.ljus); P(x, 26, 22, '#ffffff'); ratt(x, 30, 21, '#c47a48'); R(x, 18, 15, 4, 1, '#d8d6e4');
  },
  'konsol-ps4'(x) {   // skifferblå låda i två våningar med gräddvit avsats
    skugga(x, 1, 38); box(x, 7, 6, 31, 4, 8, '#547696', 1, '#6c90b0'); springa(x, 11, 13, 14, '#86a8c8'); for (let i = 0; i < 4; i++) R(x, 28 + i * 2, 12, 1, 4, '#34506c'); box(x, 2, 16, 35, 4, 5, '#46688a', 1, '#ece2d0'); ratt(x, 26, 20, '#ece2d0'); ratt(x, 31, 20, '#ece2d0'); springa(x, 6, 21, 8); P(x, 17, 21, '#ffd068');
  },
  'konsol-hybrid'(x) {   // lavendelfärgad skärm med grepp som böjer sig ner till runda handtag
    skugga(x, 1, 38); const r = ramp('#b2a4e6'); for (let j = 0; j < 21; j++) { const u = j < 5 ? 0 : Math.min(5, Math.round((j - 5) * 0.45)), e = j === 0 || j === 20 ? 2 : j === 1 || j === 19 ? 1 : 0, a = 7 - u + e, b = j < 14 ? 12 : 12 - Math.round((j - 14) * 0.6) - e; const f = j === 0 ? r.ljus : j < 3 ? r.hi : j > 17 ? r.dk : j > 14 ? r.lo : r.base; R(x, a, 4 + j, b - a, 1, f); R(x, 40 - b, 4 + j, b - a, 1, f); if (j > 1 && j < 17) { P(x, a, 4 + j, r.ljus); P(x, 39 - a, 4 + j, r.lo); } }
    R(x, 10, 3, 20, 16, r.base); R(x, 10, 3, 20, 1, r.ljus); R(x, 10, 18, 20, 1, r.dk); skarm(x, 11, 4, 18, 14, 'kulle'); klot(x, 8.5, 10.5, 2, 2, '#3a3450'); klot(x, 31.5, 16.5, 2, 2, '#3a3450'); kryss(x, 5, 15); P(x, 31, 7, '#ffffff'); P(x, 33, 9, '#ffffff'); P(x, 31, 11, '#ffffff');
  },
  'konsol-kvest'(x) {   // runda glasögon i korall och sand med pannband
    skugga(x, 5, 30); const b = ramp('#dccdb8'); for (let i = -13; i <= 13; i++) { const h = Math.round(8 * Math.sqrt(1 - (i / 13.5) ** 2)); R(x, 20 + i, 12 - h, 1, 3, i < -4 ? b.hi : i < 6 ? b.base : b.lo); P(x, 20 + i, 12 - h, b.ljus); }
    R(x, 15, 13, 10, 7, b.base); R(x, 15, 13, 10, 1, b.ljus); R(x, 15, 19, 10, 1, b.dk); for (const X of [11, 29]) { klot(x, X, 16.5, 8, 7.6, '#e8794c'); klot(x, X, 16.5, 6, 5.6, '#2a2440', false); R(x, X - 4, 13, 4, 1, '#8a90d8'); R(x, X - 4, 14, 2, 1, '#6a68b8'); R(x, X + 1, 20, 3, 1, '#a04a88'); } P(x, 20, 16, '#3a3450'); P(x, 20, 15, '#8ae0ff');
  },
  'konsol-seriex'(x) {   // skifferblått tält med kopparlister och ljus list
    skugga(x, 1, 38); const r = ramp('#7088ac'), k = ramp('#d8844c'); for (let j = 0; j < 19; j++) { const v = 9 - Math.round(j * 0.3), h = 34 + Math.round(j * 0.15); R(x, v, 5 + j, h - v, 1, j === 0 ? k.ljus : j < 4 ? r.hi : j > 16 ? r.lo : r.base); const g = Math.round(j * 0.28) + 1; R(x, v - g, 5 + j, g, 1, r.dk); P(x, v, 5 + j, k.base); P(x, h, 5 + j, k.lo); } R(x, 14, 5, 13, 1, '#5a3424'); R(x, 11, 14, 22, 1, k.base); R(x, 11, 13, 22, 1, k.ljus); klot(x, 14.5, 9.5, 2, 2, '#dce4f4'); ratt(x, 30, 17, '#d8844c'); R(x, 5, 23, 31, 1, '#dceeff'); springa(x, 19, 19, 6);
  },
  'konsol-torn20'(x) {   // mossgrön låda med kylpaket av kopparfenor
    skugga(x, 1, 38); box(x, 1, 9, 24, 7, 9, '#4c6440', 1, '#607a50'); for (let j = 0; j < 3; j++) for (let i = 0; i < 7; i++) P(x, 5 + i * 2 + (j % 2), 11 + j * 2, '#2e3e26'); const k = ramp('#c47848'); R(x, 21, 9, 17, 15, '#3a2a22'); for (let i = 0; i < 9; i++) { R(x, 21 + i * 2, 8, 1, 16, i < 3 ? k.hi : i < 7 ? k.base : k.lo); P(x, 21 + i * 2, 8, k.ljus); P(x, 21 + i * 2, 23, k.dk); } springa(x, 5, 18, 13); R(x, 4, 21, 15, 1, '#ffb450'); R(x, 4, 22, 15, 1, '#b8641c'); P(x, 3, 18, '#f0b080');
  },
  'konsol-angdack'(x) {   // skiffergrå fältkonsol med orange stötdämpare i hörnen
    skugga(x, 1, 38); const r = ramp('#5a6880'); for (let j = 0; j < 21; j++) { const s = j < 4 ? 4 - j : j > 16 ? j - 16 : 0; R(x, 2 + s, 4 + j, 36 - 2 * s, 1, j === 0 ? r.ljus : j < 3 ? r.hi : j > 18 ? r.dk : r.base); } const o = ramp('#f08a3a'); for (const [X, Y, a] of [[1, 3, 0], [32, 3, 0], [1, 20, 1], [32, 20, 1]]) { R(x, X, Y, 7, 5, o.base); R(x, X, Y, 7, 1, o.ljus); R(x, X, Y + 4, 7, 1, o.dk); R(x, X + 2, Y + 2, 1, 2, o.dk); R(x, X + 4, Y + 2, 1, 2, o.dk); }
    skarm(x, 10, 6, 20, 14, 'natt'); kryss(x, 5, 10); klot(x, 6, 17, 2, 2, '#2c3244'); klot(x, 34, 12, 2, 2, '#2c3244'); P(x, 34, 16, '#f0f0f4'); P(x, 32, 17, '#f0f0f4'); R(x, 12, 22, 5, 1, '#2c3244'); P(x, 24, 22, '#ffb84a');
  },
  'konsol-svitsch2'(x) {   // plommonfärgad skärm mellan två elfenbensvita pelare
    skugga(x, 1, 38); R(x, 7, 5, 26, 17, '#553c5c'); R(x, 7, 5, 26, 1, '#8a6a92'); R(x, 7, 21, 26, 1, '#2e1e34'); skarm(x, 9, 6, 22, 14, 'kulle'); for (const X of [1, 32]) { cyl(x, X, 3, 7, 12, '#e6dcc8'); R(x, X + 1, 2, 5, 1, '#d8ae60'); R(x, X, 14, 7, 1, '#d8ae60'); cyl(x, X, 15, 7, 10, '#5e4068'); R(x, X + 2, 16, 1, 8, '#3a2442'); R(x, X + 4, 16, 1, 8, '#3a2442'); klot(x, X + 3.5, 6.5, 2, 2, '#3a2442'); } kryss(x, 3, 10, '#7a4e84'); P(x, 34, 10, '#7a4e84'); P(x, 36, 11, '#7a4e84'); P(x, 34, 12, '#7a4e84');
  },
  'konsol-nasta'(x) {   // låg grafitkil med frostat lila glas, ljuslinje under
    skugga(x, 1, 38); R(x, 5, 24, 30, 1, '#a486ff'); R(x, 7, 25, 26, 1, 'rgba(164,134,255,0.45)'); const g = ramp('#3e3a4c'), l = ramp('#8a76c8'); for (let j = 0; j < 12; j++) { const s = Math.round((11 - j) * 0.45); R(x, 2 + s, 8 + j, 36 - 2 * s, 1, j === 0 ? g.ljus : g.base); P(x, 2 + s, 8 + j, g.hi); if (j > 1 && j < 11) R(x, 6 + s, 8 + j, 28 - 2 * s, 1, j < 4 ? l.hi : j < 8 ? l.base : l.lo); } R(x, 11, 10, 8, 1, '#e4dcff'); R(x, 10, 11, 4, 1, '#c8bcf4'); R(x, 2, 20, 36, 3, g.lo); R(x, 2, 20, 36, 1, g.hi); R(x, 2, 22, 36, 1, g.dk); springa(x, 8, 21, 14); klot(x, 33, 7.5, 2.4, 1.6, '#e4dcff');
  },
  // ---------- kapitel 2 ----------
  'konsol-lykta'(x) {   // papperslykta med mässingsringar mellan valnötslock
    skugga(x, 5, 32); R(x, 13, 1, 10, 1, '#d8ae60'); R(x, 12, 2, 1, 3, '#d8ae60'); R(x, 23, 2, 1, 3, '#a87c38'); const r = ramp('#f0dcae'); for (let j = 0; j < 17; j++) { const w = Math.round(13 * Math.sqrt(1 - ((j - 8) / 11) ** 2)); for (let i = -w; i < w; i++) { const u = i / w; P(x, 18 + i, 6 + j, j % 4 === 3 ? (u < 0.3 ? '#d8ae60' : '#a87c38') : u < -0.75 ? r.base : u < 0.25 ? (Math.abs(j - 8) < 6 ? '#fffbe2' : r.ljus) : u < 0.65 ? r.hi : r.lo); } }
    box(x, 11, 4, 14, 1, 2, '#7a4a30', 1); box(x, 9, 22, 18, 1, 3, '#7a4a30', 1); springa(x, 13, 23, 7); P(x, 23, 23, '#ffb84a'); klot(x, 34, 22.5, 4.6, 2.6, '#f0ead8'); P(x, 32, 22, '#8a3a2a'); P(x, 36, 22, '#8a3a2a'); P(x, 34, 21, '#8a3a2a');
  },
  'konsol-bok'(x) {   // uppslagen bok med två skärmar, röd pärm och mässingshörn
    skugga(x, 1, 38); R(x, 1, 3, 38, 22, '#b43838'); R(x, 1, 3, 38, 1, '#e87a6a'); R(x, 1, 24, 38, 1, '#6a1a24'); for (const X of [3, 21]) { const r = ramp('#ece2cc'); R(x, X, 4, 16, 19, r.base); R(x, X, 4, 16, 1, '#fffaec'); R(x, X + 15, 5, 1, 18, r.lo); R(x, X, 22, 16, 1, r.dk); } R(x, 19, 3, 2, 22, '#7e2230'); R(x, 19, 3, 1, 22, '#c85050'); skarm(x, 5, 6, 12, 11, 'natt'); skarm(x, 23, 6, 12, 11, 'hav'); kryss(x, 8, 18, '#6a3a2a'); P(x, 28, 18, '#6a3a2a'); P(x, 30, 19, '#6a3a2a'); P(x, 28, 20, '#6a3a2a'); P(x, 26, 19, '#6a3a2a'); for (const [a, b] of [[1, 3], [37, 3], [1, 23], [37, 23]]) R(x, a, b, 2, 2, '#e0b45c');
  },
  'konsol-bord'(x) {   // holobord i valnöt, en liten ö svävar över glaset
    skugga(x, 4, 32); for (const X of [8, 30]) { R(x, X, 20, 2, 6, '#8a5a3a'); R(x, X, 20, 1, 6, '#b07a50'); } puck(x, 20, 17, 18, 4, 3, '#7e4c30', '#a06844'); oval(x, 20, 17, 14, 3, '#5ae8dc'); oval(x, 20, 17, 13, 2, '#1c2c40'); for (let j = 0; j < 7; j++) R(x, 12 - Math.round(j * 0.2) + j, 9 + j, 16 - 2 * j + Math.round(j * 0.4), 1, 'rgba(120,240,230,0.28)');
    oval(x, 20, 10, 8, 2, '#7ade8a'); R(x, 13, 11, 15, 1, '#4ab06a'); R(x, 15, 12, 11, 1, '#9a6a4a'); R(x, 17, 13, 7, 1, '#74482f'); for (const [X, h] of [[14, 5], [17, 7]]) for (let j = 0; j < h; j++) R(x, X - Math.floor(j / 2.4) + 0, 10 - h + j, 1 + 2 * Math.floor(j / 2.4), 1, j % 3 === 2 ? '#1e7a4a' : '#38a860'); R(x, 21, 6, 5, 4, '#fff2dc'); R(x, 20, 4, 7, 1, '#e8684a'); R(x, 21, 3, 5, 1, '#ffa07a'); R(x, 20, 5, 7, 1, '#b84434'); R(x, 23, 8, 1, 2, '#6a4230'); P(x, 6, 18, '#ff8a6a'); P(x, 34, 18, '#ffe07a');
  },
  'konsol-kupol'(x) {   // glaskupol med en planet på plommonfärgad sockel
    skugga(x, 3, 34); for (let j = 0; j < 18; j++) { const w = Math.round(14 * Math.sqrt(1 - ((17 - j) / 18) ** 2)); R(x, 20 - w, 2 + j, 2 * w, 1, j < 9 ? '#33386a' : '#434a82'); P(x, 20 - w, 2 + j, '#a8c8f4'); P(x, 19 + w, 2 + j, '#6a80b8'); } R(x, 16, 2, 8, 1, '#d4e8ff'); klot(x, 20, 11, 5.6, 5.6, '#ec8a54'); R(x, 12, 12, 17, 1, '#ffe2b4'); R(x, 12, 13, 3, 1, '#c8a078'); R(x, 26, 11, 3, 1, '#c8a078'); klot(x, 28, 7, 1.6, 1.6, '#e8f0ff'); R(x, 10, 7, 1, 5, '#e8f4ff'); R(x, 11, 5, 1, 3, '#ffffff'); P(x, 15, 5, '#ffffff'); P(x, 24, 17, '#ffffff'); P(x, 13, 16, '#c8d8ff');
    puck(x, 20, 20, 16, 1, 4, '#5e2c5c', '#e0b45c'); springa(x, 14, 23, 12); P(x, 29, 22, '#ffb84a');
  },
  'konsol-ring'(x) {   // pannring med valnötshuv på fot, ljusrand
    skugga(x, 4, 32); cyl(x, 18, 16, 4, 7, '#a86c44'); puck(x, 20, 23, 9, 1, 2, '#8a5434'); for (let j = 0; j < 11; j++) { const w = Math.round(10 * Math.sqrt(1 - (Math.max(0, 6 - j) / 7.4) ** 2)), r = ramp('#8a5a3c'); R(x, 20 - w, 2 + j, 2 * w, 1, j === 0 ? r.ljus : j < 3 ? r.hi : r.base); R(x, 20 + Math.round(w * 0.5), 2 + j, Math.round(w * 0.5), 1, r.lo); }
    const r = ramp('#eae4dc'); for (let i = -17; i <= 17; i++) { const b = Math.round(5 * Math.sqrt(1 - (i / 17.5) ** 2)); R(x, 20 + i, 8 + b, 1, 4, i < -8 ? r.hi : i < 6 ? r.base : r.lo); P(x, 20 + i, 8 + b, r.ljus); if (Math.abs(i) < 14) { R(x, 20 + i, 9 + b, 1, 2, i < 2 ? '#7ae8ff' : '#3cb4e8'); } } R(x, 2, 8, 3, 4, '#3a3450'); R(x, 35, 8, 3, 4, '#3a3450'); P(x, 3, 9, '#ffd060'); klot(x, 32, 23.5, 2.6, 2.6, '#eae4dc'); klot(x, 37, 23.5, 2.6, 2.6, '#eae4dc'); P(x, 31, 23, '#3a3450'); P(x, 36, 23, '#3a3450');
  },
  'konsol-kristall'(x) {   // tre ametistkristaller på mörk stenplatta
    skugga(x, 2, 36); puck(x, 19, 21, 16, 2, 3, '#4a4660', '#5e5a78'); const r = ramp('#9a62e4'); for (const [X, w, y0, h] of [[7, 5, 9, 13], [15, 8, 1, 20], [25, 6, 6, 16]]) { const m = X + w / 2; for (let j = 0; j < h; j++) { const v = Math.min(w / 2, 0.7 + j * 0.8); for (let i = Math.floor(m - v); i < m + v; i++) { const u = (i - X) / w; P(x, i, y0 + j, u < 0.2 ? r.hi : u < 0.45 ? '#dcb8ff' : u < 0.75 ? r.base : r.dk); } } P(x, Math.floor(m), y0, '#ffffff'); R(x, Math.floor(m) - 1, y0 + 5, 1, h - 7, '#f4e6ff'); } for (const [X, h] of [[12, 6], [22, 5]]) { R(x, X, 21 - h, 3, h, r.base); R(x, X, 21 - h, 1, h, '#e8ccff'); R(x, X + 2, 21 - h, 1, h, r.dk); P(x, X + 1, 20 - h, '#e8ccff'); }
    springa(x, 13, 24, 10, '#d0a8ff'); klot(x, 36, 23, 3.4, 2.2, '#5e5a78'); P(x, 35, 22, '#d0a8ff'); P(x, 37, 22, '#d0a8ff');
  },
  'konsol-snacka'(x) {   // snäckskal i pärlemor på havsgrönt fat, korallrött ljus i öppningen
    skugga(x, 4, 32); puck(x, 20, 22, 15, 1, 3, '#3c7078', '#64a0a4'); klot(x, 17, 12, 11.4, 10.6, '#e6c8ba'); const s = '#b08c84', l = '#fff4ea'; let f = null; for (let a = 0; a < 90; a++) { const v = a * 0.17 + 0.4, q = 9.6 * Math.exp(-a * 0.026), X = Math.round(16.5 + Math.cos(v) * q), Y = Math.round(12 + Math.sin(v) * q * 0.92); if (f === X * 99 + Y) continue; f = X * 99 + Y; P(x, X, Y, s); P(x, X - 1, Y - 1, l); }
    klot(x, 29, 16, 5, 6.4, '#d8ae60'); klot(x, 29, 16, 3.8, 5.2, '#f07a68', false); R(x, 28, 13, 2, 4, '#ffd0b4'); for (const [a, b] of [[8, 4], [15, 1], [24, 4], [6, 16]]) { P(x, a, b, '#e0b45c'); P(x, a, b - 1, '#ffe2a0'); } P(x, 12, 5, '#ffffff'); P(x, 11, 6, '#ffffff');
  },
};
export const konsolBild = (modell) => figur('konsol2d:' + modell, 40, 28, ART[modell] || ART['konsol-ataro']);
