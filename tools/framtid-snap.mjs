// 🚀 Kapitel 2 (0.21.0): skärmbilder av framtidens innehåll – kontoret på HK med husdjuren, gåvornas framtidsytor och
// designerns ytor – för App Store-händelsen (app/tools/event-bilder-framtid.mjs) och BESLUT.md.
//   node tools/framtid-snap.mjs [--lang en] [--bara kontor,gavor,design]  → tools/out/framtid-<vy>[-<lang>].png
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2), opt = (n, d) => { const i = args.indexOf('--' + n); return i >= 0 ? args[i + 1] : d; };
const lang = opt('lang', ''), bara = opt('bara', 'kontor,gavor,design').split(',');
const upp = `nyttTestspel(); const G = A.G; const bas = await import('/js/sim/bas.js'), F = await import('/js/data/framtid.js');
  G.dag = bas.dagForAr(2032) + 40; G.bolag.kassa = 4e9; G.bolag.lanseringar = 30; G.bolag.totaltSalda = 25e6; G.bolag.enhetstyper = ['telefon', 'platta', 'klocka'];
  G.mal.klara = Array.from({ length: 34 }, (_, i) => i + 1);
  for (const k of ['litet', 'vaning', 'studio', 'hk']) kont.flytta(G, k);
  const bord = ['kontorsbord', 'trabord', 'glasbord', 'chefsbord'], dator = ['platt', 'dubbel', 'crt', 'station'], stol = ['kontorsstol', 'ergostol', 'gamingstol', 'pall'];
  for (let i = 0; i < G.kontor.bord.length; i++) { kont.placera(G, { typ: 'bord', i }, bord[i % 4]); kont.placera(G, { typ: 'bord', i }, dator[i % 4]); kont.placera(G, { typ: 'bord', i }, stol[i % 4]); }
  while (pers.ledigaBord(G).length) { if (!G.kandidater.length) pers.omrull(G); pers.anstall(G, G.kandidater[0].id); }
  const golv = ['holokatt', 'krukvaxt', 'robothund', 'soffa', 'akvarium', 'palm', 'kontorshund', 'arkad', 'kontorskatt', 'kaffe', 'biljard', 'hogvaxt', 'serverrack', 'golvlampa'];
  const fel = []; G.kontor.golv.forEach((x, i) => { const r = kont.placera(G, { typ: 'golv', i }, golv[i % golv.length]); if (r && r !== true && typeof r === 'string') fel.push(golv[i % golv.length] + ':' + r); });
  G.kontor.vagg.forEach((x, i) => kont.placera(G, { typ: 'vagg', i }, ['whiteboard', 'tavla', 'neonskylt'][i % 3]));
  for (const y of F.FRAMTIDSYTOR) if (!G.legendariska.includes(y.id)) G.legendariska.push(y.id);
  G.legendariska.push(F.PRISMA.id); G.flaggor.samlarpris = true;
  G.ko = []; G.installningar.autopaus = true;`;
const VY = {
  kontor: `${upp} A.go('kontor'); return { golv: G.kontor.golv.map((g) => g?.id || g?.typ || g).slice(0, 14), fel };`,
  gavor: `${upp} A.go('gavor'); return 'ok';`,
  design: `${upp} forstaTelefonen?.(); A.go('design'); return 'ok';`,
};
for (const v of bara) {
  const namn = `framtid-${v}${lang ? '-' + lang : ''}`;
  const ut = execFileSync(process.execPath, [path.join(root, 'tools', 'snap.mjs'), namn, VY[v], ...(lang ? ['--lang', lang] : []), '--vanta', '1500'], { encoding: 'utf8' });
  const j = JSON.parse(ut.slice(0, ut.lastIndexOf('}') + 1));
  console.log(v, j.fel.length ? 'FEL: ' + j.fel.join(' | ') : 'ok', JSON.stringify(j.resultat?.v ?? j.resultat), '→ tools/out/' + namn + '.png');
}
