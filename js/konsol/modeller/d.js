// Konsoler i 3D, grupp D. Samma format som KONSOLFORMER i ../konsol-gl.js. Verktygen finns i ../gl-verktyg.js.
// Alla fyra är egna påhittade industridesigner (2006–2014), var och en från sin tillverkare.
import { $t } from '../../core/i18n.js';
import * as V from '../gl-verktyg.js';
import { KONSOL } from '../konsoller.js';

const { TH, mat, glans, lyser, skugg, platta, staende, kloss, rund, glimtSkarm, glimtEtikett, kropp, klamp01 } = V;

// ---------- gemensamma hjälpare ----------
// framprofil (form i XY) som dras ut bakåt längs z, centrerad kring z0
function profilZ(g, form, djup, m, z0 = 0, bev = 0.03) {
  const T = TH(), geo = new T.ExtrudeGeometry(form, { depth: djup - 2 * bev, bevelEnabled: bev > 0, bevelThickness: bev, bevelSize: bev, bevelSegments: 3, curveSegments: 32 });
  geo.translate(0, 0, -(djup - 2 * bev) / 2); geo.computeVertexNormals();
  const me = skugg(new T.Mesh(geo, m)); me.position.z = z0; g.add(me); return me;
}
// planritning (form sedd uppifrån: formens x = x, formens y = framåt +z) som dras upp längs y; botten på y0, höjd hojd
function planY(g, form, hojd, m, y0 = 0, bev = 0.03, seg = 3) {
  const T = TH(), geo = new T.ExtrudeGeometry(form, { depth: Math.max(0.001, hojd - 2 * bev), bevelEnabled: bev > 0, bevelThickness: bev, bevelSize: bev, bevelSegments: seg, curveSegments: 64 });
  geo.computeVertexNormals();
  const me = skugg(new T.Mesh(geo, m)); me.rotation.x = Math.PI / 2; me.position.y = y0 + hojd - bev; g.add(me); return me;
}
// ellips i planet, mitt i (cx, cz)
function ellips(cx, cz, rx, rz) { const s = new (TH().Shape)(); s.absellipse(cx, cz, rx, rz, 0, Math.PI * 2, false); return s; }
// månghörning med rundade hörn
function rundPoly(pts, r) {
  const s = new (TH().Shape)(), n = pts.length;
  for (let i = 0; i < n; i++) {
    const [px, py] = pts[(i + n - 1) % n], [cx, cy] = pts[i], [nx, ny] = pts[(i + 1) % n];
    const l1 = Math.hypot(px - cx, py - cy), l2 = Math.hypot(nx - cx, ny - cy), rr = Math.min(r, l1 / 2, l2 / 2);
    const ax = cx + ((px - cx) / l1) * rr, ay = cy + ((py - cy) / l1) * rr, bx = cx + ((nx - cx) / l2) * rr, by = cy + ((ny - cy) / l2) * rr;
    if (i) s.lineTo(ax, ay); else s.moveTo(ax, ay);
    s.quadraticCurveTo(cx, cy, bx, by);
  }
  s.closePath(); return s;
}
// perforerat galler (plast med små hål) som upprepad textur; rep = rutor per modellenhet
function gallerMat(bas, hal, rep = 8, o = {}) {
  const T = TH(), c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d');
  x.fillStyle = bas; x.fillRect(0, 0, 32, 32); x.fillStyle = hal;
  for (const [cx, cy] of [[8, 8], [24, 8], [0, 24], [16, 24], [32, 24]]) { x.beginPath(); x.arc(cx, cy, 4.2, 0, Math.PI * 2); x.fill(); }
  const tex = new T.CanvasTexture(c); tex.wrapS = tex.wrapT = T.RepeatWrapping; tex.repeat.set(rep, rep); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4;
  return mat(0xffffff, { map: tex, roughness: 0.6, clearcoat: 0.1, ...o });
}
// liten text på en genomskinlig platta, läses framifrån
function textYta(text, w, h, farg, vikt = 'bold', o = {}) {
  const T = TH(), c = document.createElement('canvas'); c.width = 512; c.height = Math.max(16, Math.round((512 * h) / w)); const x = c.getContext('2d');
  let fs = c.height * 0.8; x.font = `${vikt} ${fs}px Arial, sans-serif`;
  const bw = x.measureText(text).width; if (bw > 490) { fs *= 490 / bw; x.font = `${vikt} ${fs}px Arial, sans-serif`; }
  x.fillStyle = farg; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, 256, c.height / 2 + fs * 0.05);
  const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4;
  return new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.3, metalness: 0.4, ...o }));
}
// liggande speldisk (botten skimrar, ovansidan har spelets etikett); mitt i origo
function disk(glimt, kant = null) {
  const T = TH(), d = new T.Group();
  const skiv = new T.MeshPhysicalMaterial({ color: 0xd8dce4, metalness: 0.9, roughness: 0.12, iridescence: 1, iridescenceIOR: 1.6, iridescenceThicknessRange: [200, 600] });
  rund(d, 0.6, 0.012, skiv, 0, 0, 0, 48);
  const lapp = new T.Mesh(new T.RingGeometry(0.1, 0.58, 48), new T.MeshStandardMaterial({ map: glimtEtikett(glimt), roughness: 0.45 }));
  lapp.rotation.x = -Math.PI / 2; lapp.position.y = 0.0075; d.add(lapp);
  if (kant != null) { const k = new T.Mesh(new T.RingGeometry(0.52, 0.585, 48), new T.MeshStandardMaterial({ color: kant, roughness: 0.4 })); k.rotation.x = -Math.PI / 2; k.position.y = 0.008; d.add(k); }
  rund(d, 0.1, 0.016, mat(0xb8bcc4), 0, 0, 0, 24);
  return d;
}
// rund knapp som tittar framåt (+z), eller åt vinkeln rotY runt y
function knappZ(g, r, h, m, x, y, z, rotY = 0) { const b = rund(g, r, h, m, x, y, z); b.rotation.order = 'YXZ'; b.rotation.set(Math.PI / 2, rotY, 0); return b; }
// spak: fot, hals och knopp (liggande kontroll, botten på y)
function spak(k, x, y, z, fot, knopp) {
  rund(k, 0.075, 0.03, fot, x, y, z); rund(k, 0.03, 0.07, fot, x, y + 0.04, z, 12);
  rund(k, 0.075, 0.03, knopp, x, y + 0.085, z); rund(k, 0.055, 0.008, mat(0x3a3c42, { roughness: 0.95 }), x, y + 0.102, z);
}
const kGrupp = (g, x, z, rot) => { const k = new (TH().Group)(); k.position.set(x, 0, z); k.rotation.y = rot; g.add(k); return k; };
// små pixelhjälpare för 40×28-bilderna
const pR = (x, X, Y, W, H, f) => { if (W <= 0 || H <= 0) return; x.fillStyle = f; x.fillRect(Math.round(X), Math.round(Y), Math.round(W), Math.round(H)); };
const pP = (x, X, Y, f) => pR(x, X, Y, 1, 1, f);
const pSkugga = (x, X, Y, w) => { pR(x, X + 2, Y, w - 4, 1, 'rgba(0,0,0,0.35)'); pR(x, X + 4, Y + 1, w - 8, 1, 'rgba(0,0,0,0.2)'); };

