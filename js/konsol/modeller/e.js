// Konsoler i 3D, grupp E: AXIOM LINEA (filtlådan på träsockel), PANORAMA VR (pilotglasögonen) och AXIOM OBELISK (det liggande prismat).
// Egna designer. Samma format som KONSOLFORMER i ../konsol-gl.js. Verktygen finns i ../gl-verktyg.js. Modellenhet 1 = 10 cm.
import { $t } from '../../core/i18n.js';
import * as V from '../gl-verktyg.js';
const { TH, mat, glans, lyser, skugg, platta, staende, kloss, rund, kabel, styrkors, glimtSkarm, glimtEtikett, kropp, kroppMaterial, roundedRect, klamp01 } = V;

// matt kropp: "klassisk" betyder konsolens egen yta (matt); väljer spelaren en annan yta gäller den
const mattKropp = (tel, standard) => kroppMaterial({ kropp: tel.kropp || standard, yta: !tel.yta || tel.yta === 'klassisk' ? 'matt' : tel.yta });
// AXIOM:s gemensamma drag: borstad koppar och bärnstensgult ljus
const koppar = () => mat(0xc4804f, { metalness: 0.55, roughness: 0.32, clearcoat: 0.4, clearcoatRoughness: 0.3 });
const BARNSTEN = 0xff9a32;

