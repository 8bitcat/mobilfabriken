// Pixelmålare för butiksgolvet: färgverktyg, en ImageData-baserad penna med
// alfablandning och dithering, samt två pixeltypsnitt (3×5 och 5×7).

export const hex = (s, fb = 0x888888) => (typeof s === 'string' && /^#[0-9a-f]{6}$/i.test(s) ? parseInt(s.slice(1), 16) : fb);
export const css = (c) => '#' + (c & 0xffffff).toString(16).padStart(6, '0');
export function mul(c, f) {
  const r = Math.min(255, ((c >> 16) & 255) * f) | 0, g = Math.min(255, ((c >> 8) & 255) * f) | 0, b = Math.min(255, (c & 255) * f) | 0;
  return (r << 16) | (g << 8) | b;
}
export function mix(a, b, t) {
  t = Math.max(0, Math.min(1, t));
  const ar = (a >> 16) & 255, ag = (a >> 8) & 255, ab = a & 255;
  return (((ar + (((b >> 16) & 255) - ar) * t) | 0) << 16) | (((ag + (((b >> 8) & 255) - ag) * t) | 0) << 8) | ((ab + ((b & 255) - ab) * t) | 0);
}
export function hsl(h, s, l) {
  h = ((h % 360) + 360) % 360;
  const a = s * Math.min(l, 1 - l);
  const f = (n) => { const k = (n + h / 30) % 12; return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); };
  return ((f(0) * 255 | 0) << 16) | ((f(8) * 255 | 0) << 8) | (f(4) * 255 | 0);
}
export function hash(x, y, s = 0) {
  let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
export const bayer = (x, y) => (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

export class Pix {
  constructor(w, h, ox = 0, oy = 0) {
    this.w = w; this.h = h; this.ox = ox; this.oy = oy;
    this.canvas = document.createElement('canvas');
    this.canvas.width = w; this.canvas.height = h;
    this.ctx = this.canvas.getContext('2d');
    this.img = this.ctx.createImageData(w, h);
    this.d = this.img.data;
    this.cl = null;
  }
  clip(x0, y0, x1, y1) { this.cl = x0 === undefined ? null : [x0, y0, x1, y1]; }
  px(x, y, c, a = 1) {
    x = Math.floor(x); y = Math.floor(y);
    const cl = this.cl;
    if (cl && (x < cl[0] || y < cl[1] || x >= cl[2] || y >= cl[3])) return;
    x -= this.ox; y -= this.oy;
    if (x < 0 || y < 0 || x >= this.w || y >= this.h || a <= 0) return;
    const d = this.d, i = (y * this.w + x) * 4;
    const r = (c >> 16) & 255, g = (c >> 8) & 255, b = c & 255;
    if (a >= 1 || d[i + 3] === 0) {
      d[i] = r; d[i + 1] = g; d[i + 2] = b; d[i + 3] = a >= 1 ? 255 : a * 255;
      return;
    }
    const da = d[i + 3] / 255, oa = a + da * (1 - a), k = da * (1 - a);
    d[i] = (r * a + d[i] * k) / oa; d[i + 1] = (g * a + d[i + 1] * k) / oa; d[i + 2] = (b * a + d[i + 2] * k) / oa;
    d[i + 3] = oa * 255;
  }
  get(x, y) {
    x = Math.floor(x) - this.ox; y = Math.floor(y) - this.oy;
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return 0;
    const i = (y * this.w + x) * 4, d = this.d;
    return (d[i] << 16) | (d[i + 1] << 8) | d[i + 2];
  }
  rect(x, y, w, h, c, a = 1) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.px(x + i, y + j, c, a); }
  hl(x, y, w, c, a = 1) { this.rect(x, y, w, 1, c, a); }
  vl(x, y, h, c, a = 1) { this.rect(x, y, 1, h, c, a); }
  box(x, y, w, h, c, a = 1) { this.hl(x, y, w, c, a); this.hl(x, y + h - 1, w, c, a); this.vl(x, y + 1, h - 2, c, a); this.vl(x + w - 1, y + 1, h - 2, c, a); }
  // bevel: ljus kant uppe/vänster, mörk nere/höger
  bevel(x, y, w, h, hi, lo) { this.hl(x, y, w, hi); this.vl(x, y + 1, h - 1, hi); this.hl(x + 1, y + h - 1, w - 1, lo); this.vl(x + w - 1, y + 1, h - 2, lo); }
  erase(x, y, w, h) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const xx = x + i - this.ox, yy = y + j - this.oy;
      if (xx < 0 || yy < 0 || xx >= this.w || yy >= this.h) continue;
      this.d[(yy * this.w + xx) * 4 + 3] = 0;
    }
  }
  // multiplicera befintliga färger (skuggor)
  darken(x, y, w, h, f) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const xx = Math.floor(x + i) - this.ox, yy = Math.floor(y + j) - this.oy;
      if (xx < 0 || yy < 0 || xx >= this.w || yy >= this.h) continue;
      const k = (yy * this.w + xx) * 4, d = this.d;
      d[k] *= f; d[k + 1] *= f; d[k + 2] *= f;
    }
  }
  // dithrad rektangel: pixel sätts där bayer < nivå
  dith(x, y, w, h, c, level, a = 1) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (bayer(x + i, y + j) < level) this.px(x + i, y + j, c, a);
  }
  // mjuk ellips (ljus eller skugga) med kvantiserad, dithrad avtoning
  ell(cx, cy, rx, ry, c, amax, steps = 5) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
      const t = Math.hypot((x + 0.5 - cx) / rx, (y + 0.5 - cy) / ry);
      if (t >= 1) continue;
      const v = (1 - t) * steps + bayer(x, y) - 0.5;
      const q = Math.max(0, Math.min(steps, Math.round(v))) / steps;
      if (q > 0) this.px(x, y, c, amax * q);
    }
  }
  line(x0, y0, x1, y1, c, a = 1) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      this.px(x0, y0, c, a);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  flush() { this.ctx.putImageData(this.img, 0, 0); return this.canvas; }
}

