// Konsoler i 3D, grupp B. Samma format som KONSOLFORMER i ../konsol-gl.js. Verktygen finns i ../gl-verktyg.js.
// TENKO ARIA (1992), TORA ELIPSO (1995), TENKO KASKAD (1997) och TENKO LUX (1998). Alla är egna designer. Modellenhet 1 = 10 cm.
import { $t } from '../../core/i18n.js';
import * as V from '../gl-verktyg.js';
import { T as text, TW, BIG, SMALL } from '../pix.js';
import { KONSOL as PIX } from '../konsoller.js';

const { TH, mat, glans, lyser, skugg, platta, staende, kloss, rund, kabel, styrkors, glimtSkarm, glimtEtikett, kropp, klamp01 } = V;

// ---------- egna småverktyg ----------
// en form (THREE.Shape i XY) som ligger platt: formens +y blir bakåt (−z), tjockleken går uppåt från y
function liggForm(g, form, tjock, m, x, y, z, bev = 0.03) {
  const T = TH(), geo = new T.ExtrudeGeometry(form, { depth: Math.max(0.002, tjock - 2 * bev), bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 3, curveSegments: 32 });
  geo.translate(0, 0, bev); geo.computeVertexNormals();
  const me = skugg(new T.Mesh(geo, m)); me.rotation.x = -Math.PI / 2; me.position.set(x, y, z); g.add(me); return me;
}
// en form sedd framifrån (XY = bredd/höjd i världen), djupet centrerat kring z
function staForm(g, form, djup, m, x, y, z, bev = 0.03) {
  const T = TH(), geo = new T.ExtrudeGeometry(form, { depth: Math.max(0.002, djup - 2 * bev), bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 3, curveSegments: 32 });
  geo.translate(0, 0, -(djup - 2 * bev) / 2); geo.computeVertexNormals();
  const me = skugg(new T.Mesh(geo, m)); me.position.set(x, y, z); g.add(me); return me;
}
// en liten pixelskylt (text eller sprite) som platt rektangel; ritaFn(ctx) ritar i en duk w×h pixlar
function skylt(w, h, ritaFn, hojd) {
  const T = TH(), c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d'); ritaFn(x);
  const tex = new T.CanvasTexture(c); tex.magFilter = T.NearestFilter; tex.minFilter = T.LinearFilter; tex.colorSpace = T.SRGBColorSpace; tex.generateMipmaps = false;
  return new T.Mesh(new T.PlaneGeometry((hojd * w) / h, hojd), new T.MeshStandardMaterial({ map: tex, transparent: true, alphaTest: 0.3, roughness: 0.5 }));
}
// textskylt med en färg per bokstav (färger upprepas)
function textSkylt(s, farger, hojd, F = BIG) {
  const up = F === BIG ? 2 : 1, w = TW(s, F) + 2, h = F.h + 2 + up;
  return skylt(w, h, (x) => { let cx = 1; [...s].forEach((ch, i) => { text(x, ch, cx, 1 + up, farger[i % farger.length], F); cx += TW(ch, F) + 1; }); }, hojd);
}
// liggande skylt (pekar uppåt) eller stående (pekar framåt)
const ligg = (me, g, x, y, z, rotZ = 0) => { me.rotation.x = -Math.PI / 2; me.rotation.z = rotZ; me.position.set(x, y, z); g.add(me); return me; };
const sta = (me, g, x, y, z) => { me.position.set(x, y, z); g.add(me); return me; };
// lokal punkt i en undergrupp → koordinat i föräldern (för kablar till handkontroller som är vridna)
const ut = (k, x, y, z) => { k.updateMatrix(); const v = new (TH().Vector3)(x, y, z).applyMatrix4(k.matrix); return [v.x, v.y, v.z]; };
const mjuk = (p) => p * p * (3 - 2 * p);
const oval = (rx, rz, hal = null) => { const T = TH(), f = new T.Shape(); f.absellipse(0, 0, rx, rz, 0, Math.PI * 2); if (hal) { const h = new T.Path(); h.absellipse(0, 0, hal[0], hal[1], 0, Math.PI * 2, true); f.holes.push(h); } return f; };
// cylinder som pekar framåt (rund knapp eller port på en framsida)
const rundFram = (g, r, h, m, x, y, z, seg = 24) => { const me = rund(g, r, h, m, x, y, z, seg); me.rotation.x = Math.PI / 2; return me; };
// pixelbildens hjälp (40×28-rutorna i tidslinjen)
const PR = (x, X, Y, W, H, f) => { if (W <= 0 || H <= 0) return; x.fillStyle = f; x.fillRect(Math.round(X), Math.round(Y), Math.round(W), Math.round(H)); };
const skuggaPix = (x, X, Y, w) => { PR(x, X + 2, Y, w - 4, 1, 'rgba(0,0,0,0.35)'); PR(x, X + 4, Y + 1, w - 8, 1, 'rgba(0,0,0,0.2)'); };

