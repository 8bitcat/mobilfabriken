// Spelkonsolerna i riktig 3D – samma studio, ljus och kamera som telefonerna (js/telefon/telefon-gl.js).
// Nio egna former från 1982 till nästa generation, var och en med sin handkontroll bredvid. Registreras i BYGGARE så att
// skapaTelefonGL/byggEnhet visar dem med tel.enhet = 'konsol-…'. Modellenhet 1 = 10 cm.
// Alla former är påhittade industridesigner från påhittade tillverkare – inga riktiga maskiner.
//   tel.kropp (färg, valfri – annars formens originalfärg), tel.yta (klassisk|matt|kolfiber|borstad)
//   satt(o): luckor och delar som öppnas (kassettluckan, skivluckan, sidokontrollerna)
//   tick(t): levande skärmar visar spelglimtar (fickkonsolen och hybriden)
import { $t } from '../core/i18n.js';
import { BYGGARE } from '../telefon/telefon-gl.js';
import { TH, mat, glans, lyser, skugg, platta, staende, kloss, rund, kabel, glimtSkarm, glimtEtikett, kropp, klamp01 } from './gl-verktyg.js';
import { glimtBild } from './glimtar.js';
import { KONSOLER as M_A } from './modeller/a.js';
import { KONSOLER as M_B } from './modeller/b.js';
import { KONSOLER as M_C } from './modeller/c.js';
import { KONSOLER as M_D } from './modeller/d.js';
import { KONSOLER as M_E } from './modeller/e.js';
import { KONSOLER as M_F } from './modeller/f.js';
import { KONSOLER as M_G } from './modeller/g.js';   // 🚀 kapitel 2 (2028–2053)

// ---------- egna hjälpare ----------
const metall = (c = 0xc4c8ce, o = {}) => mat(c, { metalness: 1, roughness: 0.3, clearcoat: 0.4, ...o });
const matt = (c, o = {}) => mat(c, { roughness: 0.78, clearcoat: 0.05, ...o });
// rökfärgad/tonad plast eller glas
const tonad = (c, opacity = 0.5, o = {}) => new (TH().MeshPhysicalMaterial)({ color: c, transparent: true, opacity, roughness: 0.1, metalness: 0.05, clearcoat: 1, clearcoatRoughness: 0.05, ...o });
function duk(w, h, rita) {
  const T = TH(), c = document.createElement('canvas'); c.width = w; c.height = h; rita(c.getContext('2d'), w, h);
  const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 4; return tx;
}
// sidoprofil (form.x = framåt, form.y = uppåt) som dras ut i bredd W längs x, fasen inåt så ytterkanten = profilen
function profil(form, W, m, bev = 0.03) {
  const T = TH(), geo = new T.ExtrudeGeometry(form, { depth: W - 2 * bev, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelOffset: -bev, bevelSegments: 3, curveSegments: 16 });
  geo.translate(0, 0, -(W - 2 * bev) / 2); geo.computeVertexNormals();
  const me = skugg(new T.Mesh(geo, m)); me.rotation.y = -Math.PI / 2; return me;
}
// mjuk sluten kontur ur styrpunkter sedda uppifrån ([x, z], z mot betraktaren)
function mjukForm(pts) {
  const T = TH(), s = new T.Shape(), P = pts.map(([x, z]) => [x, -z]), n = P.length;
  const mitt = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  s.moveTo(...mitt(P[n - 1], P[0]));
  for (let i = 0; i < n; i++) { const [mx, my] = mitt(P[i], P[(i + 1) % n]); s.quadraticCurveTo(P[i][0], P[i][1], mx, my); }
  return s;
}
// liggande utdrag av en kontur (sedd uppifrån), botten på y
function liggande(g, form, h, m, y = 0, bev = 0.03) {
  const T = TH(), b = Math.min(bev, h / 2 - 0.002);
  const geo = new T.ExtrudeGeometry(form, { depth: h - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 4, curveSegments: 28 });
  geo.translate(0, 0, b); geo.computeVertexNormals();
  const me = skugg(new T.Mesh(geo, m)); me.rotation.x = -Math.PI / 2; me.position.y = y; g.add(me); return me;
}
// tumskiva (rund riktningsvippa med fyra små nabbar) liggande med ovansidan på y
function tumskiva(g, x, y, z, r, m, nabb = 0x1a1a1e) {
  rund(g, r, 0.04, m, x, y + 0.02, z, 32);
  rund(g, r * 0.32, 0.012, mat(nabb, { roughness: 0.7 }), x, y + 0.042, z, 20);
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; rund(g, r * 0.12, 0.014, mat(nabb), x + Math.sin(a) * r * 0.72, y + 0.043, z + Math.cos(a) * r * 0.72, 10); }
}
// analog spak liggande med ovansidan på y
function spak(g, x, y, z, m) { rund(g, 0.055, 0.07, matt(0x1a1a1e), x, y + 0.035, z, 16); rund(g, 0.082, 0.03, m, x, y + 0.08, z, 28); rund(g, 0.06, 0.006, matt(0x2a2a30), x, y + 0.097, z, 24); }
// handkontroll: kontur sedd uppifrån + reglage. o = { kontur, h, kropp, lock?: [kontur, material], diskar: [[x,z,r,m]],
//   spakar: [[x,z,m]], knappar: [[x,z,r,m]], ljus: [x,z,w,material] }
function handkontroll(g, x, z, rot, o) {
  const k = new (TH().Group)(); k.position.set(x, 0, z); k.rotation.y = rot; g.add(k);
  const h = o.h ?? 0.17;
  liggande(k, mjukForm(o.kontur), h, o.kropp, 0, 0.055);
  if (o.lock) liggande(k, mjukForm(o.lock[0]), 0.03, o.lock[1], h - 0.018, 0.01);
  const topp = h + (o.lock ? 0.01 : 0);
  for (const [dx, dz, r, m] of o.diskar || []) tumskiva(k, dx, topp, dz, r, m);
  for (const [dx, dz, m] of o.spakar || []) spak(k, dx, topp, dz, m);
  for (const [dx, dz, r, m] of o.knappar || []) { rund(k, r, 0.05, m, dx, topp + 0.012, dz, 24); }
  if (o.ljus) { const [lx, lz, lw, lm] = o.ljus; kloss(k, lw, 0.012, 0.022, lm, lx, topp + 0.002, lz); }
  return k;
}
// stående knapp eller lampa på en framsida (cylinder vriden mot +z)
function framknapp(g, r, d, m, x, y, z, seg = 24) { const b = rund(g, r, d, m, x, y, z, seg); b.rotation.x = Math.PI / 2; return b; }

