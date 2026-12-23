// Konsoler i 3D, grupp G: kapitel 2 «Nästa nivå» (0.24.0, 2028–2053). Sju egna former: lyktan, boken, holobordet, kupolen,
// pannringen, kristallen och snäckan. Samma format som KONSOLFORMER i ../konsol-gl.js. Verktygen finns i ../gl-verktyg.js.
import { $t } from '../../core/i18n.js';
import * as V from '../gl-verktyg.js';
import { KONSOL } from '../konsoller.js';

const { TH, mat, glans, lyser, skugg, platta, kloss, rund, styrkors, glimtSkarm, kropp, klamp01 } = V;
const massing = () => mat(0xc9a25a, { metalness: 0.95, roughness: 0.28 });
const glas = (c, opacity = 0.3) => new (TH().MeshPhysicalMaterial)({ color: c, transparent: true, opacity, roughness: 0.06, metalness: 0.02, clearcoat: 1, clearcoatRoughness: 0.04, depthWrite: false });
// svarvad kropp ur en profil [[radie, höjd], …]
function svarv(g, profil, m, x = 0, y = 0, z = 0, seg = 48) {
  const T = TH(), me = skugg(new T.Mesh(new T.LatheGeometry(profil.map(([r, h]) => new T.Vector2(r, h)), seg), m)); me.position.set(x, y, z); g.add(me); return me;
}
const klot = (g, r, m, x, y, z, seg = 28) => { const T = TH(), me = skugg(new T.Mesh(new T.SphereGeometry(r, seg, Math.round(seg * 0.7)), m)); me.position.set(x, y, z); g.add(me); return me; };
const torus = (g, R, r, m, x, y, z) => { const T = TH(), me = skugg(new T.Mesh(new T.TorusGeometry(R, r, 12, 64), m)); me.rotation.x = Math.PI / 2; me.position.set(x, y, z); g.add(me); return me; };
const kropp2 = (tel, std, glod = 0) => { const m = kropp(tel, std); if (glod) { m.emissive = m.color.clone(); m.emissiveIntensity = glod; } return m; };
// rund handkontroll: en puck med två spakar och fyra knappar
function puck(g, x, z, rot, m, detalj, ljus, r = 0.52) {
  const k = new (TH().Group)(); k.position.set(x, 0, z); k.rotation.y = rot; g.add(k);
  svarv(k, [[0, 0], [r * 0.86, 0], [r, 0.07], [r, 0.12], [r * 0.9, 0.19], [0, 0.2]], m);
  for (const s of [-1, 1]) { rund(k, 0.06, 0.07, mat(0x1a1a1e), s * r * 0.45, 0.22, 0.06, 16); rund(k, 0.085, 0.03, detalj, s * r * 0.45, 0.27, 0.06, 24); }
  for (const [dx, dz] of [[0, -0.075], [0.075, 0], [0, 0.075], [-0.075, 0]]) rund(k, 0.026, 0.03, detalj, dx, 0.21, -0.2 + dz, 14);
  torus(k, r * 0.97, 0.012, ljus, 0, 0.1, 0);
  return k;
}

