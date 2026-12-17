# HANDOVER – Smartphone Empire / Console Empire (mobilfabriken), 17 dec

## Läget nu
- **Spelversion (OTA) ute:** 0.18.0 «Galan» (d1b8675, tagg v0.18.0; main = 6cefa3c), före den 0.17.0 «Vägar in»
  (933c26e). Console Empires andra apprapport: 21/23 i tornet (u101–u106, m101–m102, a101–a106, s101–s105, p101).
  Kvar: p102 tratten 24 dec, p103 PPO efter 1.2, p104 Search Ads kräver Carls ja. Pages version.json = 0.18.0.
  Detaljer: BESLUT.md (rapportvalen ur andra rapporten), minnet project_release_0-17-0.md.
- Tidigare: 0.16.0 «Konsolkriget» (eb2c87c), Console Empires första rapportval 1–21.
- **Console Empire 1.2 bygge 7:** inskick `59fcf731`, AFTER_APPROVAL. Innehåller Sonniss-slingorna i appskalet
  (MiljoPlugin), Game Center och nya undertitlar och nyckelord. TestFlight: IN_BETA_TESTING ✓, Carl INSTALLED ✓.
- **Console Empire, inskickat för sig:** händelsen Console Wars 1982 (6848556170, 19 dec–18 jan, inskick `aff5b66e`)
  och köpet Studiokontakt 29 kr (6848551754).
- **Console Empire, kvar:** PPO-test när 1.2 är godkänd (anpassa asc-ppo.mjs för `--app konsol`, eget inskick).
  p2 tratten läses 24 dec. p5 Search Ads kräver Carls ja. Tornets framsteg: 25/26.
- **Smartphone Empire 1.4 bygge 5:** inskick `cc379f2f`, WAITING_FOR_REVIEW, AFTER_APPROVAL. De tre topplistorna i Game
  Center (topp.betyg, topp.salda, topp.hk) granskas i samma inskick. TestFlight: IN_BETA_TESTING ✓, Carl INSTALLED ✓.
- **PPO-test «Showen först»** (1399b17c…): eget inskick `91321c73`, WAITING_FOR_REVIEW, 50 %, en-US och sv.
- **Startpaket 29 kr** (IAP 6848397211): WAITING_FOR_REVIEW (inAppPurchaseSubmissions). Spelet visar köpet först när
  StoreKit returnerar produkten, så inget mer behövs i koden.
- Inget jobb körs, ingen vakt eller loop, inget i byggkön.

## Klart (Carls 36 rapportval)
- 0.13.0: u1–u6, m4–m17 (valda), a1–a10 (valda).
- 0.14.0: s1, s3, s4, s5, s6, s7, p1, p3, p4, p5. Bygge 1.4: s2 (Game Center). ASC: p2 (texter på 17 språk + PPO).
- Detaljer och val per del: BESLUT.md (17 dec), minnet `project_release_0.14.0.md`.

## Nästa steg när tornet väcker
1. **När 1.4 är godkänd:** kontrollera att de tre topplistorna är live
   (`node app/tools/asc-gamecenter.mjs skicka` visar versionernas läge). Starta sedan PPO-testet när det också är
   godkänt: `node app/tools/asc-ppo.mjs starta`.
2. **När Startpaketet är godkänt:** gör ingenting. Erbjudandet visas av sig självt efter första showen.
3. **Avslag:** läs Apples skäl, rätta, lägg en rad i `D:\GamesProjects\APPLE-FEL.md` och skicka in igen med
   `node app/tools/asc-app.mjs skicka`. Verktyget lägger själv med topplistorna, men PPO-testet måste skickas för sig
   med `asc-ppo.mjs skicka`.
4. **Console Empire 1.2 (miljöslingor, från sessionen Console Empire slingor):** kör
   `wsl.exe -d Ubuntu -- bash /mnt/d/GamesProjects/mobilfabriken/ios-linux/bygg.sh konsol 1.2`. Bygget tar med de tre
   Sonniss-slingorna ur `D:\GamesProjects\ljudbibliotek` (`app/app-slingor.json`), som aldrig får ligga i repot eller i
   OTA-zip:en. Kontrollera i ipa:n att `public/audio/miljo/` har fyra filer. Sedan TestFlight och inskick. Vill man även
   ha Game Center och Startpaket i Console Empire behövs `asc-gamecenter.mjs allt --app konsol`, `version` och köpet via
   `asc-iap.mjs --app konsol`. Det är inte gjort.
   - **Använd app-skalet i 1.2 om det går (App Store-läget 17 dec):** IndexedDB-vägen fungerar bara om spelaren öppnar
     1.2-paketet innan nästa självuppdatering byter det. Säkrare är Hollowmeres recept (commit d83ef27 i
     `hollowmere-motel-night-desk`, HANDOVER «Inför nästa bygge»):
     1. Lägg de tre filerna i app-skalet, utanför capgo-paketet: kopiera dem till `res/miljo/` i `ios-linux/forbered.sh`
        och lägg `res/miljo` under `resources:` i `ios-linux/mall/xtool.yml`. Ta bort kopieringen till `www/audio/miljo/`
        i `app/build.mjs`, så att de inte ligger dubbelt.
     2. Ett litet tillägg, t.ex. `MiljoPlugin` (jsName `Miljo`, metoden `sokvag()` → `Bundle.main.resourceURL` + `miljo/`),
        som läggs till i `XtoolPluginer.swift` och i packageClassList i forbered.sh.
     3. I `js/core/miljo.js` `hamtaRa()`: för `APP_FILER`, finns `Capacitor.Plugins.Miljo`, hämta
        `Capacitor.convertFileSrc('file://' + sokvag + fil + '.m4a')`. Behåll IndexedDB som reserv för äldre byggen.
     4. Prov: ett läge i `tools/miljo-konsol-test.mjs` med ett låtsat `Capacitor.Plugins.Miljo`. Kolla med `unzip -l` att
        OTA-paketet fortfarande saknar filerna. På TestFlight: kontoret ska låta även efter en självuppdatering (starta två gånger).

## Öppna frågor till Carl
- **p6 Apple Search Ads:** ny kostnad. Inget är påbörjat förrän Carl anger budget per dag eller månad.
- Smartphone Empires kontorsslinga (kontor-1/2) väntar fortfarande på Carls OK (`MILJO_FILER = []` i js/core/miljo.js).
- NAMNVAL.md nämner inte mobilfabriken, så namnet behålls.

## Lärdomar i verktygen (0826b7f)
- v1-releaser av topplistor ger 409 «non-live Leaderboard releases». `asc-gamecenter.mjs version` tar bort dem nu.
- Ett PPO-test får inte ligga i samma reviewSubmission som en appversion: använd `asc-ppo.mjs skicka`.
- `asc-app.mjs` försöker igen vid 429 (nyckeln delas).

## Bevis
- Verify: `tools/out/verify-0140.log` gav 69/71. De två som föll (aso-test, koncepthyllan) är rättade i d815f46 och omkörda
  gröna. Console Empire slingor körde hela verify 71/71 före 0.14.1.
- Övriga sessioners ocommittade filer (rör inte): .gitignore (`.vscode/`), app/tools/asc-testflight.mjs,
  ios-linux/inskickskoll.py, ios-linux/paketera.sh, ios-linux/__pycache__/.