// ---------- 1982 HEMDATOR: brödlåda med upphöjd bakre rygg ----------
// Kittvit kropp på skifferblått tråg, skifferblå rygg med modulfack ovanpå, mörka tangenter med mandarin- och senapstangenter.
function hemdator(tel) {
  const T = TH(), g = new T.Group(), W = 3.8, Y = 0.06, m = kropp(tel, '#e6e1d6');
  const skiffer = mat(0x44546c, { roughness: 0.5 }), morkSkiffer = mat(0x2c3646, { roughness: 0.55, clearcoat: 0.1 });
  platta(g, W + 0.06, 2.26, 0.1, skiffer, 0, 0, -0.01, 0.1, 0.02);                    // tråget
  const s = new T.Shape();
  s.moveTo(1.08, 0); s.lineTo(1.08, 0.17); s.quadraticCurveTo(1.08, 0.235, 1.0, 0.245); s.lineTo(0.0, 0.44); s.lineTo(-1.08, 0.44); s.lineTo(-1.08, 0); s.closePath();
  const lada = profil(s, W, m); lada.position.y = Y; g.add(lada);
  // ryggen
  const r = new T.Shape();
  r.moveTo(0.03, 0.3); r.lineTo(0.0, 0.48); r.quadraticCurveTo(-0.03, 0.78, -0.3, 0.79); r.lineTo(-0.8, 0.79); r.quadraticCurveTo(-1.1, 0.79, -1.1, 0.55); r.lineTo(-1.1, 0.3); r.closePath();
  const rygg = profil(r, W + 0.02, skiffer, 0.035); rygg.position.y = Y; g.add(rygg);
  // tangenterna längs lutningen
  const A = [1.0, 0.245 + Y], B = [0.0, 0.44 + Y], alfa = Math.atan2(B[1] - A[1], A[0] - B[0]);
  const pa = (f) => [A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f + 0.03];
  const mand = mat(0xe0762c, { roughness: 0.45 }), senap = mat(0xe2b23a, { roughness: 0.45 });
  const tangent = (x, f, w, mm) => { const [z, y] = pa(f), k = platta(g, w, 0.14, 0.06, mm, x, y - 0.03, z, 0.025, 0.012); k.rotation.set(-Math.PI / 2 + alfa, 0, 0); };
  for (let rad = 0; rad < 4; rad++) {
    const f = 0.29 + rad * 0.18;
    for (let i = 0; i < 13; i++) tangent(-1.66 + i * 0.2 + rad * 0.05, f, 0.165, morkSkiffer);
    tangent(1.04 + rad * 0.05, f, rad === 1 ? 0.3 : 0.2, rad === 1 ? mand : morkSkiffer);
    tangent(1.62, f, 0.22, senap);                                                     // funktionstangenterna
  }
  tangent(-0.35, 0.1, 1.35, morkSkiffer); tangent(0.55, 0.1, 0.3, mand);
  // modulfacket på ryggen med en spelmodul i
  kloss(g, 0.86, 0.02, 0.17, mat(0x15181e), 0.95, 0.79 + Y + 0.002, -0.5);
  const mod = new T.Group(); mod.position.set(0.95, 0.5 + Y, -0.5); g.add(mod);
  staende(mod, 0.76, 0.66, 0.11, mat(0xd8d2c4, { roughness: 0.55 }), 0, 0, 0, 0.05, 0.012);
  for (let i = 0; i < 4; i++) kloss(mod, 0.6, 0.018, 0.02, mat(0xbcb6a8), 0, 0.6 - i * 0.035, 0.058);
  const et = new T.Mesh(new T.PlaneGeometry(0.6, 0.34), new T.MeshStandardMaterial({ map: glimtEtikett('pac'), roughness: 0.5 })); et.position.set(0, 0.36, 0.057); mod.add(et);
  // namnskylt och strömlampa på ryggens framsida
  kloss(g, 0.62, 0.09, 0.02, morkSkiffer, -1.05, 0.62 + Y, 0.0);
  kloss(g, 0.09, 0.05, 0.024, mand, -1.27, 0.62 + Y, 0.002); kloss(g, 0.3, 0.02, 0.024, senap, -0.95, 0.62 + Y, 0.002);
  framknapp(g, 0.03, 0.03, lyser(0x50e070, 2), -1.6, 0.62 + Y, 0.004, 12);
  // styrkulan: låg skifferblå platta med kittvit topp, en blank skifferkula i en ring och två mandarinlister fram
  const tb = new T.Group(); tb.position.set(2.62, 0, 0.55); tb.rotation.y = -0.35; g.add(tb);
  platta(tb, 0.9, 0.76, 0.13, skiffer, 0, 0, 0, 0.2, 0.04);
  platta(tb, 0.76, 0.62, 0.03, m, 0, 0.115, -0.01, 0.15, 0.012);
  rund(tb, 0.215, 0.035, morkSkiffer, 0, 0.15, -0.08, 40);
  const kula = skugg(new T.Mesh(new T.SphereGeometry(0.17, 32, 20), glans(0x3a4a66))); kula.position.set(0, 0.2, -0.08); tb.add(kula);
  for (const s of [-1, 1]) platta(tb, 0.25, 0.1, 0.035, mand, s * 0.2, 0.14, 0.24, 0.04, 0.012);
  rund(tb, 0.035, 0.025, senap, 0.3, 0.155, -0.24, 16);
  kabel(g, [[2.45, 0.06, 0.22], [2.32, 0.03, -0.3], [2.2, 0.03, -0.9], [1.95, 0.3, -0.95]], mat(0x1a1c22), 0.022);
  return g;
}

