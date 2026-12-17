// Mäter konsolspelets ljudmix i spelet självt (17 dec): spelar in WebAudio-utgången i webbläsaren (allt som kopplas till
// destinationen går också till en MediaRecorder) och mäter ljudstyrkan (LUFS, ffmpeg ebur128) för
//   syntmusiken (1982 och 1995) · varje miljöslinga ensam · en minut med musik + slinga + en effekt var 2,5:e s.
// Syntmusiken i Console Empire är ingen fil, så tools/ljudmix.py kan inte mäta den.
//   node tools/miljo-konsol-mix.mjs   → tabell + tools/out/konsol-minut.webm
import { createRequire } from 'node:module';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BIB = process.env.LJUDBIBLIOTEK || 'D:/GamesProjects/ljudbibliotek';
const APPS = JSON.parse(fs.readFileSync(path.join(root, 'app', 'app-slingor.json'), 'utf8')).konsol;
const MIME = { '.m4a': 'audio/mp4', '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.otf': 'font/otf', '.json': 'application/json', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const srv = http.createServer((req, res) => {
  const u = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  const n = u.startsWith('/audio/miljo/') && path.basename(u, '.m4a');
  if (n && APPS[n]) { res.writeHead(200, { 'content-type': 'audio/mp4' }); return fs.createReadStream(path.join(BIB, APPS[n], n + '.m4a')).pipe(res); }
  const p = path.join(root, u.replace(/^\/$/, '/index.html'));
  if (!p.startsWith(root) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': MIME[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(res);
});
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const { chromium } = createRequire('D:/Qisy/QISYFrontend/QISYFrontend-1/package.json')('playwright');
const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 1152, height: 648 } });
await p.addInitScript(() => {
  const orig = AudioNode.prototype.connect;
  AudioNode.prototype.connect = function (dst, ...r) {
    const res = orig.call(this, dst, ...r);
    if (dst instanceof AudioDestinationNode) { const c = this.context; if (!c.__rec) c.__rec = c.createMediaStreamDestination(); orig.call(this, c.__rec, ...r); }
    return res;
  };
  window.__spelaIn = async (ms, effekter = false) => {
    const ac = (await import('/js/core/ljud.js')).hamtaAc();
    const rec = new MediaRecorder(ac.__rec.stream, { mimeType: 'audio/webm;codecs=opus', audioBitsPerSecond: 256000 }), delar = [];
    rec.ondataavailable = (e) => delar.push(e.data);
    const klar = new Promise((ok) => { rec.onstop = ok; });
    rec.start();
    let tid = null;
    if (effekter) {
      const l = await import('/js/core/ljud.js'), namn = ['klick', 'mynt', 'klar', 'kaching', 'pip', 'mal', 'forskning', 'knack', 'jingel', 'nytt', 'flytt', 'butik'];
      let i = 0; tid = setInterval(() => l.spela(namn[i++ % namn.length]), 2500);
    }
    await new Promise((ok) => setTimeout(ok, ms));
    clearInterval(tid); rec.stop(); await klar;
    const blob = new Blob(delar, { type: 'audio/webm' });
    return await new Promise((ok) => { const f = new FileReader(); f.onload = () => ok(String(f.result).split(',')[1]); f.readAsDataURL(blob); });
  };
});
await p.goto(`http://127.0.0.1:${srv.address().port}/index.html?appljud`);
await p.waitForFunction(() => window.__A && window.__A.scen, null, { timeout: 30000 });
await p.mouse.click(5, 5);
await p.evaluate(async () => {
  const sim = await import('/js/sim/spel.js'), pers = await import('/js/sim/personal.js');
  const G = sim.nyttSpel({ namn: 'M AB', seed: 4, lage: 'konsol' }); pers.startKandidater(G); G.handledning.av = true; G.fart = 0;
  window.__A.G = G; window.__A.go('kontor');
});
const ut = path.join(root, 'tools', 'out'); fs.mkdirSync(ut, { recursive: true });
const FF = 'ffmpeg';
function matLufs(fil) {
  const r = spawnSync(FF, ['-hide_banner', '-nostats', '-i', fil, '-af', 'ebur128=peak=true', '-f', 'null', '-'], { encoding: 'utf8' }).stderr;
  const tail = r.slice(r.lastIndexOf('Summary:'));
  const g = (k) => parseFloat((tail.match(new RegExp(k + ':\\s*(-?[\\d.]+)')) || [])[1]);
  const M = [...r.matchAll(/ M:\s*(-?[\d.]+)/g)].map((m) => parseFloat(m[1])).filter((x) => x > -70);
  return { I: g('I'), Mmax: M.length ? Math.max(...M) : NaN, topp: g('Peak') };
}
const steg = async (namn, ms, forbered, effekter = false) => {
  await p.evaluate(forbered);
  await p.waitForTimeout(2500);   // övergången klar
  const b64 = await p.evaluate(([ms, e]) => window.__spelaIn(ms, e), [ms, effekter]);
  const fil = path.join(ut, `konsol-${namn}.webm`); fs.writeFileSync(fil, Buffer.from(b64, 'base64'));
  const r = matLufs(fil); console.log(`${namn.padEnd(22)} I ${r.I.toFixed(1).padStart(6)} LUFS   M max ${r.Mmax.toFixed(1).padStart(6)}   topp ${r.topp.toFixed(1)} dBFS`);
  return r;
};
const imp = "const mj = await import('/js/core/miljo.js'), mu = await import('/js/core/musik.js');";
const R = {};
R.musik1982 = await steg('musik-1982-kontor', 16000, new Function(`return (async () => { ${imp} mj.sattMiljo(false); mu.sattMusik(true); })()`));
R.musik1995 = await steg('musik-1995-kontor', 16000, new Function(`return (async () => { ${imp} window.__A.G.dag = 4800; })()`));
R.tangentbord = await steg('garage-tangentbord', 20000, new Function(`return (async () => { ${imp} window.__A.G.dag = 0; mu.sattMusik(false); mj.sattMiljo(true); })()`));
R.brum = await steg('garage-tangentbord+brum', 20000, new Function(`return (async () => { const G = window.__A.G; G.projekt.push({ id: 'x', status: 'bygger', design: { linje: 'konsol' }, fas: 'hardvara', dagar: 99, dagNu: 0, kvalitet: 0, kvalMal: 1, buggar: 0 }); window.__A.go('bolaget'); })()`));
R.smaverkstad = await steg('design-smaverkstad', 20000, new Function(`return (async () => { const G = window.__A.G; G.projekt = G.projekt.filter((x) => x.id !== 'x'); window.__A.go('design'); })()`));
R.datorer = await steg('litet-datorer', 20000, new Function(`return (async () => { const G = window.__A.G; G.kontor.niva = 'litet'; window.__A.go('bolaget'); })()`));
R.minut = await steg('minut-garage+musik+effekter', 60000, new Function(`return (async () => { ${imp} mu.sattMusik(true); window.__A.G.kontor.niva = 'garage'; })()`), true);
await b.close(); srv.close();
const ref = -26.9;   // typisk effekt (median av högsta momentana, tools/ljudmix.py)
console.log(`\nEffekterna: typisk effekt ${ref} LUFS (tools/ljudmix.py)`);
for (const k of ['musik1982', 'musik1995', 'tangentbord', 'brum', 'smaverkstad', 'datorer']) console.log(`  ${k.padEnd(12)} ${(ref - R[k].I).toFixed(1)} dB under en typisk effekt`);
console.log(`  slingorna under syntmusiken 1982: tangentbord ${(R.musik1982.I - R.tangentbord.I).toFixed(1)} dB, datorer ${(R.musik1982.I - R.datorer.I).toFixed(1)} dB, småverkstad ${(R.musik1982.I - R.smaverkstad.I).toFixed(1)} dB`);
fs.writeFileSync(path.join(ut, 'konsol-mix.json'), JSON.stringify(R, null, 1));
