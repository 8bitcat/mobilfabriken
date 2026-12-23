try { await import('file:///C:/GamesProjects/_lock/asc-vakt.mjs'); } catch { /* gemensam spärr för Apples timkvot, se APPSTORE-AUTOMATION.md */ }
// Händelser i App Store (In-App Events) för Smartphone Empire och Console Empire (E.app) via API (2026-12-07, steg 2: fler nedladdningar). Händelsen
// syns på produktsidan och i sökresultaten och kan lyftas av Apple på fliken Spel – på alla språk som har en text här.
// Samma upplägg som Pixelcity (snabbfilen/app/tools/asc-event.mjs). Länken kräver appen 1.2 (js/core/djuplank.js,
// URL-schemat smartphoneempire:// i Info.plist).
// Nyckeln (Codemagic-nyckeln 94H7H2CY53, App Manager) läses bara för att signera anropen – skrivs aldrig ut.
//   node app/tools/asc-event.mjs lage                  händelserna och deras läge
//   node app/tools/asc-event.mjs skapa [id]            skapa/uppdatera händelsen, texterna och tiderna
//   node app/tools/asc-event.mjs bilder <id> [--sprak da,sv]   kortet (1920×1080) och sidan (1080×1920) per språk ur app/store/event/<id>/
//   node app/tools/asc-event.mjs skicka <id>           skicka händelsen till App Review – BARA när Carl sagt till
// Bilderna görs med app/tools/event-bilder.mjs. Apple: inga emojier i texterna.
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const ISS = '08e19ca3-bbeb-4a09-8096-06f1e3eb6e4b', KID = '94H7H2CY53';
// händelsens app: telefon = Smartphone Empire, konsol = Console Empire (E.app, telefon om inget sägs)
const APPAR = { telefon: '6839119728', konsol: '6839358453' };
const appAv = (E) => APPAR[E?.app || 'telefon'];
const APPMAPP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const key = fs.readFileSync('C:/Users/palss/Downloads/AuthKey_94H7H2CY53.p8', 'utf8');
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
function jwt() {
  const n = Math.floor(Date.now() / 1000);
  const h = b64({ alg: 'ES256', kid: KID, typ: 'JWT' }), p = b64({ iss: ISS, iat: n, exp: n + 1200, aud: 'appstoreconnect-v1' });
  return `${h}.${p}.${crypto.sign('sha256', Buffer.from(`${h}.${p}`), { key, dsaEncoding: 'ieee-p1363' }).toString('base64url')}`;
}
const API = 'https://api.appstoreconnect.apple.com';
async function call(method, p, body) {
  const r = await fetch(p.startsWith('http') ? p : API + p, { method, headers: { Authorization: `Bearer ${jwt()}`, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  const txt = await r.text();
  let j = null; try { j = JSON.parse(txt); } catch { /* tomt */ }
  if (!r.ok) { const e = new Error(`${method} ${p} → ${r.status}: ${txt.slice(0, 900)}`); e.status = r.status; throw e; }
  return j;
}
const get = (p) => call('GET', p);
async function alla(p) { const out = []; let next = p; while (next) { const j = await get(next); out.push(...(j.data || [])); next = j.links?.next || null; } return out; }
const steg = async (namn, fn) => { try { const r = await fn(); console.log(`✓ ${namn}${r ? ' – ' + r : ''}`); } catch (e) { console.log(`✗ ${namn}\n  ${e.message}`); process.exitCode = 1; } };

// App Store-språk → bildmapp (app/store/event/<id>/<mapp>/, samma mappar som app/store/ramar)
export const BILDMAPP = { 'en-US': 'en', sv: 'sv', 'es-ES': 'es', 'es-MX': 'mx', 'de-DE': 'de', 'fr-FR': 'fr', it: 'it', 'pt-BR': 'br', 'pt-PT': 'pt', 'nl-NL': 'nl', no: 'nb', da: 'da', pl: 'pl', id: 'id', tr: 'tr', vi: 'vi', 'ar-SA': 'ar' };
// text per språk: [namn ≤30, kort ≤50, lång ≤120]
export const EVENTS = {
  // Julhandeln (js/data/varld.js, världshändelsen 'jul'): varje december i spelet ökar efterfrågan med 30 %. Länken öppnar
  // designern i det senaste bolaget. Utmaningen pågår i december – samma tid som julhandeln i verkligheten.
  julhandel: {
    ref: 'Holiday Rush 2026', lank: 'smartphoneempire://julhandel', badge: 'CHALLENGE', purpose: 'APPROPRIATE_FOR_ALL_USERS', priority: 'HIGH',
    publish: '2026-12-14T08:00:00Z', start: '2026-12-14T08:00:00Z', slut: '2027-01-10T22:00:00Z',
    text: {
      'en-US': ['Holiday Rush Challenge', 'Launch a hit phone for the December sales', 'Every December demand jumps 30 %. Design, build and launch a phone in time for the holiday rush and outsell rivals.'],
      sv: ['Julrushen', 'Lansera årets succételefon till julhandeln', 'Varje december ökar efterfrågan med 30 %. Designa, bygg och lansera en telefon i tid till julhandeln och slå rivalerna.'],
      'es-ES': ['El reto de Navidad', 'Lanza un móvil de éxito para las compras navideñas', 'Cada diciembre la demanda sube un 30 %. Diseña, fabrica y lanza un móvil a tiempo para la Navidad y vende más que nadie.'],
      'es-MX': ['El reto navideño', 'Lanza un celular exitoso para la Navidad', 'Cada diciembre la demanda sube 30 %. Diseña, fabrica y lanza un celular a tiempo para Navidad y supera a tus rivales.'],
      'de-DE': ['Weihnachtsgeschäft', 'Bring ein Hit-Handy zum Weihnachtsgeschäft raus', 'Jeden Dezember steigt die Nachfrage um 30 %. Entwirf, baue und launche rechtzeitig ein Handy und verkaufe mehr als alle.'],
      'fr-FR': ['Le défi de Noël', 'Lance un mobile à succès pour les fêtes', 'Chaque décembre, la demande grimpe de 30 %. Conçois, fabrique et lance un mobile à temps pour Noël et bats tes rivaux.'],
      it: ['La sfida di Natale', 'Lancia un cellulare di successo per Natale', 'Ogni dicembre la domanda sale del 30 %. Progetta, costruisci e lancia un cellulare in tempo per Natale e batti i rivali.'],
      'pt-BR': ['Desafio de Natal', 'Lance um celular de sucesso para o Natal', 'Todo dezembro a procura sobe 30 %. Crie, fabrique e lance um celular a tempo do Natal e venda mais que os rivais.'],
      'pt-PT': ['Desafio de Natal', 'Lança um telemóvel de sucesso para o Natal', 'Todos os dezembros a procura sobe 30 %. Cria, fabrica e lança um telemóvel a tempo do Natal e vende mais que os rivais.'],
      'nl-NL': ['De kerstdrukte', 'Lanceer een hit-telefoon voor de feestdagen', 'Elke december stijgt de vraag met 30 %. Ontwerp, bouw en lanceer op tijd een telefoon voor kerst en verkoop het meest.'],
      no: ['Julehandelen', 'Lanser årets supertelefon til julehandelen', 'Hver desember øker etterspørselen med 30 %. Design, bygg og lanser en telefon i tide til jul og selg mer enn rivalene.'],
      da: ['Julehandlen', 'Lancer årets hittelefon til julehandlen', 'Hver december stiger efterspørgslen 30 %. Design, byg og lancer en telefon i tide til jul og sælg mere end rivalerne.'],
      pl: ['Świąteczne zakupy', 'Wypuść przebojowy telefon na święta', 'Co grudzień popyt rośnie o 30 %. Zaprojektuj, zbuduj i wypuść telefon na czas przed świętami i pokonaj rywali.'],
      id: ['Tantangan Natal', 'Luncurkan ponsel laris untuk musim liburan', 'Tiap Desember permintaan naik 30 %. Rancang, rakit, dan luncurkan ponsel tepat waktu untuk Natal dan kalahkan saingan.'],
      tr: ['Yılbaşı Telaşı', 'Yılbaşı alışverişine hit bir telefon çıkar', 'Her aralıkta talep yüzde 30 artar. Yılbaşına yetişecek bir telefon tasarla, üret, piyasaya sür ve rakiplerini geç.'],
      vi: ['Thử thách Giáng sinh', 'Ra mắt điện thoại ăn khách mùa lễ', 'Mỗi tháng 12 nhu cầu tăng 30 %. Thiết kế, sản xuất và ra mắt điện thoại kịp Giáng sinh để bán chạy hơn đối thủ.'],
      'ar-SA': ['تحدي موسم الأعياد', 'أطلق هاتفًا ناجحًا لموسم تسوق ديسمبر', 'في كل ديسمبر يرتفع الطلب 30٪. صمّم هاتفًا واصنعه وأطلقه في الوقت المناسب لموسم الأعياد وتفوّق على المنافسين.'],
    },
  },
  // Konsolkriget (js/sim/konsol.js, Carls val 17 dec, rapporten s3 och p3): lanserar du och en rival en konsol inom 7 dagar
  // blir det duell med rivalens vd, och vinst ger extra surr. Länken öppnar designern (Console Empire 1.1, consoleempire://).
  konsolkriget: {
    app: 'konsol', ref: 'Console Wars 1982', lank: 'consoleempire://design', badge: 'CHALLENGE', purpose: 'APPROPRIATE_FOR_ALL_USERS', priority: 'HIGH',
    publish: '2026-12-19T08:00:00Z', start: '2026-12-19T08:00:00Z', slut: '2027-01-18T08:00:00Z',
    text: {
      'en-US': ['Console Wars 1982', 'Launch a console the same week as a rival', 'Launch within 7 days of a rival and face their CEO in a duel. Win on rating and your console gets extra buzz.'],
      sv: ['Konsolkriget 1982', 'Lansera en konsol samma vecka som en rival', 'Lansera inom 7 dagar från en rival och möt deras vd i en duell. Vinner du på betyg får konsolen extra surr.'],
      'es-ES': ['La guerra de consolas 1982', 'Lanza una consola la misma semana que un rival', 'Lanza a 7 días de un rival y enfréntate a su director en un duelo. Gana en nota y tu consola dará que hablar.'],
      'es-MX': ['La guerra de consolas 1982', 'Lanza una consola la misma semana que un rival', 'Lanza a 7 días de un rival y enfrenta a su director en un duelo. Gana en calificación y tu consola será tendencia.'],
      'de-DE': ['Konsolenkrieg 1982', 'Bring eine Konsole in der Woche des Rivalen raus', 'Starte bis 7 Tage nach einem Rivalen und triff seinen Chef im Duell. Gewinnst du bei der Wertung, gibt es extra Hype.'],
      'fr-FR': ['La guerre des consoles 1982', 'Lance une console la même semaine qu\'un rival', 'Lance à 7 jours d\'un rival et affronte son PDG en duel. Gagne sur la note et ta console fera parler d\'elle.'],
      it: ['La guerra delle console 1982', 'Lancia una console nella settimana di un rivale', 'Lancia entro 7 giorni da un rivale e sfida il suo CEO a duello. Vinci sul voto e la tua console farà parlare di sé.'],
      'pt-BR': ['A guerra dos consoles 1982', 'Lance um console na mesma semana de um rival', 'Lance até 7 dias de um rival e enfrente o CEO dele num duelo. Vença na nota e seu console ganha destaque extra.'],
      'pt-PT': ['A guerra das consolas 1982', 'Lança uma consola na mesma semana de um rival', 'Lança até 7 dias de um rival e enfrenta o CEO num duelo. Ganha na nota e a tua consola dá ainda mais que falar.'],
      'nl-NL': ['De consoleoorlog 1982', 'Lanceer een console in de week van een rivaal', 'Lanceer binnen 7 dagen van een rivaal en neem het op tegen de CEO. Win op cijfer en je console krijgt extra buzz.'],
      no: ['Konsollkrigen 1982', 'Lanser en konsoll samme uke som en rival', 'Lanser innen 7 dager fra en rival og møt sjefen deres i en duell. Vinner du på karakter, får konsollen ekstra blest.'],
      da: ['Konsolkrigen 1982', 'Lancer en konsol samme uge som en rival', 'Lancer inden for 7 dage af en rival og mød deres direktør i en duel. Vinder du på karakter, får konsollen ekstra hype.'],
      pl: ['Wojna konsol 1982', 'Wypuść konsolę w tym samym tygodniu co rywal', 'Wypuść konsolę do 7 dni od rywala i zmierz się z jego prezesem. Wygraj oceną, a o twojej konsoli będzie głośno.'],
      id: ['Perang Konsol 1982', 'Luncurkan konsol di minggu yang sama dengan rival', 'Luncurkan dalam 7 hari dari rival dan hadapi CEO mereka dalam duel. Menang nilai dan konsolmu makin ramai dibicarakan.'],
      tr: ['Konsol Savaşları 1982', 'Rakiple aynı hafta bir konsol çıkar', 'Bir rakipten en fazla 7 gün sonra çıkış yap ve CEO\'suyla düelloya gir. Puanda kazan, konsolun daha çok konuşulsun.'],
      vi: ['Cuộc chiến máy chơi game 1982', 'Ra mắt máy cùng tuần với đối thủ', 'Ra mắt trong vòng 7 ngày với đối thủ và đấu tay đôi với CEO của họ. Thắng về điểm, máy của bạn càng được chú ý.'],
      'ar-SA': ['حرب أجهزة الألعاب 1982', 'أطلق جهازك في أسبوع إطلاق منافسك', 'أطلق جهازك خلال 7 أيام من منافس وواجه مديره في مبارزة. اربح بالتقييم ليحظى جهازك باهتمام إضافي.'],
    },
  },
  // Framtiden – kapitel 2 (0.21.0, E5): efter huvudkontoret fortsätter spelet 2027–2035 med tio framtidsmål, tre nya rivaler,
  // sex framtidsytor att samla och husdjur i kontoret. Innehållet kommer med självuppdateringen, så händelsen kräver inget
  // nytt bygge. Länken öppnar kontoret i det senaste bolaget (appen 1.2+).
  framtid: {
    ref: 'The Future Chapter 2', lank: 'smartphoneempire://kontor', badge: 'MAJOR_UPDATE', purpose: 'APPROPRIATE_FOR_ALL_USERS', priority: 'HIGH',
    publish: '2026-12-22T08:00:00Z', start: '2026-12-22T08:00:00Z', slut: '2027-01-21T08:00:00Z',
    text: {
      "en-US": ["The Future: Chapter 2", "Ten new goals, rivals and pets", "Play on after headquarters: ten future goals, three new rivals, six future finishes and office pets."],
      sv: ["Framtiden: kapitel 2", "Tio nya mål, rivaler och husdjur", "Spela vidare efter huvudkontoret: tio framtidsmål, tre nya rivaler, sex framtidsytor och husdjur."],
      "es-ES": ["El futuro: capítulo 2", "Diez objetivos nuevos, rivales y mascotas", "Sigue tras la sede central: diez objetivos de futuro, tres rivales nuevos, seis acabados del futuro y mascotas."],
      "de-DE": ["Die Zukunft: Kapitel 2", "Zehn neue Ziele, Rivalen und Bürotiere", "Spiel weiter nach dem Hauptsitz: zehn Zukunftsziele, drei neue Rivalen, sechs Zukunfts-Looks und Bürotiere."],
      "fr-FR": ["Le futur : chapitre 2", "Dix objectifs, rivaux et animaux inédits", "Continue après le siège : dix objectifs du futur, trois rivaux, six finitions du futur et des animaux de bureau."],
      pl: ["Przyszłość: rozdział 2", "Dziesięć nowych celów, rywale i zwierzaki", "Graj dalej po siedzibie: dziesięć celów przyszłości, trzech nowych rywali, sześć powłok przyszłości i zwierzaki."],
      it: ["Il futuro: capitolo 2", "Dieci nuovi traguardi, rivali e animali", "Continua dopo la sede centrale: dieci traguardi del futuro, tre nuovi rivali, sei finiture del futuro e animali."],
      "pt-BR": ["O futuro: capítulo 2", "Dez novas metas, rivais e pets", "Continue depois da sede: dez metas do futuro, três novos rivais, seis acabamentos do futuro e pets no escritório."],
      "pt-PT": ["O futuro: capítulo 2", "Dez novos objetivos, rivais e animais", "Continua depois da sede: dez objetivos do futuro, três novos rivais, seis acabamentos do futuro e animais."],
      "nl-NL": ["De toekomst: hoofdstuk 2", "Tien nieuwe doelen, rivalen en huisdieren", "Speel door na het hoofdkantoor: tien toekomstdoelen, drie nieuwe rivalen, zes toekomstlakken en kantoordieren."],
      no: ["Fremtiden: kapittel 2", "Ti nye mål, rivaler og kjæledyr", "Spill videre etter hovedkontoret: ti fremtidsmål, tre nye rivaler, seks fremtidslakker og kontordyr."],
      da: ["Fremtiden: kapitel 2", "Ti nye mål, rivaler og kæledyr", "Spil videre efter hovedkontoret: ti fremtidsmål, tre nye rivaler, seks fremtidslakker og kontordyr."],
      id: ["Masa Depan: Bab 2", "Sepuluh target, saingan, dan hewan baru", "Main terus setelah kantor pusat: sepuluh target masa depan, tiga saingan baru, enam finish masa depan, dan hewan kantor."],
      tr: ["Gelecek: Bölüm 2", "On yeni hedef, rakipler ve evcil hayvanlar", "Genel merkezden sonra devam et: on gelecek hedefi, üç yeni rakip, altı gelecek yüzeyi ve ofis hayvanları."],
      vi: ["Tương lai: Chương 2", "Mười mục tiêu, đối thủ và thú cưng mới", "Chơi tiếp sau trụ sở chính: mười mục tiêu tương lai, ba đối thủ mới, sáu bề mặt tương lai và thú cưng văn phòng."],
      "ar-SA": ["المستقبل: الفصل 2", "عشرة أهداف ومنافسون وحيوانات أليفة جديدة", "واصل اللعب بعد المقر الرئيسي: عشرة أهداف مستقبلية، وثلاثة منافسين جدد، وستة طلاءات مستقبلية، وحيوانات أليفة."],
    },
  },
};
for (const [id, E] of Object.entries(EVENTS)) for (const [l, [n, k, lang]] of Object.entries(E.text)) {
  if ([...n].length > 30 || [...k].length > 50 || [...lang].length > 120) throw new Error(`${id} ${l}: ${[...n].length}/30 ${[...k].length}/50 ${[...lang].length}/120`);
  if (/\p{Extended_Pictographic}/u.test(n + k + lang)) throw new Error(`${id} ${l}: emoji i texten`);
  if (!BILDMAPP[l]) throw new Error(`${id}: okänt språk ${l}`);
}
const dagar = (E) => (Date.parse(E.slut) - Date.parse(E.start)) / 864e5;
for (const [id, E] of Object.entries(EVENTS)) if (dagar(E) > 31) throw new Error(`${id}: ${dagar(E).toFixed(1)} dagar (högst 31)`);

const finns = async (app) => alla(`/v1/apps/${app}/appEvents?limit=50`);
const [, , cmd, a1] = process.argv;
if (!cmd) console.log('node app/tools/asc-event.mjs lage | skapa [id] | bilder <id> | skicka <id>');
if (cmd === 'lage') {
  for (const e of [...await finns(APPAR.telefon), ...await finns(APPAR.konsol)]) {
    const lok = await alla(`/v1/appEvents/${e.id}/localizations?limit=50`);
    let bilder = 0;
    for (const l of lok) bilder += (await alla(`/v1/appEventLocalizations/${l.id}/appEventScreenshots?limit=10`)).length;
    console.log(e.id, e.attributes.referenceName, e.attributes.eventState, e.attributes.badge, e.attributes.deepLink, JSON.stringify(e.attributes.territorySchedules?.[0] ? { publish: e.attributes.territorySchedules[0].publishStart, start: e.attributes.territorySchedules[0].eventStart, slut: e.attributes.territorySchedules[0].eventEnd, länder: e.attributes.territorySchedules[0].territories?.length } : {}), `${lok.length} språk, ${bilder} bilder`);
  }
}
if (cmd === 'skapa') {
  const terr = (await alla('/v1/territories?limit=200')).map((t) => t.id).filter((t) => t !== 'CHN');   // appen finns inte i Kina
  if (a1 && !EVENTS[a1]) throw new Error(`okänd händelse: ${a1}`);
  for (const [id, E] of Object.entries(EVENTS).filter(([id]) => !a1 || id === a1)) {
    const APP = appAv(E);
    let ev = (await finns(APP)).find((x) => x.attributes.referenceName === E.ref);
    const attrs = { referenceName: E.ref, deepLink: E.lank, badge: E.badge, primaryLocale: 'en-US', priority: E.priority, purpose: E.purpose, purchaseRequirement: 'NO_COST_ASSOCIATED',
      territorySchedules: [{ territories: terr, publishStart: E.publish, eventStart: E.start, eventEnd: E.slut }] };
    await steg(`händelse ${id}`, async () => {
      if (ev) { await call('PATCH', `/v1/appEvents/${ev.id}`, { data: { type: 'appEvents', id: ev.id, attributes: attrs } }); return `uppdaterad ${ev.id}`; }
      ev = (await call('POST', '/v1/appEvents', { data: { type: 'appEvents', attributes: attrs, relationships: { app: { data: { type: 'apps', id: APP } } } } })).data;
      return `skapad ${ev.id}`;
    });
    if (!ev) continue;
    const lok = await alla(`/v1/appEvents/${ev.id}/localizations?limit=50`);
    for (const [locale, [name, shortDescription, longDescription]] of Object.entries(E.text)) {
      const f = lok.find((x) => x.attributes.locale === locale);
      await steg(`  ${id} ${locale}`, async () => {
        if (f) { await call('PATCH', `/v1/appEventLocalizations/${f.id}`, { data: { type: 'appEventLocalizations', id: f.id, attributes: { name, shortDescription, longDescription } } }); return 'uppdaterad'; }
        await call('POST', '/v1/appEventLocalizations', { data: { type: 'appEventLocalizations', attributes: { locale, name, shortDescription, longDescription }, relationships: { appEvent: { data: { type: 'appEvents', id: ev.id } } } } });
        return 'ny';
      });
    }
  }
}
if (cmd === 'bilder') {
  const E = EVENTS[a1], mapp = path.join(APPMAPP, 'store', 'event', a1 || '');
  const ev = (await finns(appAv(E))).find((x) => x.attributes.referenceName === E?.ref);
  if (!ev) throw new Error('händelsen finns inte – kör skapa först');
  // --sprak da,sv: bara de språken (en uppladdning som föll på ett tillfälligt fel hos Apple)
  const bara = process.argv.includes('--sprak') ? process.argv[process.argv.indexOf('--sprak') + 1].split(',') : null;
  const lok = (await alla(`/v1/appEvents/${ev.id}/localizations?limit=50`)).filter((l) => !bara || bara.includes(l.attributes.locale));
  for (const l of lok) {
    for (const [typ, fil] of [['EVENT_CARD', 'kort.jpg'], ['EVENT_DETAILS_PAGE', 'sida.jpg']]) {
      const loc = l.attributes.locale, f = path.join(mapp, BILDMAPP[loc] || 'en', fil);
      await steg(`  ${a1} ${loc} ${typ}`, async () => {
        if (!fs.existsSync(f)) throw new Error(`saknas: ${f} – kör node app/tools/event-bilder.mjs`);
        const gamla = await alla(`/v1/appEventLocalizations/${l.id}/appEventScreenshots?limit=10`);
        for (const g of gamla.filter((x) => x.attributes.appEventAssetType === typ)) await call('DELETE', `/v1/appEventScreenshots/${g.id}`);
        const buf = fs.readFileSync(f);
        const res = (await call('POST', '/v1/appEventScreenshots', { data: { type: 'appEventScreenshots', attributes: { fileName: path.basename(f), fileSize: buf.length, appEventAssetType: typ }, relationships: { appEventLocalization: { data: { type: 'appEventLocalizations', id: l.id } } } } })).data;
        for (const op of res.attributes.uploadOperations) {
          const h = Object.fromEntries(op.requestHeaders.map((x) => [x.name, x.value]));
          const r = await fetch(op.url, { method: op.method, headers: h, body: buf.subarray(op.offset, op.offset + op.length) });
          if (!r.ok) throw new Error(`uppladdning ${r.status}`);
        }
        await call('PATCH', `/v1/appEventScreenshots/${res.id}`, { data: { type: 'appEventScreenshots', id: res.id, attributes: { uploaded: true } } });
        return path.relative(mapp, f);
      });
    }
  }
}
if (cmd === 'skicka') {
  if (!process.argv.includes('--carl-sa-ja')) throw new Error('händelsen skickas bara in när Carl sagt till: lägg till --carl-sa-ja');
  const E = EVENTS[a1], APP = appAv(E);
  const ev = (await finns(APP)).find((x) => x.attributes.referenceName === E?.ref);
  if (!ev) throw new Error('händelsen finns inte');
  await steg(`${a1} → App Review`, async () => {
    // Apple tillåter ett öppet utkast per plattform: ett som inte skickats än (READY_FOR_REVIEW) används i stället för ett nytt
    const utkast = (await get(`/v1/reviewSubmissions?filter[app]=${APP}&filter[platform]=IOS&filter[state]=READY_FOR_REVIEW&limit=5`)).data?.[0];
    const sub = utkast ? { data: utkast } : await call('POST', '/v1/reviewSubmissions', { data: { type: 'reviewSubmissions', attributes: { platform: 'IOS' }, relationships: { app: { data: { type: 'apps', id: APP } } } } });
    await call('POST', '/v1/reviewSubmissionItems', { data: { type: 'reviewSubmissionItems', relationships: { reviewSubmission: { data: { type: 'reviewSubmissions', id: sub.data.id } }, appEvent: { data: { type: 'appEvents', id: ev.id } } } } });
    await call('PATCH', `/v1/reviewSubmissions/${sub.data.id}`, { data: { type: 'reviewSubmissions', id: sub.data.id, attributes: { submitted: true } } });
    return `inskickad (${sub.data.id})`;
  });
}