// ---------- 1986 KAPSELN: kassettkonsol med rundade gavlar ----------
// Ockragul kapsel (helt runda gavlar sett uppifrån) på chokladbrun gummikjol med midjeband, chokladbrunt däck med en
// rökbrun lucka i mitten, gräddvitt strömvred på högra gaveln. Hög smal gräddvit kassett med rundad topp och greppgrop.
// Rund handkontroll (chokladbrun puck med ockralock) med tumskiva och tre knappar i en båge.
function lada(tel) {
  const T = TH(), g = new T.Group(), m = kropp(tel, '#d29a36'), choklad = matt(0x4a3024, { roughness: 0.6 }), gradde = mat(0xf0e4c8, { roughness: 0.45 });
  const W = 2.8, D = 1.7, H = 0.5, rr = D / 2, Y0 = 0.06, TOPP = Y0 + H;
  platta(g, W + 0.08, D + 0.08, 0.1, choklad, 0, 0, 0, rr + 0.04, 0.03);                // gummikjolen
  platta(g, W, D, H, m, 0, Y0, 0, rr, 0.05);
  platta(g, W + 0.05, D + 0.05, 0.07, choklad, 0, 0.3, 0, rr + 0.025, 0.02);              // midjebandet
  platta(g, W - 0.36, D - 0.36, 0.025, choklad, 0, TOPP - 0.006, 0, rr - 0.18, 0.008);   // däcket
  // vänstra gaveln: gräddvita luftspringor i en solfjäder, högra gaveln: strömvredet och lampan
  for (let i = 0; i < 5; i++) { const a = (i - 2) * 0.32, s = kloss(g, 0.3, 0.01, 0.03, gradde, -1.0 - Math.cos(a) * 0.04, TOPP + 0.022, Math.sin(a) * 0.36); s.rotation.y = -a; }
  rund(g, 0.17, 0.06, gradde, 1.02, TOPP + 0.04, 0, 36); rund(g, 0.07, 0.02, choklad, 1.02, TOPP + 0.08, 0, 24);
  kloss(g, 0.024, 0.014, 0.12, choklad, 1.02, TOPP + 0.083, 0.09);
  rund(g, 0.028, 0.02, lyser(0xffb040, 2), 0.98, TOPP + 0.03, -0.38, 12);
  // fronten: två runda kontrolluttag under midjebandet
  for (const px of [-0.3, 0.3]) { framknapp(g, 0.07, 0.03, choklad, px, 0.18, D / 2 + 0.004, 24); framknapp(g, 0.034, 0.032, mat(0x140e0a), px, 0.18, D / 2 + 0.008, 16); }
  kloss(g, 0.9, 0.012, 0.22, mat(0x140e0a), 0, TOPP + 0.022, 0);                        // kassettfacket under luckan
  // luckan (gångjärn bak) i rökbrun akryl med gräddvit greppkant
  const lucka = new T.Group(); lucka.position.set(0, TOPP + 0.02, -0.42); g.add(lucka);
  platta(lucka, 1.22, 0.84, 0.045, tonad(0x6a3a1a, 0.55), 0, 0, 0.42, 0.22, 0.015);
  kloss(lucka, 0.36, 0.03, 0.05, gradde, 0, 0.05, 0.82);
  // kassetten: hög och smal, gräddvit med rundad topp, greppgrop och chokladbrun rand
  const kass = new T.Group(); g.add(kass);
  staende(kass, 0.74, 0.98, 0.15, gradde, 0, 0, 0, 0.06, 0.014, [0.04, 0.04, 0.3, 0.3]);
  framknapp(kass, 0.07, 0.02, choklad, 0, 0.84, 0.07, 24);
  kloss(kass, 0.74, 0.05, 0.158, choklad, 0, 0.2, 0);
  const etikett = new T.Mesh(new T.PlaneGeometry(0.6, 0.45), new T.MeshStandardMaterial({ map: glimtEtikett('marco'), roughness: 0.5 })); etikett.position.set(0, 0.5, 0.078); kass.add(etikett);
  // handkontrollen: rund chokladbrun puck med ockralock
  handkontroll(g, 1.95, 1.6, -0.3, {
    kontur: [[-0.5, -0.3], [0, -0.42], [0.5, -0.3], [0.56, 0.1], [0.3, 0.4], [-0.3, 0.4], [-0.56, 0.1]], h: 0.16, kropp: choklad,
    lock: [[[-0.4, -0.22], [0, -0.32], [0.4, -0.22], [0.45, 0.08], [0.24, 0.3], [-0.24, 0.3], [-0.45, 0.08]], mat(0xd29a36, { roughness: 0.45 })],
    diskar: [[-0.2, 0.0, 0.12, choklad]],
    knappar: [[0.14, 0.12, 0.05, gradde], [0.24, -0.02, 0.05, gradde], [0.2, -0.17, 0.05, glans(0x2a7a78)]],
  });
  kabel(g, [[1.68, 0.07, 1.42], [1.2, 0.03, 1.3], [0.5, 0.03, 1.15], [0.3, 0.18, D / 2 + 0.02]], mat(0x2a1a12), 0.02);
  g.userData.satt = (o = 0) => {
    o = klamp01(o);
    lucka.rotation.x = -o * 1.4;
    // kassetten: står på golvet bredvid → glider ner i facket under den uppfällda luckan
    const p = Math.max(0, (o - 0.35) / 0.65);
    kass.position.set(-2.05 + p * 2.05, p * 0.1, 0.5 - p * 0.5); kass.rotation.y = 0.5 * (1 - p);
  };
  return g;
}

// levande skärm som visar glimten i bärnstensfärgad enfärgs-LCD (ljushet → bärnsten, mörkt → brunsvart)
function barnstenSkarm(id, w, h) {
  const T = TH(), src = glimtBild(id, 1.2), c = document.createElement('canvas'); c.width = src.width; c.height = src.height;
  const x = c.getContext('2d'), F = [[34, 16, 6], [112, 54, 14], [208, 122, 34], [255, 200, 104]];
  const rita = (t) => {
    x.drawImage(glimtBild(id, t), 0, 0);
    const d = x.getImageData(0, 0, c.width, c.height), p = d.data;
    for (let i = 0; i < p.length; i += 4) {
      const l = Math.min(0.999, (0.3 * p[i] + 0.59 * p[i + 1] + 0.11 * p[i + 2]) / 255) * 3, k = Math.floor(l), f = l - k, a = F[k], b = F[k + 1];
      p[i] = a[0] + (b[0] - a[0]) * f; p[i + 1] = a[1] + (b[1] - a[1]) * f; p[i + 2] = a[2] + (b[2] - a[2]) * f;
    }
    x.putImageData(d, 0, 0);
  };
  rita(1.2);
  const tex = new T.CanvasTexture(c); tex.magFilter = T.NearestFilter; tex.minFilter = T.LinearFilter; tex.colorSpace = T.SRGBColorSpace; tex.generateMipmaps = false;
  const me = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.75, roughness: 0.3 }));
  return { me, tick: (t) => { rita(t); tex.needsUpdate = true; } };
}

