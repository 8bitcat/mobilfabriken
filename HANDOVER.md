# HANDOVER – Smartphone Empire / Console Empire (mobilfabriken), 18 dec (OTA 0.19.0 «Nya ljud» ute)

Sessionen i worktree `C:\GamesProjects\mobilfabriken-konsol` (branch konsol-egna, pushad till main).

## 19 dec: «Framtiden – kapitel 2» (tornets utbyggnad E1–E6, OTA 0.21.0 + app 1.5)
Sessionen i worktree `C:\GamesProjects\mobilfabriken-aso` (branch aso → main). Allt beslutat står i BESLUT.md 2026-12-19.
- **Spelet:** tio framtidsmål 2027–2035 (29–38), tre framtidsrivaler (NOVA AI, ORBITA, ZENIT), sex framtidshändelser,
  sex funktioner i forskningen, fem verktyg, fem husdjur i BYGG → TRIVSEL, sex framtidsytor + PRISMA (samlarpris 1 G),
  Framtidspaketet i butiken (`js/data/framtid.js`, `js/sim/framtid.js`). Prov: `node tools/sim-ai.mjs 3 --till 2035`.
- **App Store Connect (klart):** köpet Framtidspaketet `6849559055` READY_TO_SUBMIT (39 kr, 16 språk, utan Kina),
  nio prestationer i Game Center (`asc-gamecenter.mjs prestationer`, texter `app/gc-prestationer.json`).
- **Kvar i App Store Connect** (stoppat av Apples timkvot 429 för nyckeln 19 dec ~16:00):
  1. `node app/tools/asc-gamecenter.mjs prestationsbilder` (bilderna: `node app/tools/gc-bilder.mjs`).
  2. ✅ Händelsen inskickad 19 dec 18:02 (`a1eac56c`). Om den behöver göras om: `node app/tools/asc-event.mjs skapa framtid`, `bilder framtid`, `skicka framtid --carl-sa-ja`
     (bilderna: `node tools/framtid-snap.mjs --lang <id>` per språk + `python app/tools/event-bilder-framtid.py`).
  3. Bygge 1.5: `node D:/GamesProjects/kontrolltorn/app/jobb/jobb.mjs kor bygg:239 -- wsl.exe -d Ubuntu -- bash
     /mnt/c/GamesProjects/mobilfabriken-aso/ios-linux/bygg.sh telefon 1.5` (MSYS_NO_PATHCONV=1), sedan
     `asc-testflight.mjs --bundle io.eightbitcat.mobilfabriken`.
  4. ✅ 1.4 ute 19 dec 18:13 → 1.5 bygge 6 inskickad 18:20 (`b7d83ed4`, AFTER_APPROVAL) med Framtidspaketet och nio prestationer.
     **När 1.5 är ute:** `node app/tools/asc-ppo.mjs starta` (PPO «Showen först», väntat med flit, se BESLUT 18:20).
     Tidigare plan: `asc-app.mjs nyversion --version 1.5`, texter/bilder/bygge, `asc-gamecenter.mjs version 1.5`,
     och skicka in 1.5 med Framtidspaketet och prestationerna i samma inskick (AFTER_APPROVAL).
- **Push till spelare som slutat:** `node tools/empire-notis.mjs --app telefon --slutat 7 --skicka` (servern filtrerar på
  pushkodens senaste start, driftsatt 19 dec). Den vanliga släppnotisen till de aktiva: `--aktiva 7`.

## Avslutande läge (18 dec, fönstret stängs av tornet)
- **Klart:** OTA 0.19.0 «Nya ljud» är ute: alla 30 ljudeffekter i Console Empire är omgjorda med lokal AI, och nivåerna är jämna (se avsnittet 18 dec nedan).
  Carl har fått notis i tornet (klart.mjs --typ ljud).
- **Inget körs:** ingen vakt, ingen loop, inget bakgrundsskal, inget i byggkön eller på grafikkortet. Det tillfälliga arbetsträdet
  mf-lf i scratchpad är borttaget.
- **Väntar på Apple:** Console Empire 1.2 bygge 7 (inskick `59fcf731`, AFTER_APPROVAL) och de andra inskicken under «Läget nu».
- **Vid nästa väckning:** är CE 1.2 godkänd, kör p103 enligt steg 1 under «Nästa steg» nedan. Annars finns inget att göra
  före 24 dec (p102, läsa tratten).
- **Öppna frågor:** inga. p104 (Apple Search Ads) är struket enligt Carl 18 dec.
- **Bevis:** verify 71/71 och `tools/ljud-konsol-test.mjs` grön (18 dec), `docs/ljud-konsol.md`, BESLUT.md 2026-12-18,
  release v0.19.0 på github.com/8bitcat/mobilfabriken.

## Avslutande läge 19 dec (fönstret stängs av tornet)
- **Inget körs:** ingen vakt, loop, bakgrundsskal, byggkö eller grafikkortsjobb.
- **Väntar på Apple:** SE 1.4 (`cc379f2f`) och CE 1.2 (`59fcf731`), båda WAITING_FOR_REVIEW.
  Kollat igen 19 dec vid tornets stängning (kontrolltornet-83): oförändrat, alla köp godkända, inget nytt att göra.
