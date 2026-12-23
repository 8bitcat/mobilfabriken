// Konsolerna i spelet: 3D-modellen i Vy3d-fönstret (samma studio som telefonerna) eller, utan WebGL, en
// förstorad pixelbild (40×28) av samma form ur js/konsol/konsol-art.js. Används av designern,
// lanseringen, showen, konsollistan, studios och startskärmen.
//   visaKonsol(rect, d | modellId, { vy, spin, yaw, pitch, ctx, oppning })
//   ritaKonsol2D(ctx, x, y, modellId, k = 1)   – pixelbilden, k gånger förstorad
import './konsol-gl.js';   // registrerar de 30 formerna i BYGGARE (js/telefon/telefon-gl.js)
import * as Vy3d from '../telefon/vy3d.js';
import { konsolBild } from './konsol-art.js';
import { konsolTel } from '../sim/design.js';

export function ritaKonsol2D(ctx, x, y, modell, k = 1) {
  const b = typeof document !== 'undefined' && konsolBild(modell); if (!b || !ctx) return;
  const s = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false;
  ctx.drawImage(b, Math.round(x), Math.round(y), 40 * k, 28 * k);
  ctx.imageSmoothingEnabled = s;
}
// d = en konsoldesign (d.linje 'konsol') eller ett modell-id ('konsol-ataro')
export function visaKonsol(rect, d, o = {}) {
  const tel = typeof d === 'string' ? { enhet: d, kropp: null, yta: 'klassisk' } : konsolTel(d);
  if (!o.pixel && Vy3d.harGL()) { Vy3d.visa(rect, tel, { vy: o.vy || 'auto', spin: o.spin, yaw: o.yaw, pitch: o.pitch ?? 0.32, ctx: o.ctx }); return '3d'; }
  const k = Math.max(1, Math.floor(Math.min(rect.w / 40, rect.h / 28)));
  ritaKonsol2D(o.ctx, rect.x + (rect.w - 40 * k) / 2, rect.y + (rect.h - 28 * k) / 2, tel.enhet, k);
  return 'pixel';
}
