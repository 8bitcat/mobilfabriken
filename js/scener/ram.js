// Ramen runt spelet: HUD:en överst (bolag, kassa, FP, team, rykte, hastighet) och flikraden nederst.
import { U, F, W, rect, ram, text, textB, knapp, ikon, hit, markera, inne, tw, kapa, ljusa, morka, mixa, BIG } from '../core/ui.js';
import { kr, dec, datumText, arsdel, arAv } from '../sim/bas.js';
import { ljudPa, sattLjud } from '../core/ljud.js';
import { kontorsVarden } from '../sim/kontor.js';
import { gavaKlar } from './gavor.js';
import { $t, LANG_INFO } from '../core/i18n.js';
import { arSupporter } from '../core/kop.js';
import { butikSyns, tillButiken } from '../core/butikslank.js';

export const INNEHALL = { y: 14, h: 188 };   // ytan mellan HUD och flikrad
export const FLIKAR = [
  { id: 'kontor', namn: $t('KONTOR'), ikon: 'hus' },
  { id: 'telefoner', namn: $t('TELEFONER'), ikon: 'telefon' },
  { id: 'bolaget', namn: $t('BOLAGET'), ikon: 'graf' },
  { id: 'personal', namn: $t('PERSONAL'), ikon: 'team' },
  { id: 'bygg', namn: $t('BYGG'), ikon: 'hammare', farg: F.orange },
  { id: 'design', namn: $t('DESIGN'), ikon: 'penna', farg: F.gron },
  { id: 'forskning', namn: $t('FORSKNING'), ikon: 'kolv' },
  { id: 'nyheter', namn: $t('NYHETER'), ikon: 'tidning' },
  { id: 'kompis', namn: $t('KOMPISAR'), ikon: 'team' },
];

export function hud(A) {
  const G = A.G, b = G.bolag;
  rect(0, 0, W, 14, 0x0a0d1a); rect(0, 13, W, 1, F.hi);
  // kontorsknappen (Carl 2026-11-25: "vi behöver också ha en knapp till kontoret högst upp i vänstra hörnet"): huset tar
  // alltid till KONTORET, från vilken skärm som helst. Namnet och datumet bredvid öppnar BOLAGET som förut.
  const iKontoret = A.scenNamn === 'kontor', hovH = inne(0, 0, 13, 13);
  const hc = iKontoret ? F.bla : hovH ? ljusa(F.gron, 0.12) : F.gron;
  rect(1, 1, 11, 11, hc); rect(1, 1, 11, 1, ljusa(hc, 0.3)); rect(1, 11, 11, 1, morka(hc, 0.3));
  ikon('hus', 3, 3, F.text);
  hit(0, 0, 13, 13, { klick: () => { if (A.scenNamn !== 'kontor') A.go('kontor'); }, namn: 'hud-kontor' });
  // namnet kapas i pixlar så att det slutar före KASSA (x 96); datumet är högst 43 px brett (slutar x 58),
  // så årslinjen börjar på x 61 och täcker aldrig årtalets sista siffra
  text(kapa(b.namn, 78), 15, 2, F.text);
  text(datumText(G.dag), 15, 8, F.dim);
  const del = arsdel(G.dag) - arAv(G.dag);
  if (!LANG_INFO?.rtl) { rect(61, 9, 31, 3, F.lo); rect(61, 9, Math.round(31 * del), 3, F.bla); }   // det arabiska datumet är bredare
  hit(13, 0, 81, 13, { klick: () => A.go('bolaget'), namn: 'hud-bolag' });
  // plus: guldplus efter värdet som öppnar butiken (0.9.0, bara där butiken finns), aldrig förbi slut (nästa cell)
  const cell = (x, ik, ikc, etikett, varde, vc, namn, klick, plus = null) => {
    // arabiskan är för hög för två rader i den 14 px höga raden: ikonen räcker som etikett och värdet centreras
    if (LANG_INFO?.rtl) { ikon(ik, x, 3, ikc); text(varde, x + 9, 5, vc); }
    else { ikon(ik, x, 3, ikc); text(etikett, x + 9, 2, F.dim2); text(varde, x + 9, 8, vc); }
    if (klick) hit(x - 1, 0, 50, 13, { klick, namn });
    if (plus) {
      const px = Math.min(x + 9 + Math.max(LANG_INFO?.rtl ? 0 : tw(etikett), tw(varde)) + 2, plus.slut - 8), hov = inne(px - 1, 0, 9, 13);
      const c = hov ? ljusa(F.guld, 0.2) : F.guld;
      rect(px, 3, 7, 7, c); rect(px, 3, 7, 1, ljusa(c, 0.35)); rect(px, 9, 7, 1, morka(c, 0.35));
      rect(px + 3, 4, 1, 5, 0x1a1300); rect(px + 1, 6, 5, 1, 0x1a1300);
      hit(px - 1, 0, 9, 13, { klick: () => tillButiken(A, plus.vad), namn: namn + '-plus' });
    }
  };
  const butik = butikSyns();
  // med guldplus skrivs kassan kort från en miljon (2,4 MKR), så att plusset får plats före FP
  cell(96, 'pengar', F.gron, $t('KASSA'), kr(b.kassa, b.kassa >= (butik ? 1e6 : 1e7)), b.kassa < 0 ? F.rod2 : F.text, 'hud-kassa', () => A.go('bolaget'), butik ? { vad: 'pengar', slut: 157 } : null);
  cell(158, 'fp', F.bla2, $t('FP'), String(Math.floor(b.fp)), F.text, 'hud-fp', () => A.go('forskning'), butik ? { vad: 'fp', slut: 195 } : null);
  const v = kontorsVarden(G);
  cell(196, 'team', F.lila2, $t('TEAM'), `${G.personal.length}/${v.bord}`, F.text, 'hud-team', () => A.go('personal'));
  cell(232, 'stjarna', F.guld, $t('RYKTE'), dec(b.rykte, 2), F.text, 'hud-rykte', () => A.go('bolaget'));
  // hastighet
  // SUPPORTER (köp i appen, js/core/kop.js): 8× en gång till ger 16×
  const sup = arSupporter();
  const fart = [[0, 'paus'], [1, '1×'], [2, '2×'], [4, '4×'], [sup && G.fart === 16 ? 16 : 8, sup && G.fart === 16 ? '16' : '8×']];
  let x = 270;
  for (const [f, t] of fart) {
    const aktiv = G.fart === f, w = 13;
    const c = aktiv ? F.bla : inne(x, 1, w, 11) ? F.panel3 : F.panel2;
    rect(x, 1, w, 11, c); rect(x, 1, w, 1, ljusa(c, 0.25));
    if (t === 'paus') ikon('paus', x + 3, 3, aktiv ? F.text : F.dim); else text(t, x + 7, 4, aktiv ? F.text : F.dim, { just: 'c' });
    // 8× en gång till utan Supporter: rutan om 16× och vägen till butiken (0.8.0, bara i appen)
    hit(x, 1, w, 11, { klick: () => { if (!sup && f === 8 && G.fart === 8 && butikSyns()) G.ko.push({ typ: 'brist', vad: 'fart', dag: G.dag }); A.sattFart(sup && f >= 8 && G.fart === f ? (f === 8 ? 16 : 8) : f); }, namn: 'fart-' + (f === 16 ? 8 : f) });
    x += w + 1;
  }
  // gåva, ljud, meny
  const gava = gavaKlar(G);   // gåvoserien räknas per bolag (fynd 36)
  ikon('gava', 343, 3, gava ? F.guld : F.dim); if (gava && Math.floor(A.t * 2) % 2) rect(349, 2, 2, 2, F.rod2);
  hit(341, 0, 11, 13, { klick: () => A.go('gavor'), namn: 'hud-gava' });
  ikon(ljudPa() ? 'ljud' : 'tyst', 355, 3, F.dim); hit(353, 0, 11, 13, { klick: () => { sattLjud(!ljudPa()); A.G.installningar.ljud = ljudPa(); } });
  ikon('meny', 368, 3, F.dim); hit(365, 0, 14, 13, { klick: () => A.go('meny'), namn: 'hud-meny' });
}

