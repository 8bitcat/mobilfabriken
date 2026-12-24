// Trapporna i Node: gamla bolag behåller sina mål, nya får trappa 3.   node tools/trappa-test.mjs   (APPLAGE=konsol för Console Empire)
const { nyttSpel } = await import('../js/sim/spel.js'), T = await import('../js/sim/tick.js'), M = await import('../js/sim/mal.js');
let fel = 0; const ok = (v, t) => { if (!v) fel++; console.log((v ? '  ✓ ' : '  ✗ ') + t); };
const text = (G, nr) => M.malLista(G).find((m) => m.nr === nr).text, salt = (G, n) => { G.bolag.totaltSalda = n; for (const p of G.produkter) p.salda = 0; return G; };
const gammal = (lage, trappa) => { const G = nyttSpel({ namn: 'PROV', seed: 5, lage }); if (trappa) G.trappa = trappa; else delete G.trappa; const s = JSON.parse(JSON.stringify(G)); T.lagaSpel(s); return s; };
ok(nyttSpel({ namn: 'PROV', seed: 5, lage: 'telefon' }).trappa === 3, 'ett nytt bolag får trappa 3');
ok(/20 MILJ/.test(text(gammal('telefon'), 35)), 'bolag utan trappa: 20 miljoner som förut');
ok(/130 MILJ/.test(text(gammal('telefon', 2), 35)), 'bolag med trappa 2: 130 miljoner som förut');
ok(/210 MILJ/.test(text(gammal('telefon', 3), 35)), 'nytt bolag: 210 miljoner');
ok(gammal('telefon', 2).trappa === 2, 'trappan ändras inte när sparningen laddas');
const klar = (G, nr, n) => M.malLista(G).find((m) => m.nr === nr).klart(salt(G, n));
ok(klar(gammal('telefon', 2), 35, 130e6) && !klar(gammal('telefon', 3), 35, 130e6) && klar(gammal('telefon', 3), 35, 210e6), 'målen klaras vid rätt antal');
const nr60 = (G) => M.malLista(G).filter((m) => /MILJONER KONSOLER/.test(m.text)).map((m) => m.nr + ' ' + m.text + ' ' + m.yta).join();
for (const t of [0, 2]) ok(nr60(gammal('konsol', t)) === '35 SÄLJ 60 MILJONER KONSOLER djuphav', `konsolbolag med trappa ${t || '–'}: 60 miljoner på plats 35 som förut`);
{ const L = M.malLista(gammal('konsol', 3)); ok(nr60(gammal('konsol', 3)) === '37 SÄLJ 150 MILJONER KONSOLER djuphav', 'nytt konsolbolag: 150 miljoner på plats 37');
  ok(L.length === 38 && L.every((m, i) => m.nr === i + 1) && L.filter((m) => m.yta).length === 6 && new Set(L.map((m) => m.text)).size === 38 && /DRÖMSPELET/.test(L[37].text), 'samma 38 mål i ordning, sex ytor, DRÖMSPELET sist');
  const s = (l) => l.reduce((a, m) => a + m.belopp, 0); ok(s(L) === s(M.malLista(gammal('konsol', 2))), 'samma belöningar sammanlagt'); }
console.log(fel ? `✗ trappa-test: ${fel} fel` : '✓ trappa-test'); process.exit(fel ? 1 : 0);