// ---------- 2028 LYKTAN: rund papperslykta med varmt ljus mellan två valnötslock ----------
function lykta(tel) {
  const g = new (TH().Group)(), tra = mat(0x5a3626, { roughness: 0.6 }), papper = kropp2(tel, '#f2ddb4', 0.28), m = massing();
  svarv(g, [[0, 0], [0.86, 0], [0.9, 0.05], [0.9, 0.2], [0.78, 0.26], [0, 0.26]], tra);
  // den buktiga kroppen med räfflor
  const prof = []; for (let i = 0; i <= 44; i++) { const t = i / 44, r = 0.72 + 0.46 * Math.sin(Math.PI * t) + (i % 4 < 2 ? 0.018 : -0.018); prof.push([r, 0.26 + t * 1.62]); }
  svarv(g, prof, papper, 0, 0, 0, 64);
  for (let i = 1; i < 6; i++) { const t = i / 6; torus(g, 0.735 + 0.46 * Math.sin(Math.PI * t), 0.014, m, 0, 0.26 + t * 1.62, 0); }
  svarv(g, [[0, 1.88], [0.76, 1.88], [0.8, 1.94], [0.62, 2.08], [0.2, 2.12], [0, 2.12]], tra);
  // bygeln av mässing och skivspringan i sockeln
  const T = TH(), by = skugg(new T.Mesh(new T.TorusGeometry(0.42, 0.026, 10, 40, Math.PI), m)); by.position.set(0, 2.08, 0); g.add(by);
  kloss(g, 0.7, 0.03, 0.02, mat(0x120c0a), 0, 0.13, 0.9); rund(g, 0.045, 0.03, lyser(0xffb040, 1.6), 0.5, 0.13, 0.76).rotation.x = Math.PI / 2;
  puck(g, 1.75, 1.05, -0.3, mat(0xf2ddb4, { roughness: 0.7 }), tra, lyser(0xffb040, 1.3));
  return g;
}

// ---------- 2031 BOKEN: fickkonsol som slås upp, en skärm på varje uppslag ----------
function bok(tel) {
  const T = TH(), g = new T.Group(), parm = kropp(tel, '#a83a34'), sidor = mat(0xf0e4cc, { roughness: 0.8 }), m = massing(), tickar = [];
  const rig = new T.Group(); rig.position.set(0, 0.12, 0); rig.rotation.x = -0.24; g.add(rig);
  rund(rig, 0.075, 1.72, parm, 0, 0.86, -0.02, 20);
  for (const y of [0.24, 0.86, 1.48]) torus(rig, 0.078, 0.014, m, 0, y, -0.02);
  const halva = (s, glimt) => {
    const k = new T.Group(); rig.add(k); k.rotation.y = -s * 0.3;
    V.staende(k, 1.2, 1.72, 0.08, parm, s * 0.64, 0, -0.03, 0.07, 0.02);
    V.staende(k, 1.12, 1.62, 0.07, sidor, s * 0.62, 0.05, 0.035, 0.05, 0.012);
    V.staende(k, 1.0, 0.98, 0.02, glans(0x120e14), s * 0.61, 0.56, 0.075, 0.05, 0.006);
    const sk = glimtSkarm(glimt, 0.9, 0.86); sk.me.position.set(s * 0.61, 1.05, 0.093); k.add(sk.me); tickar.push(sk.tick);
    for (const y of [0.1, 1.62]) kloss(k, 0.16, 0.16, 0.1, m, s * 1.17, y, -0.02);   // hörnbeslagen
    const lag = new T.Group(); lag.position.set(s * 0.61, 0.3, 0.075); lag.rotation.x = Math.PI / 2; k.add(lag);
    if (s < 0) { rund(lag, 0.12, 0.05, mat(0x3a2420), 0, 0.02, 0, 28); styrkors(lag, 0.15, m, 0, 0.05, 0); }
    else for (const [dx, dz] of [[0, -0.1], [0.1, 0], [0, 0.1], [-0.1, 0]]) rund(lag, 0.042, 0.05, m, dx, 0.02, dz, 18);
    return k;
  };
  const v = halva(-1, 'tetrix'), h = halva(1, 'marco');
  g.userData.tick = (t) => tickar.forEach((f) => f(t));
  g.userData.satt = (o = 0) => { o = klamp01(o); v.rotation.y = 0.3 + o * 1.2; h.rotation.y = -0.3 - o * 1.2; };
  g.userData.satt(0);
  return g;
}

