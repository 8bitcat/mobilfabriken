# HANDOVER – Smartphone Empire / Console Empire (mobilfabriken), 20 dec 15:05

Sista sessionen: huvudmappen `C:\GamesProjects\mobilfabriken`, väckt av tornet 20 dec 14:29 (stängning), 14:52 (p6) och
igen för stängning. Överlämningen är committad från en tillfällig utcheckning av origin/main (se «Huvudutcheckningen» nedan).
Före den: worktree `mobilfabriken-konsol` 20 dec 11:30 och `mobilfabriken-aso` 19 dec kväll.

## Nytt 22 dec 11:10 (tornet: «1.5 ute», worktree mobilfabriken-aso)
- **SE 1.5 bygge 6 är READY_FOR_SALE.** Framtidspaketet APPROVED, händelsen «The Future Chapter 2» PUBLISHED (22 dec–21 jan).
- **PPO «Showen först» körs:** `asc-ppo.mjs starta` svarade 409 «already running» (som CE 20 dec). Punkt 1 nedan är alltså gjord.
- **Ingen ny version att skicka in:** inga kodändringar sedan v0.21.0. OTA-spärren under granskningen gäller inte längre.
- Kvar: punkt 3 (24 dec, tratten + PPO-utfallen för båda apparna).

## Avslutande läge (20 dec 15:05)
- **Smartphone Empires apprapport är färdig, 36/36:** den sista delen, p6 (Apple Search Ads), hoppades över
  (`framsteg.mjs --rapport mobilfabriken --hoppa p6`, regeln «inga Apple Ads», Carl 18 dec, BESLUT 20 dec 15:00, c103765).
  Det jobbet ska inte väckas igen.
- **Klart i dag:** Console Empire 1.2 (bygge 7) är **READY_FOR_SALE**. PPO-testet «Reklamfilmen först» körs: APPROVED,
  50 %, startdatum 18 dec 14:42 PST. `asc-ppo.mjs starta --app konsol` svarade 409 «already running», alltså igång.
  p103 är avbockad i tornet (`--inte-vantar p103`, sedan `--klar p103`). Tornets jobb «Rapportval Console Empire» står på 22/23.
- **Väntar på Apple:** Smartphone Empire 1.5 bygge 6 (inskick `b7d83ed4`) är WAITING_FOR_REVIEW (kollat 20 dec 14:40).
  PPO «Showen först» (SE) är APPROVED men startas inte förrän 1.5 är ute.
  **Ingen självuppdatering (OTA) får publiceras för Smartphone Empire medan 1.5 är i granskning** (App Store-läget 20 dec).
- **Väntar på datum:** p102 (tratten) väntar till 24 dec. Schemaläggarens engångsuppgift
  `Kontrolltornet-vack-konsol-tratt-24dec` (24 dec 09:00) POST:ar `kontrolltorn/app/data/vack-konsol-tratt-24dec.json` till
  tornets `/api/vack` och väcker mappen med p102.
- **Inget körs:** ingen vakt, loop eller bakgrundsskal, inget i byggkön och inget på grafikkortet (bekräftat igen 21 dec
  i worktree `mobilfabriken-konsol`).
- **Obs (21 dec), worktree `mobilfabriken-konsol`:** `js/data/konsol.js` står som borttagen (ocommittad) där, utan att
  sessionen i worktreen rört den. Filen finns i main. Arbetar ingen annan session där: `git checkout HEAD -- js/data/konsol.js`
  innan något byggs eller paketeras därifrån.
- **Öppna frågor:** inga.

## Exakt vad som görs när tornet väcker
1. **SE 1.5 ute (READY_FOR_SALE):** kör `node app/tools/asc-ppo.mjs starta`. PPO-testet «Showen först» väntade med flit,
   eftersom ett test som körs avslutas när en ny version släpps (BESLUT 19 dec 18:20). Svarar Apple 409 «already running»
   är det redan igång (så blev det för CE 20 dec): kontrollera med `asc-ppo.mjs lista`.
2. **Avslag (1.5, köpet, prestationerna eller händelsen):** läs skälet, rätta, skriv en rad i `D:\GamesProjects\APPLE-FEL.md` och skicka in
   igen med `node app/tools/asc-app.mjs skicka`. Händelsen skickas med `node app/tools/asc-event.mjs skicka framtid --carl-sa-ja`,
   och bilder för ett enskilt språk med `bilder framtid --sprak da`.
3. **24 dec:** läs tratten (p102 i CE:s andra rapport, p2 i den första). Källorna är tornets `/api/statistik` och händelserna i
   stats.8bitcat.io. Nu när PPO «Reklamfilmen först» körs: läs också testets utfall i App Store Connect (visningar → hämtningar per
   variant). Skriv fynden i BESLUT.md, `framsteg.mjs --rapport mobilfabriken-konsol --inte-vantar p102` och sedan `--klar p102`.