// ---------- 2006 AXIOM PARABOL: champagnefärgad trapets (smalnar uppåt) på fyra kopparfötter, chokladbrun utåtbuktande frontpanel ----------
const X2 = { kropp: '#b8975e', choklad: 0x3a2620, koppar: 0xc07a4a, barn: 0xffb43a, ljus: 0xe6d6b4 };
function parabolKontroll(g, x, z, rot) {
  const k = kGrupp(g, x, z, rot), champ = mat(X2.ljus, { roughness: 0.35, metalness: 0.35 }), brun = glans(X2.choklad, { roughness: 0.3 }), koppar = mat(X2.koppar, { metalness: 0.85, roughness: 0.3 });
  // halvmåne: rak bakkant, rund båge mot spelaren
  const halv = [[0.62, -0.22]]; for (let i = 1; i < 12; i++) { const t = (i / 12) * Math.PI; halv.push([0.62 * Math.cos(t), -0.22 + 0.56 * Math.sin(t)]); } halv.push([-0.62, -0.22]);
  planY(k, rundPoly(halv, 0.1), 0.16, champ, 0, 0.06);
  planY(k, rundPoly([[-0.5, -0.17], [0.5, -0.17], [0.5, -0.08], [-0.5, -0.08]], 0.04), 0.02, brun, 0.155, 0.006);   // chokladbrun list längs bakkanten
  for (const s of [-1, 1]) platta(k, 0.34, 0.08, 0.08, brun, s * 0.32, 0.05, -0.25, 0.03, 0.015);                         // axelknappar
  V.styrkors(k, 0.15, brun, -0.36, 0.18, 0.02);
  [[0.24, 0.02, X2.barn], [0.36, -0.01, X2.koppar], [0.47, 0.04, X2.choklad]].forEach(([bx, bz, c]) => rund(k, 0.038, 0.05, glans(c), bx, 0.17, bz));   // tre knappar i rad
  for (const s of [-1, 1]) spak(k, s * 0.17, 0.14, 0.18, brun, koppar);
  kloss(k, 0.08, 0.012, 0.02, lyser(X2.barn, 1.4), 0, 0.177, -0.02);
  return k;
}
function parabol(tel) {
  const T = TH(), g = new T.Group(), m = kropp(tel, X2.kropp);
  const brun = glans(X2.choklad, { roughness: 0.3 }), brunM = mat(X2.choklad, { roughness: 0.65 }), koppar = mat(X2.koppar, { metalness: 0.85, roughness: 0.3 }), svart = mat(0x120e0c, { roughness: 0.7 });
  const yB = 0.17, H = 0.58, BU = 1.32, BO = 1.04, D = 2.2, z0 = -0.12, fram = z0 + D / 2, ytop = yB + H + 0.03;
  // kroppen: trapets sedd framifrån (smalnar uppåt), utdragen bakåt
  profilZ(g, rundPoly([[-BU, yB], [BU, yB], [BO, yB + H], [-BO, yB + H]], 0.1), D, m, z0, 0.03);
  kloss(g, 2.3, 0.05, D - 0.4, svart, 0, yB - 0.01, z0);                                         // mörk skugglist under
  for (const sx of [-1.08, 1.08]) for (const sz of [z0 - 0.82, z0 + 0.82]) rund(g, 0.12, yB, koppar, sx, yB / 2, sz, 32);   // kopparfötter
  // frontpanelen: chokladbrun och utåtbuktande
  const hb = 0.98, c = 0.12, zf = (x) => fram + c * (1 - (x / hb) ** 2), vinkelFram = (x) => Math.atan((2 * c * x) / (hb * hb));
  const langsFram = (x0, x1, ut0, ut1) => {
    const s = new T.Shape(), n = 32;
    for (let i = 0; i <= n; i++) { const xx = x0 + ((x1 - x0) * i) / n; if (i) s.lineTo(xx, zf(xx) + ut1); else s.moveTo(xx, zf(xx) + ut1); }
    for (let i = n; i >= 0; i--) { const xx = x0 + ((x1 - x0) * i) / n; s.lineTo(xx, zf(xx) + ut0); }
    s.closePath(); return s;
  };
  planY(g, langsFram(-0.94, 0.94, -0.14, -0.025), 0.36, brun, 0.27, 0.025);   // (fasen lägger 0,025 utåt)
  for (const yy of [0.262, 0.628]) planY(g, langsFram(-0.96, 0.96, -0.06, 0.004), 0.012, koppar, yy, 0.003);   // kopparkanter
  // skivspringan och skivlådan som glider ut
  planY(g, langsFram(-0.82, 0.2, -0.03, 0.008), 0.06, svart, 0.47, 0.004);
  const lada = new T.Group(); g.add(lada);
  planY(lada, langsFram(-0.8, 0.18, -0.06, 0.016), 0.045, mat(X2.ljus, { metalness: 0.5, roughness: 0.25 }), 0.478, 0.006);
  platta(lada, 1.0, 1.3, 0.03, brunM, -0.31, 0.482, zf(-0.31) - 0.68, 0.05, 0.01);
  rund(lada, 0.62, 0.008, mat(0x1a120e), -0.31, 0.516, zf(-0.31) - 0.72, 48);
  const skivan = disk('gruvkraft', X2.barn); skivan.position.set(-0.31, 0.526, zf(-0.31) - 0.72); lada.add(skivan);
  // rak bärnstensgul lampa, fyrkantig strömknapp och utmatning, märket
  planY(g, langsFram(0.3, 0.86, -0.01, 0.006), 0.016, lyser(X2.barn, 1.6), 0.36, 0.002);
  for (const [bx, w] of [[0.5, 0.1], [0.74, 0.14]]) { const b = kloss(g, w, 0.07, 0.03, koppar, bx, 0.5, zf(bx)); b.rotation.y = -vinkelFram(bx); }
  const mark = textYta($t('AXIOM PARABOL'), 0.5, 0.06, '#e6d6b4'); mark.rotation.y = -vinkelFram(-0.5); mark.position.set(-0.5, 0.36, zf(-0.5) + 0.006); g.add(mark);
  // ovansidan: kopparlist fram och perforerat galler bak
  kloss(g, 2.06, 0.008, 0.035, koppar, 0, ytop + 0.002, fram - 0.2);
  platta(g, 1.7, 0.9, 0.012, gallerMat('#8a7a5e', '#1a120e', 12), 0, ytop - 0.004, z0 - 0.4, 0.05, 0.004);
  // baksidan: avlånga ventiler och uttag
  for (let i = 0; i < 7; i++) kloss(g, 0.08, 0.3, 0.02, svart, -0.95 + i * 0.13, 0.42, z0 - D / 2 - 0.01);
  kloss(g, 0.3, 0.14, 0.02, svart, 0.5, 0.42, z0 - D / 2 - 0.01); kloss(g, 0.14, 0.1, 0.02, svart, 0.85, 0.42, z0 - D / 2 - 0.01);
  parabolKontroll(g, 1.7, 1.75, -0.28);
  g.userData.satt = (o = 0) => { lada.position.z = klamp01(o) * 1.45; };
  return g;
}

