// Rivalkonsolerna i konsolläget: tidslinjen, nyheterna, museet. Varje maskin är en egen design från ett påhittat bolag.
// Bilderna (40×28) ritas i konsol-art.js, en per 3D-form.
// KONSOLLER: [{ id, modell, namn, forebild, ar, gen, tillverkare, rita(ctx, X, Y) }]
import { $t } from '../core/i18n.js';
import { konsolBild } from './konsol-art.js';

const RADER = [
  { id: 'solar', modell: 'konsol-ataro', namn: $t('ORBITEK SOLAR'), forebild: 'Egen design: låg avokadogrön låda med gräddvitt däck och skjutreglage', ar: 1977, gen: 1, tillverkare: $t('ORBITEK') },
  { id: 'tango', modell: 'konsol-hemdator', namn: $t('DATATRON TANGO'), forebild: 'Egen design: kittvit hemdator med skifferblå rygg och färgade tangenter', ar: 1982, gen: 1, tillverkare: $t('DATATRON') },
  { id: 'arko', modell: 'konsol-lada', namn: $t('TENKO ARKO'), forebild: 'Egen design: ockragul kapsel med chokladbrunt däck, rökbrun lucka och hög gräddvit kassett', ar: 1986, gen: 2, tillverkare: $t('TENKO') },
  { id: 'piko', modell: 'konsol-ficka', namn: $t('TENKO PIKO'), forebild: 'Egen design: liggande korallröd kapsel med bärnstensskärm och vit tumskiva', ar: 1989, gen: 3, tillverkare: $t('TENKO') },
  { id: 'diskus', modell: 'konsol-megadrive', namn: $t('TORA DISKUS'), forebild: 'Egen design: rund ljusgrå puck som svävar på en svart fot', ar: 1990, gen: 3, tillverkare: $t('TORA') },
  { id: 'aria', modell: 'konsol-snes', namn: $t('TENKO ARIA'), forebild: 'Egen design: smörgul platta med mjuka hörn på marinblå sockel', ar: 1992, gen: 3, tillverkare: $t('TENKO') },
  { id: 'mira', modell: 'konsol-skiva', namn: $t('HOSHI MIRA'), forebild: 'Egen design: petrolgrön låda med sluttande front, sanddäck och svängbart runt rökglaslock', ar: 1996, gen: 4, tillverkare: $t('HOSHI') },
  { id: 'kaskad', modell: 'konsol-n64', namn: $t('TENKO KASKAD'), forebild: 'Egen design: tre skogsgröna våningar med orange lister och kassettspringa fram', ar: 1997, gen: 4, tillverkare: $t('TENKO') },
  { id: 'vortex', modell: 'konsol-dromcast', namn: $t('TORA VORTEX'), forebild: 'Egen design: körsbärsröd låda med runt glasfönster för skivan', ar: 1999, gen: 5, tillverkare: $t('TORA') },
  { id: 'rigel', modell: 'konsol-torn00', namn: $t('HOSHI RIGEL'), forebild: 'Egen design: räfflad vinröd pelare på fyrkantig champagnefärgad sockel', ar: 2001, gen: 5, tillverkare: $t('HOSHI') },
  { id: 'prima', modell: 'konsol-xlada', namn: $t('AXIOM PRIMA'), forebild: 'Egen design: bronsfärgad stereolåda med champagnefront, valnötslock och ratt', ar: 2003, gen: 5, tillverkare: $t('AXIOM') },
  { id: 'canto', modell: 'konsol-smal', namn: $t('TENKO CANTO'), forebild: 'Egen design: liggande limegrönt trekantsprisma med petrolblå gavlar och ringkontroll', ar: 2006, gen: 6, tillverkare: $t('TENKO') },
  { id: 'spica', modell: 'konsol-ps3', namn: $t('HOSHI SPICA'), forebild: 'Egen design: tvåfärgad kiselsten, vinröd ovanpå och sandstensgrå under, med mässingsfog', ar: 2008, gen: 6, tillverkare: $t('HOSHI') },
  { id: 'deneb', modell: 'konsol-ps4', namn: $t('HOSHI DENEB'), forebild: 'Egen design: skifferblå låda i två våningar med gräddvit avsats fram', ar: 2014, gen: 7, tillverkare: $t('HOSHI') },
  { id: 'ambi', modell: 'konsol-hybrid', namn: $t('TENKO AMBI'), forebild: 'Egen design: lavendelfärgad skärmplatta med greppkontroller som böjer ner till handtag', ar: 2017, gen: 8, tillverkare: $t('TENKO') },
  { id: 'antares', modell: 'konsol-torn20', namn: $t('HOSHI ANTARES'), forebild: 'Egen design: liggande mossgrön låda med tvärgående kopparfenor och bärnstensgul ljuslist', ar: 2021, gen: 9, tillverkare: $t('HOSHI') },
  { id: 'meridian', modell: 'konsol-svitsch2', namn: $t('TENKO MERIDIAN'), forebild: 'Egen design: plommonfärgad skärm mellan två elfenbensvita pelargrepp på gångjärn', ar: 2025, gen: 9, tillverkare: $t('TENKO') },
  { id: 'capella', modell: 'konsol-nasta', namn: $t('HOSHI CAPELLA'), forebild: 'Egen design: låg grafitkil med frostat lila glas och lila ljus under', ar: 2026, gen: 10, tillverkare: $t('HOSHI') },
  { id: 'alba', modell: 'konsol-lykta', namn: $t('NIMBA ALBA'), forebild: 'Egen design: papperslykta med mässingsringar', ar: 2028, gen: 11, tillverkare: $t('NIMBA') },
  { id: 'folia', modell: 'konsol-bok', namn: $t('NIMBA FOLIA'), forebild: 'Egen design: uppslagen röd bok med två skärmar', ar: 2043, gen: 12, tillverkare: $t('NIMBA') },
  { id: 'holobordet', modell: 'konsol-bord', namn: $t('HOLOBORDET'), forebild: 'Egen design: runt bord med en ö av ljus', ar: 2034, gen: 11, tillverkare: '' },
  { id: 'sfera', modell: 'konsol-kupol', namn: $t('VELIA SFERA'), forebild: 'Egen design: glaskupol med en planet', ar: 2037, gen: 11, tillverkare: $t('VELIA') },
  { id: 'corona', modell: 'konsol-ring', namn: $t('VELIA CORONA'), forebild: 'Egen design: pannring med ljusband', ar: 2053, gen: 12, tillverkare: $t('VELIA') },
  { id: 'omega', modell: 'konsol-kristall', namn: $t('TRILLIA OMEGA'), forebild: 'Egen design: fem glaspelare på skiffer', ar: 2049, gen: 12, tillverkare: $t('TRILLIA') },
  { id: 'snackan', modell: 'konsol-snacka', namn: $t('SNÄCKAN'), forebild: 'Egen design: snäckskal i pärlemor', ar: 2053, gen: 12, tillverkare: '' },
];
export const KONSOLLER = RADER.map((k) => ({ ...k, rita: (x, X, Y) => x.drawImage(konsolBild(k.modell), Math.round(X), Math.round(Y)) }));
export const KONSOL = Object.fromEntries(KONSOLLER.map((k) => [k.id, k]));
