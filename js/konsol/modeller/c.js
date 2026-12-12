// Konsoler i 3D, grupp C. Samma format som KONSOLFORMER i ../konsol-gl.js. Verktygen finns i ../gl-verktyg.js.
// Fyra egna konsoler: skivspelaren med runt fönster (1999), förstärkaren i brons (2003), kvadraten med diamantfönster (2002) och boken med två skärmar (2005). Modellenhet 1 = 10 cm.
import { $t } from '../../core/i18n.js';
import * as V from '../gl-verktyg.js';
import { glimtBild } from '../glimtar.js';

const { TH, mat, glans, lyser, skugg, platta, staende, kloss, rund, kabel, styrkors, glimtSkarm, kropp, klamp01 } = V;

// ---------- egna hjälpare ----------
// liggande form sedd ovanifrån (formens +y = bakåt), extruderad uppåt till höjden hojd med rundade kanter
function ligg(g, form, hojd, m, x, y, z, bev = 0.03) {
  const T = TH(), b = Math.min(bev, hojd / 2 - 0.002);
  const geo = new T.ExtrudeGeometry(form, { depth: Math.max(0.002, hojd - 2 * b), bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 4, curveSegments: 28 });
  geo.computeVertexNormals();
  const me = skugg(new T.Mesh(geo, m)); me.rotation.x = -Math.PI / 2; me.position.set(x, y + b, z); g.add(me); return me;
}
// rundad rektangel som väg (för hål i former), mitt i (cx, cy)
function rektVag(vag, cx, cy, w, h, r) {
  const x0 = cx - w / 2, y0 = cy - h / 2; r = Math.min(r, w / 2 - 0.001, h / 2 - 0.001);
  vag.moveTo(x0 + r, y0); vag.lineTo(x0 + w - r, y0); vag.quadraticCurveTo(x0 + w, y0, x0 + w, y0 + r);
  vag.lineTo(x0 + w, y0 + h - r); vag.quadraticCurveTo(x0 + w, y0 + h, x0 + w - r, y0 + h);
  vag.lineTo(x0 + r, y0 + h); vag.quadraticCurveTo(x0, y0 + h, x0, y0 + h - r); vag.lineTo(x0, y0 + r); vag.quadraticCurveTo(x0, y0, x0 + r, y0);
  return vag;
}
// rita på en duk och gör en textur av den (skarp = pixlar utan utsmetning)
function duk(w, h, rita, skarp = false) {
  const T = TH(), c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; rita(x, w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; if (skarp) { t.magFilter = T.NearestFilter; t.minFilter = T.LinearFilter; t.generateMipmaps = false; }
  t.userData = { duk: c, x }; return t;
}
// platt dekal: 'upp' (ligger, bildens överkant bakåt), 'fram', 'bak', 'vanster', 'hoger'
function dekal(g, tex, w, h, x, y, z, riktning = 'upp', o = {}) {
  const T = TH(), me = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.45, metalness: 0.05, ...o }));
  if (riktning === 'upp') me.rotation.x = -Math.PI / 2; else if (riktning === 'bak') me.rotation.y = Math.PI; else if (riktning === 'vanster') me.rotation.y = -Math.PI / 2; else if (riktning === 'hoger') me.rotation.y = Math.PI / 2;
  me.position.set(x, y, z); g.add(me); return me;
}
// låg kupol (sfärkalott) med textur projicerad uppifrån
function kupol(g, r, h, m, x, y, z) {
  const T = TH(), R = (r * r + h * h) / (2 * h), th = Math.asin(Math.min(1, r / R));
  const geo = new T.SphereGeometry(R, 48, 12, 0, Math.PI * 2, 0, th), pos = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, pos.getX(i) / (2 * r) + 0.5, -pos.getZ(i) / (2 * r) + 0.5);
  uv.needsUpdate = true;
  const me = skugg(new T.Mesh(geo, m)); me.position.set(x, y + h - R, z); g.add(me); return me;
}
// cylinder som pekar framåt (knappar och portar på framsidor)
const framRund = (g, r, d, m, x, y, z, seg = 24) => { const me = rund(g, r, d, m, x, y, z, seg); me.rotation.x = Math.PI / 2; return me; };
// lokal punkt i en vriden handkontroll → världskoordinat (för sladdarna)
const varld = (kx, kz, rot, lx, ly, lz) => [kx + lx * Math.cos(rot) + lz * Math.sin(rot), ly, kz - lx * Math.sin(rot) + lz * Math.cos(rot)];
// spelskivans etikett: glimtens stillbild i en cirkel med titelband och hål i mitten
function skivEtikett(id, titel, band = '#1a1a24') {
  return duk(256, 256, (x) => {
    x.save(); x.beginPath(); x.arc(128, 128, 127, 0, Math.PI * 2); x.clip();
    const src = glimtBild(id, 1.2);
    if (src) { const k = 256 / src.height, w = src.width * k; x.imageSmoothingEnabled = false; x.drawImage(src, 128 - w / 2, 0, w, 256); }
    x.fillStyle = band; x.fillRect(0, 186, 256, 70);
    x.fillStyle = '#ffffff'; x.font = 'bold 26px system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(titel, 128, 210);
    x.restore();
    x.fillStyle = 'rgba(210,214,224,1)'; x.beginPath(); x.arc(128, 128, 40, 0, Math.PI * 2); x.fill();
    x.globalCompositeOperation = 'destination-out'; x.beginPath(); x.arc(128, 128, 15, 0, Math.PI * 2); x.fill();
  });
}
function spelskiva(g, r, id, titel, x, y, z, band) {
  const T = TH(), skivM = new T.MeshPhysicalMaterial({ color: 0xd8dce4, metalness: 0.9, roughness: 0.12, iridescence: 1, iridescenceIOR: 1.6, iridescenceThicknessRange: [200, 600] });
  rund(g, r, 0.012, skivM, x, y + 0.006, z, 48);
  dekal(g, skivEtikett(id, titel, band), r * 1.94, r * 1.94, x, y + 0.0125, z, 'upp', { roughness: 0.5, metalness: 0 });
}
// text i systemets typsnitt på genomskinlig botten (märken och logotyper)
const textTextur = (s, farg, w = 512, h = 96, typsnitt = 'bold 64px system-ui, sans-serif') => duk(w, h, (x) => { x.fillStyle = farg; x.font = typsnitt; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, w / 2, h / 2 + 2); });

// 2D-pixelbilderna (40×28) för tidslinjen
const R2 = (x, X, Y, W, H, f) => { if (W <= 0 || H <= 0) return; x.fillStyle = f; x.fillRect(Math.round(X), Math.round(Y), Math.round(W), Math.round(H)); };
const P2 = (x, X, Y, f) => R2(x, X, Y, 1, 1, f);
const skugga2 = (x, X, Y, w) => { R2(x, X + 2, Y, w - 4, 1, 'rgba(0,0,0,0.35)'); R2(x, X + 4, Y + 1, w - 8, 1, 'rgba(0,0,0,0.2)'); };
function lada2(x, X, Y, w, topp, fram, cTopp, cFram, cKant = '#101018') {
  R2(x, X + 2, Y, w - 2, topp, cTopp); R2(x, X, Y + topp, w, fram, cFram);
  for (let i = 0; i < topp; i++) P2(x, X + 2 - Math.round((i / topp) * 2), Y + i, cTopp);
  R2(x, X, Y + topp + fram - 1, w, 1, cKant); R2(x, X + 2, Y, w - 2, 1, 'rgba(255,255,255,0.35)');
}

