// Konsoler i 3D, grupp A. Samma format som KONSOLFORMER i ../konsol-gl.js. Verktygen finns i ../gl-verktyg.js.
// Alla fyra är egna, påhittade industridesigner (olika tillverkare, olika material) – ingen bygger på en riktig maskin.
import { $t } from '../../core/i18n.js';
import * as V from '../gl-verktyg.js';
import { KONSOL } from '../konsoller.js';

const { TH, mat, glans, lyser, skugg, platta, staende, kloss, rund, kabel, glimtEtikett, kropp, klamp01, roundedRect } = V;
const metall = (c = 0xd4d4da, o = {}) => mat(c, { metalness: 1, roughness: 0.28, clearcoat: 0.4, ...o });
// canvas → textur (text, etiketter, galler)
function duk(w, h, rita) {
  const T = TH(), c = document.createElement('canvas'); c.width = w; c.height = h; rita(c.getContext('2d'), w, h);
  const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 4; return tx;
}
// dekal: platt bild på en yta. Liggande (uppåt, läses framifrån) eller stående (mot +z).
function dekal(g, tex, w, h, x, y, z, liggande = true, o = {}) {
  const T = TH(), me = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.5, metalness: 0, ...o }));
  if (liggande) me.rotation.x = -Math.PI / 2; me.position.set(x, y, z); g.add(me); return me;
}
// text på genomskinlig botten; sp = bokstavsmellanrum i px
const textDuk = (w, h, rader) => duk(w, h, (x) => { for (const [s, px, py, font, farg, just = 'left', sp = 0] of rader) { x.font = font; x.fillStyle = farg; x.textAlign = just; x.textBaseline = 'middle'; x.letterSpacing = `${sp}px`; x.fillText(s, px, py); } });
// sidoprofil (y uppåt, s.x = framåt) som dras ut i bredd W längs x – som brödlådan i ../konsol-gl.js
function profil(punkter, W, m, bev = 0.03) {
  const T = TH(), s = new T.Shape(); s.moveTo(...punkter[0]); for (const p of punkter.slice(1)) s.lineTo(...p); s.closePath();
  const geo = new T.ExtrudeGeometry(s, { depth: W - 2 * bev, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelOffset: -bev, bevelSegments: 3, curveSegments: 8 });   // fasen inåt: ytterkanten = profilen
  geo.translate(0, 0, -(W - 2 * bev) / 2); geo.computeVertexNormals();
  const me = skugg(new T.Mesh(geo, m)); me.rotation.y = -Math.PI / 2; return me;
}
// liggande platt form (THREE.Shape sedd uppifrån, formens y = −z) med botten på y
function form(g, s, hojd, m, y = 0, bev = 0.04, seg = 4) {
  const T = TH(), geo = new T.ExtrudeGeometry(s, { depth: Math.max(0.001, hojd - 2 * bev), bevelEnabled: bev > 0, bevelThickness: bev, bevelSize: bev, bevelOffset: -bev, bevelSegments: seg, curveSegments: 48 });
  geo.computeVertexNormals();
  const me = skugg(new T.Mesh(geo, m)); me.rotation.x = -Math.PI / 2; me.position.y = y + bev; g.add(me); return me;
}
// spelkassett: stående låda med etikett mot +z. etikett = glimt-id (spelbild) eller en egen textur
function kassett(g, w, h, d, farg, etikett, etikettH, ram = null) {
  const T = TH(), k = new T.Group(); g.add(k);
  staende(k, w, h, d, mat(farg, { roughness: 0.6 }), 0, 0, 0, 0.03, 0.01);
  const ew = w * 0.84, eh = etikettH;
  if (ram) dekal(k, ram, ew + 0.04, eh + 0.04, 0, h - eh / 2 - 0.08, d / 2 + 0.002, false);
  const map = typeof etikett === 'string' ? glimtEtikett(etikett) : etikett;
  const e = new T.Mesh(new T.PlaneGeometry(ew, eh * (ram ? 0.62 : 1)), new T.MeshStandardMaterial({ map, roughness: 0.5 }));
  e.position.set(0, h - eh / 2 - 0.08 - (ram ? eh * 0.12 : 0), d / 2 + 0.004); k.add(e);
  return k;
}
// nio-stifts handkontrollsport: trapets i silverram
function port(g, x, y, z, framat = true) {
  const s = framat ? 1 : -1;
  kloss(g, 0.3, 0.14, 0.03, mat(0x0c0c0e), x, y, z); kloss(g, 0.34, 0.03, 0.035, metall(), x, y + 0.085, z); kloss(g, 0.3, 0.03, 0.035, metall(), x, y - 0.085, z);
  for (let i = 0; i < 5; i++) rund(g, 0.012, 0.02, metall(0xc8a040), x - 0.1 + i * 0.05, y + 0.03, z + s * 0.012, 8).rotation.x = Math.PI / 2;
}
// prickat högtalargaller/ventilation som textur
const galler = (kol, rad, farg, r = 4.5) => duk(kol * 16, rad * 16, (x) => { x.fillStyle = farg; for (let i = 0; i < kol; i++) for (let j = 0; j < rad; j++) { x.beginPath(); x.arc(8 + i * 16, 8 + j * 16, r, 0, Math.PI * 2); x.fill(); } });