// ---------- 1992 TENKO ARIA: "mjuka hörnen" ----------
// Låg smörgul platta med mycket rundade hörn på en marinblå sockel, en marinblå rand runt midjan,
// en korallröd strömratt och ett pillerformat kassettfack. Handkontrollen är en korallröd trapets med
// en gräddvit tumskiva och tre varma knappar på en rak rad.
const MARIN = 0x1f2f55, KORALL = 0xe4684c, APRIKOS = 0xf2a05a, SMOR = 0xf0d27a, GRADDE = 0xf4ead2;
function trapetsKontroll(g, x, z, rot) {
  const T = TH(), k = new T.Group(); k.position.set(x, 0, z); k.rotation.y = rot; g.add(k);
  const kr = mat(KORALL, { roughness: 0.5 }), ma = mat(MARIN, { roughness: 0.55 }), H = 0.18, r = 0.15;
  // trapets: smal bakkant (formens +y), bred och rundad framkant
  const s = new T.Shape();
  s.moveTo(-0.44 + r, 0.24); s.lineTo(0.44 - r, 0.24); s.quadraticCurveTo(0.45, 0.24, 0.47, 0.24 - r);
  s.lineTo(0.6, -0.26 + r); s.quadraticCurveTo(0.63, -0.26, 0.6 - r, -0.26);
  s.lineTo(-0.6 + r, -0.26); s.quadraticCurveTo(-0.63, -0.26, -0.6, -0.26 + r);
  s.lineTo(-0.47, 0.24 - r); s.quadraticCurveTo(-0.45, 0.24, -0.44 + r, 0.24);
  liggForm(k, s, H, kr, 0, 0, 0, 0.06);
  // marinblå axellist längs bakkanten
  staende(k, 0.72, 0.07, 0.08, ma, 0, 0.07, -0.22, 0.035, 0.012);
  // gräddvit tumskiva med ett inpressat kors
  rund(k, 0.145, 0.02, ma, -0.33, H - 0.004, 0.03, 40);
  rund(k, 0.125, 0.04, mat(GRADDE, { roughness: 0.5 }), -0.33, H + 0.016, 0.03, 40);
  kloss(k, 0.17, 0.012, 0.035, ma, -0.33, H + 0.037, 0.03); kloss(k, 0.035, 0.012, 0.17, ma, -0.33, H + 0.037, 0.03);
  // tre knappar på en rak rad i varma toner, i en gräddvit list
  platta(k, 0.46, 0.15, 0.02, mat(GRADDE, { roughness: 0.5 }), 0.29, H - 0.008, 0.06, 0.07, 0.006);
  [SMOR, APRIKOS, 0xc84a32].forEach((c, i) => rund(k, 0.052, 0.06, glans(c), 0.15 + i * 0.14, H + 0.01, 0.06, 28));
  // ett litet skjutreglage i mitten
  platta(k, 0.12, 0.04, 0.02, ma, -0.06, H - 0.006, -0.1, 0.018, 0.005);
  return k;
}
// kassetten: marinblå med rundade hörn, ett tjockare korallrött grepp upptill och etiketten i en gräddvit ram
function mjukKassett(g) {
  const T = TH(), k = new T.Group(); g.add(k);
  const ma = mat(MARIN, { roughness: 0.55 }), W = 1.2, H = 1.02;
  staende(k, W, H, 0.2, ma, 0, 0, 0, 0.14, 0.03);
  staende(k, W + 0.04, 0.2, 0.25, mat(KORALL, { roughness: 0.5 }), 0, H - 0.17, 0, 0.09, 0.04);
  for (let i = 0; i < 9; i++) kloss(k, 0.025, 0.12, 0.02, mat(0xc45238), -0.4 + i * 0.1, H - 0.07, 0.126);
  staende(k, 0.98, 0.7, 0.02, mat(GRADDE, { roughness: 0.5 }), 0, 0.08, 0.1, 0.05, 0.006);
  const lapp = new T.Mesh(new T.PlaneGeometry(0.88, 0.62), new T.MeshStandardMaterial({ map: glimtEtikett('marcokart', 2.2), roughness: 0.45 }));
  lapp.position.set(0, 0.43, 0.112); k.add(lapp);
  return k;
}
function mjukaHornen(tel) {
  const T = TH(), g = new T.Group(), m = kropp(tel, '#e8c86a'), W = 2.3, D = 1.9;
  const ma = mat(MARIN, { roughness: 0.5 }), svart = mat(0x141418);
  // sockeln, kroppen och randen runt midjan
  platta(g, W - 0.16, D - 0.16, 0.1, ma, 0, 0, 0, 0.48, 0.03);
  platta(g, W, D, 0.46, m, 0, 0.06, 0, 0.58, 0.14);
  platta(g, W + 0.012, D + 0.012, 0.035, ma, 0, 0.15, 0, 0.586, 0.012);
  // kassettfacket: ett marinblått piller bak på toppen med springa och fjäderluckor
  const SZ = -0.4, TOP = 0.52;
  platta(g, 1.5, 0.48, 0.03, ma, 0, TOP - 0.012, SZ, 0.24, 0.012);
  kloss(g, 1.3, 0.02, 0.24, svart, 0, TOP + 0.012, SZ);
  for (const dz of [-0.065, 0.065]) kloss(g, 1.26, 0.01, 0.09, mat(0x2a3a62), 0, TOP + 0.022, SZ + dz);
  // korallröd strömratt till vänster, RESET till höger, en lampa
  rund(g, 0.17, 0.03, ma, -0.72, TOP, 0.28, 48);
  rund(g, 0.14, 0.09, glans(KORALL), -0.72, TOP + 0.05, 0.28, 48);
  kloss(g, 0.03, 0.02, 0.12, mat(GRADDE), -0.72, TOP + 0.1, 0.22);
  rund(g, 0.09, 0.03, ma, 0.72, TOP, 0.28, 32); rund(g, 0.07, 0.05, mat(GRADDE), 0.72, TOP + 0.03, 0.28, 32);
  rund(g, 0.025, 0.02, lyser(0x50ff80, 2.4), -0.46, TOP + 0.005, 0.42, 12);
  ligg(textSkylt($t('POWER'), ['#1f2f55'], 0.045, SMALL), g, -0.72, TOP + 0.004, 0.52);
  ligg(textSkylt($t('RESET'), ['#1f2f55'], 0.045, SMALL), g, 0.72, TOP + 0.004, 0.46);
  // luftspalter i mitten, namnet framme och tre prickar i korall, aprikos och smörgult under det
  for (let i = 0; i < 4; i++) kloss(g, 0.66, 0.008, 0.028, ma, 0, TOP + 0.002, 0.04 + i * 0.075);
  ligg(textSkylt($t('TENKO ARIA'), ['#1f2f55'], 0.07), g, 0, TOP + 0.004, 0.48);
  [KORALL, APRIKOS, SMOR].forEach((c, i) => rund(g, 0.026, 0.016, glans(c), -0.08 + i * 0.08, TOP + 0.002, 0.6, 20));
  // framsidan: två runda handkontrollsportar
  for (const px of [-0.32, 0.08]) { rundFram(g, 0.07, 0.03, ma, px, 0.32, D / 2 - 0.005, 32); rundFram(g, 0.045, 0.03, svart, px, 0.32, D / 2 + 0.006, 24); }
  // handkontrollen med sladd in i port 1
  const k = trapetsKontroll(g, 1.8, 1.7, -0.3);
  kabel(g, [ut(k, 0, 0.1, -0.27), ut(k, -0.1, 0.03, -0.6), [0.4, 0.03, 1.55], [-0.32, 0.03, 1.35], [-0.32, 0.32, D / 2 + 0.03]], mat(0x3a4670), 0.02);
  // kassetten: står bredvid → lyfts upp och sänks ner i facket
  const kass = mjukKassett(g);
  g.userData.satt = (o = 0) => {
    o = klamp01(o);
    const a = mjuk(Math.min(1, o / 0.6)), b = mjuk(Math.max(0, (o - 0.6) / 0.4));
    kass.position.set(-2.0 + a * 2.0, a * 0.95 - b * 0.55, 0.35 + a * (SZ - 0.35)); kass.rotation.y = 0.45 * (1 - a);
  };
  return g;
}

