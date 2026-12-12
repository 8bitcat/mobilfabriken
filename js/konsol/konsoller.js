// Rivalkonsolerna i konsolläget som små pixelbilder (40×28): tidslinjen, nyheterna, museet.
// Varje maskin är en egen design från ett påhittat bolag och följer sin 3D-modell i js/konsol/modeller/.
// KONSOLLER: [{ id, namn, forebild, ar, gen, tillverkare, rita(ctx, X, Y) }]
import { $t } from '../core/i18n.js';
const R = (x, X, Y, W, H, f) => { if (W <= 0 || H <= 0) return; x.fillStyle = f; x.fillRect(Math.round(X), Math.round(Y), Math.round(W), Math.round(H)); };
const P = (x, X, Y, f) => R(x, X, Y, 1, 1, f);
const skugga = (x, X, Y, w) => { R(x, X + 2, Y, w - 4, 1, 'rgba(0,0,0,0.35)'); R(x, X + 4, Y + 1, w - 8, 1, 'rgba(0,0,0,0.2)'); };
// låda i tre-kvartsvy: ovansida (ljus) + framsida (mörkare)
function lada(x, X, Y, w, topp, fram, cTopp, cFram, cKant = '#101018') {
  R(x, X + 2, Y, w - 2, topp, cTopp); R(x, X, Y + topp, w, fram, cFram);
  for (let i = 0; i < topp; i++) P(x, X + 2 - Math.round((i / topp) * 2), Y + i, cTopp);
  R(x, X, Y + topp + fram - 1, w, 1, cKant); R(x, X + 2, Y, w - 2, 1, 'rgba(255,255,255,0.35)');
}
// liggande ellips i pixlar (mitt cx, cy), radierna rx och ry
const ellips = (x, cx, cy, rx, ry, f) => { for (let j = -ry; j <= ry; j++) { const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (j / (ry + 0.5)) ** 2))); R(x, cx - w, cy + j, w * 2, 1, f); } };
// rund knapp eller vred, 3×3 med skuggade hörn; glans = ljus pixel upptill, mitt = prick i mitten
const rund3 = (x, X, Y, f, horn, mitt, glans) => {
  R(x, X, Y, 3, 3, f); for (const [a, b] of [[0, 0], [2, 0], [0, 2], [2, 2]]) P(x, X + a, Y + b, horn);
  if (glans) P(x, X + 1, Y, glans); if (mitt) P(x, X + 1, Y + 1, mitt);
};