// ---------- 1989 FICKFORMEN: liggande fickkonsol ----------
// Tegelröd tvål (helt runda gavlar framifrån) med bärnstensfärgad enfärgsskärm under ett gräddvitt solskydd,
// gräddvit tumskiva till vänster, två knappar på höjden till höger. Kassetten skjuts in i högra gaveln och sticker ut åt sidan.
function ficka(tel) {
  const T = TH(), g = new T.Group(), m = kropp(tel, '#b44a36'), gradde = mat(0xf0e4c8, { roughness: 0.45 }), mork = mat(0x2a201c, { roughness: 0.4 });
  const w = 1.96, h = 1.02, d = 0.32, fram = d / 2 + 0.001, SY = 0.55;
  staende(g, w, h, d, m, 0, 0, 0, h / 2, 0.045);
  staende(g, 0.86, 0.68, 0.02, mork, 0, SY - 0.36, fram, 0.09, 0.006);                 // skärmramen
  const sk = barnstenSkarm('tetrix', 0.6, 0.54); sk.me.position.set(0, SY - 0.01, fram + 0.012); g.add(sk.me);
  // solskyddet: gräddvit huv över skärmen
  const huv = new T.Group(); huv.position.set(0, SY + 0.33, fram); huv.rotation.x = 0.18; g.add(huv);
  platta(huv, 0.92, 0.17, 0.026, gradde, 0, 0, 0.085, 0.03, 0.01);
  for (const s of [-1, 1]) { const k = kloss(huv, 0.026, 0.12, 0.15, gradde, s * 0.447, -0.05, 0.08); k.rotation.x = -0.35; }
  // tumskivan och högtalarspringorna till vänster
  const tsk = new T.Group(); tsk.position.set(-0.68, SY + 0.05, fram); tsk.rotation.x = Math.PI / 2; g.add(tsk);
  tumskiva(tsk, 0, 0, 0, 0.15, gradde, 0x6a2a1e);
  for (let i = 0; i < 4; i++) kloss(g, 0.16, 0.014, 0.01, mork, -0.68, 0.2 + i * 0.04, fram + 0.002);
  // två knappar på höjden till höger, startpillren och strömlampan under skärmen
  framknapp(g, 0.075, 0.05, glans(0xf0e4c8), 0.68, SY + 0.14, fram + 0.02, 24); framknapp(g, 0.075, 0.05, glans(0x3a2a24), 0.68, SY - 0.1, fram + 0.02, 24);
  for (const sx of [-0.12, 0.12]) staende(g, 0.12, 0.04, 0.02, gradde, sx, 0.08, fram, 0.02, 0.006);
  framknapp(g, 0.02, 0.012, lyser(0xffa030, 2), -0.32, 0.1, fram + 0.004, 10);
  // kassetten i högra gaveln: gräddvit, sticker ut åt sidan med etiketten framåt och greppräfflor ytterst
  kloss(g, 0.05, 0.5, 0.2, mork, w / 2 - 0.03, SY, 0);
  const kc = new T.Group(); kc.position.set(w / 2 - 0.2, SY, 0); g.add(kc);
  staende(kc, 0.46, 0.44, 0.14, gradde, 0.23, -0.22, 0, 0.04, 0.012);
  kloss(kc, 0.03, 0.4, 0.146, mat(0x8a3424), 0.43, 0, 0);
  const lapp = new T.Mesh(new T.PlaneGeometry(0.17, 0.3), new T.MeshStandardMaterial({ map: glimtEtikett('tetrix'), roughness: 0.5 })); lapp.position.set(0.32, 0, 0.072); kc.add(lapp);
  // baksidan: batterilucka och två gummifötter
  staende(g, 0.62, 0.3, 0.02, mat(0x8a3424), 0, 0.3, -d / 2 - 0.004, 0.04, 0.006);
  for (const sx of [-0.55, 0.55]) staende(g, 0.2, 0.06, 0.03, mork, sx, 0.62, -d / 2 - 0.01, 0.03, 0.008);
  g.userData.tick = sk.tick;
  return g;
}