// ---------- 2008 HOSHI SPICA: tvåfärgad kiselsten, vinröd och matt ovanpå, sandstensgrå under, mässingsfog runt midjan ----------
const N3 = { kropp: '#6a2630', sten: 0x8c8379, massing: 0xc9a35a, varm: 0xfff0dc };
const N3massing = () => mat(N3.massing, { metalness: 0.7, roughness: 0.42, clearcoat: 0 });
function spicaKontroll(g, x, z, rot) {
  const T = TH(), k = kGrupp(g, x, z, rot), vin = mat(0x6a2630, { roughness: 0.55 }), sten = mat(N3.sten, { roughness: 0.85, clearcoat: 0 }), mork = mat(0x3a1a1e, { roughness: 0.55 }), massing = N3massing();
  planY(k, ellips(0, -0.02, 0.56, 0.28), 0.17, vin, 0, 0.07);
  for (const s of [-1, 1]) planY(k, ellips(s * 0.44, 0.11, 0.2, 0.22), 0.15, sten, 0, 0.065);
  for (const s of [-1, 1]) platta(k, 0.26, 0.1, 0.09, sten, s * 0.32, 0.05, -0.26, 0.04, 0.02);
  // mitten: mässingsring med en mörk klickknapp
  rund(k, 0.075, 0.02, mork, 0, 0.17, -0.06, 32);
  const ring = new T.Mesh(new T.TorusGeometry(0.1, 0.014, 8, 40), massing); ring.rotation.x = -Math.PI / 2; ring.position.set(0, 0.182, -0.06); k.add(ring);
  // rund vippa till vänster med fyra mässingsprickar
  rund(k, 0.1, 0.03, mork, -0.34, 0.17, -0.02, 32);
  for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2; rund(k, 0.014, 0.01, massing, -0.34 + Math.cos(a) * 0.066, 0.188, -0.02 + Math.sin(a) * 0.066, 12); }
  // tre knappar i en båge till höger, sandstensgrå med mässingslock
  for (const [dx, dz] of [[-0.07, 0.05], [0, -0.04], [0.08, 0.04]]) { rund(k, 0.038, 0.04, sten, 0.36 + dx, 0.17, -0.02 + dz); rund(k, 0.024, 0.01, massing, 0.36 + dx, 0.193, -0.02 + dz, 16); }
  for (const s of [-1, 1]) spak(k, s * 0.19, 0.15, 0.13, mork, sten);
  rund(k, 0.012, 0.01, lyser(N3.varm, 1.6), 0, 0.17, -0.22, 10);
  return k;
}
function spica(tel) {
  const T = TH(), g = new T.Group(), skal = kropp(tel, N3.kropp), sten = mat(N3.sten, { roughness: 0.85, clearcoat: 0 }), matt = mat(0x2e2824, { roughness: 0.85, clearcoat: 0 }), svart = mat(0x120a0c, { roughness: 0.4 });
  if (!tel.yta || tel.yta === 'klassisk') Object.assign(skal, { roughness: 0.55, clearcoat: 0.25, clearcoatRoughness: 0.5 });   // satinmatt som standard
  const massing = N3massing(), kz = 1.22 / 1.6;   // ovalen: 1,6 bred halva, 1,22 djup halva
  const sy = (y) => 0.1 + (y - 0.1) * 1.4, yFog = sy(0.34);
  // kroppen: svarvad profil, välvd ovansida, tillplattad till oval; delad vid fogen i en sandstensgrå underdel och en vinröd överdel
  const prof = new T.SplineCurve([[0, 0.1], [1.2, 0.1], [1.45, 0.12], [1.56, 0.18], [1.6, 0.27], [1.61, 0.36], [1.59, 0.45], [1.52, 0.53], [1.38, 0.6], [1.1, 0.665], [0.7, 0.71], [0.3, 0.73], [0, 0.735]].map(([r, y]) => new T.Vector2(r, sy(y)))).getPoints(120);
  const under = prof.filter((p) => p.y <= yFog + 0.01), over = prof.filter((p) => p.y >= yFog - 0.01);
  for (const [pk, m] of [[under, sten], [over, skal]]) { const me = skugg(new T.Mesh(new T.LatheGeometry(pk, 128), m)); me.scale.z = kz; g.add(me); }
  const sockel = rund(g, 1.1, 0.12, matt, 0, 0.06, 0, 96); sockel.scale.z = kz;
  // mässingsfogen runt midjan
  const band = skugg(new T.Mesh(new T.TorusGeometry(1.614, 0.026, 10, 160), massing)); band.rotation.x = Math.PI / 2; band.scale.y = kz; band.position.y = yFog; g.add(band);
  // skivspringan följer den runda fronten och har en varm ljuslinje under sig
  const ex = 1.6, ez = 1.6 * kz, ySpring = sy(0.47), ellPunkt = (t, y, ut = 0) => [(ex + ut) * Math.sin(t), y, (ez + ut) * Math.cos(t)];
  V.kabel(g, Array.from({ length: 17 }, (_, i) => ellPunkt(-0.42 + (0.84 * i) / 16, ySpring)), svart, 0.022);
  V.kabel(g, Array.from({ length: 17 }, (_, i) => ellPunkt(-0.4 + (0.8 * i) / 16, ySpring - 0.04, 0.003)), lyser(N3.varm, 1.1), 0.006);
  const normal = (t) => Math.atan2(Math.sin(t) / ex, Math.cos(t) / ez);
  // ström- och utmatningsknapp i mässing till höger om springan, varmvit lampa i den grå underdelen
  for (const t of [0.6, 0.7]) { const [px, py, pz] = ellPunkt(t, ySpring, 0.004); knappZ(g, 0.03, 0.02, massing, px, py, pz, normal(t)); }
  knappZ(g, 0.018, 0.01, lyser(N3.varm, 1.8), 0, sy(0.2), ez - 0.03);
  // märket på ovansidan
  const mark = textYta($t('HOSHI SPICA'), 0.78, 0.09, '#c9a35a', 'normal', { metalness: 0.5, roughness: 0.35 }); mark.rotation.x = -Math.PI / 2; mark.position.set(0, sy(0.742), -0.32); g.add(mark);
  // baksidan: lameller längs bakre bågen och uttag i sockeln
  for (let t = 2.55; t <= 3.75; t += 0.075) { const [px, py, pz] = ellPunkt(t, sy(0.5), 0.003); const v = kloss(g, 0.022, 0.16, 0.02, mat(0x3a141a), px, py, pz); v.rotation.y = normal(t); }
  for (const [px, w] of [[-0.3, 0.2], [0, 0.12], [0.22, 0.12]]) kloss(g, w, 0.06, 0.02, svart, px, 0.07, -1.1 * kz - 0.005);
  const skivan = disk('lillastora'); g.add(skivan);
  spicaKontroll(g, 2.25, 1.6, -0.35);
  g.userData.satt = (o = 0) => { o = klamp01(o); skivan.position.set(0, ySpring, ez - 0.68 + o * 1.0); skivan.visible = o > 0.02; };
  return g;
}