// egna målade etikettmotiv för kassetterna (inga spelbilder): rymd (1977), borg (1982), solväg (1990)
function malning(motiv) {
  return duk(256, 160, (x, w, h) => {
    const grad = (stopp, y0 = 0, y1 = h) => { const gr = x.createLinearGradient(0, y0, 0, y1); for (const [t, f] of stopp) gr.addColorStop(t, f); return gr; };
    const cirkel = (cx, cy, r, f) => { x.fillStyle = f; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.fill(); };
    if (motiv === 'rymd') {
      x.fillStyle = grad([[0, '#120a2a'], [0.65, '#2a2a5a'], [1, '#2a4a6a']]); x.fillRect(0, 0, w, h);
      for (let i = 0; i < 46; i++) { x.fillStyle = `rgba(255,240,210,${0.35 + (i % 3) * 0.2})`; x.fillRect((i * 97) % w, (i * 53) % 118, 2, 2); }
      // ringplanet
      cirkel(182, 58, 32, '#e8902a'); cirkel(174, 50, 25, '#f2ae4a'); x.fillStyle = 'rgba(120,40,20,0.35)'; x.fillRect(150, 62, 64, 5);
      x.strokeStyle = '#f6dc9a'; x.lineWidth = 5; x.beginPath(); x.ellipse(182, 58, 60, 12, -0.28, 0.1, Math.PI - 0.1); x.stroke();
      // raketen
      x.save(); x.translate(72, 88); x.rotate(0.62);
      x.fillStyle = '#ffb040'; x.beginPath(); x.moveTo(-9, 24); x.lineTo(0, 52); x.lineTo(9, 24); x.fill();
      x.fillStyle = '#d0402a'; x.beginPath(); x.moveTo(-10, 8); x.lineTo(-20, 26); x.lineTo(-8, 22); x.fill(); x.beginPath(); x.moveTo(10, 8); x.lineTo(20, 26); x.lineTo(8, 22); x.fill();
      x.fillStyle = '#f1ece0'; x.beginPath(); x.ellipse(0, 0, 11, 26, 0, 0, Math.PI * 2); x.fill();
      cirkel(0, -4, 5, '#4ab0d0'); x.restore();
      // ränderna i bolagets färger
      ['#d9a21b', '#e8c45a', '#6f7d34'].forEach((f, i) => { x.fillStyle = f; x.fillRect(0, 128 + i * 11, w, 8); });
    } else if (motiv === 'borg') {
      x.fillStyle = grad([[0, '#0c2a3a'], [0.7, '#1a4a5e'], [1, '#2a6a74']]); x.fillRect(0, 0, w, h);
      for (let i = 0; i < 30; i++) { x.fillStyle = 'rgba(230,250,255,0.7)'; x.fillRect((i * 71) % w, (i * 37) % 70, 2, 2); }
      cirkel(52, 40, 20, '#f4f0d8'); cirkel(60, 34, 18, '#143646');
      // berg i två lager
      x.fillStyle = '#21485a'; x.beginPath(); x.moveTo(0, 120); x.lineTo(40, 78); x.lineTo(84, 110); x.lineTo(130, 70); x.lineTo(190, 116); x.lineTo(w, 92); x.lineTo(w, h); x.lineTo(0, h); x.fill();
      x.fillStyle = '#163442'; x.beginPath(); x.moveTo(0, 132); x.quadraticCurveTo(90, 104, 150, 118); x.quadraticCurveTo(200, 96, w, 110); x.lineTo(w, h); x.lineTo(0, h); x.fill();
      // borgen på kullen, med tända fönster och en isblå vimpel
      x.fillStyle = '#0a1e28'; x.fillRect(168, 70, 56, 46); x.fillRect(160, 56, 16, 60); x.fillRect(216, 52, 16, 64);
      for (const [tx, ty] of [[160, 56], [216, 52]]) { x.beginPath(); x.moveTo(tx - 3, ty); x.lineTo(tx + 8, ty - 20); x.lineTo(tx + 19, ty); x.fill(); }
      for (let i = 0; i < 7; i++) x.fillRect(168 + i * 8, 64, 5, 7);
      x.fillStyle = '#ffd860'; for (const [fx, fy] of [[166, 70], [222, 66], [186, 84], [202, 84], [194, 100]]) x.fillRect(fx, fy, 5, 7);
      x.fillStyle = '#56c2e6'; x.beginPath(); x.moveTo(224, 14); x.lineTo(224, 28); x.lineTo(240, 21); x.fill(); x.fillRect(222, 14, 2, 18);
      x.fillStyle = '#56c2e6'; x.fillRect(0, 140, w, 12); x.fillStyle = '#eceeec'; x.fillRect(0, 152, w, 8);
    } else {
      // solväg: kvällshimmel, randig sol, väg mot horisonten och en liten röd bil
      x.fillStyle = grad([[0, '#2a1450'], [0.45, '#8a2a6a'], [0.75, '#f0784a']], 0, 100); x.fillRect(0, 0, w, 100);
      cirkel(128, 84, 40, '#ffcf5a');
      x.fillStyle = '#e05a5a'; for (let i = 0; i < 5; i++) x.fillRect(80, 70 + i * 7, 96, 2 + i * 0.6);
      x.fillStyle = '#3a1a3e'; x.beginPath(); x.moveTo(0, 100); x.lineTo(50, 86); x.lineTo(96, 100); x.fill(); x.beginPath(); x.moveTo(150, 100); x.lineTo(214, 80); x.lineTo(w, 100); x.fill();
      x.fillStyle = '#24102a'; x.fillRect(0, 100, w, 60);
      x.fillStyle = '#3c3040'; x.beginPath(); x.moveTo(120, 100); x.lineTo(136, 100); x.lineTo(236, 160); x.lineTo(20, 160); x.fill();
      x.fillStyle = '#f4e0b0'; for (let i = 0; i < 5; i++) { const t0 = i / 5, t1 = t0 + 0.09; x.beginPath(); x.moveTo(127 - t0 * 3, 100 + t0 * 60); x.lineTo(129 + t0 * 3, 100 + t0 * 60); x.lineTo(129 + t1 * 3, 100 + t1 * 60); x.lineTo(127 - t1 * 3, 100 + t1 * 60); x.fill(); }
      x.fillStyle = '#d02a2a'; x.fillRect(104, 124, 48, 16); x.fillRect(112, 114, 32, 12); x.fillStyle = '#4a1a2a'; x.fillRect(116, 116, 24, 8);
      x.fillStyle = '#ffe070'; x.fillRect(106, 128, 7, 4); x.fillRect(143, 128, 7, 4); x.fillStyle = '#120812'; x.fillRect(106, 140, 10, 5); x.fillRect(140, 140, 10, 5);
      x.fillStyle = '#2f6fd6'; x.fillRect(0, 150, w, 10);
    }
  });
}

