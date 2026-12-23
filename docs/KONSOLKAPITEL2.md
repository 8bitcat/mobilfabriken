# Console Empire – kapitel 2 «Nästa nivå» (2027–2060), 0.24.0

Carl har sagt ja till ett nytt kapitel för konsolerna efter 2026. Telefonavdelningen slås inte på i Console Empire.
Strukturen är densamma som Smartphones kapitel 2 (js/data/framtid.js, js/sim/framtid.js, mål 29–38), men innehållet är konsolernas:
nya former, spelserier som fortsätter, studiornas stora spel, galan och ett eget slutspel.

## Mål för mätningen (vanlig spelare)
Allt upplåst dag 19 eller senare · nytt 14 av 14 dagar · inga tomma dagar före slutet · köparen högst 2 gånger fortare ·
dötid högst 62 % till slutet och 60 % de första 14 dagarna (0.23.0).

## Målen 29–38
29 en framtidsteknik · 30 lansera ett holobord · 31 slå NIMBA · 32 tre egna framtidsspel · 33 Årets konsol tre gånger ·
34 kvantprocessorn · 35 sälj 60 miljoner konsoler · 36 en konsol med holografik · 37 slå TRILLIA · 38 släpp DRÖMSPELET (avslutet).
Sex av målen ger en KONSOLYTA (samma plats som de legendariska). Alla sex ger den hemliga ytan STJÄRNDAMM och samlarpriset.

## 37 tekniker
- 18 delar: processor 2031, 2042 · grafik 2028, 2036, 2048 · ljud 2032, 2044 · minne 2029, 2039 · media 2033, 2046 ·
  handkontroll 2035, 2045 · uppkoppling 2030, 2050 · sparning 2038 · material 2034, 2047
- 1 enhet: HOLOBORD 2034 · 6 karosser: LYKTAN, BOKEN, KUPOLEN, PANNRINGEN, KRISTALLEN, SNÄCKAN (holobordets form följer med)
- 4 funktioner: spelkompisen, solladdning, tolken, pausvännen · 8 studioverktyg, ett per sort
- Utöver de 37: 13 egna spelidéer och tio studiospel. Inget våld (4+).

## Rivalerna (tre påhittade bolag, fem konsoler)
NIMBA (2028, 2043) · VELIA (2037, 2053) · TRILLIA (2049, starkast). Egna former i 3D och som pixelbild, egna vd:ar, dueller som förut.

## Händelser
Spelmuseet öppnar 2029 · solstormen 2032 · bordsfebern 2036 · det lugna året 2040 · världscupen 2046 · holoåret 2051 · spelens dag 2057.

## Avslutet
DRÖMSPELET är bolagets eget spel (2055) som kräver kvantprocessor, holografik och världsnätet. När det släpps öppnar HEDERSSALEN:
bolagets bästa konsoler på podier med år, sålda och betyg. Spelet fortsätter sedan som vanligt.

## Gamla sparningar
- `G.k.kap2` = år bolaget redan spelat förbi 2026 när uppdateringen kom (0 för alla andra). Rivalerna, händelserna, studiospelen
  och kritikernas förväntningar på de nya delarna flyttas så många år framåt. Ingen konsol får alltså lägre betyg av uppdateringen,
  och inget i kapitlet är redan förbi. Teknikerna flyttas inte: de som hunnit uppfinnas går att forska direkt.
- Klara mål, huvudkontoret, utmärkelser och pengar rörs inte. Huvudkontorets krav höjs aldrig för en gammal sparning.

## Bara konsolspelet
Smartphone Empire läser inget av det här. Inga nya köp, inga ändrade priser, inga nya Game Center-prestationer (de kräver ett nytt bygge).

## Nya banor (tillagt under bygget)
Från 2027 går det att göra nya banor till ett eget spel med minst tre stjärnor: 600 FP, vila 120 dagar, högst fem gånger per spel,
10 % fler köpare per gång. Det ger forskningspoängen något att göra när det mesta är forskat (js/sim/konsol.js BANOR_*).
Huvudkontorets krav för nya konsolbolag sänktes samtidigt till 3 miljoner sålda (6 i 0.23.0).

## Mätningen (balansagenten, vanlig spelare, tre frön, samma robot för alla versioner)
| | 0.22.0 (ute i dag) | 0.24.0 |
|---|---|---|
| Allt upplåst | dag 12, 11, 12 | dag 20, 20, 20 |
| Något nytt, av 14 dagar | 13 | 14 |
| Tomma dagar före slutet | – | 0 |
| Dötid de första 14 dagarna | 54, 53, 53 % | 54, 53, 54 % |
| Med Supporter (16×) | – | dag 11 (1,8 gånger fortare) |
| Med det stora investerarpaketet | – | dag 20 |

Smartphone Empire: exakt samma siffror som 0.23.0 (dag 20, 19, 20).

## Prov
`tools/konsolkap2-test.mjs` (gamla sparningar, mål, avslut, orört telefonspel) och `tools/konsolkap2-snap.mjs` (skärmbilder av varje ny skärm).
