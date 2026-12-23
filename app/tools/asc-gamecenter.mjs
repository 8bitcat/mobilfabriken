try { await import('file:///C:/GamesProjects/_lock/asc-vakt.mjs'); } catch { /* gemensam spärr för Apples timkvot, se APPSTORE-AUTOMATION.md */ }
// 🏆 s2: Game Center i App Store Connect via API – slår på Game Center för appen och skapar topplistorna med namn på
// spelets 16 språk. Spelets sida: js/core/gamecenter.js (samma id), pluginen app/plugins/game-center.
// Nyckelfilen läses bara här för att signera anropen – den skrivs aldrig ut.
//   node asc-gamecenter.mjs lista          vad som finns (Game Center, topplistor, språk, förmågan på App ID:t)
//   node asc-gamecenter.mjs allt           skapa det som saknas (förmågan GAME_CENTER, Game Center, topplistor, språk)
//   node asc-gamecenter.mjs version <v>    koppla Game Center till appversionen <v> (inför inskicket av bygget)
//   node asc-gamecenter.mjs prestationer   🏅 kapitel 2 (app 1.5): skapa prestationerna och språken ur app/gc-prestationer.json
//   node asc-gamecenter.mjs prestationsbilder [mapp] [--om]   bilden till varje språk (app/store/gamecenter/<id>.png, gc-bilder.mjs)
//   (skicka <reviewSubmissionId> tar med både topplistornas och prestationernas v2-versioner)
//   node asc-gamecenter.mjs bytbilder      nya bilder på redan godkända prestationer: ny version av varje (går att köra om)
//   node asc-gamecenter.mjs skicka-bilder  de nya versionerna i ett eget inskick, utan appversion
//   --app konsol = Console Empire
import fs from 'fs';
import crypto from 'crypto';
import path from 'path';
import { fileURLToPath } from 'url';