// ---------- 1977 ORBITEK SOLAR – egen design: låg avokadogrön låda med rundade gavlar, gräddvitt däck, kassettfack till höger, skjutreglage fram ----------
const GRADDE = 0xeee5cc, AVOKADO = 0x6f7d34, SENAP = 0xd9a21b, OLIV = 0x262a1c;
function orbitekLogo() {
  return duk(512, 128, (x) => {
    // bolagets märke: tre bågar som en bana runt en prick
    x.lineCap = 'round'; x.lineWidth = 9;
    ['#d9a21b', '#6f7d34', '#3a3a2a'].forEach((f, i) => { x.strokeStyle = f; x.beginPath(); x.arc(58, 64, 18 + i * 15, Math.PI * (0.8 + i * 0.25), Math.PI * (2.1 + i * 0.25)); x.stroke(); });
    x.fillStyle = '#d9a21b'; x.beginPath(); x.arc(58, 64, 8, 0, Math.PI * 2); x.fill();
    x.textBaseline = 'middle'; x.font = 'bold 60px "Trebuchet MS", sans-serif'; x.fillStyle = '#3a3a2a'; x.letterSpacing = '6px'; x.fillText($t('ORBITEK'), 124, 52);
    x.font = 'bold 19px sans-serif'; x.fillStyle = '#6f7d34'; x.letterSpacing = '5px'; x.fillText($t('VIDEO SPELSYSTEM'), 128, 104);
  });
}
function solarKontroll(g, x, z, rot) {
  // äggformad avokadogrön dosa med gräddvit topplatta, låg senapsgul svampknopp att tumma på och en lång avtryckarlist fram
  const T = TH(), k = new T.Group(); k.position.set(x, 0, z); k.rotation.y = rot; g.add(k);
  const agg = skugg(new T.Mesh(new T.SphereGeometry(0.4, 48, 24), mat(AVOKADO, { roughness: 0.4, clearcoat: 0.6 }))); agg.scale.set(1, 0.42, 1.3); agg.position.y = 0.17; k.add(agg);
  const topp = skugg(new T.Mesh(new T.CylinderGeometry(0.25, 0.27, 0.03, 48), mat(GRADDE, { roughness: 0.4 }))); topp.scale.z = 1.25; topp.position.set(0, 0.33, -0.04); k.add(topp);
  rund(k, 0.05, 0.1, mat(OLIV), 0, 0.38, -0.08, 16);
  const knopp = skugg(new T.Mesh(new T.SphereGeometry(0.14, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2), glans(SENAP))); knopp.scale.y = 0.5; knopp.position.set(0, 0.42, -0.08); k.add(knopp);
  const list = skugg(new T.Mesh(new T.CapsuleGeometry(0.035, 0.32, 4, 12), glans(SENAP))); list.rotation.z = Math.PI / 2; list.position.set(0, 0.27, 0.45); k.add(list);
  return k;
}
function solar(tel) {
  const T = TH(), g = new T.Group(), m = kropp(tel, '#6f7d34'), W = 3.2, D = 1.8, H = 0.56, FZ = D / 2;
  // olivsvart fot, den gröna lådan med stora hörnradier och ett gräddvitt däck till vänster
  form(g, roundedRect(W - 0.2, D - 0.2, 0.42), 0.06, mat(OLIV, { roughness: 0.8 }), 0, 0.02);
  form(g, roundedRect(W, D, 0.52), H - 0.04, m, 0.04, 0.08, 6);
  const DX = -0.52, DW = 1.72;
  platta(g, DW, 1.22, 0.04, mat(GRADDE, { roughness: 0.4, clearcoat: 0.6 }), DX, H - 0.01, -0.02, 0.16, 0.015);
  dekal(g, orbitekLogo(), 1.2, 0.3, DX - 0.12, H + 0.034, 0.3);
  for (let i = 0; i < 9; i++) kloss(g, 0.09, 0.012, 0.36, mat(0xb8ab88, { roughness: 0.7 }), DX - 0.66 + i * 0.165, H + 0.031, -0.34);
  // kassettfacket till höger: olivsvart ram med springa
  const KX = 0.98, KZ = -0.06;
  platta(g, 1.06, 0.5, 0.05, mat(OLIV, { roughness: 0.6 }), KX, H - 0.01, KZ, 0.08, 0.015);
  kloss(g, 0.92, 0.02, 0.26, mat(0x060606), KX, H + 0.04, KZ);
  // framsidan: olivsvart reglagepanel med tre skjutreglage, senapsgul strömratt och en lampa
  kloss(g, DW, 0.32, 0.02, mat(OLIV, { roughness: 0.5 }), DX, 0.3, FZ + 0.006);
  const reg = [[-0.95, 0.02, $t('SPEL')], [-0.52, -0.06, $t('VÄLJ')], [-0.09, 0.05, $t('RESET')]];
  for (const [sx, dy] of reg) {
    kloss(g, 0.035, 0.2, 0.01, mat(0x08090a), sx, 0.34, FZ + 0.018);
    kloss(g, 0.16, 0.06, 0.07, metall(0xd8dadc), sx, 0.34 + dy, FZ + 0.05);
    kloss(g, 0.15, 0.008, 0.072, mat(0x8a8c90), sx, 0.34 + dy, FZ + 0.051);
  }
  dekal(g, textDuk(512, 40, reg.map(([sx, , s]) => [s, 256 + ((sx - DX) / DW) * 512, 20, 'bold 22px sans-serif', '#e8dfc4', 'center'])), DW, 0.08, DX, 0.185, FZ + 0.018, false);
  rund(g, 0.17, 0.03, mat(OLIV), 0.76, 0.32, FZ + 0.01, 40).rotation.x = Math.PI / 2;
  rund(g, 0.13, 0.1, glans(SENAP), 0.76, 0.32, FZ + 0.06, 40).rotation.x = Math.PI / 2;
  kloss(g, 0.03, 0.1, 0.012, mat(0x6a4a10), 0.76, 0.36, FZ + 0.116);
  dekal(g, textDuk(256, 40, [[$t('STRÖM'), 128, 20, 'bold 24px sans-serif', '#262a1c', 'center']]), 0.34, 0.053, 0.76, 0.12, FZ + 0.008, false);
  rund(g, 0.035, 0.03, lyser(0xff9a2a, 1.6), 1.28, 0.32, FZ + 0.012, 16).rotation.x = Math.PI / 2;
  // baksidan: två portar, strömintag och kanalomkopplare
  for (const px of [-0.9, -0.3]) port(g, px, 0.3, -FZ - 0.01, false);
  kloss(g, 0.2, 0.1, 0.04, mat(0x0a0a0c), 0.5, 0.3, -FZ - 0.01); kloss(g, 0.16, 0.08, 0.04, metall(), 0.95, 0.3, -FZ - 0.01);
  // kassetten: gräddvit med senapsgult greppband och egen målad etikett
  const kass = kassett(g, 0.82, 0.88, 0.22, GRADDE, malning('rymd'), 0.5);
  for (let i = 0; i < 2; i++) kloss(kass, 0.86, 0.03, 0.24, mat(SENAP, { roughness: 0.5 }), 0, 0.12 + i * 0.07, 0);
  const KB = H + 0.04 - 0.36;
  solarKontroll(g, 2.45, 0.75, -0.3);
  kabel(g, [[2.36, 0.12, 0.25], [2.2, 0.03, -0.2], [1.9, 0.03, -1.3], [0.2, 0.03, -1.35], [-0.3, 0.05, -1.12], [-0.3, 0.3, -0.93]], mat(OLIV), 0.022);
  g.userData.satt = (o = 0) => {
    o = klamp01(o);
    // först rakt upp ur facket, sedan ställs den på golvet bredvid
    const upp = Math.min(1, o / 0.45), ner = Math.max(0, (o - 0.45) / 0.55);
    kass.position.set(KX + (-2.45 - KX) * ner, (KB + upp * 1.0) * (1 - ner), KZ + (0.8 - KZ) * ner);
    kass.rotation.y = 0.45 * ner;
  };
  return g;
}

