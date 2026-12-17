// ⚡ DAGENS UTMANING (0.14.0, apprapporten 17 dec s1: «ett nytt uppdrag varje dag … med belöning och notis»).
// Ett uppdrag per riktig kalenderdag och bolag, valt ur mallarna nedan med dagens datum som frö. Siffrorna räknas
// fram ur bolagets läge när utmaningen skapas (pris, betyg, sålda per vecka), så den går att klara samma dag.
// Belöningen betalas direkt när utmaningen är klar: pengar som växer med bolaget och forskningspoäng.
// G.utmaning = { datum: 'YYYY-MM-DD', typ, p: { …mål }, start: { dag, salda, klara, personal }, klar, belopp, fp }
// Utmaningen skapas av gränssnittet (main.js, en gång per dag, efter första lanseringen). Simuleringen bockar bara
// av den (kollaUtmaning i tick.js) – tester och balansroboten får ingen utmaning.
import { rimligtPris } from './marknad.js';
import { intakt, nyhet, signal, arKonsolSpel } from './spel.js';
import { kr, tal, dec } from './bas.js';
import { $t } from '../core/i18n.js';

export const UTMANING_FP = 50;
const veckoSalda = (G) => G.produkter.reduce((s, p) => s + (p.aktiv ? (p.veckor[p.veckor.length - 1] || 0) : 0), 0);
const veckoOms = (G) => G.produkter.reduce((s, p) => s + (p.aktiv ? (p.veckor[p.veckor.length - 1] || 0) * p.pris : 0), 0);
const nyaSedan = (G, dag) => G.produkter.filter((p) => p.lanseradDag >= dag);
const rund = (x, steg) => Math.max(steg, Math.round(x / steg) * steg);
const halv = (b) => Math.round(b * 2) / 2;

// mallarna: kan(G) = går att ge i dag, p(G) = målen, klar(G, u), framsteg(G, u) = [nu, mål], text(G, u)
const MALLAR = {
  billig: {
    kan: (G) => G.bolag.lanseringar >= 1,
    p: (G) => { const b = Math.min(8.5, Math.max(6, halv(G.bolag.bastaBetyg - 0.5))); return { b, pris: rund(rimligtPris(G.dag, b) * 0.9, 100) }; },
    klar: (G, u) => nyaSedan(G, u.start.dag).some((p) => p.pris <= u.p.pris && p.betyg >= u.p.b),
    text: (G, u) => (arKonsolSpel(G) ? $t`LANSERA EN KONSOL FÖR HÖGST ${kr(u.p.pris)} MED BETYG ${dec(u.p.b)} ELLER MER` : $t`LANSERA EN TELEFON FÖR HÖGST ${kr(u.p.pris)} MED BETYG ${dec(u.p.b)} ELLER MER`),
  },
  rekord: {
    kan: (G) => G.bolag.lanseringar >= 1 && G.bolag.bastaBetyg < 9.6,
    p: (G) => ({ b: Math.round(Math.min(9.8, G.bolag.bastaBetyg + 0.2) * 10) / 10 }),
    klar: (G, u) => nyaSedan(G, u.start.dag).some((p) => p.betyg >= u.p.b),
    text: (G, u) => $t`SLÅ DITT REKORD: LANSERA MED BETYG ${dec(u.p.b)} ELLER MER`,
  },
  salj: {
    kan: (G) => G.produkter.some((p) => p.aktiv),
    p: (G) => { const v = veckoSalda(G) * 3; return { n: v >= 10_000 ? rund(v, 1000) : v >= 1000 ? rund(v, 100) : rund(Math.max(150, v), 50) }; },
    klar: (G, u) => G.bolag.totaltSalda - u.start.salda >= u.p.n,
    framsteg: (G, u) => [G.bolag.totaltSalda - u.start.salda, u.p.n],
    text: (G, u) => (arKonsolSpel(G) ? $t`SÄLJ ${tal(u.p.n)} KONSOLER` : $t`SÄLJ ${tal(u.p.n)} TELEFONER`),
  },
  forska: {
    kan: (G) => G.personal.some((p) => p.roll === 'forskare'),
    p: () => ({ n: 2 }),
    klar: (G, u) => G.forskning.klara.length - u.start.klara >= u.p.n,
    framsteg: (G, u) => [G.forskning.klara.length - u.start.klara, u.p.n],
    text: (G, u) => $t`FORSKA FRAM ${u.p.n} TEKNIKER`,
  },
  kampanj: {
    kan: (G) => G.bolag.lanseringar >= 1,
    p: () => ({}),
    klar: (G, u) => nyaSedan(G, u.start.dag).some((p) => p.kampanj && p.kampanj !== 'ingen'),
    text: () => $t('LANSERA MED EN REKLAMKAMPANJ'),
  },
  anstall: {
    kan: (G) => G.bolag.lanseringar >= 1,
    p: () => ({}),
    klar: (G, u) => G.personal.length > u.start.personal,
    text: () => $t('ANSTÄLL EN NY PERSON'),
  },
};
export const UTMANINGAR = Object.keys(MALLAR);