// fröad slump, så att texturerna ser likadana ut varje gång
const slump = (fro) => { let s = fro >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
// svarvad form: profilpunkter [r, y] runt y-axeln
function svarv(g, pts, m, seg = 72) {
  const T = TH(), me = skugg(new T.Mesh(new T.LatheGeometry(pts.map(([r, y]) => new T.Vector2(r, y)), seg), m)); g.add(me); return me;
}
// grupp vriden runt y-axeln till vinkeln a (0 = rakt fram, + = åt höger): det som läggs på z = r hamnar på en rund sida
const runt = (g, a) => { const T = TH(), q = new T.Group(); q.rotation.y = a; g.add(q); return q; };
// rökfärgat, genomskinligt plastglas som inte kastar skugga på det som ligger under
const rokglas = (color = 0x8aa4b4, opacity = 0.42) => new (TH().MeshPhysicalMaterial)({ color, transparent: true, opacity, roughness: 0.06, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.03, depthWrite: false });
const utanSkugga = (me) => { me.castShadow = false; return me; };
// borstad aluminium (fina vågräta drag)
const borstad = () => duk(256, 128, (x, w, h) => {
  const r = slump(7); x.fillStyle = '#c4c7cc'; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 1400; i++) { const v = 160 + Math.floor(r() * 80); x.fillStyle = `rgba(${v},${v},${v + 5},0.55)`; x.fillRect(r() * w - 20, Math.floor(r() * h), 20 + r() * 140, 1); }
});


// form med rundade hörn ur en lista punkter [u, v]; rr = en radie eller en per hörn
function rundForm(pts, rr) {
  const T = TH(), s = new T.Shape(), n = pts.length;
  for (let i = 0; i < n; i++) {
    const [px, py] = pts[i], [ax, ay] = pts[(i + n - 1) % n], [bx, by] = pts[(i + 1) % n], r = Array.isArray(rr) ? rr[i] : rr;
    const la = Math.hypot(ax - px, ay - py), lb = Math.hypot(bx - px, by - py), ka = Math.min(r, la / 2) / la, kb = Math.min(r, lb / 2) / lb;
    const p1 = [px + (ax - px) * ka, py + (ay - py) * ka], p2 = [px + (bx - px) * kb, py + (by - py) * kb];
    if (i) s.lineTo(p1[0], p1[1]); else s.moveTo(p1[0], p1[1]);
    s.quadraticCurveTo(px, py, p2[0], p2[1]);
  }
  s.closePath(); return s;
}
// sidoprofil (formens u = z framåt, v = y uppåt) som dras ut i sidled till bredden bredd, mitt på x. Ytan ligger bev utanför formen.
function sidprofil(g, form, bredd, m, x = 0, bev = 0.03) {
  const T = TH(), d = Math.max(0.002, bredd - 2 * bev);
  const geo = new T.ExtrudeGeometry(form, { depth: d, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 4, curveSegments: 24 });
  geo.computeVertexNormals();
  const me = skugg(new T.Mesh(geo, m)); me.rotation.y = -Math.PI / 2; me.position.set(x + d / 2, 0, 0); g.add(me); return me;
}

