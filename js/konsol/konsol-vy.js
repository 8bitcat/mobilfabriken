// Konsolerna i spelet: 3D-modellen i Vy3d-fönstret (samma studio som telefonerna) eller, utan WebGL, en
// förstorad pixelbild (40×28) av närmaste rivalkonsol i js/konsol/konsoller.js. Används av designern,
// lanseringen, showen, konsollistan, studios och startskärmen.
//   visaKonsol(rect, d | modellId, { vy, spin, yaw, pitch, ctx, oppning })
//   ritaKonsol2D(ctx, x, y, modellId, k = 1)   – pixelbilden, k gånger förstorad
import './konsol-gl.js';   // registrerar de 30 formerna i BYGGARE (js/telefon/telefon-gl.js)
import * as Vy3d from '../telefon/vy3d.js';
import { KONSOL } from './konsoller.js';
import { konsolTel } from '../sim/design.js';

// 3D-formen → närmaste pixelbild (rivalkonsolernas modell-id i K_RIVALER använder samma tabell)
export const SPRITE = {
  'konsol-hemdator': 'tango', 'konsol-ataro': 'solar', 'konsol-koleko': 'solar', 'konsol-lada': 'arko', 'konsol-mastersystem': 'arko',
  'konsol-megadrive': 'diskus', 'konsol-ficka': 'piko', 'konsol-snes': 'aria', 'konsol-skiva': 'mira', 'konsol-saturnus': 'mira',
  'konsol-n64': 'kaskad', 'konsol-gbc': 'piko', 'konsol-dromcast': 'vortex', 'konsol-torn00': 'rigel', 'konsol-xlada': 'prima',
  'konsol-gamekub': 'kaskad', 'konsol-ds': 'piko', 'konsol-x360': 'prima', 'konsol-smal': 'canto', 'konsol-ps3': 'spica', 'konsol-viu': 'canto',
  'konsol-ps4': 'deneb', 'konsol-xladaett': 'deneb', 'konsol-hybrid': 'ambi', 'konsol-kvest': 'ambi', 'konsol-torn20': 'antares',
  'konsol-seriex': 'antares', 'konsol-angdack': 'ambi', 'konsol-svitsch2': 'meridian', 'konsol-nasta': 'capella',
  'konsol-lykta': 'alba', 'konsol-bok': 'folia', 'konsol-bord': 'holobordet', 'konsol-kupol': 'sfera', 'konsol-ring': 'corona', 'konsol-kristall': 'omega', 'konsol-snacka': 'snackan',   // 🚀 kapitel 2
};
const cache = new Map();
function bild(modell) {
  if (cache.has(modell)) return cache.get(modell);
  const k = KONSOL[SPRITE[modell]] || KONSOL.solar;
  const c = typeof document !== 'undefined' ? document.createElement('canvas') : null;
  if (!c) return null;
  c.width = 40; c.height = 28; k.rita(c.getContext('2d'), 0, 0);
  cache.set(modell, c); return c;
}
export function ritaKonsol2D(ctx, x, y, modell, k = 1) {
  const b = bild(modell); if (!b || !ctx) return;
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
