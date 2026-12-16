# HANDOVER – Smartphone Empire / Console Empire (mobilfabriken)

## Ljudet på iPhone (LJUDFIX 16 dec, superprio)

- **Felet:** `js/core/ljud.js` laddade AI-ljuden med `r.ok ? r.arrayBuffer() : null`. Capacitors filserver på iPhone
  svarar ljudfiler med status 0, så alla 23 filer kastades bort och bara syntljudet hördes.
- **Rättat 16 dec:** `(r.ok || r.status === 0)` och `byteLength > 0`. Provet `node tools/ljudfil-test.mjs` låtsas vara
  iPhone-servern (ok = false, status 0). Det går igenom med rättningen och föll med den gamla raden.
- **Inga telefoner är drabbade i dag.** Spelversion 0.12.0 (OTA, ute) och de inskickade byggena (SE 1.3 bygge 4,
  CE 1.1 bygge 6) har inga ljudfiler. De spelar bara syntljud, som fungerar. Felet fanns bara i AI-ljuden (ljud-ai,
  mergad till main 13 dec), som inte är släppta än.
- **Nästa steg:** släpp AI-ljuden och rättningen som en OTA-spelversion (0.12.1, «Ljudet spelas nu på iPhone» + AI-ljuden)
  **när Console Empire 1.1 är godkänd** (BESLUT 13 dec). Status 16 dec 08:50: CE 1.1 WAITING_FOR_REVIEW, SE 1.3 READY_FOR_SALE.
  Gör så här: js/version.js + version.json → 0.12.1, CHANGELOG, commit, tagg v0.12.1, push, sedan `node app/paket.mjs`
  (båda zip-filerna) och kontrollera Pages-version.json och sha256 på releasen.
  Lyssna sedan i appen på telefonen: effekterna ska låta som AI-ljuden, inte som syntpip.
- Inget nytt iOS-bygge behövs, eftersom ljuden kommer med OTA:n.
- **Proven 16 dec:** `tools/ljudfil-test.mjs` ✓ och `tools/musik-test.mjs` ✓. `tools/verify.mjs` hann 48 av cirka 73 steg,
  alla ✓ och inga ✗ (sim, balans, spela-test, konsolroboten, alla scener, konsolscenerna, köp i appen och engelska t-scener
  till och med t-gavor). Körningen stoppades vid bakgrundsgränsen på 60 min, eftersom datorn var långsam (cirka 1 min per
  scen). Kör hela `node tools/verify.mjs` före OTA 0.12.1.
