// Förstoring som håller en enda pixelstorlek: Scale2x/Scale3x (EPX) rundar av trappstegen, så att stor text och
// porträtt ser ritade ut i sin egen storlek i stället för att bestå av dubbla eller tredubbla pixlar.
// data = Uint32Array (0 = tomt), w × h. Returnerar { d, w, h }.
export function epx2(s, w, h) {
  const d = new Uint32Array(w * h * 4), W = w * 2, g = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : s[y * w + x]);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const e = s[y * w + x], b = g(x, y - 1), v = g(x - 1, y), o = g(x + 1, y), n = g(x, y + 1), i = y * 2 * W + x * 2, k = b !== n && v !== o;
    d[i] = k && v === b ? v : e; d[i + 1] = k && b === o ? o : e; d[i + W] = k && v === n ? v : e; d[i + W + 1] = k && n === o ? o : e;
  }
  return { d, w: W, h: h * 2 };
}
export function epx3(s, w, h) {
  const d = new Uint32Array(w * h * 9), W = w * 3, g = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : s[y * w + x]);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const A = g(x - 1, y - 1), B = g(x, y - 1), C = g(x + 1, y - 1), D = g(x - 1, y), E = s[y * w + x], F = g(x + 1, y), G = g(x - 1, y + 1), H = g(x, y + 1), I = g(x + 1, y + 1);
    const i = y * 3 * W + x * 3, k = B !== H && D !== F;
    d[i] = k && D === B ? D : E; d[i + 1] = k && ((D === B && E !== C) || (B === F && E !== A)) ? B : E; d[i + 2] = k && B === F ? F : E;
    d[i + W] = k && ((D === B && E !== G) || (D === H && E !== A)) ? D : E; d[i + W + 1] = E; d[i + W + 2] = k && ((B === F && E !== I) || (H === F && E !== C)) ? F : E;
    d[i + 2 * W] = k && D === H ? D : E; d[i + 2 * W + 1] = k && ((D === H && E !== I) || (H === F && E !== G)) ? H : E; d[i + 2 * W + 2] = k && H === F ? F : E;
  }
  return { d, w: W, h: h * 3 };
}
export function forstora(s, w, h, k) {
  let r = { d: s, w, h };
  if (k === 2) return epx2(s, w, h);
  if (k === 3) return epx3(s, w, h);
  if (k === 4) { r = epx2(s, w, h); return epx2(r.d, r.w, r.h); }
  return r;
}