// ---------- 2034 HOLOBORDET: runt lågt bord av valnöt, en ö av ljus svävar över ----------
function bord(tel) {
  const T = TH(), g = new T.Group(), skiva = kropp(tel, '#7a4a30'), m = massing();
  for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.5; const b = rund(g, 0.07, 0.62, m, Math.sin(a) * 1.05, 0.31, Math.cos(a) * 1.05, 16); b.rotation.set(Math.cos(a) * 0.18, 0, -Math.sin(a) * 0.18); }
  svarv(g, [[0, 0.6], [1.35, 0.6], [1.5, 0.66], [1.5, 0.76], [1.42, 0.8], [0, 0.8]], skiva, 0, 0, 0, 64);
  svarv(g, [[0, 0.8], [1.12, 0.8], [1.12, 0.815], [0, 0.815]], glans(0x141a2a), 0, 0, 0, 64);
  torus(g, 1.14, 0.022, lyser(0x5fe8e0, 1.8), 0, 0.81, 0);
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.78; rund(g, 0.09, 0.03, lyser([0xff7a6a, 0xffd060, 0x70e090, 0x7a9aff][i], 0.9), Math.sin(a) * 1.3, 0.81, Math.cos(a) * 1.3, 24); }
  // ön: allt av genomskinligt ljus, snurrar långsamt
  const o = new T.Group(); o.position.set(0, 1.15, 0); g.add(o);
  const ljus = (c, op = 0.85) => new T.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.65, transparent: true, opacity: op, roughness: 0.5 });
  const L = (geo, c, x, y, z, op) => { const me = new T.Mesh(geo, ljus(c, op)); me.position.set(x, y, z); o.add(me); return me; };
  L(new T.CylinderGeometry(0.78, 0.7, 0.1, 9), 0x58c878, 0, 0, 0); L(new T.ConeGeometry(0.7, 0.42, 9), 0xb07848, 0, -0.26, 0).rotation.x = Math.PI;
  for (const [x, z, h] of [[-0.42, 0.18, 0.42], [-0.22, -0.32, 0.5], [0.46, -0.2, 0.36]]) { L(new T.ConeGeometry(0.15, h, 6), 0x2fa060, x, 0.05 + h / 2 + 0.06, z); L(new T.CylinderGeometry(0.03, 0.03, 0.1, 6), 0xa87040, x, 0.09, z); }
  L(new T.BoxGeometry(0.26, 0.2, 0.22), 0xfff0d0, 0.18, 0.15, 0.2); L(new T.ConeGeometry(0.23, 0.18, 4), 0xff7a5a, 0.18, 0.34, 0.2).rotation.y = Math.PI / 4;
  const strale = new T.Mesh(new T.CylinderGeometry(0.98, 0.5, 0.62, 40, 1, true), new T.MeshBasicMaterial({ color: 0x5fe8e0, transparent: true, opacity: 0.1, side: T.DoubleSide, depthWrite: false })); strale.position.set(0, 1.12, 0); g.add(strale);
  g.userData.tick = (t) => { o.rotation.y = t * 0.5; o.position.y = 1.18 + Math.sin(t * 1.4) * 0.03; };
  return g;
}