// ---------- 1995 CD-LÅDAN: petrolgrön låda med svängbart rökglaslock ----------
// Petrolgrön låda med djupt sluttande front där alla reglage sitter. Ovanpå ett fyrkantigt sanddäck med ett runt lock i
// rökglas som svänger ut åt sidan på en metalltapp, så att skivan syns. Halvmåneformad handkontroll.
function skiva(tel) {
  const T = TH(), g = new T.Group(), m = kropp(tel, '#2f5a60'), sand = mat(0xd8c8a4, { roughness: 0.5 }), W = 2.3, H = 0.55;
  const s = new T.Shape(); s.moveTo(1.0, 0); s.lineTo(1.0, 0.2); s.lineTo(0.58, H); s.lineTo(-1.0, H); s.lineTo(-1.0, 0); s.closePath();
  g.add(profil(s, W, m, 0.04));
  const LZ = -0.22, R = 0.62, PR = R + 0.07;
  platta(g, 1.72, 1.5, 0.03, sand, 0, H - 0.004, LZ, 0.2, 0.012);                       // sanddäcket
  rund(g, R - 0.02, 0.012, mat(0x101416), 0, H + 0.026, LZ, 48);                         // brunnen
  const skivM = new T.MeshPhysicalMaterial({ color: 0xd8dce4, metalness: 0.9, roughness: 0.12, iridescence: 1, iridescenceIOR: 1.6, iridescenceThicknessRange: [200, 600] });
  rund(g, 0.55, 0.012, skivM, 0, H + 0.038, LZ, 48); rund(g, 0.08, 0.03, metall(), 0, H + 0.046, LZ, 24);
  // locket svänger runt tappen till höger om brunnen
  rund(g, 0.08, 0.06, metall(0xa8acb4), PR, H + 0.05, LZ, 24);
  const lucka = new T.Group(); lucka.position.set(PR, H + 0.03, LZ); g.add(lucka);
  rund(lucka, R, 0.016, sand, -PR, 0.008, 0, 64);
  rund(lucka, R - 0.06, 0.05, tonad(0x2a3a40, 0.45), -PR, 0.035, 0, 64);
  kloss(lucka, 0.18, 0.012, 0.12, sand, 0.0 - 0.06, 0.012, 0);                           // armen till tappen
  kloss(lucka, 0.06, 0.04, 0.2, sand, -PR - R - 0.01, 0.03, 0);                          // greppflik
  // reglagen på den sluttande fronten: rund öppnarknapp, lampa och tre sandfärgade tangenter
  const alfa = Math.atan2(0.35, 0.42), sl = (f) => [1.0 - 0.42 * f + Math.sin(alfa) * 0.012, 0.2 + 0.35 * f + Math.cos(alfa) * 0.012];
  const [kz, ky] = sl(0.5);
  for (const bx of [0.4, 0.66, 0.92]) kloss(g, 0.22, 0.04, 0.16, sand, bx, ky, kz).rotation.x = alfa;
  rund(g, 0.09, 0.04, sand, -0.78, ky, kz, 28).rotation.x = alfa;
  rund(g, 0.03, 0.03, lyser(0xffa030, 2), -0.52, ky, kz, 12).rotation.x = alfa;
  for (const px of [-0.55, 0.55]) { framknapp(g, 0.07, 0.03, mat(0x1e3a3e), px, 0.1, 1.005, 24); framknapp(g, 0.035, 0.032, mat(0x0c0e10), px, 0.1, 1.008, 16); }
  for (let i = 0; i < 7; i++) kloss(g, 0.012, 0.3, 0.04, mat(0x1c3a3e), W / 2 + 0.002, 0.27, -0.7 + i * 0.1);
  // halvmånen
  handkontroll(g, 1.85, 1.5, -0.3, {
    kontur: [[-0.72, 0.16], [-0.62, -0.22], [0, -0.3], [0.62, -0.22], [0.72, 0.16], [0.58, 0.36], [0.36, 0.14], [0, 0.06], [-0.36, 0.14], [-0.58, 0.36]], h: 0.17, kropp: matt(0x2f5a60, { roughness: 0.6 }),
    diskar: [[-0.4, -0.04, 0.12, sand]],
    knappar: [[0.28, -0.14, 0.05, sand], [0.42, -0.06, 0.05, sand], [0.54, 0.06, 0.05, sand], [0.32, 0.02, 0.04, glans(0xe0762c)], [0, -0.12, 0.025, sand]],
  });
  kabel(g, [[1.62, 0.1, 1.3], [1.2, 0.03, 1.22], [0.7, 0.03, 1.12], [0.55, 0.09, 1.0]], mat(0x1e3a3e), 0.022);
  g.userData.satt = (o = 0) => { lucka.rotation.y = -klamp01(o) * 1.7; };
  return g;
}

// ---------- 2000 TORNET: räfflad vinröd pelare ----------
// Vinröd cylinder med lodräta räfflor runt om, som en kolonn, på en fyrkantig champagnefärgad sockel. Champagnefärgad
// krona med skivspringa och en varmvit knapp ovanpå. Handkontrollen är vinröd med champagnefärgade spakar.
function torn00(tel) {
  const T = TH(), g = new T.Group(), m = kropp(tel, '#7a2a36'), R = 0.66, H = 2.6, Y = 0.16, champ = metall(0xd8c49a, { roughness: 0.35 });
  platta(g, 1.7, 1.7, 0.1, champ, 0, 0, 0, 0.16, 0.03);                                     // sockeln
  platta(g, 1.5, 1.5, 0.06, mat(0x3a1218, { roughness: 0.6 }), 0, 0.1, 0, 0.12, 0.02);
  rund(g, R, H, m, 0, Y + H / 2, 0, 64);
  const N = 20, rafM = kropp(tel, '#7a2a36');
  for (let i = 0; i < N; i++) { const a = (i + 0.5) / N * Math.PI * 2; rund(g, 0.05, H - 0.3, rafM, Math.sin(a) * R, Y + H / 2 - 0.05, Math.cos(a) * R, 12); }   // de lodräta räfflorna
  rund(g, R + 0.07, 0.16, champ, 0, Y + 0.08, 0, 64);
  rund(g, R + 0.07, 0.22, champ, 0, Y + H - 0.11, 0, 64);                                  // kronan
  rund(g, R + 0.02, 0.04, champ, 0, Y + H + 0.02, 0, 64);
  rund(g, R - 0.12, 0.012, mat(0x2a0e14), 0, Y + H + 0.042, 0, 48);
  rund(g, 0.1, 0.03, lyser(0xfff0d0, 1.4), 0, Y + H + 0.05, 0, 32);
  const spr = new T.Mesh(new T.CylinderGeometry(R + 0.074, R + 0.074, 0.03, 48, 1, true, -0.6, 1.2), mat(0x08090c)); spr.position.y = Y + H - 0.11; g.add(spr);
  framknapp(g, 0.05, 0.02, lyser(0xfff0d0, 1.8), 0, 0.13, 0.85, 16);
  // handkontrollen: oval kropp med två runda lober nertill, spakarna i de övre hörnen
  handkontroll(g, 1.65, 1.2, -0.3, {
    kontur: [[-0.62, -0.24], [0, -0.3], [0.62, -0.24], [0.72, 0.1], [0.5, 0.42], [0.28, 0.2], [0, 0.18], [-0.28, 0.2], [-0.5, 0.42], [-0.72, 0.1]], h: 0.18, kropp: matt(0x7a2a36, { roughness: 0.6 }),
    spakar: [[-0.44, -0.08, champ], [0.44, -0.08, champ]],
    diskar: [[-0.17, 0.08, 0.1, champ]],
    knappar: [[0.17, 0.0, 0.04, champ], [0.26, 0.08, 0.04, champ], [0.17, 0.16, 0.04, champ], [0.08, 0.08, 0.04, glans(0xfff0d0)]],
  });
  kabel(g, [[1.38, 0.1, 0.95], [1.0, 0.03, 0.95], [0.7, 0.03, 0.9], [0.5, 0.08, 0.86]], mat(0x18181c), 0.022);
  return g;
}