const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };

// skapar dagens utmaning om bolaget inte redan har den. datum = 'YYYY-MM-DD' (riktig kalenderdag).
// Svarar utmaningen, eller null om bolaget inte har lanserat något än.
export function dagensUtmaning(G, datum) {
  if (!G || G.bolag.lanseringar < 1) return null;
  if (G.utmaning?.datum === datum && MALLAR[G.utmaning.typ]) return G.utmaning;
  const mojliga = UTMANINGAR.filter((t) => MALLAR[t].kan(G));
  if (!mojliga.length) return null;
  // frö: datum + bolagets namn, så två bolag inte får samma uppdrag samma dag – och aldrig samma som i går
  let typ = mojliga[hash(datum + '|' + G.bolag.namn) % mojliga.length];
  if (typ === G.utmaning?.typ && mojliga.length > 1) typ = mojliga[(mojliga.indexOf(typ) + 1) % mojliga.length];
  const belopp = rund(Math.max(100_000, 0.25 * veckoOms(G)), 10_000);
  G.utmaning = {
    datum, typ, p: MALLAR[typ].p(G), klar: false, belopp, fp: UTMANING_FP,
    start: { dag: G.dag, salda: G.bolag.totaltSalda, klara: G.forskning.klara.length, personal: G.personal.length },
  };
  return G.utmaning;
}
export const utmaningText = (G, u = G?.utmaning) => (u && MALLAR[u.typ] ? MALLAR[u.typ].text(G, u) : '');
// [nu, mål] för mätaren (ja/nej-uppdrag: 0 eller 1 av 1)
export function utmaningFramsteg(G, u = G?.utmaning) {
  if (!u || !MALLAR[u.typ]) return [0, 1];
  if (u.klar) { const f = MALLAR[u.typ].framsteg?.(G, u); return f ? [f[1], f[1]] : [1, 1]; }
  const f = MALLAR[u.typ].framsteg?.(G, u);
  return f ? [Math.max(0, Math.min(f[0], f[1])), f[1]] : [0, 1];
}

// varje speldag (tick.js): klar → belöningen in, nyhet och kortet med konfetti
export function kollaUtmaning(G) {
  const u = G.utmaning;
  if (!u || u.klar || !MALLAR[u.typ] || !MALLAR[u.typ].klar(G, u)) return;
  u.klar = true;
  intakt(G, u.belopp, 'utmaning');
  G.bolag.fp += u.fp;
  nyhet(G, 'DU', $t`DAGENS UTMANING KLAR: ${utmaningText(G, u)}. BELÖNING ${kr(u.belopp)} OCH ${u.fp} FP.`);
  signal(G, 'utmaning', { klar: true, konfetti: true, ljud: 'mal' });
  globalThis.stats8?.h('utmaning_klar:' + u.typ);
}