const KONSOL = process.argv.includes('--app') && process.argv[process.argv.indexOf('--app') + 1] === 'konsol';
const ISS = '08e19ca3-bbeb-4a09-8096-06f1e3eb6e4b', KID = '94H7H2CY53', APP = KONSOL ? '6839358453' : '6839119728';
const BUNDLE = KONSOL ? 'io.eightbitcat.consoleempire' : 'io.eightbitcat.mobilfabriken';
const KEYFILE = 'C:/Users/palss/Downloads/AuthKey_94H7H2CY53.p8';
const key = fs.readFileSync(KEYFILE, 'utf8');
const b64 = (o) => Buffer.from(typeof o === 'string' ? o : JSON.stringify(o)).toString('base64url');
function jwt() {
  const now = Math.floor(Date.now() / 1000);
  const h = b64({ alg: 'ES256', kid: KID, typ: 'JWT' }), p = b64({ iss: ISS, iat: now - 60, exp: now + 1140, aud: 'appstoreconnect-v1' });
  return `${h}.${p}.${crypto.sign('sha256', Buffer.from(`${h}.${p}`), { key, dsaEncoding: 'ieee-p1363' }).toString('base64url')}`;
}
const API = 'https://api.appstoreconnect.apple.com';
async function call(method, path, body, forsok = 0) {
  const r = await fetch(path.startsWith('http') ? path : API + path, { method, headers: { Authorization: `Bearer ${jwt()}`, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  const txt = await r.text();
  // nyckeln delas med andra sessioner: vid 429 väntar vi (30 s, 60 s, 90 s …) och försöker igen, högst 6 gånger
  if (r.status === 429 && forsok < 6) { console.log(`  (Apple: för många anrop – väntar ${30 * (forsok + 1)} s)`); await new Promise((ok) => setTimeout(ok, 30_000 * (forsok + 1))); return call(method, path, body, forsok + 1); }
  let j = null; try { j = JSON.parse(txt); } catch { /* tomt svar */ }
  if (!r.ok) { const e = new Error(`${method} ${path} → ${r.status}: ${txt.slice(0, 700)}`); e.status = r.status; throw e; }
  return j;
}
async function alla(path) { const out = []; let next = path; while (next) { const j = await call('GET', next); out.push(...(j.data || [])); next = j.links?.next || null; } return out; }
const tyst404 = (p) => p.catch((e) => { if (e.status === 404) return null; throw e; });
const rel = (type, id) => ({ data: { type, id } });

const PREFIX = BUNDLE + '.';
// namn ≤ 32 tecken. hk: speldagar, lägst vinner (suffix «dagar»).
const LISTOR = [
  { id: PREFIX + 'topp.betyg', ref: 'Bästa betyg', format: 'DECIMAL_POINT_1_PLACE', sort: 'DESC', namn: {
    'en-US': 'Best review score', sv: 'Bästa betyg', 'es-ES': 'Mejor nota', 'de-DE': 'Beste Wertung', 'fr-FR': 'Meilleure note', pl: 'Najlepsza ocena', it: 'Voto migliore',
    'pt-BR': 'Melhor nota', 'pt-PT': 'Melhor nota', 'nl-NL': 'Beste score', no: 'Beste karakter', da: 'Bedste karakter', id: 'Nilai terbaik', tr: 'En iyi puan', vi: 'Điểm cao nhất', 'ar-SA': 'أفضل تقييم' } },
  { id: PREFIX + 'topp.salda', ref: KONSOL ? 'Sålda konsoler och telefoner' : 'Sålda telefoner', format: 'INTEGER', sort: 'DESC', namn: KONSOL ? {
    'en-US': 'Units sold', sv: 'Sålda totalt', 'es-ES': 'Unidades vendidas', 'de-DE': 'Verkaufte Geräte', 'fr-FR': 'Unités vendues', pl: 'Sprzedane sztuki', it: 'Unità vendute',
    'pt-BR': 'Unidades vendidas', 'pt-PT': 'Unidades vendidas', 'nl-NL': 'Verkochte apparaten', no: 'Solgt totalt', da: 'Solgt i alt', id: 'Unit terjual', tr: 'Satılan cihaz', vi: 'Số máy đã bán', 'ar-SA': 'الوحدات المباعة' } : {
    'en-US': 'Phones sold', sv: 'Sålda telefoner', 'es-ES': 'Teléfonos vendidos', 'de-DE': 'Verkaufte Handys', 'fr-FR': 'Téléphones vendus', pl: 'Sprzedane telefony', it: 'Telefoni venduti',
    'pt-BR': 'Celulares vendidos', 'pt-PT': 'Telemóveis vendidos', 'nl-NL': 'Verkochte telefoons', no: 'Solgte telefoner', da: 'Solgte telefoner', id: 'Ponsel terjual', tr: 'Satılan telefon', vi: 'Điện thoại đã bán', 'ar-SA': 'الهواتف المباعة' } },
  { id: PREFIX + 'topp.hk', ref: 'Snabbast till huvudkontoret', format: 'INTEGER', sort: 'ASC', namn: {
    'en-US': 'Fastest to headquarters', sv: 'Snabbast till huvudkontoret', 'es-ES': 'Más rápido a la sede', 'de-DE': 'Am schnellsten zur Zentrale', 'fr-FR': 'Siège le plus rapide', pl: 'Najszybciej do centrali',
    it: 'Più veloce alla sede', 'pt-BR': 'Mais rápido à sede', 'pt-PT': 'Mais rápido à sede', 'nl-NL': 'Snelst naar het hoofdkantoor', no: 'Raskest til hovedkontoret', da: 'Hurtigst til hovedkontoret',
    id: 'Tercepat ke kantor pusat', tr: 'Genel merkeze en hızlı', vi: 'Nhanh nhất đến trụ sở', 'ar-SA': 'الأسرع إلى المقر' },
    suffix: { 'en-US': [' days', ' day'], sv: [' dagar', ' dag'], 'es-ES': [' días', ' día'], 'de-DE': [' Tage', ' Tag'], 'fr-FR': [' jours', ' jour'], pl: [' dni', ' dzień'], it: [' giorni', ' giorno'],
      'pt-BR': [' dias', ' dia'], 'pt-PT': [' dias', ' dia'], 'nl-NL': [' dagen', ' dag'], no: [' dager', ' dag'], da: [' dage', ' dag'], id: [' hari', ' hari'], tr: [' gün', ' gün'], vi: [' ngày', ' ngày'], 'ar-SA': [' يوم', ' يوم'] } },
];

// 🏅 prestationerna (kapitel 2): id och poäng här och i js/core/gamecenter.js (PRESTATIONER), texterna i app/gc-prestationer.json
// { "<id>": { "<locale>": [namn ≤ 40, beskrivning ≤ 100] } }. Summan av poängen får vara högst 1000.
const APPDIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const POANG = { forsta: 10, miljon: 50, hk: 100, tia: 100, husdjur: 20, framtid: 50, nova: 75, samlare: 100, kapitel2: 100 };
const REF = { forsta: 'Första telefonen', miljon: 'Miljonklubben', hk: 'Huvudkontoret', tia: 'Perfekt tia', husdjur: 'Kontorsdjuret', framtid: 'Första framtidsmålet', nova: 'Slå Nova AI', samlare: 'Framtidssamlaren', kapitel2: 'Kapitel 2 klart' };
const PTEXT = fs.existsSync(path.join(APPDIR, 'gc-prestationer.json')) ? JSON.parse(fs.readFileSync(path.join(APPDIR, 'gc-prestationer.json'), 'utf8')) : {};
const PRESTATIONER = KONSOL ? [] : Object.keys(POANG).map((id) => ({ id: PREFIX + 'pres.' + id, kort: id, poang: POANG[id], ref: REF[id], texter: PTEXT[id] || {} }));

async function detalj() { return (await tyst404(call('GET', `/v1/apps/${APP}/gameCenterDetail`)))?.data || null; }
async function formagan(skapa) {
  const bid = (await call('GET', `/v1/bundleIds?filter[identifier]=${BUNDLE}&limit=5`)).data.find((b) => b.attributes.identifier === BUNDLE);
  if (!bid) throw new Error('hittade inte App ID ' + BUNDLE);
  const caps = await alla(`/v1/bundleIds/${bid.id}/bundleIdCapabilities`);
  const har = caps.some((c) => c.attributes.capabilityType === 'GAME_CENTER');
  console.log(`App ID ${BUNDLE}: GAME_CENTER ${har ? 'finns' : 'saknas'}`);
  if (!har && skapa) { await call('POST', '/v1/bundleIdCapabilities', { data: { type: 'bundleIdCapabilities', attributes: { capabilityType: 'GAME_CENTER' }, relationships: { bundleId: rel('bundleIds', bid.id) } } }); console.log('  + GAME_CENTER på App ID:t (profilen görs om vid nästa bygge)'); }
}

const cmd = process.argv[2] || 'lista';
if (cmd === 'lista' || cmd === 'allt') {
  await formagan(cmd === 'allt');
  let gd = await detalj();
  if (!gd && cmd === 'allt') { gd = (await call('POST', '/v1/gameCenterDetails', { data: { type: 'gameCenterDetails', relationships: { app: rel('apps', APP) } } })).data; console.log(`+ Game Center påslaget (${gd.id})`); }
  if (!gd) { console.log('Game Center är inte påslaget för appen'); process.exit(0); }
  const finns = await alla(`/v1/gameCenterDetails/${gd.id}/gameCenterLeaderboards?limit=50`);
  for (const L of LISTOR) {
    let lb = finns.find((x) => x.attributes.vendorIdentifier === L.id);
    if (!lb && cmd === 'allt') {
      lb = (await call('POST', '/v1/gameCenterLeaderboards', { data: { type: 'gameCenterLeaderboards', attributes: { referenceName: L.ref, vendorIdentifier: L.id, defaultFormatter: L.format, submissionType: 'BEST_SCORE', scoreSortType: L.sort }, relationships: { gameCenterDetail: rel('gameCenterDetails', gd.id) } } })).data;
      console.log(`+ topplista ${L.id} (${lb.id})`);
    }
    if (!lb) { console.log(`- saknas: ${L.id}`); continue; }
    const loc = await alla(`/v1/gameCenterLeaderboards/${lb.id}/localizations?limit=50`);
    if (cmd === 'allt') for (const [locale, name] of Object.entries(L.namn)) {
      if (loc.some((x) => x.attributes.locale === locale)) continue;
      const [suf, suf1] = L.suffix?.[locale] || [];
      try {
        await call('POST', '/v1/gameCenterLeaderboardLocalizations', { data: { type: 'gameCenterLeaderboardLocalizations', attributes: { locale, name, ...(suf ? { formatterSuffix: suf, formatterSuffixSingular: suf1 } : {}) }, relationships: { gameCenterLeaderboard: rel('gameCenterLeaderboards', lb.id) } } });
        console.log(`  + ${locale}: ${name}`);
      } catch (e) { console.log(`  ✗ ${locale}: ${e.message.slice(0, 200)}`); }
    }
    const nu = cmd === 'allt' ? await alla(`/v1/gameCenterLeaderboards/${lb.id}/localizations?limit=50`) : loc;
    console.log(`${L.id}: ${lb.attributes.defaultFormatter} ${lb.attributes.scoreSortType} · ${nu.length} språk · ${lb.attributes.archived ? 'arkiverad' : 'aktiv'}`);
  }
}
if (cmd === 'prestationer') {
  const gd = await detalj(); if (!gd) throw new Error('Game Center är inte påslaget – kör allt först');
  const finns = await alla(`/v1/gameCenterDetails/${gd.id}/gameCenterAchievements?limit=200`);
  for (const p of PRESTATIONER) {
    let a = finns.find((x) => x.attributes.vendorIdentifier === p.id);
    if (!a) { a = (await call('POST', '/v1/gameCenterAchievements', { data: { type: 'gameCenterAchievements', attributes: { referenceName: p.ref, vendorIdentifier: p.id, points: p.poang, showBeforeEarned: true, repeatable: false }, relationships: { gameCenterDetail: rel('gameCenterDetails', gd.id) } } })).data; console.log(`+ prestation ${p.id} (${a.id})`); }
    const loc = await alla(`/v1/gameCenterAchievements/${a.id}/localizations?limit=50`);
    for (const [locale, [name, besk]] of Object.entries(p.texter)) {
      if (name.length > 40 || besk.length > 100) { console.log(`  ✗ ${locale}: för lång text`); continue; }
      const f = loc.find((x) => x.attributes.locale === locale), at = { name, beforeEarnedDescription: besk, afterEarnedDescription: besk };
      try {
        if (f) { if (f.attributes.name !== name || f.attributes.beforeEarnedDescription !== besk) { await call('PATCH', `/v1/gameCenterAchievementLocalizations/${f.id}`, { data: { type: 'gameCenterAchievementLocalizations', id: f.id, attributes: at } }); console.log(`  ~ ${locale}`); } continue; }
        await call('POST', '/v1/gameCenterAchievementLocalizations', { data: { type: 'gameCenterAchievementLocalizations', attributes: { locale, ...at }, relationships: { gameCenterAchievement: rel('gameCenterAchievements', a.id) } } });
        console.log(`  + ${locale}: ${name}`);
      } catch (e) { console.log(`  ✗ ${locale}: ${e.message.slice(0, 200)}`); }
    }
    console.log(`${p.id}: ${p.poang} p · ${Object.keys(p.texter).length} språk`);
  }
}
if (cmd === 'prestationsbilder') {
  const mapp = process.argv[3] && !process.argv[3].startsWith('--') ? process.argv[3] : path.join(APPDIR, 'store', 'gamecenter'), OM = process.argv.includes('--om');
  const gd = await detalj(); if (!gd) throw new Error('Game Center är inte påslaget');
  const finns = await alla(`/v1/gameCenterDetails/${gd.id}/gameCenterAchievements?limit=200`);
  let nya = 0, klara = 0;
  for (const p of PRESTATIONER) {
    const a = finns.find((x) => x.attributes.vendorIdentifier === p.id), fil = path.join(mapp, p.kort + '.png');
    if (!a || !fs.existsSync(fil)) { console.log(`✗ ${p.id}: ${a ? 'bild saknas ' + fil : 'finns inte – kör prestationer'}`); process.exitCode = 1; continue; }
    const buf = fs.readFileSync(fil);
    for (const l of await alla(`/v1/gameCenterAchievements/${a.id}/localizations?limit=50`)) {
      try {
        const g = (await tyst404(call('GET', `/v1/gameCenterAchievementLocalizations/${l.id}/gameCenterAchievementImage`)))?.data;
        if (g && !OM && ['COMPLETE', 'UPLOAD_COMPLETE'].includes(g.attributes?.assetDeliveryState?.state)) { klara++; continue; }
        if (g) await call('DELETE', `/v1/gameCenterAchievementImages/${g.id}`);
        const res = (await call('POST', '/v1/gameCenterAchievementImages', { data: { type: 'gameCenterAchievementImages', attributes: { fileName: path.basename(fil), fileSize: buf.length }, relationships: { gameCenterAchievementLocalization: rel('gameCenterAchievementLocalizations', l.id) } } })).data;
        for (const op of res.attributes.uploadOperations) {
          const r = await fetch(op.url, { method: op.method, headers: Object.fromEntries(op.requestHeaders.map((x) => [x.name, x.value])), body: buf.subarray(op.offset, op.offset + op.length) });
          if (!r.ok) throw new Error(`uppladdning ${r.status}`);
        }
        await call('PATCH', `/v1/gameCenterAchievementImages/${res.id}`, { data: { type: 'gameCenterAchievementImages', id: res.id, attributes: { uploaded: true } } });
        nya++;
      } catch (e) { console.log(`  ✗ ${p.kort} ${l.attributes.locale}: ${e.message.slice(0, 200)}`); process.exitCode = 1; }
    }
    console.log(`${p.id}: bilder klara`);
  }
  console.log(`bilder: ${nya} uppladdade, ${klara} fanns redan`);
}
if (cmd === 'version') {
  const v = process.argv[3]; if (!v) throw new Error('version <v>');
  const ver = (await call('GET', `/v1/apps/${APP}/appStoreVersions?filter[versionString]=${v}&filter[platform]=IOS&limit=5`)).data[0];
  if (!ver) throw new Error('ingen appversion ' + v);
  const har = await tyst404(call('GET', `/v1/appStoreVersions/${ver.id}/gameCenterAppVersion`));
  if (har?.data) console.log(`Game Center är redan kopplat till ${v} (${har.data.id})`);
  else { const r = await call('POST', '/v1/gameCenterAppVersions', { data: { type: 'gameCenterAppVersions', relationships: { appStoreVersion: rel('appStoreVersions', ver.id) } } }); console.log(`+ Game Center kopplat till ${v} (${r.data.id})`); }
  // Topplistorna granskas som v2-versioner i appens inskick (asc-app.mjs skicka). De gamla v1-«releaserna» stoppar
  // inskicket med 409 «You have non-live Leaderboard releases» (Smartphone Empire 1.4, 17 dec) – de tas bort här.
  const gd = await detalj();
  for (const lb of gd ? await alla(`/v1/gameCenterDetails/${gd.id}/gameCenterLeaderboards?limit=50`) : []) {
    for (const r of await alla(`/v1/gameCenterLeaderboards/${lb.id}/releases`)) {
      if (r.attributes.live) continue;
      await call('DELETE', `/v1/gameCenterLeaderboardReleases/${r.id}`);
      console.log(`  - release borttagen (inte live): ${lb.attributes.vendorIdentifier}`);
    }
  }
}
// topplistornas versioner (v2) i ett inskick: `skicka <reviewSubmissionId>`, eller `skicka` för att bara visa läget.
// Nya topplistor granskas med appversionen (förlaga eat-a-brainrot/app/tools/asc-gamecenter.mjs, 15 dec).
if (cmd === 'skicka') {
  const sub = process.argv[3], gd = await detalj();
  for (const lb of gd ? await alla(`/v1/gameCenterDetails/${gd.id}/gameCenterLeaderboardsV2?limit=200`) : []) {
    const vs = await alla(`/v2/gameCenterLeaderboards/${lb.id}/versions?limit=50`);
    const v = vs.sort((a, b) => (b.attributes.version || 0) - (a.attributes.version || 0))[0];
    console.log(`  ${lb.attributes.vendorIdentifier}: version ${v?.attributes.version} ${v?.attributes.state}`);
    if (!sub || !v || !['PREPARE_FOR_SUBMISSION', 'READY_FOR_REVIEW', 'DEVELOPER_REJECTED', 'REJECTED'].includes(v.attributes.state)) continue;
    try { await call('POST', '/v1/reviewSubmissionItems', { data: { type: 'reviewSubmissionItems', relationships: { reviewSubmission: rel('reviewSubmissions', sub), gameCenterLeaderboardVersion: rel('gameCenterLeaderboardVersions', v.id) } } }); console.log('  + i inskicket'); }
    catch (e) { console.log(`  ! ${e.message.replace(/\s+/g, ' ').slice(0, 250)}`); }
  }
  // 🏅 prestationerna (kapitel 2) på samma sätt: deras v2-versioner i inskicket
  let av2 = [];
  try { av2 = gd ? await alla(`/v1/gameCenterDetails/${gd.id}/gameCenterAchievementsV2?limit=200`) : []; } catch (e) { console.log(`  (prestationer v2: ${e.message.slice(0, 160)})`); }
  for (const a of av2) {
    let vs = [];
    try { vs = await alla(`/v2/gameCenterAchievements/${a.id}/versions?limit=50`); } catch (e) { console.log(`  ! ${a.attributes.vendorIdentifier}: ${e.message.slice(0, 160)}`); continue; }
    const v = vs.sort((x, y) => (y.attributes.version || 0) - (x.attributes.version || 0))[0];
    console.log(`  ${a.attributes.vendorIdentifier}: version ${v?.attributes.version} ${v?.attributes.state}`);
    if (!sub || !v || !['PREPARE_FOR_SUBMISSION', 'READY_FOR_REVIEW', 'DEVELOPER_REJECTED', 'REJECTED'].includes(v.attributes.state)) continue;
    try { await call('POST', '/v1/reviewSubmissionItems', { data: { type: 'reviewSubmissionItems', relationships: { reviewSubmission: rel('reviewSubmissions', sub), gameCenterAchievementVersion: rel('gameCenterAchievementVersions', v.id) } } }); console.log('  + i inskicket'); }
    catch (e) { console.log(`  ! ${e.message.replace(/\s+/g, ' ').slice(0, 250)}`); }
  }
}

// ---------- byt bilderna på godkända prestationer (2026-12-23, förlaga imperium/app/tools/asc-gamecenter.mjs) ----------
const REDIGERBAR = ['PREPARE_FOR_SUBMISSION', 'READY_FOR_REVIEW', 'DEVELOPER_REJECTED', 'REJECTED'];
const versioner = async (id) => (await alla(`/v2/gameCenterAchievements/${id}/versions?limit=50`)).sort((a, b) => (b.attributes.version || 0) - (a.attributes.version || 0));
const lokaler = async (vid) => { const j = await call('GET', `/v2/gameCenterAchievementVersions/${vid}/localizations?include=image&limit=50`); return j.data.map((l) => ({ l, im: (j.included || []).find((x) => x.id === l.relationships?.image?.data?.id) })); };
const bildklar = (im) => ['COMPLETE', 'UPLOAD_COMPLETE'].includes(im?.attributes?.assetDeliveryState?.state);
if (cmd === 'bytbilder') {
  const lapp = path.join(APPDIR, '..', 'tools', 'out', 'gc-bilder.json');   // vad som är klart: { id: { md5, sprak: [], ok } }
  let klart = {}; try { klart = JSON.parse(fs.readFileSync(lapp, 'utf8')); } catch { /* första gången */ }
  const spara = () => fs.writeFileSync(lapp, JSON.stringify(klart));
  const gd = await detalj(), achs = await alla(`/v1/gameCenterDetails/${gd.id}/gameCenterAchievementsV2?limit=200`);
  let n = 0;
  for (const p of PRESTATIONER) {
    const res = achs.find((x) => x.attributes.vendorIdentifier === p.id), fil = path.join(APPDIR, 'store', 'gamecenter', p.kort + '.png');
    const buf = fs.readFileSync(fil), md5 = crypto.createHash('md5').update(buf).digest('hex');
    if (klart[p.id]?.md5 !== md5) klart[p.id] = { md5, sprak: [] };
    const K = klart[p.id]; if (K.ok) { n++; continue; }
    let v = (await versioner(res.id))[0];
    if (/REVIEW|PENDING/.test(v?.attributes.state) && v.attributes.state !== 'READY_FOR_REVIEW') throw new Error(`${p.id} version ${v.attributes.version} är ${v.attributes.state}`);
    if (!v || !REDIGERBAR.includes(v.attributes.state)) v = (await call('POST', '/v2/gameCenterAchievementVersions', { data: { type: 'gameCenterAchievementVersions', relationships: { achievement: rel('gameCenterAchievements', res.id) } } })).data;
    const ls = await lokaler(v.id);
    if (ls.length < Object.keys(p.texter).length) throw new Error(`${p.id}: bara ${ls.length} språk i den nya versionen`);
    for (const { l, im: har } of ls) {
      const loc = l.attributes.locale; if (K.sprak.includes(loc)) continue;
      if (har) await call('DELETE', `/v2/gameCenterAchievementImages/${har.id}`);
      const im = (await call('POST', '/v2/gameCenterAchievementImages', { data: { type: 'gameCenterAchievementImages', attributes: { fileName: path.basename(fil), fileSize: buf.length }, relationships: { localization: rel('gameCenterAchievementLocalizations', l.id) } } })).data;
      for (const op of im.attributes.uploadOperations || []) {
        const r = await fetch(op.url, { method: op.method, headers: Object.fromEntries((op.requestHeaders || []).map((x) => [x.name, x.value])), body: buf.subarray(op.offset, op.offset + op.length) });
        if (!r.ok) throw new Error(`uppladdningen ${loc}: ${r.status}`);
      }
      await call('PATCH', `/v2/gameCenterAchievementImages/${im.id}`, { data: { type: 'gameCenterAchievementImages', id: im.id, attributes: { uploaded: true } } });
      K.sprak.push(loc); spara();
    }
    await new Promise((ok) => setTimeout(ok, 4000));
    const daliga = (await lokaler(v.id)).filter(({ im }) => !bildklar(im)).map(({ l }) => l.attributes.locale);
    if (daliga.length) { K.sprak = K.sprak.filter((x) => !daliga.includes(x)); spara(); console.log(`✗ ${p.id}: inte klar för ${daliga.join(', ')} – kör om`); process.exitCode = 1; continue; }
    K.ok = true; spara(); n++; console.log(`✓ ${p.kort}: ${ls.length} bilder (version ${v.attributes.version})`);
  }
  console.log(`${n} av ${PRESTATIONER.length} klara`);
}
if (cmd === 'skicka-bilder') {
  const gd = await detalj(), nya = [];
  for (const res of await alla(`/v1/gameCenterDetails/${gd.id}/gameCenterAchievementsV2?limit=200`)) {
    const gv = (await versioner(res.id)).find((x) => REDIGERBAR.includes(x.attributes.state)); if (!gv) continue;
    if ((await lokaler(gv.id)).some(({ im }) => !bildklar(im))) throw new Error(`${res.attributes.vendorIdentifier}: en bild saknas – kör bytbilder`);
    nya.push([res.attributes.vendorIdentifier, gv]);
  }
  if (!nya.length) { console.log('inga nya versioner att skicka'); process.exit(0); }
  const rs = (await alla(`/v1/reviewSubmissions?filter[app]=${APP}&filter[platform]=IOS&limit=50`)).find((r) => r.attributes.state === 'READY_FOR_REVIEW')
    || (await call('POST', '/v1/reviewSubmissions', { data: { type: 'reviewSubmissions', attributes: { platform: 'IOS' }, relationships: { app: rel('apps', APP) } } })).data;
  const inne = new Set((await alla(`/v1/reviewSubmissions/${rs.id}/items?include=gameCenterAchievementVersion&limit=50`)).map((i) => i.relationships?.gameCenterAchievementVersion?.data?.id));
  for (const [id, gv] of nya) if (!inne.has(gv.id)) { await call('POST', '/v1/reviewSubmissionItems', { data: { type: 'reviewSubmissionItems', relationships: { reviewSubmission: rel('reviewSubmissions', rs.id), gameCenterAchievementVersion: rel('gameCenterAchievementVersions', gv.id) } } }); console.log(`✓ ${id} version ${gv.attributes.version}`); }
  const r = await call('PATCH', `/v1/reviewSubmissions/${rs.id}`, { data: { type: 'reviewSubmissions', id: rs.id, attributes: { submitted: true } } });
  console.log(`✓ inskickat ${rs.id}: ${nya.length} prestationer, ${r.data.attributes.state}`);
}
