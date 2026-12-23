// DESIGNSTUDION – tretton steg runt telefonen (riktig 3D eller pixel). Tiden står still här.
// Varje val ändrar modellen och tillverkningskostnaden direkt; låsta delar visar vad som krävs.
// Konsolspelet (docs/KONSOLPLAN.md): en konsoldesign (d.linje 'konsol') får konsolens sexton steg ur
// design-konsol.js och visas med visaKonsol; när telefonavdelningen är öppen väljer växeln KONSOL / TELEFON
// överst vilken linje som ritas (den andra linjens utkast väntar i G.utkastAndra).
import { U, F, W, rect, ram, text, textB, knapp, panel, kort, chip, reglage, matare, ikon, hit, tw, kapa, stycke, radbryt, lista, ljusa, mixa, BIG, nyMarke } from '../core/ui.js';
import { FRAMTIDSYTOR, PRISMA } from '../data/framtid.js';
import { KONSOLYTOR, STJARNDAMM } from '../data/konsolkap2.js';
import * as Vy3d from '../telefon/vy3d.js';
import { visaKonsol } from '../konsol/konsol-vy.js';
import { hud, guidenPagar } from './ram.js';
import { K_STEG, konsolSteg, forberedKonsol, konsolKontroll, fargNamnKonsol } from './design-konsol.js';
import { GRUPPER, DELAR, KAROSSER, YTOR, FUNKTIONER, ENHETER, LEGENDARISKA, delAv } from '../data/delar.js';
import { lastaYtor, tillButiken } from '../core/butikslank.js';
import { K_KAROSSER, kEnhetAv } from '../data/konsol.js';
import { linjeAv } from '../data/linjer.js';
import { NOD } from '../data/noder.js';
import { nyDesign, telAv, tum, styckkostnad, prisNu, harDel, harKaross, harFunktion, harEnhet, antalLinserTillatna, minRam, minDjup, forvantan, fraschhet, teknik, betyg } from '../sim/design.js';
import { aktivaEffekter, rimligtPris, prognos, snitt } from '../sim/marknad.js';
import { kanStarta, startaUtveckling, byggdagar, fabriksPris, prisVarde } from '../sim/projekt.js';
import { status as nodStatus } from '../sim/forskning.js';
import { arKonsolSpel } from '../sim/spel.js';
import { kr, dec, proc, arAv, klamp } from '../sim/bas.js';
import { $t } from '../core/i18n.js';

const HAL = { x: 100, y: 26, w: 176, h: 174 };
const RX = 280, RW = 100;
// telefonens delgrupper (teknik().per) → designerns steg, för knappen VILKA? i granskningen
const STEG_FOR_GRUPP = { upplosning: 'skarm', frekvens: 'skarm', skarmteknik: 'skarm', selfie: 'selfie', bakkamera: 'bak', chip: 'chip', ram: 'minne', lagring: 'minne', batteri: 'batteri', nat: 'natos', os: 'natos', port: 'kropp', material: 'kropp' };
const RAD = 12;           // radhöjden i vallistorna
const KONCEPT_TAK = 8;    // samma tak som KONCEPT_MAX i sim/projekt.js (avbrutna byggen)
const FARGER = ['#17151a', '#ebebee', '#b8bcc8', '#3a7bd5', '#c9323a', '#2f8f46', '#e8b230', '#f0b4c8', '#8e5bd1', '#2aa39a', '#e07a2e', '#1d2a44'];
const FARGNAMN = [$t('SVART'), $t('VIT'), $t('SILVER'), $t('BLÅ'), $t('RÖD'), $t('GRÖN'), $t('GUL'), $t('ROSA'), $t('LILA'), $t('TURKOS'), $t('ORANGE'), $t('MÖRKBLÅ')];
// färgens namn i infopanelen: en legendarisk yta heter som ytan, annars paletten (eller den legendariska färgen)
const fargNamn = (d) => {
  if (d.yta && d.yta.startsWith('leg-')) { const l = [...LEGENDARISKA, ...FRAMTIDSYTOR, PRISMA, ...KONSOLYTOR, STJARNDAMM].find((x) => 'leg-' + x.id === d.yta); if (l) return l.namn; }
  const f = String(d.farg || '').toLowerCase(), i = FARGER.indexOf(f);
  return i >= 0 ? FARGNAMN[i] : LEGENDARISKA.find((l) => l.farg === f)?.namn || $t('EGEN FÄRG');
};
// funktionsbonusen så som kritikerna räknar den (sim/design.js betyg), och dess tak: med alla funktioner påslagna
// blir bonusen precis taket. Linser och tunna ramar räknas också som funktioner (telefonerna).
const funkBonus = (G, d) => betyg(G, d, arAv(G.dag), 1, 1, 0).funk;
const funkTak = (G, d) => betyg(G, { ...d, funktioner: linjeAv(d).FUNKTIONER.map((f) => f.id) }, arAv(G.dag), 1, 1, 0).funk;

const STEG = [
  { id: 'enhet', rubrik: $t('ENHET'), hjalp: $t('VILKEN SORTS PRYL BYGGER NI?') },
  { id: 'kaross', rubrik: $t('KAROSS'), hjalp: $t('KRITIKERNA ÄLSKAR NYA KAROSSER. FRÄSCHHETEN SJUNKER 16 % PER ÅR.') },
  { id: 'storlek', rubrik: $t('STORLEK & FORM'), hjalp: $t('FORMEN ÄR DIN. STORLEKEN ÄNDRAR INTE BETYGET.') },
  { id: 'skarm', rubrik: $t('SKÄRMTYP'), hjalp: $t('KRITIKERNAS MÅTTSTOCK. BLÅ KANT = VAD DE VÄNTAR SIG I ÅR.') },
  { id: 'selfie', rubrik: $t('SELFIEKAMERA'), hjalp: $t('EN LITEN PRICK OVANFÖR SKÄRMEN.') },
  { id: 'bak', rubrik: $t('BAKKAMEROR'), hjalp: $t('FLER LINSER KOMMER MED FORSKNING I KAMERAGRUPPEN.') },
  { id: 'chip', rubrik: $t('CHIP'), hjalp: $t('PROCESSORN STYR HUR SNABB TELEFONEN KÄNNS.') },
  { id: 'minne', rubrik: $t('MINNE'), hjalp: $t('ARBETSMINNE FÖR FART, LAGRING FÖR BILDER OCH MUSIK.') },
  { id: 'batteri', rubrik: $t('BATTERI'), hjalp: $t('STÖRRE BATTERI GÖR TELEFONEN TJOCKARE.') },
  { id: 'natos', rubrik: $t('NÄT & MJUKVARA'), hjalp: $t('SNABBARE NÄT OCH ETT BÄTTRE OPERATIVSYSTEM.') },
  { id: 'kropp', rubrik: $t('KROPP & PORTAR'), hjalp: $t('MATERIAL, HEMKNAPP, LADDPORT OCH FUNKTIONER.') },
  { id: 'farg', rubrik: $t('FÄRG & MÄRKE'), hjalp: $t('VÄLJ FÄRG, YTA OCH SÄTT DITT MÄRKE PÅ BAKSIDAN.') },
  { id: 'granska', rubrik: $t('GRANSKNING'), hjalp: $t('SÄTT PRIS, DÖP TELEFONEN OCH STARTA UTVECKLINGEN.') },
];
export const DESIGNSTEG = STEG;
const GRUPPNAMN = Object.fromEntries(GRUPPER.map((g) => [g.id, g.namn]));