// ---------- 1999: skivspelaren med runt fönster ----------
// en körsbärsröd låda med rundad framkant. Skivan står upprätt bakom ett runt glasfönster i kromring som öppnas åt sidan.
function vortex(tel) {
  const T = TH(), g = new T.Group(), m = kropp(tel, '#b8283a'), b = 0.04;
  const krom = mat(0xe2e4ea, { metalness: 0.92, roughness: 0.16, clearcoat: 0 }), kol = mat(0x26282d, { roughness: 0.55 }), gummi = mat(0x18191c, { roughness: 0.85, clearcoat: 0 });
  const W = 1.96, Z1 = 0.6, Z0 = -0.74, Y0 = 0.07, H = 1.04, F = Z1 + b, TOPP = Y0 + H + b;
  for (const [fx, fz] of [[-0.78, -0.55], [0.78, -0.55], [-0.78, 0.45], [0.78, 0.45]]) rund(g, 0.09, 0.04, gummi, fx, 0.02, fz, 20);
  sidprofil(g, rundForm([[Z1, Y0], [Z1, Y0 + H], [Z0, Y0 + H], [Z0, Y0]], [0.05, 0.36, 0.16, 0.05]), W, m, 0, b);
  // kromlist längs sidorna
  for (const sx of [-1, 1]) kloss(g, 0.012, 0.03, 1.2, krom, sx * (W / 2 + 0.004), 0.24, -0.07);
  // fönstret: kromring och mörk botten i fronten, skivan står upprätt med etiketten framåt
  const PX = -0.44, PY = 0.44, PR = 0.29;
  const bez = skugg(new T.Mesh(new T.TorusGeometry(PR + 0.045, 0.028, 12, 72), krom)); bez.position.set(PX, PY, F + 0.01); g.add(bez);
  framRund(g, PR + 0.03, 0.016, kol, PX, PY, F + 0.008, 64);
  const sk = new T.Group(); sk.position.set(PX, PY, F + 0.016); sk.rotation.x = Math.PI / 2; g.add(sk);
  spelskiva(sk, PR - 0.03, 'galentaxi', $t('TURBOTAXI'), 0, 0, 0, '#7a1420');
  rund(sk, 0.04, 0.03, krom, 0, 0.015, 0, 20);
  // luckan: rökglas i kromring med ett grepp till höger, gångjärn till vänster
  const lucka = new T.Group(); lucka.position.set(PX - PR - 0.06, PY, F + 0.06); g.add(lucka);
  utanSkugga(framRund(lucka, PR + 0.01, 0.018, rokglas(0x9a6a70, 0.34), PR + 0.06, 0, 0, 64));
  const lr = skugg(new T.Mesh(new T.TorusGeometry(PR + 0.025, 0.036, 12, 72), krom)); lr.position.set(PR + 0.06, 0, 0); lucka.add(lr);
  staende(lucka, 0.07, 0.16, 0.05, krom, 2 * PR + 0.14, -0.08, 0, 0.03, 0.01);
  for (const sy of [-1, 1]) rund(g, 0.028, 0.1, krom, PX - PR - 0.06, PY + sy * 0.17, F + 0.045, 16);
  // högra halvan av fronten: namnet, en nivåmätare med sex lampor, strömknappen och två portar
  dekal(g, textTextur($t('TORA'), '#f6e8e2', 512, 128, 'bold 92px system-ui, sans-serif'), 0.4, 0.1, 0.3, 0.76, F + 0.002, 'fram');
  staende(g, 0.5, 0.09, 0.012, kol, 0.29, 0.52, F - 0.004, 0.02, 0.004);
  const leds = []; for (let i = 0; i < 6; i++) { const lm = lyser(i < 4 ? 0xffb02a : 0xff4a3a, 1.2); leds.push(lm); kloss(g, 0.05, 0.035, 0.012, lm, 0.105 + i * 0.074, 0.565, F + 0.006); }
  framRund(g, 0.1, 0.02, kol, 0.72, 0.56, F + 0.006, 40);
  const strom = skugg(new T.Mesh(new T.TorusGeometry(0.09, 0.008, 8, 40), lyser(0xffb02a, 1.6))); strom.position.set(0.72, 0.56, F + 0.018); g.add(strom);
  framRund(g, 0.07, 0.05, krom, 0.72, 0.56, F + 0.03, 40);
  for (const px of [0.14, 0.42]) { staende(g, 0.2, 0.12, 0.03, kol, px, 0.15, F + 0.004, 0.05, 0.008); kloss(g, 0.12, 0.03, 0.02, krom, px, 0.21, F + 0.018); }
  staende(g, 0.16, 0.07, 0.03, krom, 0.72, 0.17, F + 0.008, 0.03, 0.008);
  // ovansidan: kylspringor på den platta delen
  for (let i = 0; i < 9; i++) kloss(g, 1.4, 0.006, 0.028, kol, 0, TOPP + 0.002, -0.54 + i * 0.075);
  // baksidan: uttagspanel
  staende(g, 0.9, 0.3, 0.02, kol, 0.2, 0.2, Z0 - b - 0.006, 0.04, 0.006);
  for (const [px, w] of [[-0.05, 0.2], [0.22, 0.16], [0.45, 0.1]]) kloss(g, w, 0.09, 0.02, krom, px, 0.36, Z0 - b - 0.016);
  // handkontrollen: rundad kolgrå bricka med körsbärsröd framplatta, rund styrskiva till vänster och fyra knappar i fyrkant till höger
  const KX = 2.05, KZ = 0.85, KR = -0.38, k = new T.Group(); k.position.set(KX, 0, KZ); k.rotation.y = KR; g.add(k);
  const f = new T.Shape(); rektVag(f, 0, 0, 1.3, 0.56, 0.24);
  ligg(k, f, 0.22, kol, 0, 0, 0, 0.07);
  const fp = new T.Shape(); rektVag(fp, 0, 0, 1.12, 0.4, 0.17); ligg(k, fp, 0.014, m, 0, 0.214, 0, 0.005);
  const Y = 0.228;
  rund(k, 0.145, 0.012, kol, -0.36, Y, 0, 40); rund(k, 0.115, 0.035, krom, -0.36, Y + 0.012, 0, 40); rund(k, 0.05, 0.012, kol, -0.36, Y + 0.036, 0, 24);
  for (const [bx, bz, kr] of [[0.26, -0.07, true], [0.42, -0.07, false], [0.26, 0.09, false], [0.42, 0.09, true]]) { rund(k, 0.062, 0.01, kol, bx, Y, bz, 24); rund(k, 0.05, 0.04, kr ? krom : glans(0x3a3c42), bx, Y + 0.015, bz, 24); }
  for (const bx of [-0.06, 0.06]) kloss(k, 0.08, 0.02, 0.03, kol, bx, Y + 0.005, 0.12);
  for (const sx of [-1, 1]) kloss(k, 0.3, 0.08, 0.08, mat(0x3a3c42), sx * 0.4, 0.14, -0.29);
  const p1 = varld(KX, KZ, KR, 0, 0.1, -0.28), p2 = varld(KX, KZ, KR, -0.1, 0.03, -0.62);
  kabel(g, [p1, p2, [1.0, 0.03, 1.02], [0.3, 0.03, 0.98], [0.14, 0.12, F + 0.16], [0.14, 0.2, F + 0.03]], kol, 0.022);
  g.userData.tick = (t) => { const niva = 2.5 + 2.5 * Math.abs(Math.sin(t * 2.3) * Math.cos(t * 0.9)); leds.forEach((lm, i) => { lm.emissiveIntensity = i < niva ? 1.8 : 0.12; }); };
  g.userData.satt = (o = 0) => { lucka.rotation.y = -klamp01(o) * 1.75; };
  return g;
}

