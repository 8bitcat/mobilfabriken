// 🚀 FRAMTIDEN – KAPITEL 2 (0.21.0): det som händer i telefonspelet 2027–2035 utöver delarna och händelserna.
//   • framtidens rivaler kommer in det år de grundas (data/framtid.js FRAMTIDSRIVALER) – även i gamla sparningar
//   • framtidsytorna: ges av framtidsmålen (sim/mal.js), och när alla sex är samlade kommer samlarpriset:
//     den hemliga ytan PRISMA och en miljard i kassan
// Allt här gäller bara telefonspelet (G.lage !== 'konsol').
import { FRAMTIDSRIVALER, FRAMTIDSYTOR, PRISMA, SAMLARPRIS, harFramtidsyta, framtidsytorAntal } from '../data/framtid.js';
import { arAv, dagForAr, kr } from './bas.js';
import { nyhet, signal, intakt, arKonsolSpel } from './spel.js';
import { snitt, rimligtPris } from './marknad.js';
import { $t } from '../core/i18n.js';

export const FRAMTID_AR = 2027;
export const iFramtiden = (G) => !arKonsolSpel(G) && arAv(G.dag) >= FRAMTID_AR;

// varje dag (före rivalerDag i tick.js): en framtidsrival som grundats läggs in på sin lanseringsdag och släpper sin första
// modell samma dag (rivalerDag ser nastaDag = i dag). En gammal sparning som redan passerat dagen får rivalen direkt.
export function framtidDag(G) {
  if (arKonsolSpel(G)) return;
  const a = arAv(G.dag);
  if (a < FRAMTID_AR) return;
  for (const R of FRAMTIDSRIVALER) {
    if (a < R.ar || G.dag < dagForAr(R.ar) + R.dag || G.marknad.rivaler.some((r) => r.id === R.id)) continue;
    const betyg = Math.round((snitt(G.dag) + R.offset) * 10) / 10;
    G.marknad.rivaler.push({ id: R.id, gen: 0, betyg, pris: Math.round(rimligtPris(G.dag, betyg) * R.prisF / 10) * 10, lanseradDag: G.dag, nastaDag: G.dag, forstaDag: G.dag });
    nyhet(G, 'RIVAL', $t`NY RIVAL: ${R.bolag} – ${R.karaktar}.`);
    signal(G, 'banner', { text: $t`NY RIVAL: ${R.bolag}`, farg: 'rod' });
    globalThis.stats8?.h('f_rival:' + R.id);
  }
}

// framtidsmålen 31 och 38: en egen telefon som lanserats efter rivalens första modell och fått högre betyg än rivalens
// senaste – eller en vunnen duell mot den
export function slagit(G, id) {
  if (G.flaggor.duellVunna?.[id]) return true;
  const r = G.marknad.rivaler.find((x) => x.id === id && x.gen >= 1);
  return !!r && G.produkter.some((p) => p.design?.linje !== 'konsol' && p.lanseradDag >= (r.forstaDag ?? 0) && p.betyg > r.betyg);
}

// en framtidsyta till bolaget (framtidsmålen). Returnerar ytans namn, eller '' om bolaget redan hade den.
export function geFramtidsyta(G, id) {
  const y = FRAMTIDSYTOR.find((x) => x.id === id);
  if (!y || harFramtidsyta(G, id)) return '';
  G.legendariska.push(id);
  nyhet(G, 'DU', $t`NY FRAMTIDSYTA: ${y.namn}. VÄLJ DEN I DESIGNERN (FÄRG & MÄRKE).`);
  globalThis.stats8?.h('f_yta:' + id);
  kollaSamling(G);
  return y.namn;
}

// samlarpriset: alla sex framtidsytor → PRISMA + en miljard, en gång per bolag
export function kollaSamling(G) {
  if (!G || G.flaggor.samlarpris || framtidsytorAntal(G) < FRAMTIDSYTOR.length) return false;
  G.flaggor.samlarpris = true;
  if (!G.legendariska.includes(PRISMA.id)) G.legendariska.push(PRISMA.id);
  intakt(G, SAMLARPRIS, 'mal');
  nyhet(G, 'DU', $t`SAMLINGEN ÄR KOMPLETT! ALLA SEX FRAMTIDSYTOR – DU FÅR DEN HEMLIGA YTAN ${PRISMA.namn} OCH ${kr(SAMLARPRIS)}.`);
  signal(G, 'stor', { rubrik: $t('SAMLINGEN ÄR KOMPLETT!'), text: $t`ALLA SEX FRAMTIDSYTOR ÄR DINA. SAMLARPRISET: DEN HEMLIGA YTAN ${PRISMA.namn} OCH ${kr(SAMLARPRIS)} I KASSAN.`, konfetti: true, ljud: 'mal' });
  globalThis.stats8?.h('f_samling');
  return true;
}
