# HANDOVER – Smartphone Empire / Console Empire (mobilfabriken), 17 dec kväll (uppdaterad ~20:40)

Sessionen mobilfabriken-konsol-ad, worktree `C:\GamesProjects\mobilfabriken-konsol` (branch konsol-egna, pushad till main).

## Senaste väckningen (17 dec ~20:30)
- Tornet väckte samma 23 val igen (`start-1797535725401.txt`, från knappen «Skicka alla» i rapporten). Allt var redan
  byggt och ute, så inget byggdes om. En rad i BESLUT.md (commit 2f2c51d, lokal på konsol-egna, inte pushad).
- Kollat två gånger ~20:35: Console Empire 1.2 bygge 7 står fortfarande **WAITING_FOR_REVIEW**, så p103 kan inte starta än.
  Version.json på Pages = 0.18.0. Ingen vakt, loop eller bakgrundsjobb körs.
- **Vid nästa väckning:** är CE 1.2 godkänd, kör p103 enligt steg 1 under «Nästa steg» nedan. Annars finns inget att göra före 24 dec (p102).

## Läget nu
- **Spelversion (OTA) ute:** 0.18.0 «Galan» (d1b8675, tagg v0.18.0), före den 0.17.0 «Vägar in» (933c26e, tagg v0.17.0).
  Pages version.json = 0.18.0, båda zip (vanlig + konsol) på releasen. main = 9da3e99.
- **Console Empires andra apprapport:** 21/23 i tornet. Byggt: u101–u106, m101–m102, a101–a106, s101–s105, p101.
- **Console Empires första apprapport:** 25/26 (0.15.0/0.16.0). p2 (tratten) väntar till 24 dec, p5 Search Ads är struket (Carl 18 dec: inga Apple Ads).
- **Väntar på Apple:**
  - Console Empire 1.2 bygge 7: inskick `59fcf731`, AFTER_APPROVAL. TestFlight IN_BETA_TESTING ✓, Carl INSTALLED ✓.
  - Console Empire, separata inskick: händelsen Console Wars 1982 (6848556170, inskick `aff5b66e`), köpet Studiokontakt 29 kr (6848551754).
  - Smartphone Empire 1.4 bygge 5: inskick `cc379f2f`, AFTER_APPROVAL, med de tre topplistorna i Game Center.
  - PPO-test «Showen först» (Smartphone Empire): inskick `91321c73`. Startpaket 29 kr (IAP 6848397211).
- **Inget körs:** inget jobb, ingen vakt eller loop, inget i byggkön eller på grafikkortet. Den tillfälliga worktreen
  mf-orig i scratchpad är borttagen.

## 18 dec: ljudjobbet job-000234 (Console Empire, 30 nya ljudeffekter)
- Jobbet i grafikkortets kö blev klart kl. 09:30. Valsteget föll (sf.read på m4a) och är rättat av sessionen i
  mobilfabriken-konsol (kingensdator-piped-glacier), som tar det hela vägen: kodning, prov och OTA 0.19.0.
  Ljuden ligger i `C:\GamesProjects\mobilfabriken-konsol\audio\sfx-konsol\`, och vol.json/val.json i
  `D:\GamesProjects\ai-ljud\ut-cek\sfx\`.
- Kl. 10:00 stod Pages fortfarande på 0.18.0. Väcks mobilfabriken-sessionen för det här jobbet igen: kolla först om
  0.19.0 är ute (`git log origin/main`, Pages version.json). Rör inte Console Empires ljud, kod, OTA eller inskick
  medan den sessionen lever.
- Mobilfabriken-sessionen har inget pågående arbete: ingen vakt, ingen loop och inget i bakgrunden.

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
- Smartphone Empires kontorsslinga (kontor-1/2) väntar på Carls OK (`MILJO_FILER = []` i js/core/miljo.js).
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