// ---------- 2003: förstärkaren i brons ----------
function prima(tel) {
  const T = TH(), g = new T.Group(), m = kropp(tel, '#5a4636'), W = 3.0, D = 2.4, H = 0.78, Y0 = 0.08, TOPP = Y0 + H;
  const alu = new T.MeshPhysicalMaterial({ map: borstad(), color: 0xf0d29a, metalness: 0.55, roughness: 0.38, clearcoat: 0.2 }), aluMatt = new T.MeshPhysicalMaterial({ map: borstad(), color: 0xe8cc98, metalness: 0.2, roughness: 0.55 });
  const mork = mat(0x1c1612, { roughness: 0.6 }), matt = mat(0x2a221c, { roughness: 1, metalness: 0, clearcoat: 0, specularIntensity: 0.1 }), springa = mat(0x060504, { roughness: 1, clearcoat: 0, specularIntensity: 0 }), amber = (s = 1.8) => lyser(0xffa62a, s);
  // fötter: fyra låga metallkoner
  for (const [fx, fz] of [[-1.25, -0.95], [1.25, -0.95], [-1.25, 0.95], [1.25, 0.95]]) { const fot = skugg(new T.Mesh(new T.CylinderGeometry(0.14, 0.1, Y0, 28), alu)); fot.position.set(fx, Y0 / 2, fz); g.add(fot); }
  // lådan (brons) och den borstade champagnefärgade frontpanelen med mörka kinder i kanterna
  const fram = D / 2;
  platta(g, W, D - 0.1, H, m, 0, Y0, -0.05, 0.05, 0.03);
  staende(g, W + 0.04, H + 0.02, 0.1, alu, 0, Y0 - 0.01, fram - 0.05, 0.035, 0.015);
  for (const sx of [-1, 1]) staende(g, 0.09, H + 0.08, 0.18, mork, sx * (W / 2 + 0.06), Y0 - 0.04, fram - 0.08, 0.035, 0.02);
  // ovansidan: två matta galler i kanterna och en upphöjd skiva i mörk valnöt i mitten
  for (const fx of [-0.98, 0.98]) { platta(g, 0.8, D - 0.5, 0.012, matt, fx, TOPP - 0.002, -0.15, 0.03, 0.004); for (let i = 0; i < 12; i++) kloss(g, 0.7, 0.006, 0.03, springa, fx, TOPP + 0.012, -0.98 + i * 0.075); }
  const tra = new T.MeshPhysicalMaterial({ map: duk(128, 256, (x, w, h) => { const r = slump(11); x.fillStyle = '#4a2c1a'; x.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { const v = r(); x.fillStyle = v < 0.5 ? 'rgba(30,16,8,0.5)' : 'rgba(120,74,40,0.35)'; const xx = r() * w; x.fillRect(xx, 0, 1 + r() * 2.5, h); } }), roughness: 0.85, metalness: 0, clearcoat: 0, specularIntensity: 0.15 });
  platta(g, 1.0, D - 0.5, 0.03, tra, 0, TOPP - 0.002, -0.15, 0.06, 0.012);
  kloss(g, W - 0.2, 0.01, 0.05, alu, 0, TOPP + 0.004, fram - 0.18);
  // skivlådan till vänster: en smal springa med en bärnstensgul linje; lådan glider ut
  const LX = -0.62, LY = 0.5;
  kloss(g, 1.34, 0.13, 0.02, mork, LX, LY + 0.065, fram + 0.002);
  const lada = new T.Group(); lada.position.set(LX, LY, 0); g.add(lada);
  platta(lada, 1.22, 1.2, 0.03, mat(0x2c241e), 0, 0.01, fram - 0.62, 0.03, 0.008);
  rund(lada, 0.58, 0.006, mat(0x120e0c), 0, 0.042, fram - 0.62, 64);
  spelskiva(lada, 0.55, 'haloo', $t('GLORIA'), 0, 0.045, fram - 0.62, '#5a3a14');
  staende(lada, 1.28, 0.11, 0.05, alu, 0, 0.01, fram + 0.015, 0.02, 0.008);
  kloss(lada, 1.1, 0.01, 0.01, amber(1.6), 0, 0.03, fram + 0.042);
  // fyra portar i en mörk list under skivlådan
  kloss(g, 1.6, 0.22, 0.02, mork, -0.52, 0.22, fram + 0.002);
  for (const px of [-1.1, -0.72, -0.34, 0.04]) { staende(g, 0.26, 0.11, 0.03, mat(0x2e2620), px, 0.165, fram + 0.004, 0.025, 0.008); kloss(g, 0.18, 0.03, 0.02, alu, px, 0.22, fram + 0.016); }
  // displayfönstret: rökglas med tillverkarens namn i bärnsten
  staende(g, 0.82, 0.22, 0.02, mat(0x0c0a08, { roughness: 0.1, clearcoat: 1 }), 0.62, 0.48, fram + 0.004, 0.02, 0.005);
  dekal(g, textTextur($t('AXIOM'), '#ffb43a', 512, 128, 'bold 84px system-ui, sans-serif'), 0.56, 0.14, 0.62, 0.59, fram + 0.016, 'fram', { emissive: 0xff9a20, emissiveIntensity: 0.7 });
  // två små tryckknappar under displayen
  for (const [bx, s] of [[0.42, 'POWER'], [0.82, 'OPEN']]) { staende(g, 0.16, 0.06, 0.04, alu, bx, 0.22, fram + 0.01, 0.02, 0.006); dekal(g, textTextur($t(s), '#3a2e24', 256, 64, 'bold 40px system-ui, sans-serif'), 0.16, 0.04, bx, 0.33, fram + 0.002, 'fram'); }
  kloss(g, 0.03, 0.03, 0.01, amber(2.4), 0.26, 0.25, fram + 0.004);
  // den stora ratten till höger: bärnstensring, räfflad knopp, prick
  const RX = 1.18, RY = 0.47;
  framRund(g, 0.28, 0.02, mork, RX, RY, fram + 0.006, 48);
  const rring = new T.Mesh(new T.TorusGeometry(0.255, 0.012, 8, 56), amber(1.4)); rring.position.set(RX, RY, fram + 0.02); g.add(rring);
  framRund(g, 0.21, 0.12, mat(0xd2c4a8, { metalness: 0.85, roughness: 0.42 }), RX, RY, fram + 0.07, 40);
  framRund(g, 0.18, 0.012, alu, RX, RY, fram + 0.135, 48);
  kloss(g, 0.025, 0.06, 0.01, amber(2.2), RX, RY + 0.12, fram + 0.142);
  // baksidan: fyrkantiga ventilationsgaller och uttag
  for (const fx of [-0.9, 0.5]) { kloss(g, 0.62, 0.42, 0.01, mork, fx, 0.48, -1.25 - 0.004); for (let i = 0; i < 7; i++) kloss(g, 0.58, 0.022, 0.02, m, fx, 0.31 + i * 0.056, -1.25 - 0.012); }
  kloss(g, 0.3, 0.1, 0.03, mork, 1.15, 0.45, -1.25 - 0.005); kloss(g, 0.14, 0.12, 0.03, mork, 1.15, 0.25, -1.25 - 0.005);
  // handkontrollen: smal champagnefärgad bro med bronsgrepp, styrkors och spak till vänster, fyra metallknappar i rak rad till höger
  const KX = 2.6, KZ = 1.75, KR = -0.3, k = new T.Group(); k.position.set(KX, 0, KZ); k.rotation.y = KR; g.add(k);
  ligg(k, rundForm([[-0.78, 0.2], [0.78, 0.2], [0.86, -0.3], [0.5, -0.3], [0.38, -0.12], [-0.38, -0.12], [-0.5, -0.3], [-0.86, -0.3]], [0.14, 0.14, 0.12, 0.1, 0.1, 0.1, 0.1, 0.12]), 0.2, m, 0, 0, 0, 0.06);
  const Y = 0.2;
  platta(k, 1.36, 0.28, 0.014, aluMatt, 0, Y - 0.004, -0.04, 0.1, 0.004);
  kloss(k, 0.3, 0.01, 0.02, amber(2), 0, Y + 0.012, -0.15);
  rund(k, 0.12, 0.012, mork, -0.52, Y + 0.008, -0.04, 32); styrkors(k, 0.17, mork, -0.52, Y + 0.032, -0.04);
  rund(k, 0.09, 0.016, mork, -0.2, Y + 0.008, 0.0, 28); rund(k, 0.025, 0.05, mork, -0.2, Y + 0.035, 0.0); rund(k, 0.07, 0.03, mat(0xd2c4a8, { metalness: 0.8, roughness: 0.4 }), -0.2, Y + 0.065, 0.0, 28);
  for (const [i, bx] of [0.16, 0.32, 0.48, 0.64].entries()) { rund(k, 0.058, 0.012, mork, bx, Y + 0.008, -0.04, 24); rund(k, 0.046, 0.035, i === 3 ? glans(0xffa62a, { emissive: 0xff8a10, emissiveIntensity: 0.15 }) : mat(0xd8cab0, { metalness: 0.8, roughness: 0.35 }), bx, Y + 0.025, -0.04, 24); }
  for (const sx of [-1, 1]) kloss(k, 0.3, 0.08, 0.08, mork, sx * 0.55, 0.14, -0.22);
  const p1 = varld(KX, KZ, KR, 0, 0.12, -0.22), p2 = varld(KX, KZ, KR, -0.1, 0.03, -0.7);
  kabel(g, [p1, p2, [1.95, 0.03, 1.55], [0.5, 0.03, 1.6], [0.04, 0.2, fram + 0.03]], mat(0x1c1612), 0.024);
  g.userData.satt = (o = 0) => { lada.position.z = klamp01(o) * 1.2; };
  return g;
}