// ---------- 1982 LUMA ONYX – egen design: grafitgrå låda med vit docka bak där handkontrollerna står upprätt, isblå rand ----------
const ISBLA = 0x56c2e6, POLAR = 0xeceeec, GRAFIT = 0x2e3238;
function onyxKontroll(g) {
  // smal, rundad vit dosa (byggd liggande, ställs upprätt i dockan): grafitgrå frontplatta, isblå tumskiva med åtta prickar, två runda knappar
  const T = TH(), k = new T.Group(); g.add(k);
  const L = 0.96, B = 0.42, H = 0.15;
  form(k, roundedRect(B, L, 0.19), H, mat(POLAR, { roughness: 0.36, clearcoat: 0.5 }), 0, 0.05, 4);
  form(k, roundedRect(B - 0.1, L - 0.16, 0.14), 0.012, mat(GRAFIT, { roughness: 0.5 }), H - 0.002, 0);
  rund(k, 0.13, 0.04, glans(ISBLA), 0, H + 0.02, -0.2, 40);
  for (let i = 0; i < 8; i++) { const v = (i / 8) * Math.PI * 2; rund(k, 0.013, 0.012, mat(0x1a4a5a), Math.cos(v) * 0.09, H + 0.042, -0.2 + Math.sin(v) * 0.09, 8); }
  rund(k, 0.055, 0.04, glans(ISBLA), -0.08, H + 0.02, 0.1, 24); rund(k, 0.055, 0.04, glans(POLAR), 0.08, H + 0.02, 0.2, 24);
  dekal(k, textDuk(256, 48, [[$t('LUMA'), 128, 24, 'bold 30px sans-serif', '#c8d0d4', 'center', 10]]), 0.2, 0.038, 0, H + 0.012, 0.38);
  return k;
}
function onyx(tel) {
  const T = TH(), g = new T.Group(), m = kropp(tel, '#2e3238'), W = 3.4, D = 2.0, HB = 0.42, FZ = D / 2;
  const vit = mat(POLAR, { roughness: 0.34, clearcoat: 0.6 });
  // grafitgrå låda och den vita dockan bak (sned framsida, platt topp)
  platta(g, W, D, HB, m, 0, 0, 0, 0.26, 0.035);
  const DT = 0.86, DZ = -0.72;
  g.add(profil([[-0.98, HB - 0.02], [-0.98, DT - 0.05], [-0.93, DT], [-0.47, DT], [-0.42, DT - 0.04], [-0.26, HB - 0.02]], W - 0.24, vit, 0.04));
  kloss(g, W - 0.26, 0.018, 0.01, glans(ISBLA), 0, DT - 0.14, -0.395).rotation.x = -0.34;
  // tre fack i dockans topp: två för kontrollerna, kassettfacket i mitten
  const MX = 1.12;
  for (const s of [-1, 1]) { platta(g, 0.56, 0.3, 0.02, mat(0x1a1c20), s * MX, DT - 0.012, DZ, 0.06, 0.008); kloss(g, 0.46, 0.02, 0.18, mat(0x050506), s * MX, DT + 0.002, DZ); }
  platta(g, 1.04, 0.36, 0.03, mat(0x1a1c20), 0, DT - 0.012, DZ, 0.06, 0.01);
  kloss(g, 0.9, 0.02, 0.24, mat(0x050506), 0, DT + 0.01, DZ);
  // framsidan: isblå rand runt fronten med en vit linje
  kloss(g, W - 0.2, 0.08, 0.012, glans(ISBLA), 0, 0.2, FZ + 0.004);
  kloss(g, W - 0.2, 0.014, 0.014, vit, 0, 0.27, FZ + 0.004);
  // däcket: namnet, ventilationsspår, två vita vippknappar och en isblå lampa
  dekal(g, textDuk(512, 96, [[$t('LUMA'), 30, 50, 'bold 70px "Trebuchet MS", sans-serif', '#eceeec', 'left', 18], [$t('ONYX'), 330, 54, '300 44px sans-serif', '#56c2e6', 'left', 10]]), 1.1, 0.206, -1.0, HB + 0.003, 0.55);
  for (let i = 0; i < 7; i++) kloss(g, 0.03, 0.01, 0.5, mat(0x16181c), -0.18 + i * 0.06, HB + 0.004, 0.3);
  for (const [i, bx] of [0.78, 1.18].entries()) { platta(g, 0.32, 0.22, 0.02, mat(0x16181c), bx, HB - 0.005, 0.42, 0.05, 0.006); const v = platta(g, 0.26, 0.16, 0.06, vit, bx, HB + 0.01, 0.42, 0.04, 0.015); v.rotation.z = i ? 0.1 : -0.1; }
  dekal(g, textDuk(512, 40, [[$t('STRÖM'), 128, 20, 'bold 24px sans-serif', '#c8d0d4', 'center'], [$t('RESET'), 384, 20, 'bold 24px sans-serif', '#c8d0d4', 'center']]), 0.8, 0.062, 0.98, HB + 0.003, 0.66);
  rund(g, 0.03, 0.02, lyser(ISBLA, 2), 1.48, HB + 0.008, 0.42, 16);
  // baksidan: portar, strömintag och antennkontakt i dockan
  for (const px of [-1.12, 1.12]) port(g, px, 0.62, -0.995, false);
  kloss(g, 0.22, 0.12, 0.04, mat(0x0a0a0c), -0.3, 0.62, -0.995); rund(g, 0.05, 0.05, metall(), 0.3, 0.62, -1.0, 16).rotation.x = Math.PI / 2;
  // kassetten i mitten med egen målad etikett
  const kass = kassett(g, 0.8, 0.84, 0.2, 0x3a3f46, malning('borg'), 0.5); kass.position.set(0, DT + 0.03 - 0.34, DZ);
  // handkontrollerna står upprätt i dockan; den högra lyfts upp och läggs bredvid, sladden rullas ut ur facket
  const YC = DT + 0.16, ZK = DZ - 0.075;
  const kvar = onyxKontroll(g); kvar.position.set(-MX, YC, ZK); kvar.rotation.x = Math.PI / 2;
  const losa = onyxKontroll(g), sladd = mat(0x1a1c20);
  let kab = null;
  const fack = new T.Vector3(MX, DT + 0.01, DZ);
  g.userData.satt = (o = 1) => {
    o = klamp01(o);
    const upp = Math.min(1, o / 0.4), ner = Math.max(0, (o - 0.4) / 0.6), e = ner * ner * (3 - 2 * ner);
    losa.position.set(MX + (2.3 - MX) * e, (YC + upp * 0.9) * (1 - e) + Math.sin(e * Math.PI) * 0.35, ZK + (0.62 - ZK) * e);
    losa.rotation.set((Math.PI / 2) * (1 - e), -0.4 * e, 0);
    if (kab) { g.remove(kab); kab.geometry.dispose(); }
    const slut = new T.Vector3(0, 0.07, 0.47).applyEuler(losa.rotation).add(losa.position);
    const mitt = slut.clone().lerp(fack, 0.5); mitt.y = Math.max(0.03, Math.min(slut.y, fack.y) - 0.25 * slut.distanceTo(fack));
    kab = kabel(g, [[fack.x, fack.y - 0.1, fack.z], [fack.x, fack.y + 0.06, fack.z + 0.02], [mitt.x, mitt.y, mitt.z], [slut.x, slut.y, slut.z]], sladd, 0.018);
  };
  return g;
}