- **Båda PPO-testen är APPROVED:** «Showen först» (SE) och «Reklamfilmen först» (CE, inskick `444fc0fb` COMPLETE).
  De startas när respektive version är ute, se «Exakt vad som görs när tornet väcker» nedan (CE: testet är redan godkänt,
  så bara villkoret «1.2 ute» återstår).
- **Öppna frågor:** inga. **Bevis:** BESLUT.md 2026-12-18, verify 71/71 för 0.20.0, release v0.20.0.

## 18 dec eftermiddag: resten gjort i förväg (Carl: «ska vi ta och redan nu göra resten så vi kan släppa allt sen?»)
- **OTA 0.20.0 «Kontorsljud» ute** (ca24b6c, tagg v0.20.0, Pages = 0.20.0): kontorsslingan kontor-1 i Smartphone Empire
  (Carl: «Ja, lägg in kontor-1»). verify 71/71, musik-test 19/19.
- **Console Empire p103 inskickat:** PPO-testet «Reklamfilmen först» (test 2f9f2855, eget inskick `444fc0fb`,
  WAITING_FOR_REVIEW). Reklamfilmen, duellen (ny bild), showen och 1.2:s bilder; startskärmen utgår.
- **SE:s PPO-test «Showen först» är APPROVED**, men startas inte förrän 1.4 är ute (ett test som körs slutar när en ny
  version släpps).
- **Hos Apple nu:** SE 1.4 (`cc379f2f`) och CE 1.2 (`59fcf731`) WAITING_FOR_REVIEW. Alla köp i båda apparna är godkända
  (Startpaket och Studiokontakt). Händelsen Console Wars 1982 är klar.
- **Inget körs.** Allt som går att göra före Apples beslut är gjort; p102 (tratten) väntar på data till 24 dec.

### Exakt vad som görs när tornet väcker
1. **SE 1.4 ute (READY_FOR_SALE):** `node app/tools/asc-gamecenter.mjs skicka` (topplistorna live), sedan
   `node app/tools/asc-ppo.mjs starta`.
2. **CE 1.2 ute och «Reklamfilmen först» godkänt:** `node app/tools/asc-ppo.mjs starta --app konsol`, sedan
   `node D:/GamesProjects/kontrolltorn/app/tools/framsteg.mjs --rapport mobilfabriken-konsol --klar p103`.
3. **24 dec:** läs tratten (p102/p2), se «Nästa steg» nedan.
4. **Avslag:** läs skälet, rätta, en rad i APPLE-FEL.md, skicka in igen (PPO-test för sig: `asc-ppo.mjs skicka [--app konsol]`).

## Smartphone Empire-sessionen (huvudmappen, avslutad 18 dec)
- **Klart:** alla 36 val ur Smartphone Empires apprapport är byggda och ute: OTA 0.13.0 + 0.14.0 (d815f46), bygge 1.4 (5).
  p6 (Search Ads) är struket. Reglerna har fått «Inga Apple Ads» (appstore.md, rapport.md).
- **Väntar på Apple:** SE 1.4 bygge 5 (inskick `cc379f2f`, AFTER_APPROVAL, tre topplistor v2), PPO «Showen först»
  (eget inskick `91321c73`), Startpaket 29 kr (IAP 6848397211, WAITING_FOR_REVIEW).
- **Vid väckning:** steg 3–5 under «Nästa steg» nedan. Verktygen klarar redan Game Center v2 och PPO i eget inskick
  (asc-app.mjs steg 3b/3c, asc-gamecenter.mjs `skicka`, asc-ppo.mjs `skicka`, 429-omförsök; commit 0826b7f).
- **Inget körs** från den sessionen: ingen vakt, loop eller bakgrundsjobb.
- **Bevis:** BESLUT.md 2026-12-17/18, minnet `project_release_0.14.0.md`, verify 0.14.0 71/71 efter rättningarna.

## Läget nu
- **Spelversion (OTA) ute:** 0.19.0 «Nya ljud» (c88d121, tagg v0.19.0), före den 0.18.0 «Galan» och 0.17.0 «Vägar in».
  Pages version.json = 0.19.0, båda zip (vanlig + konsol) på releasen.
- **Console Empires andra apprapport:** 21/23 i tornet. Byggt: u101–u106, m101–m102, a101–a106, s101–s105, p101.
- **Console Empires första apprapport:** 25/26 (0.15.0/0.16.0). p2 (tratten) väntar till 24 dec, p5 Search Ads är struket (Carl 18 dec: inga Apple Ads).
- **Väntar på Apple:**
  - Console Empire 1.2 bygge 7: inskick `59fcf731`, AFTER_APPROVAL. TestFlight IN_BETA_TESTING ✓, Carl INSTALLED ✓.
  - Console Empire, separata inskick: händelsen Console Wars 1982 (6848556170, inskick `aff5b66e`), köpet Studiokontakt 29 kr (6848551754).
  - Smartphone Empire 1.4 bygge 5: inskick `cc379f2f`, AFTER_APPROVAL, med de tre topplistorna i Game Center.
  - PPO-test «Showen först» (Smartphone Empire): inskick `91321c73`. Startpaket 29 kr (IAP 6848397211).
