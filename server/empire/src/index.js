// EMPIRE – server för Smartphone Empire och Console Empire (Cloudflare Worker, https://empire.8bitcat.io).
// Carl 2026-12-09: «skicka notiser om att spela och få streaks … bjuda in en kompis att spela med så man kan ha två
// företag och tävla så man får se varandras lanseringar … när vi släpper nya saker ska vi kunna få notiser».
// Byggd som CAP:s pushserver (D:\CAPOnline\server\cap-push): samma APNs-teamnyckel (LSUKCX663J), egen KV.
//
//   POST /registrera   {token, app, sprak}                 telefonens pushkod (app = 'telefon' | 'konsol')
//   POST /avregistrera {token, app}
//   POST /bolag        {namn, app, lage, sprak, token?, bid?, hemlig?}   skapar (eller uppdaterar) spelarens bolag
//                      → {bid, hemlig, kod}. kod = sex tecken att ge kompisen (länken /k/<kod>).
//   POST /bjud         {bid, hemlig, kod}                  kopplar ihop två bolag; kompisen får en notis
//   POST /status       {bid, hemlig, status}               år, kassa, rykte, sålda, bästa betyg, antal produkter
//   POST /handelse     {bid, hemlig, typ, namn, betyg, pris, ar}   en lansering; kompisarna får en notis
//   POST /kompisar     {bid, hemlig}                       kompisarnas bolag med status och senaste händelser
//   POST /ta-bort      {bid, hemlig, kompis}
//   POST /skicka       {hemlig, app?, texter, titlar?, lank?, inaktivDagar?, aktivDagar?}   (ADMIN_HEMLIG) notis till alla, på var och ens språk
//                      inaktivDagar = bara de som inte öppnat appen på så många dagar (pushkodens t = senaste start),
//                      aktivDagar = bara de som öppnat den inom så många dagar (kapitel 2, 0.21.0: «Ny värld öppen!» till de som slutat)
//   GET  /k/<kod>      sida som öppnar appen med kompiskoden (annars App Store)
//   GET  /                                                  {ok, telefoner, bolag}
//
// KV (bindningen EMP): tok:<app>:<pushkod> (metadata {sprak, t}), bolag:<bid>, kod:<kod> → bid, hand:<bid> (senaste 20).
// Hemligheter: APNS_KEY (Apples .p8), ADMIN_HEMLIG. Variabler: TEAM_ID, APNS_KEY_ID, APNS_HOST (bara test).

const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-methods': 'GET, POST, OPTIONS', 'access-control-allow-headers': 'content-type' };
const svar = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json', ...CORS } });
const TOKEN_RE = /^[0-9a-f]{64,200}$/i;
const APPAR = { telefon: { topic: 'io.eightbitcat.mobilfabriken', schema: 'smartphoneempire', butik: 'https://apps.apple.com/app/id6839119728', namn: 'Smartphone Empire' },
  konsol: { topic: 'io.eightbitcat.consoleempire', schema: 'consoleempire', butik: 'https://apps.apple.com/app/id6839358453', namn: 'Console Empire' } };
const SPRAK = ['sv', 'en', 'es', 'de', 'fr', 'pl', 'it', 'pt', 'nl', 'nb', 'da', 'id', 'tr', 'vi', 'ar'];
const ren = (v, n = 24) => String(v ?? '').normalize('NFC').replace(/[\u0000-\u001f\u007f<>]/g, '').trim().slice(0, n);
const tal = (v, min, max) => { const x = Number(v); return Number.isFinite(x) ? Math.min(max, Math.max(min, x)) : 0; };
const hex = (n) => [...crypto.getRandomValues(new Uint8Array(n))].map((b) => b.toString(16).padStart(2, '0')).join('');
const sha = async (s) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map((b) => b.toString(16).padStart(2, '0')).join('');
const KODTECKEN = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const nyKod = () => [...crypto.getRandomValues(new Uint8Array(6))].map((b) => KODTECKEN[b % KODTECKEN.length]).join('');