// ---------- 1987 TORA VEKTOR – egen design: benvit sockel med en petrolblå kupa på vänster sida, korallröd strömratt till höger ----------
const PETROL = 0x1f4f5a, BENVIT = 0xe6e1d3, KORALL = 0xff6a4a;
function bandEtikett(titel) {
  return duk(256, 200, (x) => {
    x.fillStyle = '#ece8dc'; x.fillRect(0, 0, 256, 200);
    x.fillStyle = '#1f4f5a'; x.fillRect(0, 0, 256, 58);
    x.fillStyle = '#ff6a4a'; x.fillRect(0, 58, 256, 6); x.fillRect(0, 186, 256, 14);
    x.font = 'bold 22px sans-serif'; x.fillStyle = '#ece8dc'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(titel, 128, 30);
  });
}
function attkant(T, w, h, f) {
  const s = new T.Shape(), a = w / 2, b = h / 2;
  s.moveTo(-a + f, -b); s.lineTo(a - f, -b); s.lineTo(a, -b + f); s.lineTo(a, b - f); s.lineTo(a - f, b); s.lineTo(-a + f, b); s.lineTo(-a, b - f); s.lineTo(-a, -b + f); s.closePath(); return s;
}
function toraKontroll(g, x, z, rot) {
  // åttkantig benvit dosa med petrolblå frontplatta, rund tumskiva till vänster, en korallröd och en benvit knapp
  const T = TH(), k = new T.Group(); k.position.set(x, 0, z); k.rotation.y = rot; g.add(k);
  form(k, attkant(T, 1.32, 0.58, 0.18), 0.18, mat(BENVIT, { roughness: 0.45 }), 0, 0.04, 3);
  form(k, attkant(T, 1.12, 0.42, 0.13), 0.012, mat(PETROL, { roughness: 0.4 }), 0.18, 0);
  rund(k, 0.16, 0.04, mat(0x123a42, { roughness: 0.5 }), -0.36, 0.2, 0, 32);
  const ring = skugg(new T.Mesh(new T.TorusGeometry(0.1, 0.014, 8, 32), mat(0x0c2a30))); ring.rotation.x = Math.PI / 2; ring.position.set(-0.36, 0.222, 0); k.add(ring);
  rund(k, 0.075, 0.05, glans(KORALL), 0.28, 0.2, 0.06, 24); rund(k, 0.075, 0.05, glans(BENVIT), 0.48, 0.2, -0.06, 24);
  platta(k, 0.14, 0.05, 0.02, mat(BENVIT), 0, 0.19, 0.08, 0.025, 0.006);
  return k;
}
function vektor(tel) {
  const T = TH(), g = new T.Group(), m = kropp(tel, '#1f4f5a'), W = 3.4, D = 1.9, HB = 0.3, FZ = D / 2;
  const ben = mat(BENVIT, { roughness: 0.4, clearcoat: 0.5 });
  // sockeln: låg benvit platta över hela bredden, korallröd linje runt fronten
  platta(g, W, D, HB, ben, 0, 0, 0, 0.14, 0.03);
  kloss(g, W - 0.2, 0.022, 0.012, glans(KORALL), 0, 0.2, FZ + 0.004);
  // kupan: petrolblå, sitter på vänstra delen av sockeln, rund nos fram och rak bakkant
  const PX0 = -W / 2 + 0.08, PX1 = 0.22, PW = PX1 - PX0, PXc = (PX0 + PX1) / 2, YT = 0.86, ZT = 0.36, RN = 0.36;
  const nos = []; for (let i = 0; i <= 10; i++) { const v = Math.PI / 2 - (i / 10) * (Math.PI / 2); nos.push([ZT + RN * Math.cos(v), YT - RN + RN * Math.sin(v)]); }
  const kupa = profil([[-0.88, HB - 0.02], [-0.88, YT - 0.06], [-0.82, YT], ...nos, [ZT + RN, HB - 0.02]], PW, m, 0.04); kupa.position.x = PXc; g.add(kupa);
  // kupans högra sida: tre korallröda ränder; nosen: namnet och lampan
  const sida = new T.Group(); sida.position.set(PX1 + 0.004, 0, 0); sida.rotation.y = Math.PI / 2; g.add(sida);
  for (let i = 0; i < 3; i++) kloss(sida, 1.2, 0.016, 0.006, glans(KORALL), -0.1, 0.42 + i * 0.07, 0);
  dekal(g, textDuk(512, 96, [[$t('TORA'), 256, 50, '300 76px sans-serif', '#e6e1d3', 'center', 30]]), 0.8, 0.15, PXc - 0.2, 0.36, ZT + RN + 0.004, false);
  rund(g, 0.028, 0.02, lyser(KORALL, 1.8), PXc + 0.56, 0.36, ZT + RN + 0.006, 16).rotation.x = Math.PI / 2;
  // kupans topp: kassettfacket och ventilationsspår bak
  const KZ = -0.24;
  platta(g, 1.1, 0.42, 0.04, ben, PXc, YT - 0.01, KZ, 0.06, 0.012);
  kloss(g, 0.96, 0.02, 0.24, mat(0x040405), PXc, YT + 0.04, KZ);
  for (let i = 0; i < 9; i++) kloss(g, 0.05, 0.012, 0.24, mat(0x123a42, { roughness: 0.7 }), PXc - 0.6 + i * 0.15, YT + 0.002, -0.68);
  // däcket till höger: petrolblå panel med korallröd strömratt, RESET, PAUS och högtalargaller
  const DX = (PX1 + W / 2) / 2;
  platta(g, W / 2 - PX1 - 0.12, D - 0.3, 0.02, mat(0x173c44, { roughness: 0.5 }), DX, HB - 0.005, -0.05, 0.08, 0.006);
  rund(g, 0.2, 0.03, mat(0x0c2a30), DX + 0.35, HB + 0.02, 0.25, 40);
  rund(g, 0.16, 0.1, glans(KORALL), DX + 0.35, HB + 0.06, 0.25, 40);
  kloss(g, 0.03, 0.012, 0.2, mat(0xffd0c0), DX + 0.35, HB + 0.115, 0.17);
  for (const [i, bx] of [DX - 0.42, DX - 0.08].entries()) platta(g, 0.24, 0.16, 0.05, i ? glans(KORALL) : ben, bx, HB + 0.01, 0.3, 0.04, 0.012);
  dekal(g, textDuk(512, 40, [[$t('RESET'), 64, 20, 'bold 24px sans-serif', '#e6e1d3', 'center'], [$t('PAUS'), 236, 20, 'bold 24px sans-serif', '#ff9a7a', 'center'], [$t('STRÖM'), 446, 20, 'bold 24px sans-serif', '#e6e1d3', 'center']]), 1.2, 0.094, DX - 0.03, HB + 0.022, 0.55);
  dekal(g, galler(10, 5, '#0c2a30'), 1.0, 0.5, DX, HB + 0.022, -0.5);
  // framsidan på sockeln: två portar under däcket
  for (const px of [0.9, 1.32]) { staende(g, 0.28, 0.1, 0.02, mat(0x0a0a0c), px, 0.05, FZ + 0.01, 0.03, 0.006); for (let i = 0; i < 4; i++) rund(g, 0.01, 0.02, metall(0xc8a040), px - 0.075 + i * 0.05, 0.1, FZ + 0.015, 8).rotation.x = Math.PI / 2; }
  // baksidan: strömintag, AV-uttag och antennkontakt
  kloss(g, 0.2, 0.12, 0.04, mat(0x0a0a0c), 1.2, 0.15, -FZ - 0.01); kloss(g, 0.3, 0.12, 0.04, mat(0x0a0a0c), 0.5, 0.15, -FZ - 0.01);
  for (let i = 0; i < 4; i++) rund(g, 0.012, 0.02, metall(0xc8a040), 0.4 + i * 0.065, 0.15, -FZ - 0.025, 8).rotation.x = Math.PI / 2;
  rund(g, 0.05, 0.05, metall(), -0.4, 0.5, -0.9, 16).rotation.x = Math.PI / 2;
  // kassetten står rakt upp i kupan
  const kass = kassett(g, 0.9, 0.86, 0.2, 0x2a3a3e, 'alexkidz', 0.58, bandEtikett($t('KID KOSMO')));
  const KB = YT + 0.04 - 0.34;
  toraKontroll(g, 1.05, 1.72, -0.15);
  kabel(g, [[1.0, 0.1, 1.4], [1.0, 0.03, 1.15], [1.32, 0.03, 1.1], [1.32, 0.06, 0.96]], mat(0x1a1a1c), 0.02);
  g.userData.satt = (o = 0) => {
    o = klamp01(o);
    const upp = Math.min(1, o / 0.45), ner = Math.max(0, (o - 0.45) / 0.55);
    kass.position.set(PXc + (-2.4 - PXc) * ner, (KB + upp * 1.0) * (1 - ner), KZ + (0.6 - KZ) * ner);
    kass.rotation.y = 0.4 * ner;
  };
  return g;
}