// ---------- 2012 TENKO TABLO: koboltblå kakel (fyrkant med stora rundade hörn) med mandarinrand + handkontroll med en rund skärm i mitten ----------
const VU = { kropp: '#2f55a8', gra: 0xd9d3c9, mandarin: 0xff8a3d, navy: 0x1c2a4a, skarm: 0x0a0a0e };
function tablo(tel) {
  const T = TH(), g = new T.Group(), m = kropp(tel, VU.kropp), gra = mat(VU.gra, { roughness: 0.6, clearcoat: 0.1 }), navy = mat(VU.navy, { roughness: 0.55 });
  const mand = glans(VU.mandarin, { roughness: 0.3 }), mork = mat(0x101422, { roughness: 0.5 });
  // kaklet: kvadrat med stora rundade hörn, låg, på en indragen mörkblå fot
  const S = 0.86, yB = 0.08, H = 0.5, pz = -0.2, ytop = yB + H, fz = pz + S + 0.04;
  platta(g, 1.4, 1.4, yB, navy, 0, 0, pz, 0.3, 0.02);
  planY(g, rundPoly([[-S, pz - S], [S, pz - S], [S, pz + S], [-S, pz + S]], 0.42), H, m, yB, 0.04, 4);
  // ovansidan: varmgrå infälld platta och en mandarinrand från fram till bak på högra sidan
  planY(g, rundPoly([[-0.72, pz - 0.72], [0.72, pz - 0.72], [0.72, pz + 0.72], [-0.72, pz + 0.72]], 0.3), 0.012, gra, ytop - 0.004, 0.004);
  kloss(g, 0.2, 0.014, 2 * S + 0.02, mand, 0.48, ytop + 0.012, pz);
  const namn = textYta($t('TENKO TABLO'), 0.6, 0.075, '#2f55a8', 'bold', { metalness: 0.1 }); namn.rotation.x = -Math.PI / 2; namn.position.set(-0.16, ytop + 0.014, pz + 0.5); g.add(namn);
  // fronten: rak skivspringa, mandarinfärgad strömknapp med lampa, liten utmatning
  kloss(g, 0.9, 0.035, 0.02, mork, -0.12, 0.38, fz); kloss(g, 0.92, 0.008, 0.02, gra, -0.12, 0.35, fz);
  knappZ(g, 0.05, 0.02, mand, 0.6, 0.3, fz); knappZ(g, 0.018, 0.012, lyser(0xffd0a0, 2), 0.6, 0.3, fz + 0.012);
  kloss(g, 0.08, 0.03, 0.02, gra, 0.48, 0.38, fz);
  // baksidan: ventilspringor och uttag
  for (let i = 0; i < 9; i++) kloss(g, 0.05, 0.22, 0.02, mork, -0.5 + i * 0.1, 0.34, pz - S - 0.04);
  for (const [px, w] of [[0.5, 0.18], [0.72, 0.1]]) kloss(g, w, 0.08, 0.02, mork, px, 0.3, pz - S - 0.04);
  // handkontrollen: vanlig form med två hängande grepp och en rund skärm som ett skeppsfönster i mitten, lutad mot sitt mörkblå stöd
  const stod = new T.Group(); stod.position.set(2.25, 0, 1.0); stod.rotation.y = -0.38; g.add(stod);
  platta(stod, 1.3, 0.62, 0.05, navy, 0, 0, -0.08, 0.22, 0.015);
  kloss(stod, 0.9, 0.5, 0.04, navy, 0, 0.3, -0.3).rotation.x = -0.5;
  const pad = new T.Group(); pad.position.set(0, 0.06, 0.06); pad.rotation.x = -0.5; stod.add(pad);
  const blank = glans(0x2f55a8, { roughness: 0.25 }), ljus = mat(VU.gra, { roughness: 0.45, clearcoat: 0.6 }), pf = 0.08;
  profilZ(pad, rundPoly([[-0.74, 1.0], [0.74, 1.0], [0.86, 0.6], [0.8, 0.08], [0.52, -0.02], [0.3, 0.32], [-0.3, 0.32], [-0.52, -0.02], [-0.8, 0.08], [-0.86, 0.6]], 0.2), 0.16, ljus, 0, 0.04);
  for (const s of [-1, 1]) profilZ(pad, ellips(s * 0.64, 0.24, 0.23, 0.29), 0.2, blank, 0, 0.05);   // koboltblå grepp
  // skeppsfönstret: mandarinring runt en rund skärm
  const SY = 0.64;
  knappZ(pad, 0.33, 0.04, mand, 0, SY, pf + 0.01); knappZ(pad, 0.29, 0.02, glans(VU.skarm), 0, SY, pf + 0.03);
  const sk = glimtSkarm('blackklatt', 1, 1); sk.me.material.map.repeat.set(9 / 16, 1); sk.me.material.map.offset.set((1 - 9 / 16) / 2, 0);
  const rundSkarm = new T.Mesh(new T.CircleGeometry(0.27, 64), sk.me.material); rundSkarm.position.set(0, SY, pf + 0.042); pad.add(rundSkarm);
  // styrkors till vänster, tre knappar i en båge till höger, runda styrplattor på greppen
  { const kr = new T.Group(); kr.position.set(-0.56, 0.66, pf + 0.01); kr.rotation.x = Math.PI / 2; pad.add(kr); V.styrkors(kr, 0.2, mork, 0, 0, 0); }
  [[0.46, 0.6, VU.mandarin], [0.58, 0.72, VU.navy], [0.7, 0.6, 0x8a96b8]].forEach(([bx, by, c]) => knappZ(pad, 0.05, 0.035, glans(c), bx, by, pf + 0.015));
  for (const s of [-1, 1]) {
    knappZ(pad, 0.12, 0.02, mork, s * 0.64, 0.22, 0.1 + 0.005);
    const r = new T.Mesh(new T.TorusGeometry(0.12, 0.012, 8, 40), mand); r.position.set(s * 0.64, 0.22, 0.1 + 0.016); pad.add(r);
  }
  for (const s of [-1, 1]) { const ax = skugg(new T.Mesh(new T.CapsuleGeometry(0.045, 0.32, 6, 12), blank)); ax.rotation.z = Math.PI / 2; ax.position.set(s * 0.5, 1.03, -0.02); pad.add(ax); }
  knappZ(pad, 0.025, 0.02, mand, 0, 0.36, pf + 0.008);
  g.userData.tick = sk.tick;
  return g;
}

