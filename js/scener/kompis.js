// KOMPISAR (0.10.0): bjud in en kompis, tävla med två bolag och se varandras lanseringar (js/core/kompis.js).
// Nås under BOLAGET (flikgruppen BOLAGET · NYHETER · KOMPISAR) och med länken smartphoneempire://kompis/<kod>
// (empire.8bitcat.io/k/<kod>), som kopplar ihop direkt.
import { F, W, rect, ram, text, textB, knapp, panel, ikon, stycke, kapa, tw, mixa, BIG } from '../core/ui.js';
import { hud, flikrad } from './ram.js';
import { kr, dec, arAv } from '../sim/bas.js';
import { $t } from '../core/i18n.js';
import { jag, kompisar, bjud, taBort, kompisLank, rapporteraStatus } from '../core/kompis.js';
import { appNamn } from '../core/pushnotis.js';

export function kompis(A, o = {}) {
  const G = A.G;
  let kod = null, lista = null, fel = '', besked = '', beskedOk = true, laddar = false;
  const visa = (t, ok = true) => { besked = t; beskedOk = ok; };
  async function ladda() {
    laddar = true; fel = '';
    try { kod = (await jag(G)).kod; lista = await kompisar(G); rapporteraStatus(G, true); }
    catch { fel = $t('SERVERN SVARAR INTE. KOLLA INTERNET OCH FÖRSÖK IGEN.'); }
    laddar = false;
  }
  async function anslut(k) {
    visa($t('ANSLUTER …'));
    const r = await bjud(G, k);
    if (r?.ok) { visa($t`${r.kompis?.namn || ''} ÄR NU DIN RIVAL!`); A.ljud?.('mal'); await ladda(); }
    else visa({ kod: $t('DEN KODEN FINNS INTE'), egen: $t('DET ÄR DIN EGEN KOD'), fullt: $t('HÖGST 20 KOMPISAR'), nat: $t('SERVERN SVARAR INTE. KOLLA INTERNET OCH FÖRSÖK IGEN.') }[r?.fel] || $t('DET GICK INTE'), false);
  }
  async function dela() {
    if (!kod) return;
    const lank = kompisLank(kod), t = $t`Spela ${appNamn()} mot mig! Min kompiskod är ${kod}.`;
    try { if (navigator.share) { await navigator.share({ title: appNamn(), text: t, url: lank }); return; } } catch { return; }
    try { await navigator.clipboard.writeText(`${t} ${lank}`); visa($t('LÄNKEN ÄR KOPIERAD – SKICKA DEN TILL EN KOMPIS')); } catch { visa(lank); }
  }
  ladda().then(() => { if (o.kod) anslut(o.kod); });
  const rad = (x, y, w, namn, app, st, senast, du) => {
    rect(x, y, w, 27, du ? mixa(F.bla, F.panel, 0.8) : F.panel2);
    ikon(app === 'konsol' ? 'kontroll' : 'telefon', x + 4, y + 4, du ? F.bla2 : F.lila2);
    text(kapa(namn, w - 70), x + 14, y + 4, F.text);
    if (st?.ar) text($t`ÅR ${st.ar}`, x + w - 4, y + 4, F.dim, { just: 'h' });
    text(kapa($t`KASSA ${kr(st?.kassa || 0, true)} · RYKTE ${dec(st?.rykte || 0, 1)} · BÄSTA ${dec(st?.basta || 0, 1)}`, w - 8), x + 4, y + 12, F.dim);
    if (senast) text(kapa($t`SENAST: ${senast.namn} · BETYG ${dec(senast.betyg || 0, 1)} · ${senast.ar}`, w - 8), x + 4, y + 19, F.gron2);
    else text($t('INGEN LANSERING ÄN'), x + 4, y + 19, F.dim2);
  };
  return {
    tid: false,
    rita() {
      rect(0, 14, W, 188, 0x0b0e1c);
      textB($t('KOMPISAR'), 4, 16, F.guld); text($t('TÄVLA MOT DINA VÄNNER OCH SE DERAS LANSERINGAR'), 6 + tw($t('KOMPISAR'), BIG) + 6, 18, F.dim);
      // vänster: koden och knapparna
      panel(6, 28, 172, 170);
      text($t('DIN KOMPISKOD'), 12, 34, F.dim);
      textB(kod ? kod.split('').join(' ') : laddar ? '…' : '–', 12, 44, F.guld);
      knapp(12, 60, 160, 14, $t('BJUD IN EN KOMPIS'), { stil: 'gron', av: !kod, klick: dela, namn: 'kompis-bjud' });
      knapp(12, 78, 160, 14, $t('ANGE KOMPISENS KOD'), { stil: 'bla', namn: 'kompis-kod', klick: () => A.textfalt({ x: 12, y: 78, w: 160, h: 14 }, '', (v, slut) => { if (slut && v.replace(/\s/g, '').length === 6) anslut(v.replace(/\s/g, '')); }, 6) });
      stycke($t('NI SER VARANDRAS BOLAG OCH LANSERINGAR. NÄR EN KOMPIS LANSERAR NÅGOT FÅR DU EN NOTIS.'), 12, 100, 160, F.dim);
      if (besked) stycke(besked, 12, 150, 160, beskedOk ? F.gron2 : F.rod2);
      knapp(12, 182, 80, 11, $t('UPPDATERA'), { stil: 'morkt', av: laddar, klick: ladda, namn: 'kompis-uppdatera' });
      // höger: du och kompisarna
      panel(182, 28, 196, 170);
      text($t('DU OCH DINA RIVALER'), 188, 34, F.text);
      const du = { ar: arAv(G.dag), kassa: G.bolag.kassa, rykte: G.bolag.rykte, basta: G.produkter.reduce((m, p) => Math.max(m, p.betyg || 0), 0) };
      const minSenast = [...G.produkter].sort((a, b) => (b.lanseradDag || 0) - (a.lanseradDag || 0))[0];
      rad(186, 42, 188, $t`${G.bolag.namn} (DU)`, G.lage === 'konsol' ? 'konsol' : 'telefon', du, minSenast ? { namn: minSenast.namn, betyg: minSenast.betyg, ar: minSenast.ar || arAv(minSenast.lanseradDag || G.dag) } : null, true);
      if (fel) stycke(fel, 188, 76, 184, F.rod2);
      else if (!lista) text(laddar ? $t('HÄMTAR …') : '', 188, 76, F.dim);
      else if (!lista.length) stycke($t('INGA KOMPISAR ÄN. BJUD IN NÅGON MED KNAPPEN TILL VÄNSTER!'), 188, 76, 184, F.dim);
      else lista.slice(0, 5).forEach((k, i) => {
        const y = 72 + i * 30;
        rad(186, y, 188, k.namn, k.app, k.status, k.handelser?.[0], false);
        knapp(186 + 188 - 12, y + 18, 10, 8, 'X', { stil: 'morkt', namn: 'kompis-bort-' + i, klick: async () => { await taBort(G, k.bid); await ladda(); } });
      });
      hud(A); flikrad(A, 'kompis');
    },
    tangent(e) { if (e.key === 'Escape') { A.go('bolaget'); return true; } return false; },
  };
}
