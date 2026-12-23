try { await import('file:///C:/GamesProjects/_lock/asc-vakt.mjs'); } catch { /* gemensam spärr för Apples timkvot, se APPSTORE-AUTOMATION.md */ }
// Smartphone Empires köp i App Store Connect via App Store Connect API (nyckeln Codemagic, App Manager) – kopierad
// från snabbfilen/app/tools/asc-iap.mjs (Pixelcity). Spelets sida av köpen: js/core/kop.js + js/scener/butik.js.
// Nyckelfilen läses bara här för att signera anropen – den skrivs aldrig ut.
//   node asc-iap.mjs lista              vad som finns: produkter, språk, pris, tillgänglighet, bild
//   node asc-iap.mjs prispunkter        Apples prispunkter i SEK för första produkten (nära våra priser)
//   node asc-iap.mjs allt               skapa det som saknas: produkter, språk, pris, länder, bild, Review Notes
//   node asc-iap.mjs skicka             skicka köp som är READY_TO_SUBMIT till granskning (inte det första köpet)
import fs from 'fs';
import crypto from 'crypto';
import path from 'path';
import { fileURLToPath } from 'url';

// --app konsol = Console Empire (6839358453, io.eightbitcat.consoleempire.*), standard Smartphone Empire
const KONSOL = process.argv.includes('--app') && process.argv[process.argv.indexOf('--app') + 1] === 'konsol';
const ISS = '08e19ca3-bbeb-4a09-8096-06f1e3eb6e4b', KID = '94H7H2CY53', APP = KONSOL ? '6839358453' : '6839119728';
const KEYFILE = 'C:/Users/palss/Downloads/AuthKey_94H7H2CY53.p8';
const PNG = KONSOL ? 'D:/GamesProjects/mobilfabriken/app/store/iap/butik-konsol-en.jpg' : 'D:/GamesProjects/mobilfabriken/app/store/iap/butik-en.jpg';   // node app/tools/kop-test.mjs tar den (2208×1242 JPEG)
const key = fs.readFileSync(KEYFILE, 'utf8');
const b64 = (o) => Buffer.from(typeof o === 'string' ? o : JSON.stringify(o)).toString('base64url');
function jwt() {
  const now = Math.floor(Date.now() / 1000);
  const h = b64({ alg: 'ES256', kid: KID, typ: 'JWT' }), p = b64({ iss: ISS, iat: now - 60, exp: now + 1140, aud: 'appstoreconnect-v1' });
  const sig = crypto.sign('sha256', Buffer.from(`${h}.${p}`), { key, dsaEncoding: 'ieee-p1363' }).toString('base64url');
  return `${h}.${p}.${sig}`;
}
const API = 'https://api.appstoreconnect.apple.com';
async function call(method, path, body) {
  const r = await fetch(path.startsWith('http') ? path : API + path, { method, headers: { Authorization: `Bearer ${jwt()}`, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  const txt = await r.text();
  let j = null; try { j = JSON.parse(txt); } catch { /* tomt svar */ }
  if (!r.ok) { const e = new Error(`${method} ${path} → ${r.status}: ${txt.slice(0, 700)}`); e.status = r.status; throw e; }
  return j;
}
async function alla(path) { const out = []; let next = path; while (next) { const j = await call('GET', next); out.push(...(j.data || [])); next = j.links?.next || null; } return out; }
const tyst404 = (p) => p.catch((e) => { if (e.status === 404) return null; throw e; });

const REVIEW = 'Open MENU (top right ≡) → SHOP. The shop lists the products with StoreKit prices. INVESTOR and BIG INVESTOR are consumables that add in-game cash to the company that is open; RESEARCH PACK is a consumable that adds in-game research points. The amounts are shown in the shop before purchase. GOLD PACK (non-consumable) unlocks six cosmetic legendary finishes in the ' + (KONSOL ? 'console' : 'phone') + ' designer for all companies. SUPPORTER (non-consumable) unlocks 16× game speed (tap the 8× speed button again). RESTORE in the same screen restores the non-consumables. Nothing is random. The shop only exists in the iOS app, never on the web version, and is only opened by the player from the menu.';
// startpaketets egen granskningstext och bild (det finns inte bland butikens kort)
const REVIEW_START = 'STARTER PACK (consumable) is a one-time offer. It appears once, as an offer card, when the player taps TO THE OFFICE after a launch show (finish the tutorial, design, build and LAUNCH a ' + (KONSOL ? 'console' : 'phone') + '; the show plays, then tap TO THE OFFICE). For 48 hours after that it is also the top row (WHAT HELPS NOW) in MENU > SHOP. It adds in-game cash and research points to the company that is open and unlocks one cosmetic finish (GOLD) in that company. The contents are shown on the card before purchase. Nothing is random.';
// 🤝 Studiokontakt (bara Console Empire, apprapporten p4): egen granskningstext och bild
const REVIEW_KONTAKT = 'STUDIO CONTACT (consumable) is shown in STUDIOS > REQUESTS (button STUDIO CONTACT when no studio request is waiting) and then as the top row (WHAT HELPS NOW) in the shop. In the company that is open, the next big game studio (4-5 stars) chooses the player\'s console instead of a rival console, and the game the player\'s own developers are making now is finished in half the remaining time. The effect is described on the row before purchase. Nothing is random.';
const PNG_KONTAKT = 'D:/GamesProjects/mobilfabriken/app/store/iap/studiokontakt-konsol-en.jpg';
// 🚀 Framtidspaketet (kapitel 2, app 1.5, bara Smartphone Empire): egen granskningstext och bild
const REVIEW_FRAMTID = 'FUTURE PACK (non-consumable) unlocks six cosmetic "future finishes" (PLASMA, AURORA, OBSIDIAN, PEARL, NEBULA, QUARTZ) in the phone designer for all companies, forever. In normal play the same finishes are earned one by one from the ten future goals after the headquarters (in-game years 2027-2035). Fastest way to see it: open GIFTS from the office (gift button), tap the row FUTURE FINISHES 0 OF 6 at the bottom right - the shop opens with FUTURE PACK as the top row (WHAT HELPS NOW). From the in-game year 2027 it is also on the locked finishes in the designer (step COLOR & BRAND). RESTORE in the shop restores it. Nothing is random.';
const PNG_FRAMTID = 'D:/GamesProjects/mobilfabriken-aso/app/store/iap/framtid-en.jpg';
const PNG_START = KONSOL ? 'D:/GamesProjects/mobilfabriken/app/store/iap/startpaket-konsol-en.jpg' : 'D:/GamesProjects/mobilfabriken/app/store/iap/startpaket-en.jpg';
const SKU = KONSOL ? 'io.eightbitcat.consoleempire.' : 'io.eightbitcat.mobilfabriken.';
const LOC = { sv: 'sv', en: 'en-US' };
// namn ≤ 30, beskrivning ≤ 45 tecken. Priser i SEK (Sverige är basland), Apple väljer närmaste prispunkt.
const PRODUKTER = [
  { namn: 'Investerare', sku: SKU + 'investerare.liten', typ: 'CONSUMABLE', pris: 29, loc: {
    sv: ['Investerare', 'Pengar rakt i kassan i ditt bolag.'], en: ['Investor', 'Cash straight into your company.'] } },
  { namn: 'Stor investerare', sku: SKU + 'investerare.stor', typ: 'CONSUMABLE', pris: 99, loc: {
    sv: ['Stor investerare', 'Mycket pengar rakt i kassan.'], en: ['Big Investor', 'A lot of cash straight into your company.'] } },
  { namn: 'Forskningspaket', sku: SKU + 'forskning.paket', typ: 'CONSUMABLE', pris: 29, loc: {
    sv: ['Forskningspaket', 'Forskningspoäng till nästa uppfinning.'], en: ['Research Pack', 'Research points for your next invention.'] } },
  { namn: 'Guldpaketet', sku: SKU + 'guld', typ: 'NON_CONSUMABLE', pris: 39, loc: {
    sv: ['Guldpaketet', 'Sex legendariska ytor i alla bolag.'], en: ['Gold Pack', 'Six legendary finishes in every company.'] } },
  { namn: 'Supporter', sku: SKU + 'supporter', typ: 'NON_CONSUMABLE', pris: 49, loc: {
    sv: ['Supporter', '16× fart och ett stort tack.'], en: ['Supporter', '16× game speed and a big thank you.'] } },
  // 🎁 0.14.0 (apprapporten p5): erbjuds en gång efter första lanseringsshowen, i 48 timmar
  { namn: 'Startpaket', sku: SKU + 'startpaket', typ: 'CONSUMABLE', pris: 29, review: true, loc: {
    sv: ['Startpaket', 'Pengar, forskningspoäng och guldytan.'], en: ['Starter Pack', 'Cash, research points and the gold finish.'] } },
  // 🤝 0.16.0 (apprapporten p4): bara Console Empire
  { namn: 'Studiokontakt', sku: SKU + 'studiokontakt', typ: 'CONSUMABLE', pris: 29, review: REVIEW_KONTAKT, bild: PNG_KONTAKT, bara: 'konsol', loc: {
    sv: ['Studiokontakt', 'Nästa stora studio väljer din konsol.'], en: ['Studio Contact', 'The next big studio picks your console.'] } },
  // 🚀 0.21.0 / app 1.5 (kapitel 2): bara Smartphone Empire, samma pris som Guldpaketet
  { namn: 'Framtidspaketet', sku: SKU + 'framtid', typ: 'NON_CONSUMABLE', pris: 39, review: REVIEW_FRAMTID, bild: PNG_FRAMTID, bara: 'telefon', loc: {
    sv: ['Framtidspaketet', 'Sex framtidsytor i alla bolag.'], en: ['Future Pack', 'Six future finishes in every company.'] } },
].filter((p) => !p.bara || (p.bara === 'konsol') === KONSOL);
// övriga språk (2026-12-02): app/iap-sprak.json = { "<App Store-locale>": { "<sku-slut>": [namn, beskrivning] } }
const IAP_SPRAK = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'iap-sprak.json');
if (fs.existsSync(IAP_SPRAK)) {
  for (const [locale, prod] of Object.entries(JSON.parse(fs.readFileSync(IAP_SPRAK, 'utf8')))) {
    LOC[locale] = locale;
    for (const p of PRODUKTER) { const t = prod[p.sku.slice(SKU.length)]; if (t) p.loc[locale] = t; }
  }
}
for (const p of PRODUKTER) for (const [l, [n, d]] of Object.entries(p.loc)) { if (n.length > 30 || d.length > 45) throw new Error(`för lång text (${p.sku} ${l}): "${n}" ${n.length}/30, "${d}" ${d.length}/45`); }

// bara läsning: köpens versioner och deras läge (en ändring i ett godkänt köp ger en ny version att granska)
async function versioner() { for (const iap of await befintliga()) { const v = await alla(`/v2/inAppPurchases/${iap.id}/versions?limit=20`).catch((e) => [{ attributes: { state: 'FEL ' + e.status } }]); console.log(iap.attributes.productId, iap.attributes.state, v.map((x) => x.attributes.state + (x.attributes.versionString ? ' ' + x.attributes.versionString : '')).join(' | ')); } }
const befintliga = () => alla(`/v1/apps/${APP}/inAppPurchasesV2?limit=200`);
async function status(iap) {
  const id = iap.id;
  const loc = await alla(`/v2/inAppPurchases/${id}/inAppPurchaseLocalizations?limit=50`);
  const sched = await tyst404(call('GET', `/v2/inAppPurchases/${id}/iapPriceSchedule`));
  const avail = await tyst404(call('GET', `/v2/inAppPurchases/${id}/inAppPurchaseAvailability`));
  const bild = await tyst404(call('GET', `/v2/inAppPurchases/${id}/appStoreReviewScreenshot`));
  let pris = '–', lander = '–';
  if (sched?.data) {
    const mp = await call('GET', `/v1/inAppPurchasePriceSchedules/${sched.data.id}/manualPrices?include=inAppPurchasePricePoint&limit=5`);
    const bas = await tyst404(call('GET', `/v1/inAppPurchasePriceSchedules/${sched.data.id}/baseTerritory`));
    const pp = (mp.included || []).find((x) => x.type === 'inAppPurchasePricePoints');
    pris = `${pp?.attributes?.customerPrice ?? 'satt'} (${bas?.data?.id || '?'})`;
  }
  if (avail?.data) {
    const t = await alla(`/v1/inAppPurchaseAvailabilities/${avail.data.id}/availableTerritories?limit=200`);
    lander = t.length + (avail.data.attributes.availableInNewTerritories ? '+nya' : '') + (t.some((x) => x.id === 'CHN') ? ' MED KINA' : ' utan Kina');
  }
  return { sku: iap.attributes.productId, namn: iap.attributes.name, typ: iap.attributes.inAppPurchaseType, state: iap.attributes.state, sprak: loc.map((l) => l.attributes.locale).sort().join(' ') || '–', pris, lander, bild: bild?.data ? (bild.data.attributes.assetDeliveryState?.state || 'finns') : '–', note: iap.attributes.reviewNote ? 'ja' : '–', id };
}

// Laddar upp en granskningsbild (jpg/png) till en produkt och väntar på Apples besked (COMPLETE eller FAILED + fel).
async function laddaUppBild(id, fil) {
  const buf = fs.readFileSync(fil), fileName = fil.split('/').pop();
  const r = await call('POST', '/v1/inAppPurchaseAppStoreReviewScreenshots', { data: { type: 'inAppPurchaseAppStoreReviewScreenshots', attributes: { fileName, fileSize: buf.length }, relationships: { inAppPurchaseV2: { data: { type: 'inAppPurchases', id } } } } });
  for (const op of r.data.attributes.uploadOperations) {
    const h = {}; for (const x of op.requestHeaders) h[x.name] = x.value;
    const u = await fetch(op.url, { method: op.method, headers: h, body: buf.subarray(op.offset, op.offset + op.length) });
    if (!u.ok) throw new Error(`uppladdningen: ${u.status} ${await u.text()}`);
  }
  await call('PATCH', `/v1/inAppPurchaseAppStoreReviewScreenshots/${r.data.id}`, { data: { type: 'inAppPurchaseAppStoreReviewScreenshots', id: r.data.id, attributes: { uploaded: true, sourceFileChecksum: crypto.createHash('md5').update(buf).digest('hex') } } });
  for (let i = 0; i < 20; i++) {
    await new Promise((res) => setTimeout(res, 3000));
    const j = await call('GET', `/v1/inAppPurchaseAppStoreReviewScreenshots/${r.data.id}`);
    const st = j.data.attributes.assetDeliveryState;
    if (st?.state === 'COMPLETE') return `COMPLETE (${fileName})`;
    if (st?.state === 'FAILED') return `FAILED ${JSON.stringify(st.errors)} (${fileName})`;
  }
  return 'väntar fortfarande';
}

const cmd = process.argv[2] || 'lista';
if (cmd === 'bild') {   // node asc-iap.mjs bild <fil> [del av produkt-ID] – byter ut (misslyckad) granskningsbild
  const fil = process.argv[3], filt = process.argv[4] || '';
  for (const iap of (await befintliga()).filter((x) => x.attributes.productId.includes(filt))) {
    const bild = await tyst404(call('GET', `/v2/inAppPurchases/${iap.id}/appStoreReviewScreenshot`));
    if (bild?.data) { await call('DELETE', `/v1/inAppPurchaseAppStoreReviewScreenshots/${bild.data.id}`); console.log(`- gammal bild borttagen (${bild.data.attributes.assetDeliveryState?.state})`); }
    console.log(iap.attributes.productId, await laddaUppBild(iap.id, fil));
  }
}
if (cmd === 'versioner') { await versioner(); }
if (cmd === 'lista') {
  const list = await befintliga();
  for (const iap of list) console.log(await status(iap));
  if (!list.length) console.log('(inga produkter än)');
}
if (cmd === 'prispunkter') {
  const list = await befintliga();
  if (!list.length) throw new Error('ingen produkt att läsa prispunkter för');
  const pts = await alla(`/v2/inAppPurchases/${list[0].id}/pricePoints?filter[territory]=SWE&limit=200`);
  const pr = pts.map((p) => +p.attributes.customerPrice).sort((a, b) => a - b);
  console.log(`${pr.length} prispunkter i SEK för ${list[0].attributes.productId}. De under 150 kr:`, pr.filter((x) => x <= 150).join(', '));
}
// skicka: köp som är READY_TO_SUBMIT skickas till granskning för sig. Det går när appen redan har godkända köp; det
// allra första köpet måste i stället med i appversionens inskick (asc-app.mjs).
if (cmd === 'skicka') {
  for (const iap of await befintliga()) {
    if (iap.attributes.state !== 'READY_TO_SUBMIT') continue;
    try { await call('POST', '/v1/inAppPurchaseSubmissions', { data: { type: 'inAppPurchaseSubmissions', relationships: { inAppPurchaseV2: { data: { type: 'inAppPurchases', id: iap.id } } } } }); console.log(`✓ skickat till granskning: ${iap.attributes.productId}`); }
    catch (e) { console.log(`✗ ${iap.attributes.productId}: ${e.message}`); }
  }
}
if (cmd === 'allt') {
  const list = await befintliga();
  const terr = (await alla('/v1/territories?limit=200')).filter((t) => t.id !== 'CHN');   // utom Kina (se asc-app.mjs pris)
  const png = fs.readFileSync(PNG), md5 = crypto.createHash('md5').update(png).digest('hex');
  for (const P of PRODUKTER) {
    let iap = list.find((x) => x.attributes.productId === P.sku);
    if (!iap) {
      const j = await call('POST', '/v2/inAppPurchases', { data: { type: 'inAppPurchases', attributes: { name: P.namn, productId: P.sku, inAppPurchaseType: P.typ, reviewNote: typeof P.review === 'string' ? P.review : P.review ? REVIEW_START : REVIEW }, relationships: { app: { data: { type: 'apps', id: APP } } } } });
      iap = j.data; console.log(`+ skapad: ${P.sku} (${iap.id})`);
    } else if (!iap.attributes.reviewNote) {   // (det Carl redan fyllt i rörs inte)
      await call('PATCH', `/v2/inAppPurchases/${iap.id}`, { data: { type: 'inAppPurchases', id: iap.id, attributes: { reviewNote: REVIEW } } });
      console.log(`~ Review Notes: ${P.sku}`);
    }
    const id = iap.id;
    // språken
    const har = await alla(`/v2/inAppPurchases/${id}/inAppPurchaseLocalizations?limit=50`);
    for (const [l, [name, description]] of Object.entries(P.loc)) {
      const locale = LOC[l], fin = har.find((x) => x.attributes.locale === locale);
      if (!fin) { await call('POST', '/v1/inAppPurchaseLocalizations', { data: { type: 'inAppPurchaseLocalizations', attributes: { locale, name, description }, relationships: { inAppPurchaseV2: { data: { type: 'inAppPurchases', id } } } } }); console.log(`  + ${locale}: ${name}`); }
      else if (fin.attributes.name !== name || fin.attributes.description !== description) console.log(`  (${locale} finns redan: "${fin.attributes.name}" / "${fin.attributes.description}" – lämnas)`);
    }
    // priset: Sverige som basland, Apples prispunkt närmast vårt pris
    const sched = await tyst404(call('GET', `/v2/inAppPurchases/${id}/iapPriceSchedule`));
    if (!sched?.data) {
      const pts = await alla(`/v2/inAppPurchases/${id}/pricePoints?filter[territory]=SWE&limit=200`);
      const pt = pts.map((p) => ({ id: p.id, pris: +p.attributes.customerPrice })).sort((a, b) => Math.abs(a.pris - P.pris) - Math.abs(b.pris - P.pris))[0];
      if (!pt) throw new Error(`inga prispunkter för ${P.sku}`);
      await call('POST', '/v1/inAppPurchasePriceSchedules', { data: { type: 'inAppPurchasePriceSchedules', relationships: { inAppPurchase: { data: { type: 'inAppPurchases', id } }, baseTerritory: { data: { type: 'territories', id: 'SWE' } }, manualPrices: { data: [{ type: 'inAppPurchasePrices', id: '${p0}' }] } } }, included: [{ type: 'inAppPurchasePrices', id: '${p0}', attributes: { startDate: null }, relationships: { inAppPurchasePricePoint: { data: { type: 'inAppPurchasePricePoints', id: pt.id } } } }] });
      console.log(`  + pris ${pt.pris} kr${pt.pris !== P.pris ? ` (närmaste Apple-pris till ${P.pris})` : ''}`);
    }
    // alla länder, även nya
    const avail = await tyst404(call('GET', `/v2/inAppPurchases/${id}/inAppPurchaseAvailability`));
    if (!avail?.data) { await call('POST', '/v1/inAppPurchaseAvailabilities', { data: { type: 'inAppPurchaseAvailabilities', attributes: { availableInNewTerritories: true }, relationships: { inAppPurchase: { data: { type: 'inAppPurchases', id } }, availableTerritories: { data: terr.map((t) => ({ type: 'territories', id: t.id })) } } } }); console.log(`  + ${terr.length} länder`); }
    // granskningsbilden
    const bild = await tyst404(call('GET', `/v2/inAppPurchases/${id}/appStoreReviewScreenshot`));
    if (!bild?.data) console.log('  + granskningsbild:', await laddaUppBild(id, P.bild && fs.existsSync(P.bild) ? P.bild : P.review && fs.existsSync(PNG_START) ? PNG_START : PNG));
  }
  console.log('--- läget nu:');
  for (const iap of await befintliga()) console.log(await status(iap));
}
