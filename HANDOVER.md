# HANDOVER – Smartphone Empire / Console Empire (mobilfabriken), 23 dec 15:55

Worktree `C:\GamesProjects\mobilfabriken-aso`. **Omritningen är klar och ute som självuppdatering 0.22.0 «Omritat».**
Före och efter: https://kingensdator.taildec823.ts.net/rapport/mobilfabriken-aso-omritning/ · Bilderna tas om med
`node tools/omritning.mjs efter [filter]` (59 scener, `SPRAK=en`, `APPLAGE=konsol`).

## App 1.6 (Smartphone Empire): nya bilder, ikon och startbild
- **1.6 (bygge 7) är ute sedan 23 dec 23:12** (READY_FOR_SALE, inskick `67a1c310`). Självuppdatering är tillåten igen.
- **Butiksbilderna byttes med 1.6, ute 23 dec 2026 kl. 23:12.** PPO-testet «Showen först» (1399b17c) får fortsätta: en ny version avbryter
  det inte (kollat hos Apple 23 dec, OMRITNING.md). Siffrorna före och efter att 1.6 gått ut går inte att jämföra rakt av.
- **Game Center-bilderna** är omritade (`gc-bilder.mjs`, 64×64 med spelets ritverktyg) och skickades i ett eget inskick:
  `asc-gamecenter.mjs bytbilder`, sedan `skicka-bilder`. **Inskickat 23 dec 23:32:** `6c062fb8-1cd9-4ae8-a04a-a6c1739feb8f`, nio prestationer (version 2, 16 språk), WAITING_FOR_REVIEW.
- Bilderna tas om med `skarmbilder.mjs --lang <språk>` (alla språk på cirka 12 minuter) och sedan `ramar.mjs`.

## Läget nu
- **Smartphone Empire 1.6 (bygge 7) är READY_FOR_SALE.** Framtidspaketet (`6849559055`, 39 kr) är APPROVED. Händelsen
  «The Future Chapter 2» (`6849570968`) är PUBLISHED, 22 dec–21 jan. Holiday Rush 2026 är också PUBLISHED (till 10 jan).
- **PPO «Showen först» (SE) körs:** `asc-ppo.mjs starta` svarade 409 «Can't start experiment, it's already running»,
  50 %, test 1399b17c. Ett godkänt test börjar av sig självt när versionen släpps.
- **Console Empire 1.2 (bygge 7) är READY_FOR_SALE.** PPO «Reklamfilmen först» körs (2f9f2855). Händelsen Console Wars 1982 är PUBLISHED.
- **0.23.0 «Längre resa» släppt 23 dec, bara för Smartphone Empire.** Releasen v0.23.0 har med flit inget `-konsol.zip`: Console Empire är inte i balans (allt upplåst dag 14, målet är dag 21) och stannar på 0.22.0 (appuppdatering.js gör ingenting när paketet saknas). Kör inte `node app/paket.mjs` för v0.23.0, det laddar upp båda. Paketen byggs i en LF-utcheckning: `C:\GamesProjects\_balans\mobilfabriken-slapp`.
- **0.24.0 «Nästa nivå» släppt 23 dec 11:00 med paket till båda apparna.** Console Empires kapitel 2 (2027–2060), se docs/KONSOLKAPITEL2.md.
- **0.25.0 «Nya spelvärldar» (23 dec): Console Empires omritning**, bara `-konsol.zip` (inget syns i Smartphone Empire). Vyerna fotas med
  `node tools/omritning-konsol.mjs fore|efter [filter]` och glimtarna med `node tools/glimtark.mjs <ut.png> <id,id>`.
- **Console Empire 1.3:** ny ikon, startbild och butiksbilder på alla språk. **Butiksbilderna byts med 1.3 (bygge 8, inskickad 23 dec 2026 kl. 15:52, inskick 93b11458, WAITING_FOR_REVIEW).** Släpp ingen OTA till Console Empire förrän den är godkänd. PPO-testet
  «Reklamfilmen först» (2f9f2855) får fortsätta, men siffrorna före och efter att 1.3 gått ut går inte att jämföra rakt av.
  **Efter godkännandet:** byt Game Center-bilderna i ett eget inskick (`app/tools/gc-bilder.mjs`, `asc-gamecenter.mjs prestationsbilder`).
