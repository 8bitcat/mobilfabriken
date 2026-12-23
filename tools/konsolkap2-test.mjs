// 🚀 Konsolernas kapitel 2 (0.24.0) i Node: innehållet hänger ihop, gamla sparningar förlorar inget och telefonspelet är orört.
//   node tools/konsolkap2-test.mjs   → slutar med ✓/✗-rad
const { nyttSpel } = await import('../js/sim/spel.js'), T = await import('../js/sim/tick.js'), B = await import('../js/sim/bas.js'), D = await import('../js/sim/design.js'), M = await import('../js/sim/mal.js');
const K = await import('../js/sim/konsolkap2.js'), KS = await import('../js/sim/konsol.js'), N = await import('../js/data/noder.js'), V = await import('../js/data/konsol-varld.js'), K2 = await import('../js/data/konsolkap2.js'), PE = await import('../js/sim/personal.js');
const { linjeAv } = await import('../js/data/linjer.js'), GL = linjeAv('konsol');
let fel = 0; const ok = (v, t) => { if (!v) fel++; console.log((v ? '  ✓ ' : '  ✗ ') + t); };
const nytt = (lage = 'konsol') => { const G = nyttSpel({ namn: 'PROV', seed: 5, lage }); PE.startKandidater(G); if (G.handledning) G.handledning.av = true; return G; };

// innehållet
const nya = N.K_NODER.filter((n) => n.ar >= K2.K2_AR), spel = nya.filter((n) => n.lasUpp.typ === 'kspel'), id = new Set(N.K_NODER.map((n) => n.id));
ok(nya.length - spel.length === 37 && spel.length === 13, `37 tekniker och 13 spelidéer (${nya.length - spel.length} + ${spel.length})`);
ok(nya.every((n) => (n.foreg || []).every((x) => id.has(x))), 'varje teknik har sina föregångare');
ok(id.size === N.K_NODER.length, 'inga dubbla id');
ok(new Set(K2.K2_RIVALER.map((r) => r.bolag)).size === 3, 'tre nya bolag');
const G0 = nytt(), L0 = M.malLista(G0);
ok(L0.length === 38 && L0.every((m, i) => m.nr === i + 1), '38 mål i ordning');
ok(L0.filter((m) => m.yta).length === K2.KONSOLYTOR.length && K2.KONSOLYTOR.every((y) => L0.some((m) => m.yta === y.id)), 'varje konsolyta kommer från ett mål');
ok((G0.k.kap2 || 0) === 0, 'nya bolag har ingen förskjutning');

// en gammal sparning förbi 2026 (0.22.0: utan kap2, utan trappa)
for (const ar of [2025, 2027, 2040, 2071]) {
  const G = nytt(); G.dag = B.dagForAr(ar) + 10; delete G.k.kap2; delete G.trappa; G.bolag.kassa = 5e9; G.bolag.fp = 1234; G.mal.klara = Array.from({ length: 28 }, (_, i) => i + 1);
  G.forskning.klara = N.K_NODER.filter((n) => n.ar <= 2026).map((n) => n.id);
  const s = JSON.parse(JSON.stringify(G)), fore = JSON.parse(JSON.stringify(s)); T.lagaSpel(s);
  const skift = Math.max(0, ar - 2026);
  ok(K.kap2Skift(s) === skift, `${ar}: förskjutning ${skift} år`);
  ok(s.bolag.kassa === fore.bolag.kassa && s.bolag.fp === fore.bolag.fp && s.mal.klara.length === 28 && s.forskning.klara.length >= fore.forskning.klara.length && s.kontor.niva === fore.kontor.niva, `${ar}: pengar, FP, mål, teknik och kontor är kvar`);
  // kritikerna väntar sig inga nya delar förrän kapitlet har börjat för bolaget
  const krav = GL.GRUPPER.every((g) => (GL.DELAR[g.id][D.forvantan(g.id, Math.max(ar, 2026), 'konsol', K.kap2Skift(s))].ar || 0) < K2.K2_AR);
  ok(krav, `${ar}: inga nya krav från kritikerna samma år`);
  ok(K2.K2_RIVALER.every((r) => K.kap2Ar(s, { ar: r.ar, kap2: true }) > ar), `${ar}: ingen av rivalerna är redan förbi`);
  const m = JSON.parse(JSON.stringify(s)); T.lagaSpel(m); ok(K.kap2Skift(m) === skift, `${ar}: förskjutningen räknas bara en gång`);
  const kort = []; for (let i = 0; i < 800; i++) { T.dagTick(s); for (const x of s.ko) if (x.rubrik && /KAPITEL 2/.test(x.rubrik)) kort.push(i); s.ko.length = 0; }
  ok(kort.length === 1, `${ar}: kapitlets kort kommer en gång (dag ${kort[0]})`);
}
// avslutet
{ const G = nytt(); G.dag = B.dagForAr(2056); G.mal.klara = Array.from({ length: 37 }, (_, i) => i + 1); T.dagTick(G); G.ko.length = 0;
  G.k.spel.push({ id: 'x', egen: true, egetId: K2.DROMSPELET, status: 'ute', konsol: null, titel: 'DRÖMSPELET', stj: 5, lansDag: G.dag, salda: 0, veckor: [] });
  try { M.kollaMal?.(G); if (!G.mal.klara.includes(38)) for (let i = 0; i < 9 && !G.mal.klara.includes(38); i++) T.dagTick(G); } catch (e) { console.log('   ' + e.message); }
  ok(G.mal.klara.includes(38) && G.ko.some((x) => x.typ === 'hederssal'), 'DRÖMSPELET ger sista målet och öppnar HEDERSSALEN'); }
// telefonspelet
{ const G = nytt('telefon'); const L = M.malLista(G); G.dag = B.dagForAr(2030); T.dagTick(G);
  ok(!G.flaggor.k2Start && L.length === 38 && !L.some((m) => /HOLOBORD|DRÖMSPELET|NIMBA/.test(m.text)), 'telefonspelet ser inget av konsolkapitlet'); }
console.log(fel ? `✗ konsolkap2-test: ${fel} fel` : '✓ konsolkap2-test'); process.exit(fel ? 1 : 0);