// ---------- 1990 TORA DISKUS – egen design: rund ljusgrå puck på svart fot, rak framkant, koboltblå detaljer ----------
const KOBOLT = 0x2f6fd6, KOL = 0x2a2c32;
// cirkel med rak framkant vid z = zf (formens y = −z)
function puckForm(R, zf) {
  const T = TH(), s = new T.Shape(), hx = Math.sqrt(R * R - zf * zf);
  s.moveTo(hx, -zf); s.absarc(0, 0, R, Math.atan2(-zf, hx), Math.atan2(-zf, -hx) + Math.PI * 2, false); s.lineTo(hx, -zf); return s;
}
function diskusKontroll(g, x, z, rot) {
  // oval ljusgrå dosa med mörk frontplatta: tumskiva till vänster, en liten och en stor koboltblå knapp till höger
  const T = TH(), k = new T.Group(); k.position.set(x, 0, z); k.rotation.y = rot; g.add(k);
  const ellips = (a, b) => { const s = new T.Shape(); s.absellipse(0, 0, a, b, 0, Math.PI * 2, false, 0); return s; };
  form(k, ellips(0.8, 0.4), 0.22, mat(0xd2cdc3, { roughness: 0.42 }), 0, 0.06, 5);
  form(k, ellips(0.66, 0.27), 0.012, mat(KOL, { roughness: 0.4 }), 0.22, 0);
  rund(k, 0.16, 0.03, mat(0x1c1d22), -0.4, 0.245, 0, 32);
  const ring = skugg(new T.Mesh(new T.TorusGeometry(0.105, 0.014, 8, 32), mat(0x3a3c44))); ring.rotation.x = Math.PI / 2; ring.position.set(-0.4, 0.262, 0); k.add(ring);
  for (const [bx, br] of [[0.24, 0.062], [0.46, 0.085]]) { rund(k, br, 0.05, glans(KOBOLT), bx, 0.25, 0.02, 24); rund(k, br + 0.012, 0.01, mat(0x15161a), bx, 0.235, 0.02, 24); }
  platta(k, 0.14, 0.05, 0.016, mat(0x8a8a90), -0.02, 0.232, 0.14, 0.025, 0.005);
  dekal(k, textDuk(256, 48, [[$t('TORA'), 128, 24, 'bold 26px sans-serif', '#c8c4ba', 'center', 8]]), 0.3, 0.056, -0.02, 0.234, -0.15);
  return k;
}
function diskus(tel) {
  const T = TH(), g = new T.Group(), m = kropp(tel, '#cdc8be'), R = 1.32, ZF = 1.08, FOT = 0.08, H = 0.6;
  const kol = mat(KOL, { roughness: 0.4 });
  // svart fot som får puckens kropp att sväva
  rund(g, 1.0, FOT, mat(0x18191c, { roughness: 0.7 }), 0, FOT / 2, 0, 64);
  form(g, puckForm(R, ZF), H - FOT, m, FOT, 0.07, 6);
  // ovansidan: mörk insänkt skiva med silverkant, ventilationsfläkt bak, kassettfacket i mitten
  rund(g, 1.02, 0.02, kol, 0, H + 0.005, 0, 72);
  const kant = skugg(new T.Mesh(new T.TorusGeometry(1.03, 0.014, 8, 96), metall(0xd8d8de))); kant.rotation.x = Math.PI / 2; kant.position.y = H + 0.015; g.add(kant);
  for (let i = 0; i <= 14; i++) { const v = Math.PI * (1.14 + (i / 14) * 0.72), r = kloss(g, 0.24, 0.012, 0.026, mat(0x0c0d10), Math.cos(v) * 0.84, H + 0.02, Math.sin(v) * 0.84); r.rotation.y = -v; }
  platta(g, 1.12, 0.36, 0.04, mat(0x1c1d22), 0, H + 0.01, -0.12, 0.1, 0.012);
  kloss(g, 0.98, 0.02, 0.22, mat(0x030304), 0, H + 0.05, -0.12);
  // fram på skivan: bolagets ring och namnet, strömreglaget till vänster och RESET till höger
  dekal(g, duk(512, 112, (x) => {
    x.strokeStyle = '#2f6fd6'; x.lineWidth = 6; x.beginPath(); x.arc(64, 56, 24, 0, Math.PI * 2); x.stroke(); x.fillStyle = '#8fb4f0'; x.beginPath(); x.arc(64, 56, 9, 0, Math.PI * 2); x.fill();
    x.textBaseline = 'middle'; x.font = 'bold 30px sans-serif'; x.fillStyle = '#8fb4f0'; x.letterSpacing = '16px'; x.fillText($t('TORA'), 112, 30);
    x.font = '300 46px sans-serif'; x.fillStyle = '#e8e6e0'; x.letterSpacing = '10px'; x.fillText($t('DISKUS'), 110, 80);
  }), 1.0, 0.22, 0, H + 0.016, 0.62);
  kloss(g, 0.3, 0.012, 0.08, mat(0x060608), -0.62, H + 0.018, 0.22); kloss(g, 0.1, 0.05, 0.07, glans(KOBOLT), -0.7, H + 0.04, 0.22);
  rund(g, 0.075, 0.04, glans(KOBOLT), 0.62, H + 0.03, 0.22, 24); rund(g, 0.09, 0.01, mat(0x101114), 0.62, H + 0.016, 0.22, 24);
  dekal(g, textDuk(256, 32, [[$t('STRÖM'), 64, 16, 'bold 20px sans-serif', '#a8a8b0', 'center'], [$t('RESET'), 192, 16, 'bold 20px sans-serif', '#a8a8b0', 'center']]), 1.5, 0.19, 0, H + 0.017, 0.38);
  // koboltblå rand runt bågen (inte över den raka framkanten)
  const tA = Math.atan2(ZF, Math.sqrt(R * R - ZF * ZF)), rand = new T.Group(); rand.rotation.y = -(Math.PI - tA); g.add(rand);
  const rm = skugg(new T.Mesh(new T.TorusGeometry(R + 0.004, 0.016, 8, 128, Math.PI * 2 - (Math.PI - 2 * tA)), glans(KOBOLT))); rm.rotation.x = Math.PI / 2; rm.position.y = 0.36; rand.add(rm);
  // den raka framkanten: mörk panel med två portar, blå lampa och volymreglage
  kloss(g, 1.3, 0.36, 0.012, kol, 0, 0.35, ZF + 0.006);
  for (const px of [-0.36, 0.04]) port(g, px, 0.33, ZF + 0.02);
  rund(g, 0.03, 0.02, lyser(KOBOLT, 2), 0.36, 0.44, ZF + 0.014, 16).rotation.x = Math.PI / 2;
  kloss(g, 0.06, 0.16, 0.02, mat(0x060608), 0.52, 0.3, ZF + 0.012); kloss(g, 0.08, 0.05, 0.04, mat(0x6a6a72), 0.52, 0.33, ZF + 0.025);
  // baksidan (på bågen): strömintag, antennkontakt och AV-uttag
  for (const [bx, f] of [[-0.45, 0], [0, 1], [0.45, 2]]) {
    const bz = -Math.sqrt(R * R - bx * bx), u = new T.Group(); u.position.set(bx, 0.32, bz); u.rotation.y = Math.atan2(bx, bz); g.add(u);
    if (f === 1) rund(u, 0.05, 0.05, metall(), 0, 0, 0.01, 16).rotation.x = Math.PI / 2;
    else kloss(u, f ? 0.28 : 0.2, 0.12, 0.04, mat(0x0a0a0c), 0, 0, 0);
  }
  // kassetten: egen målad etikett (väg i kvällsljus), ingen spelbild
  const kass = kassett(g, 0.92, 1.0, 0.2, 0x34363c, malning('solvag'), 0.6);
  diskusKontroll(g, 2.2, 1.2, -0.35);
  kabel(g, [[2.12, 0.12, 0.86], [1.75, 0.03, 0.98], [1.0, 0.03, 1.5], [-0.1, 0.03, 1.5], [-0.36, 0.05, 1.32], [-0.36, 0.33, 1.12]], mat(0x18191c), 0.022);
  const KB = H + 0.05 - 0.3;
  g.userData.satt = (o = 0) => {
    o = klamp01(o);
    const upp = Math.min(1, o / 0.45), ner = Math.max(0, (o - 0.45) / 0.55);
    kass.position.set(-2.1 * ner, (KB + upp * 1.0) * (1 - ner), -0.12 + ner * 0.75);
    kass.rotation.y = 0.4 * ner;
  };
  return g;
}