// ---------- 2014 HOSHI DENEB: rak skifferblå låda i två våningar, hög bakdel med skivspringan och en låg avsats fram med gräddvit ovansida ----------
const N4 = { kropp: '#56708a', mork: 0x46607a, gradde: 0xe6dcc8, barn: 0xf2c060 };
function denebKontroll(g, x, z, rot) {
  const k = kGrupp(g, x, z, rot), bla = mat(0x5a748e, { roughness: 0.5 }), mork = mat(0x2a3a4c, { roughness: 0.6 }), gradde = mat(N4.gradde, { roughness: 0.5 });
  planY(k, rundPoly([[-0.7, 0.04], [-0.46, 0.3], [0.46, 0.3], [0.7, 0.04], [0.5, -0.26], [-0.5, -0.26]], 0.13), 0.17, bla, 0, 0.06);
  planY(k, rundPoly([[-0.34, 0.12], [0.34, 0.12], [0.4, -0.18], [-0.4, -0.18]], 0.08), 0.02, gradde, 0.165, 0.006);   // gräddvit mittpanel
  for (const s of [-1, 1]) platta(k, 0.3, 0.1, 0.09, mork, s * 0.36, 0.05, -0.27, 0.04, 0.02);
  V.styrkors(k, 0.17, mork, -0.5, 0.19, -0.02);
  for (const [dx, dz] of [[-0.05, -0.05], [0.05, -0.05], [-0.05, 0.05], [0.05, 0.05]]) rund(k, 0.036, 0.05, glans(N4.gradde), 0.5 + dx, 0.18, -0.02 + dz);
  for (const s of [-1, 1]) spak(k, s * 0.2, 0.17, 0.0, mork, bla);
  rund(k, 0.03, 0.02, lyser(N4.barn, 1.6), 0, 0.19, -0.12);
  return k;
}
function deneb(tel) {
  const T = TH(), g = new T.Group(), m = kropp(tel, N4.kropp), mork = mat(N4.mork, { roughness: 0.5 }), gradde = mat(N4.gradde, { roughness: 0.55, clearcoat: 0.2 });
  const svart = mat(0x141a24, { roughness: 0.8, clearcoat: 0 }), yB = 0.06;
  const W = 2.7, zB = -1.2, zM = 0.3, zF = 1.05, hBak = 0.6, hFram = 0.28;
  platta(g, W - 0.3, zF - zB - 0.3, yB, svart, 0, 0, (zB + zF) / 2, 0.08, 0.01);                       // indragen mörk sockel
  platta(g, W, zM - zB, hBak, m, 0, yB, (zB + zM) / 2, 0.08, 0.03);                                     // bakdelen
  platta(g, W + 0.06, zF - zM + 0.1, hFram, mork, 0, yB, (zM + zF) / 2 - 0.05, 0.08, 0.03);            // avsatsen fram
  platta(g, W - 0.02, zF - zM - 0.02, 0.03, gradde, 0, yB + hFram - 0.005, (zM + zF) / 2 + 0.005, 0.06, 0.01);   // gräddvit ovansida
  // bakdelens front ovanför avsatsen: skivspringan till vänster och fyra lodräta ventiler till höger
  const yS = yB + hFram + 0.16, fz = zM + 0.002;
  kloss(g, 1.3, 0.035, 0.012, mat(0x0a0e14), -0.55, yS, fz);
  kloss(g, 1.34, 0.008, 0.01, mat(0x6a84a0, { metalness: 0.4 }), -0.55, yS - 0.03, fz);
  for (let i = 0; i < 4; i++) kloss(g, 0.04, 0.16, 0.012, mat(0x3e5468), 0.65 + i * 0.12, yS, fz);
  // ovansidan: märket
  const mark = textYta($t('HOSHI DENEB'), 0.7, 0.08, '#e6dcc8', 'bold', { metalness: 0.2 }); mark.rotation.x = -Math.PI / 2; mark.position.set(-0.6, yB + hBak + 0.008, zM - 0.3); g.add(mark);
  // avsatsens front: mörk lucka till vänster, bärnstensgul lampa, två runda gräddvita knappar till höger
  const ff = zF + 0.003, yF = yB + hFram / 2;
  kloss(g, 0.36, 0.05, 0.012, svart, -0.95, yF, ff);
  knappZ(g, 0.02, 0.012, lyser(N4.barn, 1.8), -0.55, yF, ff);
  for (const bx of [0.75, 1.0]) knappZ(g, 0.06, 0.03, gradde, bx, yF, ff + 0.005);
  // gavlarna och baksidan: ventilränder och uttag
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) kloss(g, 0.012, 0.3, 0.05, svart, s * (W / 2 + 0.032), yB + hBak / 2 + 0.05, zB + 0.3 + i * 0.12);
  for (let i = 0; i < 12; i++) kloss(g, 0.08, 0.26, 0.02, mat(0x3e5468), -1.1 + i * 0.12, yB + hBak / 2 + 0.06, zB - 0.035);
  for (const [px, w] of [[0.5, 0.2], [0.78, 0.12], [1.0, 0.12]]) kloss(g, w, 0.07, 0.02, svart, px, yB + 0.13, zB - 0.036);
  const skivan = disk('spindel'); g.add(skivan);
  denebKontroll(g, 2.15, 1.85, -0.35);
  g.userData.satt = (o = 0) => { o = klamp01(o); skivan.position.set(-0.55, yS, zM - 0.68 + o * 1.0); skivan.visible = o > 0.02; };
  return g;
}