// ---------- 1995 TORA ELIPSO: "ovalen" ----------
// Låg limpa med stora hörnradier: espressobrun underdel, ett karamellfärgat däck ovanpå och en espressobrun
// oval skivlucka med rökfärgat fönster där skivan syns. Framsidan har ett hifi-galler av kopparribbor och
// två avlånga portar. Handkontrollen är en karamellfärgad halvmåne med två avlånga kopparknappar.
const KOPPAR = 0xc27a45, LINNE = 0xc99a64;
const koppar = (o = {}) => mat(KOPPAR, { metalness: 0.75, roughness: 0.3, clearcoat: 0.5, ...o });
function halvmane(g, x, z, rot) {
  const T = TH(), k = new T.Group(); k.position.set(x, 0, z); k.rotation.y = rot; g.add(k);
  const kr = mat(LINNE, { roughness: 0.5 }), esp = mat(0x3b2f2a, { roughness: 0.45 }), H = 0.2;
  const s = new T.Shape(); s.moveTo(-0.56, 0.18); s.lineTo(0.56, 0.18); s.absellipse(0, 0.18, 0.56, 0.48, 0, Math.PI, true);
  liggForm(k, s, H, kr, 0, 0, 0, 0.06);
  // axelgreppet: en bred espressobrun list längs den raka bakkanten
  staende(k, 0.9, 0.08, 0.1, esp, 0, 0.1, -0.2, 0.04, 0.015);
  // styrkorset på en espressobrun kvadrat med rundade hörn
  platta(k, 0.26, 0.26, 0.02, esp, -0.27, H - 0.006, 0.02, 0.06, 0.006);
  styrkors(k, 0.2, mat(0x1c1614), -0.27, H + 0.03, 0.02);
  // två avlånga kopparknappar som lutar mot tummen och en liten espressobrun under
  for (const [bx, bz] of [[0.2, 0.06], [0.37, -0.02]]) { const b = platta(k, 0.11, 0.07, 0.05, glans(KOPPAR, { metalness: 0.6 }), bx, H - 0.005, bz, 0.035, 0.012); b.rotation.z = 0.45; }
  rund(k, 0.035, 0.05, glans(0x3b2f2a), 0.3, H + 0.008, 0.16, 20);
  platta(k, 0.1, 0.045, 0.025, esp, 0, H - 0.005, 0.16, 0.02, 0.008);
  return k;
}
function ovalen(tel) {
  const T = TH(), g = new T.Group(), m = kropp(tel, '#3b2f2a'), W = 2.7, D = 1.9, H = 0.56;
  const fot = mat(0x1e1714, { roughness: 0.6 }), svart = mat(0x0e0b0a), linne = mat(LINNE, { roughness: 0.55 });
  // foten, underdelen och däcket ovanpå
  platta(g, W - 0.3, D - 0.3, 0.08, fot, 0, 0, 0, 0.4, 0.02);
  platta(g, W, D, 0.4, m, 0, 0.06, 0, 0.6, 0.1);
  platta(g, W - 0.14, D - 0.14, 0.12, linne, 0, H - 0.12, 0, 0.53, 0.05);
  // skivluckan: oval, gångjärn bak; under den en mörk brunn och skivan
  const LZ = -0.14, LRX = 0.74, LRZ = 0.54;
  liggForm(g, oval(LRX + 0.05, LRZ + 0.05, [LRX + 0.008, LRZ + 0.008]), 0.012, fot, 0, H - 0.006, LZ, 0.004);
  liggForm(g, oval(LRX + 0.008, LRZ + 0.008), 0.012, mat(0x141010), 0, H - 0.006, LZ, 0.004);
  const skivM = new T.MeshPhysicalMaterial({ color: 0xd8dce4, metalness: 0.9, roughness: 0.12, iridescence: 1, iridescenceIOR: 1.6, iridescenceThicknessRange: [200, 600] });
  rund(g, 0.5, 0.012, skivM, 0, H + 0.012, LZ, 48); rund(g, 0.08, 0.016, mat(0x2a2220), 0, H + 0.014, LZ, 24);
  const lucka = new T.Group(); lucka.position.set(0, H + 0.02, LZ - LRZ); g.add(lucka);
  liggForm(lucka, oval(LRX - 0.01, LRZ - 0.01, [0.48, 0.34]), 0.06, m, 0, 0, LRZ, 0.02);
  const rok = new T.MeshPhysicalMaterial({ color: 0x3a2a22, transparent: true, opacity: 0.5, roughness: 0.05, clearcoat: 1, clearcoatRoughness: 0.03, metalness: 0.1 });
  liggForm(lucka, oval(0.49, 0.35), 0.02, rok, 0, 0.03, LRZ, 0.004);
  // ett rakt kopparhandtag framtill på luckan
  platta(lucka, 0.3, 0.06, 0.025, koppar(), 0, 0.055, LRZ + LRZ - 0.06, 0.025, 0.006);
  // knappar: fyrkantig strömknapp i koppar till vänster, OPEN-skjutreglage och RESET till höger, två lampor
  platta(g, 0.2, 0.2, 0.02, fot, -1.0, H - 0.006, 0.12, 0.04, 0.006); platta(g, 0.15, 0.15, 0.05, glans(KOPPAR, { metalness: 0.6 }), -1.0, H, 0.12, 0.035, 0.012);
  platta(g, 0.08, 0.3, 0.012, svart, 1.0, H - 0.004, -0.02, 0.035, 0.004);
  platta(g, 0.12, 0.1, 0.05, koppar(), 1.0, H, -0.08, 0.04, 0.012);
  platta(g, 0.12, 0.08, 0.04, mat(0x3b2f2a), 1.0, H, 0.28, 0.03, 0.01);
  ligg(textSkylt($t('POWER'), ['#7a4a2a'], 0.04, SMALL), g, -1.0, H + 0.003, 0.3);
  ligg(textSkylt($t('OPEN'), ['#7a4a2a'], 0.04, SMALL), g, 1.0, H + 0.003, 0.2, 0);
  ligg(textSkylt($t('RESET'), ['#7a4a2a'], 0.035, SMALL), g, 1.0, H + 0.003, 0.4);
  rund(g, 0.022, 0.02, lyser(0xff9a40, 2.4), -0.8, H + 0.002, 0.34, 12); rund(g, 0.022, 0.02, lyser(0x60ff80, 2.4), -0.72, H + 0.002, 0.38, 12);
  // namnet framme på däcket
  ligg(textSkylt($t('TORA ELIPSO'), ['#3b2f2a'], 0.07), g, 0, H + 0.003, 0.66);
  // framsidan: två avlånga portar till vänster, ett galler av kopparribbor till höger
  const FZ = D / 2;
  for (const px of [-0.62, -0.26]) { staende(g, 0.28, 0.12, 0.04, svart, px, 0.18, FZ - 0.01, 0.04, 0.01); for (let i = 0; i < 4; i++) kloss(g, 0.025, 0.05, 0.02, koppar(), px - 0.075 + i * 0.05, 0.24, FZ + 0.008); }
  staende(g, 0.86, 0.2, 0.03, svart, 0.4, 0.14, FZ - 0.006, 0.03, 0.008);
  for (let i = 0; i < 13; i++) kloss(g, 0.026, 0.17, 0.03, koppar(), 0.04 + i * 0.06, 0.24, FZ + 0.005);
  const k = halvmane(g, 1.95, 1.7, -0.3);
  kabel(g, [ut(k, 0, 0.12, -0.22), ut(k, -0.1, 0.03, -0.55), [0.3, 0.03, 1.6], [-0.62, 0.03, 1.3], [-0.62, 0.24, FZ + 0.02]], mat(0x1e1714), 0.02);
  g.userData.satt = (o = 0) => { lucka.rotation.x = -klamp01(o) * 1.25; };
  return g;
}

