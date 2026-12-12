// Konsoler i 3D, grupp F: FORGE GO (den tåliga handdatorn med bygel) och TENKO MERIDIAN (skärmen mellan två pelargrepp). Egna designer.
// Samma format som KONSOLFORMER i ../konsol-gl.js. Verktygen finns i ../gl-verktyg.js.
import { $t } from '../../core/i18n.js';
import * as V from '../gl-verktyg.js';

const { TH, mat, glans, lyser, skugg, staende, kloss, rund, kabel, styrkors, glimtSkarm, kropp, klamp01 } = V;

// ---------- gemensamt ----------
// knapp/spak som sticker ut ur en stående framsida (cylinderns axel längs z)
function framRund(g, r, h, m, x, y, z, seg = 24) { const k = rund(g, r, h, m, x, y, z, seg); k.rotation.x = Math.PI / 2; return k; }
// styrkors på en stående framsida
function framKors(g, s, m, x, y, z) { styrkors(g, s, m, x, y, z); g.children.slice(-2).forEach((k) => (k.rotation.x = Math.PI / 2)); }
// spak med grop runt: ring i kroppen, skaft och en gummitopp med kant (ring = färgad ring runt toppen)
function spak(g, x, y, z, r = 0.09, m = 0x1a1a1e, ring = null) {
  framRund(g, r * 1.55, 0.012, mat(0x0e0e12, { roughness: 0.7 }), x, y, z + 0.004, 32);
  framRund(g, r * 0.45, 0.06, mat(0x18181c), x, y, z + 0.03);
  framRund(g, r, 0.035, mat(m, { roughness: 0.75 }), x, y, z + 0.07, 32);
  const kant = new (TH().Mesh)(new (TH().TorusGeometry)(r * 0.88, r * 0.12, 8, 32), ring != null ? mat(ring, { roughness: 0.4 }) : mat(m, { roughness: 0.6 })); kant.position.set(x, y, z + 0.088); g.add(kant);
}
// liten textur med text (logotyper på baksidan och knappar)
function textTextur(rader, w, h, farg, storlek, bak = null) {
  const T = TH(), c = document.createElement('canvas'); c.width = w; c.height = h; const q = c.getContext('2d');
  if (bak) { q.fillStyle = bak; q.fillRect(0, 0, w, h); }
  q.fillStyle = farg; q.textAlign = 'center'; q.textBaseline = 'middle';
  rader.forEach(([s, f, y]) => { q.font = `bold ${f || storlek}px system-ui, sans-serif`; q.fillText(s, w / 2, y ?? h / 2); });
  const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; return tex;
}
const etikett = (g, tex, w, h, x, y, z, bak = false) => {
  const T = TH(), me = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.5 }));
  if (bak) me.rotation.y = Math.PI; me.position.set(x, y, z); g.add(me); return me;
};
// polygon med rundade hörn (punkter i ordning, en radie per hörn eller samma för alla)
function rundPolygon(punkter, radier) {
  const T = TH(), s = new T.Shape(), n = punkter.length;
  const steg = (a, b, r) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); return [a[0] + (dx / l) * r, a[1] + (dy / l) * r]; };
  for (let i = 0; i < n; i++) {
    const p = punkter[i], fore = punkter[(i + n - 1) % n], nasta = punkter[(i + 1) % n], r = Array.isArray(radier) ? radier[i] : radier;
    const a = steg(p, fore, r), b = steg(p, nasta, r);
    i ? s.lineTo(a[0], a[1]) : s.moveTo(a[0], a[1]);
    s.quadraticCurveTo(p[0], p[1], b[0], b[1]);
  }
  s.closePath(); return s;
}
// 2D-pixelbildernas verktyg (40×28, samma stil som ../konsoller.js)
const R = (x, X, Y, W, H, f) => { if (W <= 0 || H <= 0) return; x.fillStyle = f; x.fillRect(Math.round(X), Math.round(Y), Math.round(W), Math.round(H)); };
const P = (x, X, Y, f) => R(x, X, Y, 1, 1, f);
const skugga = (x, X, Y, w) => { R(x, X + 2, Y, w - 4, 1, 'rgba(0,0,0,0.35)'); R(x, X + 4, Y + 1, w - 8, 1, 'rgba(0,0,0,0.2)'); };

