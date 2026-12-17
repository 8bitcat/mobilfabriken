// Ramen runt spelet: HUD:en överst (bolag, kassa, FP, team, rykte, hastighet) och flikraden nederst.
import { U, F, W, CH, rect, ram, text, textB, knapp, ikon, hit, markera, inne, tw, kapa, ljusa, morka, mixa, iRitytan, BIG } from '../core/ui.js';
import { kr, dec, datumText, arsdel, arAv } from '../sim/bas.js';
import { kontorsVarden } from '../sim/kontor.js';
import { gavaKlar } from './gavor.js';
import { $t, LANG_INFO } from '../core/i18n.js';
import { arSupporter } from '../core/kop.js';
import { butikSyns, tillButiken } from '../core/butikslank.js';

let fartRutaVisad = false;   // rutan «16× FART MED SUPPORTER» högst en gång per spelpass (u1)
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

// 0.13.0 (apprapporten 17 dec, u1): toppraden är 22 bildpunkter hög (40 pt på en iPhone) och ritas i ritytans egna
// koordinater (iRitytan), ovanför scenens innehåll som förskjuts 8 bildpunkter (ui.js OY). Rutorna har egna ytor som inte
// överlappar, guldplusset står bara vid KASSA, fem fartknappar blev två (❚❚ och en knapp som stegar 1× → 2× → 4× → 8×),
// och ☰ har texten MENY. Ljudknappen finns i MENY (LJUD och MUSIK).
export const TOPP_H = 22, FLIK_H = 18;
// guiden pågår (stegen 1 …, inte välkomstrutan): designern gömmer VY-knapparna, notiserna lägger mållappen överst (u3)
export const guidenPagar = (G) => { const h = G?.handledning; return !!(h && !h.klar && !h.av && h.steg > 0); };
export const FARTER = [1, 2, 4, 8];
// nästa fart när man trycker på fartknappen: står tiden still går den igen i farten man hade
export function nastaFart(G, sup = arSupporter()) {
  if (!G.fart) return G.fartFore || 1;
  if (G.fart === 8) return sup ? 16 : 1;
  if (G.fart >= 16) return 1;
  return FARTER[FARTER.indexOf(G.fart) + 1] || 1;
}
export function hud(A) { iRitytan(() => hudRita(A)); }
// värdet som visas närmar sig det riktiga på ungefär en halv sekund; en större ändring blinkar i 0,45 s
const RAKNA = {};
function rakna(namn, varde, A, stor) {
  const r = RAKNA[namn] || (RAKNA[namn] = { vis: varde, mal: varde, t: -9, upp: true, G: A.G });
  if (r.G !== A.G) { r.vis = r.mal = varde; r.G = A.G; r.t = -9; }   // nytt bolag: ingen räkning
  if (varde !== r.mal) { const d = varde - r.mal; if (stor(d, varde)) { r.t = A.t; r.upp = d > 0; } r.mal = varde; }
  const k = Math.min(1, (A.dt ?? 1 / 60) * 8);
  r.vis += (r.mal - r.vis) * k; if (Math.abs(r.mal - r.vis) < (namn === 'fp' ? 0.5 : 500)) r.vis = r.mal;
  return r.vis;
}
function blink(x, w, namn, A) {
  const r = RAKNA[namn]; if (!r) return; const d = A.t - r.t;
  if (d >= 0 && d < 0.45 && Math.floor(d * 10) % 2 === 0) rect(x, 1, w, TOPP_H - 3, r.upp ? mixa(F.gron, 0x0a0d1a, 0.55) : mixa(F.rod, 0x0a0d1a, 0.5));
}
function hudRita(A) {
  const G = A.G, b = G.bolag, H_ = TOPP_H;
  rect(0, 0, W, H_, 0x0a0d1a); rect(0, H_ - 1, W, 1, F.hi);
  const knappYta = (x, w, c, hov) => { const f = hov ? ljusa(c, 0.12) : c; rect(x, 2, w, H_ - 5, f); rect(x, 2, w, 1, ljusa(f, 0.3)); rect(x, H_ - 4, w, 1, morka(f, 0.35)); };
  // kontorsknappen: huset tar alltid till KONTORET. Namnet och datumet bredvid öppnar BOLAGET.
  const iKontoret = A.scenNamn === 'kontor';
  knappYta(1, 19, iKontoret ? F.bla : F.gron, inne(0, 0, 21, H_));
  ikon('hus', 7, 7, F.text);
  hit(0, 0, 22, H_, { klick: () => { if (A.scenNamn !== 'kontor') A.go('kontor'); }, namn: 'hud-kontor' });
  text(kapa(b.namn, 72), 24, 5, F.text);
  text(datumText(G.dag), 24, 13, F.dim);
  const del = arsdel(G.dag) - arAv(G.dag);
  if (!LANG_INFO?.rtl) { rect(24, 19, 70, 1, F.lo); rect(24, 19, Math.round(70 * del), 1, F.bla); }
  hit(22, 0, 75, H_, { klick: () => A.go('bolaget'), namn: 'hud-bolag' });
  // en ruta per värde, med egen yta (x, bredd)
  const cell = (x, w, ik, ikc, etikett, varde, vc, namn, klick) => {
    if (inne(x, 0, w, H_) && klick) rect(x, 1, w, H_ - 3, F.panel);
    if (LANG_INFO?.rtl) { ikon(ik, x + 2, 8, ikc); text(kapa(varde, w - 12), x + 11, 9, vc); }
    else { ikon(ik, x + 2, 4, ikc); text(kapa(etikett, w - 12), x + 11, 5, F.dim2); text(kapa(varde, w - 4), x + 2, 13, vc); }
    if (klick) hit(x, 0, w, H_, { klick, namn });
  };
  const butik = butikSyns();
  // 0.13.0 (apprapporten a9): KASSA och FP räknas upp mot det nya värdet och blinkar grönt när det kommer in
  // något större, rött när det går ut (vanliga dagskostnader blinkar inte)
  const kv = rakna('kassa', b.kassa, A, (d, v) => Math.abs(d) >= Math.max(20_000, Math.abs(v) * 0.02));
  const fv = rakna('fp', b.fp, A, (d) => Math.abs(d) >= 5);
  blink(98, 48, 'kassa', A); blink(167, 38, 'fp', A);
  cell(98, 48, 'pengar', F.gron, $t('KASSA'), kr(kv, Math.abs(kv) >= 1e6), kv < 0 ? F.rod2 : F.text, 'hud-kassa', () => A.go('bolaget'));
  if (butik) {   // guldplusset till butiken, 16 bildpunkter, bara vid KASSA
    const px = 147, hov = inne(px, 0, 18, H_), c = hov ? ljusa(F.guld, 0.2) : F.guld;
    rect(px + 1, 3, 15, 15, morka(c, 0.45)); rect(px, 2, 15, 15, c); rect(px, 2, 15, 1, ljusa(c, 0.35)); rect(px, 16, 15, 1, morka(c, 0.35));
    rect(px + 6, 5, 3, 9, 0x1a1300); rect(px + 3, 8, 9, 3, 0x1a1300);
    hit(px - 1, 0, 18, H_, { klick: () => tillButiken(A, 'pengar'), namn: 'hud-kassa-plus' });
  }
  cell(167, 38, 'fp', F.bla2, $t('FP'), String(Math.floor(fv)), F.text, 'hud-fp', () => A.go('forskning'));
  const v = kontorsVarden(G);
  cell(206, 36, 'team', F.lila2, $t('TEAM'), `${G.personal.length}/${v.bord}`, F.text, 'hud-team', () => A.go('personal'));
  cell(243, 34, 'stjarna', F.guld, $t('RYKTE'), dec(b.rykte, 2), F.text, 'hud-rykte', () => A.go('bolaget'));
  // ❚❚ och fartknappen. SUPPORTER (köp i appen): efter 8× kommer 16×, annars rutan om 16× och tillbaka till 1×.
  const sup = arSupporter(), pausad = !G.fart;
  knappYta(279, 18, pausad ? F.bla : F.panel2, inne(278, 0, 20, H_));
  ikon('paus', 284, 7, pausad ? F.text : F.dim);
  hit(278, 0, 20, H_, { klick: () => { if (G.fart) A.pausa(); else A.spelaTid(); A.autopausad = false; }, namn: 'fart-0' });
  const fx = 299, fw = 28, visa = G.fart || G.fartFore || 1;
  knappYta(fx, fw, pausad ? F.panel2 : F.bla, inne(fx, 0, fw, H_));
  ikon('spela', fx + 3, 7, pausad ? F.dim : F.text);
  text(visa >= 16 ? '16×' : visa + '×', fx + 18, 9, pausad ? F.dim : F.text, { just: 'c' });
  hit(fx, 0, fw, H_, { klick: () => {
    // Carls val 17 dec (rapporten u1): ingen Supporter-ruta under guiden och högst en per spelpass
    const h = G.handledning, guide = !!(h && !h.klar && !h.av && h.steg > 0);
    if (!sup && G.fart === 8 && butikSyns() && !guide && !fartRutaVisad) { fartRutaVisad = true; G.ko.push({ typ: 'brist', vad: 'fart', dag: G.dag }); }
    A.sattFart(nastaFart(G, sup));
  }, namn: 'fart' });
  // handledningen och robotarna pekar på fartknappen med fart-1 … fart-8 (den stegar dit)
  for (const f of [1, 2, 4, 8]) markera('fart-' + f, fx, 0, fw, H_);
  // gåvan och MENY
  const gava = gavaKlar(G);
  knappYta(329, 15, F.panel2, inne(328, 0, 17, H_));
  ikon('gava', 333, 7, gava ? F.guld : F.dim); if (gava && Math.floor(A.t * 2) % 2) rect(340, 4, 2, 2, F.rod2);
  hit(328, 0, 17, H_, { klick: () => A.go('gavor'), namn: 'hud-gava' });
  const mw = W - 347 - 1;
  knappYta(347, mw, A.scenNamn === 'meny' ? F.bla : F.panel2, inne(346, 0, mw + 2, H_));
  ikon('meny', 350, 7, F.text); text(kapa($t('MENY'), mw - 12), 359, 9, F.text);
  hit(346, 0, mw + 2, H_, { klick: () => A.go('meny'), namn: 'hud-meny' });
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
// 0.13.0 (u2): flikraden är 18 bildpunkter hög och ritas i ritytans koordinater under scenens innehåll (y 210–228).
export function flikrad(A, aktiv) { iRitytan(() => flikradRita(A, aktiv)); }
function flikradRita(A, aktiv) {
  const y = CH - FLIK_H, h = FLIK_H, { celler, skuggor } = flikLayout(A.G, aktiv);
  rect(0, y, W, h, 0x0a0d1a); rect(0, y, W, 1, F.hi);
  for (const k of Object.keys(dolda)) delete dolda[k];
  const sub = celler.filter((c) => c.sub);
  if (sub.length) { const gx = sub[0].x, gw = sub[sub.length - 1].x + sub[sub.length - 1].w - gx; rect(gx + 1, y + 1, gw - 2, h - 1, F.panel); rect(gx + 1, y + 1, gw - 2, 1, F.bla2); }
  for (const c of celler) {
    const valt = c.id === aktiv, hov = inne(c.x, y, c.w, h), w = c.w, x = c.x;
    const bas = valt ? (c.farg ? mixa(c.farg, F.panel, 0.55) : F.panel3) : hov ? F.panel2 : c.sub ? F.panel : 0x0a0d1a;
    rect(x + 1, y + 2, w - 2, h - 2, bas);
    if (c.farg) rect(x + 1, y + 2, w - 2, 1, c.farg);
    if (valt) rect(x + 1, y + h - 2, w - 2, 2, c.farg || F.bla2);
    if (c.sub && !c.sista) rect(x + w - 1, y + 5, 1, h - 9, F.hi);
    const tc = valt ? F.text : c.id === 'butik' ? F.guld : F.dim, ic = valt ? (c.farg || F.bla2) : c.id === 'butik' ? F.guld : F.dim2;
    const namn = kapa(c.namn, w - (c.ikoner ? 14 : 4));
    if (c.ikoner) { const bw = tw(namn) + 11, bx = x + Math.max(2, Math.floor((w - bw) / 2)); ikon(c.ikon, bx, y + 6, ic); text(namn, bx + 11, y + 7, tc); }
    else text(namn, x + Math.floor(w / 2), y + 7, tc, { just: 'c' });
    const mal = c.mal || c.id;
    hit(x, y, w, h, { klick: () => (mal === 'butik' ? tillButiken(A) : A.go(mal)), namn: 'flik-' + c.id });
  }
  for (const s of skuggor) { markera('flik-' + s.id, s.c.x, y, s.c.w, h); dolda['flik-' + s.id] = s.gnamn; }
}
// rubrikrad överst i innehållet: rubrik + underrad (+ "tiden står still")
export function rubrik(text1, rad2, o = {}) {
  textB(text1, 6, 18, F.text);
  const x = 6 + tw(text1, BIG) + 6;
  if (rad2) text(rad2, x, 20, F.dim);
}