// ---------- 40×28-bilder för tidslinjen ----------
function pixelAxiom(x, X, Y) {
  pSkugga(x, X, Y + 25, 40);
  // kopparfötterna
  for (const fx of [6, 32]) { pR(x, X + fx, Y + 23, 3, 2, '#c07a4a'); pP(x, X + fx, Y + 23, '#e0a070'); }
  // ovansidan: perforerat galler bak, kopparlist fram
  pR(x, X + 8, Y + 9, 24, 4, '#d6b97e'); pR(x, X + 8, Y + 9, 24, 1, '#ead29c');
  for (let i = 0; i < 18; i += 2) { pP(x, X + 11 + i, Y + 10, '#7a6646'); pP(x, X + 12 + i, Y + 11, '#7a6646'); }
  pR(x, X + 8, Y + 12, 24, 1, '#c07a4a');
  // fronten: trapets som smalnar uppåt, ljus vänsterkant och skuggad högerkant
  for (let j = 0; j < 10; j++) {
    const in_ = Math.round(((9 - j) * 4) / 9), v = X + 3 + in_, h = X + 37 - in_;
    pR(x, v, Y + 13 + j, h - v, 1, j === 9 ? '#8a6e40' : '#b8975e'); pP(x, v, Y + 13 + j, '#d8bc84'); pP(x, h - 1, Y + 13 + j, '#8a6e40');
  }
  // den chokladbruna frontpanelen med kopparkanter, skivspringan, rak bärnstensgul lampa och två fyrkantiga knappar
  pR(x, X + 8, Y + 14, 24, 1, '#c07a4a'); pR(x, X + 8, Y + 21, 24, 1, '#c07a4a');
  pR(x, X + 8, Y + 15, 24, 6, '#3a2620'); pR(x, X + 8, Y + 15, 24, 1, '#5a3a2e');
  pR(x, X + 10, Y + 16, 12, 1, '#120e0c'); pR(x, X + 10, Y + 17, 12, 1, '#e6d6b4');
  pR(x, X + 24, Y + 16, 2, 1, '#c07a4a'); pR(x, X + 27, Y + 16, 3, 1, '#c07a4a');
  pR(x, X + 24, Y + 19, 7, 1, '#ffb43a'); pR(x, X + 10, Y + 19, 5, 1, '#b8a07a');
}
function pixelTablo(x, X, Y) {
  pSkugga(x, X, Y + 25, 40);
  // kaklet: koboltblått med rundade hörn, varmgrå ovansida och mandarinrand
  pR(x, X + 3, Y + 11, 15, 1, '#4a72c4'); pR(x, X + 2, Y + 12, 17, 4, '#3a62b8');
  pR(x, X + 4, Y + 12, 13, 3, '#e6e0d6'); pR(x, X + 4, Y + 12, 13, 1, '#f4f0e8'); pR(x, X + 13, Y + 11, 3, 5, '#ff8a3d'); pR(x, X + 13, Y + 11, 3, 1, '#ffb07a');
  pR(x, X + 1, Y + 16, 19, 6, '#2f55a8'); pP(x, X + 1, Y + 16, '#3a62b8'); pR(x, X + 1, Y + 16, 1, 5, '#4a72c4'); pR(x, X + 18, Y + 16, 2, 6, '#22407e');
  pR(x, X + 3, Y + 18, 10, 1, '#101422'); pR(x, X + 3, Y + 19, 10, 1, '#d9d3c9'); pP(x, X + 15, Y + 19, '#ff8a3d');
  pR(x, X + 2, Y + 22, 17, 1, '#1c2a4a'); pR(x, X + 4, Y + 23, 13, 1, '#1c2a4a');
  // handkontrollen: ljusgrå kropp, rund skärm med mandarinring i mitten, två koboltblå grepp med styrplattor
  pR(x, X + 23, Y + 10, 15, 1, '#ece7de'); pR(x, X + 22, Y + 11, 17, 8, '#d9d3c9'); pR(x, X + 22, Y + 11, 17, 1, '#ece7de'); pR(x, X + 22, Y + 18, 17, 1, '#b8b2a8');
  for (const gx of [21, 34]) {
    pR(x, X + gx + 1, Y + 17, 4, 1, '#3a62b8'); pR(x, X + gx, Y + 18, 6, 4, '#2f55a8'); pR(x, X + gx + 1, Y + 22, 4, 1, '#22407e');
    pR(x, X + gx + 1, Y + 19, 4, 2, '#ff8a3d'); pR(x, X + gx + 2, Y + 19, 2, 2, '#101422');
  }
  pR(x, X + 28, Y + 10, 5, 1, '#ff8a3d'); pR(x, X + 27, Y + 11, 7, 6, '#ff8a3d'); pR(x, X + 28, Y + 17, 5, 1, '#ff8a3d');
  pR(x, X + 28, Y + 11, 5, 6, '#7a40e0'); pR(x, X + 28, Y + 14, 3, 3, '#ff8a10'); pR(x, X + 27, Y + 12, 1, 4, '#7a40e0'); pR(x, X + 33, Y + 12, 1, 4, '#5a30b0'); pP(x, X + 29, Y + 12, '#ffffff');
  pR(x, X + 23, Y + 14, 3, 1, '#101422'); pP(x, X + 24, Y + 13, '#101422'); pP(x, X + 24, Y + 15, '#101422');
  pP(x, X + 35, Y + 14, '#ff8a3d'); pP(x, X + 36, Y + 13, '#1c2a4a'); pP(x, X + 37, Y + 14, '#8a96b8');
}

