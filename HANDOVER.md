# HANDOVER – Smartphone Empire / Console Empire (mobilfabriken), 22 dec 14:15

Sista sessionen: worktree `C:\GamesProjects\mobilfabriken-aso` (branch aso, fast-forwardad till origin/main), väckt av tornet
22 dec 11:07 («SE 1.5 ute», start-1797934062616) och 14:02 (omritningen, start-1797944832065). Fönstret stängs av tornet.
**Väntar på:** omritningen väntar på en session med Opus 5.6, och p102 väntar på 24 dec. Inget väntar på Apple, byggkön eller
grafikkortet, och inget körs. Öppna frågor: inga.

## Omritningen är inte påbörjad (22 dec 14:05, start-1797944832065)
- Tornets omritningskö väckte mappen med uppdraget «Omritning enligt D:\GamesProjects\OMRITNING.md». Uppdraget kräver
  modellen Opus 5.6 (`claude-opus-5-6`), men sessionen som väcktes körde **Opus 5.5 (`claude-opus-5-5`)**. Därför ritades
  inget, enligt uppdragets egen regel. Ingen kod eller grafik är ändrad.
- **När tornet väcker igen med Opus 5.6:** läs OMRITNING.md och gör hela omritningen till självuppdatering eller
  TestFlight-bygge. Tornsidan med före och efter är `D:\GamesProjects\kontrolltorn\app\rapporter\mobilfabriken-aso-omritning\index.html`.
  När allt är klart: `node D:/GamesProjects/kontrolltorn/app/tools/framsteg.mjs --id omritning --klar mobilfabriken-aso`
  och svara KLAR till «Mapp för implementerade rapporter».
- Inget annat har ändrats sedan överlämningen 11:20 nedan.

## Läget nu
- **Smartphone Empire 1.5 (bygge 6) är READY_FOR_SALE.** Framtidspaketet (`6849559055`, 39 kr) är APPROVED. Händelsen
  «The Future Chapter 2» (`6849570968`) är PUBLISHED, 22 dec–21 jan. Holiday Rush 2026 är också PUBLISHED (till 10 jan).
- **PPO «Showen först» (SE) körs:** `asc-ppo.mjs starta` svarade 409 «Can't start experiment, it's already running»,
  50 %, test 1399b17c. Ett godkänt test börjar av sig självt när versionen släpps.
- **Console Empire 1.2 (bygge 7) är READY_FOR_SALE.** PPO «Reklamfilmen först» körs (2f9f2855). Händelsen Console Wars 1982 är PUBLISHED.
- **Spelversion (OTA) ute:** 0.21.0 «Framtiden – kapitel 2» (Pages version.json = 0.21.0). Inga kodändringar sedan v0.21.0.
  OTA-spärren som gällde medan 1.5 granskades är borta.
- **Inget väntar på Apple** för någon av apparna, och det finns ingen ny version att skicka in.
- **Inget körs:** ingen vakt, loop eller bakgrundsskal, inget i byggkön och inget på grafikkortet.

## Väntar på datum
- **24 dec 09:00:** schemaläggarens engångsuppgift `Kontrolltornet-vack-konsol-tratt-24dec` väcker mappen med p102.

## Exakt vad som görs när tornet väcker
1. **24 dec (p102 i CE:s andra rapport, p2 i den första):** läs tratten. Källorna är tornets `/api/statistik` och
   händelserna i stats.8bitcat.io. Läs också båda PPO-testens utfall i App Store Connect (visningar → hämtningar per variant):
   «Showen först» (SE) och «Reklamfilmen först» (CE). Skriv fynden i BESLUT.md, sedan
   `framsteg.mjs --rapport mobilfabriken-konsol --inte-vantar p102` och `--klar p102`.
2. **Ett PPO-test visar en klar vinnare:** gör varianten till originalbilder (rekommenderat val) och skriv en rad i BESLUT.md.
3. **Nytt uppdrag med kodändringar:** självuppdatering (OTA) går ut som vanligt. Behövs native-ändringar: bygg 1.6 hemma
   (`ios-linux/bygg.sh`) och skicka in med AFTER_APPROVAL.

## Öppna frågor till Carl
- Inga. Apple Search Ads görs aldrig (Carl 18 dec). NAMNVAL.md nämner inte apparna, så namnen behålls.

## Bevis
- 22 dec 11:10: `asc-app.mjs` → version 1.5 READY_FOR_SALE, bygge 6 VALID. `asc-iap.mjs lista` → Framtidspaketet APPROVED.
  `asc-event.mjs lage` → tre händelser PUBLISHED. `asc-ppo.mjs starta` → 409 already running.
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