// ---------- Typsnitt ----------
// Glyfer: rader uppifrån, '#' = tänd. Rader före versalhöjden (prickar/ring) anges med 'up'.
const g = (rows, up = []) => ({ rows, up, w: rows[0].length });

export const SMALL = {
  h: 5,
  A: g(['.#.', '#.#', '###', '#.#', '#.#']), B: g(['##.', '#.#', '##.', '#.#', '##.']), C: g(['.##', '#..', '#..', '#..', '.##']),
  D: g(['##.', '#.#', '#.#', '#.#', '##.']), E: g(['###', '#..', '##.', '#..', '###']), F: g(['###', '#..', '##.', '#..', '#..']),
  G: g(['.##', '#..', '#.#', '#.#', '.##']), H: g(['#.#', '#.#', '###', '#.#', '#.#']), I: g(['###', '.#.', '.#.', '.#.', '###']),
  J: g(['..#', '..#', '..#', '#.#', '.#.']), K: g(['#.#', '#.#', '##.', '#.#', '#.#']), L: g(['#..', '#..', '#..', '#..', '###']),
  M: g(['#...#', '##.##', '#.#.#', '#...#', '#...#']), N: g(['#..#', '##.#', '#.##', '#..#', '#..#']), O: g(['.#.', '#.#', '#.#', '#.#', '.#.']),
  P: g(['##.', '#.#', '##.', '#..', '#..']), Q: g(['.#.', '#.#', '#.#', '##.', '.##']), R: g(['##.', '#.#', '##.', '#.#', '#.#']),
  S: g(['.##', '#..', '.#.', '..#', '##.']), T: g(['###', '.#.', '.#.', '.#.', '.#.']), U: g(['#.#', '#.#', '#.#', '#.#', '###']),
  V: g(['#.#', '#.#', '#.#', '#.#', '.#.']), W: g(['#...#', '#...#', '#.#.#', '##.##', '#...#']), X: g(['#.#', '#.#', '.#.', '#.#', '#.#']),
  Y: g(['#.#', '#.#', '.#.', '.#.', '.#.']), Z: g(['###', '..#', '.#.', '#..', '###']),
  'É': g(['###', '#..', '##.', '#..', '###'], ['..#']), 'Å': g(['.#.', '#.#', '###', '#.#', '#.#'], ['.#.']), 'Ä': g(['.#.', '#.#', '###', '#.#', '#.#'], ['#.#']), 'Ö': g(['.#.', '#.#', '#.#', '#.#', '.#.'], ['#.#']),
  0: g(['###', '#.#', '#.#', '#.#', '###']), 1: g(['.#.', '##.', '.#.', '.#.', '###']), 2: g(['##.', '..#', '.#.', '#..', '###']),
  3: g(['##.', '..#', '.#.', '..#', '##.']), 4: g(['#.#', '#.#', '###', '..#', '..#']), 5: g(['###', '#..', '##.', '..#', '##.']),
  6: g(['.##', '#..', '###', '#.#', '###']), 7: g(['###', '..#', '.#.', '.#.', '.#.']), 8: g(['###', '#.#', '###', '#.#', '###']),
  9: g(['###', '#.#', '###', '..#', '##.']),
  ' ': g(['..', '..', '..', '..', '..']), '-': g(['...', '...', '###', '...', '...']), '+': g(['...', '.#.', '###', '.#.', '...']),
  '!': g(['#', '#', '#', '.', '#']), '.': g(['.', '.', '.', '.', '#']), ':': g(['.', '#', '.', '#', '.']), ',': g(['..', '..', '..', '..', '.#', '#.']),  // svansen under baslinjen skiljer kommat från punkten
  '?': g(['##.', '..#', '.#.', '...', '.#.']), '/': g(['..#', '..#', '.#.', '#..', '#..']), '×': g(['...', '#.#', '.#.', '#.#', '...']),
  '%': g(['#.#', '..#', '.#.', '#..', '#.#']), "'": g(['#', '#', '.', '.', '.']), '=': g(['...', '###', '...', '###', '...']),
  '&': g(['.#...', '#.#..', '.#...', '#.#.#', '.#.#.']),
  // tillägg för stilprovet: skiljepunkt, parenteser, brädgård, citat, ellips
  '·': g(['.', '.', '#', '.', '.']), '(': g(['.#', '#.', '#.', '#.', '.#']), ')': g(['#.', '.#', '.#', '.#', '#.']),
  '#': g(['.#.#.', '#####', '.#.#.', '#####', '.#.#.']), '"': g(['#.#', '#.#', '...', '...', '...']), '…': g(['.....', '.....', '.....', '.....', '#.#.#']),
  '~': g(['....', '.#.#', '#.#.', '....', '....']), '★': g(['..#..', '#####', '.###.', '##.##', '#...#']), '<': g(['..#', '.#.', '#..', '.#.', '..#']), '>': g(['#..', '.#.', '..#', '.#.', '#..']), '*': g(['...', '#.#', '.#.', '#.#', '...']), '_': g(['...', '...', '...', '...', '###']),
  // dollartecknet (engelskan visar pengar i dollar, 2026-11-24): S med streck ovanför och under
  '$': g(['.##', '#..', '.#.', '..#', '##.', '.#.'], ['.#.']),
};