// ---------- 1997 TENKO KASKAD: "trappan" ----------
// Tre staplade våningar i mörk skogsgrön plast, varje steg med en orange list i fogen. Den platta kassetten
// skjuts in vågrätt i en springa framtill i översta steget, två portar sitter långt isär i nedersta.
// Handkontrollen är en nästan kvadratisk grön platta med spaken i en nedsänkt brunn och tre knappar i en lodrät rad.
const SKOG = 0x2e4a3e, ORANGE = 0xe8782c;
function plattKontroll(g, x, z, rot) {
  const T = TH(), k = new T.Group(); k.position.set(x, 0, z); k.rotation.y = rot; g.add(k);
  const gron = mat(SKOG, { roughness: 0.5 }), kr = mat(0xece5d4, { roughness: 0.5 }), mork = mat(0x16201b), H = 0.2;
  // en nästan kvadratisk skogsgrön platta med en gräddvit ovansida och orange axellister bak
  platta(k, 0.92, 0.62, 0.18, gron, 0, 0, 0, 0.2, 0.05);
  platta(k, 0.8, 0.5, 0.025, kr, 0, 0.17, 0.01, 0.14, 0.008);
  for (const sd of [-1, 1]) staende(k, 0.3, 0.07, 0.08, mat(ORANGE, { roughness: 0.45 }), sd * 0.27, 0.07, -0.29, 0.035, 0.012);
  // spaken i en nedsänkt mörk brunn till vänster, med räfflad topp
  rund(k, 0.13, 0.012, mork, -0.22, H - 0.004, 0.02, 40);
  rund(k, 0.026, 0.08, mork, -0.22, H + 0.04, 0.02, 12);
  rund(k, 0.08, 0.04, mat(0x2a3a32, { roughness: 0.85 }), -0.22, H + 0.09, 0.02, 10);
  // ett litet styrkors i mitten nertill
  styrkors(k, 0.14, gron, 0.04, H + 0.008, 0.13);
  // tre knappar i en lodrät rad längs högerkanten, i två orange toner
  [ORANGE, 0xf4a860, ORANGE].forEach((c, i) => rund(k, 0.05, 0.05, glans(c), 0.29, H + 0.004, -0.13 + i * 0.13, 24));
  platta(k, 0.09, 0.035, 0.02, gron, 0.04, H - 0.002, -0.1, 0.016, 0.005);
  return k;
}
// kassetten: platt gräddvit bricka med ett orange grepp i änden som sticker ut, etiketten på ovansidan
const KW = 1.0, KD = 0.72, KH = 0.1;
function trappKassett(g) {
  const T = TH(), k = new T.Group(); g.add(k);
  platta(k, KW, KD, KH, mat(0xe8e1d0, { roughness: 0.55 }), 0, -KH / 2, 0, 0.05, 0.02);
  platta(k, KW + 0.04, 0.12, KH + 0.03, mat(ORANGE, { roughness: 0.5 }), 0, -KH / 2 - 0.015, KD / 2 - 0.05, 0.04, 0.012);
  for (let i = 0; i < 5; i++) kloss(k, 0.02, 0.012, 0.1, mat(0xc05a1c), -0.2 + i * 0.1, KH / 2 + 0.017, KD / 2 - 0.05);
  const lapp = new T.Mesh(new T.PlaneGeometry(0.7, 0.5), new T.MeshStandardMaterial({ map: glimtEtikett('marco64', 1.6), roughness: 0.45 }));
  lapp.rotation.x = -Math.PI / 2; lapp.position.set(0, KH / 2 + 0.002, -0.06); k.add(lapp);
  return k;
}
function trappan(tel) {
  const T = TH(), g = new T.Group(), m = kropp(tel, '#2e4a3e'), W = 2.6, D = 1.9;
  const or = mat(ORANGE, { roughness: 0.4 }), mork = mat(0x16201b), svart = mat(0x0a0c0b);
  // tre våningar, med en orange list i varje fog
  platta(g, W, D, 0.26, m, 0, 0, 0, 0.2, 0.05);
  platta(g, W - 0.3, 1.47, 0.025, or, 0, 0.255, -0.2, 0.17, 0.008);
  platta(g, W - 0.34, 1.43, 0.2, m, 0, 0.27, -0.21, 0.16, 0.045);
  platta(g, W - 0.92, 0.99, 0.025, or, 0, 0.465, -0.42, 0.14, 0.008);
  platta(g, W - 0.96, 0.95, 0.2, m, 0, 0.48, -0.43, 0.13, 0.045);
  // kassettspringan i översta stegets framsida: orange ram och svart öppning
  const FZ = -0.43 + 0.95 / 2, SY = 0.58, UT = 0.2;
  staende(g, 1.26, 0.17, 0.02, or, 0, SY - 0.085, FZ + 0.002, 0.05, 0.006);
  kloss(g, 1.1, 0.12, 0.04, mat(0x050606, { roughness: 0.95, clearcoat: 0 }), 0, SY, FZ + 0.014);
  // översta stegets tak: luftspalter och en liten orange trappa som märke
  for (let i = 0; i < 7; i++) kloss(g, 0.03, 0.008, 0.42, mork, 0.2 + i * 0.07, 0.682, -0.5);
  for (let i = 0; i < 3; i++) platta(g, 0.07 + i * 0.07, 0.06, 0.012 + i * 0.012, or, -0.5 + i * 0.035, 0.678, -0.5, 0.015, 0.004);
  // mittensteget: skjutreglage för ström till vänster, RESET till höger, namnet i mitten
  const T2 = 0.47;
  platta(g, 0.34, 0.1, 0.012, svart, -0.78, T2 - 0.004, 0.3, 0.04, 0.004); platta(g, 0.12, 0.13, 0.05, or, -0.86, T2, 0.3, 0.03, 0.01);
  platta(g, 0.16, 0.12, 0.04, mat(0xd8d0bc), 0.78, T2, 0.3, 0.04, 0.012);
  ligg(textSkylt($t('POWER'), ['#e8782c'], 0.045, SMALL), g, -0.78, T2 + 0.003, 0.43); ligg(textSkylt($t('RESET'), ['#e8782c'], 0.045, SMALL), g, 0.78, T2 + 0.003, 0.43);
  ligg(textSkylt($t('TENKO KASKAD'), ['#e8782c'], 0.06), g, 0, T2 + 0.003, 0.4);
  rund(g, 0.025, 0.02, lyser(0xffb040, 2.6), -0.55, T2 + 0.002, 0.3, 12);
  // ventilationsspår på sidorna av mittensteget
  for (const sd of [-1, 1]) for (let i = 0; i < 6; i++) kloss(g, 0.02, 0.1, 0.06, mork, sd * (W / 2 - 0.17), 0.37, -0.6 + i * 0.12);
  // två handkontrollsportar långt isär i nedersta stegets framkant
  for (const px of [-0.9, 0.9]) { staende(g, 0.3, 0.13, 0.04, mork, px, 0.06, D / 2 - 0.01, 0.04, 0.01); kloss(g, 0.2, 0.05, 0.02, or, px, 0.125, D / 2 + 0.008); }
  // handkontrollen med sladd in i port 1
  const k = plattKontroll(g, 2.15, 1.7, -0.35);
  kabel(g, [ut(k, 0, 0.1, -0.31), ut(k, -0.15, 0.03, -0.7), [0.2, 0.03, 1.6], [-0.9, 0.03, 1.4], [-0.9, 0.125, D / 2 + 0.02]], mat(0xb8b0a0), 0.02);
  // kassetten: står bredvid → läggs ner framför springan → skjuts in
  const kass = trappKassett(g), framfor = FZ + KD / 2 + 0.3, inne = FZ - KD / 2 + UT;
  g.userData.satt = (o = 0) => {
    o = klamp01(o);
    const a = mjuk(Math.min(1, o / 0.55)), b = mjuk(Math.max(0, (o - 0.55) / 0.45));
    kass.position.set(-2.1 + a * 2.1, KD / 2 + 0.07 + a * (SY - KD / 2 - 0.07), 0.6 + a * (framfor - 0.6) + b * (inne - framfor));
    kass.rotation.set((Math.PI / 2) * (1 - a), 0.45 * (1 - a), 0, 'YXZ');
  };
  return g;
}