// ---------- texturer ----------
// AXIOM:s märke: en ring delad i tre bågar runt en prick (lyser bärnstensgult när konsolen är på)
function axiomMarke() {
  const T = TH(), c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  x.strokeStyle = '#ffffff'; x.lineWidth = 15; x.lineCap = 'round';
  for (let k = 0; k < 3; k++) { const a = -Math.PI / 2 + (k * Math.PI * 2) / 3; x.beginPath(); x.arc(64, 64, 46, a + 0.42, a + (Math.PI * 2) / 3 - 0.42); x.stroke(); }
  x.fillStyle = '#ffffff'; x.beginPath(); x.arc(64, 64, 15, 0, Math.PI * 2); x.fill();
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
}
const marketMat = (styrka = 1.2) => { const tx = axiomMarke(); return new (TH().MeshStandardMaterial)({ map: tx, color: 0xffc890, emissive: BARNSTEN, emissiveMap: tx, emissiveIntensity: styrka, transparent: true, roughness: 0.3 }); };
// märket som en platta: normal = riktningen den vetter åt ('fram', 'upp', 'sida')
function marke(g, s, x, y, z, vetter = 'fram', styrka = 1.2) {
  const T = TH(), me = new T.Mesh(new T.PlaneGeometry(s, s), marketMat(styrka));
  if (vetter === 'upp') me.rotation.x = -Math.PI / 2;
  if (vetter === 'sida') me.rotation.y = Math.PI / 2;
  me.position.set(x, y, z); g.add(me); return me;
}
// rund skivetikett: mitten av spelglimten och ett kopparband överst
function skivEtikett(id) {
  const T = TH(), src = glimtEtikett(id).image, c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  x.imageSmoothingEnabled = false;
  const s = Math.min(src.width, src.height); x.drawImage(src, (src.width - s) / 2, (src.height - s) / 2, s, s, 0, 0, 256, 256);
  x.fillStyle = '#b8683a'; x.fillRect(0, 0, 256, 62);
  x.fillStyle = '#fff4e6'; x.font = 'bold 30px system-ui, sans-serif'; x.textAlign = 'center'; x.fillText($t('AXIOM PRIMA'), 128, 46);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.magFilter = T.NearestFilter; return t;
}
// skivan: regnbågsglänsande undersida, etikett uppåt, nav och hål i mitten
function skiva(id) {
  const T = TH(), s = new T.Group();
  const skivM = new T.MeshPhysicalMaterial({ color: 0xd8dce4, metalness: 0.9, roughness: 0.12, iridescence: 1, iridescenceIOR: 1.6, iridescenceThicknessRange: [200, 600] });
  rund(s, 0.6, 0.012, skivM, 0, 0, 0, 48);
  const et = new T.Mesh(new T.CircleGeometry(0.585, 48), new T.MeshStandardMaterial({ map: skivEtikett(id), roughness: 0.45 }));
  et.rotation.x = -Math.PI / 2; et.position.y = 0.0065; s.add(et);
  rund(s, 0.08, 0.016, mat(0xc8ccd4), 0, 0, 0, 24);
  rund(s, 0.036, 0.018, mat(0x0a0a0c), 0, 0, 0, 16);
  return s;
}
// tyg/filt: fint vävmönster i gråskala (färgen kommer från materialet)
function tygTextur(rx = 6, ry = 3) {
  const T = TH(), c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  x.fillStyle = '#e4e4e4'; x.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 128; i += 2) { x.fillStyle = 'rgba(0,0,0,0.09)'; x.fillRect(0, i, 128, 1); x.fillStyle = 'rgba(255,255,255,0.12)'; x.fillRect(i, 0, 1, 128); }
  for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(0,0,0,${Math.random() * 0.08})`; x.fillRect(Math.random() * 128, Math.random() * 128, 2, 1); }
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); t.colorSpace = T.SRGBColorSpace; return t;
}
// ljust askträ: raka ådror med lite variation
function traTextur() {
  const T = TH(), c = document.createElement('canvas'); c.width = 256; c.height = 64; const x = c.getContext('2d');
  x.fillStyle = '#d8b98e'; x.fillRect(0, 0, 256, 64);
  for (let i = 0; i < 46; i++) {
    const y = Math.random() * 64, a = 0.05 + Math.random() * 0.12, v = Math.random() * 3;
    x.strokeStyle = `rgba(120,80,40,${a})`; x.lineWidth = 0.6 + Math.random() * 1.4; x.beginPath(); x.moveTo(0, y);
    for (let k = 0; k <= 256; k += 16) x.lineTo(k, y + Math.sin(k * 0.03 + i) * v); x.stroke();
  }
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(2, 1); t.colorSpace = T.SRGBColorSpace; return t;
}
// filtklädd kropp i spelarens färg (egen yta: filt; annan yta: spelarens val)
function filt(tel, standard, rx, ry) {
  const T = TH();
  if (tel.yta && tel.yta !== 'klassisk') return kropp(tel, standard);
  const farg = new T.Color(tel.kropp || standard);
  return new T.MeshPhysicalMaterial({ color: farg, map: tygTextur(rx, ry), roughness: 0.95, clearcoat: 0, sheen: 0.5, sheenColor: farg.clone().lerp(new T.Color(0xffffff), 0.35), sheenRoughness: 0.8 });
}

// ---------- AXIOM:s handkontroll ----------
// En platt kapsel utan utstickande grepp: spakarna ytterst i båda ändar, styrkors och fyra knappar i en fyrkant
// innanför dem och en kopparratt i mitten med märket. En kopparlist längs bakkanten.
function axiomKontroll(g, x, z, rot, o = {}) {
  const T = TH(), k = new T.Group(); k.position.set(x, 0, z); k.rotation.y = rot; g.add(k);
  const bm = mat(o.kropp ?? 0x9a9ca2, { roughness: 0.55, clearcoat: 0.15 }), mork = mat(0x1a1b1f, { roughness: 0.55 }), gummi = mat(o.spak ?? 0x2a2b30, { roughness: 0.9, clearcoat: 0 });
  const knappM = mat(o.knapp ?? 0x3c3e46, { roughness: 0.4, clearcoat: 0.5 }), kp = koppar();
  const geo = new T.ExtrudeGeometry(roundedRect(1.36, 0.6, 0.29), { depth: 0.12, bevelEnabled: true, bevelThickness: 0.07, bevelSize: 0.06, bevelSegments: 5, curveSegments: 24 });
  const kr = skugg(new T.Mesh(geo, bm)); kr.rotation.x = -Math.PI / 2; kr.position.y = 0.08; k.add(kr);
  const Y = 0.27;   // ovansidan
  // kopparlisten längs bakkanten (axelknapparna)
  platta(k, 1.0, 0.1, 0.09, kp, 0, 0.12, -0.31, 0.04, 0.02);
  // spakarna ytterst i båda ändar
  for (const sx of [-1, 1]) {
    rund(k, 0.075, 0.06, mork, sx * 0.5, Y + 0.01, 0.0, 20);
    rund(k, 0.09, 0.03, gummi, sx * 0.5, Y + 0.055, 0.0, 24);
  }
  // styrkors (vänster om mitten) och fyra knappar i en fyrkant (höger om mitten)
  styrkors(k, 0.15, knappM, -0.25, Y + 0.012, 0.04);
  for (const dx of [-0.05, 0.05]) for (const dz of [-0.05, 0.05]) rund(k, 0.032, 0.03, knappM, 0.25 + dx, Y + 0.01, 0.04 + dz, 16);
  // kopparratten i mitten med märket
  rund(k, 0.085, 0.02, mork, 0, Y - 0.002, -0.06, 28);
  rund(k, 0.07, 0.04, kp, 0, Y + 0.012, -0.06, 28);
  marke(k, 0.09, 0, Y + 0.034, -0.06, 'upp', 1.0);
  for (const sx of [-1, 1]) platta(k, 0.05, 0.022, 0.02, mork, sx * 0.09, Y - 0.008, 0.14, 0.01, 0.004);
  return k;
}

// ---------- 2014 AXIOM LINEA – filtlådan på träsockel ----------
// Nästan kvadratisk och låg, som en hifi-möbel: en sockel av ljust askträ, en tunn kopparfog med ventilspår runt om och
// en överdel klädd i duvgrå filt med mjuka hörn. Skivspringan och strömratten med lysande ring sitter i träfronten.
function linea(tel) {
  const T = TH(), g = new T.Group(), W = 2.7, D = 2.6, hb = 0.36, hf = 0.06, ht = 0.52;
  const tra = mat(0xffffff, { map: traTextur(), roughness: 0.55, clearcoat: 0.35 }), filtM = filt(tel, '#5c6068', 5, 5);
  const slits = mat(0x120c08, { roughness: 0.9, clearcoat: 0 }), mork = mat(0x1a1a1e, { roughness: 0.6 }), kp = koppar();
  // sockeln i trä, en mörk skuggfog under och kopparfogen ovanpå
  platta(g, W - 0.12, D - 0.12, 0.03, mat(0x0c0c0e), 0, 0, 0, 0.26, 0.01);
  platta(g, W, D, hb, tra, 0, 0.03, 0, 0.3, 0.03);
  const yf = 0.03 + hb;
  platta(g, W - 0.08, D - 0.08, hf, kp, 0, yf, 0, 0.27, 0.01);
  for (let x = -W / 2 + 0.3; x <= W / 2 - 0.3; x += 0.075) for (const sz of [-1, 1]) kloss(g, 0.03, 0.026, 0.01, slits, x, yf + hf / 2, sz * (D / 2 - 0.035));
  for (let z = -D / 2 + 0.3; z <= D / 2 - 0.3; z += 0.075) for (const sx of [-1, 1]) kloss(g, 0.01, 0.026, 0.03, slits, sx * (W / 2 - 0.035), yf + hf / 2, z);
  // överdelen i filt
  const yt = yf + hf;
  platta(g, W - 0.02, D - 0.02, ht, filtM, 0, yt, 0, 0.3, 0.1);
  const topp = yt + ht;
  marke(g, 0.24, 0, topp + 0.002, D / 2 - 0.42, 'upp', 1.1);
  // träfronten: skivspringan, två små lampor och strömratten med lysande ring
  const fz = D / 2 + 0.002, ys = 0.03 + hb / 2;
  kloss(g, 1.28, 0.034, 0.012, slits, -0.42, ys, fz);
  for (let i = 0; i < 2; i++) rund(g, 0.016, 0.01, lyser(BARNSTEN, i ? 0.5 : 1.8), 0.42 + i * 0.07, ys, fz, 12).rotation.x = Math.PI / 2;
  const ring = new T.Mesh(new T.TorusGeometry(0.085, 0.012, 10, 36), lyser(BARNSTEN, 1.8)); ring.position.set(W / 2 - 0.38, ys, fz + 0.004); g.add(ring);
  rund(g, 0.07, 0.06, kp, W / 2 - 0.38, ys, fz + 0.025, 28).rotation.x = Math.PI / 2;
  // baksidan: uttag i träet
  const bz = -D / 2 - 0.003;
  for (const [px, w, hh] of [[-0.8, 0.16, 0.12], [-0.5, 0.18, 0.08], [-0.24, 0.18, 0.08], [0.0, 0.1, 0.07], [0.18, 0.1, 0.07], [0.42, 0.14, 0.12], [0.8, 0.2, 0.14]]) kloss(g, w, hh, 0.012, mork, px, ys, bz);
  // skivan som matas ut ur springan i träet
  const sk = skiva('tjuvarnashav'); g.add(sk);
  axiomKontroll(g, -1.7, 2.0, -0.3, { kropp: 0x8e9298, knapp: 0x3c3e46 });
  g.userData.satt = (o = 0) => { o = klamp01(o); sk.position.set(-0.42, ys, D / 2 - 0.66 + o * 0.88); };
  return g;
}

// ---------- 2021 AXIOM OBELISK – det liggande prismat ----------
// Ett liggande, stålblått prisma med rundade kanter: bred sluttande front, brantare baksida och en smal platt rygg
// där skivan reser sig ur en kopparspringa. Gavlarna är perforerade kopparplåtar. Står på en låg, mörk, indragen fot.
function rundPolygon(punkter, radier) {
  const T = TH(), s = new T.Shape(), n = punkter.length;
  const steg = (a, b, r) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); return [a[0] + (dx / l) * r, a[1] + (dy / l) * r]; };
  for (let i = 0; i < n; i++) {
    const p = punkter[i], fore = punkter[(i + n - 1) % n], nasta = punkter[(i + 1) % n], r = radier[i];
    const a = steg(p, fore, r), b = steg(p, nasta, r);
    i ? s.lineTo(a[0], a[1]) : s.moveTo(a[0], a[1]);
    s.quadraticCurveTo(p[0], p[1], b[0], b[1]);
  }
  s.closePath(); return s;
}
function obelisk(tel) {
  const T = TH(), g = new T.Group(), m = mattKropp(tel, '#5a6e84'), mork = mat(0x16181c, { roughness: 0.7 }), slits = mat(0x0a0b0d, { roughness: 0.9, clearcoat: 0 }), kp = koppar();
  const L = 3.2, fot = 0.1, bev = 0.03, H = 1.36, zf = 0.92, zb = -0.86, zr = -0.2, tb = 0.16;   // tb = halva bredden på den platta ryggen
  // profilen sedd från sidan (u = framåt, v = uppåt), dras ut längs hela längden
  const prof = [[zb, 0], [zf, 0], [zr + tb, H], [zr - tb, H]];
  const geo = new T.ExtrudeGeometry(rundPolygon(prof, [0.14, 0.14, 0.1, 0.1]), { depth: L - 2 * bev, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 3, curveSegments: 14 });
  geo.translate(0, 0, -(L - 2 * bev) / 2); geo.computeVertexNormals();
  const kr = skugg(new T.Mesh(geo, m)); kr.rotation.y = -Math.PI / 2; kr.position.y = fot; g.add(kr);
  // foten: låg, mörk och indragen
  platta(g, L - 0.5, 1.2, fot + 0.01, mork, 0, 0, -0.02, 0.1, 0.02);
  // gavlarna: kopparplåtar med samma profil och ett rutnät av hål
  const gg = new T.ExtrudeGeometry(rundPolygon(prof, [0.16, 0.16, 0.12, 0.12]), { depth: 0.05, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 2, curveSegments: 14 });
  const inne = (u, v) => v > 0.12 && v < H - 0.22 && u < zf - 0.2 - (v / H) * (zf - zr - tb) && u > zb + 0.2 + (v / H) * (zr - tb - zb);
  for (const sx of [-1, 1]) {
    const cap = skugg(new T.Mesh(gg, kp)); cap.rotation.y = -Math.PI / 2; cap.position.set(sx * (L / 2 + 0.005) + (sx < 0 ? 0 : 0.05), fot, 0); g.add(cap);
    for (let v = 0.16; v < H; v += 0.1) for (let u = zb; u < zf; u += 0.1) {
      if (!inne(u, v)) continue;
      const h = rund(g, 0.022, 0.02, slits, sx * (L / 2 + 0.062), fot + v, u, 10); h.rotation.z = Math.PI / 2;
    }
  }
  // fäste på en sluttande yta: t = 0 nertill … 1 upptill, lokalt x = åt sidan, y = uppför, z = ut från ytan
  const yta = (fram, t, x) => {
    const a = fram ? [zf, 0] : [zb, 0], b = fram ? [zr + tb, H] : [zr - tb, H], du = b[0] - a[0], dv = b[1] - a[1], l = Math.hypot(du, dv);
    const Y = new T.Vector3(0, dv / l, du / l), X = new T.Vector3(fram ? 1 : -1, 0, 0), Z = new T.Vector3().crossVectors(X, Y);
    const gr = new T.Group(); gr.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(X, Y, Z));
    gr.position.set(x, fot + a[1] + t * dv, a[0] + t * du).addScaledVector(Z, bev + 0.004); g.add(gr); return gr;
  };
  // fronten: märket, strömratten med lysande ring, en tunn kopparlist längs foten och USB-uttaget
  yta(true, 0.7, -0.95).add(new T.Mesh(new T.PlaneGeometry(0.24, 0.24), marketMat(1.3)));
  kloss(yta(true, 0.5, 0), L - 0.5, 0.045, 0.012, kp, 0, 0, 0);                    // kopparbandet tvärs över fronten
  const fr = yta(true, 0.28, 1.05);
  fr.add(new T.Mesh(new T.TorusGeometry(0.09, 0.013, 10, 36), lyser(BARNSTEN, 1.7)));
  rund(fr, 0.075, 0.06, kp, 0, 0, 0.02, 28).rotation.x = Math.PI / 2;
  kloss(yta(true, 0.05, 0), L - 0.3, 0.03, 0.01, kp, 0, 0, 0);
  kloss(yta(true, 0.18, -0.2), 0.14, 0.05, 0.012, mork, 0, 0, 0);
  // ryggen: kopparspringan som skivan reser sig ur
  const yTopp = fot + H + bev;
  platta(g, 1.46, 0.24, 0.02, kp, 0, yTopp - 0.012, zr, 0.06, 0.008);
  kloss(g, 1.3, 0.012, 0.035, slits, 0, yTopp + 0.009, zr);
  // baksidan: ventilspår och uttag
  for (let i = 0; i < 9; i++) kloss(yta(false, 0.45 + i * 0.05, 0), 2.2, 0.018, 0.008, slits, 0, 0, 0);
  const bu = yta(false, 0.18, 0);
  for (const [px, w, hh] of [[-0.9, 0.17, 0.07], [-0.62, 0.13, 0.05], [-0.4, 0.13, 0.05], [-0.1, 0.16, 0.12], [0.3, 0.46, 0.06], [0.82, 0.16, 0.12]]) kloss(bu, w, hh, 0.012, mork, px, 0, 0);
  // skivan står på högkant längs ryggen, etiketten framåt, och reser sig ur springan
  const sk = skiva('forsa'); sk.rotation.x = Math.PI / 2; g.add(sk);
  axiomKontroll(g, 1.75, 1.6, -0.45, { kropp: 0xc9c4b8, knapp: 0x5a6e84, spak: 0x3a4656 });
  g.userData.satt = (o = 0) => { o = klamp01(o); sk.position.set(0, yTopp - 0.7 + o * 0.96, zr); };
  return g;
}

// ---------- 2019 PANORAMA VR – pilotglasögonen ----------
// Två runda ögonkoppar i terrakotta, förenade av en sandfärgad tygklädd brygga, som ett par gamla flygarglasögon.
// Fronten på varje kopp är en kupol av rökglas, och en sandfärgad tygrem går runt bakhuvudet. Kontrollerna är ett par
// tyghandskar med terrakottaröda muddar, en liten sensordosa på handryggen och ljuspunkter i fingertopparna.
// Inuti: två linser där spelet syns live. Reglaget vänder glasögonen så man ser in i dem.
const TERRA = 0xc0603a;
// handske som ligger med handflatan nedåt och fingrarna bort från spelaren; s = -1 vänster hand, 1 höger
function handske(g, x, z, rot, s) {
  const T = TH(), k = new T.Group(); k.position.set(x, 0, z); k.rotation.y = rot; g.add(k);
  const tyg = filt({}, '#d9c9a8', 2, 2), terra = mat(TERRA, { roughness: 0.6, clearcoat: 0.15 }), mork = mat(0x2a2624, { roughness: 0.6 });
  const hand = skugg(new T.Mesh(new T.SphereGeometry(0.3, 36, 20), tyg)); hand.scale.set(0.92, 0.3, 1.0); hand.position.set(0, 0.095, 0); k.add(hand);
  // fyra fingrar (långfingret längst) med en ljuspunkt i varje topp, och tummen snett ut åt sidan
  const finger = (bx, bz, vrid, l, r) => {
    const fg = new T.Group(); fg.position.set(bx, 0.062, bz); fg.rotation.y = vrid; k.add(fg);
    const f = skugg(new T.Mesh(new T.CapsuleGeometry(r, l, 6, 14), tyg)); f.rotation.x = Math.PI / 2; f.position.z = -l / 2 - r; fg.add(f);
    const lampa = new T.Mesh(new T.SphereGeometry(0.017, 10, 8), lyser(0xfff1dc, 1.4)); lampa.position.set(0, r * 0.75, -l - r * 1.4); fg.add(lampa);
  };
  for (const [fx, l] of [[-0.19, 0.17], [-0.065, 0.23], [0.065, 0.21], [0.19, 0.15]]) finger(fx * -s, -0.2, -fx * -s * 0.4, l, 0.052);
  finger(-s * 0.26, 0.0, s * 1.0, 0.12, 0.056);   // tummen
  // muddens öppning mot spelaren
  const mudd = skugg(new T.Mesh(new T.CylinderGeometry(0.2, 0.23, 0.22, 36), terra)); mudd.rotation.x = Math.PI / 2; mudd.scale.set(1.25, 1, 0.62); mudd.position.set(0, 0.12, 0.36); k.add(mudd);
  const hal = new T.Mesh(new T.CircleGeometry(0.2, 32), mork); hal.scale.set(1.2, 0.56, 1); hal.position.set(0, 0.12, 0.472); k.add(hal);
  // sensordosan på handryggen med tre små lampor
  platta(k, 0.24, 0.16, 0.05, terra, 0, 0.16, 0.06, 0.05, 0.015);
  for (let i = -1; i <= 1; i++) rund(k, 0.014, 0.01, lyser(0xfff1dc, 1.2), i * 0.06, 0.215, 0.06, 10);
  return k;
}
function panorama(tel) {
  const T = TH(), g = new T.Group(), skal = filt(tel, '#c8b086', 3, 2);
  const terra = mat(TERRA, { roughness: 0.5, clearcoat: 0.35 }), kol = mat(0x2a2624, { roughness: 0.92, clearcoat: 0 }), rok = glans(0x1a1210, { roughness: 0.06 });
  const huv = new T.Group(); g.add(huv);
  const yc = 0.46, R0 = 0.35, dx = 0.43, dj = 0.44;   // koppens mitthöjd, radie, avstånd från mitten och djup
  const sk = glimtSkarm('taktsabel', 1, 1), kvot = 108 / 192;
  for (const s of [-1, 1]) {
    const kp = new T.Group(); kp.position.set(s * dx, yc, 0); kp.rotation.y = s * 0.12; huv.add(kp);
    // koppen: terrakottacylinder med tygklätt bälte och rundad kant fram
    const cyl = skugg(new T.Mesh(new T.CylinderGeometry(R0, R0, dj, 48), terra)); cyl.rotation.x = Math.PI / 2; kp.add(cyl);
    const balte = skugg(new T.Mesh(new T.CylinderGeometry(R0 + 0.015, R0 + 0.015, 0.16, 48), skal)); balte.rotation.x = Math.PI / 2; balte.position.z = -0.06; kp.add(balte);
    const kant = skugg(new T.Mesh(new T.TorusGeometry(R0 - 0.02, 0.045, 12, 48), terra)); kant.position.z = dj / 2; kp.add(kant);
    // rökglaskupolen fram, med en liten ljus sensorprick
    const kup = new T.Mesh(new T.SphereGeometry(R0 - 0.04, 40, 16, 0, Math.PI * 2, 0, Math.PI / 2), rok); kup.rotation.x = Math.PI / 2; kup.scale.set(1, 0.32, 1); kup.position.z = dj / 2; kp.add(kup);
    const prick = new T.Mesh(new T.SphereGeometry(0.018, 10, 8), lyser(0xfff1dc, 1.3)); prick.position.set(s * 0.12, 0.12, dj / 2 + 0.085); kp.add(prick);
    // bak: mjuk kolgrå kudde och linsen med spelet
    const kudde = skugg(new T.Mesh(new T.TorusGeometry(R0 - 0.07, 0.07, 12, 48), kol)); kudde.position.z = -dj / 2 - 0.02; kp.add(kudde);
    rund(kp, R0 - 0.06, 0.02, mat(0x0c0c10, { roughness: 0.6 }), 0, 0, -dj / 2 + 0.02, 40).rotation.x = Math.PI / 2;
    const lg = new T.CircleGeometry(0.19, 40), uv = lg.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setX(i, 0.5 + (uv.getX(i) - 0.5) * kvot);   // mitten av bilden, rätt proportioner
    const lins = new T.Mesh(lg, sk.me.material); lins.rotation.y = Math.PI; lins.position.set(0, 0, -dj / 2 + 0.005); kp.add(lins);
    const lk = skugg(new T.Mesh(new T.TorusGeometry(0.2, 0.02, 10, 40), mat(0x3a3430, { roughness: 0.4 }))); lk.position.z = -dj / 2 + 0.002; kp.add(lk);
  }
  // bryggan mellan kopparna: tygklädd, med näsurtag och ett litet kameraöga fram
  const br = new T.Shape(), bw = 0.26, bh = 0.24;
  br.moveTo(-bw, -bh + 0.02); br.quadraticCurveTo(-0.1, -bh + 0.02, -0.06, -0.06); br.quadraticCurveTo(0, 0.0, 0.06, -0.06); br.quadraticCurveTo(0.1, -bh + 0.02, bw, -bh + 0.02);
  br.lineTo(bw, bh - 0.06); br.quadraticCurveTo(bw, bh, bw - 0.06, bh); br.lineTo(-bw + 0.06, bh); br.quadraticCurveTo(-bw, bh, -bw, bh - 0.06); br.closePath();
  const bgeo = new T.ExtrudeGeometry(br, { depth: 0.3, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.03, bevelSegments: 3, curveSegments: 10 });
  bgeo.translate(0, 0, -0.17);
  const brygga = skugg(new T.Mesh(bgeo, skal)); brygga.position.set(0, yc + 0.06, -0.02); huv.add(brygga);
  rund(huv, 0.05, 0.03, rok, 0, yc + 0.17, 0.17, 24).rotation.x = Math.PI / 2;
  const oga = new T.Mesh(new T.TorusGeometry(0.055, 0.012, 8, 24), mat(0xe9dcc0, { roughness: 0.4 })); oga.position.set(0, yc + 0.17, 0.18); huv.add(oga);
  // remmen: bred sandfärgad tygrem från kopparnas yttersidor runt bakhuvudet, med ett terrakottarött spänne
  const ux = dx + R0 - 0.02;
  for (const s of [-1, 1]) staende(huv, 0.07, 0.24, 0.24, terra, s * (ux + 0.02), yc - 0.12, -0.12, 0.03, 0.015);
  const band = new T.Group(); band.position.set(0, yc, -0.16); huv.add(band);
  const bm = skugg(new T.Mesh(new T.TorusGeometry(1, 0.05, 10, 48, Math.PI), skal));
  bm.rotation.x = -Math.PI / 2; bm.scale.set(ux + 0.02, 1.15, 2.6); band.add(bm);
  staende(band, 0.3, 0.2, 0.06, terra, 0, -0.1, -1.15, 0.05, 0.015);
  // strömknapp och lampa ovanpå bryggan
  kloss(huv, 0.1, 0.02, 0.04, mat(0xb8a888), -0.12, yc + 0.32, -0.02);
  kloss(huv, 0.025, 0.012, 0.025, lyser(0xffe2c0, 1.5), 0.12, yc + 0.32, -0.02);
  // kontrollerna ligger bredvid
  handske(g, -1.45, 0.55, 0.45, -1); handske(g, 1.45, 0.25, -0.35, 1);
  g.userData.tick = sk.tick;
  // reglaget: glasögonen lyfts och vänds mot kameran så att man ser in i linserna
  g.userData.satt = (o = 0) => { o = klamp01(o); huv.rotation.y = o * (Math.PI - 0.55); huv.position.set(0, Math.sin(o * Math.PI) * 0.25, o * 0.25); };
  return g;
}

// ---------- pixelbilder 40×28 för tidslinjen (samma stil som ../konsoller.js) ----------
const R = (x, X, Y, W, H, f) => { if (W <= 0 || H <= 0) return; x.fillStyle = f; x.fillRect(Math.round(X), Math.round(Y), Math.round(W), Math.round(H)); };
const P = (x, X, Y, f) => R(x, X, Y, 1, 1, f);
const skugga = (x, X, Y, w) => { R(x, X + 2, Y, w - 4, 1, 'rgba(0,0,0,0.35)'); R(x, X + 4, Y + 1, w - 8, 1, 'rgba(0,0,0,0.2)'); };
// filtlådan: duvgrå filt ovanpå en sockel av ljust trä, kopparfog, springa och lysande ratt i träet
function pixelLinea(x, X, Y) {
  skugga(x, X + 3, Y + 24, 34);
  R(x, X + 7, Y + 7, 28, 4, '#72767e'); R(x, X + 6, Y + 8, 1, 3, '#72767e'); R(x, X + 8, Y + 7, 26, 1, '#868a92');   // filtens ovansida
  P(x, X + 20, Y + 9, '#ffb060');                                                                                 // märket
  R(x, X + 5, Y + 11, 30, 6, '#5c6068'); R(x, X + 5, Y + 11, 30, 1, '#6a6e76'); P(x, X + 5, Y + 11, '#72767e');      // filtens front
  for (let i = 0; i < 6; i++) P(x, X + 8 + i * 5, Y + 13 + (i % 2), '#545860');
  R(x, X + 5, Y + 17, 30, 1, '#c4804f');                                                                          // kopparfogen
  R(x, X + 5, Y + 18, 30, 5, '#d4b385'); R(x, X + 9, Y + 19, 7, 1, '#bf9c70'); R(x, X + 22, Y + 21, 9, 1, '#bf9c70');   // träsockeln
  R(x, X + 8, Y + 20, 11, 1, '#2a1a10');                                                                          // skivspringan
  P(x, X + 23, Y + 20, '#ff9a32');
  R(x, X + 29, Y + 19, 3, 3, '#ff9a32'); P(x, X + 30, Y + 20, '#c4804f');                                          // ratten med ringen
  R(x, X + 6, Y + 23, 28, 1, '#0c0c0e');
}
// pilotglasögonen: två runda terrakottakoppar med rökglas, sandfärgad brygga och rem, två handstenar
function pixelPanorama(x, X, Y) {
  skugga(x, X + 3, Y + 25, 34);
  R(x, X + 8, Y + 19, 24, 2, '#c8b086'); R(x, X + 7, Y + 15, 2, 5, '#c8b086'); R(x, X + 31, Y + 15, 2, 5, '#c8b086');   // remmen bak
  for (const cx of [14, 26]) {   // kopparna: rund ram i terrakotta, rökglas i mitten
    R(x, X + cx - 3, Y + 8, 7, 9, '#c0603a'); R(x, X + cx - 4, Y + 9, 9, 7, '#c0603a');
    R(x, X + cx - 2, Y + 9, 5, 7, '#1a1210'); R(x, X + cx - 3, Y + 10, 7, 5, '#1a1210');
    P(x, X + cx - 1, Y + 10, '#5a4a44'); P(x, X + cx + 1, Y + 11, '#fff1dc');
    R(x, X + cx - 3, Y + 16, 7, 1, '#9a4a2c');
  }
  R(x, X + 19, Y + 10, 2, 5, '#c8b086'); P(x, X + 19, Y + 11, '#1a1210');                                         // bryggan med kameraögat
  for (const [cx, s] of [[2, -1], [33, 1]]) {    // handskarna: fingrar uppåt, terrakottaröd mudd nertill
    for (let i = 0; i < 4; i++) { R(x, X + cx + i, Y + 18 + (i === 1 || i === 2 ? 0 : 1), 1, 3, '#d9c9a8'); P(x, X + cx + i, Y + 18 + (i === 1 || i === 2 ? 0 : 1), '#fff1dc'); }
    R(x, X + cx, Y + 21, 4, 2, '#d9c9a8'); P(x, X + (s < 0 ? cx + 4 : cx - 1), Y + 20, '#d9c9a8');
    P(x, X + cx + 1, Y + 21, '#c0603a'); P(x, X + cx + 2, Y + 21, '#c0603a');
    R(x, X + cx, Y + 23, 4, 2, '#c0603a');
  }
}
// prismat: liggande stålblått prisma, perforerad kopparggavel, kopparspringa på ryggen, märket och ratten fram
function pixelObelisk(x, X, Y) {
  skugga(x, X + 3, Y + 24, 36);
  R(x, X + 7, Y + 23, 26, 1, '#16181c');                                                                          // foten
  for (let j = 0; j < 15; j++) {
    const y = Y + 8 + j, fram = j < 1 ? '#7f93a9' : j < 3 ? '#6a7f96' : '#5a6e84', in_ = Math.round((14 - j) * 0.42);
    R(x, X + 4 + in_, y, 30 - in_, 1, fram); P(x, X + 4 + in_, y, '#c4804f');                                    // den sluttande fronten och vänstra gaveln
    const w = Math.round(1 + j * 0.42); R(x, X + 34, y, w, 1, j % 3 === 1 ? '#a86a40' : '#c4804f');                // kopparggaveln
    if (j % 3 === 1 && w > 3) for (let k = 1; k < w - 1; k += 2) P(x, X + 34 + k, y, '#5a3a24');
  }
  R(x, X + 12, Y + 7, 16, 1, '#c4804f'); R(x, X + 13, Y + 7, 14, 1, '#d8956a'); R(x, X + 14, Y + 8, 12, 1, '#2a1a10');   // ryggen med springan
  R(x, X + 8, Y + 16, 26, 1, '#b8784a');                                                                           // kopparbandet
  P(x, X + 11, Y + 12, '#ffb060'); P(x, X + 10, Y + 13, '#ffb060'); P(x, X + 12, Y + 13, '#ffb060');                   // märket
  R(x, X + 28, Y + 17, 3, 3, '#ff9a32'); P(x, X + 29, Y + 18, '#c4804f');                                          // ratten
  R(x, X + 4, Y + 22, 30, 1, '#c4804f');                                                                           // kopparlisten längs foten
}

export const KONSOLER = [
  { id: 'konsol-xladaett', namn: $t('AXIOM LINEA'), forebild: 'Egen design: nästan kvadratisk filtlåda på en sockel av ljust trä med kopparfog', ar: 2014, glimt: 'tjuvarnashav', bygg: linea, oppna: [$t('SKIVAN'), 0], pixel: pixelLinea,
    info: 'Låg och nästan kvadratisk som en hifi-möbel: duvgrå filt ovanpå en sockel av ljust askträ, med en kopparfog emellan. Skivspringan och den lysande strömratten sitter i träet.' },
  { id: 'konsol-kvest', namn: $t('PANORAMA VR'), forebild: 'Egen design: runda terrakottakoppar som flygarglasögon, sandfärgad tygbrygga och rem', ar: 2019, glimt: 'taktsabel', bygg: panorama, oppna: [$t('VÄND GLASÖGONEN'), 0], pixel: pixelPanorama,
    info: 'Två runda ögonkoppar i terrakotta med kupoler av rökglas, som ett par gamla flygarglasögon, och en sandfärgad tygrem. Kontrollerna är släta handstenar. Spelet syns live i linserna.' },
  { id: 'konsol-seriex', namn: $t('AXIOM OBELISK'), forebild: 'Egen design: liggande stålblått prisma med perforerade kopparggavlar', ar: 2021, glimt: 'forsa', bygg: obelisk, oppna: [$t('SKIVAN'), 0], pixel: pixelObelisk,
    info: 'Ett liggande stålblått prisma med sluttande front och perforerade kopparggavlar. Skivan reser sig ur en springa i ryggen, och SSD:n laddar spel på några sekunder.' },
];
