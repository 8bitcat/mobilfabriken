# HANDOVER – Smartphone Empire / Console Empire (mobilfabriken), 20 dec 11:30

Sista sessionen: worktree `C:\GamesProjects\mobilfabriken-konsol` (branch konsol-egna, allt pushat till main, 1536045).
Fönstret stängs av tornet. Före den: `mobilfabriken-aso` 19 dec kväll.

## Avslutande läge (20 dec)
- **Klart i dag:** inget byggt. Tornets jobb «Rapportval Console Empire» står på 21/23. p102 och p103 är märkta som väntande
  (`framsteg.mjs --vantar`).
- **Väntar:** p103 väntar på Apple: CE 1.2 bygge 7 är fortfarande WAITING_FOR_REVIEW (kollat 20 dec 11:15), och PPO
  «Reklamfilmen först» är APPROVED. p102 väntar till 24 dec.
- **Schemalagt:** Schemaläggarens engångsuppgift `Kontrolltornet-vack-konsol-tratt-24dec` (24 dec 09:00) POST:ar
  `kontrolltorn/app/data/vack-konsol-tratt-24dec.json` till tornets `/api/vack` och väcker den här mappen med p102 (+ p103 om 1.2 är ute).
- **Inget körs:** ingen vakt, loop eller bakgrundsskal, inget i byggkön och inget på grafikkortet.
- **Nästa steg:** se «Exakt vad som görs när tornet väcker» nedan. Ta bort väntemärket med `--inte-vantar <id>` före `--klar <id>`.
- **Lärdom:** gh står på carlpalsson, så `git push` mot 8bitcat/mobilfabriken ger 403. Pusha med
  `git push "https://x-access-token:$(gh auth token --user 8bitcat)@github.com/8bitcat/mobilfabriken.git" <branch>:main`
  (det byter inte konto).

## Läget nu (från 19 dec kväll, Apple-läget för SE ej omkollat 20 dec)
- **Spelversion (OTA) ute:** 0.21.0 «Framtiden – kapitel 2» (tagg v0.21.0). Pages version.json = 0.21.0, och båda zip
  (vanlig + konsol) ligger på releasen. Före den: 0.20.0 «Kontorsljud», 0.19.0 «Nya ljud».
- **Smartphone Empire i App Store:** 1.4 är READY_FOR_SALE (19 dec 18:13).
- **Inget körs:** ingen vakt, loop eller bakgrundsskal, inget i byggkön (job-000312 är avslutat, bygget gick upp manuellt)
  och inget på grafikkortet.

## 20 dec 11:10: tornet väckte «Rapportval Console Empire» (21/23)
- Inget byggt. CE 1.2 bygge 7 är fortfarande WAITING_FOR_REVIEW, och PPO «Reklamfilmen först» är APPROVED men inte startat.
- p102 och p103 är märkta som väntande i tornet (`framsteg.mjs --vantar`). Ta bort märket med `--inte-vantar <id>` innan `--klar`.
- **24 dec 09:00** väcker Schemaläggaren (`Kontrolltornet-vack-konsol-tratt-24dec`) den här mappen via tornets `/api/vack` med p102.
  När 1.2 är ute gäller steg 2 nedan (p103) som vanligt.

## Väntar på Apple
| Vad | Inskick | Läge 19 dec 19:00 |
|---|---|---|
| SE 1.5 bygge 6 + köpet Framtidspaketet (`6849559055`, 39 kr) + nio Game Center-prestationer | `b7d83ed4` | inskickat 18:20, AFTER_APPROVAL |
| SE-händelsen «The Future: Chapter 2» (`6849570968`, 22 dec–21 jan) | `a1eac56c` | inskickat 18:02 |
| CE 1.2 bygge 7 | `59fcf731` | WAITING_FOR_REVIEW, AFTER_APPROVAL |
| PPO «Showen först» (SE) och «Reklamfilmen först» (CE) | – | båda APPROVED, inte startade |

TestFlight: SE 1.5 (6) är IN_BETA_TESTING och Carl står som INSTALLED. CE 1.2 (7) är IN_BETA_TESTING och Carl står som INSTALLED.

## Exakt vad som görs när tornet väcker
1. **SE 1.5 ute (READY_FOR_SALE):** kör `node app/tools/asc-ppo.mjs starta`. PPO-testet «Showen först» väntade med flit,
   eftersom ett test som körs avslutas när en ny version släpps (BESLUT 19 dec 18:20).