export const KONSOLLER = [
  // låg avokadogrön låda med rundade gavlar och gräddvitt däck, kassetten står i ett fack till höger, tre skjutreglage fram
  { id: 'solar', namn: $t('ORBITEK SOLAR'), forebild: 'Egen design: låg avokadogrön låda med gräddvitt däck och skjutreglage', ar: 1977, gen: 1, tillverkare: $t('ORBITEK'), rita(x, X, Y) {
    skugga(x, X + 1, Y + 25, 38);
    // ovansidan: avokadogrön med rundade hörn och ett gräddvitt däck med ventilspringor
    R(x, X + 5, Y + 11, 30, 1, '#a2b062'); R(x, X + 4, Y + 12, 32, 5, '#7e8c42'); R(x, X + 3, Y + 13, 34, 4, '#7e8c42');
    R(x, X + 6, Y + 13, 17, 3, '#ece2c6'); R(x, X + 6, Y + 13, 17, 1, '#fbf4e2'); R(x, X + 6, Y + 15, 17, 1, '#d4c8a8');
    for (let i = 0; i < 5; i++) R(x, X + 8 + i * 3, Y + 14, 2, 1, '#b8ab88');
    // fronten: mörkare grön med rundade gavlar
    R(x, X + 3, Y + 17, 34, 7, '#5f6c2c'); R(x, X + 3, Y + 17, 34, 1, '#8e9c50'); R(x, X + 4, Y + 23, 32, 1, '#3a4418');
    R(x, X + 3, Y + 17, 1, 6, '#6e7c38'); R(x, X + 36, Y + 13, 1, 10, '#4a5622');
    // kassettfacket till höger med en gräddvit kassett och mörkblå etikett
    R(x, X + 25, Y + 12, 11, 3, '#2e3420');
    R(x, X + 26, Y + 5, 9, 8, '#e6dcc0'); R(x, X + 26, Y + 5, 9, 1, '#fff6e2'); R(x, X + 27, Y + 6, 7, 1, '#c8bc9c'); R(x, X + 34, Y + 6, 1, 7, '#c4b898');
    R(x, X + 27, Y + 8, 7, 4, '#2a3a52'); P(x, X + 31, Y + 9, '#f0c850'); R(x, X + 27, Y + 11, 7, 1, '#5aa050'); P(x, X + 28, Y + 10, '#e8e8e8');
    // reglagepanelen: tre skjutreglage i svart, en senapsgul strömratt och en lampa
    R(x, X + 6, Y + 18, 17, 5, '#262a1c'); R(x, X + 6, Y + 18, 17, 1, '#3a4030');
    for (let i = 0; i < 3; i++) { const h = [2, 0, 1][i]; R(x, X + 9 + i * 5, Y + 19, 1, 3, '#0c0e08'); R(x, X + 8 + i * 5, Y + 19 + h, 3, 1, '#d8dadc'); }
    rund3(x, X + 27, Y + 19, '#e0a632', '#a08a36', '#8a5a10', '#f4cc6a');
    P(x, X + 33, Y + 20, '#ff9a3a'); P(x, X + 33, Y + 19, '#ffd8a0');
  } },
  // kittvit brödlåda på skifferblått tråg, hög rundad rygg med modulfacket, mandarin och senapsgula tangenter
  { id: 'tango', namn: $t('DATATRON TANGO'), forebild: 'Egen design: kittvit hemdator med skifferblå rygg och färgade tangenter', ar: 1982, gen: 1, tillverkare: $t('DATATRON'), rita(x, X, Y) {
    skugga(x, X, Y + 25, 40);
    // ryggen och modulen
    R(x, X + 26, Y + 4, 7, 6, '#ece8e0'); R(x, X + 26, Y + 4, 7, 1, '#ffffff'); R(x, X + 27, Y + 6, 5, 2, '#3a40c8'); P(x, X + 28, Y + 6, '#ffd23f');
    R(x, X + 5, Y + 8, 31, 1, '#6a7a94'); R(x, X + 3, Y + 9, 35, 1, '#56667e'); R(x, X + 2, Y + 10, 37, 3, '#44546c'); R(x, X + 2, Y + 12, 37, 1, '#36445a');
    R(x, X + 25, Y + 9, 9, 1, '#1c2230');
    R(x, X + 5, Y + 10, 6, 1, '#1c2230'); P(x, X + 5, Y + 10, '#e0762c'); R(x, X + 7, Y + 10, 3, 1, '#e2b23a'); P(x, X + 4, Y + 11, '#e0762c');
    // tangentbordet i den kittvita lådan
    R(x, X + 2, Y + 13, 37, 8, '#e6e1d6'); R(x, X + 2, Y + 13, 37, 1, '#f4f1ea');
    for (let r = 0; r < 4; r++) for (let k = 0; k < 11; k++) R(x, X + 4 + r + k * 2.5, Y + 14 + r * 1.6, 2, 1, '#2e3a4e');
    R(x, X + 10, Y + 20, 14, 1, '#2e3a4e'); P(x, X + 26, Y + 20, '#e0762c');
    R(x, X + 30, Y + 15, 2, 2, '#e0762c');
    for (let k = 0; k < 4; k++) R(x, X + 34, Y + 14 + k * 1.6, 3, 1, '#e2b23a');
    R(x, X + 1, Y + 21, 39, 2, '#cfc9bc'); R(x, X + 1, Y + 23, 39, 2, '#44546c'); R(x, X + 1, Y + 24, 39, 1, '#2a3446');
  } },
  // ockragul kapsel med helt runda gavlar, chokladbrunt däck och midjeband, rökbrun lucka och hög gräddvit kassett
  { id: 'arko', namn: $t('TENKO ARKO'), forebild: 'Egen design: ockragul kapsel med chokladbrunt däck, rökbrun lucka och hög gräddvit kassett', ar: 1986, gen: 2, tillverkare: $t('TENKO'), rita(x, X, Y) {
    skugga(x, X + 2, Y + 25, 36);
    const rad = (y, in_, f) => R(x, X + 2 + in_, Y + y, 36 - in_ * 2, 1, f);
    rad(23, 3, '#2a1a12'); rad(22, 1, '#4a3024');
    // fronten med chokladbrunt midjeband, ovansidan med ockragul kant runt det bruna däcket
    [1, 0, 0, 0, 0, 1].forEach((in_, j) => rad(16 + j, in_, j === 2 ? '#4a3024' : j === 0 ? '#e0a83e' : j > 3 ? '#a8761e' : '#c8902c'));
    [6, 3, 2, 1, 1, 1, 2].forEach((in_, j) => rad(9 + j, in_, j === 0 ? '#f0c464' : '#e4b450'));
    [5, 4, 4, 4, 5].forEach((in_, j) => rad(10 + j, in_ + 1, '#4a3024'));
    // luckan i rökbrun akryl
    R(x, X + 13, Y + 10, 14, 4, '#6a3a1a'); R(x, X + 13, Y + 10, 14, 1, '#9a6a40'); R(x, X + 18, Y + 13, 4, 1, '#f0e4c8');
    // kassetten: hög och smal, gräddvit med rundad topp, greppgrop och etikett
    R(x, X + 17, Y + 4, 6, 8, '#f0e4c8'); R(x, X + 18, Y + 3, 4, 1, '#f0e4c8'); R(x, X + 17, Y + 4, 1, 8, '#fff8ea'); R(x, X + 22, Y + 4, 1, 8, '#d8ccb0');
    R(x, X + 19, Y + 4, 2, 1, '#4a3024'); R(x, X + 18, Y + 6, 4, 3, '#5a8ad8'); R(x, X + 18, Y + 8, 4, 1, '#4aa050'); P(x, X + 20, Y + 7, '#ffd23f');
    R(x, X + 17, Y + 10, 6, 1, '#4a3024');
    // vänster gavel: gräddvita springor, höger gavel: strömvredet och lampan
    for (let i = 0; i < 3; i++) R(x, X + 7, Y + 11 + i, 3, 1, '#f0e4c8');
    rund3(x, X + 29, Y + 10, '#f0e4c8', '#a8762a', '#4a3024', '#ffffff'); P(x, X + 33, Y + 13, '#ffb040');
    // två runda uttag under bandet
    R(x, X + 15, Y + 20, 2, 1, '#2a1a12'); R(x, X + 23, Y + 20, 2, 1, '#2a1a12');
  } },
  // liggande korallröd fickkonsol formad som en kapsel med helt runda gavlar, gräddvit list över bärnstensskärmen
  { id: 'piko', namn: $t('TENKO PIKO'), forebild: 'Egen design: liggande korallröd kapsel med bärnstensskärm och vit tumskiva', ar: 1989, gen: 3, tillverkare: $t('TENKO'), rita(x, X, Y) {
    skugga(x, X + 2, Y + 25, 36);
    // kassetten sticker ut ur högra gaveln
    R(x, X + 33, Y + 7, 5, 8, '#ece4d6'); R(x, X + 33, Y + 7, 5, 1, '#ffffff'); R(x, X + 34, Y + 9, 3, 4, '#6a9a3a'); P(x, X + 35, Y + 10, '#c8e070');
    // kapseln: rad för rad med runda gavlar
    for (let j = 0; j < 16; j++) {
      const in_ = Math.round(8 - Math.sqrt(Math.max(0, 64 - (j - 7.5) ** 2)));
      R(x, X + 3 + in_, Y + 8 + j, 34 - in_ * 2, 1, j < 2 ? '#e4644c' : j > 13 ? '#8e2a1c' : '#c8402c');
    }
    R(x, X + 6, Y + 10, 3, 1, '#f08a70');
    // gräddvit list och bärnstensskärm (sol över en kulle med en liten vandrare)
    R(x, X + 13, Y + 8, 14, 2, '#efe6d6'); R(x, X + 13, Y + 8, 14, 1, '#ffffff');
    R(x, X + 14, Y + 10, 12, 10, '#1a1418'); R(x, X + 15, Y + 11, 10, 8, '#e8a040');
    R(x, X + 21, Y + 12, 2, 2, '#ffe6a8'); R(x, X + 15, Y + 16, 10, 3, '#9a5418'); R(x, X + 17, Y + 15, 5, 1, '#9a5418');
    P(x, X + 18, Y + 14, '#5a2a0a'); P(x, X + 18, Y + 13, '#5a2a0a');
    R(x, X + 17, Y + 21, 2, 1, '#f4dcf0'); R(x, X + 21, Y + 21, 2, 1, '#f4dcf0'); P(x, X + 15, Y + 21, '#ffc060');
    // vänster: vit tumskiva med fyra prickar och högtalarränder, höger: en vit och en svart knapp
    ellips(x, X + 9, Y + 14, 3, 2, '#ece8e0'); P(x, X + 9, Y + 14, '#3a2a2a');
    for (const [dx, dy] of [[0, -2], [-2, 0], [2, 0], [0, 2]]) P(x, X + 9 + dx, Y + 14 + dy, '#9a9490');
    R(x, X + 7, Y + 19, 4, 1, '#7a2418'); R(x, X + 7, Y + 21, 4, 1, '#7a2418');
    rund3(x, X + 29, Y + 10, '#ece8e0', '#da8a78', null, '#ffffff'); rund3(x, X + 30, Y + 15, '#2a2226', '#7a3026', null, '#4a3e40');
  } },
  // rund ljusgrå puck med grafitskiva på toppen, koboltblå rand och rak front
  { id: 'diskus', namn: $t('TORA DISKUS'), forebild: 'Egen design: rund ljusgrå puck som svävar på en svart fot', ar: 1990, gen: 3, tillverkare: $t('TORA'), rita(x, X, Y) {
    const cx = X + 20;
    skugga(x, X + 2, Y + 25, 36);
    ellips(x, cx, Y + 22, 13, 1, '#141418');
    ellips(x, cx, Y + 19, 17, 3, '#b8b2a6'); R(x, cx - 17, Y + 14, 34, 5, '#cdc8be'); R(x, cx - 17, Y + 14, 3, 5, '#dcd8ce'); R(x, cx + 14, Y + 14, 3, 5, '#aea89c');
    R(x, cx - 17, Y + 18, 34, 1, '#2f6fd6'); R(x, cx - 15, Y + 18, 5, 1, '#6a9cf0');
    ellips(x, cx, Y + 13, 17, 4, '#dcd8ce'); R(x, cx - 10, Y + 9, 20, 1, '#eeebe4');
    ellips(x, cx, Y + 13, 13, 3, '#c8ccd2'); ellips(x, cx, Y + 13, 12, 2, '#2a2c32');
    for (let i = 0; i < 5; i++) P(x, cx - 6 + i * 3, Y + 11, '#44474e');
    // kassetten i mitten med etiketten (väg i kvällsljus: lila himmel, gul sol, mörk väg)
    R(x, cx - 4, Y + 5, 9, 8, '#22242a'); R(x, cx - 4, Y + 5, 9, 1, '#3a3d44'); R(x, cx - 3, Y + 6, 7, 2, '#6a2a6a'); R(x, cx - 3, Y + 8, 7, 1, '#e8784a'); R(x, cx - 1, Y + 7, 3, 2, '#ffcf5a'); R(x, cx - 3, Y + 9, 7, 2, '#24102a'); P(x, cx, Y + 9, '#d02a2a'); R(x, cx - 3, Y + 11, 7, 1, '#2f6fd6');
    P(x, cx + 8, Y + 13, '#2f6fd6'); P(x, cx + 9, Y + 13, '#2f6fd6'); P(x, cx - 9, Y + 14, '#9aa0a8');
    // den raka framkanten
    R(x, cx - 6, Y + 15, 12, 5, '#2a2c32'); R(x, cx - 6, Y + 15, 12, 1, '#3e4148');
    R(x, cx - 5, Y + 17, 3, 2, '#101114'); R(x, cx - 1, Y + 17, 3, 2, '#101114'); P(x, cx + 4, Y + 17, '#4a8cff');
  } },
  // låg smörgul platta med stora hörnradier på marinblå sockel, korallröd strömratt
  { id: 'aria', namn: $t('TENKO ARIA'), forebild: 'Egen design: smörgul platta med mjuka hörn på marinblå sockel', ar: 1992, gen: 3, tillverkare: $t('TENKO'), rita(x, X, Y) {
    skugga(x, X + 2, Y + 25, 36);
    R(x, X + 6, Y + 21, 28, 3, '#1f2f55'); R(x, X + 6, Y + 23, 28, 1, '#141f3a');
    R(x, X + 5, Y + 11, 30, 1, '#f6e2a0'); R(x, X + 3, Y + 12, 34, 1, '#f0d88a'); R(x, X + 2, Y + 13, 36, 3, '#f0d88a');
    R(x, X + 2, Y + 16, 36, 4, '#e8c86a'); R(x, X + 3, Y + 20, 34, 1, '#c8a84e'); R(x, X + 2, Y + 18, 36, 1, '#1f2f55');
    // kassettfacket bak med kassetten (korallrött grepp, etikett i gräddvit ram)
    R(x, X + 13, Y + 10, 14, 2, '#1f2f55'); R(x, X + 14, Y + 4, 12, 7, '#1f2f55'); R(x, X + 14, Y + 3, 12, 2, '#e4684c');
    R(x, X + 15, Y + 3, 1, 2, '#c04a34'); R(x, X + 18, Y + 3, 1, 2, '#c04a34'); R(x, X + 21, Y + 3, 1, 2, '#c04a34'); R(x, X + 24, Y + 3, 1, 2, '#c04a34');
    R(x, X + 16, Y + 6, 8, 4, '#f4ead2'); R(x, X + 17, Y + 7, 6, 2, '#7a9ad8'); R(x, X + 17, Y + 8, 6, 1, '#6a6a72');
    // strömratten, luftspalterna, RESET och de tre prickarna i korall, aprikos och smörgult
    R(x, X + 5, Y + 13, 5, 2, '#e4684c'); R(x, X + 6, Y + 12, 3, 4, '#e4684c'); P(x, X + 6, Y + 12, '#f49a80');
    for (let i = 0; i < 4; i++) R(x, X + 16 + i * 2, Y + 14, 1, 1, '#1f2f55');
    rund3(x, X + 31, Y + 13, '#f4ead2', '#e0c470', '#c8b07a');
    P(x, X + 18, Y + 16, '#e4684c'); P(x, X + 20, Y + 16, '#f2a05a'); P(x, X + 22, Y + 16, '#fff0b0');
    R(x, X + 13, Y + 17, 2, 2, '#2a3a62'); P(x, X + 13, Y + 17, '#0e1426'); R(x, X + 25, Y + 17, 2, 2, '#2a3a62'); P(x, X + 25, Y + 17, '#0e1426');
  } },
  // petrolgrön låda med sluttande front där reglagen sitter, fyrkantigt sanddäck ovanpå med ett runt rökglaslock på en tapp
  { id: 'mira', namn: $t('HOSHI MIRA'), forebild: 'Egen design: petrolgrön låda med sluttande front, sanddäck och svängbart runt rökglaslock', ar: 1996, gen: 4, tillverkare: $t('HOSHI'), rita(x, X, Y) {
    skugga(x, X + 2, Y + 25, 36);
    lada(x, X + 3, Y + 9, 34, 9, 6, '#3a6a70', '#2f5a60', '#173236');
    // den sluttande fronten (ljusare band) med tre sandtangenter, öppnarknappen och lampan
    R(x, X + 3, Y + 18, 34, 2, '#46787e'); R(x, X + 3, Y + 18, 34, 1, '#5a8c92');
    for (const bx of [23, 27, 31]) R(x, X + bx, Y + 18, 3, 1, '#d8c8a4');
    R(x, X + 7, Y + 18, 2, 2, '#d8c8a4'); P(x, X + 7, Y + 18, '#f0e4c8'); P(x, X + 11, Y + 18, '#ffb040');
    // sanddäcket och locket
    R(x, X + 8, Y + 10, 22, 7, '#d8c8a4'); R(x, X + 8, Y + 10, 22, 1, '#ece0c4'); R(x, X + 8, Y + 16, 22, 1, '#b8a884');
    ellips(x, X + 18, Y + 13, 8, 2, '#4a5c60'); ellips(x, X + 18, Y + 13, 7, 1, '#6a8084');
    R(x, X + 13, Y + 12, 4, 1, '#c8d8e8'); R(x, X + 20, Y + 14, 3, 1, '#e0c8f0'); P(x, X + 18, Y + 13, '#1e2a2c');
    R(x, X + 26, Y + 13, 2, 1, '#d8c8a4'); P(x, X + 28, Y + 13, '#c8ccd2'); P(x, X + 28, Y + 12, '#eef0f4');
    // uttagen i fronten
    R(x, X + 8, Y + 21, 2, 2, '#14262a'); P(x, X + 8, Y + 21, '#0a1416'); R(x, X + 30, Y + 21, 2, 2, '#14262a'); P(x, X + 30, Y + 21, '#0a1416');
  } },
  // tre staplade våningar i skogsgrönt med orange lister, platt kassett som sticker ut ur en springa i översta steget
  { id: 'kaskad', namn: $t('TENKO KASKAD'), forebild: 'Egen design: tre skogsgröna våningar med orange lister och kassettspringa fram', ar: 1997, gen: 4, tillverkare: $t('TENKO'), rita(x, X, Y) {
    skugga(x, X + 1, Y + 25, 38);
    lada(x, X + 2, Y + 17, 36, 2, 7, '#3e5e50', '#2e4a3e', '#16261e'); R(x, X + 2, Y + 19, 36, 1, '#e8782c');
    // två portar långt isär i nedersta steget
    for (const px of [5, 32]) { R(x, X + px, Y + 21, 3, 2, '#16261e'); R(x, X + px, Y + 21, 3, 1, '#e8782c'); }
    lada(x, X + 6, Y + 12, 28, 2, 5, '#3e5e50', '#2e4a3e', '#1e3228'); R(x, X + 6, Y + 14, 28, 1, '#e8782c');
    R(x, X + 8, Y + 15, 3, 1, '#e8782c'); P(x, X + 9, Y + 15, '#ffb070'); rund3(x, X + 29, Y + 14, '#efe6d2', '#8e9888');
    lada(x, X + 10, Y + 5, 20, 2, 5, '#3e5e50', '#2e4a3e', '#1e3228');
    for (let i = 0; i < 4; i++) P(x, X + 22 + i * 2, Y + 5, '#16261e');
    R(x, X + 12, Y + 5, 1, 1, '#e8782c'); R(x, X + 13, Y + 5, 2, 1, '#e8782c');
    // springan med orange ram och den platta kassetten som sticker ut (etikett ovanpå, orange grepp)
    R(x, X + 12, Y + 7, 16, 4, '#e8782c'); R(x, X + 13, Y + 8, 14, 2, '#050606');
    R(x, X + 14, Y + 9, 12, 3, '#efe6d2'); R(x, X + 15, Y + 9, 10, 2, '#5a8ad8'); R(x, X + 15, Y + 10, 10, 1, '#4aa050');
    R(x, X + 13, Y + 12, 14, 1, '#e8782c'); R(x, X + 13, Y + 13, 14, 1, '#b85a1c');
    for (let i = 0; i < 3; i++) P(x, X + 7, Y + 15 + i, '#1e3228');
  } },
  // körsbärsröd låda med rundad framkant och runt glasfönster i kromring för skivan (samma bild som 3D-modellens)
  { id: 'vortex', namn: $t('TORA VORTEX'), forebild: 'Egen design: körsbärsröd låda med runt glasfönster för skivan', ar: 1999, gen: 5, tillverkare: $t('TORA'), rita(x, X, Y) {
    const cirkel = (c, cx, cy, r, f) => { for (let j = -r; j <= r; j++) { const w = Math.round(Math.sqrt(Math.max(0, r * r - j * j))); R(c, cx - w, cy + j, w * 2 + 1, 1, f); } };
    skugga(x, X + 3, Y + 25, 34);
    R(x, X + 4, Y + 24, 3, 1, '#18191c'); R(x, X + 33, Y + 24, 3, 1, '#18191c');
    R(x, X + 7, Y + 5, 28, 3, '#cc3a4a'); R(x, X + 5, Y + 6, 2, 2, '#cc3a4a'); R(x, X + 7, Y + 5, 26, 1, '#e86a78');
    for (let i = 0; i < 5; i++) R(x, X + 10, Y + 6 + (i % 2), 20, 1, i % 2 ? '#8a1c2a' : '#cc3a4a');
    R(x, X + 4, Y + 8, 32, 16, '#b8283a'); R(x, X + 4, Y + 8, 32, 1, '#e05a68'); R(x, X + 4, Y + 8, 1, 16, '#d04050'); R(x, X + 35, Y + 8, 1, 16, '#8a1c2a'); R(x, X + 4, Y + 23, 32, 1, '#6a1420');
    // fönstret: kromring, rökglas och skivan bakom
    cirkel(x, X + 13, Y + 16, 6, '#e2e4ea'); cirkel(x, X + 13, Y + 16, 4, '#5a3038'); cirkel(x, X + 13, Y + 16, 3, '#a8b0c0');
    R(x, X + 10, Y + 13, 3, 3, '#f0d040'); R(x, X + 13, Y + 15, 4, 3, '#58a0e0'); R(x, X + 10, Y + 18, 7, 1, '#7a1420'); P(x, X + 13, Y + 16, '#2a2a30');
    P(x, X + 10, Y + 12, '#ffffff'); P(x, X + 11, Y + 12, '#ffffff'); R(x, X + 19, Y + 15, 1, 3, '#e2e4ea');
    // nivåmätaren, strömknappen och portarna
    R(x, X + 21, Y + 11, 9, 1, '#f6e8e2');
    R(x, X + 21, Y + 14, 9, 2, '#26282d'); for (let i = 0; i < 4; i++) P(x, X + 22 + i * 2, Y + 14, i < 3 ? '#ffb02a' : '#ff4a3a');
    ellips(x, X + 32, Y + 15, 2, 1, '#ffb02a'); P(x, X + 32, Y + 15, '#e2e4ea');
    R(x, X + 21, Y + 19, 3, 2, '#26282d'); R(x, X + 26, Y + 19, 3, 2, '#26282d'); P(x, X + 22, Y + 19, '#e2e4ea'); P(x, X + 27, Y + 19, '#e2e4ea'); R(x, X + 31, Y + 20, 3, 1, '#e2e4ea');
  } },
  // vinröd pelare med lodräta räfflor på fyrkantig champagnefärgad sockel, champagnekrona med skivspringa
  { id: 'rigel', namn: $t('HOSHI RIGEL'), forebild: 'Egen design: räfflad vinröd pelare på fyrkantig champagnefärgad sockel', ar: 2001, gen: 5, tillverkare: $t('HOSHI'), rita(x, X, Y) {
    skugga(x, X + 6, Y + 25, 30);
    // sockeln
    R(x, X + 8, Y + 22, 22, 2, '#c8b488'); R(x, X + 9, Y + 21, 20, 1, '#f0e0b8'); R(x, X + 8, Y + 23, 22, 1, '#8a7650'); R(x, X + 11, Y + 20, 16, 1, '#3a1218');
    // pelaren: räfflor i två toner, ljus kant till vänster, mörk till höger
    for (let i = 0; i < 12; i++) R(x, X + 13 + i, Y + 6, 1, 13, i === 0 ? '#b0566a' : i === 1 ? '#a04a58' : i > 9 ? '#4a1620' : i % 2 ? '#5e1e28' : '#8e3644');
    R(x, X + 12, Y + 18, 14, 2, '#d8c49a'); R(x, X + 12, Y + 18, 14, 1, '#f0e0b8');
    // kronan med skivspringan och den varmvita knappen
    R(x, X + 12, Y + 3, 14, 3, '#d8c49a'); R(x, X + 13, Y + 2, 12, 1, '#f0e0b8'); R(x, X + 23, Y + 3, 3, 3, '#a89068');
    R(x, X + 14, Y + 4, 8, 1, '#1a0a0e'); R(x, X + 17, Y + 2, 3, 1, '#fff0d0');
    // handkontrollen: vinröd med två runda lober och champagnefärgade spakar
    R(x, X + 28, Y + 19, 9, 3, '#7a2a36'); R(x, X + 27, Y + 20, 11, 2, '#7a2a36'); R(x, X + 27, Y + 22, 3, 2, '#7a2a36'); R(x, X + 35, Y + 22, 3, 2, '#7a2a36');
    R(x, X + 28, Y + 19, 9, 1, '#9a4050'); P(x, X + 29, Y + 20, '#d8c49a'); P(x, X + 35, Y + 20, '#d8c49a'); P(x, X + 32, Y + 21, '#fff0d0');
  } },
  // bronsfärgad stereolåda med champagnefront, valnöt på locket och bärnstensring runt ratten (samma bild som 3D-modellens)
  { id: 'prima', namn: $t('AXIOM PRIMA'), forebild: 'Egen design: bronsfärgad stereolåda med champagnefront, valnötslock och ratt', ar: 2003, gen: 5, tillverkare: $t('AXIOM'), rita(x, X, Y) {
    skugga(x, X, Y + 25, 40);
    R(x, X + 4, Y + 24, 3, 1, '#c8b898'); R(x, X + 33, Y + 24, 3, 1, '#c8b898');
    lada(x, X, Y + 9, 40, 5, 15, '#4a3c30', '#d8c8a6', '#7a6a52');
    for (const yy of [10, 12]) { R(x, X + 4, Y + yy, 9, 1, '#1a1410'); R(x, X + 27, Y + yy, 9, 1, '#1a1410'); }
    R(x, X + 14, Y + 9, 12, 5, '#5a3420'); R(x, X + 14, Y + 9, 12, 1, '#7a4a2c'); for (const gx of [16, 19, 23]) R(x, X + gx, Y + 10, 1, 4, '#3e2214');
    R(x, X, Y + 14, 1, 10, '#1c1612'); R(x, X + 39, Y + 14, 1, 10, '#1c1612');
    for (let j = 0; j < 4; j++) R(x, X + 2, Y + 15 + j * 2, 36, 1, '#e6d8ba');
    R(x, X + 3, Y + 16, 16, 2, '#1c1612'); R(x, X + 4, Y + 17, 14, 1, '#ffa62a');
    R(x, X + 3, Y + 20, 16, 3, '#2e2620'); for (let i = 0; i < 4; i++) R(x, X + 4 + i * 4, Y + 21, 2, 1, '#a89878');
    R(x, X + 21, Y + 16, 8, 3, '#0c0a08'); R(x, X + 22, Y + 17, 6, 1, '#ffb43a');
    ellips(x, X + 34, Y + 18, 4, 3, '#ffa62a'); ellips(x, X + 34, Y + 18, 3, 2, '#b0a284'); R(x, X + 33, Y + 17, 2, 1, '#eee2c8'); P(x, X + 34, Y + 16, '#ffd070');
    R(x, X + 21, Y + 21, 3, 1, '#b8a888'); R(x, X + 25, Y + 21, 3, 1, '#b8a888'); P(x, X + 20, Y + 21, '#ffa62a');
  } },
  // liggande trekantigt prisma i limegrönt med petrolblå gavlar, lång skivspringa på framsidan och en ring som kontroll
  { id: 'canto', namn: $t('TENKO CANTO'), forebild: 'Egen design: liggande limegrönt trekantsprisma med petrolblå gavlar och ringkontroll', ar: 2006, gen: 6, tillverkare: $t('TENKO'), rita(x, X, Y) {
    skugga(x, X + 2, Y + 25, 34);
    R(x, X + 8, Y + 22, 3, 1, '#1e2230'); R(x, X + 26, Y + 22, 3, 1, '#1e2230');
    // framsidan sluttar från åsen (bak, uppe) till framkanten (nere, lite till vänster); gaveln syns till vänster
    for (let j = 0; j < 11; j++) {
      const v = X + 10 - Math.round(j * 0.4), h = X + 34 - Math.round(j * 0.4), g = Math.round(j * 0.6) + 1;
      R(x, v, Y + 11 + j, h - v, 1, j === 0 ? '#eef69a' : j > 8 ? '#9aaa30' : '#c8d850');
      R(x, v - g, Y + 11 + j, g, 1, j > 8 ? '#1e5a60' : '#2a7a80'); P(x, v - g, Y + 11 + j, '#3a9aa0');
      P(x, h, Y + 11 + j, '#3a3e48');
    }
    R(x, X + 11, Y + 16, 13, 1, '#2a3020'); R(x, X + 11, Y + 17, 13, 1, '#dce87a');
    R(x, X + 26, Y + 15, 2, 2, '#26384a'); P(x, X + 29, Y + 15, '#ffffff');
    // ringkontrollen: mörk plommonfärgad ring med en limegrön greppknopp
    R(x, X + 33, Y + 19, 5, 1, '#5a4058'); R(x, X + 32, Y + 20, 2, 2, '#4a3448'); R(x, X + 37, Y + 20, 2, 2, '#4a3448'); R(x, X + 33, Y + 22, 5, 1, '#3a2838');
    R(x, X + 35, Y + 21, 3, 2, '#c8d850'); P(x, X + 35, Y + 21, '#eef69a');
  } },
  // tvåfärgad kiselsten: matt vinröd ovanpå, sandstensgrå under, mässingsfog runt midjan, på en låg mörk sockel
  { id: 'spica', namn: $t('HOSHI SPICA'), forebild: 'Egen design: tvåfärgad kiselsten, vinröd ovanpå och sandstensgrå under, med mässingsfog', ar: 2008, gen: 6, tillverkare: $t('HOSHI'), rita(x, X, Y) {
    const cx = X + 20;
    skugga(x, X + 2, Y + 25, 36);
    ellips(x, cx, Y + 22, 11, 1, '#2e2824');
    // underdelen i sandsten
    ellips(x, cx, Y + 19, 18, 3, '#8c8379'); R(x, cx - 14, Y + 21, 28, 1, '#6e665e'); R(x, cx - 17, Y + 18, 5, 1, '#a69d92');
    // överdelen i vinrött: sidan, den välvda toppen och en matt glans
    R(x, cx - 18, Y + 14, 36, 4, '#5a1e26'); R(x, cx - 18, Y + 14, 1, 4, '#7a2c36'); R(x, cx + 17, Y + 14, 1, 4, '#3e1218');
    ellips(x, cx, Y + 13, 18, 4, '#6a2630'); ellips(x, cx, Y + 12, 14, 2, '#7a2e3a');
    R(x, cx - 12, Y + 10, 9, 1, '#9a4a56'); R(x, cx - 10, Y + 10, 4, 1, '#b8707a'); R(x, cx + 3, Y + 12, 5, 1, '#c9a35a');
    // skivspringan med den varmvita linjen och mässingsknapparna
    R(x, cx - 10, Y + 15, 14, 1, '#120a0c'); R(x, cx - 9, Y + 16, 12, 1, '#fff0dc');
    P(x, cx + 7, Y + 15, '#c9a35a'); P(x, cx + 10, Y + 15, '#c9a35a');
    // mässingsfogen
    R(x, cx - 18, Y + 18, 36, 1, '#c9a35a'); R(x, cx - 15, Y + 18, 7, 1, '#ecd08e');
    P(x, cx, Y + 20, '#fff0dc');
  } },
  // rak låda i två våningar: hög skifferblå bakdel med skivspringa, låg avsats fram med gräddvit ovansida och knappar
  { id: 'deneb', namn: $t('HOSHI DENEB'), forebild: 'Egen design: skifferblå låda i två våningar med gräddvit avsats fram', ar: 2014, gen: 7, tillverkare: $t('HOSHI'), rita(x, X, Y) {
    skugga(x, X + 2, Y + 25, 36);
    R(x, X + 6, Y + 23, 28, 1, '#1e2630');
    // bakdelen: ovansida och framsida, ventilränder till höger och skivspringan
    R(x, X + 9, Y + 9, 27, 1, '#a6bccf'); R(x, X + 8, Y + 10, 28, 2, '#7a92aa');
    R(x, X + 7, Y + 12, 29, 5, '#56708a'); R(x, X + 35, Y + 10, 1, 7, '#3e5468');
    R(x, X + 10, Y + 13, 14, 1, '#141a24'); R(x, X + 10, Y + 14, 14, 1, '#6a84a0');
    for (let i = 0; i < 4; i++) R(x, X + 27 + i * 2, Y + 13, 1, 3, '#3e5468');
    // avsatsen fram: gräddvit ovansida, mörkare skifferblå front med två runda knappar och en lampa
    R(x, X + 5, Y + 17, 32, 2, '#e6dcc8'); R(x, X + 5, Y + 17, 32, 1, '#fff6e4'); P(x, X + 4, Y + 18, '#e6dcc8');
    R(x, X + 3, Y + 19, 34, 4, '#46607a'); R(x, X + 3, Y + 22, 34, 1, '#2a3a4c'); R(x, X + 36, Y + 17, 1, 6, '#34485e');
    rund3(x, X + 26, Y + 19, '#e6dcc8', '#96a2aa', '#a89c86'); rund3(x, X + 31, Y + 19, '#e6dcc8', '#96a2aa', '#a89c86');
    R(x, X + 7, Y + 20, 6, 1, '#2a3a4c'); P(x, X + 15, Y + 20, '#f2c060');
  } },
  // lavendelfärgad skärmplatta som sitter högt i en kontroll vars två grepp böjer sig ner till runda handtag
  { id: 'ambi', namn: $t('TENKO AMBI'), forebild: 'Egen design: lavendelfärgad skärmplatta med greppkontroller som böjer ner till handtag', ar: 2017, gen: 8, tillverkare: $t('TENKO'), rita(x, X, Y) {
    skugga(x, X + 1, Y + 25, 38);
    // greppen (spegelvända runt mitten): smala intill skärmen upptill, sedan utåt och nedåt till runda handtag
    const spegel = (a) => 2 * X + 40 - a;
    for (let j = 0; j < 20; j++) {
      const ut = j < 6 ? 0 : Math.min(6, Math.round((j - 6) * 0.55)), rund = j === 19 ? 2 : j === 18 ? 1 : 0;
      const yk = X + 6 - ut + rund, ik = j <= 12 ? X + 11 : X + 11 - Math.round((j - 12) * 0.55) - rund;
      const c = j === 0 ? '#d8d0f6' : j > 15 ? '#8a7cc4' : '#b0a4e2';
      R(x, yk, Y + 5 + j, ik - yk, 1, c); R(x, spegel(ik), Y + 5 + j, ik - yk, 1, c);
      P(x, yk, Y + 5 + j, '#cfc6f2'); P(x, spegel(yk) - 1, Y + 5 + j, '#7a6cb4');
    }
    // skärmplattan med svart glas och spelbilden
    R(x, X + 10, Y + 4, 20, 15, '#c4baee'); R(x, X + 10, Y + 4, 20, 1, '#e4defa'); R(x, X + 11, Y + 5, 18, 13, '#101416');
    R(x, X + 12, Y + 6, 16, 11, '#8ac8f0'); R(x, X + 12, Y + 13, 16, 4, '#5ab040'); R(x, X + 14, Y + 11, 3, 2, '#5ab040'); R(x, X + 23, Y + 10, 3, 3, '#3a9030');
    R(x, X + 14, Y + 7, 5, 1, '#ffffff'); R(x, X + 19, Y + 11, 2, 3, '#f08a30'); P(x, X + 19, Y + 10, '#f4d0a0');
    // spakar uppe till vänster och nere till höger, tre små knappar uppe till höger
    R(x, X + 7, Y + 8, 3, 3, '#2a2638'); P(x, X + 8, Y + 9, '#4a4460');
    R(x, X + 30, Y + 18, 3, 3, '#2a2638'); P(x, X + 31, Y + 19, '#4a4460');
    P(x, X + 31, Y + 7, '#f2eefa'); P(x, X + 33, Y + 8, '#f2eefa'); P(x, X + 31, Y + 10, '#f2eefa');
    R(x, X + 6, Y + 18, 3, 1, '#8a7cc4');
  } },
  // låg liggande mossgrön låda på medar, högra halvan ett kylpaket av kopparfenor, ljuslist och skivspringa fram
  { id: 'antares', namn: $t('HOSHI ANTARES'), forebild: 'Egen design: liggande mossgrön låda med tvärgående kopparfenor och bärnstensgul ljuslist', ar: 2021, gen: 9, tillverkare: $t('HOSHI'), rita(x, X, Y) {
    skugga(x, X + 1, Y + 25, 38);
    R(x, X + 5, Y + 23, 4, 1, '#1e201a'); R(x, X + 30, Y + 23, 4, 1, '#1e201a');
    lada(x, X + 1, Y + 11, 37, 6, 6, '#5e6e4c', '#4a5a3c', '#22281a');
    // det prickade gallret ovanpå och fronten: skivspringa, ljuslist och kopparknapp
    for (let j = 0; j < 2; j++) for (let i = 0; i < 6; i++) P(x, X + 5 + i * 2 + j, Y + 13 + j * 2, '#2e3826');
    R(x, X + 5, Y + 19, 12, 1, '#0c0d0a'); R(x, X + 3, Y + 21, 15, 1, '#ffa040'); P(x, X + 3, Y + 21, '#ffd090');
    P(x, X + 2, Y + 19, '#d88a50'); P(x, X + 2, Y + 18, '#b06a3e');
    // kopparfenorna över högra halvan, lite högre än lådan
    for (let i = 0; i < 9; i++) { const fx = X + 21 + i * 2; R(x, fx, Y + 10, 1, 14, '#b06a3e'); P(x, fx, Y + 10, '#f0b080'); R(x, fx, Y + 21, 1, 3, '#7a4024'); R(x, fx + 1, Y + 11, 1, 6, '#3a4630'); }
  } },
  // plommonfärgad skärmplatta som hänger mellan två elfenbensvita pelare med plommonfärgad gummihylsa (samma som 3D-modellen)
  { id: 'meridian', namn: $t('TENKO MERIDIAN'), forebild: 'Egen design: plommonfärgad skärm mellan två elfenbensvita pelargrepp på gångjärn', ar: 2025, gen: 9, tillverkare: $t('TENKO'), rita(x, X, Y) {
    skugga(x, X + 1, Y + 25, 38);
    // skärmplattan: blockvärld under blå himmel
    R(x, X + 8, Y + 7, 24, 15, '#3e2b40'); R(x, X + 8, Y + 7, 24, 1, '#5a4660'); R(x, X + 9, Y + 8, 22, 13, '#0a0a0e');
    R(x, X + 10, Y + 9, 20, 11, '#7fb2ff'); R(x, X + 10, Y + 15, 20, 5, '#8a5a32'); R(x, X + 10, Y + 15, 20, 1, '#5fae3a');
    R(x, X + 14, Y + 13, 3, 2, '#5fae3a'); R(x, X + 22, Y + 12, 2, 3, '#8a5a32'); R(x, X + 21, Y + 10, 4, 2, '#3f8a2a'); R(x, X + 25, Y + 10, 3, 1, '#ffffff');
    // pelarna: elfenben upptill med mässingstopp, plommonfärgad räfflad hylsa nertill
    for (const sx of [2, 33]) {
      R(x, X + sx + 1, Y + 3, 3, 1, '#c9a25a'); R(x, X + sx, Y + 4, 5, 10, '#e9dfcb'); R(x, X + sx, Y + 4, 1, 10, '#f6efe0'); R(x, X + sx + 4, Y + 5, 1, 9, '#c4b8a0');
      R(x, X + sx, Y + 14, 5, 1, '#c9a25a');
      R(x, X + sx, Y + 15, 5, 9, '#4a3450'); for (let i = 0; i < 2; i++) R(x, X + sx + 1 + i * 2, Y + 15, 1, 9, '#3a2840');
      R(x, X + sx, Y + 24, 5, 1, '#2a1f2c');
      R(x, X + sx + 1, Y + 6, 3, 2, '#2a1f2c'); P(x, X + sx + 2, Y + 6, '#c9a25a');                                   // spaken
    }
    R(x, X + 3, Y + 10, 3, 1, '#6e4a72'); R(x, X + 4, Y + 9, 1, 3, '#6e4a72');                                       // styrkorset
    P(x, X + 35, Y + 9, '#6e4a72'); P(x, X + 34, Y + 11, '#6e4a72'); P(x, X + 36, Y + 11, '#6e4a72');               // tre knappar
  } },
  // låg grafitkil som stiger bakåt, frostat lila glas på sluttningen, svävar på en lila ljuslinje
  { id: 'capella', namn: $t('HOSHI CAPELLA'), forebild: 'Egen design: låg grafitkil med frostat lila glas och lila ljus under', ar: 2026, gen: 10, tillverkare: $t('HOSHI'), rita(x, X, Y) {
    skugga(x, X + 2, Y + 25, 36);
    R(x, X + 4, Y + 23, 32, 1, 'rgba(138,106,255,0.3)');
    R(x, X + 6, Y + 21, 28, 2, '#18171e'); R(x, X + 5, Y + 21, 30, 1, '#8a6aff');
    // sluttningen: smal bak (högt upp), bred fram (lågt ner)
    for (let j = 0; j < 9; j++) { const in_ = Math.round((8 - j) * 0.5); R(x, X + 3 + in_, Y + 10 + j, 34 - in_ * 2, 1, j === 0 ? '#4a4656' : '#2b2933'); }
    for (let j = 1; j < 8; j++) { const in_ = Math.round((8 - j) * 0.5) + 2; R(x, X + 3 + in_, Y + 10 + j, 34 - in_ * 2, 1, j < 3 ? '#9a8ad0' : '#7a68b0'); }
    R(x, X + 8, Y + 12, 6, 1, '#c8bcf0'); P(x, X + 7, Y + 13, '#b0a2e4');
    R(x, X + 3, Y + 19, 34, 2, '#232129'); R(x, X + 3, Y + 19, 34, 1, '#3a3644');
    R(x, X + 30, Y + 9, 3, 1, '#d8ccff'); P(x, X + 29, Y + 10, '#d8ccff'); P(x, X + 33, Y + 10, '#d8ccff');
  } },
];
export const KONSOL = Object.fromEntries(KONSOLLER.map((k) => [k.id, k]));