// ---------- 2037 KUPOLEN: glaskupol på plommonfärgad sockel, en liten planet kretsar i den ----------
function kupol(tel) {
  const T = TH(), g = new T.Group(), sockel = kropp(tel, '#4a2c4e'), m = massing();
  svarv(g, [[0, 0], [1.2, 0], [1.28, 0.06], [1.28, 0.3], [1.18, 0.42], [0, 0.42]], sockel, 0, 0, 0, 64);
  torus(g, 1.14, 0.035, m, 0, 0.42, 0);
  svarv(g, [[0, 0.42], [1.05, 0.42], [1.05, 0.44], [0, 0.44]], mat(0x1c1424), 0, 0, 0, 48);
  const kup = new T.Mesh(new T.SphereGeometry(1.08, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), glas(0xcfe8ff, 0.2)); kup.position.y = 0.44; g.add(kup);
  const p = new T.Group(); p.position.set(0, 0.98, 0); p.rotation.z = 0.35; g.add(p);
  klot(p, 0.36, new T.MeshStandardMaterial({ color: 0xff9a5a, emissive: 0xff7a3a, emissiveIntensity: 0.35, roughness: 0.6 }), 0, 0, 0, 32);
  for (const [y, c] of [[0.12, 0xffc890], [-0.08, 0xd86a3a]]) torus(p, Math.sqrt(0.13 - y * y) + 0.002, 0.03, new T.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.25 }), 0, y, 0);
  const ring = new T.Mesh(new T.RingGeometry(0.46, 0.66, 56), new T.MeshStandardMaterial({ color: 0xf6e2b0, emissive: 0xf0c878, emissiveIntensity: 0.4, side: T.DoubleSide, transparent: true, opacity: 0.85 })); ring.rotation.x = Math.PI / 2; p.add(ring);
  const mane = klot(g, 0.075, new T.MeshStandardMaterial({ color: 0xe8f0ff, emissive: 0xb0c8ff, emissiveIntensity: 0.5 }), 0.8, 0.98, 0, 18);
  kloss(g, 0.62, 0.028, 0.02, mat(0x0e0a12), 0, 0.2, 1.28); for (let i = 0; i < 3; i++) rund(g, 0.03, 0.02, i ? m : lyser(0xffb070, 1.5), 0.5 + i * 0.1, 0.2, 1.17 - i * 0.04, 14).rotation.x = Math.PI / 2;
  g.userData.tick = (t) => { p.rotation.y = t * 0.6; mane.position.set(Math.cos(t * 0.9) * 0.8, 0.98 + Math.sin(t * 0.9) * 0.16, Math.sin(t * 0.9) * 0.8); };
  puck(g, 1.85, 1.15, -0.3, mat(0x4a2c4e, { roughness: 0.55 }), m, lyser(0xffb070, 1.4), 0.5);
  return g;
}

// ---------- 2041 PANNRINGEN: vr utan glasögon, en lätt ring på ett ställ av trä ----------
function ring(tel) {
  const T = TH(), g = new T.Group(), band = kropp(tel, '#e8e0d4'), m = massing(), tra = mat(0x6a4530, { roughness: 0.6 });
  svarv(g, [[0, 0], [0.62, 0], [0.66, 0.05], [0.58, 0.12], [0, 0.12]], tra); rund(g, 0.06, 0.7, tra, 0, 0.45, 0, 20);
  svarv(g, [[0, 0.72], [0.3, 0.74], [0.5, 0.9], [0.52, 1.0], [0.36, 1.24], [0, 1.34]], tra);
  const r = new T.Group(); r.position.set(0, 1.0, 0); r.rotation.x = 0.16; r.scale.set(1.12, 1, 1.28); g.add(r);
  const b = skugg(new T.Mesh(new T.TorusGeometry(0.72, 0.07, 14, 72), band)); b.rotation.x = Math.PI / 2; b.scale.z = 1.9; r.add(b);
  // ljusbandet fram som visar spelet, och två kuddar vid tinningarna
  const f = new T.Mesh(new T.CylinderGeometry(0.8, 0.8, 0.13, 48, 1, true, -0.85, 1.7), new T.MeshStandardMaterial({ color: 0x6adcff, emissive: 0x3ab8f0, emissiveIntensity: 1.1, side: T.DoubleSide })); r.add(f);
  for (const s of [-1, 1]) { const k = rund(r, 0.13, 0.08, mat(0x3a3440, { roughness: 0.8 }), s * 0.79, 0, 0, 28); k.rotation.z = Math.PI / 2; const q = rund(r, 0.06, 0.1, m, s * 0.8, 0, 0, 20); q.rotation.z = Math.PI / 2; }
  // två fingerringar i stället för handkontroller
  for (const [x, z] of [[1.2, 0.75], [1.55, 0.95]]) { torus(g, 0.13, 0.04, band, x, 0.045, z); rund(g, 0.045, 0.04, lyser(0x6adcff, 1.4), x, 0.09, z + 0.13, 18); }
  g.userData.tick = (t) => { f.material.emissiveIntensity = 1.0 + Math.sin(t * 2) * 0.25; };
  return g;
}