// ---------- 2006 DEN SMALA: limegrönt liggande prisma ----------
// Smalt, blankt limegrönt prisma (trekantigt i genomskärning) som ligger på två petrolblå medar, petrolblå gavlar.
// Skivspringan går längs den främre sluttningen. Rörelsekontrollen är en plommonfärgad ring med en limegrön knappkupol.
function smal(tel) {
  const T = TH(), g = new T.Group(), m = kropp(tel, '#9cc83a'), petrol = mat(0x1f5a66, { roughness: 0.45 }), plommon = mat(0x4a3448, { roughness: 0.5 }), W = 2.4, Y = 0.07;
  const s = new T.Shape();
  s.moveTo(0.36, 0); s.quadraticCurveTo(0.52, 0, 0.46, 0.11); s.lineTo(0.08, 0.76); s.quadraticCurveTo(0, 0.88, -0.08, 0.76);
  s.lineTo(-0.46, 0.11); s.quadraticCurveTo(-0.52, 0, -0.36, 0); s.closePath();
  const kr = profil(s, W, m, 0.03); kr.position.y = Y; g.add(kr);
  for (const sx of [-1, 1]) {                                                                // gavlarna
    const gv = profil(s, 0.1, petrol, 0.02); gv.scale.set(1.07, 1.06, 1); gv.position.set(sx * (W / 2 + 0.03), Y - 0.02, 0); g.add(gv);
    platta(g, 0.22, 0.86, Y, petrol, sx * 0.78, 0, 0, 0.06, 0.015);                         // medarna
  }
  // främre sluttningen: skivspringan, strömknappen och en limegrön lampa
  const lut = Math.atan2(0.38, 0.65), pt = (f, ut = 0.004) => [0.46 - 0.38 * f + Math.cos(lut) * ut, Y + 0.11 + 0.65 * f + Math.sin(lut) * ut];
  const [sz, sy] = pt(0.42);
  kloss(g, 1.4, 0.03, 0.014, mat(0x101214), -0.3, sy, sz).rotation.x = -lut;
  const [bz, by] = pt(0.42, 0.012);
  framknapp(g, 0.06, 0.03, petrol, 0.72, by, bz, 24).rotation.x = Math.PI / 2 - lut;
  framknapp(g, 0.025, 0.03, lyser(0xc8ff60, 2), 0.92, by, bz, 12).rotation.x = Math.PI / 2 - lut;
  const [nz, ny] = pt(0.13, 0.006);
  kloss(g, W - 0.3, 0.035, 0.012, petrol, 0, ny, nz).rotation.x = -lut;                    // petrolblå list längs nederkanten
  // baksidan: uttagspanel i petrolblått
  const bk = (f, ut) => [-(0.46 - 0.38 * f) - Math.cos(lut) * ut, Y + 0.11 + 0.65 * f + Math.sin(lut) * ut];
  const [pz, py] = bk(0.3, 0.006);
  kloss(g, 0.8, 0.18, 0.012, petrol, 0.45, py, pz).rotation.x = lut;
  for (const [ux, uw] of [[0.2, 0.14], [0.42, 0.1], [0.62, 0.1]]) { const [qz, qy] = bk(0.3, 0.014); kloss(g, uw, 0.06, 0.01, mat(0x0a0b0c), ux, qy, qz).rotation.x = lut; }
  // rörelsekontrollen: en plommonfärgad ring man håller i hela handen, knappkupol och tumspak på den främre bågen
  const k = new T.Group(); k.position.set(1.75, 0, 1.05); k.rotation.y = 0.5; g.add(k);
  const ring = skugg(new T.Mesh(new T.TorusGeometry(0.28, 0.075, 18, 48), plommon)); ring.rotation.x = Math.PI / 2; ring.position.y = 0.075; k.add(ring);
  const kupol = skugg(new T.Mesh(new T.SphereGeometry(0.15, 28, 16), glans(0x9cc83a))); kupol.scale.set(1.3, 0.62, 0.95); kupol.position.set(0, 0.11, 0.28); k.add(kupol);
  rund(k, 0.045, 0.03, glans(0x2e3034), -0.06, 0.2, 0.27, 20);
  rund(k, 0.03, 0.03, glans(0x2e3034), 0.07, 0.195, 0.3, 16);
  kloss(k, 0.14, 0.012, 0.025, lyser(0xc8ff60, 1.6), 0, 0.155, -0.28);
  return g;
}

// ---------- 2017 HYBRIDEN: skärm med fällbara grepp ----------
// Lavendelfärgad skärmplatta i ett stycke med två hornformade grepp som sitter fast på gångjärn i sidorna och fälls
// bakom skärmen när den används som platta. Spakarna sitter symmetriskt längst ner på båda greppen. Står på ett eget
// utfällbart stöd i grafit.
function hybrid(tel) {
  const T = TH(), g = new T.Group(), m = kropp(tel, '#a596cc'), grafit = mat(0x2e2f33, { roughness: 0.55 }), kram = mat(0xf2ead8, { roughness: 0.4 });
  const rig = new T.Group(); rig.position.set(0, 0.2, 0); rig.rotation.x = -0.2; g.add(rig);    // lutar bakåt mot stödet
  const W = 1.62, H = 0.98, d = 0.15;
  staende(rig, W, H, d, m, 0, 0, 0, 0.1, 0.025);
  staende(rig, 1.5, 0.88, 0.012, glans(0x0e0f12), 0, 0.05, d / 2, 0.06, 0.004);
  const sk = glimtSkarm('fortnajt', 1.4, 0.79); sk.me.position.set(0, 0.05 + 0.44, d / 2 + 0.008); rig.add(sk.me);
  kloss(rig, 0.26, 0.012, 0.012, lyser(0xd8c8ff, 1.6), 0, 0.025, d / 2 + 0.002);
  // stödet: grafitplatta på gångjärn högt upp på baksidan
  const stod = new T.Group(); stod.position.set(0, H - 0.16, -d / 2); stod.rotation.x = 0.58; rig.add(stod);
  staende(stod, 0.42, 1.02, 0.03, grafit, 0, -1.02, -0.016, 0.06, 0.01);
  rund(stod, 0.025, 0.46, metall(0x9a9ca4), 0, 0, -0.02, 12).rotation.z = Math.PI / 2;
  const sida = (s) => {
    const k = new T.Group(); k.position.set(s * W / 2, 0.12, -d / 2); rig.add(k);
    const f = new T.Shape();                                                            // framifrån: ett horn som svänger ut och ner
    f.moveTo(0, 0); f.lineTo(0, 0.78); f.quadraticCurveTo(0.24, 0.8, 0.34, 0.6); f.lineTo(0.5, 0.04);
    f.quadraticCurveTo(0.55, -0.2, 0.34, -0.22); f.quadraticCurveTo(0.14, -0.22, 0.06, -0.04); f.closePath();
    const geo = new T.ExtrudeGeometry(f, { depth: 0.2, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelOffset: -0.03, bevelSegments: 4, curveSegments: 16 });
    const blk = skugg(new T.Mesh(geo, m)); blk.scale.x = s; blk.position.z = 0.03; k.add(blk);
    rund(k, 0.045, 0.8, grafit, s * 0.01, 0.39, 0.02, 16);                              // gångjärnet
    const fz = 0.262;
    const lagg2 = (x, y, fn) => { const p = new T.Group(); p.position.set(s * x, y, fz); p.rotation.x = Math.PI / 2; k.add(p); fn(p); };
    if (s < 0) lagg2(0.2, 0.52, (p) => tumskiva(p, 0, 0, 0, 0.1, grafit));
    else lagg2(0.2, 0.52, (p) => { for (const [bx, bz] of [[0, -0.08], [-0.075, 0.05], [0.075, 0.05]]) rund(p, 0.042, 0.04, kram, bx, 0.02, bz, 20); });
    lagg2(0.36, 0.06, (p) => spak(p, 0, 0, 0, grafit));                                 // spakarna symmetriskt längst ner
    kloss(k, 0.2, 0.04, 0.16, grafit, s * 0.14, 0.79, 0.13);                      // axelknappen
    return k;
  };
  const vs = sida(-1), hs = sida(1);
  g.userData.tick = sk.tick;
  // 0 = greppen utfällda, 1 = fällda bakom skärmen
  g.userData.satt = (o = 0) => { o = klamp01(o); vs.rotation.y = -o * Math.PI * 0.96; hs.rotation.y = o * Math.PI * 0.96; };
  return g;
}