- **Inget körs:** inget jobb, ingen vakt eller loop, inget i byggkön eller på grafikkortet. Den tillfälliga worktreen
  mf-orig i scratchpad är borttagen.

## 18 dec: OTA 0.19.0 «Nya ljud» är ute (Console Empire, 30 nya ljudeffekter)
- Alla ljudeffekter i Console Empire är omgjorda med Stable Audio Open (grafikkortets kö, job-000234, 90 tagningar,
  3 per ljud). Bästa tagningen valdes med CLAP + AST (talstraff) + längd/tystnad: `D:\GamesProjects\ai-ljud\cek_valj.py`.
  Tabell över val, poäng och prompter: `docs/ljud-konsol.md`. Beslut: BESLUT.md 2026-12-18.
- Konsolen har en egen uppsättning, `audio/sfx-konsol/` (30 m4a, 428 kB). Smartphone Empire behåller `audio/sfx`.
  Sju nya händelseljud: avtal, massa, gala, nat, arkad, retro, slim. Syntljudet i `js/core/ljud.js` är reserv.
- Nivåerna är jämna: alla stora ljud ligger på −26,9 LUFS (förut 3,2 dB spridning), tickljuden lägre (VOL_K i ljud.js).
- main = 9230aa3, tagg v0.19.0 på c88d121, båda zip på releasen, Pages version.json = 0.19.0. verify 71/71 gröna,
  `tools/ljud-konsol-test.mjs` grön. Musiken är orörd. Inget nytt App Store-bygge behövdes (CE 1.2 bygge 7 väntar hos Apple).
- Inget körs: ingen vakt, ingen loop, inget på grafikkortet.

## Nästa steg när tornet väcker
1. **Console Empire 1.2 godkänd:** starta PPO-testet för Console Empire (p103 i andra rapporten): anpassa
   `app/tools/asc-ppo.mjs` för `--app konsol` och skicka det i ett eget inskick (inte med en appversion). Kör
   `framsteg.mjs --rapport mobilfabriken-konsol --klar p103` när det är ute.
2. **24 dec:** läs tratten (p102 andra rapporten, p2 första): tornets `/api/statistik` filtrerat på Console Empire +
   stats.8bitcat.io-händelserna från p101 (studio_avtal, duell, massa, arkad_maskin, retro_slapp, eget_spel,
   kontakt_visad/kontakt_klick, slim, gala, tillbehor_spel, nat_start, legend). Skriv fynden i BESLUT.md och bocka av.
3. **Smartphone Empire 1.4 godkänd:** kontrollera topplistorna (`node app/tools/asc-gamecenter.mjs skicka`) och starta
   PPO-testet när det är godkänt: `node app/tools/asc-ppo.mjs starta`.
4. **Startpaketet godkänt:** inget att göra, spelet visar köpet när StoreKit returnerar det.
5. **Avslag:** läs skälet, rätta, en rad i `D:\GamesProjects\APPLE-FEL.md`, skicka in igen (`asc-app.mjs skicka`;
   PPO-test för sig med `asc-ppo.mjs skicka`).

## Öppna frågor till Carl
- **Apple Search Ads:** görs aldrig (Carl 18 dec: «inget apple ads»). p104, p5 och p6 är strukna, inte öppna frågor.
- Kontorsslingan: kontor-1 är inlagd (0.20.0). kontor-2 ligger oanvänd i biblioteket.
- NAMNVAL.md nämner inte appen, så namnen behålls.

## Bevis
- Verify i LF-utcheckad worktree: 0.17.0 71/71 gröna, 0.18.0 71/71 gröna (17 dec).
- `node tools/konsol-sim-test.mjs` grönt med 21 nya kontroller (slim, gala, nättjänst, legender, tillbehör).
  `node tools/konsol-spela-test.mjs` 48/48. i18n 2434/2434 på alla 14 språk.
- Skärmbilder av de nya korten: `tools/out/a101-*.png`, `a102-*`, `a103-arkad2`, `a104-massa2`, `a106-retro`,
  `s101-slim`, `s102-gala`, `s104-nat`, `s104-natrad`, `s105-legend` (lokalt, inte i git).
- Val per del: BESLUT.md (avsnittet «Rapportvalen ur andra rapporten») och minnet `project_release_0-17-0.md`.
- Övriga sessioners ocommittade filer i huvudutcheckningen (rör inte): app/tools/asc-testflight.mjs,
  ios-linux/inskickskoll.py, ios-linux/paketera.sh, ios-linux/__pycache__/.

## Lärdomar
- `framsteg.mjs` vill ha id:n kommaseparerade; med mellanslag registreras bara det första.
- verify och paket.mjs måste köras i en utcheckning med LF (`git -c core.autocrlf=false worktree add/checkout`),
  annars faller three.min.js på hash-kontrollen.
- Ett kort som väntar på något annat måste ha en tidsgräns, annars kan kortkön låsa sig (4309b0b).