export function design(A, o = {}) {
  const G = A.G;
  const linje = valjLinje(G, o), konsol = linje === 'konsol';
  // Konsolspelet har ett utkast per linje: den andra linjens väntar i G.utkastAndra tills linjen väljs igen
  // (växeln, koncepthyllan) – också när det här utkastet startas. Designern öppnar linjen man senast ritade.
  if (G.utkast && linjeAv(G.utkast).id !== linje) { const andra = G.utkastAndra; G.utkastAndra = G.utkast; G.utkast = andra && linjeAv(andra).id === linje ? andra : null; }
  else if (!G.utkast && !o.ny && G.utkastAndra && linjeAv(G.utkastAndra).id === linje) { G.utkast = G.utkastAndra; G.utkastAndra = null; }
  if (arKonsolSpel(G)) G.designLinje = linje;
  const nytt = o.ny || !G.utkast;
  if (nytt) G.utkast = o.fran ? nyDesign(G, o.fran) : nyttUtkast(G, linje);
  const d = G.utkast;
  if (konsol) forberedKonsol(G, d);
  // Ny forskning följer med till nästa telefon (Mios löfte om GPS) – också till ett utkast eller koncept som
  // gjordes medan forskningen pågick. d.kandaFunk = funktionerna som var forskade när designen senast öppnades;
  // ett gammalt utkast utan listan får inga tillägg (vi vet inte vad barnet själv stängt av).
  nyaFunktioner(G, d, Array.isArray(d.kandaFunk) ? d.kandaFunk : nytt ? [] : forskadeFunk(G, linje));
  const STEGL = konsol ? K_STEG : STEG, SISTA = STEGL.length - 1;   // telefonen 13 steg, konsolen 16
  let steg = Math.min(SISTA, o.steg ?? (G.designSteg || 0)), vy = 'auto', yaw = 0.6, pitch = 0.2, spin = o.vinkel ?? 0.6, drag = null, fel = '', skroll = { v: 0 }, skroll2 = { v: 0 }, lage = 'design';
  const hyllSkroll = { v: 0 };
  const ar = arAv(G.dag), eff = aktivaEffekter(G);
  const sattSteg = (s) => { steg = Math.max(0, Math.min(SISTA, s)); G.designSteg = steg; skroll = { v: 0 }; skroll2 = { v: 0 }; fel = ''; };
  // växeln KONSOL / TELEFON: utkastet byter plats med den andra linjens (eller blir en ny design av den linjen)
  const bytLinje = (L) => { if (L !== linje) A.go('design', { linje: L, steg: 0 }); };
  const tal = (n) => kr(n);

  // ---------- hjälp ----------
  const delStatus = (g, del) => {
    if (harDel(G, g, del.id)) return 'ok';
    const n = NOD[`del-${g}-${del.id}`]; if (!n) return 'ok';
    const s = nodStatus(G, n); return s === 'uppfinns' ? 'ar' : s === 'pagar' ? 'pagar' : 'forska';
  };
  // ---------- vallistor ----------
  // Varje steg ritar EN rullbar lista (ui.lista) med rader på 12 px: rubriker, delar, funktioner och egna rader.
  // Delarna visas nyast överst, så ny forskning syns direkt; äldre delar nås genom att rulla (hjul eller dra i kanten).
  function delRader(g) {
    const alla = DELAR[g], e = forvantan(g, ar);
    const forstaLast = alla.findIndex((x) => delStatus(g, x) !== 'ok');
    const visa = alla.filter((del, i) => delStatus(g, del) === 'ok' || i === e || i === forstaLast).reverse();
    if (g === 'selfie') visa.push({ id: 'ingen', namn: $t('INGEN'), kostnad: 0 });
    return [{ rubrik: GRUPPNAMN[g] }, ...visa.map((del) => ({ g, del }))];
  }
  // högerjusterad text i en rad; returnerar bredden så att namnet kan kapas till det som blir kvar
  const hoger = (s, x, y, c) => text(s, x, y, c, { just: 'h' });
  function delRad(g, del, y, kw) {
    const alla = DELAR[g], vald = d.val[g], valdDel = delAv(g, vald), e = forvantan(g, ar), i = alla.indexOf(del);
    const ingen = del.id === 'ingen', st = ingen ? 'ok' : delStatus(g, del);
    const arVald = ingen ? !d.selfie : (vald === del.id && (g !== 'selfie' || d.selfie));
    const pn = (x) => (x && x.ar ? prisNu(x, ar) : x?.kostnad || 0);
    const diff = pn(del) - (g === 'selfie' && !d.selfie ? 0 : pn(valdDel));
    kort(RX, y, kw, 11, { vald: arVald, av: st !== 'ok', namn: 'del-' + g + '-' + del.id, klick: st === 'ok' ? () => { if (ingen) d.selfie = false; else { d.val[g] = del.id; if (g === 'selfie') d.selfie = true; } if (g === 'batteri') d.form.djup = Math.max(d.form.djup, minDjup(d)); } : null });
    if (i === e) rect(RX + kw - 3, y + 1, 2, 9, F.bla2);
    let hw;
    if (st === 'ok') { if (!arVald) hw = hoger((diff >= 0 ? '+' : '') + tal(diff), RX + kw - 6, y + 3, diff <= 0 ? F.gron2 : F.guld); else { ikon('bock', RX + kw - 13, y + 2, F.bla2); hw = 7; } }
    else hw = hoger(st === 'ar' ? $t`ÅR ${del.ar}` : st === 'pagar' ? $t('FORSKAS NU') : $t('FORSKA'), RX + kw - 6, y + 3, F.orange2);
    text(kapa(del.namn, kw - 14 - hw), RX + 4, y + 3, st === 'ok' ? F.text : F.dim2);
  }
  function funkRad(f, y, kw, fullt) {
    const pa = d.funktioner.includes(f.id);
    kort(RX, y, kw, 11, { vald: pa, namn: 'funk-' + f.id, klick: () => { d.funktioner = pa ? d.funktioner.filter((x) => x !== f.id) : [...d.funktioner, f.id]; } });
    let hw;
    if (pa) { ikon('bock', RX + kw - 13, y + 2, F.bla2); hw = 7; } else hw = hoger('+' + tal(prisNu(f, ar)), RX + kw - 6, y + 3, fullt ? F.dim2 : F.guld);
    text(kapa(f.namn, kw - 14 - hw), RX + 4, y + 3, F.text);
  }
  function ritaRad(r, y, kw) {
    if (r.rubrik) { text(r.rubrik, RX, y + 5, F.dim); if (r.hoger) hoger(r.hoger, RX + kw, y + 5, r.hogerFarg ?? F.dim); }
    else if (r.text) text(kapa(r.text, kw), RX, y + 3, r.farg ?? F.dim2);
    else if (r.rita) r.rita(y, kw);
    else if (r.funk) funkRad(r.funk, y, kw, r.fullt);
    else delRad(r.g, r.del, y, kw);
  }
  // listan fyller y..maxY; ryms allt blir den precis så hög som raderna. Måste den rulla blir den ett helt
  // antal rader hög (ingen halv rad längst ner när man kommer in i steget). Returnerar y under listan.
  function radLista(y, rader, maxY, sk = skroll) {
    const plats = Math.max(RAD, maxY - y), rull = rader.length * RAD > plats;
    const h = rull ? Math.max(RAD, Math.floor(plats / RAD) * RAD) : Math.max(RAD, rader.length * RAD), kw = rull ? RW - 5 : RW;
    lista(RX, y, RW, h, rader.length, RAD, (i, yy) => ritaRad(rader[i], yy, kw), sk);
    return y + h + 3;
  }

  // ---------- stegens innehåll ----------
  const STEGUI = {
    enhet(y) {
      for (const e of ENHETER) {
        if (y > 156) break;
        const ok = harEnhet(G, e.id), vald = d.enhet === e.id;
        kort(RX, y, RW, 16, { vald, av: !ok, klick: ok ? () => sattEnhet(d, e.id) : null });
        // konsolspelet: telefonen är inte bolagets första enhet (konsolerna kom före)
        const info = e.id === 'telefon' && G.lage === 'konsol' ? $t('MOBILEN I FICKAN') : e.info;
        text(e.namn, RX + 4, y + 3, ok ? F.text : F.dim2); text(ok ? kapa(info, 92) : (ar < e.ar ? $t`KOMMER ${e.ar}` : $t('KRÄVER FORSKNING')), RX + 4, y + 9, ok ? F.dim : F.orange2);
        if (!ok) ikon('las', RX + RW - 10, y + 4, F.orange); y += 18;
      }
    },
    kaross(y) {
      const forstaLast = KAROSSER.findIndex((x) => !harKaross(G, x.id));
      const visa = KAROSSER.filter((k, i) => harKaross(G, k.id) || i === forstaLast);
      lista(RX, y, RW, 170 - y, visa.length, 22, (i, yy) => {
        const k = visa[i], ok = harKaross(G, k.id), vald = d.kaross === k.id, fr = Math.round(fraschhet({ kaross: k.id }, ar) * 100);
        kort(RX, yy, RW - 3, 20, { vald, av: !ok, klick: ok ? () => { d.kaross = k.id; d.form.radie = k.radie; } : null });
        text(k.namn, RX + 4, yy + 3, ok ? F.text : F.dim2);
        text(ok ? kapa(k.info, 90) : (ar < k.ar ? $t`KOMMER ${k.ar}` : $t('KRÄVER FORSKNING')), RX + 4, yy + 9, ok ? F.dim : F.orange2);
        if (ok) { text($t`FRÄSCH ${fr} %`, RX + 4, yy + 15, fr > 60 ? F.gron2 : fr > 30 ? F.guld : F.rod2); text(kr(prisNu(k, ar)), RX + RW - 8, yy + 15, F.dim, { just: 'h' }); }
      }, skroll);
    },
    storlek(y) {
      const tt = dec(tum(d), 1) + '"', fg = formAv(d.enhet);
      textB(tt, RX, y, F.text); text($t('SKÄRM'), RX + tw(tt, BIG) + 4, y + 2, F.dim); y += 11;
      let cx = RX; [$t('LITEN'), $t('LAGOM'), $t('STOR')].forEach((t, i) => { const [b, h] = storlekar(fg)[i]; cx += chip(cx, y, t, { aktiv: Math.abs(d.form.bredd - b) < 0.005 && Math.abs(d.form.hojd - h) < 0.005, klick: () => { d.form.bredd = b; d.form.hojd = h; } }) + 3; });
      y += 14;
      const sl = (namn, nyckel, min, max, fmt, steg_) => { text(namn, RX, y, F.dim); text(fmt(d.form[nyckel]), RX + RW, y, F.text, { just: 'h' }); reglage(RX, y + 7, RW, d.form[nyckel], min, max, (v) => { d.form[nyckel] = Math.round(v / steg_) * steg_; if (nyckel === 'djup') d.form.djup = Math.max(d.form.djup, minDjup(d)); if (nyckel === 'ram') d.form.ram = Math.max(minRam(G), d.form.ram); }); y += 17; };
      const cm = (v) => $t`${dec(v * 10, 1)} CM`;
      // gränserna följer enheten (en laptop kan inte bli 7 cm bred); ett stort batteri får höja taket för tjockleken
      const dMin = Math.max(fg.d[0], minDjup(d));
      sl($t('BREDD'), 'bredd', fg.b[0], fg.b[1], cm, 0.01); sl($t('HÖJD'), 'hojd', fg.h[0], fg.h[1], cm, 0.01); sl($t('TJOCKLEK'), 'djup', dMin, Math.max(fg.d[1], dMin + 0.01), cm, 0.005);
      sl($t('HÖRN'), 'radie', 0, 0.3, (v) => (v < 0.05 ? $t('SKARPA') : v < 0.12 ? $t('MJUKA') : v < 0.2 ? $t('RUNDA') : $t('KAPSEL')), 0.005);
      sl($t('SKÄRMRAM'), 'ram', minRam(G), 0.14, cm, 0.005);
    },
    skarm(y) { radLista(y, [...delRader('upplosning'), ...delRader('frekvens'), ...delRader('skarmteknik')], 170); },
    selfie(y) { radLista(y, delRader('selfie'), 170); },
    bak(y) {
      y = radLista(y, delRader('bakkamera'), 134);
      text($t('LINSER PÅ BAKSIDAN'), RX, y, F.dim); y += 7;
      const max = antalLinserTillatna(G); let cx = RX;
      for (let n = 1; n <= 4; n++) cx += chip(cx, y, String(n), { w: 16, aktiv: d.linser === n, av: n > max, klick: n <= max ? () => { d.linser = n; } : null }) + 3;
      y += 13; text($t('KAMERAÖ'), RX, y, F.dim); reglage(RX, y + 7, RW, d.form.kameraStorlek, 0.12, 0.34, (v) => { d.form.kameraStorlek = Math.round(v / 0.005) * 0.005; });
    },
    chip(y) { radLista(y, delRader('chip'), 170); },
    minne(y) { radLista(y, [...delRader('ram'), ...delRader('lagring')], 170); },
    batteri(y) { y = radLista(y, delRader('batteri'), 156); text($t`MINSTA TJOCKLEK: ${dec(minDjup(d) * 10, 1)} CM`, RX, y, F.dim2); },
    natos(y) { radLista(y, [...delRader('nat'), ...delRader('os')], 170); },
    kropp(y) {
      const hemknapp = { rita: (yy) => {
        text($t('HEMKNAPP'), RX, yy + 4, F.dim); let cx = RX + 40;
        cx += chip(cx, yy + 1, $t('JA'), { aktiv: d.hemknapp, klick: () => { d.hemknapp = true; d.form.haka = Math.max(d.form.haka, 0.12); } }) + 3;
        chip(cx, yy + 1, $t('NEJ'), { aktiv: !d.hemknapp, klick: () => { d.hemknapp = false; } });
      } };
      const delar = [...delRader('material'), hemknapp, ...delRader('port')];
      // funktioner: +0,1 var i betyget men bara upp till taket (sim/design.js betyg) – visa var man står.
      // Nyast forskade överst, som delarna.
      const funk = forskadeFunk(G).map((id) => FUNKTIONER.find((f) => f.id === id)), nu = funkBonus(G, d), tak = funkTak(G, d), fullt = nu >= tak - 1e-9;
      const funkRader = [{ rubrik: $t('FUNKTIONER'), hoger: $t`+${dec(nu, 1)} AV +${dec(tak, 1)}`, hogerFarg: fullt ? F.guld : F.dim }];
      if (funk.length) {
        funkRader.push(fullt ? { text: $t('MAX NÅTT: FLER GER INGET'), farg: F.orange2 } : { text: $t`+0,1 VAR, HÖGST +${dec(tak, 1)}` });
        for (const f of funk) funkRader.push({ funk: f, fullt });
      } else for (const r of radbryt($t('FORSKA FRAM GPS FÖR DIN FÖRSTA FUNKTION.'), RW - 5)) funkRader.push({ text: r });
      // funktionerna får en egen lista längst ner (minst rubrik, förklaring och två funktioner) så att de syns
      // utan att man rullar; material och portar rullar i listan ovanför när allt inte ryms
      const plats = Math.floor((170 - y - 3) / RAD), nF = Math.min(funkRader.length, Math.max(4, plats - delar.length));
      y = radLista(y, delar, y + Math.max(1, plats - nF) * RAD);
      radLista(y, funkRader, 170, skroll2);
    },
    farg(y) {
      text($t('FÄRG'), RX, y, F.dim); y += 7;
      FARGER.forEach((c, i) => { const x = RX + (i % 6) * 17, yy = y + Math.floor(i / 6) * 13, vald = d.farg.toLowerCase() === c, cc = parseInt(c.slice(1), 16); rect(x + 1, yy + 1, 14, 10, 0x05060f); rect(x, yy, 14, 10, cc); rect(x, yy, 14, 1, ljusa(cc, 0.3)); if (vald) ram(x - 1, yy - 1, 16, 12, F.guld); hit(x, yy, 14, 10, { klick: () => { d.farg = c; } }); });
      y += 28; text($t('YTA'), RX, y, F.dim); y += 7;
      // 🚀 kapitel 2: framtidsytorna (och PRISMA) efter de legendariska, med «NY»-märke
      const ytor = [...YTOR, ...[...LEGENDARISKA, ...FRAMTIDSYTOR, PRISMA].filter((l) => G.legendariska.includes(l.id)).map((l) => ({ id: 'leg-' + l.id, namn: l.namn, kostnad: 0, farg: l.farg, ny: FRAMTIDSYTOR.includes(l) || l === PRISMA })), ...lastaYtor(G)];
      // de fyra vanliga ytorna ryms (y 106–154); de legendariska (gåvorna) hamnar sist och nås genom att rulla
      y = radLista(y, ytor.map((yt) => ({ rita: (yy, kw) => {
        // låsta legendariska ytor (Guldpaketet, 0.8.0): ett tryck öppnar butiken
        if (yt.last) { kort(RX, yy, kw, 11, { namn: 'yta-' + yt.id, klick: () => tillButiken(A, yt.framtid ? 'framtid' : null) }); ikon('las', RX + 3, yy + 2, F.dim2); text(kapa(yt.namn, kw - 70), RX + 13, yy + 3, F.dim); text(yt.framtid ? $t('FRAMTIDSPAKETET') : $t('GULDPAKETET'), RX + kw - 6, yy + 3, yt.framtid ? F.lila2 : F.guld, { just: 'h' }); return; }
        kort(RX, yy, kw, 11, { vald: d.yta === yt.id, namn: 'yta-' + yt.id, klick: () => { d.yta = yt.id; if (yt.farg) d.farg = yt.farg; } });
        const hw = yt.kostnad ? hoger('+' + kr(yt.kostnad), RX + kw - 6, yy + 3, F.guld) : 0;
        text(kapa(yt.namn, kw - 14 - hw), RX + 4, yy + 3, yt.farg ? F.guld : F.text);
        if (yt.ny && !hw) nyMarke(RX + kw - 6, yy + 2);
      } })), y + YTOR.length * RAD);
      text($t('MÄRKE'), RX, y + 3, F.dim);
      knapp(RX + 34, y + 1, 12, 10, '-', { klick: () => { d.marke = String.fromCharCode(((d.marke.charCodeAt(0) - 65 + 25) % 26) + 65); } });
      rect(RX + 49, y, 14, 12, F.lo); textB(d.marke, RX + 56, y + 3, F.guld, { just: 'c' });
      knapp(RX + 66, y + 1, 12, 10, '+', { klick: () => { d.marke = String.fromCharCode(((d.marke.charCodeAt(0) - 65 + 1) % 26) + 65); } });
    },
    granska(y) {
      // 0.13.0 (apprapporten u5/m8): rimligt pris räknas på telefonens eget väntade betyg (delarna, designen och
      // ett vanligt bygge: 80 % puts och en bugg) – samma sorts betyg som showens RÄTT PRIS – och priset börjar där,
      // tills man själv drar i reglaget
      const est = betyg(G, d, ar, 0.8, 1, 1, eff).betyg;
      const styck = styckkostnad(G, d, eff), rim = Math.round(rimligtPris(G.dag, est, d.enhet) / 10) * 10;
      const pmin = Math.max(100, Math.round(styck * 1.05 / 10) * 10), pmax = Math.max(pmin + 100, Math.round(rim * 2.4 / 10) * 10);
      if (d.prisSatt === undefined && d.pris !== 2120 && d.pris !== 1990) d.prisSatt = true;   // koncept med eget pris
      if (!d.prisSatt) d.pris = Math.max(pmin, rim);
      const marg = Math.round((1 - styck / d.pris) * 100);
      // etiketten får plats bredvid värdet: första alternativet som ryms, annars kapas det sista
      const rad = (e, v, c = F.text) => { const plats = RW - hoger(v, RX + RW, y, c) - 4, alt = [].concat(e); text(alt.find((s) => tw(s) <= plats) ?? kapa(alt[alt.length - 1], plats), RX, y, F.dim); y += 8; };
      // tillverkningen står i panelen till vänster och kassan i toppraden: utan de raderna får namnfältet plats ovanför knapparna
      rad([$t('FABRIK (ENGÅNG)'), $t('FABRIK')], kr(fabriksPris(G, d)));
      text($t('PRIS'), RX, y + 1, F.dim); textB(kr(d.pris), RX + RW, y, F.text, { just: 'h' }); y += 9;
      reglage(RX, y + 1, RW, d.pris, pmin, pmax, (v) => { d.pris = Math.round(v / 10) * 10; d.prisSatt = true; }, { namn: 'design-pris' }); y += 10;
      rad($t('MARGINAL'), proc(marg / 100), marg < 30 ? F.rod2 : marg < 55 ? F.guld : F.gron2);
      // priset i betyget (Carl 2026-11-25): för dyrt drar betyget, billigt ger lite plus
      const pv = prisVarde(G.dag, est, d.pris, d.enhet);
      rad($t('RIMLIGT PRIS'), '~' + kr(rim) + (pv.justering ? ` ${pv.justering > 0 ? '+' : ''}${dec(pv.justering, 1)}` : ''), pv.justering < 0 ? F.rod2 : pv.justering > 0 ? F.gron2 : F.dim);
      const tk = teknik(d, ar, eff), inom = tk.per.filter((p) => p.poang >= 1).length;
      // KRAV med knappen VILKA? (u5): hoppar till steget med den första delen som är för gammal
      const gammal = tk.per.find((p) => p.poang < 1), kravF = inom >= 12 ? F.gron2 : inom >= 8 ? F.guld : F.rod2;
      const tillSteg = gammal && STEGL.findIndex((x) => x.id === STEG_FOR_GRUPP[gammal.grupp]);
      if (gammal && tillSteg >= 0) {
        const vw = Math.max(30, tw($t('VILKA?')) + 8);
        text($t('KRAV'), RX, y, F.dim); text($t`${inom} AV 13`, RX + RW - vw - 3, y, kravF, { just: 'h' });
        knapp(RX + RW - vw, y - 2, vw, 10, $t('VILKA?'), { stil: 'dim', klick: () => sattSteg(tillSteg), namn: 'design-vilka' }); y += 10;
      } else rad($t('KRAV'), $t`${inom} AV 13 DELAR I NIVÅ`, kravF);
      rad($t('KÖPARE/VECKA'), '~' + Math.round(prognos(G, d, est, d.pris)), F.text);
      const dagar = byggdagar(G, d); rad($t('BYGGTID'), isFinite(dagar) ? $t`${dagar} DAGAR` : '-', F.text);
      const falt = { x: RX, y, w: RW, h: 12 };
      rect(falt.x, falt.y, falt.w, falt.h, F.lo); ram(falt.x, falt.y, falt.w, falt.h, F.hi);
      if (!A._falt) text(kapa(d.namn || $t('TRYCK OCH SKRIV ETT NAMN'), RW - 6), RX + 3, y + 4, d.namn ? F.text : F.dim2);
      hit(falt.x, falt.y, falt.w, falt.h, { klick: () => A.textfalt(falt, d.namn, (v) => { d.namn = v; }, 18), namn: 'design-namn' });
    },
  };
  // konsolens steg (design-konsol.js) ritar i samma högerpanel med samma listor och knappar
  const UI_STEG = konsol ? konsolSteg({ G, d, A, ar, eff, radLista, hoger, tal, skroll: () => skroll, FARGER, fargNamn, forskadeFunk, funkBonus, funkTak, sattEnhet: (id) => sattKonsolEnhet(G, d, id) }) : STEGUI;

  // konsolen ses lite mer ovanifrån än telefonen (den står på golvet med handkontrollen bredvid)
  function vinkel() { return vy === 'auto' ? [spin, konsol ? 0.32 : 0.2] : vy === 'manuell' ? [yaw, pitch] : { fram: [0, 0.22], bak: [Math.PI, 0.22], sida: [Math.PI / 2, 0.22], under: [0.3, -1.1] }[vy]; }
  function studio(ctx) {
    const { x, y, w, h } = HAL, golv = y + 120;
    for (let j = 0; j < h; j++) rect(x, y + j, w, 1, j < 120 ? mixa(0x1c2050, 0x0e1230, j / 120) : mixa(0x23234e, 0x15153a, (j - 120) / 54));
    rect(x, golv, w, 1, 0x3a3a70);
    // golvsken under telefonen: ellips rad för rad, tre ljusnivåer
    for (let j = -9; j <= 9; j++) { const hw = Math.round(64 * Math.sqrt(1 - (j / 9) ** 2)); for (const [f, a] of [[1, 0.07], [0.7, 0.08], [0.4, 0.1]]) { ctx.fillStyle = `rgba(80,120,255,${a})`; ctx.fillRect(x + w / 2 - Math.round(hw * f), golv + 26 + j, Math.round(hw * f) * 2, 1); } }
    ctx.fillStyle = 'rgba(79,240,255,.06)'; ctx.fillRect(x, y, 24, h); ctx.fillStyle = 'rgba(255,64,200,.06)'; ctx.fillRect(x + w - 24, y, 24, h);
  }
  function konceptHylla() {
    text($t('KONCEPTHYLLAN'), RX, 30, F.guld);
    const n = G.koncept.length;
    if (!n) stycke($t('HÄR SPARAS DESIGNER SOM INTE STARTATS. TRYCK SPARA I GRANSKNINGEN.'), RX, 42, RW, F.dim);
    // 8 kort ryms (y 39–183, TILLBAKA på 188); fler rullar. Konceptet laddas med sitt id, så det lämnar hyllan när det startas.
    const kw = n * 18 > 144 ? RW - 5 : RW;
    // konsolspelet: hyllan har båda linjerna – en ikon visar vilken, och konceptet öppnas i sin linjes granskning
    // (ett utkast av den andra linjen väntar under tiden i G.utkastAndra)
    const kSpel = arKonsolSpel(G);
    if (n) lista(RX, 39, RW, Math.min(144, n * 18), n, 18, (i, y) => {
      const c = G.koncept[i], ck = linjeAv(c).id === 'konsol', iw = kSpel ? 10 : 0;
      kort(RX, y, kw, 17, { namn: 'koncept-' + i, klick: () => {
        const cl = linjeAv(c).id;
        if (G.utkast && linjeAv(G.utkast).id !== cl) G.utkastAndra = G.utkast;
        G.utkast = JSON.parse(JSON.stringify(c)); A.go('design', { steg: cl === 'konsol' ? K_STEG.length - 1 : 12, ...(kSpel ? { linje: cl } : {}) });
      } });
      text(kapa(c.namn || $t('NAMNLÖS'), kw - 8 - iw), RX + 4, y + 3, F.text);
      text(kapa(kr(c.pris) + ' · ' + (ck ? kEnhetAv(c.enhet).namn : dec(tum(c), 1) + '"'), kw - 8), RX + 4, y + 10, F.dim);
      if (kSpel) ikon(ck ? 'kontroll' : 'telefon', RX + kw - 10, y + 2, ck ? F.lila2 : F.bla2);
    }, hyllSkroll);
    knapp(RX, 188, RW, 10, $t('TILLBAKA'), { stil: 'morkt', klick: () => { lage = 'design'; } });
  }

  return {
    tid: false,
    // ingen exit(): d är alltid samma objekt som G.utkast, så ändringar sparas ändå. En exit som skrev
    // tillbaka d ångrade avsiktliga byten (koncepthyllan, BÖRJA OM och nollningen vid STARTA UTVECKLING).
    ner(x, y) { if (x >= HAL.x && x < HAL.x + HAL.w && y >= HAL.y && y < HAL.y + HAL.h) { const a = vinkel(); drag = { x, y, yaw: a[0], pitch: a[1] }; } },
    flytta(x, y) { if (drag && U.mus.ned) { vy = 'manuell'; yaw = drag.yaw + (x - drag.x) * 0.035; pitch = klamp(drag.pitch + (y - drag.y) * 0.03, -1.3, 1.3); } },
    upp() { drag = null; },
    tangent(e) { if (e.key === 'ArrowRight') { sattSteg(steg + 1); return true; } if (e.key === 'ArrowLeft') { sattSteg(steg - 1); return true; } return false; },
    rita(ctx, dt) {
      if (vy === 'auto' && o.vinkel == null) spin += dt * 0.9;   // o.vinkel: stilla till butiksbilderna
      const styck = styckkostnad(G, d, eff), st = STEGL[steg];
      rect(0, 14, W, 11, 0x0a0d1a);
      // konsolspelet med telefonavdelning: växeln KONSOL / TELEFON efter DESIGNSTUDIO (bolagsnamnet får då vika)
      const vaxel = arKonsolSpel(G) && !!G.flaggor.mobil, hx = vaxel ? 137 : 58;
      if (vaxel) {
        knapp(58, 15, 36, 9, $t('KONSOL'), { stil: 'dim', aktiv: konsol, klick: () => bytLinje('konsol'), namn: 'design-linje-konsol' });
        knapp(96, 15, 38, 9, $t('TELEFON'), { stil: 'dim', aktiv: !konsol, klick: () => bytLinje('telefon'), namn: 'design-linje-telefon' });
      }
      // rubrikraden slutar före KONCEPT-knappen (x W − 146) även med långa bolagsnamn
      const svans = $t(' · TIDEN STÅR STILL'), fore = ar + ' · ';
      if (vaxel) text(kapa(ar + svans, W - 146 - 4 - hx), hx, 17, F.dim);
      else { const rx = Math.max(58, 4 + tw($t('DESIGNSTUDIO')) + 5);   // långa rubriker på andra språk skjuter raden åt höger
        text(fore + kapa(G.bolag.namn, W - 146 - 4 - rx - tw(fore) - tw(svans)) + svans, rx, 17, F.dim); }
      text($t('DESIGNSTUDIO'), 4, 17, F.guld);
      knapp(W - 76, 15, 72, 9, $t('TILL KONTORET'), { stil: 'orange', klick: () => A.go('kontor'), namn: 'design-kontoret' });
      knapp(W - 146, 15, 66, 9, $t`KONCEPT (${G.koncept.length})`, { stil: 'morkt', namn: 'design-koncept', klick: () => { lage = lage === 'koncept' ? 'design' : 'koncept'; } });
      panel(2, 26, 96, 58);
      text($t('ATT TILLVERKA'), 6, 30, F.dim); textB(kr(styck), 6, 37, F.guld);
      if (konsol) {
        // konsolen: formen (den visar också enheten), färgen och spelet i lådan
        text(kapa(d.namn || $t('NAMNLÖS KONSOL'), 88), 6, 48, F.text);
        text(kapa((K_KAROSSER.find((k) => k.id === d.kaross) || K_KAROSSER[0]).namn, 88), 6, 56, F.dim);
        text(kapa(fargNamnKonsol(d, fargNamn), 88), 6, 64, F.dim);
        text(kapa(d.packin ? $t`I LÅDAN: ${d.packin.titel}` : $t('INGET SPEL I LÅDAN'), 88), 6, 72, F.dim2);
      } else {
        text(kapa(d.namn || $t('NAMNLÖS TELEFON'), 88), 6, 48, F.text);
        text(kapa($t`${dec(tum(d), 1)}" SKÄRM · ${fargNamn(d)}`, 88), 6, 56, F.dim);
        text($t`${dec(d.form.bredd * 10, 1)} × ${dec(d.form.hojd * 10, 1)} × ${dec(d.form.djup * 10, 1)} CM`, 6, 64, F.dim);
        text((KAROSSER.find((k) => k.id === d.kaross) || KAROSSER[0]).namn, 6, 72, F.dim2);
      }
      const sak = konsol ? $t('KONSOLEN') : $t('TELEFONEN');
      // 0.13.0 (u3): medan guiden pågår står Mios ruta här, så VY, RITAS SOM och BÖRJA OM göms (de behövs inte i guiden)
      const lage3d = G.installningar.telefon !== 'pixel';
      if (!guidenPagar(G)) {
      text($t('VY'), 4, 89, F.dim);
      [['auto', $t('AUTO')], ['manuell', $t('FRI')], ['fram', $t('FRAM')], ['bak', $t('BAK')], ['sida', $t('SIDA')], ['under', $t('UNDER')]].forEach(([id, t], i) => knapp(4 + (i % 2) * 48, 96 + Math.floor(i / 2) * 13, 44, 10, t, { stil: 'dim', aktiv: vy === id, klick: () => { vy = id; } }));
      text($t`${sak} RITAS SOM`, 4, 140, F.dim);
      knapp(4, 148, 44, 10, $t('RIKTIG 3D'), { stil: 'dim', aktiv: lage3d, klick: () => { G.installningar.telefon = '3d'; } });
      knapp(52, 148, 44, 10, $t('PIXEL'), { stil: 'dim', aktiv: !lage3d, klick: () => { G.installningar.telefon = 'pixel'; } });
      text($t`DRA I ${sak}`, 4, 166, F.dim2); text($t('FÖR ATT VRIDA DEN'), 4, 173, F.dim2);
      knapp(4, 186, 92, 11, $t('BÖRJA OM'), { stil: 'dim', klick: () => { G.utkast = null; A.go('design', { ny: true, steg: 0, ...(konsol || arKonsolSpel(G) ? { linje } : {}) }); } });
      }
      studio(ctx);
      const a = vinkel();
      if (konsol && (!lage3d || !Vy3d.harGL())) {
        // pixelkonsolen (40 × 28) tre gånger förstorad, stående på golvet med en skugga under
        for (let j = -3; j <= 3; j++) { const hw = Math.round(66 * Math.sqrt(1 - (j / 4) ** 2)); ctx.fillStyle = 'rgba(5,6,15,.35)'; ctx.fillRect(HAL.x + 88 - hw, HAL.y + 125 + j, hw * 2, 1); }
        visaKonsol({ x: HAL.x + 28, y: HAL.y + 43, w: 120, h: 84 }, d, { pixel: true, ctx });
      } else if (konsol) visaKonsol(HAL, d, { vy, spin, yaw: a[0], pitch: a[1], ctx });
      else Vy3d.visa(HAL, telAv(d), { vy, spin, yaw: a[0], pitch: a[1], pixel: !lage3d, ctx });
      ram(HAL.x - 1, HAL.y - 1, HAL.w + 2, HAL.h + 2, F.hi);
      panel(RX - 2, 26, RW + 4, 174);
      if (lage === 'koncept') { konceptHylla(); } else {
        text($t`STEG ${steg + 1} AV ${STEGL.length}`, RX, 30, F.bla2);
        textB(st.rubrik, RX, 38, F.guld);
        let y = 48; for (const r of radbryt(st.hjalp, RW)) { text(r, RX, y, F.dim); y += 7; }
        UI_STEG[st.id](y + 2);
        // Carls val 17 dec (rapporten u2): knapparna nederst är 16 bildpunkter höga (var 10)
        if (fel) text(kapa(fel, RW), RX, 157, F.rod2);
        if (steg > 0) knapp(RX, 166, 46, 16, $t('TILLBAKA'), { stil: 'morkt', klick: () => sattSteg(steg - 1) });
        if (steg < SISTA) { knapp(RX + (steg > 0 ? 52 : 0), 166, steg > 0 ? 48 : RW, 16, $t('FORTSÄTT'), { stil: 'bla', klick: () => sattSteg(steg + 1), namn: 'design-fortsatt' }); knapp(RX, 184, RW, 16, $t('HOPPA TILL GRANSKNING'), { stil: 'dim', klick: () => sattSteg(SISTA), namn: 'design-hoppa' }); }
        else {
          // konsolen: ett spel i lådan som konsolen inte klarar (delar bytta efteråt) stoppar också starten
          let k = kanStarta(G, d); if (k.ok && konsol) k = konsolKontroll(d);
          knapp(RX + 52, 166, 48, 16, $t('SPARA'), { stil: 'morkt', klick: () => {
            const alla = [JSON.parse(JSON.stringify(d)), ...G.koncept.filter((c) => c.id !== d.id)];
            G.koncept = alla.slice(0, KONCEPT_TAK);
            fel = alla.length > KONCEPT_TAK ? $t('SPARAD, ÄLDSTA FÖLL BORT') : $t('SPARAD PÅ KONCEPTHYLLAN');
          } });
          knapp(RX, 184, RW, 16, k.ok ? $t('STARTA UTVECKLING') : kapa(k.fel, RW - 6), { stil: 'gron', av: !k.ok, namn: 'design-starta', klick: () => {
            const r = startaUtveckling(G, d); if (!r.ok) { fel = r.fel; A.ljud('fel'); return; }
            G.utkast = null; G.designSteg = 0; A.ljud('klar'); A.spelaTid(); A.go('kontor');
          } });
        }
      }
      // stegraden: telefonens 13 rutor à 29 px, konsolens 16 à 23 px (centrerade)
      const pv = STEGL.length > 13 ? 23 : 29, bw = pv - 2, x0 = STEGL.length > 13 ? Math.floor((W - (STEGL.length - 1) * pv - bw) / 2) : 4;
      // 0.13.0 (u5): stegen är 15 bildpunkter höga (designern har ingen flikrad, så raden når ritytans nederkant)
      STEGL.forEach((s, i) => { const px = x0 + i * pv, valt = i === steg, klar = i < steg; rect(px + 1, 204, bw, 15, 0x05060f); rect(px, 203, bw, 15, valt ? F.bla : klar ? mixa(F.gron, F.panel, 0.3) : F.panel2); text(String(i + 1), px + Math.floor(bw / 2), 208, valt || klar ? F.text : F.dim2, { just: 'c' }); hit(px, 203, bw, 15, { klick: () => sattSteg(i), namn: 'design-steg-' + (i + 1) }); });
      hud(A);
    },
  };
}
// Vilken linje designern ritar: den begärda (växeln, koncepthyllan), annars utkastets, annars den som senast valdes
// i växeln. Snabbstarten ritar bara telefoner; konsolspelet telefoner först när telefonavdelningen är öppen.
function valjLinje(G, o) {
  const kSpel = arKonsolSpel(G);
  let L = o.linje || (o.fran && linjeAv(o.fran).id) || (G.utkast && !o.ny && linjeAv(G.utkast).id) || G.designLinje || (kSpel ? 'konsol' : 'telefon');
  if (L === 'telefon' && kSpel && !G.flaggor.mobil) L = 'konsol';
  if (L === 'konsol' && !kSpel) L = 'telefon';
  return L;
}
const nyttUtkast = (G, linje) => { const bas = senasteDesign(G, linje); return bas ? nyDesign(G, bas) : nyDesign(G, null, linje); };
// Nästa design utgår från den senast startade av samma linje (bygget som pågår, annars den senast lanserade). Nya
// funktioner läggs till av nyaFunktioner() när designern öppnas. Delarna byter man själv; granskningens KRAV visar
// vad som släpar. Spelet i lådan byts av forberedKonsol() mot nästa lediga.
function senasteDesign(G, linje = 'telefon') {
  const av = (p) => linjeAv(p.design).id === linje;
  const p = G.projekt.filter(av).pop() || G.produkter.filter(av).pop(); if (!p) return null;
  const d = JSON.parse(JSON.stringify(p.design)); d.namn = '';
  return d;
}
// forskade funktioner, nyast forskad först (linjens funktioner och nodnycklar: funk-gps, kfunk-bakat)
const forskadeFunk = (G, L = 'telefon') => { const Li = linjeAv(L), k = Li.nyckel.funk + '-'; return Li.FUNKTIONER.filter((f) => harFunktion(G, f.id, L)).map((f) => f.id)
  .sort((a, b) => G.forskning.klara.lastIndexOf(k + b) - G.forskning.klara.lastIndexOf(k + a)); };