// ---------- 2022 FORGE GO – den tåliga handdatorn med bygel ----------
// Gunmetalgrå, avlång åttkant (som ett gjutet tackjärn) med orange gummihörn som skydd. Skärmen sitter högt och en
// liten rund pekskiva mitt under den. Styrkors (vänster) eller fyra knappar (höger) upptill och en spak med orange
// ring nertill på båda sidor. En bygel av stål är fäst i sidorna: fälld bakåt blir den ett stöd. Bak: kylflänsar.
const ORANGE = 0xff7a2c;
function forge(tel) {
  const T = TH(), g = new T.Group(), m = kropp(tel, '#5b6672'), d = 0.2, bev = 0.05, W2 = 1.45, H = 1.42, c = 0.3;
  const mork = mat(0x23272c, { roughness: 0.55, clearcoat: 0.2 }), knappM = mat(0x2e343b, { roughness: 0.45 }), gummi = mat(ORANGE, { roughness: 0.78, clearcoat: 0 });
  const stal = mat(0xb8bcc4, { metalness: 0.8, roughness: 0.3, clearcoat: 0.2 });
  const rig = new T.Group(); rig.rotation.x = -0.32; g.add(rig);   // lutar bakåt mot bygeln
  const geo = new T.ExtrudeGeometry(rundPolygon([[-W2 + c, 0], [W2 - c, 0], [W2, c], [W2, H - c], [W2 - c, H], [-W2 + c, H], [-W2, H - c], [-W2, c]], 0.06),
    { depth: d, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 4, curveSegments: 8 });
  geo.translate(0, 0, -d / 2);
  rig.add(skugg(new T.Mesh(geo, m)));
  const fram = d / 2 + bev, bak = -d / 2 - bev;
  // orange gummihörn över de fyra avfasningarna, med räfflor
  for (const sx of [-1, 1]) for (const uppe of [false, true]) {
    const cx = sx * (W2 - c / 2 + 0.02), cy = uppe ? H - c / 2 + 0.02 : c / 2 - 0.02, lang = c * Math.SQRT2 + 0.2, vr = (uppe ? -1 : 1) * sx * Math.PI / 4;
    const hr = staende(rig, lang, 0.16, d + 2 * bev + 0.07, gummi, cx, cy - 0.08, 0, 0.06, 0.03); hr.rotation.z = vr;
    for (let i = -1; i <= 1; i++) { const r = kloss(rig, 0.02, 0.06, d + 2 * bev + 0.08, mat(0xc85a1c, { roughness: 0.8 }), cx + Math.cos(vr) * i * 0.12, cy + Math.sin(vr) * i * 0.12, 0); r.rotation.z = vr; }
  }
  // framsidan: mörkt glas och skärmen som visar spelet live, högt upp
  staende(rig, 1.66, 0.98, 0.012, glans(0x0a0d0e, { roughness: 0.08 }), 0, 0.34, fram + 0.004, 0.06, 0.004);
  const sk = glimtSkarm('blandoss', 1.5, 0.844); sk.me.position.set(0, 0.83, fram + 0.012); rig.add(sk.me);
  // pekskivan mitt under skärmen, med två högtalargaller bredvid
  framRund(rig, 0.13, 0.012, mat(0x16191c, { roughness: 0.8 }), 0, 0.17, fram + 0.002, 40);
  framRund(rig, 0.11, 0.012, mat(0x3a424a, { roughness: 0.85, clearcoat: 0 }), 0, 0.17, fram + 0.01, 40);
  for (const sx of [-1, 1]) for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) framRund(rig, 0.012, 0.006, mat(0x050506), sx * (0.3 + i * 0.06), 0.14 + j * 0.06, fram + 0.002, 8);
  // vänster: styrkors upptill och spak nertill; höger: fyra knappar i en fyrkant upptill och spak nertill
  const xs = 1.13;
  framRund(rig, 0.13, 0.01, mat(0x1c2024), -xs, 0.98, fram + 0.002, 32); framKors(rig, 0.2, knappM, -xs, 0.98, fram + 0.03);
  for (const bx of [-0.065, 0.065]) for (const by of [-0.065, 0.065]) {
    framRund(rig, 0.042, 0.03, knappM, xs + bx, 0.98 + by, fram + 0.012, 20);
    framRund(rig, 0.022, 0.006, mat(0x8a96a4), xs + bx, 0.98 + by, fram + 0.028, 16);
  }
  for (const sx of [-1, 1]) spak(rig, sx * xs, 0.5, fram, 0.09, 0x23272c, ORANGE);
  // smedjeknappen (glöder orange) och menyknappen intill skärmens underkant
  framRund(rig, 0.04, 0.025, lyser(ORANGE, 1.1), -0.62, 0.2, fram + 0.008, 24);
  framRund(rig, 0.035, 0.025, knappM, 0.62, 0.2, fram + 0.008, 20);
  // ovansidan: axelknappar, ström, volym och uttag
  for (const sx of [-1, 1]) staende(rig, 0.46, 0.07, 0.16, mork, sx * 0.78, H + bev - 0.02, -0.02, 0.03, 0.012);
  kloss(rig, 0.1, 0.03, 0.06, mat(0x46505a), 0.22, H + bev, 0); kloss(rig, 0.1, 0.02, 0.04, mat(0x050506), -0.12, H + bev - 0.008, 0);
  // baksidan: kylflänsar i mitten och namnet
  for (let i = 0; i < 13; i++) staende(rig, 0.035, 0.62, 0.09, mork, -0.48 + i * 0.08, 0.62, bak - 0.03, 0.012, 0.006);
  etikett(rig, textTextur([[$t('FORGE'), 40]], 256, 64, '#ff9a5c'), 0.46, 0.115, 0, 0.42, bak - 0.005, true);
  // gångjärnen på sidorna
  const yg = 1.02;
  for (const sx of [-1, 1]) { rund(rig, 0.07, 0.06, gummi, sx * (W2 + 0.07), yg, -0.02, 20).rotation.z = Math.PI / 2; rund(rig, 0.035, 0.09, stal, sx * (W2 + 0.09), yg, -0.02, 14).rotation.z = Math.PI / 2; }
  // ställ handdatorn på bordet och dra bygeln från gångjärnen bakåt ner till bordet
  rig.updateMatrixWorld(true); const box = new T.Box3().setFromObject(rig); rig.position.y = -box.min.y; rig.updateMatrixWorld(true);
  const L = rig.localToWorld(new T.Vector3(-W2 - 0.12, yg, -0.02)), Rr = rig.localToWorld(new T.Vector3(W2 + 0.12, yg, -0.02)), zf = L.z - 0.85, yf = 0.04;
  kabel(g, [[L.x, L.y, L.z], [L.x - 0.02, L.y * 0.5, (L.z + zf) / 2], [L.x, yf + 0.05, zf + 0.06], [L.x + 0.18, yf, zf], [0, yf, zf - 0.01], [Rr.x - 0.18, yf, zf], [Rr.x, yf + 0.05, zf + 0.06], [Rr.x + 0.02, Rr.y * 0.5, (Rr.z + zf) / 2], [Rr.x, Rr.y, Rr.z]], stal, 0.035);
  g.userData.tick = sk.tick;
  return g;
}

