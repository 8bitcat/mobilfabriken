# Omritningen av spelglimtarna (Console Empire)

Glimtarna är 2–10 sekunder långa slingor av påhittade spel. De visas på tv:n i reklamfilmen, i STUDIOS, på konsolernas
skärmar i 3D och på kassettetiketterna. Koden: `js/konsol/glimtar.js` (BAS) och `js/konsol/glimtar/*.js`. Verktyg: `js/konsol/pix.js`.

## Det som ska bli bättre
- **Helt ritat på nytt**, inte ommålat: bakgrund i lager (himmel, fjärran, mellan, förgrund), tydlig huvudfigur och 2–4 levande detaljer.
- **Ramper med fem toner** (`ramp`, `klot`, `cyl`, `lada`, `figur` i pix.js), ljus uppifrån vänster, skuggor mot blålila,
  kontur i grannfärgens mörka ton, aldrig svart. Inget brus och inga strödda pixlar. Dithering bara som mjuk övergång i himmel.
- **Erans känsla:** 1980-talets spel har få färger och svart botten, men ska ändå vara vackra. 1990-talet 16-bitars, därefter rikare.
- **Animation:** gång med 4–8 bildrutor, squash/studs, blink, skugga under figuren. Slingan börjar om sömlöst.

## Egna spel, inga kopior
Spelen är påhittade. Ingen figur, inget fordon, ingen logga, ortnamn eller bana får gå att känna igen från ett riktigt spel, film
eller varumärke. Där dagens glimt liknar ett riktigt spel görs huvudfiguren och miljön om till något eget i samma genre, som
passar spelets svenska titel. Åldersgräns 4+: inget våld, inget blod, inga vapen mot människor.

## Får inte ändras
- `id`, `titel`, `ar`, `studio`, `w`, `h` och exporternas format. `rita(x, t)` ritar en hel bildruta, oberoende av tidigare rutor.
- Text på skärmen: bara strängar som redan finns i `$t()` på sidan, eller siffror. Nya ord saknar översättning på 14 språk.
- Ingen `Math.random()`. Statiska lager ritas en gång med `fast(nyckel, w, h, rita)`; nyckeln ska vara unik per glimt.
- Högst 4 ms per bildruta när lagren är sparade (mobil).

## Granska
`node tools/glimtark.mjs tools/out/glimt-<fil>.png id,id 0.4,1.7,3.1` och titta på bilden. Jämför med före-bilderna i
`tools/out/omritning-konsol/ark-glimtar-*-fore.png`. Gör om tills det är tydligt bättre än före.