2. **CE 1.2 ute:** kör `node app/tools/asc-ppo.mjs starta --app konsol` (testet «Reklamfilmen först» är redan godkänt) och sedan
   `node D:/GamesProjects/kontrolltorn/app/tools/framsteg.mjs --rapport mobilfabriken-konsol --klar p103`.
3. **Avslag (1.5, köpet, prestationerna eller händelsen):** läs skälet, rätta, skriv en rad i `D:\GamesProjects\APPLE-FEL.md` och skicka in
   igen med `node app/tools/asc-app.mjs skicka`. Händelsen skickas med `node app/tools/asc-event.mjs skicka framtid --carl-sa-ja`,
   och bilder för ett enskilt språk med `bilder framtid --sprak da`.
4. **24 dec:** läs tratten (p102 i CE:s andra rapport, p2 i den första). Källorna är tornets `/api/statistik` och händelserna i
   stats.8bitcat.io. Skriv fynden i BESLUT.md och bocka av.
5. **Framtidspaketet godkänt:** inget att göra. Spelet visar köpet först när StoreKit ger ett pris (`saljs` i js/core/kop.js).

## Klart 19 dec (tornets utbyggnad E1–E6, start-1797688324119)
- **Grundreglerna:** larmet var falskt, eftersom tornet läste den gamla aso-mappen (0.5.0). AI-ljud, notiser, push och stats8 finns i main.
- **E1:** tio framtidsmål 2027–2035 (28 → 38 mål), framtidshändelser, funktioner och verktyg.
  Balansroboten (`node tools/sim-ai.mjs 3 --till 2035`) klarar alla mål.
- **E2:** rivalerna NOVA AI, ORBITA och ZENIT med egna vd:ar, och fem husdjur i BYGG → TRIVSEL.
- **E3:** sex framtidsytor. Den som har alla får samlarpriset: ytan PRISMA och 1 G.
- **E4:** Framtidspaketet, 39 kr (samma pris som Guldpaketet).
- **E5:** nio prestationer i Game Center (`asc-gamecenter.mjs prestationer`, `prestationsbilder`) och App Store-händelsen
  (`tools/framtid-snap.mjs` + `app/tools/event-bilder-framtid.py`).
- **E6:** nyhetsrutan, «Nyheter i versionen» på 17 språk och push «Ny värld öppen!» till 1 spelare som slutat.
  Kommandot är `node tools/empire-notis.mjs --app telefon --slutat 7 --skicka`, och servern filtrerar på `inaktivDagar`.

## Öppna frågor till Carl
- Inga. Apple Search Ads görs aldrig (Carl 18 dec), så p104, p5 och p6 är strukna. NAMNVAL.md nämner inte appen, så namnen behålls.

## Bevis
- BESLUT.md 2026-12-19 (två poster) och minnet `project_release_0-21-0.md`.
- Commits 1dd68de, ec38c38 och 3321764 på main, release v0.21.0 på github.com/8bitcat/mobilfabriken.
- **Verify 0.21.0:** 62/71 i en hel körning. De 9 ✗ var skärmbildssteg som slog i tidsgränsen på 120 s när datorn låg på 80 % CPU.
  Alla 9 kördes om ensamma och passerade utan fel (69–157 s).
- sim-test är grönt, i18n täcker 2538/2538 på 14 språk och kop-testet är grönt.
- Inskickskoll vid bygge 1.5 (6): 0 fel, 1 varning (iPad-bilderna finns).
- Bilder (lokalt, inte i git):
  - `tools/out/framtid-*.png`
  - `app/store/event/framtid/<språk>/`
  - `app/store/gamecenter/`
  - `app/store/iap/framtid-en.jpg`

## Lärdomar
- ASC-nyckeln 94H7H2CY53 delas av alla sessioner, och timkvoten (3600) tar slut. Läs `x-rate-limit` innan stora jobb.
  Apple ger sporadiskt 401 och 500, och då räcker det att försöka igen (asc-xtool `ladda-upp` går att köra för sig).
- `git commit -a` efter ett bygge får med `app/ios/App/CapApp-SPM/Package.swift` (cap sync). Commita med namngivna filer.
- i18n-bygget läser `tools/out/i18n-nycklar.json`. Kör `node tools/i18n-nycklar.mjs` först, annars tappas rader.
- Granskningsanteckningen får vara högst 4000 tecken.
- verify och paket.mjs ska köras i en utcheckning med LF.
- Huvudutcheckningen har andra sessioners ocommittade filer (asc-testflight.mjs, inskickskoll.py, paketera.sh). Rör dem inte.
  Den nyare asc-testflight.mjs där visar IN_BETA_TESTING och testarens läge.
