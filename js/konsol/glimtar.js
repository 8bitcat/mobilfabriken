// Spelglimtar för konsolläget: korta animerade klipp av kända spel (med egna parodinamn) som visas i
// reklamfilmer, på TV:n i vardagsrummet och i spelbiblioteket. Varje glimt ritar sig i sin egen
// upplösning – äldre eror i grövre pixlar – och förstoras av den som visar den (hela steg, inga suddiga pixlar).
//   GLIMTAR: [{ id, titel, ar, studio, w, h, rita(ctx, t) }]   t = sekunder
//   glimtBild(id, t) → canvas i glimtens upplösning med bildrutan för tiden t
import { GLIMTAR as BAS } from './glimtar/bas.js';
import { GLIMTAR as G_A } from './glimtar/a.js';
import { GLIMTAR as G_B } from './glimtar/b.js';
import { GLIMTAR as G_C } from './glimtar/c.js';
import { GLIMTAR as G_D } from './glimtar/d.js';
import { GLIMTAR as G_E } from './glimtar/e.js';
import { GLIMTAR as G_F } from './glimtar/f.js';
import { GLIMTAR as G_G } from './glimtar/g.js';
import { GLIMTAR as G_MOBIL } from './glimtar/mobil.js';

export const GLIMTAR = [...BAS, ...G_A, ...G_B, ...G_C, ...G_D, ...G_E, ...G_F, ...G_G, ...G_MOBIL];
export const GLIMT = Object.fromEntries(GLIMTAR.map((g) => [g.id, g]));

const duk = new Map();
export function glimtBild(id, t) {
  const g = GLIMT[id]; if (!g) return null;
  let c = duk.get(id);
  if (!c) { c = document.createElement('canvas'); c.width = g.w; c.height = g.h; duk.set(id, c); }
  const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
  g.rita(x, t);
  return c;
}