// ---------- 2049 KRISTALLEN: fem sexkantiga pelare av lila glas på en skifferplatta ----------
function kristall(tel) {
  const T = TH(), g = new T.Group(), sten = mat(0x3a3646, { roughness: 0.75 }), farg = new T.Color(tel.kropp || '#9a6ae8'), karnor = [];
  svarv(g, [[0, 0], [1.3, 0], [1.34, 0.08], [1.2, 0.22], [0, 0.22]], sten, 0, 0, 0, 7);
  for (const [x, z, r, h, lut, vrid] of [[0, 0, 0.36, 2.0, 0, 0.2], [-0.55, 0.16, 0.27, 1.35, 0.14, 0.6], [0.56, 0.1, 0.29, 1.5, -0.13, 1.1], [-0.2, 0.55, 0.2, 0.85, 0.08, 0.3], [0.34, 0.56, 0.18, 0.65, -0.1, 0.9]]) {
    const k = new T.Group(); k.position.set(x, 0.18, z); k.rotation.set(z * 0.18, vrid, lut); g.add(k);
    const gl = new T.MeshPhysicalMaterial({ color: farg, transparent: true, opacity: 0.62, roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.04, flatShading: true });
    const st = skugg(new T.Mesh(new T.CylinderGeometry(r, r * 0.9, h, 6), gl)); st.position.y = h / 2; k.add(st);
    const sp = skugg(new T.Mesh(new T.ConeGeometry(r, r * 1.1, 6), gl)); sp.position.y = h + r * 0.55; k.add(sp);
    const ka = new T.Mesh(new T.CylinderGeometry(r * 0.22, r * 0.3, h * 0.92, 6), lyser(0xe8c8ff, 1.3)); ka.position.y = h * 0.46; k.add(ka); karnor.push(ka.material);
  }
  kloss(g, 0.5, 0.02, 0.03, lyser(0xc89aff, 1.8), 0, 0.12, 1.24);
  g.userData.tick = (t) => karnor.forEach((m, i) => { m.emissiveIntensity = 1.2 + Math.sin(t * 1.5 + i * 1.2) * 0.45; });
  puck(g, 1.85, 1.1, -0.3, sten, new T.MeshPhysicalMaterial({ color: farg, roughness: 0.1, clearcoat: 1 }), lyser(0xc89aff, 1.6), 0.48);
  return g;
}

// ---------- 2053 SNÄCKAN: ett vridet snäckskal i pärlemor med korallrött ljus i öppningen ----------
function snacka(tel) {
  const T = TH(), g = new T.Group(), skal = kropp(tel, '#f0dcd0'), m = massing(), s = new T.Group();
  svarv(g, [[0, 0], [0.95, 0], [1.0, 0.05], [0.9, 0.14], [0, 0.14]], mat(0x3a5a62, { roughness: 0.6 }));
  s.position.set(0.08, 1.12, 0); g.add(s);
  // kammarna: klot som växer längs en spiral, med en tunn mässingsribba på var fjärde
  const N = 58, p = (i) => { const q = i / (N - 1), a = q * Math.PI * 4.3 + 2.35, R = 0.1 + 0.78 * Math.pow(q, 1.5); return [Math.cos(a) * R, Math.sin(a) * R, 0.06 + 0.44 * Math.pow(q, 1.35), a]; };
  for (let i = 0; i < N; i++) {
    const [x, y, r, a] = p(i), k = klot(s, r, skal, x, y, 0, 22); k.scale.z = 0.92;
    if (i % 5 === 0 && i > 8 && i < N - 3) { const t = skugg(new T.Mesh(new T.TorusGeometry(r * 1.01, 0.014, 8, 40), m)); t.position.set(x, y, 0); t.rotation.set(Math.PI / 2, 0, 0); t.rotation.order = 'ZXY'; t.rotation.z = a; t.scale.y = 0.92; s.add(t); }
  }
  const [mx, my, mr, ma] = p(N - 1), o = new T.Group(); o.position.set(mx, my, 0); o.rotation.z = ma + Math.PI / 2; s.add(o);
  const op = new T.Mesh(new T.SphereGeometry(mr * 0.84, 28, 18), lyser(0xff7a6a, 0.9)); op.position.x = mr * 0.32; op.scale.set(0.8, 1, 0.95); o.add(op);
  const kant = skugg(new T.Mesh(new T.TorusGeometry(mr * 0.9, 0.05, 12, 44), m)); kant.rotation.y = Math.PI / 2; kant.position.x = mr * 0.42; o.add(kant);
  g.userData.tick = (t) => { op.material.emissiveIntensity = 0.85 + Math.sin(t * 1.6) * 0.25; };
  puck(g, 1.8, 1.05, -0.3, mat(0xf0dcd0, { roughness: 0.35, clearcoat: 1 }), mat(0x3a5a62), lyser(0xff7a6a, 1.4), 0.5);
  return g;
}