- **Spelversion (OTA) ute:** Smartphone Empire 0.24.0, Console Empire 0.25.0 (Pages version.json = 0.25.0). En app åt gången: `node app/paket.mjs --app telefon|konsol`.
- **Hos Apple:** Smartphone Empires Game Center-bilder (6c062fb8) och Console Empire 1.3 (93b11458) väntar på granskning. Byggjobbet job-000514 är klart och använt.
- **Inget körs:** ingen vakt, loop eller bakgrundsskal, inget i byggkön och inget på grafikkortet.

## Väntar på datum
- **24 dec 09:00:** schemaläggarens engångsuppgift `Kontrolltornet-vack-konsol-tratt-24dec` väcker mappen med p102.

## Exakt vad som görs när tornet väcker
1. **24 dec (p102 i CE:s andra rapport, p2 i den första):** läs tratten. Källorna är tornets `/api/statistik` och
   händelserna i stats.8bitcat.io. Läs också båda PPO-testens utfall i App Store Connect (visningar → hämtningar per variant):
   «Showen först» (SE) och «Reklamfilmen först» (CE). Skriv fynden i BESLUT.md, sedan
   `framsteg.mjs --rapport mobilfabriken-konsol --inte-vantar p102` och `--klar p102`.
2. **Ett PPO-test visar en klar vinnare:** gör varianten till originalbilder (rekommenderat val) och skriv en rad i BESLUT.md.
3. **Nytt uppdrag med kodändringar:** Smartphone Empire får självuppdateras (OTA) som vanligt. Medan CE 1.3 granskas går ingen OTA ut för
   Console Empire, bygg i stället CE 1.3 (9) till TestFlight. Behövs native-ändringar: bygg nästa version (SE 1.7) hemma
   (`ios-linux/bygg.sh`) och skicka in med AFTER_APPROVAL.

## Öppna frågor till Carl
- Inga. Apple Search Ads görs aldrig (Carl 18 dec). NAMNVAL.md nämner inte apparna, så namnen behålls.

## Bevis
- 22 dec 11:10: `asc-app.mjs` → version 1.5 READY_FOR_SALE, bygge 6 VALID. `asc-iap.mjs lista` → Framtidspaketet APPROVED.
  `asc-event.mjs lage` → tre händelser PUBLISHED. `asc-ppo.mjs starta` → 409 already running.
- **0.22.0:** main 568bb58, tagg v0.22.0, båda paketen på releasen med kontrollerad sha256, Pages version.json = 0.22.0. Provsviten: alla 71 steg gröna i LF-utcheckning (45 i första körningen, 26 föll på tidsgränsen vid 100 % CPU och gick igenom i omkörningen).
- Mappen `C:\GamesProjects\_omritning-lf` är en tillfällig LF-klon från släppet och kan tas bort av Carl.
- Commit 195d773 (BESLUT 22 dec 11:10) på main. Tidigare: BESLUT 19–20 dec, minnet `project_release_0-21-0.md`,
  release v0.21.0 på github.com/8bitcat/mobilfabriken.

## Huvudutcheckningen (C:\GamesProjects\mobilfabriken) – rör inte utan att kolla
- Lokala `main` ligger efter origin/main och har 1 egen opushad commit `8f541d8` («livstecken under uppladdning …»,
  `ios-linux/asc-xtool.mjs`). Kontrollera mot origin innan den pushas eller kastas.
- Ocommittade filer från andra sessioner (CE-variantbytet, `app/tools/asc-testflight.mjs`, `ios-linux/inskickskoll.py`,
  `paketera.sh`, `likhetskoll.py`). Bygg och verifiera i en egen utcheckning med LF, inte där.
- Worktree `mobilfabriken-konsol`: `js/data/konsol.js` står som borttagen (ocommittad). Kör `git checkout HEAD -- js/data/konsol.js`
  innan något byggs därifrån.

## Lärdomar
- gh står på carlpalsson, så `git push` mot 8bitcat/mobilfabriken ger 403. Pusha med 8bitcats token för ett enda kommando
  (`gh auth token --user 8bitcat`), utan att byta konto.
- Ett godkänt PPO-test med startdatum satt börjar köra av sig självt när versionen släpps; `starta` ger då 409 «already running».
- ASC-nyckeln 94H7H2CY53 delas av alla sessioner och timkvoten (3600) tar slut. Apple ger sporadiskt 401/500; försök igen.
- `git commit -a` efter ett bygge får med `app/ios/App/CapApp-SPM/Package.swift`. Commita med namngivna filer.
- i18n-bygget läser `tools/out/i18n-nycklar.json`: kör `node tools/i18n-nycklar.mjs` först.
- Granskningsanteckningen får vara högst 4000 tecken. verify och paket.mjs körs i en utcheckning med LF.