// ---------- pixelbilder 40×28 för tidslinjen (SOLAR och DISKUS ritas i ../konsoller.js) ----------
const pR = (x, X, Y, W, H, f) => { if (W <= 0 || H <= 0) return; x.fillStyle = f; x.fillRect(Math.round(X), Math.round(Y), Math.round(W), Math.round(H)); };
const pP = (x, X, Y, f) => pR(x, X, Y, 1, 1, f);
function pLada(x, X, Y, w, topp, fram, cTopp, cFram) {
  pR(x, X + 2, Y, w - 2, topp, cTopp); pR(x, X, Y + topp, w, fram, cFram);
  for (let i = 0; i < topp; i++) pP(x, X + 2 - Math.round((i / topp) * 2), Y + i, cTopp);
  pR(x, X, Y + topp + fram - 1, w, 1, '#101018'); pR(x, X + 2, Y, w - 2, 1, 'rgba(255,255,255,0.35)');
}
const pSkugga = (x, X, Y, w) => { pR(x, X + 2, Y, w - 4, 1, 'rgba(0,0,0,0.35)'); pR(x, X + 4, Y + 1, w - 8, 1, 'rgba(0,0,0,0.2)'); };
function onyxPixel(x, X, Y) {
  // grafitgrå låda, vit docka bak med två upprätta vita kontroller (isblå tumskiva) och kassetten i mitten, isblå rand fram
  pSkugga(x, X, Y + 25, 40);
  pLada(x, X + 1, Y + 9, 38, 3, 4, '#f2f4f2', '#d6dad8');
  for (const kx of [4, 29]) {
    pR(x, X + kx, Y + 3, 7, 8, '#eceeec'); pR(x, X + kx, Y + 3, 7, 1, '#ffffff'); pR(x, X + kx + 1, Y + 4, 5, 6, '#3a3f46');
    pR(x, X + kx + 2, Y + 4, 3, 3, '#56c2e6'); pP(x, X + kx + 3, Y + 5, '#1a4a5a'); pP(x, X + kx + 2, Y + 8, '#56c2e6'); pP(x, X + kx + 4, Y + 9, '#eceeec');
  }
  pR(x, X + 15, Y + 2, 10, 9, '#3a3f46'); pR(x, X + 15, Y + 2, 10, 1, '#565c64'); pR(x, X + 16, Y + 3, 8, 3, '#1a4a5e'); pR(x, X + 16, Y + 6, 8, 2, '#163442'); pP(x, X + 21, Y + 4, '#ffd860'); pR(x, X + 16, Y + 8, 8, 1, '#56c2e6');
  pLada(x, X, Y + 15, 40, 4, 6, '#3a3e46', '#2e3238');
  pR(x, X + 3, Y + 16, 7, 1, '#eceeec'); pR(x, X + 3, Y + 17, 5, 1, '#56c2e6');
  for (let i = 0; i < 4; i++) pP(x, X + 16 + i * 2, Y + 17, '#16181c');
  pR(x, X + 28, Y + 16, 3, 2, '#eceeec'); pR(x, X + 33, Y + 16, 3, 2, '#eceeec'); pP(x, X + 37, Y + 17, '#8ae0ff');
  pR(x, X, Y + 21, 40, 2, '#56c2e6'); pR(x, X, Y + 23, 40, 1, '#eceeec');
}
function vektorPixel(x, X, Y) {
  // benvit sockel, petrolblå kupa till vänster med rund nos och kassett, korallröd strömratt på däcket till höger
  pSkugga(x, X, Y + 25, 40);
  pLada(x, X, Y + 17, 40, 3, 5, '#f0ece0', '#e0dacb');
  pR(x, X, Y + 22, 40, 1, '#ff6a4a');
  // kupan
  for (let j = 0; j < 6; j++) pR(x, X + 2, Y + 9 + j, 20, 1, j < 1 ? '#2f6c78' : '#28606c');
  pR(x, X + 1, Y + 15, 22, 6, '#1f4f5a'); pR(x, X + 1, Y + 15, 22, 1, '#2f6c78'); pR(x, X + 22, Y + 10, 1, 10, '#173c44');
  pP(x, X + 1, Y + 15, '#28606c'); pR(x, X + 1, Y + 20, 22, 1, '#143840');
  pR(x, X + 6, Y + 17, 8, 1, '#e6e1d3'); pP(x, X + 18, Y + 17, '#ff6a4a');
  for (let i = 0; i < 3; i++) pR(x, X + 23, Y + 11 + i * 2, 1, 1, '#ff6a4a');
  // kassetten i kupan
  pR(x, X + 7, Y + 2, 10, 9, '#2a3a3e'); pR(x, X + 8, Y + 3, 8, 2, '#1f4f5a'); pR(x, X + 8, Y + 5, 8, 4, '#ece8dc'); pR(x, X + 9, Y + 6, 6, 2, '#68a8f0'); pR(x, X + 9, Y + 7, 6, 1, '#40a040'); pR(x, X + 8, Y + 9, 8, 1, '#ff6a4a');
  pR(x, X + 6, Y + 10, 12, 1, '#e6e1d3');
  // däcket
  pR(x, X + 25, Y + 17, 13, 2, '#173c44');
  pR(x, X + 33, Y + 15, 4, 3, '#ff6a4a'); pR(x, X + 34, Y + 14, 2, 1, '#ff8a6a'); pR(x, X + 33, Y + 18, 4, 1, '#c04a34');
  pR(x, X + 26, Y + 18, 2, 1, '#e6e1d3'); pR(x, X + 29, Y + 18, 2, 1, '#ff6a4a');
  pR(x, X + 29, Y + 23, 3, 1, '#202024'); pR(x, X + 34, Y + 23, 3, 1, '#202024');
}

