// Släppnotisen (0.10.0, Carl 2026-12-09: «när vi släpper nya saker … ska man få en notis om att det finns nya saker»).
// Skickar en pushnotis till alla med Smartphone Empire / Console Empire, på var och ens språk, via servern
// (server/empire, POST /skicka). Rubriken är versionens titel (version.json + tools/i18n/ut/<id>-98-version.json),
// texten en fast mening per språk. Spelet visar sedan rutan NYTT I SPELET (js/data/nytt.js).
//   node tools/empire-notis.mjs              visar texterna (skickar inget)
//   node tools/empire-notis.mjs --skicka     skickar till båda apparna
//   --app telefon|konsol                     bara en av apparna
//   --slutat 7      🚀 kapitel 2 (0.21.0, E6): «Ny värld öppen!» bara till de som inte öppnat appen på 7 dagar
//   --aktiva 7      den vanliga släppnotisen bara till de som öppnat appen inom 7 dagar (så att ingen får två)
// ADMIN_HEMLIG läses ur C:\Users\palss\.secrets\empire-admin.txt och skrivs aldrig ut.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const ROT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SERVER = 'https://empire.8bitcat.io';
const HEMLIGFIL = 'C:/Users/palss/.secrets/empire-admin.txt';
const args = process.argv.slice(2);
const opt = (n) => { const i = args.indexOf('--' + n); return i >= 0 ? args[i + 1] : null; };
const SKICKA = args.includes('--skicka');
const SLUTAT = +opt('slutat') || 0, AKTIVA = +opt('aktiva') || 0;
const APPAR = opt('app') ? [opt('app')] : ['telefon', 'konsol'];
const NAMN = { telefon: 'Smartphone Empire', konsol: 'Console Empire' };

const { version, title } = JSON.parse(fs.readFileSync(path.join(ROT, 'version.json'), 'utf8'));
const kort = version.split('.').slice(0, 2).join('.');

const TEXT = {
  sv: 'Nytt i spelet – öppna och se vad som har kommit!',
  en: 'New in the game – open it and see what\'s arrived!',
  es: 'Novedades en el juego: ¡ábrelo y mira lo que ha llegado!',
  de: 'Neu im Spiel – öffne es und schau, was dazugekommen ist!',
  fr: 'Du nouveau dans le jeu : ouvre-le et découvre ce qui est arrivé !',
  pl: 'Nowości w grze – otwórz i zobacz, co się pojawiło!',
  it: 'Novità nel gioco: aprilo e scopri cosa è arrivato!',
  pt: 'Novidades no jogo – abre e vê o que chegou!',
  nl: 'Nieuw in het spel – open het en kijk wat er is bijgekomen!',
  nb: 'Nytt i spillet – åpne og se hva som har kommet!',
  da: 'Nyt i spillet – åbn det og se, hvad der er kommet!',
  id: 'Ada yang baru di game – buka dan lihat apa yang datang!',
  tr: 'Oyunda yenilikler var – aç ve neler geldiğine bak!',
  vi: 'Có nội dung mới trong game – mở ra xem ngay!',
  ar: 'جديد في اللعبة – افتحها وشاهد ما وصل!',
};

// «Ny värld öppen!» till spelare som slutat (bara Smartphone Empire har kapitel 2)
const TEXT_SLUTAT = {
  sv: 'Ny värld öppen! Framtiden – kapitel 2: nya mål, rivaler och husdjur.',
  en: 'New world open! The Future – Chapter 2: new goals, rivals and pets.',
  es: '¡Nuevo mundo abierto! El futuro – capítulo 2: metas, rivales y mascotas.',
  de: 'Neue Welt offen! Die Zukunft – Kapitel 2: neue Ziele, Rivalen und Haustiere.',
  fr: 'Nouveau monde ouvert ! Le futur – chapitre 2 : objectifs, rivaux et animaux.',
  pl: 'Nowy świat otwarty! Przyszłość – rozdział 2: cele, rywale i zwierzaki.',
  it: 'Nuovo mondo aperto! Il futuro – capitolo 2: obiettivi, rivali e animali.',
  pt: 'Novo mundo aberto! O futuro – capítulo 2: metas, rivais e animais.',
  nl: 'Nieuwe wereld open! De toekomst – hoofdstuk 2: doelen, rivalen en huisdieren.',
  nb: 'Ny verden åpen! Fremtiden – kapittel 2: nye mål, rivaler og kjæledyr.',
  da: 'Ny verden åben! Fremtiden – kapitel 2: nye mål, rivaler og kæledyr.',
  id: 'Dunia baru terbuka! Masa depan – bab 2: target, rival, dan hewan peliharaan.',
  tr: 'Yeni dünya açıldı! Gelecek – 2. bölüm: yeni hedefler, rakipler ve evcil hayvanlar.',
  vi: 'Thế giới mới đã mở! Tương lai – chương 2: mục tiêu, đối thủ và thú cưng mới.',
  ar: 'عالم جديد مفتوح! المستقبل – الفصل 2: أهداف ومنافسون وحيوانات أليفة جديدة.',
};
if (SLUTAT && (APPAR.length !== 1 || APPAR[0] !== 'telefon')) { console.log('--slutat gäller bara --app telefon (kapitel 2)'); process.exit(1); }
const UT_TEXT = SLUTAT ? TEXT_SLUTAT : null;

function titel(sp) {
  if (sp === 'sv') return title;
  try { return JSON.parse(fs.readFileSync(path.join(ROT, `tools/i18n/ut/${sp}-98-version.json`), 'utf8'))[title] || null; } catch { return null; }
}

const saknas = Object.keys(TEXT).filter((sp) => !titel(sp));
if (saknas.length) { console.log(`✗ versionstiteln «${title}» saknar översättning: ${saknas.join(', ')}`); process.exit(1); }

for (const app of APPAR) {
  if (!NAMN[app]) { console.log('okänd app', app); process.exit(1); }
  const titlar = Object.fromEntries(Object.keys(TEXT).map((sp) => [sp, `${NAMN[app]} ${kort}: ${titel(sp)}`]));
  console.log(`${NAMN[app]} ${version}`);
  const texter = UT_TEXT || TEXT;
  for (const sp of ['sv', 'en', 'de', 'ar']) console.log(`  ${sp}: ${titlar[sp]} — ${texter[sp]}`);
  if (SLUTAT) console.log(`  (bara de som inte öppnat appen på ${SLUTAT} dagar)`); if (AKTIVA) console.log(`  (bara de som öppnat appen inom ${AKTIVA} dagar)`);
  if (!SKICKA) continue;
  const hemlig = fs.readFileSync(HEMLIGFIL, 'utf8').trim();
  const r = await fetch(SERVER + '/skicka', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ hemlig, app, texter, titlar, ...(SLUTAT ? { inaktivDagar: SLUTAT, lank: 'kontor' } : {}), ...(AKTIVA ? { aktivDagar: AKTIVA } : {}) }) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.ok) { console.log(`  ✗ servern svarade ${r.status} ${j.fel || ''}`); process.exitCode = 1; continue; }
  console.log(`  ✓ skickad till ${j.skickade} telefoner (${j.fel} misslyckades)`);
}
if (!SKICKA) console.log('(inget skickat – lägg till --skicka)');