// Slår på funktioner som är forskade men inte fanns i 'kanda' – nyast först och bara så länge de höjer betyget
// (bonusen har ett tak). En funktion som redan var känd och är avstängd har barnet valt bort, den rörs inte.
function nyaFunktioner(G, d, kanda) {
  const L = linjeAv(d).id;
  d.funktioner ||= [];
  for (const id of forskadeFunk(G, L)) {
    if (kanda.includes(id) || d.funktioner.includes(id)) continue;
    if (funkBonus(G, d) >= funkTak(G, d) - 1e-9) break;
    d.funktioner.push(id);
  }
  d.kandaFunk = forskadeFunk(G, L);
}
// Konsolens enhet: formen följer med (nyaste forskade formen för enheten) och priset skalas med enhetens prisnivå
// (en fickkonsol är värd 60 % av en hemkonsol med samma betyg).
function sattKonsolEnhet(G, d, id) {
  if (d.enhet === id) return;
  const fore = kEnhetAv(d.enhet).pris;
  d.enhet = id;
  const k = [...K_KAROSSER].reverse().find((x) => x.enhet === id && harKaross(G, x.id, 'konsol'));
  if (k && (K_KAROSSER.find((x) => x.id === d.kaross)?.enhet !== id)) d.kaross = k.id;
  d.pris = Math.max(100, Math.round(d.pris * kEnhetAv(id).pris / fore / 10) * 10);
}
// Formens gränser per enhet (modellenhet 1 = 10 cm): f = förvalet (bredd, höjd, tjocklek), b/h/d = reglagens
// [min, max]. LITEN/LAGOM/STOR = förvalet × 0,87 / 1 / 1,13 (telefonen behåller sina egna tre storlekar).
const FORM = {
  telefon: { f: [0.69, 1.09, 0.11], b: [0.5, 1.0], h: [0.9, 1.9], d: [0.06, 0.2], storlekar: [[0.6, 1.0], [0.69, 1.09], [0.78, 1.4]] },
  platta: { f: [1.5, 2.0, 0.08], b: [1.2, 2.2], h: [1.6, 2.8], d: [0.05, 0.15] },
  laptop: { f: [2.4, 1.6, 0.15], b: [1.8, 3.6], h: [1.2, 2.4], d: [0.1, 0.25] },
  klocka: { f: [0.42, 0.5, 0.11], b: [0.3, 0.6], h: [0.35, 0.7], d: [0.06, 0.2] },
  horlurar: { f: [0.5, 0.62, 0.22], b: [0.35, 0.7], h: [0.45, 0.85], d: [0.12, 0.3] },
  vikbar: { f: [0.74, 1.62, 0.09], b: [0.6, 0.9], h: [1.3, 1.9], d: [0.06, 0.2] },
};
const formAv = (enhet) => FORM[enhet] || FORM.telefon;
const storlekar = (fg) => fg.storlekar || [0.87, 1, 1.13].map((k) => [Math.round(fg.f[0] * k * 100) / 100, Math.round(fg.f[1] * k * 100) / 100]);
function sattEnhet(d, id) {
  d.enhet = id;
  const f = formAv(id).f;
  // batteriet bestämmer minsta tjocklek (som reglaget och startaUtveckling): en platta blir aldrig tunnare än batteriet
  d.form.bredd = f[0]; d.form.hojd = f[1]; d.form.djup = Math.max(f[2], minDjup(d));
}