const pix = (id) => (x, X, Y) => KONSOL[id].rita(x, X, Y);   // samma pixelbild som i nyheterna och museet
export const KONSOLER = [
  { id: 'konsol-lykta', namn: $t('NIMBA ALBA'), forebild: 'Egen design: buktig papperslykta med mässingsringar mellan två valnötslock', ar: 2028, glimt: 'marco', bygg: lykta, oppna: null, pixel: pix('alba'), info: 'En rund papperslykta med varmt ljus, mässingsringar och en bygel. Handkontrollen är en liten puck i samma papper.' },
  { id: 'konsol-bok', namn: $t('NIMBA FOLIA'), forebild: 'Egen design: fickkonsol i form av en röd bok med två skärmar', ar: 2031, glimt: 'tetrix', bygg: bok, oppna: [$t('BOKEN'), 0], pixel: pix('folia'), info: 'Slås upp som en bok, med en skärm på varje sida, mässingshörn och räfflad rygg.' },
  { id: 'konsol-bord', namn: $t('HOLOBORDET'), forebild: 'Egen design: runt valnötsbord med en ö av ljus över skivan', ar: 2034, glimt: 'gruvkraft', bygg: bord, oppna: null, pixel: pix('holobordet'), info: 'Ett lågt runt bord för fyra spelare. Spelet svävar över skivan som en liten ö av ljus.' },
  { id: 'konsol-kupol', namn: $t('VELIA SFERA'), forebild: 'Egen design: glaskupol på plommonfärgad sockel med en planet i', ar: 2037, glimt: 'marco', bygg: kupol, oppna: null, pixel: pix('sfera'), info: 'En glaskupol på en plommonfärgad sockel. I kupolen snurrar en liten planet med ring.' },
  { id: 'konsol-ring', namn: $t('VELIA CORONA'), forebild: 'Egen design: lätt pannring med ljusband på ett ställ av trä', ar: 2041, glimt: 'sonny', bygg: ring, oppna: null, pixel: pix('corona'), info: 'En lätt ring över pannan i stället för glasögon, med ett ljusband fram och två fingerringar som kontroller.' },
  { id: 'konsol-kristall', namn: $t('TRILLIA OMEGA'), forebild: 'Egen design: fem sexkantiga glaspelare på en skifferplatta', ar: 2049, glimt: 'sonny', bygg: kristall, oppna: null, pixel: pix('omega'), info: 'Fem pelare av lila glas som växer ur en skifferplatta. Ljuset i dem pulserar när spelet laddar.' },
  { id: 'konsol-snacka', namn: $t('SNÄCKAN'), forebild: 'Egen design: vridet snäckskal i pärlemor med korallrött ljus', ar: 2053, glimt: 'marco', bygg: snacka, oppna: null, pixel: pix('snackan'), info: 'Ett snäckskal i pärlemor på ett havsgrönt fat. Det lyser korallrött ur öppningen.' },
];
