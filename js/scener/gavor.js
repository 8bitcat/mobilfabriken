// GÅVOR – sju kort, ett per riktig kalenderdag du spelar. Kortserien nollställs aldrig (familjespel):
// missar du en dag fortsätter du där du var. Pengagåvorna växer med bolaget.
// Streaken (0.10.0, core/streak.js) är en bonus ovanpå: +10 % per speldag på gåvorna, högst +100 %.
// Missar man en dag börjar raden «N DAGAR I RAD» om, men bonusen, korten och det man fått finns kvar.
// Serien räknas per bolag (G.gavor, SPELDESIGN §4) – samma bolag som får gåvorna och dag 5-bonusen.
import { F, W, rect, ram, text, textB, knapp, panel, kort, ikon, hit, stycke, mixa, ljusa, tw, kapa, BIG } from '../core/ui.js';
import { hud, flikrad } from './ram.js';
import { konfetti } from '../core/notiser.js';
import { intakt, nyhet } from '../sim/spel.js';
import { LEGENDARISKA } from '../data/delar.js';
import { FRAMTIDSYTOR, PRISMA, framtidsytorAntal } from '../data/framtid.js';
import { KONSOLYTOR, STJARNDAMM } from '../data/konsolkap2.js';
import { konsolytorAntal } from '../sim/konsolkap2.js';
import { framtidKopFinns, tillButiken } from '../core/butikslank.js';
import { kr } from '../sim/bas.js';
import * as Spara from '../core/spara.js';
import { $t } from '../core/i18n.js';
import { streak, streakBonus } from '../core/streak.js';

const idag = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
export const KORT = [
  { dag: 1, namn: $t('PENGAR'), typ: 'pengar', bas: 150_000, farg: F.gron, ikon: 'pengar' },
  { dag: 2, namn: $t('FORSKNING'), typ: 'fp', bas: 60, farg: F.bla, ikon: 'fp' },
  { dag: 3, namn: $t('PENGAR'), typ: 'pengar', bas: 300_000, farg: F.gron, ikon: 'pengar' },
  { dag: 4, namn: $t('FORSKNING'), typ: 'fp', bas: 90, farg: F.bla, ikon: 'fp' },
  { dag: 5, namn: $t('MYSTERIELÅDA'), typ: 'lada', farg: F.lila, ikon: 'gava', info: $t('LEGENDARISK YTA') },
  { dag: 6, namn: $t('INFLUENCER'), typ: 'influencer', farg: F.rod, ikon: 'mega', info: $t('+60 % HYPE\n1 LANSERING') },
  { dag: 7, namn: $t('24K GULD'), typ: 'guld', farg: F.guld2, ikon: 'stjarna', info: $t('DIREKTBYGGE + GULDYTA') },
];
// gåvoläget för ett bolag. Bolag från 0.1.0 (då räknades gåvorna per enhet) tar över enhetens läge en gång;
// dag 5-bonusen räknas bara som tagen om just det bolaget fick den.
export function gavoLaget(G) {
  if (!G.gavor) {
    const g = Spara.gamlaGavoLaget() || {};
    let kort = Math.max(0, Math.floor(+g.kort || 0));
    if (kort >= 5 && !G.flaggor?.saljBonus) kort = 4;
    G.gavor = { senast: typeof g.senast === 'string' ? g.senast : null, kort };
  }
  return G.gavor;
}
// HUD:ens gåvoikon blinkar när bolaget inte har öppnat dagens gåva (ram.js bör skicka A.G)
export function gavaKlar(G = globalThis.__A?.G) { return !!G && gavoLaget(G).senast !== idag(); }