// Konsolspelet (G.lage 'konsol'): nio flikar. Scenen 'telefoner' heter KONSOLER (den visar telefonerna också när
// telefonavdelningen är öppen) och STUDIOS är spelstudiornas förfrågningar, spelbiblioteket och egna spel.
export const K_FLIKAR = [
  { id: 'kontor', namn: $t('KONTOR'), ikon: 'hus' },
  { id: 'telefoner', namn: $t('KONSOLER'), ikon: 'kontroll' },
  { id: 'studios', namn: $t('STUDIOS'), ikon: 'kassett', farg: F.lila2 },
  { id: 'bolaget', namn: $t('BOLAGET'), ikon: 'graf' },
  { id: 'personal', namn: $t('PERSONAL'), ikon: 'team' },
  { id: 'bygg', namn: $t('BYGG'), ikon: 'hammare', farg: F.orange },
  { id: 'design', namn: $t('DESIGN'), ikon: 'penna', farg: F.gron },
  { id: 'forskning', namn: $t('FORSKNING'), ikon: 'kolv' },
  { id: 'nyheter', namn: $t('NYHETER'), ikon: 'tidning' },
  { id: 'kompis', namn: $t('KOMPISAR'), ikon: 'team' },
];
export const flikarFor = (G) => (G?.lage === 'konsol' ? K_FLIKAR : FLIKAR);

