// De första App Store-bilderna för Smartphone Empire (2026-12-07, steg 2: «det som avgör i sökträffen är ikonen, namnet,
// undertiteln och de tre första bilderna»): STÅENDE bilder med en stor kort rubrik i spelets pixeltypsnitt och två riktiga
// spelbilder (liggande, från app/tools/skarmbilder.mjs) staplade under. Alla bilder i ett set har samma format, så alla
// nio gamla spelbilder finns med, två och två (startskärmen utelämnas).
//   iphone 6,3" stående 1206×2622 · ipad 13" stående 2064×2752
//   node app/tools/ramar.mjs [--kalla <app/store/skarmbilder>] [--sprak sv,en,…]
//     → app/store/ramar/<språk>/iphone-<n>-<id>.png och ipad-<n>-<id>.png (svenskan i roten, som skarmbilder/)
// asc-app.mjs bilder laddar upp dem (telefonappens bilder läses ur app/store/ramar). Rubrikerna ritas med spelets eget
// typsnitt (js/core/floor-pix.js, BIG 5×7, arabiskan formas med Kufi) i skala 1 och förstoras i hela pixlar.
import { createRequire } from 'node:module';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ROOT = path.resolve(APP, '..');
const args = process.argv.slice(2);
const opt = (n, d) => { const i = args.indexOf('--' + n); return i >= 0 ? args[i + 1] : d; };
const KALLA = path.resolve(opt('kalla', path.join(APP, 'store', 'skarmbilder')));
const UT = path.join(APP, 'store', 'ramar');