export const BIG = {
  h: 7,
  A: g(['.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#']), B: g(['####.', '#...#', '#...#', '####.', '#...#', '#...#', '####.']),
  C: g(['.###.', '#...#', '#....', '#....', '#....', '#...#', '.###.']), D: g(['####.', '#...#', '#...#', '#...#', '#...#', '#...#', '####.']),
  E: g(['#####', '#....', '#....', '####.', '#....', '#....', '#####']), F: g(['#####', '#....', '#....', '####.', '#....', '#....', '#....']),
  G: g(['.###.', '#...#', '#....', '#.###', '#...#', '#...#', '.####']), H: g(['#...#', '#...#', '#...#', '#####', '#...#', '#...#', '#...#']),
  I: g(['###', '.#.', '.#.', '.#.', '.#.', '.#.', '###']), J: g(['..###', '...#.', '...#.', '...#.', '#..#.', '#..#.', '.##..']),
  K: g(['#...#', '#..#.', '#.#..', '##...', '#.#..', '#..#.', '#...#']), L: g(['#....', '#....', '#....', '#....', '#....', '#....', '#####']),
  M: g(['#...#', '##.##', '#.#.#', '#.#.#', '#...#', '#...#', '#...#']), N: g(['#...#', '##..#', '#.#.#', '#..##', '#...#', '#...#', '#...#']),
  O: g(['.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.']), P: g(['####.', '#...#', '#...#', '####.', '#....', '#....', '#....']),
  Q: g(['.###.', '#...#', '#...#', '#...#', '#.#.#', '#..#.', '.##.#']), R: g(['####.', '#...#', '#...#', '####.', '#.#..', '#..#.', '#...#']),
  S: g(['.####', '#....', '#....', '.###.', '....#', '....#', '####.']), T: g(['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '..#..']),
  U: g(['#...#', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.']), V: g(['#...#', '#...#', '#...#', '#...#', '#...#', '.#.#.', '..#..']),
  W: g(['#...#', '#...#', '#...#', '#.#.#', '#.#.#', '##.##', '#...#']), X: g(['#...#', '#...#', '.#.#.', '..#..', '.#.#.', '#...#', '#...#']),
  Y: g(['#...#', '#...#', '.#.#.', '..#..', '..#..', '..#..', '..#..']), Z: g(['#####', '....#', '...#.', '..#..', '.#...', '#....', '#####']),
  'É': g(['#####', '#....', '#....', '####.', '#....', '#....', '#####'], ['...#.', '..#..']),
  'Å': g(['..#..', '.#.#.', '#...#', '#####', '#...#', '#...#', '#...#'], ['..#..', '.#.#.']),
  'Ä': g(['.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'], ['.#.#.', '.....']),
  'Ö': g(['.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'], ['.#.#.', '.....']),
  0: g(['.###.', '#...#', '#..##', '#.#.#', '##..#', '#...#', '.###.']), 1: g(['..#..', '.##..', '..#..', '..#..', '..#..', '..#..', '.###.']),
  2: g(['.###.', '#...#', '....#', '...#.', '..#..', '.#...', '#####']), 3: g(['####.', '....#', '....#', '.###.', '....#', '....#', '####.']),
  4: g(['...#.', '..##.', '.#.#.', '#..#.', '#####', '...#.', '...#.']), 5: g(['#####', '#....', '####.', '....#', '....#', '#...#', '.###.']),
  6: g(['.###.', '#....', '#....', '####.', '#...#', '#...#', '.###.']), 7: g(['#####', '....#', '...#.', '..#..', '.#...', '.#...', '.#...']),
  8: g(['.###.', '#...#', '#...#', '.###.', '#...#', '#...#', '.###.']), 9: g(['.###.', '#...#', '#...#', '.####', '....#', '....#', '.###.']),
  ' ': g(['...', '...', '...', '...', '...', '...', '...']), '-': g(['....', '....', '....', '####', '....', '....', '....']),
  '!': g(['#', '#', '#', '#', '#', '.', '#']), '.': g(['.', '.', '.', '.', '.', '.', '#']), ':': g(['.', '.', '#', '.', '.', '#', '.']),
  '?': g(['.###.', '#...#', '....#', '...#.', '..#..', '.....', '..#..']), '+': g(['.....', '..#..', '..#..', '#####', '..#..', '..#..', '.....']),
  '/': g(['....#', '...#.', '...#.', '..#..', '.#...', '.#...', '#....']), '%': g(['##..#', '##.#.', '...#.', '..#..', '.#...', '.#.##', '#..##']),
  "'": g(['#', '#', '.', '.', '.', '.', '.']), ',': g(['..', '..', '..', '..', '..', '..', '##', '.#', '#.']), '=': g(['.....', '.....', '#####', '.....', '#####', '.....', '.....']),
  '&': g(['.##..', '#..#.', '.##..', '.#...', '#.#.#', '#..#.', '.##.#']),
  // tillägg för stilprovet: skiljepunkt, parenteser, brädgård, citat, gångertecken, ellips
  '·': g(['..', '..', '..', '##', '##', '..', '..']), '(': g(['..#', '.#.', '#..', '#..', '#..', '.#.', '..#']), ')': g(['#..', '.#.', '..#', '..#', '..#', '.#.', '#..']),
  '#': g(['.#.#.', '.#.#.', '#####', '.#.#.', '#####', '.#.#.', '.#.#.']), '"': g(['#.#', '#.#', '#.#', '...', '...', '...', '...']),
  '×': g(['.....', '#...#', '.#.#.', '..#..', '.#.#.', '#...#', '.....']), '…': g(['.....', '.....', '.....', '.....', '.....', '.....', '#.#.#']),
  '~': g(['.....', '.....', '.##.#', '#..#.', '.....', '.....', '.....']), '★': g(['..#..', '..#..', '#####', '.###.', '.###.', '##.##', '#...#']),
  '$': g(['.####', '#.#..', '#.#..', '.###.', '..#.#', '..#.#', '####.', '..#..'], ['..#..']),
};

// ---------- Fler språk (2026-12-02, Carl: "alla språken som Pixelcity plus arabiska") ----------
// Egna glyfer för bokstäver som inte är en bas + accent, och tecken som valutorna behöver.
Object.assign(SMALL, {
  'Æ': g(['.###', '#.#.', '####', '#.#.', '#.##']), 'Ø': g(['.##.', '#.##', '##.#', '#..#', '.##.']),
  'Ł': g(['#..', '#..', '##.', '#..', '###']), 'Đ': g(['##.', '#.#', '###', '#.#', '##.']), 'Œ': g(['.###', '#.#.', '#.##', '#.#.', '.###']),
  '€': g(['..##', '.#..', '###.', '.#..', '..##']), '¡': g(['#', '.', '#', '#', '#']), '¿': g(['.#.', '...', '.#.', '#..', '.##']),
});
Object.assign(BIG, {
  'Æ': g(['.####', '#.#..', '#.#..', '#####', '#.#..', '#.#..', '#.###']), 'Ø': g(['.###.', '#..##', '#.#.#', '#.#.#', '#.#.#', '##..#', '.###.']),
  'Ł': g(['#....', '#....', '#.#..', '##...', '#....', '#....', '#####']), 'Đ': g(['####.', '#...#', '#...#', '###.#', '#...#', '#...#', '####.']),
  'Œ': g(['.####', '#.#..', '#.#..', '#.###', '#.#..', '#.#..', '.####']), '€': g(['..###', '.#...', '####.', '.#...', '####.', '.#...', '..###']),
  '¡': g(['#', '.', '#', '#', '#', '#', '#']), '¿': g(['..#..', '.....', '..#..', '.#...', '#....', '#...#', '.###.']),
});
// Accenterna ritas av grundbokstaven + accenttecknen (Unicode NFD): Ą Ć Ę Ń Ś Ź Ż, Ğ İ Ş, À Â Ã Ç Ê Í Õ Ú Ñ Ü …
// och vietnamesiskans dubbla tecken (Ấ Ầ Ẩ Ẫ Ậ, Ơ Ư …). Tecken ovanför staplas uppåt, under hamnar under baslinjen.
// mark(w, stor) → rader för en glyf som är w bred; stor = BIG (7 hög), annars SMALL.
const rad = (w, ...pos) => Array.from({ length: w }, (_, i) => (pos.includes(i) ? '#' : '.')).join('');
const OVER = {
  '́': (w, c, s) => (s ? [rad(w, c + 1), rad(w, c)] : [rad(w, Math.min(w - 1, c + 1))]),                  // akut
  '̀': (w, c, s) => (s ? [rad(w, c - 1), rad(w, c)] : [rad(w, Math.max(0, c - 1))]),                      // grav
  '̂': (w, c) => [rad(w, c), rad(w, c - 1, c + 1)],                                                       // cirkumflex
  '̌': (w, c) => [rad(w, c - 1, c + 1), rad(w, c)],                                                       // hake
  '̆': (w, c) => [rad(w, c - 1, c + 1), rad(w, c)],                                                       // breve (Ğ Ă)
  '̃': (w, c) => [rad(w, c, c + 1), rad(w, c - 1, c)],                                                     // tilde
  '̈': (w, c, s) => (s ? [rad(w, c - 1, c + 1), rad(w)] : [rad(w, 0, w - 1)]),                            // trema
  '̊': (w, c, s) => (s ? [rad(w, c), rad(w, c - 1, c + 1)] : [rad(w, c)]),                                 // ring
  '̇': (w, c) => [rad(w, c)],                                                                              // prick (Ż İ)
  '̉': (w, c) => [rad(w, c - 1, c), rad(w, c)],                                                            // krok (vietnamesiska)
  '̋': (w, c) => [rad(w, c, c + 2)],                                                                       // dubbel akut
};
const UNDER = { '̧': (w, c) => [rad(w, c)], '̨': (w, c) => [rad(w, Math.min(w - 1, c + 1))], '̣': (w, c) => [rad(w, c)], '̦': (w, c) => [rad(w, c)] };
const SAMMANSATT = new WeakMap();
function sammansatt(F, ch) {
  let cache = SAMMANSATT.get(F); if (!cache) SAMMANSATT.set(F, (cache = new Map()));
  if (cache.has(ch)) return cache.get(ch);
  const [bas, ...marks] = ch.normalize('NFD');
  let B = marks.length ? F[bas] : null, G = null;
  if (B) {
    let rows = [...B.rows], up = [...B.up], w = B.w;
    const stor = F.h > 5, c = Math.floor(w / 2);
    // vietnamesiskans hatt + tonmärke staplas (Ế = tre rader ovanför); textbilden i ui.js har plats för fyra
    for (const m of marks.filter((x) => OVER[x])) {
      const ny = OVER[m](w, c, stor), topp = up.length ? up[0] : rows[0];
      // accenten får inte smälta ihop med bokstaven: rör den en tänd pixel rakt under, läggs en tom rad emellan
      const ror = ny[ny.length - 1].split('').some((p, i) => p === '#' && topp[i] === '#');
      up = [...ny, ...(ror ? [rad(w)] : []), ...up];
    }
    for (const m of marks) {
      if (UNDER[m]) rows = [...rows, ...(B.rows.length > F.h ? [] : UNDER[m](w, c, stor))];
      else if (m === '̛') { rows = rows.map((r, j) => r + (j === 0 ? '#' : '.')); up = up.map((r) => r + '.'); w += 1; }   // horn (Ơ Ư)
    }
    G = { rows, up, w };
  }
  cache.set(ch, G);
  return G;
}
const ALIAS = { '–': '-', '—': '-', '−': '-', '’': "'", '´': "'", '‘': "'", '“': '"', '”': '"', '„': '"', '«': '"', '»': '"', '‹': '<', '›': '>', ' ': ' ', ' ': ' ' };
const glyph = (F, ch) => F[ch] || F[ch.toUpperCase()] || sammansatt(F, ch.toUpperCase()) || F[ALIAS[ch]] || F[ALIAS[ch.toUpperCase()]] || F['?'];
// ---------- Arabiska ----------
// Bokstäverna binds ihop och skrivs från höger till vänster, så de går inte att rita som pixelglyfer en och en.
// Webbläsaren formar texten (canvas fillText, direction rtl) i ett typsnitt med raka, kantiga former (Kufi), och
// resultatet görs till pixlar med en tröskel – samma färg och pixelkänsla som resten. Varje text ritas en gång och
// sparas (ritlooparna frågar efter samma texter varje bildruta).
const ARABISKA = /[؀-ۿݐ-ݿﭐ-﷿ﹰ-﻿]/;
export const AR_FONT = '"Noto Kufi Arabic", "Geeza Pro", "Segoe UI", Tahoma, sans-serif';
const AR_CACHE = new Map();
let arCanvas = null;
function arabiskText(F, s, scale) {
  const px = Math.round((F.h > 5 ? 12 : 9) * scale), key = `${px}|${s}`;   // 9/12 px läses bäst (prov 2026-12-02)
  let r = AR_CACHE.get(key);
  if (r) return r;
  if (typeof document === 'undefined') return { w: 0, pix: [], upp: 0 };
  if (!arCanvas) arCanvas = document.createElement('canvas');
  const ctx = arCanvas.getContext('2d', { willReadFrequently: true });
  ctx.font = `500 ${px}px ${AR_FONT}`;
  const w = Math.ceil(ctx.measureText(s).width) + 2, h = Math.ceil(px * 1.6);
  if (arCanvas.width < w || arCanvas.height < h) { arCanvas.width = Math.max(arCanvas.width, w); arCanvas.height = Math.max(arCanvas.height, h); }
  ctx.clearRect(0, 0, arCanvas.width, arCanvas.height);
  ctx.font = `500 ${px}px ${AR_FONT}`; ctx.direction = 'rtl'; ctx.textAlign = 'right'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = '#fff';
  const bas = Math.round(px * 1.05);
  ctx.fillText(s, w - 1, bas);
  const d = ctx.getImageData(0, 0, w, h).data, pix = [];
  let minX = w, maxX = -1;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (d[(j * w + i) * 4 + 3] > 150) { pix.push(i, j); if (i < minX) minX = i; if (i > maxX) maxX = i; }
  for (let k = 0; k < pix.length; k += 2) pix[k] -= minX;
  // baslinjen läggs vid versalhöjdens underkant: (x, y) är som för de latinska glyferna versalernas övre kant
  r = { w: maxX >= minX ? maxX - minX + 1 : 0, pix, upp: bas - F.h * scale };
  if (AR_CACHE.size > 3000) AR_CACHE.clear();
  AR_CACHE.set(key, r);
  return r;
}

export function textW(F, s, scale = 1) {
  s = String(s);
  if (ARABISKA.test(s)) return arabiskText(F, s, scale).w;
  let w = 0;
  for (const ch of s.toUpperCase().normalize('NFC')) w += glyph(F, ch).w + 1;
  return Math.max(0, w - 1) * scale;
}
// Ritar text med övre vänstra hörnet av versalhöjden i (x, y). fn(x, y) anropas per tänd pixel.
export function eachTextPixel(F, s, x, y, scale, fn) {
  s = String(s);
  if (ARABISKA.test(s)) {
    const r = arabiskText(F, s, scale), x0 = Math.round(x), y0 = Math.round(y) - r.upp;
    for (let k = 0; k < r.pix.length; k += 2) fn(x0 + r.pix[k], y0 + r.pix[k + 1]);
    return;
  }
  let cx = Math.round(x);
  for (const ch of s.toUpperCase().normalize('NFC')) {
    const G = glyph(F, ch);
    const rows = [...G.up, ...G.rows], y0 = Math.round(y) - G.up.length * scale;
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] === '#')
        for (let sy = 0; sy < scale; sy++) for (let sx = 0; sx < scale; sx++) fn(cx + i * scale + sx, y0 + j * scale + sy);
    });
    cx += (G.w + 1) * scale;
  }
}
export function text(P, F, s, x, y, c, a = 1, scale = 1) { eachTextPixel(F, s, x, y, scale, (px, py) => P.px(px, py, c, a)); }
export function ctxText(ctx, F, s, x, y, color, scale = 1) {
  ctx.fillStyle = color;
  eachTextPixel(F, s, x, y, scale, (px, py) => ctx.fillRect(px, py, 1, 1));
}