// ---------- 1998 TENKO LUX: "valvfickan" ----------
// Stående fickkonsol med valvformad topp i genomskinlig flaskgrön plast. Skärmramen följer valvet, och under
// skärmen sitter kontrollerna symmetriskt: tumskivan i mitten och två gräddvita knappar på var sida. Högtalaren
// är en rad springor längst ner i mitten. Kassetten skjuts in i ett fack på baksidan där etiketten syns.
function valvficka(tel) {
  const T = TH(), g = new T.Group(), w = 0.86, h = 1.34, d = 0.26, fram = d / 2, r = 0.12, av = 0.24;
  const m = tel.kropp ? kropp(tel, '#2f8a6a') : new T.MeshPhysicalMaterial({ color: 0x5ab896, transmission: 0.55, thickness: 0.3, roughness: 0.22, ior: 1.45, clearcoat: 1, clearcoatRoughness: 0.08, attenuationColor: new T.Color(0x0e5a44), attenuationDistance: 0.6 });
  const mork = mat(0x1e3a32, { roughness: 0.45 }), gradde = glans(0xf2ead8);
  // valv: rak nederkant med rundade hörn, raka sidor och en elliptisk båge överst
  const valv = (bw, y0, y1, bh, rr) => {
    const s = new T.Shape(); s.moveTo(-bw / 2 + rr, y0); s.lineTo(bw / 2 - rr, y0); s.quadraticCurveTo(bw / 2, y0, bw / 2, y0 + rr);
    s.lineTo(bw / 2, y1 - bh); s.absellipse(0, y1 - bh, bw / 2, bh, 0, Math.PI, false); s.lineTo(-bw / 2, y0 + rr); s.quadraticCurveTo(-bw / 2, y0, -bw / 2 + rr, y0); return s;
  };
  staForm(g, valv(w - 0.06, 0.03, h - 0.03, av, r), d, m, 0, 0, 0, 0.03);
  if (!tel.kropp) { kloss(g, w - 0.18, h - 0.42, 0.03, mat(0x1e3448, { roughness: 0.6 }), 0, 0.62, -0.02); for (const [cx, cy] of [[-0.14, 0.45], [0.14, 0.3], [0.0, 0.8]]) kloss(g, 0.12, 0.1, 0.04, mat(0x101012), cx, cy, -0.04); }
  // skärmramen följer valvet; skärmen, lampan överst i valvet och namnet under skärmen
  staForm(g, valv(0.66, 0.6, 1.26, 0.22, 0.05), 0.02, mat(0x18221e, { roughness: 0.3, clearcoat: 1 }), 0, 0, fram + 0.004, 0.006);
  const sk = glimtSkarm('fickmonster', 0.46, 0.414); sk.me.position.set(0, 0.9, fram + 0.016); g.add(sk.me);
  rundFram(g, 0.014, 0.01, lyser(0x60ff80, 2.4), 0, 1.18, fram + 0.016, 12);
  sta(textSkylt($t('TENKO LUX'), ['#f4e6d4'], 0.036, SMALL), g, 0, 0.645, fram + 0.016);
  // kontrollerna i en symmetrisk rad: knapp, knapp, tumskiva, knapp, knapp
  rundFram(g, 0.13, 0.02, mork, 0, 0.38, fram + 0.004, 40);
  rundFram(g, 0.112, 0.03, mat(0x2a4a40), 0, 0.38, fram + 0.014, 40);
  styrkors(g, 0.17, mat(0x0e1a16), 0, 0.38, fram + 0.03); g.children.slice(-2).forEach((k) => (k.rotation.x = Math.PI / 2));
  for (const bx of [-0.33, -0.2, 0.2, 0.33]) { rundFram(g, 0.052, 0.014, mork, bx, 0.38, fram + 0.002, 24); rundFram(g, 0.042, 0.045, gradde, bx, 0.38, fram + 0.014, 24); }
  // två små avlånga knappar längst ner på var sida och högtalarspringorna i mitten
  for (const sx of [-0.26, 0.26]) staende(g, 0.11, 0.035, 0.03, mork, sx, 0.15, fram, 0.017, 0.006);
  for (let i = 0; i < 5; i++) kloss(g, 0.016, 0.1, 0.01, mat(0x0e1a16), -0.08 + i * 0.04, 0.17, fram + 0.001);
  // strömbrytaren på vänster sida och en snodd-ögla upptill till höger
  kloss(g, 0.03, 0.12, 0.07, mork, -w / 2 - 0.005, 0.95, 0);
  const ogla = new T.Mesh(new T.TorusGeometry(0.035, 0.012, 8, 20), mork); ogla.position.set(w / 2 - 0.09, h - 0.1, 0); ogla.rotation.y = Math.PI / 2; g.add(ogla);
  // baksidan: kassettfacket med den gräddvita kassetten och etiketten
  staende(g, 0.6, 0.6, 0.02, mat(0x18221e, { roughness: 0.4 }), 0, 0.36, -d / 2 - 0.004, 0.05, 0.006);
  staende(g, 0.52, 0.52, 0.06, mat(0xf0e8d6, { roughness: 0.5 }), 0, 0.4, -d / 2 - 0.02, 0.04, 0.01);
  for (let i = 0; i < 4; i++) kloss(g, 0.4, 0.014, 0.012, mat(0xc8bea8), 0, 0.44 + i * 0.024, -d / 2 - 0.056);
  const lapp = new T.Mesh(new T.PlaneGeometry(0.42, 0.378), new T.MeshStandardMaterial({ map: glimtEtikett('fickmonster', 1.0), roughness: 0.5 }));
  lapp.rotation.y = Math.PI; lapp.position.set(0, 0.7, -d / 2 - 0.051); g.add(lapp);
  g.userData.tick = sk.tick;
  return g;
}

