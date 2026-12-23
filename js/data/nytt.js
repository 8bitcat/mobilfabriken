// «NYTT I SPELET» (0.10.0, Carl 2026-12-09: «när vi släpper nya saker … ska man få en notis om att det finns nya
// saker»). Rutan visas en gång när spelet startar i en ny version (main.js dagligt), med raderna för varje version
// sedan den man senast spelade. Samma rubrik går ut som push till alla med appen (tools/empire-notis.mjs).
// Nyast först. Håll raderna korta (rutan är 260 punkter bred).
import { $t } from '../core/i18n.js';
import { APPLAGE } from '../core/applage.js';

export const NYTT = [
  // 0.25.0 (OMRITNING.md, Console Empire 23 dec): spelglimtarna, konsolerna, STUDIOS och de stora korten omritade
  ...(APPLAGE === 'konsol' ? [{ v: '0.25.0', rubrik: $t('ALLA SPEL ÄR OMRITADE'), rader: [
    $t('SPELEN PÅ TV:N HAR HELT NY GRAFIK'),
    $t('KONSOLERNA HAR NYTT LJUS I DESIGNSTUDION'),
    $t('STUDIORNA HAR FÅTT EGNA MÄRKEN'),
    $t('ARKADHALLEN, MÄSSAN OCH GALAN ÄR OMRITADE'),
  ] }] : []),
  // 0.24.0 (Carl 23 dec: ja till ett nytt kapitel för konsolerna efter 2026): bara konsolspelet
  ...(APPLAGE === 'konsol' ? [{ v: '0.24.0', rubrik: $t('KAPITEL 2: NÄSTA NIVÅ'), rader: [
    $t('SPELET FORTSÄTTER TILL 2060 MED TIO NYA MÅL'),
    $t('HOLOBORD OCH SEX ANDRA NYA FORMER ATT BYGGA'),
    $t('TRE NYA RIVALER: NIMBA, VELIA OCH TRILLIA'),
    $t('NYA SPEL, NYA BANOR OCH SEX KONSOLYTOR ATT SAMLA'),
    $t('GÖR DRÖMSPELET OCH ÖPPNA HEDERSSALEN'),
  ] }] : []),
  // 0.23.0 (balansrundan 23 dec): gåvobonusen nollas inte av en missad dag, och nya bolag har längre kvar att nå (trappa 2)
  { v: '0.23.0', rubrik: $t('BONUSEN STANNAR KVAR'), rader: [
    $t('GÅVORNA VÄXER FÖR VARJE DAG DU SPELAR'),
    $t('MISSAR DU EN DAG HAR DU KVAR BONUSEN'),
    ...(APPLAGE !== 'konsol' ? [$t('I NYA BOLAG RÄCKER FRAMTIDEN LÄNGRE')] : []),
  ] },
  // 0.22.0 (Carl 22 dec via tornet, OMRITNING.md): all grafik omritad, i båda spelen
  { v: '0.22.0', rubrik: $t('ALLT ÄR OMRITAT'), rader: [
    APPLAGE === 'konsol' ? $t('KONTORET OCH MÖBLERNA HAR NY GRAFIK') : $t('KONTORET, MÖBLERNA OCH HUSDJUREN HAR NY GRAFIK'),
    $t('NY SCEN NÄR DU LANSERAR OCH NYA REKLAMFILMER'),
    $t('NY STARTSKÄRM, NYA IKONER OCH KNAPPAR'),
  ] },
  // 0.21.0 (Carl 19 dec via tornet: expansion E1–E6): kapitel 2 i telefonspelet
  ...(APPLAGE !== 'konsol' ? [{ v: '0.21.0', rubrik: $t('FRAMTIDEN – KAPITEL 2'), rader: [
    $t('TIO FRAMTIDSMÅL EFTER HUVUDKONTORET, 2027–2035'),
    $t('TRE NYA RIVALER: NOVA AI, ORBITA OCH ZENIT'),
    $t('SEX FRAMTIDSYTOR ATT SAMLA – OCH EN HEMLIG'),
    $t('HUSDJUR I KONTORET (BYGG → TRIVSEL)'),
    $t('NYA HÄNDELSER, VERKTYG OCH FUNKTIONER I FORSKNINGEN'),
  ] }] : []),
  // 0.20.0 (Carl 18 dec: «Ja, lägg in kontor-1»): kontorsslingan i telefonspelet
  ...(APPLAGE !== 'konsol' ? [{ v: '0.20.0', rubrik: $t('LJUD FRÅN KONTORET'), rader: [
    $t('TANGENTBORD, TELEFONER OCH SKRIVARE HÖRS LÅGT I KONTORET'),
    $t('STÄNG AV MED MENY → MILJÖLJUD'),
  ] }] : []),
  // 0.19.0 (Carl 18 dec via tornet, «Gör om ljudeffekterna»): bara konsolspelet
  ...(APPLAGE === 'konsol' ? [{ v: '0.19.0', rubrik: $t('NYA LJUDEFFEKTER'), rader: [
    $t('ALLA LJUD ÄR NYA: KASSETTER, ARKADHALLAR OCH MÄSSOR'),
    $t('EGNA LJUD NÄR DU SLUTER AVTAL, VINNER GALAN OCH KOPPLAR UPP'),
  ] }] : []),
  // 0.18.0 (Carls val i Console Empires andra apprapport 17 dec, a101–a104, a106, s101–s105): bara konsolspelet
  ...(APPLAGE === 'konsol' ? [{ v: '0.18.0', rubrik: $t('ÅRETS GALA, SLIM-MODELLER OCH NÄTET'), rader: [
    $t('ÅRETS GALA VARJE DECEMBER: ÅRETS KONSOL OCH ÅRETS SPEL'),
    $t('GÖR EN SLIM-MODELL AV EN KONSOL SOM SÅLT I ETT ÅR'),
    $t('NÄTTJÄNST FRÅN 2002 OCH LEGENDARISKA UTVECKLARE PÅ MÄSSAN'),
    $t('TILLBEHÖREN GÖR SPELEN BÄTTRE, OCH MER LIV I KORTEN'),
  ] }] : []),
  // 0.17.0 (Carls val i Console Empires andra apprapport 17 dec, u101–u106, m101–m102, a105, p101): bara konsolspelet
  ...(APPLAGE === 'konsol' ? [{ v: '0.17.0', rubrik: $t('TYDLIGARE VÄGAR TILL DET NYA'), rader: [
    $t('STUDIOKONTAKT NÄR EN STUDIO SÄGER NEJ, OCH ÖVERST I BUTIKEN'),
    $t('STÄLL UT ETT NYTT EGET SPEL I ARKADEN DIREKT FRÅN KORTET'),
    $t('VECKORAPPORTEN ÄR EN RAD I KONSOLER, OCH ETT KORT I TAGET'),
    $t('STÖRRE FLIKAR OCH KNAPPAR, OCH TILL MUSEET FRÅN RETROVÅGEN'),
  ] }] : []),
  // 0.16.0 (Carls val i Console Empires apprapport 17 dec, s3–s6 och p4): bara konsolspelet
  ...(APPLAGE === 'konsol' ? [{ v: '0.16.0', rubrik: $t('KONSOLKRIGET, SPELMÄSSAN OCH ARKADHALLEN'), rader: [
    $t('DUELL MOT RIVALENS VD NÄR NI LANSERAR SAMMA VECKA'),
    $t('SPELMÄSSAN VARJE JUNI: VISA KONSOLEN ELLER ETT EGET SPEL'),
    $t('ARKADHALLEN 1982–1995: DINA SPEL SOM ARKADMASKINER, I STUDIOS UNDER ARKAD'),
    $t('RETROUTGÅVAN FRÅN 2016: GAMLA KONSOLER SOM MINI, I MUSEET'),
    $t('KÖPET STUDIOKONTAKT: NÄSTA STORA STUDIO VÄLJER DIG'),
  ] }] : []),
  // 0.15.0 (Carls val i Console Empires apprapport 17 dec): knapparna, lapparna och guiden (u1–u5, m5–m23, a1–a4)
  { v: '0.15.0', rubrik: $t('TYDLIGARE GUIDE OCH STÖRRE KNAPPAR'), rader: [
    APPLAGE === 'konsol' ? $t('STÖRRE KNAPPAR I BYGG, PERSONAL, DESIGNERN OCH STUDIOS') : $t('STÖRRE KNAPPAR I BYGG, PERSONAL OCH DESIGNERN'),
    $t('LEVERANTÖREN HAR EGNA KNAPPAR PÅ LANSERINGSDAGEN'),
    $t('LAPPARNA KOMMER EN I TAGET OCH LÄGGER SIG ALDRIG ÖVER MIO'),
    ...(APPLAGE === 'konsol' ? [$t('KONSOLEN ÅKER UPP PÅ SCENEN I SHOWEN'), $t('AVTALEN MED STUDIORNA FIRAS, OCH GUIDEN SLUTAR MED ETT FIRANDE')] : []),
  ] },
  // miljöslingorna gäller bara konsolspelet (telefonspelets kontorsslinga väntar på Carls OK). Självuppdateringen har
  // bara verkstaden (CC0); kontorets slingor (Sonniss) kommer med nästa App Store-bygge, så de nämns inte här.
  ...(APPLAGE === 'konsol' ? [{ v: '0.14.1', rubrik: $t('MILJÖLJUD'), rader: [
    $t('VERKSTADSLJUD I KONSOLDESIGNERN'),
    $t('MILJÖLJUD AV OCH PÅ I MENYN'),
  ] }] : []),
  { v: '0.14.0', rubrik: $t('DAGENS UTMANING'), rader: [
    $t('ETT NYTT UPPDRAG VARJE DAG, MED PENGAR OCH FP SOM BELÖNING'),
    $t('KNAPPEN DAGENS UTMANING SITTER OVANFÖR PANELEN I KONTORET'),
    $t('EGNA BUTIKER I NIO STÄDER (BOLAGET → BUTIKER), MED KÖ VID LANSERINGEN'),
    $t('VÄLJ LEVERANTÖR PÅ LANSERINGSDAGEN: BILLIG, BRA ELLER PREMIUM'),
    $t('RIVALERNAS VD:AR SÄGER SITT, OCH DUELLER NÄR NI LANSERAR SAMMA VECKA'),
    $t('SPELET FORTSÄTTER TILL 2035 MED PÅHITTAD TEKNIK'),
    $t('SE REKLAMFILMEN FÖR DIN TELEFON EFTER SHOWEN'),
  ] },
  { v: '0.13.0', rubrik: $t('STÖRRE KNAPPAR OCH ETT LEVANDE KONTOR'), rader: [
    $t('STÖRRE TOPPRAD OCH FLIKRAD, OVANFÖR IPHONENS HEMLINJE'),
    $t('EN FARTKNAPP SOM STEGAR FRÅN 1× TILL 8×, OCH MENYKNAPPEN HAR FÅTT TEXT'),
    $t('LAPPAR OCH RUTOR LÄGGER SIG INTE ÖVER KNAPPEN DU SKA TRYCKA PÅ'),
    ...(APPLAGE !== 'konsol' ? [$t('PRISET BÖRJAR PÅ RIMLIGT PRIS, OCH VILKA? VISAR DELARNA SOM ÄR FÖR GAMLA')] : []),
    $t('TEAMET ARBETAR VID DATORERNA, OCH FLYTTEN TILL ETT NYTT KONTOR FIRAS'),
  ] },
  { v: '0.12.1', rubrik: $t('NYA LJUD'), rader: [
    $t('NYA LJUDEFFEKTER I HELA SPELET'),
    // den nya musiken och kontorsslingan gäller bara telefonspelet (Console Empire behåller syntmusiken)
    ...(APPLAGE !== 'konsol' ? [$t('LUGN NY MUSIK SOM SPELAS LÅGT I BAKGRUNDEN')] : []),
  ] },
  { v: '0.12.0', rubrik: $t('EGNA KONSOLER'), rader: [
    $t('ALLA KONSOLER HAR FÅTT EN HELT EGEN DESIGN'),
    $t('FLER SPEL: ALLA VÅRA APPAR, BLÄDDRA MED PILARNA'),
    $t('BETYGSÄTT SPELET DIREKT FRÅN MENYN'),
  ] },
  { v: '0.11.0', rubrik: $t('MER LJUD'), rader: [
    $t('NYA LJUD FÖR STREAKEN, RIVALERNA, NYHETERNA OCH BUTIKEN'),
    $t('NÄR EN KOMPIS LANSERAR SYNS DET OCH HÖRS DET I SPELET'),
    $t('MED MUSIKEN PÅ HÖRS SPELET ÄVEN NÄR TELEFONEN ÄR PÅ LJUDLÖST'),
  ] },
  { v: '0.10.0', rubrik: $t('STREAKS, NOTISER OCH KOMPISAR'), rader: [
    $t('SPELA FLERA DAGAR I RAD: GÅVORNA BLIR UPP TILL DUBBELT SÅ STORA'),
    $t('BJUD IN EN KOMPIS UNDER BOLAGET · KOMPISAR OCH TÄVLA MOT VARANDRA'),
    $t('NOTISER NÄR EN KOMPIS LANSERAR OCH NÄR DET FINNS NYTT I SPELET'),
  ] },
  { v: '0.9.0', rubrik: $t('TYDLIGARE MENYER'), rader: [
    $t('FLIKARNA ÄR GRUPPERADE: KONTOR, TELEFONER, FORSKNING OCH BOLAGET'),
    $t('NY BUTIK SOM VISAR VAD SOM HJÄLPER BOLAGET JUST NU'),
    $t('KONSOLSPELET: NY FORSKNINGSGREN MED TILLBEHÖR'),
  ] },
  { v: '0.8.0', rubrik: $t('TUFFARE MARKNAD'), rader: [
    $t('MARKNADEN BLIR HÅRDARE FRÅN 2009 – TÄNK EFTER INNAN DU LANSERAR'),
    $t('FÖRETAGET: FEMTON NYA VERKTYG I FORSKNINGEN'),
  ] },
];
const tal = (v) => String(v).split('.').map((x) => +x || 0);
export const nyare = (a, b) => { const x = tal(a), y = tal(b); for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); return false; };
// versionerna som är nyare än den man senast såg (högst tre)
export const nyttSedan = (sett) => NYTT.filter((n) => nyare(n.v, sett)).slice(0, 3);