export const KONSOLER = [
  { id: 'konsol-ataro', namn: $t('ORBITEK SOLAR'), forebild: 'Egen design: låg avokadogrön låda med gräddvitt däck och skjutreglage', ar: 1977, glimt: 'invaders', bygg: solar, oppna: [$t('KASSETTEN'), 0],
    info: 'Låg avokadogrön låda med rundade hörn och gräddvitt däck. Kassetten står i ett fack till höger, fram sitter tre skjutreglage och en senapsgul strömratt. Äggformad kontroll med svampknopp.', pixel: (x, X, Y) => KONSOL.solar?.rita(x, X, Y) },
  { id: 'konsol-koleko', namn: $t('LUMA ONYX'), forebild: 'Egen design: grafitgrå låda med vit docka där kontrollerna står upprätt', ar: 1982, glimt: 'donkey', bygg: onyx, oppna: [$t('HANDKONTROLLEN'), 1],
    info: 'Grafitgrå låda med isblå rand och en vit docka bak. Kassetten sitter mitt i dockan och de smala vita kontrollerna står upprätt på var sin sida, med sladden inrullad.', pixel: onyxPixel },
  { id: 'konsol-mastersystem', namn: $t('TORA VEKTOR'), forebild: 'Egen design: benvit sockel med petrolblå kupa på ena sidan', ar: 1987, glimt: 'alexkidz', bygg: vektor, oppna: [$t('KASSETTEN'), 0],
    info: 'Låg benvit sockel med en petrolblå kupa på vänster sida där kassetten står. Till höger ett däck med stor korallröd strömratt. Kontrollen är åttkantig med en tumskiva.', pixel: vektorPixel },
  { id: 'konsol-megadrive', namn: $t('TORA DISKUS'), forebild: 'Egen design: rund ljusgrå puck på svart fot, koboltblå detaljer', ar: 1990, glimt: 'sonny', bygg: diskus, oppna: [$t('KASSETTEN'), 0],
    info: 'Rund ljusgrå puck som svävar på en svart fot, med rak framkant och koboltblå knappar. Oval handkontroll med tumskiva och två blå knappar.', pixel: (x, X, Y) => KONSOL.diskus?.rita(x, X, Y) },
];