// ---------- pixelbilder 40×28 (tidslinjen) ----------
// TORA ELIPSO: espressobrun limpa med karamellfärgat däck, oval lucka med rökfönster, kopparribbor fram
function ovalenPixel(x, X, Y) {
  skuggaPix(x, X + 1, Y + 25, 38);
  PR(x, X + 5, Y + 24, 30, 1, '#140f0d');
  // underdelen sedd framifrån, med rundade hörn
  PR(x, X + 3, Y + 17, 34, 7, '#3b2f2a'); PR(x, X + 2, Y + 18, 36, 5, '#3b2f2a'); PR(x, X + 3, Y + 23, 34, 1, '#2a211d');
  PR(x, X + 2, Y + 18, 1, 5, '#4a3c35'); PR(x, X + 37, Y + 18, 1, 5, '#2a211d');
  // däcket ovanpå
  PR(x, X + 6, Y + 9, 28, 1, '#e0b880'); PR(x, X + 4, Y + 10, 32, 1, '#d8aa72'); PR(x, X + 3, Y + 11, 34, 5, '#c99a64'); PR(x, X + 4, Y + 16, 32, 1, '#a87a48');
  // luckan: espressobrun oval med rökfönster
  for (let j = -3; j <= 3; j++) { const w = Math.round(Math.sqrt(Math.max(0, 1 - (j / 3.5) ** 2)) * 10); PR(x, X + 19 - w, Y + 12 + j * 0.8, w * 2, 1, '#3b2f2a'); }
  for (let j = -2; j <= 2; j++) { const w = Math.round(Math.sqrt(Math.max(0, 1 - (j / 2.5) ** 2)) * 7); PR(x, X + 19 - w, Y + 12 + j * 0.8, w * 2, 1, j < 0 ? '#5a4a52' : '#463a40'); }
  PR(x, X + 15, Y + 11, 4, 1, '#9ab0c8'); PR(x, X + 17, Y + 15, 4, 1, '#c27a45');
  // strömknapp, OPEN, lampor och namnet
  PR(x, X + 5, Y + 12, 3, 2, '#d08a55'); PR(x, X + 32, Y + 11, 2, 3, '#d08a55'); PR(x, X + 32, Y + 14, 2, 1, '#3b2f2a'); PR(x, X + 9, Y + 13, 1, 1, '#60ff80');
  PR(x, X + 15, Y + 16, 8, 1, '#7a5a40');
  // framsidan: två portar till vänster, kopparribbor till höger
  PR(x, X + 6, Y + 19, 4, 2, '#0e0b0a'); PR(x, X + 12, Y + 19, 4, 2, '#0e0b0a');
  PR(x, X + 19, Y + 18, 15, 4, '#0e0b0a'); for (let i = 0; i < 7; i++) PR(x, X + 20 + i * 2, Y + 18, 1, 4, '#c27a45');
}
// TENKO LUX: genomskinlig flaskgrön med valvtopp, kontrollerna symmetriskt under skärmen
function valvfickaPixel(x, X, Y) {
  skuggaPix(x, X + 12, Y + 26, 17);
  const K = '#5ab896', L = '#9ad8be', M = '#2f8a6a';
  PR(x, X + 18, Y, 5, 1, K); PR(x, X + 16, Y + 1, 9, 1, K); PR(x, X + 15, Y + 2, 11, 1, K); PR(x, X + 14, Y + 3, 13, 22, K);
  PR(x, X + 15, Y + 25, 11, 1, M); PR(x, X + 26, Y + 3, 1, 22, M); PR(x, X + 25, Y + 2, 1, 1, M);
  PR(x, X + 14, Y + 3, 1, 21, L); PR(x, X + 15, Y + 2, 1, 1, L); PR(x, X + 16, Y + 1, 2, 1, L); PR(x, X + 18, Y, 3, 1, L);
  PR(x, X + 18, Y + 2, 5, 1, '#18221e'); PR(x, X + 16, Y + 3, 9, 1, '#18221e'); PR(x, X + 15, Y + 4, 11, 11, '#18221e');
  PR(x, X + 16, Y + 5, 9, 7, '#a8d8e8'); PR(x, X + 17, Y + 9, 7, 2, '#68a050'); PR(x, X + 19, Y + 7, 2, 2, '#e0e8f0'); PR(x, X + 20, Y + 2, 1, 1, '#60ff80');
  PR(x, X + 17, Y + 13, 7, 1, '#f4e6d4');
  // knapp, knapp, tumskiva, knapp, knapp
  PR(x, X + 19, Y + 16, 3, 3, '#1e3a32'); PR(x, X + 20, Y + 16, 1, 3, '#0e1a16'); PR(x, X + 19, Y + 17, 3, 1, '#0e1a16');
  for (const bx of [15, 17, 23, 25]) PR(x, X + bx, Y + 17, 1, 1, '#f2ead8');
  PR(x, X + 16, Y + 22, 2, 1, '#1e3a32'); PR(x, X + 23, Y + 22, 2, 1, '#1e3a32');
  for (let i = 0; i < 3; i++) PR(x, X + 19 + i, Y + 21, 1, 2, '#1e3a32');
}