// ---------- 2002: kvadraten ----------
// en låg, kvadratisk silverplatta på fyra mintgröna fötter. Ett diamantformat fönster (en kvadrat vriden ett åttondels varv) visar den lilla skivan.
const diamant = (R, r = 0.06) => rundForm([[0, R], [R, 0], [0, -R], [-R, 0]], r);
function kvadra(tel) {
  const T = TH(), g = new T.Group(), m = kropp(tel, '#b4bac2'), S = 1.56, H = 0.4, Y0 = 0.07, TOPP = Y0 + H, fram = S / 2;
  const mint = mat(0x7fd6b4, { roughness: 0.35 }), grafit = mat(0x2c3036, { roughness: 0.7, clearcoat: 0.1 }), mork = mat(0x1c1e22, { roughness: 0.6 }), krom = mat(0xd0d4da, { metalness: 0.85, roughness: 0.3 });
  // fyra mintgröna fötter, kroppen och en grafitkjol längst ner
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) rund(g, 0.1, Y0 + 0.01, mint, sx * (S / 2 - 0.22), (Y0 + 0.01) / 2, sz * (S / 2 - 0.22), 24);
  platta(g, S, S, H, m, 0, Y0, 0, 0.22, 0.07);
  platta(g, S + 0.014, S + 0.014, 0.07, grafit, 0, Y0 - 0.005, 0, 0.225, 0.012);
  // diamantfönstret: mörk botten, skivan och luckan (mintgrön ram med rökglas) med gångjärn i det bakre hörnet
  ligg(g, diamant(0.6), 0.006, mork, 0, TOPP - 0.002, 0, 0.002);
  spelskiva(g, 0.34, 'marcosolsken', $t('PIPO SOLSKEN'), 0, TOPP + 0.004, 0, '#2a6a5a');
  rund(g, 0.045, 0.03, krom, 0, TOPP + 0.025, 0, 20);
  const lucka = new T.Group(); lucka.position.set(0, TOPP + 0.004, -0.68); g.add(lucka);
  const ram = diamant(0.68, 0.08); ram.holes.push(diamant(0.53, 0.05));
  ligg(lucka, ram, 0.05, mint, 0, 0, 0.68, 0.015);
  utanSkugga(ligg(lucka, diamant(0.55, 0.05), 0.02, rokglas(0x5a8a80, 0.38), 0, 0.02, 0.68, 0.005));
  kloss(lucka, 0.16, 0.03, 0.06, mint, 0, 0.03, 1.36);
  { const gj = rund(g, 0.03, 0.22, grafit, 0, TOPP + 0.03, -0.66, 16); gj.rotation.z = Math.PI / 2; }
  // hörnen på locket: ström med lampa (fram vänster), öppna (fram höger), lufthål (bak)
  rund(g, 0.09, 0.012, mork, -0.52, TOPP + 0.002, 0.52, 32); rund(g, 0.07, 0.035, krom, -0.52, TOPP + 0.01, 0.52, 32);
  kloss(g, 0.04, 0.012, 0.04, lyser(0x7fffc8, 2.2), -0.34, TOPP + 0.002, 0.6);
  rund(g, 0.08, 0.012, mork, 0.52, TOPP + 0.002, 0.52, 28); rund(g, 0.06, 0.03, grafit, 0.52, TOPP + 0.01, 0.52, 28);
  for (const sx of [-1, 1]) for (const hx of [0.5, 0.58, 0.66]) for (const hz of [0.5, 0.58, 0.66]) if (hx + hz > 1.07) rund(g, 0.022, 0.01, mork, sx * hx, TOPP + 0.002, -hz, 12);
  // framsidan: namnet, två portar och en lampa
  dekal(g, textTextur($t('TENKO'), '#2c3036', 512, 128, 'bold 92px system-ui, sans-serif'), 0.32, 0.08, 0, Y0 + 0.28, fram + 0.004, 'fram');
  for (const px of [-0.46, 0.46]) { staende(g, 0.24, 0.13, 0.03, mork, px, Y0 + 0.13, fram + 0.002, 0.05, 0.008); kloss(g, 0.14, 0.03, 0.02, krom, px, Y0 + 0.195, fram + 0.016); }
  kloss(g, 0.2, 0.01, 0.01, lyser(0x7fffc8, 1.4), 0, Y0 + 0.18, fram + 0.004);
  // baksidan: uttagspanel
  staende(g, 0.8, 0.2, 0.02, mork, 0, Y0 + 0.11, -fram - 0.004, 0.04, 0.008);
  for (const [px, w] of [[-0.22, 0.18], [0.04, 0.18], [0.26, 0.1]]) kloss(g, w, 0.07, 0.02, krom, px, Y0 + 0.21, -fram - 0.012);
  // handkontrollen: grafit trapets med silverplatta, styrkors till vänster och tre mintgröna knappar på rad snett till höger
  const KX = 1.85, KZ = 1.25, KR = -0.42, k = new T.Group(); k.position.set(KX, 0, KZ); k.rotation.y = KR; g.add(k);
  ligg(k, rundForm([[-0.5, 0.24], [0.5, 0.24], [0.68, -0.26], [-0.68, -0.26]], 0.16), 0.22, grafit, 0, 0, 0, 0.07);
  ligg(k, rundForm([[-0.42, 0.17], [0.42, 0.17], [0.56, -0.19], [-0.56, -0.19]], 0.12), 0.014, m, 0, 0.214, 0, 0.005);
  const Y = 0.228;
  rund(k, 0.13, 0.01, mork, -0.36, Y, 0.02, 32); styrkors(k, 0.18, grafit, -0.36, Y + 0.022, 0.02);
  for (const [bx, bz] of [[0.2, 0.1], [0.36, 0.02], [0.52, -0.06]]) { rund(k, 0.066, 0.012, mork, bx, Y, bz, 28); rund(k, 0.054, 0.04, glans(0x7fd6b4), bx, Y + 0.018, bz, 28); }
  kloss(k, 0.1, 0.02, 0.035, mork, -0.04, Y + 0.004, 0.1);
  for (const sx of [-1, 1]) kloss(k, 0.3, 0.08, 0.08, mat(0x3a3e44), sx * 0.38, 0.14, -0.27);
  const p1 = varld(KX, KZ, KR, 0, 0.1, -0.27), p2 = varld(KX, KZ, KR, -0.05, 0.03, -0.58);
  kabel(g, [p1, p2, [1.15, 0.03, 1.15], [0.6, 0.03, 1.08], [0.46, 0.1, fram + 0.16], [0.46, Y0 + 0.195, fram + 0.03]], mat(0x2a2e34), 0.02);
  g.userData.satt = (o = 0) => { lucka.rotation.x = -klamp01(o) * 1.3; };
  return g;
}