// ---------- 2025 TENKO MERIDIAN – skärmen mellan två pelargrepp ----------
// En plommonfärgad skärmplatta som hänger mellan två elfenbensvita pelare. Pelarna är greppen: runda, med en räfflad
// gummihylsa nertill och mässingstopp, och de står på bordet så att skärmen svävar. Båda har en spak upptill; under den styrkors (vänster) eller tre
// gräddvita knappar i triangel (höger). Greppen sitter på gångjärn, och reglaget fäller dem bakåt bakom skärmen.
function meridian(tel) {
  const T = TH(), g = new T.Group(), m = kropp(tel, '#3e2b40');
  const W = 2.1, H = 1.2, d = 0.16, y0 = 0.34, Hp = 1.78, rp = 0.27;
  const elfenben = mat(0xe9dfcb, { roughness: 0.45, clearcoat: 0.35 }), knapp = mat(0x6e4a72, { roughness: 0.4, clearcoat: 0.4 }), mork = mat(0x2a1f2c, { roughness: 0.55 });
  const massing = mat(0xc9a25a, { metalness: 0.7, roughness: 0.3, clearcoat: 0.3 });
  // skärmplattan
  staende(g, W, H, d, m, 0, y0, 0, 0.07, 0.025);
  staende(g, W - 0.1, H - 0.1, 0.01, glans(0x0a0a0e, { roughness: 0.08 }), 0, y0 + 0.05, d / 2 + 0.002, 0.04, 0.004);
  const sk = glimtSkarm('gruvkraft', 1.86, 1.046); sk.me.position.set(0, y0 + H / 2, d / 2 + 0.009); g.add(sk.me);
  // ovansidan: ström- och volymknappar, kortplatsen och ventilation
  kloss(g, 0.1, 0.025, 0.05, mat(0x5a4660), -0.62, y0 + H + 0.008, 0); kloss(g, 0.18, 0.025, 0.05, mat(0x5a4660), -0.42, y0 + H + 0.008, 0);
  kloss(g, 0.34, 0.012, 0.06, mat(0x0a0a0c), 0.5, y0 + H + 0.001, 0);
  // baksidan: ventilationsgaller och namnet
  for (let i = 0; i < 16; i++) kloss(g, 0.025, 0.14, 0.006, mat(0x241a26), -0.4 + i * 0.053, y0 + H - 0.2, -d / 2 - 0.002);
  etikett(g, textTextur([[$t('TENKO MERIDIAN'), 30]], 512, 64, '#e8b48a'), 0.9, 0.11, 0, y0 + 0.4, -d / 2 - 0.003, true);
  // pelarna: svarvad profil med platt fot och mjukt rundad, platt topp; greppet är en plommonfärgad gummihylsa nertill
  const svarv = (r, y0p, y1p, rk) => {
    const pr = [new T.Vector2(0, y0p), new T.Vector2(r - rk, y0p)];
    for (let i = 1; i <= 6; i++) { const a = -Math.PI / 2 + (i / 6) * (Math.PI / 2); pr.push(new T.Vector2(r - rk + rk * Math.cos(a), y0p + rk + rk * Math.sin(a))); }
    for (let i = 0; i <= 6; i++) { const a = (i / 6) * (Math.PI / 2); pr.push(new T.Vector2(r - rk + rk * Math.cos(a), y1p - rk + rk * Math.sin(a))); }
    pr.push(new T.Vector2(0, y1p)); return new T.LatheGeometry(pr, 48);
  };
  const pgeo = svarv(rp, 0, Hp, 0.09), hylsa = svarv(rp + 0.018, 0.04, 0.78, 0.04), gummi = mat(0x4a3450, { roughness: 0.85, clearcoat: 0 });
  const pelare = (s) => {
    const led = new T.Group(); led.position.set(s * (W / 2 + 0.01), 0, -0.06); g.add(led);   // gångjärnet vid plattans bakkant
    const p = new T.Group(); p.position.set(s * (rp + 0.02), 0, 0.06); led.add(p);
    p.add(skugg(new T.Mesh(pgeo, elfenben)));
    rund(p, rp - 0.01, 0.04, mork, 0, 0.02, 0, 40);                                  // gummifoten
    // greppet: gummihylsa med lodräta räfflor nertill och en mässingsring ovanför den
    p.add(skugg(new T.Mesh(hylsa, gummi)));
    for (let i = 0; i < 20; i++) { const v = (i / 20) * Math.PI * 2, rf = kloss(p, 0.018, 0.6, 0.018, gummi, Math.sin(v) * (rp + 0.022), 0.41, Math.cos(v) * (rp + 0.022)); rf.rotation.y = v; }
    const mr = skugg(new T.Mesh(new T.TorusGeometry(rp + 0.004, 0.018, 10, 48), massing)); mr.rotation.x = Math.PI / 2; mr.position.y = 0.8; p.add(mr);
    rund(p, rp * 0.6, 0.02, massing, 0, Hp - 0.002, 0, 32);                         // mässingsplatta i toppen
    const fz = rp;
    spak(p, 0, 1.3, fz - 0.03, 0.085, 0x2a1f2c, 0xc9a25a);
    if (s < 0) { framRund(p, 0.12, 0.012, mork, 0, 0.92, fz - 0.01, 32); framKors(p, 0.19, knapp, 0, 0.92, fz + 0.02); }
    else for (const [bx, by] of [[0, 0.07], [-0.07, -0.05], [0.07, -0.05]]) framRund(p, 0.045, 0.06, knapp, bx, 0.92 + by, fz - 0.01, 24);
    framRund(p, 0.025, 0.05, mork, s * -0.12, 1.08, fz - 0.03, 16);                  // menyknapp
    // gångjärnen i mässing mellan platta och pelare
    for (const yk of [y0 + 0.18, y0 + H - 0.18]) { rund(led, 0.05, 0.22, massing, 0, yk, 0, 18); kloss(led, 0.1, 0.12, 0.05, mork, s * 0.05, yk, 0.02); }
    return led;
  };
  const vp = pelare(-1), hp = pelare(1);
  g.userData.tick = sk.tick;
  // reglaget: greppen fälls bakåt på sina gångjärn
  g.userData.satt = (o = 0) => { o = klamp01(o); vp.rotation.y = -o * 1.2; hp.rotation.y = o * 1.2; };
  return g;
}