export const KONSOLER = [
  { id: 'konsol-snes', namn: $t('TENKO ARIA'), forebild: 'Egen design: låg smörgul platta med mjuka hörn och marinblå rand', ar: 1992, glimt: 'marcokart', bygg: mjukaHornen, oppna: [$t('KASSETTEN'), 0],
    info: 'Smörgul med mjuka hörn och en marinblå rand. Korallröd strömratt, och kassetten trycks ner i ett pillerformat fack. Korallröd trapetskontroll med tre knappar på rad.',
    pixel: (x, X, Y) => PIX.aria.rita(x, X, Y) },
  { id: 'konsol-saturnus', namn: $t('TORA ELIPSO'), forebild: 'Egen design: espressobrun limpa med karamelldäck, oval lucka och kopparribbor', ar: 1995, glimt: 'segorally', bygg: ovalen, oppna: [$t('SKIVLUCKAN'), 0],
    info: 'Espressobrun limpa med ett karamellfärgat däck. Skivan syns genom ett rökfärgat fönster i den ovala luckan, och fram sitter ett galler av kopparribbor.',
    pixel: ovalenPixel },
  { id: 'konsol-n64', namn: $t('TENKO KASKAD'), forebild: 'Egen design: skogsgrön trappa i tre steg med kassettspringa fram', ar: 1997, glimt: 'marco64', bygg: trappan, oppna: [$t('KASSETTEN'), 0],
    info: 'Skogsgrön i tre steg med orange lister. Den platta kassetten skjuts in i en springa framtill. Kvadratisk grön handkontroll med tre knappar i rad.',
    pixel: (x, X, Y) => PIX.kaskad.rita(x, X, Y) },
  { id: 'konsol-gbc', namn: $t('TENKO LUX'), forebild: 'Egen design: stående valvficka i genomskinlig flaskgrön plast med symmetriska kontroller', ar: 1998, glimt: 'fickmonster', bygg: valvficka, oppna: null,
    info: 'Genomskinlig flaskgrön med valvformad topp och färgskärm, där spelet syns live. Tumskivan sitter i mitten med två knappar på var sida.',
    pixel: valvfickaPixel },
];
