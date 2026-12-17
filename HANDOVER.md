# HANDOVER – Smartphone Empire / Console Empire (mobilfabriken)

## Miljöslingor i Console Empire (17 dec, Carls «Ja, lägg in» 16 dec 22:18)

- **Koden:** `js/core/miljo.js` – platsen styr slingan (`konsolOnskat`): designern smaverkstad-1, garaget
  kontor_tangentbord, litet kontor och uppåt kontor_datorer, + elektronik_brum ovanpå när en konsol byggs. Nivåer i
  `MILJO_VOL`, mätta i spelet med `node tools/miljo-konsol-mix.mjs`. Provet: `node tools/miljo-konsol-test.mjs`.
- **Sonniss-regeln:** tangentbord, datorer och brum finns INTE i repot (publikt, GitHub Pages) och inte i OTA-zip:en.
  Listan står i `app/app-slingor.json`. `node app/build.mjs` (App Store-bygget, även via `ios-linux/bygg.sh` och
  `npm run build`) kopierar dem ur `D:\GamesProjects\ljudbibliotek` (eller `LJUDBIBLIOTEK`) och stoppar om de saknas.
  `app/paket.mjs` bygger med `--ota` och vägrar ladda upp ett paket med dem. Appen sparar dem i IndexedDB första gången
  App Store-paketet körs, så de finns kvar efter självuppdateringar. På webben spelas bara verkstaden.
- **Släppt:** OTA 0.14.1 «Miljöljud» = verkstaden i designern + knappen MENY → MILJÖLJUD (se nedan om pushen).
- **Nästa:** kontorets tre slingor når spelarna med **nästa App Store-bygge av Console Empire** (1.2). Inget mer behövs i
  koden: `wsl.exe -d Ubuntu -- bash /mnt/d/GamesProjects/mobilfabriken/ios-linux/bygg.sh konsol 1.2` tar med dem
  (raden «3 miljöslingor bara för App Store» i byggloggen). Kolla i ipa:n att `public/audio/miljo/` har fyra filer. Sedan
  TestFlight (`asc-testflight.mjs`, Carl ACCEPTED/INSTALLED) och inskick med AFTER_APPROVAL. «Nytt i spelet» för den
  versionen kan nämna kontoret och labbet.
- Smartphone Empire är oförändrat: kontor-1/2 väntar fortfarande på Carls OK (`MILJO_FILER = []`).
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

## Ljudval 16 dec (Carl 11:04 «Skicka till fixning»): lugn musik + kontorsslinga

- **Musiken:** Smartphone Empire spelar tre lugna ACE-Step-låtar från `audio/music/` (tema, arbete, fest) lågt
  (MUSIK_VOL 0,16 ≈ −36 LUFS) i `js/core/musik.js`. Console Empire och konsolspelet på webben behåller syntmusiken.
  Saknas eller felar en fil tar syntmusiken över. Verktyg: `D:\GamesProjects\ai-ljud\gen_se_lugn_musik.py`,
  `se_lugn_kedja.sh` och `se_lugn_valj.py` (mått och slinga).
- **Kontorsslingan** (`js/core/miljo.js`) är byggd men avstängd: `MILJO_FILER = []`. kontor-1/2 i
  `D:\GamesProjects\miljoljud\inspelat` väntar på Carls OK. Efter OK: kopiera filerna till `audio/miljo/`, lägg namnen i
  `MILJO_FILER`, kör `node tools/musik-test.mjs` och släpp som OTA. Knappen MENY → MILJÖLJUD syns då av sig själv.
- **Släppläget 16 dec kväll:** 0.12.1 «Nya ljud» är klar och provad (verify 71/71 ✓, musik-test ✓, ljudfil-test ✓),
  committad på main och taggad `v0.12.1` **lokalt**. Pushen stoppades: git kör som carlpalsson (403 mot
  8bitcat/mobilfabriken), och auto-läget nekade push med 8bitcat-tokenet. Kvar: `/byt-konto` → 8bitcat,
  `git push origin main v0.12.1`, `node app/paket.mjs`, kontrollera Pages-version.json (0.12.1) och sha256 på releasen,
  lyssna sedan på telefonen.
- **Mixen:** `python tools/ljudmix.py --minut` (ai-ljud-venv) mäter effekter, musik och slinga och skriver en minut till
  `tools/out/ljudmix-minut.wav`. Provet `tools/musik-test.mjs` täcker filmusiken, slingan (`?miljoprov=kontor-1`)
  och status 0 från iPhone-servern.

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