// ---------- 2005: boken med två skärmar sida vid sida ----------
// pekskärmen: sex rutor med enkla symboler; ett finger trycker på dem i tur och ordning
function folioPekskarm() {
  const T = TH(), tex = duk(128, 96, () => {}, true), x = tex.userData.x;
  const r = (X, Y, W, H, f) => { x.fillStyle = f; x.fillRect(Math.round(X), Math.round(Y), Math.round(W), Math.round(H)); };
  const cirkel = (cx, cy, rr, f) => { for (let j = -rr; j <= rr; j++) { const w = Math.round(Math.sqrt(rr * rr - j * j)); r(cx - w, cy + j, w * 2 + 1, 1, f); } };
  const farger = [['#f2b630', '#c8861a'], ['#5ab0e8', '#2a78b8'], ['#e86a5a', '#b8402e'], ['#7ac85a', '#4a9a34'], ['#b08ae0', '#7a58b0'], ['#f0e6d0', '#c8b898']];
  const symbol = (i, cx, cy, f) => {
    if (i === 0) { r(cx - 1, cy - 7, 3, 14, f); r(cx - 7, cy - 1, 14, 3, f); r(cx - 4, cy - 4, 9, 9, f); }
    if (i === 1) { r(cx - 2, cy - 7, 3, 12, f); r(cx + 1, cy - 7, 5, 3, f); cirkel(cx - 4, cy + 5, 3, f); }
    if (i === 2) { cirkel(cx, cy, 7, f); cirkel(cx, cy, 4, '#ffffff'); cirkel(cx, cy, 2, f); }
    if (i === 3) { r(cx - 6, cy - 1, 8, 3, f); for (let j = 0; j < 5; j++) r(cx + 1 + j, cy - 4 + j, 1, 9 - 2 * j, f); }
    if (i === 4) { r(cx - 6, cy - 6, 12, 12, f); r(cx - 3, cy - 3, 6, 6, '#ffffff'); }
    if (i === 5) { for (let j = 0; j < 7; j++) r(cx - j, cy - 6 + j * 2, j * 2 + 1, 2, f); }
  };
  const rita = (t) => {
    r(0, 0, 128, 96, '#e6ebef');
    r(0, 0, 128, 12, '#2a2d30'); for (let i = 0; i < 3; i++) r(6 + i * 6, 4, 3, 3, ['#f2b630', '#5ab0e8', '#e86a5a'][i]); r(96, 4, 26, 3, '#5a5e64'); r(96, 4, 6 + Math.floor((t * 4) % 20), 3, '#7ac85a');
    const aktiv = Math.floor(t / 0.9) % 6, fas = (t % 0.9) / 0.9;
    for (let i = 0; i < 6; i++) {
      const tx = 6 + (i % 3) * 40, ty = 18 + Math.floor(i / 3) * 38, [ljus, mork] = farger[i], ned = i === aktiv && fas < 0.4;
      r(tx, ty + 2, 36, 32, '#b8c0c8'); r(tx, ty + (ned ? 2 : 0), 36, 32, ned ? mork : ljus); r(tx + 2, ty + (ned ? 4 : 2), 32, 2, 'rgba(255,255,255,0.45)');
      symbol(i, tx + 18, ty + 16 + (ned ? 2 : 0), ned ? '#ffffff' : mork);
    }
    // fingertoppen och en ring som sprids där den trycker
    const fx = 6 + (aktiv % 3) * 40 + 24, fy = 18 + Math.floor(aktiv / 3) * 38 + 22;
    if (fas < 0.6) { const rr = 3 + Math.round(fas * 18); x.strokeStyle = 'rgba(255,255,255,0.8)'; x.lineWidth = 1; x.beginPath(); x.arc(fx, fy, rr, 0, Math.PI * 2); x.stroke(); }
    cirkel(fx, fy, 4, 'rgba(240,200,170,0.85)'); r(fx - 2, fy - 3, 2, 2, 'rgba(255,240,230,0.9)');
    tex.needsUpdate = true;
  };
  rita(0);
  const me = new T.Mesh(new T.PlaneGeometry(0.58, 0.435), new T.MeshStandardMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.75, roughness: 0.3 }));
  return { me, tick: rita };
}
function folio(tel) {
  const T = TH(), g = new T.Group(), m = kropp(tel, '#86b84a'), HW = 1.0, D = 0.8, H = 0.1, RH = 0.07, SW = 0.58, SH = 0.435, SX = 0.43;
  const grafit = glans(0x2a2d31), sida = mat(0xf0e8d6, { roughness: 0.55 }), mork = mat(0x14161a, { roughness: 0.3, clearcoat: 1 }), gradde = mat(0xf2eee4, { roughness: 0.5 }), filt = mat(0xd8c49a, { roughness: 0.95, clearcoat: 0 });
  // vänstra halvan: spelskärmen och styrkorset
  platta(g, HW, D, H, m, -HW / 2, 0, 0, RH, 0.03, [RH, 0, 0, RH]);
  platta(g, HW - 0.08, D - 0.08, 0.006, sida, -HW / 2, H - 0.002, 0, RH - 0.04, 0.002, [RH - 0.04, 0, 0, RH - 0.04]);
  platta(g, SW + 0.05, SH + 0.05, 0.006, mork, -SX, H + 0.002, 0, 0.02, 0.002);
  const sk = glimtSkarm('valparna', SW, SH); sk.me.rotation.x = -Math.PI / 2; sk.me.position.set(-SX, H + 0.0095, 0); g.add(sk.me);
  rund(g, 0.1, 0.008, mork, -0.86, H + 0.002, 0.08, 36); styrkors(g, 0.15, grafit, -0.86, H + 0.018, 0.08);
  for (let i = 0; i < 3; i++) rund(g, 0.012, 0.006, mork, -0.86 + (i - 1) * 0.04, H + 0.002, -0.2, 10);
  dekal(g, textTextur($t('TENKO'), '#4a6a2a', 512, 128, 'bold 92px system-ui, sans-serif'), 0.22, 0.055, -SX, H + 0.0062, -0.31, 'upp');
  kloss(g, 0.04, 0.025, 0.012, lyser(0xffc23a, 2.2), -0.7, 0.05, D / 2 + 0.004);
  // ryggen i mitten: gångjärnet som boken viks kring
  const rygg = rund(g, 0.05, D - 0.02, mat(0x5e8a30, { roughness: 0.6 }), 0, H, 0, 24); rygg.rotation.x = Math.PI / 2;
  for (const sz of [-1, 1]) { const ra = rund(g, 0.055, 0.03, mat(0xd8c49a, { metalness: 0.6, roughness: 0.35 }), 0, H, sz * (D / 2 - 0.06), 24); ra.rotation.x = Math.PI / 2; }
  // högra halvan (locket): pekskärmen och två knappar. Viks över den vänstra när den stängs
  const vik = new T.Group(); vik.position.set(0, H + 0.012, 0); g.add(vik);
  platta(vik, HW, D, H, m, HW / 2, -H, 0, RH, 0.03, [0, RH, RH, 0]);
  platta(vik, HW - 0.08, D - 0.08, 0.006, sida, HW / 2, -0.002, 0, RH - 0.04, 0.002, [0, RH - 0.04, RH - 0.04, 0]);
  platta(vik, SW + 0.05, SH + 0.05, 0.006, mork, SX, 0.002, 0, 0.02, 0.002);
  const pek = folioPekskarm(); pek.me.rotation.x = -Math.PI / 2; pek.me.position.set(SX, 0.0095, 0); vik.add(pek.me);
  for (const [bx, bz, r] of [[0.86, -0.04, 0.06], [0.84, 0.16, 0.045]]) { rund(vik, r + 0.012, 0.008, mork, bx, 0.002, bz, 28); rund(vik, r, 0.018, glans(0x5e9a2a), bx, 0.008, bz, 28); }
  // utsidan av locket: ett filtat fält med namnet, syns när boken är stängd
  const utsida = new T.Group(); utsida.position.set(HW / 2, -H - 0.003, 0); utsida.rotation.x = Math.PI; vik.add(utsida);
  platta(utsida, HW - 0.2, D - 0.2, 0.004, filt, 0, 0, 0, 0.06, 0.001);
  dekal(utsida, textTextur($t('TENKO'), '#4a5a2a', 512, 128, 'bold 92px system-ui, sans-serif'), 0.36, 0.09, 0, 0.0055, 0, 'upp').rotation.z = Math.PI;
  kloss(g, 0.24, 0.045, 0.05, mat(0x2a2d31), -0.7, 0.06, -D / 2 + 0.01); kloss(vik, 0.24, 0.045, 0.05, mat(0x2a2d31), 0.7, 0.06 - H - 0.012, -D / 2 + 0.01);
  g.userData.tick = (t) => { sk.tick(t); pek.tick(t); };
  g.userData.satt = (o = 1) => { vik.rotation.z = (1 - klamp01(o)) * Math.PI; };
  return g;
}

