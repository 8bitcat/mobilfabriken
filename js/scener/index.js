// Alla scener. Varje scen: (A, opts) => { tid: bool (går tiden?), enter, exit, rita(ctx, dt), tangent(e) }
import { start } from './start.js';
import { kontor } from './kontor.js';
import { design } from './design.js';
import { personal } from './personal.js';
import { bygg } from './bygg.js';
import { lansering } from './lansering.js';
import { show } from './show.js';
import { telefoner } from './telefoner.js';
import { forskning } from './forskning.js';
import { nyheter } from './nyheter.js';
import { bolaget } from './bolaget.js';
import { meny } from './meny.js';
import { gavor } from './gavor.js';
import { studios } from './studios.js';
import { reklam } from './reklam.js';
import { butik } from './butik.js';
import { flerspel } from './flerspel.js';
import { kompis } from './kompis.js';   // KOMPISAR (0.10.0)   // FLER SPEL FRÅN 8BITCAT (appen 1.2)

export const SCENER = { start, kontor, design, personal, bygg, lansering, show, telefoner, forskning, nyheter, bolaget, meny, gavor, studios, reklam, butik, flerspel, kompis };