// ---------- 2020 FENLÅDAN: liggande mossgrön låda med kopparfenor ----------
// Låg, liggande mossgrön låda på två gummimedar. Högra halvan är ett kylpaket av tvärgående kopparfenor; vänstra halvan
// har skivspringa, bärnstensgul ljuslist och en kopparknapp i fronten och ett prickat galler ovanpå.
function torn20(tel) {
  const T = TH(), g = new T.Group(), m = kropp(tel, '#4a5a3c'), brons = mat(0xb06a3e, { roughness: 0.32, metalness: 0.8 }), W = 3.0, D = 1.5, H = 0.62, Y = 0.06;
  for (const sz of [-0.48, 0.48]) platta(g, W - 0.5, 0.16, Y, mat(0x1e201a, { roughness: 0.8 }), 0, 0, sz, 0.06, 0.015);   // medarna
  platta(g, W, D, H, m, 0, Y, 0, 0.24, 0.05);
  for (let i = 0; i < 15; i++) {                                                             // kopparfenorna
    const f = staende(g, D + 0.1, H + 0.14, 0.034, brons, 0, Y - 0.04, 0, 0.14, 0.01); f.rotation.y = Math.PI / 2; f.position.x = 0.16 + i * 0.088;
  }
  const fz = D / 2 + 0.002;
  kloss(g, 1.1, 0.026, 0.012, mat(0x0c0d0a), -0.72, Y + 0.42, fz);                          // skivspringan
  kloss(g, 1.3, 0.03, 0.012, lyser(0xffa040, 1.8), -0.62, Y + 0.18, fz);                    // ljuslisten
  framknapp(g, 0.07, 0.03, brons, -1.32, Y + 0.42, fz + 0.004, 24); framknapp(g, 0.03, 0.032, lyser(0xffa040, 1.4), -1.32, Y + 0.42, fz + 0.008, 16);
  for (let j = 0; j < 5; j++) for (let i = 0; i < 14; i++) rund(g, 0.022, 0.012, mat(0x2a3222), -1.32 + i * 0.085, Y + H + 0.002, -0.4 + j * 0.085, 10);
  // handkontrollen: mossgrön svalstjärt med kopparspakar
  handkontroll(g, 2.0, 1.45, -0.35, {
    kontur: [[-0.5, -0.26], [0.5, -0.26], [0.74, -0.06], [0.78, 0.42], [0.5, 0.2], [0, 0.14], [-0.5, 0.2], [-0.78, 0.42], [-0.74, -0.06]], h: 0.18, kropp: matt(0x4a5a3c, { roughness: 0.6 }),
    lock: [[[-0.44, -0.2], [0.44, -0.2], [0.6, -0.04], [0.46, 0.12], [0, 0.08], [-0.46, 0.12], [-0.6, -0.04]], mat(0x3a4630, { roughness: 0.5 })],
    spakar: [[-0.4, -0.06, brons], [0.18, 0.04, brons]],
    diskar: [[-0.16, 0.04, 0.08, brons]],
    knappar: [[0.42, -0.12, 0.035, brons], [0.5, -0.04, 0.035, brons], [0.42, 0.04, 0.035, brons], [0.34, -0.04, 0.035, brons]],
    ljus: [0, -0.15, 0.3, lyser(0xffa040, 1.8)],
  });
  return g;
}