// liggande ellips i pixlar (mitt cx, cy), radierna rx och ry
const ellips2 = (x, cx, cy, rx, ry, f) => { for (let j = -ry; j <= ry; j++) { const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (j / (ry + 0.5)) ** 2))); R2(x, cx - w, cy + j, w * 2, 1, f); } };
// fylld cirkel i pixlar
const cirkel2 = (x, cx, cy, r, f) => { for (let j = -r; j <= r; j++) { const w = Math.round(Math.sqrt(Math.max(0, r * r - j * j))); R2(x, cx - w, cy + j, w * 2 + 1, 1, f); } };

// pixelbilderna för två av konsolerna (samma bilder finns i js/konsol/konsoller.js)
function pixelVortex(x, X, Y) {
  skugga2(x, X + 3, Y + 25, 34);
  R2(x, X + 4, Y + 24, 3, 1, '#18191c'); R2(x, X + 33, Y + 24, 3, 1, '#18191c');
  R2(x, X + 7, Y + 5, 28, 3, '#cc3a4a'); R2(x, X + 5, Y + 6, 2, 2, '#cc3a4a'); R2(x, X + 7, Y + 5, 26, 1, '#e86a78');
  for (let i = 0; i < 5; i++) R2(x, X + 10, Y + 6 + (i % 2), 20, 1, i % 2 ? '#8a1c2a' : '#cc3a4a');
  R2(x, X + 4, Y + 8, 32, 16, '#b8283a'); R2(x, X + 4, Y + 8, 32, 1, '#e05a68'); R2(x, X + 4, Y + 8, 1, 16, '#d04050'); R2(x, X + 35, Y + 8, 1, 16, '#8a1c2a'); R2(x, X + 4, Y + 23, 32, 1, '#6a1420');
  // fönstret: kromring, rökglas och skivan bakom
  cirkel2(x, X + 13, Y + 16, 6, '#e2e4ea'); cirkel2(x, X + 13, Y + 16, 4, '#5a3038'); cirkel2(x, X + 13, Y + 16, 3, '#a8b0c0');
  R2(x, X + 10, Y + 13, 3, 3, '#f0d040'); R2(x, X + 13, Y + 15, 4, 3, '#58a0e0'); R2(x, X + 10, Y + 18, 7, 1, '#7a1420'); P2(x, X + 13, Y + 16, '#2a2a30');
  P2(x, X + 10, Y + 12, '#ffffff'); P2(x, X + 11, Y + 12, '#ffffff'); R2(x, X + 19, Y + 15, 1, 3, '#e2e4ea');
  // nivåmätaren, strömknappen och portarna
  R2(x, X + 21, Y + 11, 9, 1, '#f6e8e2');
  R2(x, X + 21, Y + 14, 9, 2, '#26282d'); for (let i = 0; i < 4; i++) P2(x, X + 22 + i * 2, Y + 14, i < 3 ? '#ffb02a' : '#ff4a3a');
  ellips2(x, X + 32, Y + 15, 2, 1, '#ffb02a'); P2(x, X + 32, Y + 15, '#e2e4ea');
  R2(x, X + 21, Y + 19, 3, 2, '#26282d'); R2(x, X + 26, Y + 19, 3, 2, '#26282d'); P2(x, X + 22, Y + 19, '#e2e4ea'); P2(x, X + 27, Y + 19, '#e2e4ea'); R2(x, X + 31, Y + 20, 3, 1, '#e2e4ea');
}
function pixelPrima(x, X, Y) {
  skugga2(x, X, Y + 25, 40);
  R2(x, X + 4, Y + 24, 3, 1, '#c8b898'); R2(x, X + 33, Y + 24, 3, 1, '#c8b898');
  lada2(x, X, Y + 9, 40, 5, 15, '#4a3c30', '#d8c8a6', '#7a6a52');
  for (const yy of [10, 12]) { R2(x, X + 4, Y + yy, 9, 1, '#1a1410'); R2(x, X + 27, Y + yy, 9, 1, '#1a1410'); }
  R2(x, X + 14, Y + 9, 12, 5, '#5a3420'); R2(x, X + 14, Y + 9, 12, 1, '#7a4a2c'); for (const gx of [16, 19, 23]) R2(x, X + gx, Y + 10, 1, 4, '#3e2214');
  R2(x, X, Y + 14, 1, 10, '#1c1612'); R2(x, X + 39, Y + 14, 1, 10, '#1c1612');
  for (let j = 0; j < 4; j++) R2(x, X + 2, Y + 15 + j * 2, 36, 1, '#e6d8ba');
  R2(x, X + 3, Y + 16, 16, 2, '#1c1612'); R2(x, X + 4, Y + 17, 14, 1, '#ffa62a');
  R2(x, X + 3, Y + 20, 16, 3, '#2e2620'); for (let i = 0; i < 4; i++) R2(x, X + 4 + i * 4, Y + 21, 2, 1, '#a89878');
  R2(x, X + 21, Y + 16, 8, 3, '#0c0a08'); R2(x, X + 22, Y + 17, 6, 1, '#ffb43a');
  ellips2(x, X + 34, Y + 18, 4, 3, '#ffa62a'); ellips2(x, X + 34, Y + 18, 3, 2, '#b0a284'); R2(x, X + 33, Y + 17, 2, 1, '#eee2c8'); P2(x, X + 34, Y + 16, '#ffd070');
  R2(x, X + 21, Y + 21, 3, 1, '#b8a888'); R2(x, X + 25, Y + 21, 3, 1, '#b8a888'); P2(x, X + 20, Y + 21, '#ffa62a');
}

