# Mobilfabriken i App Store – allt att fylla i

Allt nedan klistras in i **App Store Connect → Mobilfabriken**. Längderna är kontrollerade mot Apples gränser.
Upplägget är samma som Pixelcity (snabbfilen/app/appstore.md): Capacitor-app, Codemagic bygger, TestFlight → App Store.

## Vad som är Carls klick och vad som är automatiskt

Apple har inget API för att skapa själva appen, och Codemagic har inget API för signeringsfiler. Allt annat
gör `node app/tools/asc-app.mjs` (texterna nedan läses därifrån) och Codemagic-bygget.

Den engelska sidan (huvudspråk, namnet **Smartphone Empire**, Carl 2026-11-24) står i `app/appstore-en.md`.
Den här filen är den svenska sidan (namnet **Mobilfabriken**). Verktyget fyller i båda.

1. **Carl – App Store Connect → My Apps → ＋ → New App.** Platforms iOS · Name `Smartphone Empire` · Primary Language **English (U.S.)** ·
   Bundle ID `io.eightbitcat.mobilfabriken` (ligger redan i listan – registrerat via API 2026-11-23) · SKU `mobilfabriken` ·
   User Access Full Access. Säg sedan till Claude (Apple ID hämtas via API:t och skrivs in i codemagic.yaml).
2. **Automatiskt (2026-11-25):** signeringen. Bygget hämtar eller skapar App ID och profil själv (codemagic.yaml,
   certifikat XVHF37T5LZ, nyckeln som hemlig variabel i Codemagic). `node app/tools/ny-app.mjs --bundle … --namn …`
   förbereder en ny app (App ID, Codemagic, nyckeln) och säger till när New App behövs.
3. **Automatiskt:** `node app/tools/asc-app.mjs allt` fyller App Information (kategorier, rättigheter, åldersgräns 4+,
   namn, undertitel, integritets-URL), iOS 1.0 (copyright, manuell release, beskrivning, nyckelord, promo, support- och
   marknads-URL), skärmbilderna, App Review-kontakt och Notes samt pris (gratis, alla länder).
4. **Automatiskt:** bygget startas med `node D:\GamesProjects\snabbfilen\app\tools\codemagic.mjs start 6b04bf75fad19c99bc218537 ios-testflight main`,
   hamnar i TestFlight efter ~15 minuter och kopplas till 1.0 med `asc-app.mjs bygge`.
5. **Carl – TestFlight:** installera TestFlight-appen på iPhonen och provspela (listan längst ner).
6. **Carl – App Privacy:** App Store Connect → Mobilfabriken → App Privacy → *No, we do not collect data* → Publish
   (finns inte i API:t).
7. **Carl säger "skicka in"** → `node app/tools/asc-app.mjs skicka` (Add for Review). Skriptet skickar aldrig på eget initiativ.

## App Information

**Name** (svenska, högst 30 – engelska: Smartphone Empire: Tycoon i app/appstore-en.md)
```
Mobilfabriken: Tycoon
```

**Subtitle** (högst 30)
```
Simulator – designa mobiler
```

- **Primary Category:** Games → **Simulation** · **Secondary:** Games → **Strategy**
- **Content Rights:** innehåller inte tredjepartsinnehåll (kryssa *No*).
- **Age Rating:** svara *None/No* på allt (inget våld visas, inga köp, ingen chatt, inga konton) → **4+**.
  Spelglimtarna är lugna scener även för de spel som i verkligheten är våldsamma (beslut i docs/KONSOLPLAN.md).
- **Privacy Policy URL:** `https://8bitcat.github.io/mobilfabriken/integritet.html`

## Pricing and Availability

Gratis, alla länder utom Kina. Köp i appen: investerare, forskningspaket, Guldpaketet, Supporter och Startpaket (app/tools/asc-iap.mjs).

## App Privacy

**Data Collection:** *No, we do not collect data from this app.* Spelet har inga konton, ingen analys, ingen reklam och
ingen nätverkstrafik alls i appen (three.js ligger lokalt, sparningen i appens egen lagring).

## Distribution → iOS 1.0 (App Store-sidan, svenska)

**Promotional Text** (högst 170 tecken)
```
Nytt: dagens utmaning med belöning varje dag och topplistor i Game Center. Starta ett mobilbolag i ett garage 2007 och bygg ett teknikimperium fram till 2035.
```