export function gavor(A) {
  const G = A.G;
  let lage = gavoLaget(G), oppnat = null;
  const nastaKort = () => lage.senast === idag() ? null : (lage.kort % 7);
  // streaken (0.10.0): +10 % per speldag på pengar och FP, högst +100 % (en missad dag tar inte bort den, core/streak.js)
  const bonus = 1 + streakBonus();
  const belopp = (k) => k.typ === 'pengar' ? Math.round(bonus * Math.max(k.bas, Math.round(0.1 * veckoOmsattning(G) / 1000) * 1000) / 1000) * 1000 : Math.round(k.bas * bonus);
  function oppna() {
    const nasta = nastaKort();
    if (nasta == null) return;
    const k = KORT[nasta];
    globalThis.stats8?.h('gava_oppnad');   // 📊 statistiken
    if (k.typ === 'pengar') intakt(G, belopp(k), 'gavor');
    else if (k.typ === 'fp') G.bolag.fp += belopp(k);
    else if (k.typ === 'lada') { const ny = LEGENDARISKA.filter((l) => !G.legendariska.includes(l.id) && l.id !== 'guld'); const l = ny[Math.floor(Math.random() * ny.length)] || LEGENDARISKA[0]; if (!G.legendariska.includes(l.id)) G.legendariska.push(l.id); oppnat = l.namn; }
    else if (k.typ === 'influencer') G.inventarie.influencer++;
    else if (k.typ === 'guld') { G.inventarie.direktbygge++; if (!G.legendariska.includes('guld')) G.legendariska.push('guld'); }
    if (nasta === 4) G.flaggor.saljBonus = true;   // dag 5-bonusen: +10 % på varje försäljning, för alltid
    G.gavor = lage = { senast: idag(), kort: lage.kort + 1 };
    nyhet(G, 'DU', $t`${G.bolag.namn} ÖPPNADE DAGENS GÅVA: ${k.namn}.`);
    konfetti(60); A.ljud('mal'); A.spara();
  }
  return {
    tid: false,
    rita() {
      rect(0, 14, W, 188, 0x0b0e1c);
      textB($t('GÅVOR'), 4, 16, F.guld);
      // streaken uppe till höger: dagar i rad och bonusen på gåvorna
      const st = streak(), stText = $t`${st} DAGAR I RAD`, bt = streakBonus() > 0 ? $t`GÅVORNA +${Math.round(streakBonus() * 100)} %` : $t('SPELA I MORGON FÖR BONUS'), sx = W - 6 - Math.max(tw(stText, BIG), tw(bt)) - 12;
      ikon('eld', sx, 17, F.orange2, 1); textB(stText, sx + 10, 15, F.orange2); text(bt, sx + 10, 24, F.dim);
      text(kapa($t('EN GÅVA VARJE DAG DU SPELAR – MISSAR DU EN DAG FORTSÄTTER DU DÄR DU VAR'), sx - 50), 44, 18, F.dim);
      const nasta = nastaKort();
      KORT.forEach((k, i) => {
        const x = 4 + i * 54, y = 30, klar = i < (lage.kort % 7) || (lage.senast === idag() && i === (lage.kort - 1) % 7), nu = i === nasta;
        kort(x, y, 51, 80, { vald: nu, kant: nu ? F.guld : k.farg });
        rect(x + 3, y + 3, 22, 8, mixa(k.farg, F.panel, 0.4)); text($t`DAG ${k.dag}`, x + 5, y + 5, F.text);
        rect(x + 8, y + 15, 35, 30, mixa(k.farg, F.panel2, 0.7)); ikon(k.ikon, x + 15, y + 19, k.farg, 3);
        text(k.namn, x + 26, y + 50, F.text, { just: 'c' });
        text(k.typ === 'pengar' ? kr(belopp(k), true) : k.typ === 'fp' ? $t`+${belopp(k)} FP` : '', x + 26, y + 58, k.farg, { just: 'c' });
        if (k.info) stycke(k.info, x + 26, y + 56, 45, F.dim, { rad: 6, just: 'c' });   // högst två rader (y + 56–66) – ÖPPNA!/låsraden börjar på y + 67
        if (klar) { rect(x + 3, y + 68, 45, 9, F.panel3); ikon('bock', x + 22, y + 69, F.gron2); }
        else if (nu) knapp(x + 3, y + 67, 45, 11, $t('ÖPPNA!'), { stil: 'gron', klick: oppna, namn: 'gava-oppna' });
        else { rect(x + 3, y + 68, 45, 9, F.panel2); ikon('las', x + 15, y + 69, F.dim2); text($t`DAG ${k.dag}`, x + 25, y + 70, F.dim2); }
      });
      panel(4, 116, 186, 82, { fyll: mixa(F.orange, F.panel, 0.75) });
      text($t('DAG 5-BONUS'), 10, 121, F.orange2);
      textB($t('+10 % PÅ VARJE FÖRSÄLJNING'), 10, 130, F.text);
      const konsol = G.lage === 'konsol';   // konsolspelet: konsolerna (och telefonerna) – designerns steg heter FÄRG & YTA
      // (konsoltexten är ordnad så att "10 %" aldrig bryts mellan talet och procenttecknet)
      stycke(!konsol ? $t('ÖPPNA FEM GÅVOR SÅ TJÄNAR VARJE SÅLD TELEFON 10 % MER. FÖR ALLTID.') : G.flaggor.mobil ? $t('ÖPPNA FEM GÅVOR SÅ TJÄNAR DU 10 % MER PÅ VARJE SÅLD PRYL. FÖR ALLTID.') : $t('ÖPPNA FEM GÅVOR SÅ TJÄNAR DU 10 % MER PÅ VARJE SÅLD KONSOL. FÖR ALLTID.'), 10, 142, 176, F.dim);
      text(G.flaggor.saljBonus ? $t('AKTIV!') : $t`${Math.min(5, lage.kort)} AV 5`, 10, 160, G.flaggor.saljBonus ? F.gron2 : F.guld);
      panel(194, 116, 186, 82, { fyll: mixa(F.guld2, F.panel, 0.8) });
      text($t('LEGENDARISKA YTOR'), 200, 121, F.guld);
      textB($t`${LEGENDARISKA.filter((l) => G.legendariska.includes(l.id)).length} AV 6 SAMLADE`, 200, 130, F.text);
      LEGENDARISKA.forEach((l, i) => { const x = 200 + i * 29, har = G.legendariska.includes(l.id); rect(x, 144, 26, 14, har ? parseInt(l.farg.slice(1), 16) : F.panel2); ram(x, 144, 26, 14, har ? F.guld : F.dim2); if (!har) ikon('las', x + 10, 147, F.dim2); text(l.namn, x + 13, 161, har ? F.text : F.dim2, { just: 'c' }); });
      text(oppnat ? $t`NY YTA: ${oppnat}! VÄLJ DEN I DESIGNERN.` : (konsol ? $t('ANVÄNDS I DESIGNERN (FÄRG & YTA).') : $t('ANVÄNDS I DESIGNERN (FÄRG & MÄRKE).')), 200, 172, oppnat ? F.guld : F.dim);
      // 🚀 kapitel 2 (E3): framtidsytorna – framtidsmålen ger dem, alla sex ger samlarpriset (PRISMA). Ett tryck på raden
      // öppnar butiken (Framtidspaketet) när köpet finns och samlingen inte är klar.
      if (!konsol) {
        const n = framtidsytorAntal(G), klar = n >= FRAMTIDSYTOR.length;
        // rutorna längst till höger (den sjunde är den hemliga PRISMA när samlingen är klar), texten kapas framför dem
        const rutor = klar ? [...FRAMTIDSYTOR, PRISMA] : FRAMTIDSYTOR, x0 = 377 - rutor.length * 10;
        text(kapa($t`FRAMTIDSYTOR ${n} AV 6`, x0 - 204), 200, 183, klar ? F.lila2 : F.text);
        rutor.forEach((y, i) => { const x = x0 + i * 10, har = G.legendariska.includes(y.id); rect(x, 181, 9, 9, har ? parseInt(y.farg.slice(1), 16) : F.panel2); ram(x, 181, 9, 9, har ? (y === PRISMA ? F.guld : F.lila2) : F.dim2); });
        if (!klar && framtidKopFinns(G)) hit(198, 179, 180, 13, { klick: () => tillButiken(A, 'framtid'), namn: 'gavor-framtid' });
      } else {
        // konsolernas kapitel 2 (0.24.0): konsolytorna, samma rad. Målen 29–38 ger dem, inget köp.
        const n = konsolytorAntal(G), klar = n >= KONSOLYTOR.length, rutor = klar ? [...KONSOLYTOR, STJARNDAMM] : KONSOLYTOR, x0 = 377 - rutor.length * 10;
        text(kapa($t`KONSOLYTOR ${n} AV 6`, x0 - 204), 200, 183, klar ? F.lila2 : F.text);
        rutor.forEach((y, i) => { const x = x0 + i * 10, har = G.legendariska.includes(y.id); rect(x, 181, 9, 9, har ? parseInt(y.farg.slice(1), 16) : F.panel2); ram(x, 181, 9, 9, har ? (y === STJARNDAMM ? F.guld : F.lila2) : F.dim2); });
      }
      hud(A); flikrad(A, 'kontor');
    },
  };
}
function veckoOmsattning(G) { return G.produkter.reduce((s, p) => s + (p.veckor[p.veckor.length - 1] || 0) * p.pris, 0); }