// [rubrik, bild överst, bild under] – bildernas id som i skarmbilder.mjs (SCENER_TELEFON)
const PAR = [['design-2020', 'design'], ['show', 'lansering'], ['kontor', 'telefoner'], ['forskning', 'bolaget']];
// rubrikerna per mapp (spelets språk; br = pt-BR, mx = es-MX – de använder pt- och es-bilderna)
const RUBRIKER = {
  sv: ['DESIGNA DIN DRÖMMOBIL', 'LANSERA DEN PÅ SCENEN', 'FRÅN GARAGE TILL HUVUDKONTOR', 'FORSKA FRAM FRAMTIDEN'],
  en: ['DESIGN YOUR DREAM PHONE', 'LAUNCH IT ON STAGE', 'FROM GARAGE TO HEADQUARTERS', 'INVENT THE FUTURE'],
  es: ['DISEÑA TU MÓVIL SOÑADO', 'PRESÉNTALO EN EL ESCENARIO', 'DEL GARAJE A LA SEDE CENTRAL', 'INVENTA EL FUTURO'],
  mx: ['DISEÑA TU CELULAR SOÑADO', 'PRESÉNTALO EN EL ESCENARIO', 'DEL GARAJE A LA SEDE CENTRAL', 'INVENTA EL FUTURO'],
  de: ['BAU DEIN TRAUMHANDY', 'STELL ES AUF DER BÜHNE VOR', 'VON DER GARAGE ZUR ZENTRALE', 'ERFINDE DIE ZUKUNFT'],
  fr: ['CRÉE LE MOBILE DE TES RÊVES', 'LANCE-LE SUR SCÈNE', 'DU GARAGE AU SIÈGE SOCIAL', 'INVENTE LE FUTUR'],
  pl: ['ZAPROJEKTUJ WYMARZONY TELEFON', 'POKAŻ GO NA SCENIE', 'Z GARAŻU DO CENTRALI', 'WYNAJDŹ PRZYSZŁOŚĆ'],
  it: ['PROGETTA IL TELEFONO DEI SOGNI', 'LANCIALO SUL PALCO', 'DAL GARAGE ALLA SEDE CENTRALE', 'INVENTA IL FUTURO'],
  pt: ['CRIA O TELEMÓVEL DE SONHO', 'LANÇA-O EM PALCO', 'DA GARAGEM À SEDE', 'INVENTA O FUTURO'],
  br: ['CRIE O CELULAR DOS SONHOS', 'LANCE NO PALCO', 'DA GARAGEM À SEDE', 'INVENTE O FUTURO'],
  nl: ['ONTWERP JE DROOMTELEFOON', 'LANCEER HEM OP HET PODIUM', 'VAN GARAGE NAAR HOOFDKANTOOR', 'VIND DE TOEKOMST UIT'],
  nb: ['DESIGN DRØMMEMOBILEN', 'LANSER DEN PÅ SCENEN', 'FRA GARASJE TIL HOVEDKONTOR', 'FINN OPP FREMTIDEN'],
  da: ['DESIGN DIN DRØMMEMOBIL', 'LANCER DEN PÅ SCENEN', 'FRA GARAGE TIL HOVEDKONTOR', 'OPFIND FREMTIDEN'],
  id: ['RANCANG PONSEL IMPIANMU', 'LUNCURKAN DI PANGGUNG', 'DARI GARASI KE KANTOR PUSAT', 'CIPTAKAN MASA DEPAN'],
  tr: ['HAYALİNDEKİ TELEFONU TASARLA', 'SAHNEDE TANIT', 'GARAJDAN GENEL MERKEZE', 'GELECEĞİ İCAT ET'],
  vi: ['THIẾT KẾ ĐIỆN THOẠI MƠ ƯỚC', 'RA MẮT TRÊN SÂN KHẤU', 'TỪ GARA ĐẾN TRỤ SỞ CHÍNH', 'PHÁT MINH TƯƠNG LAI'],
  ar: ['صمّم هاتف أحلامك', 'أطلقه على المسرح', 'من المرآب إلى المقر الرئيسي', 'اخترع المستقبل'],
};
const BILDMAPP = { sv: '', br: 'pt', mx: 'es' };   // annars samma namn som spelspråket
const ENHETER = {
  iphone: { W: 1206, H: 2622, bild: [2622, 1206], spel: [296, 0, 2030, 1206], sida: 48, glapp: 56, botten: 120, maxK: 16, ikon: 240 },
  ipad: { W: 2064, H: 2752, bild: [2752, 2064], spel: [0, 215, 2752, 1634], sida: 290, glapp: 60, botten: 90, maxK: 15, ikon: 170 },
};
const valda = opt('sprak', '') ? opt('sprak', '').split(',') : Object.keys(RUBRIKER);

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.otf': 'font/otf', '.woff2': 'font/woff2', '.png': 'image/png' };
const srv = http.createServer((req, res) => {
  const u = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (u === '/__ram.html') { res.writeHead(200, { 'content-type': 'text/html' }); return res.end('<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="/css/style.css"><body></body>'); }
  const p = u.startsWith('/__bild/') ? path.join(KALLA, u.slice(8)) : u.startsWith('/__ikon') ? path.join(APP, 'variant', 'telefon', 'AppIcon.png') : path.join(ROOT, u);
  if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': MIME[path.extname(p)] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(res);
});
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const bas = `http://127.0.0.1:${srv.address().port}`;
const { chromium } = createRequire('D:/Qisy/QISYFrontend/QISYFrontend-1/package.json')('playwright');
const browser = await (await import("../../tools/webblasare.mjs")).starta(chromium);
const page = await browser.newPage();
page.on('pageerror', (e) => console.log('sidfel:', e.message));
await page.goto(`${bas}/__ram.html`);
await page.evaluate(async () => { await document.fonts.load('500 12px "Noto Kufi Arabic"', 'ب'); });