// ---------- 2026 NÄSTA FORM: låg kil som svävar på lila ljus ----------
// Grafitfärgad kil med frostad lila glasyta, lila ljus runt sockeln, ljusring på ryggen. Mantaformad handkontroll.
function nasta(tel) {
  const T = TH(), g = new T.Group(), m = kropp(tel, '#2b2933'), W = 3.0, Y = 0.1;
  platta(g, W - 0.5, 1.7, Y, mat(0x141218), 0, 0, 0, 0.1, 0.02);
  platta(g, W + 0.05, 2.15, 0.012, lyser(0x8a6aff, 2.6), 0, Y - 0.016, 0, 0.12, 0.004);
  const s = new T.Shape(); s.moveTo(1.05, 0); s.lineTo(1.05, 0.12); s.lineTo(-0.62, 0.56); s.quadraticCurveTo(-1.05, 0.66, -1.05, 0.46); s.lineTo(-1.05, 0); s.closePath();
  const k = profil(s, W, m, 0.04); k.position.y = Y; g.add(k);
  // frostat glas längs lutningen
  const a = Math.atan2(0.44, 1.67), glas = new T.MeshPhysicalMaterial({ color: 0x7a68b0, roughness: 0.32, metalness: 0.15, clearcoat: 1, clearcoatRoughness: 0.15, transparent: true, opacity: 0.88 });
  const gl = kloss(g, W - 0.9, 0.02, 1.15, glas, -0.0, Y + 0.12 + 0.22 + 0.012, 0.215); gl.rotation.x = a;
  const ring = new T.Mesh(new T.TorusGeometry(0.12, 0.018, 10, 40), lyser(0xb48cff, 1.8)); ring.rotation.x = -Math.PI / 2; ring.position.set(1.05, Y + 0.6, -0.72); g.add(ring);
  for (let i = 0; i < 10; i++) kloss(g, 0.14, 0.2, 0.02, mat(0x16141c), -1.2 + i * 0.22, Y + 0.24, -1.05 - 0.004);
  handkontroll(g, 2.15, 1.5, -0.35, {
    kontur: [[-0.4, -0.24], [0.4, -0.24], [0.82, 0.1], [0.62, 0.34], [0.3, 0.16], [0, 0.22], [-0.3, 0.16], [-0.62, 0.34], [-0.82, 0.1]], h: 0.17, kropp: matt(0x2b2933, { roughness: 0.6 }),
    lock: [[[-0.32, -0.18], [0.32, -0.18], [0.5, 0.02], [0.24, 0.1], [0, 0.14], [-0.24, 0.1], [-0.5, 0.02]], glas],
    spakar: [[-0.3, 0.02, mat(0x3a3644)], [0.3, 0.02, mat(0x3a3644)]],
    diskar: [[-0.58, 0.14, 0.08, mat(0x3a3644)]],
    knappar: [[0.52, 0.06, 0.035, lyser(0x8a6aff, 0.6)], [0.62, 0.16, 0.035, lyser(0x8a6aff, 0.6)]],
    ljus: [0, -0.1, 0.36, lyser(0x8a6aff, 2.2)],
  });
  return g;
}

// Alla konsoler i årsordning. Varje post: { id, namn (påhittat), forebild (kort beskrivning av den egna designen), ar,
// glimt (spelet som hör till), oppna: [reglagets namn, standardläge] | null, info, bygg(tel) → THREE.Group,
// pixel?(ctx, X, Y) 40×28 för tidslinjen }
const BAS = [
  { id: 'konsol-hemdator', namn: $t('DATATRON TANGO'), ar: 1982, forebild: 'Egen design: kittvit brödlåda med skifferblå rygg och styrkula', glimt: 'pac', bygg: hemdator, oppna: null, info: 'Kittvit brödlåda på skifferblått tråg med upphöjd rygg och modulfack. Mörka tangenter med mandarin- och senapsgula knappar, och en skifferblå styrkula bredvid.' },
  { id: 'konsol-lada', namn: $t('TENKO ARKO'), ar: 1986, forebild: 'Egen design: ockragul kapsel med chokladbrunt däck och rökbrun lucka', glimt: 'marco', bygg: lada, oppna: [$t('KASSETTEN'), 0], info: 'Ockragul kapsel med helt runda gavlar och chokladbrunt midjeband. Den rökbruna luckan fälls upp och den höga gräddvita kassetten trycks ner. Rund handkontroll med tumskiva och tre knappar.' },
  { id: 'konsol-ficka', namn: $t('TENKO PIKO'), ar: 1989, forebild: 'Egen design: liggande tegelröd tvål med bärnstensskärm under solskydd', glimt: 'tetrix', bygg: ficka, oppna: null, info: 'Liggande och tegelröd med helt runda gavlar. Bärnstensfärgad skärm under ett gräddvitt solskydd, tumskiva till vänster och två knappar till höger. Kassetten skjuts in i högra gaveln.' },
  { id: 'konsol-skiva', namn: $t('HOSHI MIRA'), ar: 1996, forebild: 'Egen design: petrolgrön låda med sluttande front och svängbart rökglaslock', glimt: 'crash', bygg: skiva, oppna: [$t('SKIVLUCKAN'), 0], info: 'Petrolgrön låda med fyrkantigt sanddäck. Det runda rökglaslocket svänger ut åt sidan på en metalltapp, och knapparna sitter på den sluttande fronten. Halvmåneformad handkontroll.' },
  { id: 'konsol-torn00', namn: $t('HOSHI RIGEL'), ar: 2001, forebild: 'Egen design: räfflad vinröd pelare på champagnefärgad sockel', glimt: 'gtasa', bygg: torn00, oppna: null, info: 'Vinröd pelare med lodräta räfflor på en fyrkantig champagnefärgad sockel, skivspringa i kronan. DVD, och två spakar högt upp på handkontrollen.' },
  { id: 'konsol-smal', namn: $t('TENKO CANTO'), ar: 2006, forebild: 'Egen design: liggande limegrönt prisma med petrolblå gavlar', glimt: 'visport', bygg: smal, oppna: null, info: 'Smalt limegrönt prisma som ligger på petrolblå medar, med skivspringan längs framsidan. Rörelsekontrollen är en plommonfärgad ring med en knappkupol.' },
  { id: 'konsol-hybrid', namn: $t('TENKO AMBI'), ar: 2017, forebild: 'Egen design: lavendelfärgad skärm med fällbara horngrepp', glimt: 'fortnajt', bygg: hybrid, oppna: [$t('SIDOKONTROLLERNA'), 0], info: 'Lavendelfärgad skärmplatta i ett stycke med två hornformade grepp på gångjärn som fälls bakom skärmen. Spakarna sitter längst ner på båda greppen. Spelet syns live på skärmen.' },
  { id: 'konsol-torn20', namn: $t('HOSHI ANTARES'), ar: 2021, forebild: 'Egen design: liggande mossgrön låda med kopparfenor', glimt: 'astrobotten', bygg: torn20, oppna: null, info: 'Låg, liggande mossgrön låda där halva kroppen är ett kylpaket av kopparfenor, med bärnstensgul ljuslist fram. SSD och strålspårning.' },
  { id: 'konsol-nasta', namn: $t('HOSHI CAPELLA'), ar: 2026, forebild: 'Egen design: grafitkil som svävar på lila ljus', glimt: 'gta6', bygg: nasta, oppna: null, info: 'Låg grafitkil med frostad lila glasyta som svävar på ett lila ljus. En gissning på hur nästa generation ser ut.' },
];
export const KONSOLFORMER = [...BAS, ...M_A, ...M_B, ...M_C, ...M_D, ...M_E, ...M_F, ...M_G].sort((a, b) => a.ar - b.ar || a.namn.localeCompare(b.namn));
for (const f of KONSOLFORMER) BYGGARE[f.id] = f.bygg;