// ---------- pixelbilder 40×28 ----------
// handdatorn: gunmetalgrå åttkant med orange hörn, skärm högt upp, pekskiva under och bygel bakom
function pixelForge(x, X, Y) {
  skugga(x, X + 1, Y + 25, 38);
  R(x, X + 3, Y + 23, 34, 1, '#b8bcc4'); R(x, X + 3, Y + 21, 1, 2, '#b8bcc4'); R(x, X + 36, Y + 21, 1, 2, '#b8bcc4');   // bygeln bakom
  R(x, X + 5, Y + 7, 30, 16, '#5b6672'); R(x, X + 3, Y + 9, 34, 12, '#5b6672'); R(x, X + 6, Y + 7, 28, 1, '#6e7a87');
  for (const [cx, cy] of [[3, 7], [34, 7], [3, 20], [34, 20]]) { R(x, X + cx, Y + cy, 3, 3, '#ff7a2c'); P(x, X + cx + 1, Y + cy + 1, '#c85a1c'); }   // gummihörnen
  // skärmen med besättningen i kafeterian
  R(x, X + 11, Y + 8, 18, 11, '#0a0d0e'); R(x, X + 12, Y + 9, 16, 9, '#9ba8ba'); R(x, X + 12, Y + 9, 16, 2, '#6c7892');
  R(x, X + 15, Y + 12, 2, 3, '#c51111'); P(x, X + 16, Y + 12, '#95cadc'); R(x, X + 23, Y + 11, 2, 3, '#38fedc'); P(x, X + 23, Y + 11, '#95cadc'); R(x, X + 19, Y + 15, 3, 1, '#e01818');
  R(x, X + 19, Y + 20, 2, 2, '#3a424a');                                                                           // pekskivan
  R(x, X + 6, Y + 11, 3, 1, '#23272c'); R(x, X + 7, Y + 10, 1, 3, '#23272c');                                      // styrkorset
  for (const [dx, dy] of [[0, 0], [2, 0], [0, 2], [2, 2]]) P(x, X + 31 + dx, Y + 10 + dy, '#8a96a4');               // fyra knappar
  for (const cx of [6, 31]) { R(x, X + cx, Y + 15, 3, 3, '#ff7a2c'); P(x, X + cx + 1, Y + 16, '#23272c'); }        // spakarna med orange ring
}
// skärmen mellan pelarna: plommonfärgad platta, elfenbensvita pelare med plommonfärgad räfflad hylsa och mässingstopp
function pixelMeridian(x, X, Y) {
  skugga(x, X + 1, Y + 25, 38);
  R(x, X + 8, Y + 7, 24, 15, '#3e2b40'); R(x, X + 8, Y + 7, 24, 1, '#5a4660'); R(x, X + 9, Y + 8, 22, 13, '#0a0a0e');
  R(x, X + 10, Y + 9, 20, 11, '#7fb2ff'); R(x, X + 10, Y + 15, 20, 5, '#8a5a32'); R(x, X + 10, Y + 15, 20, 1, '#5fae3a');   // blockvärlden
  R(x, X + 14, Y + 13, 3, 2, '#5fae3a'); R(x, X + 22, Y + 12, 2, 3, '#8a5a32'); R(x, X + 21, Y + 10, 4, 2, '#3f8a2a'); R(x, X + 25, Y + 10, 3, 1, '#ffffff');
  for (const sx of [2, 33]) {
    R(x, X + sx + 1, Y + 3, 3, 1, '#c9a25a'); R(x, X + sx, Y + 4, 5, 10, '#e9dfcb'); R(x, X + sx, Y + 4, 1, 10, '#f6efe0'); R(x, X + sx + 4, Y + 5, 1, 9, '#c4b8a0');
    R(x, X + sx, Y + 14, 5, 1, '#c9a25a');
    R(x, X + sx, Y + 15, 5, 9, '#4a3450'); for (let i = 0; i < 2; i++) R(x, X + sx + 1 + i * 2, Y + 15, 1, 9, '#3a2840');
    R(x, X + sx, Y + 24, 5, 1, '#2a1f2c');
    R(x, X + sx + 1, Y + 6, 3, 2, '#2a1f2c'); P(x, X + sx + 2, Y + 6, '#c9a25a');                                      // spaken
  }
  R(x, X + 3, Y + 10, 3, 1, '#6e4a72'); R(x, X + 4, Y + 9, 1, 3, '#6e4a72');                                           // styrkorset
  P(x, X + 35, Y + 9, '#6e4a72'); P(x, X + 34, Y + 11, '#6e4a72'); P(x, X + 36, Y + 11, '#6e4a72');                   // tre knappar
}

export const KONSOLER = [
  { id: 'konsol-angdack', namn: $t('FORGE GO'), forebild: 'Egen design: gunmetalgrå åttkantig handdator med orange gummihörn och stålbygel', ar: 2022, glimt: 'blandoss', bygg: forge, oppna: null,
    info: 'En tålig speldator i handen: avlång åttkant i gunmetalgrått med orange gummihörn, en liten pekskiva under skärmen och en stålbygel som fälls ut till stöd.',
    pixel: pixelForge },
  { id: 'konsol-svitsch2', namn: $t('TENKO MERIDIAN'), forebild: 'Egen design: plommonfärgad skärm mellan två elfenbensvita pelargrepp på gångjärn', ar: 2025, glimt: 'gruvkraft', bygg: meridian, oppna: [$t('SIDOKONTROLLERNA'), 0],
    info: 'Plommonfärgad skärm som hänger mellan två runda elfenbensvita pelare med gummihylsa. Pelarna är greppen, står på bordet och fälls bakåt på gångjärn.',
    pixel: pixelMeridian },
];