let antal = 0;
for (const sprak of valda) {
  const mapp = BILDMAPP[sprak] ?? sprak;
  const dir = path.join(UT, ...(sprak === 'sv' ? [] : [sprak]));
  fs.mkdirSync(dir, { recursive: true });
  for (const [enhet, E] of Object.entries(ENHETER)) {
    for (let i = 0; i < PAR.length; i++) {
      const [a, b] = PAR[i];
      const filer = [a, b].map((id) => {
        const n = { 'design': 2, 'show': 3, 'kontor': 4, 'telefoner': 5, 'design-2020': 6, 'forskning': 7, 'lansering': 8, 'bolaget': 9 }[id];
        const f = path.join(mapp, `${enhet}-${n}-${id}.png`);
        if (!fs.existsSync(path.join(KALLA, f))) throw new Error(`saknas: ${path.join(KALLA, f)}`);
        return '/__bild/' + f.replace(/\\/g, '/');
      });
      const url = await page.evaluate(async ({ E, rubrik, filer, rtl, namn }) => {
        const FP = await import('/js/core/floor-pix.js');
        const ladda = (u) => new Promise((ok, fel) => { const im = new Image(); im.onload = () => ok(im); im.onerror = fel; im.src = u; });
        const [b1, b2, ikon] = await Promise.all([...filer.map(ladda), ladda('/__ikon')]);
        const c = document.createElement('canvas'); c.width = E.W; c.height = E.H;
        const x = c.getContext('2d');
        // bakgrund: natthimmel i stora pixlar (ditherad övergång), stjärnor och en neonlinje – som spelets startskärm
        const P = 12, BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
        const mix = (a, b, t) => a.map((v, k) => Math.round(v + (b[k] - v) * t));
        for (let py = 0; py < E.H; py += P) for (let px = 0; px < E.W; px += P) {
          const t = py / E.H, by = (BAY[(((py / P) & 3) << 2) | ((px / P) & 3)] + 0.5) / 16;
          const steg = Math.min(4, Math.floor(t * 4 + by * 0.9));
          const f = [[11, 14, 28], [16, 18, 44], [22, 18, 56], [26, 18, 56], [16, 14, 40]][steg];
          x.fillStyle = `rgb(${f})`; x.fillRect(px, py, P, P);
        }
        let s = 7;
        const slump = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
        for (let n = 0; n < 70; n++) { const sx = Math.floor(slump() * E.W / P) * P, sy = Math.floor(slump() * E.H * 0.45 / P) * P; x.fillStyle = slump() > 0.7 ? '#ffffff' : '#6a7aa8'; x.fillRect(sx, sy, P / 2, P / 2); }
        // spelbilderna: spelets yta (utan svarta band), nedskalade mjukt, med pixelram och skugga
        const bw = E.W - 2 * E.sida, bh = Math.round(bw * E.spel[3] / E.spel[2]);
        const y2 = E.H - E.botten - bh, y1 = y2 - E.glapp - bh;
        const rita = (im, y) => {
          x.fillStyle = '#05060f'; x.fillRect(E.sida + 18, y + 18, bw, bh);
          x.fillStyle = '#e8e3d6'; x.fillRect(E.sida - 9, y - 9, bw + 18, bh + 18);
          x.fillStyle = '#2f3a62'; x.fillRect(E.sida - 3, y - 3, bw + 6, bh + 6);
          x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high';
          x.drawImage(im, E.spel[0], E.spel[1], E.spel[2], E.spel[3], E.sida, y, bw, bh);
        };
        // neonbåge bakom bilderna
        x.fillStyle = '#ff40c8'; x.fillRect(0, y1 - 60, E.W, 6); x.fillStyle = '#4ff0ff'; x.fillRect(0, y1 - 48, E.W, 6);
        rita(b1, y1); rita(b2, y2);
        // överst: ikonen och namnet (litet), sedan rubriken så stor som får plats
        const ik = E.ikon, iy = Math.round(E.H * 0.035);
        x.fillStyle = '#05060f'; x.fillRect(Math.round(E.W / 2 - ik / 2) + 12, iy + 12, ik, ik);
        x.imageSmoothingEnabled = true; x.drawImage(ikon, Math.round(E.W / 2 - ik / 2), iy, ik, ik);
        const textBild = (str, farg) => {
          const w = Math.max(1, FP.textW(FP.BIG, str, 1)), h = FP.BIG.h + 18;
          const t = document.createElement('canvas'); t.width = w; t.height = h; const tx = t.getContext('2d'); tx.fillStyle = farg;
          let topp = h; FP.eachTextPixel(FP.BIG, str, 0, 8, 1, (px, py) => { tx.fillRect(px, py, 1, 1); if (py < topp) topp = py; });
          t.upp = Math.max(0, 8 - topp);   // rader ovanför versalhöjden (vietnamesiskans accenter, arabiskan)
          return t;
        };
        // appens namn under ikonen (litet, vitt)
        const NK = Math.max(4, Math.round(E.W / 260)), nb = textBild(namn, '#f1ebe0');
        x.imageSmoothingEnabled = false;
        x.drawImage(nb, Math.round(E.W / 2 - nb.width * NK / 2), iy + ik + 40 - 8 * NK, nb.width * NK, nb.height * NK);
        const ytaY = iy + ik + 40 + 14 * NK, ytaH = y1 - 70 - ytaY, maxW = E.W - 2 * Math.max(40, E.sida * 0.6);
        // radbryt på ord: största skala där raderna ryms (högst tre rader, gärna två)
        const ord = rubrik.split(' ');
        let bast = null;
        for (let K = E.maxK; K >= 6 && !bast; K--) {
          for (const maxRader of [1, 2, 3]) {
            const rader = []; let rad = '';
            for (const o of ord) { const prov = rad ? rad + ' ' + o : o; if (FP.textW(FP.BIG, prov, 1) * K > maxW && rad) { rader.push(rad); rad = o; } else rad = prov; }
            rader.push(rad);
            const radH = (FP.BIG.h + (rtl ? 11 : 6)) * K;
            const upp = textBild(rader[0], '#fff').upp * K;
            if (rader.length <= maxRader && rader.every((r) => FP.textW(FP.BIG, r, 1) * K <= maxW) && rader.length * radH + upp <= ytaH) { bast = { K, rader, radH, upp }; break; }
          }
        }
        if (!bast) return { fel: 'rubriken ryms inte: ' + rubrik };
        const { K, rader, radH, upp } = bast;
        let ty = Math.round(ytaY + upp + (ytaH - rader.length * radH - upp) / 2);
        x.imageSmoothingEnabled = false;
        for (const r of rader) {
          const guld = textBild(r, '#ffd23f'), skugga = textBild(r, '#8a2a6a');
          const w = guld.width * K, tx0 = Math.round(E.W / 2 - w / 2);
          x.drawImage(skugga, tx0 + K, ty - 8 * K + K, w, guld.height * K);
          x.drawImage(guld, tx0, ty - 8 * K, w, guld.height * K);
          ty += radH;
        }
        return { url: c.toDataURL('image/png'), K, rader: rader.length };
      }, { E, rubrik: RUBRIKER[sprak][i], filer, rtl: sprak === 'ar', namn: sprak === 'sv' ? 'MOBILFABRIKEN' : 'SMARTPHONE EMPIRE' });
      if (url.fel) throw new Error(`${sprak} ${enhet} ${i + 1}: ${url.fel}`);
      const fil = path.join(dir, `${enhet}-${i + 1}-${a}.png`);
      fs.writeFileSync(fil, Buffer.from(url.url.split(',')[1], 'base64'));
      antal++;
      console.log(`✓ ${sprak} ${enhet} ${i + 1}: K ${url.K}, ${url.rader} rad${url.rader > 1 ? 'er' : ''} → ${path.relative(ROOT, fil)}`);
    }
  }
}
await browser.close(); srv.close();
console.log(`✓ ${antal} bilder i ${path.relative(ROOT, UT)}`);