// notistexterna, på mottagarens språk. {0} bolaget, {1} produkten, {2} betyget
const T = {
  lansering: { sv: '{0} lanserade {1} · betyg {2}', en: '{0} launched {1} · rating {2}', es: '{0} lanzó {1} · nota {2}', de: '{0} hat {1} gelauncht · Wertung {2}', fr: '{0} a lancé {1} · note {2}', pl: '{0} wypuścił {1} · ocena {2}', it: '{0} ha lanciato {1} · voto {2}', pt: '{0} lançou {1} · nota {2}', nl: '{0} lanceerde {1} · cijfer {2}', nb: '{0} lanserte {1} · karakter {2}', da: '{0} lancerede {1} · karakter {2}', id: '{0} meluncurkan {1} · nilai {2}', tr: '{0}, {1} çıkardı · puan {2}', vi: '{0} ra mắt {1} · điểm {2}', ar: '{0} أطلقت {1} · التقييم {2}' },
  kompis: { sv: '{0} tävlar nu mot dig!', en: '{0} is now competing with you!', es: '¡{0} ahora compite contigo!', de: '{0} tritt jetzt gegen dich an!', fr: '{0} est maintenant ton rival !', pl: '{0} rywalizuje teraz z tobą!', it: '{0} ora gareggia con te!', pt: '{0} agora compete contigo!', nl: '{0} speelt nu tegen jou!', nb: '{0} konkurrerer nå mot deg!', da: '{0} konkurrerer nu mod dig!', id: '{0} sekarang bersaing denganmu!', tr: '{0} artık seninle yarışıyor!', vi: '{0} đang cạnh tranh với bạn!', ar: '{0} تنافسك الآن!' },
  rubrik: { sv: 'Din rival', en: 'Your rival', es: 'Tu rival', de: 'Dein Rivale', fr: 'Ton rival', pl: 'Twój rywal', it: 'Il tuo rivale', pt: 'O teu rival', nl: 'Je rivaal', nb: 'Din rival', da: 'Din rival', id: 'Rivalmu', tr: 'Rakibin', vi: 'Đối thủ của bạn', ar: 'منافسك' },
};
const fyll = (mall, ...v) => mall.replace(/\{(\d)\}/g, (_, i) => String(v[+i] ?? ''));
const text = (nyckel, sprak, ...v) => fyll(T[nyckel][sprak] || T[nyckel].en, ...v);

// Apples token (ES256-JWT, giltig en timme – ny var 50:e minut)
let jwt = null, jwtT = 0;
const b64u = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
async function apnsJwt(env) {
  const now = Math.floor(Date.now() / 1000);
  if (jwt && now - jwtT < 50 * 60) return jwt;
  const pem = String(env.APNS_KEY || '').replace(/-----[^-]+-----/g, '').replace(/\s+/g, '');
  const der = Uint8Array.from(atob(pem), (c) => c.charCodeAt(0));
  const key = await crypto.subtle.importKey('pkcs8', der, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const enc = (o) => b64u(new TextEncoder().encode(JSON.stringify(o)));
  const huvud = enc({ alg: 'ES256', kid: env.APNS_KEY_ID }), kropp = enc({ iss: env.TEAM_ID, iat: now });
  const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, new TextEncoder().encode(`${huvud}.${kropp}`));
  jwt = `${huvud}.${kropp}.${b64u(sig)}`; jwtT = now;
  return jwt;
}
async function skicka(env, app, token, body, title, extra = {}) {
  if (!env.APNS_KEY) return { status: 0, reason: 'APNS_KEY saknas' };
  const host = env.APNS_HOST || 'https://api.push.apple.com';
  const r = await fetch(`${host}/3/device/${token}`, {
    method: 'POST',
    headers: {
      authorization: `bearer ${await apnsJwt(env)}`, 'apns-topic': APPAR[app].topic, 'apns-push-type': 'alert', 'apns-priority': '10',
      'apns-expiration': String(Math.floor(Date.now() / 1000) + 86400), 'content-type': 'application/json',
    },
    body: JSON.stringify({ aps: { alert: { title, body }, sound: 'default' }, ...extra }),
  });
  if (r.status !== 200) {
    const fel = await r.json().catch(() => ({}));
    if (r.status === 410 || /BadDeviceToken|DeviceTokenNotForTopic|Unregistered/.test(fel.reason || '')) await env.EMP.delete(`tok:${app}:${token}`);
    return { status: r.status, reason: fel.reason || '' };
  }
  return { status: 200 };
}

async function bolagMed(env, b) {
  const bid = ren(b?.bid, 40);
  if (!/^[0-9a-f]{16,40}$/.test(bid)) return null;
  const bo = await env.EMP.get(`bolag:${bid}`, 'json');
  if (!bo || bo.hash !== await sha(String(b?.hemlig || ''))) return null;
  return bo;
}
const offentlig = (bo, hand) => ({ bid: bo.bid, namn: bo.namn, app: bo.app, lage: bo.lage, status: bo.status || {}, t: bo.t, handelser: (hand || []).slice(0, 10) });
async function notisTill(env, bo, nyckel, ...v) {
  if (!bo?.token || !APPAR[bo.app]) return null;
  return skicka(env, bo.app, bo.token, text(nyckel, bo.sprak, ...v), text('rubrik', bo.sprak), { lank: 'kompis' });
}