export const KONSOLER = [
  { id: 'konsol-x360', namn: $t('AXIOM PARABOL'), forebild: 'Egen design: champagnefärgad trapets på kopparfötter med chokladbrun utåtbuktande front', ar: 2006, glimt: 'gruvkraft', oppna: [$t('SKIVLÅDAN'), 0], bygg: parabol, pixel: pixelAxiom,
    info: 'Champagnefärgad låda som smalnar uppåt och står på fyra kopparfötter. Den chokladbruna fronten buktar utåt, har en rak bärnstensgul lampa och en skivlåda som glider ut. Handkontrollen är en halvmåne.' },
  { id: 'konsol-ps3', namn: $t('HOSHI SPICA'), forebild: 'Egen design: tvåfärgad kiselsten, matt vinröd ovanpå och sandstensgrå under, med mässingsfog', ar: 2008, glimt: 'lillastora', oppna: [$t('SKIVAN'), 0], bygg: spica, pixel: (x, X, Y) => KONSOL.spica.rita(x, X, Y),
    info: 'En oval kiselsten i två färger: matt vinröd ovanpå och sandstensgrå under, med en mässingsfog runt midjan. Skivan sugs in genom en böjd springa, och handkontrollen har en mässingsring i mitten.' },
  { id: 'konsol-viu', namn: $t('TENKO TABLO'), forebild: 'Egen design: koboltblått kakel med mandarinrand och handkontroll med rund skärm', ar: 2012, glimt: 'blackklatt', oppna: null, bygg: tablo, pixel: pixelTablo,
    info: 'Ett koboltblått kakel med stora rundade hörn och en mandarinrand över ovansidan. Handkontrollen har två grepp med runda styrplattor och en rund skärm i mitten som ett skeppsfönster, så man kan spela i handen medan någon annan tittar på TV:n.' },
  { id: 'konsol-ps4', namn: $t('HOSHI DENEB'), forebild: 'Egen design: rak skifferblå låda i två våningar med gräddvit avsats fram', ar: 2014, glimt: 'spindel', oppna: [$t('SKIVAN'), 0], bygg: deneb, pixel: (x, X, Y) => KONSOL.deneb.rita(x, X, Y),
    info: 'En rak skifferblå låda i två våningar: hög bakdel med skivspringan och en låg avsats fram med gräddvit ovansida och runda knappar. Handkontrollen är sexkantig.' },
];