export const KONSOLER = [
  {
    id: 'konsol-dromcast', namn: $t('TORA VORTEX'), forebild: 'Egen design: körsbärsröd låda med runt glasfönster för skivan', ar: 1999, glimt: 'galentaxi', oppna: [$t('SKIVLUCKAN'), 0], bygg: vortex,
    info: 'En körsbärsröd låda med rundad framkant. Skivan står upprätt bakom ett runt fönster i kromring som öppnas åt sidan, och sex lampor visar ljudnivån.',
    pixel: pixelVortex,
  },
  {
    id: 'konsol-xlada', namn: $t('AXIOM PRIMA'), forebild: 'Egen design: bronsfärgad stereolåda med champagnefront, valnötslock och ratt', ar: 2003, glimt: 'haloo', oppna: [$t('SKIVLÅDAN'), 0], bygg: prima,
    info: 'Stor bronsfärgad låda med borstad champagnefront som en stereo: en stor ratt med bärnstensring, ett displayfönster, valnöt på locket och skivlådan som glider ut.',
    pixel: pixelPrima,
  },
  {
    id: 'konsol-gamekub', namn: $t('TENKO KVADRA'), forebild: 'Egen design: låg kvadratisk silverplatta med diamantformat mintgrönt skivfönster', ar: 2002, glimt: 'marcosolsken', oppna: [$t('SKIVLUCKAN'), 0], bygg: kvadra,
    info: 'En låg, kvadratisk silverplatta på mintgröna fötter. Den lilla skivan syns genom ett diamantformat fönster i locket, och två portar sitter fram.',
    pixel(x, X, Y) {
      skugga2(x, X + 3, Y + 25, 34);
      R2(x, X + 8, Y + 24, 3, 1, '#7fd6b4'); R2(x, X + 29, Y + 24, 3, 1, '#7fd6b4');
      lada2(x, X + 3, Y + 9, 34, 9, 6, '#c8ced6', '#a4aab2', '#1c1e22');
      R2(x, X + 5, Y + 9, 32, 1, '#e4e8ec'); R2(x, X + 3, Y + 18, 34, 1, '#c4cad2'); R2(x, X + 3, Y + 22, 34, 1, '#2c3036');
      // diamantfönstret på locket: mintgrön ram, rökglas och skivan
      const cx = X + 21, cy = Y + 13;
      for (let j = -4; j <= 4; j++) { const w = Math.round(11 * (1 - Math.abs(j) / 4.6)); R2(x, cx - w, cy + j, w * 2, 1, '#7fd6b4'); }
      for (let j = -3; j <= 3; j++) { const w = Math.round(8 * (1 - Math.abs(j) / 3.6)); R2(x, cx - w, cy + j, w * 2, 1, '#4a6a66'); }
      R2(x, cx - 4, cy - 1, 3, 2, '#e84a2a'); R2(x, cx + 1, cy, 3, 1, '#f0c040'); P2(x, cx, cy, '#d0d4da'); R2(x, cx - 6, cy - 1, 2, 1, '#a8e8d0');
      // ström och lampa i hörnet, namnet, två portar
      R2(x, X + 5, Y + 15, 2, 1, '#e8ecf0'); P2(x, X + 8, Y + 16, '#7fffc8'); R2(x, X + 33, Y + 15, 2, 1, '#2c3036');
      R2(x, X + 17, Y + 19, 7, 1, '#2c3036'); R2(x, X + 18, Y + 21, 5, 1, '#7fffc8');
      R2(x, X + 7, Y + 19, 4, 2, '#1c1e22'); R2(x, X + 29, Y + 19, 4, 2, '#1c1e22'); R2(x, X + 8, Y + 19, 2, 1, '#d0d4da'); R2(x, X + 30, Y + 19, 2, 1, '#d0d4da');
    },
  },
  {
    id: 'konsol-ds', namn: $t('TENKO FOLIO'), forebild: 'Egen design: äppelgrön fickdator som viks som en bok, två skärmar sida vid sida', ar: 2005, glimt: 'valparna', oppna: [$t('LOCKET'), 1], bygg: folio,
    info: 'En äppelgrön fickdator som viks upp som en bok. Spelet syns på den vänstra skärmen och den högra är en pekskärm med sex rutor, utan penna.',
    pixel(x, X, Y) {
      skugga2(x, X + 1, Y + 24, 38);
      // kroppen i tre-kvartsvy: ovansidan och framkanten, ryggen i mitten
      R2(x, X + 2, Y + 9, 36, 12, '#86b84a'); R2(x, X + 1, Y + 10, 38, 10, '#86b84a'); R2(x, X + 2, Y + 9, 36, 1, '#a8d46a');
      R2(x, X + 1, Y + 20, 38, 3, '#5e8a30'); R2(x, X + 2, Y + 23, 36, 1, '#3e5e1e');
      R2(x, X + 3, Y + 10, 34, 9, '#2a2d31');
      R2(x, X + 19, Y + 9, 2, 14, '#1c1e22'); P2(x, X + 19, Y + 9, '#5a5e64');
      // vänster skärm: spelet
      R2(x, X + 8, Y + 11, 10, 7, '#14161a'); R2(x, X + 9, Y + 12, 8, 3, '#9ad4f0'); R2(x, X + 9, Y + 15, 8, 2, '#6ac04a');
      R2(x, X + 14, Y + 12, 3, 2, '#3a9a3a'); P2(x, X + 15, Y + 14, '#7a4a2a'); R2(x, X + 10, Y + 14, 2, 2, '#f0d0a0'); P2(x, X + 10, Y + 13, '#5a3a2a');
      // höger skärm: pekrutorna
      R2(x, X + 22, Y + 11, 10, 7, '#14161a'); R2(x, X + 23, Y + 12, 8, 5, '#e6ebef');
      for (let i = 0; i < 3; i++) { R2(x, X + 23 + i * 3, Y + 12, 2, 2, ['#f2b630', '#5ab0e8', '#e86a5a'][i]); R2(x, X + 23 + i * 3, Y + 15, 2, 2, ['#7ac85a', '#b08ae0', '#f0e6d0'][i]); }
      // styrkorset till vänster, två knappar till höger
      R2(x, X + 4, Y + 14, 3, 1, '#f2eee4'); R2(x, X + 5, Y + 13, 1, 3, '#f2eee4');
      P2(x, X + 34, Y + 13, '#f2eee4'); R2(x, X + 34, Y + 15, 2, 2, '#f2eee4');
      P2(x, X + 4, Y + 21, '#ffc23a');
    },
  },
];