**Description** (högst 4 000 tecken)
```
Starta ett mobilbolag i ett garage den 1 januari 2007 – med två miljoner kronor och två anställda – och bygg ett teknikimperium.

DESIGNA DINA TELEFONER
Tretton steg: skärm, kameror, chip, minne, batteri, nät, mjukvara, material, färg, yta och märke. Telefonen visas i riktig 3D, ändras medan du väljer och går att snurra med fingret.

BYGG OCH LANSERA
Teamet bygger telefonen – blå prickar är kvalitet, röda buggar ska lagas. Välj reklamkampanj, beställ första partiet och lansera på en show där kritikerna sätter betyg.

SÄLJ VECKA FÖR VECKA
Följ försäljningen, sänk priset, bli viral, släpp uppdatering 1.1 – och håll koll på konkurrenterna som släpper nya modeller varje år. Julhandeln, finanskrisen och chipbristen slår till.

FORSKA 2007–2035
Ett teknikträd med 189 uppfinningar, år för år: pekskärm, appar, selfiekamera, 5G och vikbara telefoner – och sedan påhittad framtidsteknik som rullbara skärmar, 6G, kvantchip och grafenbatterier. Och nya prylar – surfplattor, laptops, smarta klockor och hörlurar.

VÄX MED BOLAGET
Anställ forskare och buggfixare, håll moralen uppe och möblera kontoret med sextio möbler. Flytta från garaget till litet kontor, kontorsvåning, studio och huvudkontor. Erövra Europa, Amerika och Asien.

NYTT VARJE DAG
Dagens utmaning ger pengar och forskningspoäng. Klättra på topplistorna i Game Center: bästa betyget, flest sålda telefoner och snabbast till huvudkontoret. Öppna egna butiker i nio städer – galleria, storgatan eller flaggskeppsbutik – och se kön ringla på lanseringsdagen. Välj billig, bra eller premium leverantör, och möt rivalernas vd:ar som utmanar dig på duell när ni lanserar samma vecka.

Spela på 15 språk: svenska, engelska, spanska, tyska, franska, polska, italienska, portugisiska, nederländska, norska, danska, indonesiska, turkiska, vietnamesiska och arabiska.

Pixelgrafik, guiden Mio som visar vägen, 28 mål, gåvor varje dag och ett museum med alla dina telefoner. Inga konton och ingen reklam. Spelet sparas på din enhet och fungerar utan internet. Frivilliga köp i butiken: investerare, forskningspaket, Guldpaketet, Supporter och Startpaketet.
```

**Keywords** (högst 100 tecken, kommatecken utan mellanslag)
```
mobiltelefon,smartphone,telefon,företag,ekonomi,startup,strategi,pixel,retro,uppfinnare,topplista
```

**What's New** (högst 500 tecken)
```
Topplistor i Game Center: tävla om bästa betyget, flest sålda telefoner och snabbast till huvudkontoret. Dagens utmaning: ett nytt uppdrag varje dag med pengar och forskningspoäng som belöning. Egna butiker i nio städer, med kö utanför på lanseringsdagen. Välj leverantör, möt rivalernas vd:ar i dueller och forska ända till 2035: rullbara skärmar, 6G och kvantchip. Se reklamfilmen för din telefon efter showen. Större knappar, ett livligare kontor och ett nytt Startpaket.
```

**Support URL**
```
https://8bitcat.github.io/mobilfabriken/support.html
```

**Marketing URL** (frivillig)
```
https://8bitcat.github.io/mobilfabriken/
```

**Skärmbilder** (`node app/tools/skarmbilder.mjs`, hamnar i `app/store/skarmbilder/`):
- iPhone 6,3" (2622 × 1206) – den enda iPhone-storleken App Store Connect kräver ("iPhone with Dynamic Island, medium display")
- iPad 13" (2752 × 2064)

**Game Center:** på sedan 1.4 – tre topplistor (app/tools/asc-gamecenter.mjs), kopplas till versionen med `asc-gamecenter.mjs version <v>`.

**Copyright**
```
2026 8bitcat Productions
```

**Version Release:** *Manually release this version* (så att du väljer dagen själv).

## App Review Information (engelska – för Apples granskare)

**Sign-In required:** nej.

**Contact:** Carl Palsson · ditt mobilnummer · hello@8bitcat.io

**Notes**
```
Smartphone Empire (Mobilfabriken in Swedish) is a single-player pixel-art tycoon game in English and Swedish. See the English notes (primary language).
```

## Till TestFlight-testet (Carl, efter bygge 1)

- Starta kallt tre gånger: spelet ska komma till startmenyn varje gång (Capacitor 8.6.2 har rättningen för iOS 27-hängningen).
- Konsoldesignern: snurra konsolen i 3D, byt till PIXEL i MENY och tillbaka.
- Spela igenom Mios handledning 1982, stäng appen, öppna igen: sparningen ska ligga kvar.
- iPad: spelet ska ligga centrerat med svarta band över och under (4:3).
- Inget tips om "Lägg till på hemskärmen" ska synas (det är Safaris tips).