function kompisSida(kod, app) {
  const a = APPAR[app] || APPAR.telefon, oppna = `${a.schema}://kompis/${kod}`;
  return new Response(`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${a.namn}</title><style>body{font:18px system-ui;background:#0b0e1c;color:#e8ecff;text-align:center;padding:40px 20px}
a{display:inline-block;margin:14px;padding:14px 22px;border-radius:10px;background:#45c864;color:#04140a;text-decoration:none;font-weight:700}
.k{font:700 34px monospace;letter-spacing:4px;color:#f0c040}</style>
<h1>${a.namn}</h1><p>Kompiskod · Friend code</p><p class="k">${kod}</p>
<a href="${oppna}">Öppna spelet · Open the game</a><br><a href="${a.butik}" style="background:#3a8ff0;color:#fff">App Store</a>
<script>setTimeout(function(){location.href=${JSON.stringify(oppna)}},300)</script>`, { headers: { 'content-type': 'text/html; charset=utf-8' } });
}

export default {
  async fetch(req, env) {
    if (req.method === 'OPTIONS') return new Response(null, { headers: CORS });
    const url = new URL(req.url), vag = url.pathname;
    if (req.method === 'GET' && vag === '/') {
      let tel = 0, bol = 0, cursor;
      do { const s = await env.EMP.list({ prefix: 'tok:', cursor }); tel += s.keys.length; cursor = s.list_complete ? null : s.cursor; } while (cursor);
      do { const s = await env.EMP.list({ prefix: 'bolag:', cursor }); bol += s.keys.length; cursor = s.list_complete ? null : s.cursor; } while (cursor);
      return svar({ ok: true, app: 'empire', telefoner: tel, bolag: bol });
    }
    const km = /^\/k\/([A-Z0-9]{6})$/i.exec(vag);
    if (req.method === 'GET' && km) {
      const kod = km[1].toUpperCase(), bid = await env.EMP.get(`kod:${kod}`), bo = bid ? await env.EMP.get(`bolag:${bid}`, 'json') : null;
      return kompisSida(kod, bo?.app);
    }
    if (req.method !== 'POST') return svar({ ok: false, fel: 'okänd väg' }, 404);
    const b = await req.json().catch(() => null);
    if (!b) return svar({ ok: false, fel: 'ingen json' }, 400);
    const app = APPAR[b.app] ? b.app : null;

    if (vag === '/registrera' || vag === '/avregistrera') {
      const token = String(b.token || '');
      if (!TOKEN_RE.test(token) || !app) return svar({ ok: false, fel: 'fel pushkod' }, 400);
      if (vag === '/avregistrera') { await env.EMP.delete(`tok:${app}:${token}`); return svar({ ok: true }); }
      await env.EMP.put(`tok:${app}:${token}`, '', { metadata: { sprak: SPRAK.includes(b.sprak) ? b.sprak : 'en', t: new Date().toISOString().slice(0, 16) } });
      return svar({ ok: true });
    }

    if (vag === '/bolag') {
      if (!app) return svar({ ok: false, fel: 'fel app' }, 400);
      const token = TOKEN_RE.test(String(b.token || '')) ? String(b.token) : null;
      let bo = b.bid ? await bolagMed(env, b) : null, hemlig = null;
      if (!bo) {
        hemlig = hex(16);
        let kod = nyKod(); for (let i = 0; i < 5 && await env.EMP.get(`kod:${kod}`); i++) kod = nyKod();
        bo = { bid: hex(10), hash: await sha(hemlig), kod, kompisar: [], skapad: new Date().toISOString().slice(0, 16) };
        await env.EMP.put(`kod:${kod}`, bo.bid);
      }
      Object.assign(bo, { namn: ren(b.namn, 24) || 'BOLAG', app, lage: ren(b.lage, 10), sprak: SPRAK.includes(b.sprak) ? b.sprak : 'en', t: new Date().toISOString().slice(0, 16) });
      if (token) bo.token = token;
      await env.EMP.put(`bolag:${bo.bid}`, JSON.stringify(bo));
      return svar({ ok: true, bid: bo.bid, hemlig: hemlig || undefined, kod: bo.kod });
    }

    const bo = await bolagMed(env, b);
    if (!bo && vag !== '/skicka') return svar({ ok: false, fel: 'okänt bolag' }, 403);

    if (vag === '/bjud') {
      const kod = ren(b.kod, 6).toUpperCase(), bid = await env.EMP.get(`kod:${kod}`);
      if (!bid) return svar({ ok: false, fel: 'kod' }, 404);
      if (bid === bo.bid) return svar({ ok: false, fel: 'egen' }, 400);
      const ann = await env.EMP.get(`bolag:${bid}`, 'json');
      if (!ann) return svar({ ok: false, fel: 'kod' }, 404);
      if ((bo.kompisar || []).length >= 20 || (ann.kompisar || []).length >= 20) return svar({ ok: false, fel: 'fullt' }, 400);
      const ny = !bo.kompisar.includes(bid);
      bo.kompisar = [...new Set([...(bo.kompisar || []), bid])]; ann.kompisar = [...new Set([...(ann.kompisar || []), bo.bid])];
      await env.EMP.put(`bolag:${bo.bid}`, JSON.stringify(bo)); await env.EMP.put(`bolag:${bid}`, JSON.stringify(ann));
      if (ny) await notisTill(env, ann, 'kompis', bo.namn);
      return svar({ ok: true, kompis: offentlig(ann, await env.EMP.get(`hand:${bid}`, 'json')) });
    }
    if (vag === '/status') {
      const s = b.status || {};
      bo.status = { ar: tal(s.ar, 1970, 2100), kassa: tal(s.kassa, -1e13, 1e13), rykte: tal(s.rykte, 0, 10), salda: tal(s.salda, 0, 1e12), basta: tal(s.basta, 0, 10), produkter: tal(s.produkter, 0, 10000), hk: !!s.hk };
      bo.t = new Date().toISOString().slice(0, 16);
      await env.EMP.put(`bolag:${bo.bid}`, JSON.stringify(bo));
      return svar({ ok: true });
    }
    if (vag === '/handelse') {
      const h = { t: new Date().toISOString().slice(0, 16), typ: ren(b.typ, 12) || 'lansering', namn: ren(b.namn, 24), betyg: tal(b.betyg, 0, 10), pris: tal(b.pris, 0, 1e9), ar: tal(b.ar, 1970, 2100) };
      const lista = [h, ...((await env.EMP.get(`hand:${bo.bid}`, 'json')) || [])].slice(0, 20);
      await env.EMP.put(`hand:${bo.bid}`, JSON.stringify(lista));
      // kompisarna får en notis (högst en per kompis och lansering)
      for (const id of (bo.kompisar || []).slice(0, 20)) {
        const k = await env.EMP.get(`bolag:${id}`, 'json');
        if (k && h.typ === 'lansering') await notisTill(env, k, 'lansering', bo.namn, h.namn, h.betyg.toFixed(1).replace('.', ','));
      }
      return svar({ ok: true });
    }
    if (vag === '/kompisar') {
      const ut = [];
      for (const id of (bo.kompisar || []).slice(0, 20)) {
        const k = await env.EMP.get(`bolag:${id}`, 'json');
        if (k) ut.push(offentlig(k, await env.EMP.get(`hand:${id}`, 'json')));
      }
      return svar({ ok: true, kod: bo.kod, kompisar: ut });
    }
    if (vag === '/ta-bort') {
      const id = ren(b.kompis, 40);
      bo.kompisar = (bo.kompisar || []).filter((x) => x !== id);
      await env.EMP.put(`bolag:${bo.bid}`, JSON.stringify(bo));
      const k = await env.EMP.get(`bolag:${id}`, 'json');
      if (k) { k.kompisar = (k.kompisar || []).filter((x) => x !== bo.bid); await env.EMP.put(`bolag:${id}`, JSON.stringify(k)); }
      return svar({ ok: true });
    }
    if (vag === '/skicka') {
      if (!env.ADMIN_HEMLIG || b.hemlig !== env.ADMIN_HEMLIG) return svar({ ok: false, fel: 'nej' }, 403);
      const texter = b.texter || {}, titlar = b.titlar || {};
      let ok = 0, fel = 0, cursor;
      do {
        const s = await env.EMP.list({ prefix: app ? `tok:${app}:` : 'tok:', cursor });
        for (const k of s.keys) {
          const [, a, token] = k.name.split(':'), sp = k.metadata?.sprak || 'en';
          const sedan = k.metadata?.t ? (Date.now() - Date.parse(k.metadata.t + ':00Z')) / 864e5 : 9999;
          if (b.inaktivDagar && sedan < +b.inaktivDagar) continue;
          if (b.aktivDagar && sedan >= +b.aktivDagar) continue;
          const body = texter[sp] || texter.en || texter.sv; if (!body || !APPAR[a]) continue;
          const r = await skicka(env, a, token, body, titlar[sp] || titlar.en || APPAR[a].namn, b.lank ? { lank: ren(b.lank, 20) } : {});
          if (r.status === 200) ok++; else fel++;
        }
        cursor = s.list_complete ? null : s.cursor;
      } while (cursor);
      return svar({ ok: true, skickade: ok, fel });
    }
    return svar({ ok: false, fel: 'okänd väg' }, 404);
  },
};