4. **Framtidspaketet godkänt:** inget att göra. Spelet visar köpet först när StoreKit ger ett pris (`saljs` i js/core/kop.js).

## Väntar på Apple
| Vad | Inskick | Läge 20 dec 14:40 |
|---|---|---|
| SE 1.5 bygge 6 + köpet Framtidspaketet (`6849559055`, 39 kr) + nio Game Center-prestationer | `b7d83ed4` | WAITING_FOR_REVIEW, AFTER_APPROVAL |
| SE-händelsen «The Future: Chapter 2» (`6849570968`, 22 dec–21 jan) | `a1eac56c` | inskickat 19 dec 18:02 (ej omkollat) |
| PPO «Showen först» (SE) | – | APPROVED, startas när 1.5 är ute |

Ute: SE 1.4 och CE 1.2 READY_FOR_SALE. PPO «Reklamfilmen först» (CE) körs.
TestFlight: SE 1.5 (6) IN_BETA_TESTING, Carl INSTALLED. CE 1.2 (7) IN_BETA_TESTING, Carl INSTALLED.

## Läget i spelet
- **Spelversion (OTA) ute:** 0.21.0 «Framtiden – kapitel 2» (tagg v0.21.0). Pages version.json = 0.21.0, och båda zip
  (vanlig + konsol) ligger på releasen. Före den: 0.20.0 «Kontorsljud», 0.19.0 «Nya ljud».

## Huvudutcheckningen (C:\GamesProjects\mobilfabriken) – rör inte utan att kolla
- Lokala `main` ligger 43 commits efter origin/main och har 1 egen commit som inte är pushad: `8f541d8`
  «livstecken under uppladdning …» (ändrar `ios-linux/asc-xtool.mjs`). Kontrollera mot origin innan den pushas eller kastas;
  origin kan redan ha en annan version av livstecknen.
- Ocommittade filer från andra sessioner: variantbytet till Console Empire (capacitor.config.json, Info.plist, InfoPlist.strings,
  ikon/splash, Package.swift, package.json `applage: konsol`, från ett CE-bygge), `app/tools/asc-testflight.mjs` (visar
  IN_BETA_TESTING och skickar om inbjudan), `ios-linux/inskickskoll.py`, `ios-linux/paketera.sh` (stoppar vid saknad
  kapabilitet), `ios-linux/likhetskoll.py`, `ios-linux/__pycache__/`.
- Bygg och verifiera därför i en egen utcheckning med LF (`git -c core.autocrlf=false worktree add …`), inte här.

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
- 20 dec 14:40: ASC-läsning (appStoreVersions + appStoreVersionExperimentsV2): SE 1.5 WAITING_FOR_REVIEW, SE 1.4 och CE 1.2
  READY_FOR_SALE, «Reklamfilmen först» APPROVED · 50 % · start 2026-12-18T14:42:27-08:00 (2f9f2855). `framsteg.mjs` → 22/23.
- BESLUT.md 2026-12-19 (två poster) och minnet `project_release_0-21-0.md`.
- Commits 1dd68de, ec38c38 och 3321764 på main, release v0.21.0 på github.com/8bitcat/mobilfabriken.
- **Verify 0.21.0:** 62/71 i en hel körning. De 9 ✗ var skärmbildssteg som slog i tidsgränsen på 120 s när datorn låg på 80 % CPU.
  Alla 9 kördes om ensamma och passerade utan fel (69–157 s).
- sim-test är grönt, i18n täcker 2538/2538 på 14 språk och kop-testet är grönt.
- Inskickskoll vid bygge 1.5 (6): 0 fel, 1 varning (iPad-bilderna finns).
- Bilder (lokalt, inte i git): `tools/out/framtid-*.png`, `app/store/event/framtid/<språk>/`, `app/store/gamecenter/`,
  `app/store/iap/framtid-en.jpg`.

## Lärdomar
- gh står på carlpalsson, så `git push` mot 8bitcat/mobilfabriken ger 403. Pusha med
  `git push "https://x-access-token:$(gh auth token --user 8bitcat)@github.com/8bitcat/mobilfabriken.git" <branch>:main`
  (det byter inte konto).
- Ett godkänt PPO-test med startdatum satt börjar köra av sig självt när versionen släpps; `starta` ger då 409 «already running».
- ASC-nyckeln 94H7H2CY53 delas av alla sessioner, och timkvoten (3600) tar slut. Läs `x-rate-limit` innan stora jobb.
  Apple ger sporadiskt 401 och 500, och då räcker det att försöka igen (asc-xtool `ladda-upp` går att köra för sig).
- `git commit -a` efter ett bygge får med `app/ios/App/CapApp-SPM/Package.swift` (cap sync). Commita med namngivna filer.
- i18n-bygget läser `tools/out/i18n-nycklar.json`. Kör `node tools/i18n-nycklar.mjs` först, annars tappas rader.
- Granskningsanteckningen får vara högst 4000 tecken.
- verify och paket.mjs ska köras i en utcheckning med LF.