// 0.9.0 (Carl 2026-12-09: "menyer som är mer intuitiva", "tydligare vägar till köpet"): flikarna är grupperade.
// Raden visar grupperna; den grupp man står i fälls ut och visar sina delar (KONTOR → KONTOR · BYGG · PERSONAL,
// TELEFONER → TELEFONER · DESIGN, BOLAGET → BOLAGET · NYHETER). BUTIK är en egen flik där butiken finns.
// En dold del har ändå sin markering (flik-<id>) på gruppen, så att Mio och testerna hittar vägen dit, och
// dolda['flik-<id>'] säger vilken grupp man ska trycka på först (handledning.js).
const GRUPPER = [
  { id: 'kontor', del: ['kontor', 'bygg', 'personal'] },
  { id: 'telefoner', del: ['telefoner', 'design'], mal: (G) => (G.produkter.length || G.projekt.length ? 'telefoner' : 'design') },
  { id: 'studios', del: ['studios'], konsol: true },
  { id: 'forskning', del: ['forskning'] },
  { id: 'bolaget', del: ['bolaget', 'nyheter', 'kompis'] },
  { id: 'butik', del: ['butik'], butik: true },
];
const BUTIKSFLIK = { id: 'butik', namn: $t('BUTIK'), ikon: 'pengar', farg: F.guld };
export const dolda = {};
export function flikLayout(G, aktiv) {
  const lista = flikarFor(G), flik = (id) => (id === 'butik' ? BUTIKSFLIK : lista.find((f) => f.id === id));
  const grupper = GRUPPER.filter((g) => (!g.konsol || G?.lage === 'konsol') && (!g.butik || butikSyns()));
  const celler = [], skuggor = [];
  for (const g of grupper) {
    const oppen = g.del.includes(aktiv) && g.del.length > 1, f0 = flik(g.del[0]);
    if (oppen) g.del.forEach((id, j) => { const f = flik(id); celler.push({ ...f, grupp: g, sub: true, forsta: j === 0, sista: j === g.del.length - 1 }); });
    else { const c = { ...f0, grupp: g, mal: g.mal ? g.mal(G) : g.del[0] }; celler.push(c); g.del.slice(1).forEach((id) => skuggor.push({ id, c, gnamn: f0.namn })); }
  }
  // bredd efter namnet (ikon + text), resten delas lika; ryms det inte tappar flikarna ikonen och kapas
  let nat = celler.map((c) => tw(c.namn) + 18), sum = nat.reduce((a, b) => a + b, 0);
  const ikoner = sum <= W;
  if (!ikoner) { nat = celler.map((c) => tw(c.namn) + 6); sum = nat.reduce((a, b) => a + b, 0); }
  const extra = W - sum, bredder = extra >= 0 ? nat.map((n) => n + Math.floor(extra / celler.length)) : nat.map((n) => Math.floor(n * W / sum));
  let x = Math.max(0, Math.floor((W - bredder.reduce((a, b) => a + b, 0)) / 2));
  celler.forEach((c, i) => { c.x = x; c.w = bredder[i]; c.ikoner = ikoner; x += c.w; });
  return { celler, skuggor };
}
export function flikrad(A, aktiv) {
  const y = 202, { celler, skuggor } = flikLayout(A.G, aktiv);
  rect(0, y, W, 14, 0x0a0d1a); rect(0, y, W, 1, F.hi);
  for (const k of Object.keys(dolda)) delete dolda[k];
  // den öppna gruppen: ett gemensamt fält bakom delarna
  const sub = celler.filter((c) => c.sub);
  if (sub.length) { const gx = sub[0].x, gw = sub[sub.length - 1].x + sub[sub.length - 1].w - gx; rect(gx + 1, y + 1, gw - 2, 13, F.panel); rect(gx + 1, y + 1, gw - 2, 1, F.bla2); }
  for (const c of celler) {
    const valt = c.id === aktiv, hov = inne(c.x, y, c.w, 14), w = c.w, x = c.x;
    const bas = valt ? (c.farg ? mixa(c.farg, F.panel, 0.55) : F.panel3) : hov ? F.panel2 : c.sub ? F.panel : 0x0a0d1a;
    rect(x + 1, y + 2, w - 2, 12, bas);
    if (c.farg) rect(x + 1, y + 2, w - 2, 1, c.farg);
    if (valt) rect(x + 1, y + 13, w - 2, 1, c.farg || F.bla2);
    if (c.sub && !c.sista) rect(x + w - 1, y + 4, 1, 8, F.hi);
    const tc = valt ? F.text : c.id === 'butik' ? F.guld : F.dim, ic = valt ? (c.farg || F.bla2) : c.id === 'butik' ? F.guld : F.dim2;
    const namn = kapa(c.namn, w - (c.ikoner ? 14 : 4));
    if (c.ikoner) { const bw = tw(namn) + 11, bx = x + Math.max(2, Math.floor((w - bw) / 2)); ikon(c.ikon, bx, y + 5, ic); text(namn, bx + 11, y + 6, tc); }
    else text(namn, x + Math.floor(w / 2), y + 6, tc, { just: 'c' });
    const mal = c.mal || c.id;
    hit(x, y, w, 14, { klick: () => (mal === 'butik' ? tillButiken(A) : A.go(mal)), namn: 'flik-' + c.id });
  }
  for (const s of skuggor) { markera('flik-' + s.id, s.c.x, y, s.c.w, 14); dolda['flik-' + s.id] = s.gnamn; }
}
// rubrikrad överst i innehållet: rubrik + underrad (+ "tiden står still")
export function rubrik(text1, rad2, o = {}) {
  textB(text1, 6, 18, F.text);
  const x = 6 + tw(text1, BIG) + 6;
  if (rad2) text(rad2, x, 20, F.dim);
}
