// FLER SPEL FRÅN 8BITCAT (appen 1.2, 2026-12-07 – steg 2 i Carls plan för fler nedladdningar): våra andra spel med
// ikon och namn. Ett tryck öppnar spelets sida i App Store med en kampanjkod (ct=<appen>-flerspel), så att App Store
// Connect visar hur många som kom därifrån. Ikonerna ligger i icons/flerspel/<Apple ID>.png (40×40, nedskalade från
// App Store-ikonen, itunes.apple.com/lookup artworkUrl512) – rutan fungerar utan nät. Appen själv visas aldrig.
// Pixelskolan bara på svenska. Nås från startskärmen (FLER SPEL) och med länken smartphoneempire://flerspel.
// Texterna står här och inte i js/i18n/ (rutan är densamma i båda apparna och har bara några få ord).
import { F, W, H, rect, ram, text, textB, knapp, kort, tw, radbryt, U, BIG, SMALL } from '../core/ui.js';
import { $t, LANG } from '../core/i18n.js';
import { APPLAGE } from '../core/applage.js';

// den här appens Apple ID (visas inte i listan) och kampanjnamnet
const DENNA = APPLAGE === 'konsol' ? { id: '6839358453', ct: 'consoleempire' } : APPLAGE === 'telefon' ? { id: '6839119728', ct: 'smartphoneempire' } : { id: '6839119728', ct: 'mobilfabriken-webb' };
// [namn på svenska, namn på andra språk] och vad spelet är, per språk (engelskan gäller där språket saknas)
const SPELEN = [
  { id: '6818844405', namn: ['PIXELCITY', 'PIXELCITY'], vad: { sv: 'LIVSSIMULATOR', en: 'LIFE SIM', es: 'SIMULADOR DE VIDA', de: 'LEBENSSIMULATION', fr: 'SIMULATION DE VIE', pl: 'SYMULATOR ŻYCIA', it: 'SIMULATORE DI VITA', pt: 'SIMULADOR DE VIDA', nl: 'LEVENSSIMULATIE', nb: 'LIVSSIMULATOR', da: 'LIVSSIMULATOR', id: 'SIMULASI KEHIDUPAN', tr: 'YAŞAM SİMÜLASYONU', vi: 'MÔ PHỎNG CUỘC SỐNG', ar: 'محاكاة الحياة' } },
  { id: '6839119728', namn: ['MOBILFABRIKEN', 'SMARTPHONE EMPIRE'], vad: { sv: 'MOBILTYCOON', en: 'PHONE TYCOON', es: 'MAGNATE DE MÓVILES', de: 'HANDY-TYCOON', fr: 'MAGNAT DU MOBILE', pl: 'MAGNAT TELEFONÓW', it: 'MAGNATE DEI CELLULARI', pt: 'MAGNATA DE TELEMÓVEIS', nl: 'TELEFOON-TYCOON', nb: 'MOBILTYCOON', da: 'MOBILTYCOON', id: 'TAIPAN PONSEL', tr: 'TELEFON PATRONU', vi: 'ÔNG TRÙM ĐIỆN THOẠI', ar: 'إمبراطور الهواتف' } },
  { id: '6840295031', namn: ['IMPERIUM', 'IMPERIUM'], vad: { sv: 'LAGAR & NATIONER', en: 'LAWS & NATIONS', es: 'LEYES Y NACIONES', de: 'GESETZE & NATIONEN', fr: 'LOIS ET NATIONS', pl: 'PRAWA I NARODY', it: 'LEGGI E NAZIONI', pt: 'LEIS E NAÇÕES', nl: 'WETTEN & NATIES', nb: 'LOVER OG NASJONER', da: 'LOVE OG NATIONER', id: 'HUKUM & BANGSA', tr: 'YASALAR VE ULUSLAR', vi: 'LUẬT & QUỐC GIA', ar: 'قوانين وأمم' } },
  // (2026-12-12, TRE-REGLER-BRIEF: alla appar som är ute i App Store; spelen först, sedan apparna)
  { id: '6845627013', namn: ['KURVKUNGEN', 'KURVKUNGEN'], vad: { sv: 'PIXELRACING', en: 'PIXEL RACING', es: 'CARRERAS PÍXEL', de: 'PIXEL-RENNEN', fr: 'COURSES PIXEL', pl: 'WYŚCIGI PIKSELOWE', it: 'CORSE PIXEL', pt: 'CORRIDAS PIXEL', nl: 'PIXELRACEN', nb: 'PIKSELRACING', da: 'PIXELRACING', id: 'BALAP PIKSEL', tr: 'PİKSEL YARIŞI', vi: 'ĐUA XE PIXEL', ar: 'سباقات بكسل' } },
  { id: '6843512242', namn: ['LAST FIRE: SURVIVE THE NIGHT', 'LAST FIRE: SURVIVE THE NIGHT'], vad: { sv: 'ÖVERLEVNAD', en: 'SURVIVAL', es: 'SUPERVIVENCIA', de: 'ÜBERLEBEN', fr: 'SURVIE', pl: 'PRZETRWANIE', it: 'SOPRAVVIVENZA', pt: 'SOBREVIVÊNCIA', nl: 'OVERLEVEN', nb: 'OVERLEVELSE', da: 'OVERLEVELSE', id: 'BERTAHAN HIDUP', tr: 'HAYATTA KALMA', vi: 'SINH TỒN', ar: 'البقاء على قيد الحياة' } },
  { id: '6843474604', namn: ['MOON DUST INC', 'MOON DUST INC'], vad: { sv: 'MÅNTYCOON', en: 'MOON TYCOON', es: 'MAGNATE LUNAR', de: 'MOND-TYCOON', fr: 'MAGNAT LUNAIRE', pl: 'MAGNAT KSIĘŻYCOWY', it: 'MAGNATE LUNARE', pt: 'MAGNATA LUNAR', nl: 'MAAN-TYCOON', nb: 'MÅNETYCOON', da: 'MÅNETYCOON', id: 'TAIPAN BULAN', tr: 'AY PATRONU', vi: 'ÔNG TRÙM MẶT TRĂNG', ar: 'إمبراطور القمر' } },
  { id: '6844266864', namn: ['ADD & CONQUER', 'ADD & CONQUER'], vad: { sv: 'ARMÉSPEL', en: 'ARMY GAME', es: 'JUEGO DE EJÉRCITOS', de: 'ARMEE-SPIEL', fr: "JEU D'ARMÉE", pl: 'GRA W ARMIE', it: 'GIOCO DI ESERCITI', pt: 'JOGO DE EXÉRCITOS', nl: 'LEGERSPEL', nb: 'HÆRSPILL', da: 'HÆRSPIL', id: 'GAME PASUKAN', tr: 'ORDU OYUNU', vi: 'TRÒ CHƠI QUÂN ĐỘI', ar: 'لعبة جيوش' } },
  { id: '6845551031', namn: ['SURVIVE THE SEA', 'SURVIVE THE SEA'], vad: { sv: 'ÖVERLEVNAD PÅ FLOTTE', en: 'RAFT SURVIVAL', es: 'SUPERVIVENCIA EN BALSA', de: 'FLOSS-ÜBERLEBEN', fr: 'SURVIE EN RADEAU', pl: 'PRZETRWANIE NA TRATWIE', it: 'SOPRAVVIVENZA IN ZATTERA', pt: 'SOBREVIVÊNCIA NA JANGADA', nl: 'OVERLEVEN OP EEN VLOT', nb: 'OVERLEVELSE PÅ FLÅTE', da: 'OVERLEVELSE PÅ FLÅDE', id: 'BERTAHAN DI RAKIT', tr: 'SALDA HAYATTA KALMA', vi: 'SINH TỒN TRÊN BÈ', ar: 'البقاء على طوف' } },
  // gratisversionen (Lite) visas hellre än fullversionen 6843643256
  { id: '6843678986', namn: ['2011 JUPITER INCIDENT LITE', '2011 JUPITER INCIDENT LITE'], vad: { sv: 'RYMDMYSTERIUM', en: 'SPACE MYSTERY', es: 'MISTERIO ESPACIAL', de: 'WELTRAUM-RÄTSEL', fr: 'MYSTÈRE SPATIAL', pl: 'KOSMICZNA ZAGADKA', it: 'MISTERO SPAZIALE', pt: 'MISTÉRIO ESPACIAL', nl: 'RUIMTEMYSTERIE', nb: 'ROMMYSTERIUM', da: 'RUMMYSTERIUM', id: 'MISTERI ANTARIKSA', tr: 'UZAY GİZEMİ', vi: 'BÍ ẨN VŨ TRỤ', ar: 'لغز فضائي' } },
  { id: '6841989640', namn: ['MOMIJI', 'MOMIJI'], vad: { sv: 'LÄR DIG JAPANSKA', en: 'LEARN JAPANESE', es: 'APRENDE JAPONÉS', de: 'LERNE JAPANISCH', fr: 'APPRENDS LE JAPONAIS', pl: 'UCZ SIĘ JAPOŃSKIEGO', it: 'IMPARA IL GIAPPONESE', pt: 'APRENDE JAPONÊS', nl: 'LEER JAPANS', nb: 'LÆR JAPANSK', da: 'LÆR JAPANSK', id: 'BELAJAR BAHASA JEPANG', tr: 'JAPONCA ÖĞREN', vi: 'HỌC TIẾNG NHẬT', ar: 'تعلّم اليابانية' } },
  { id: '6840662887', namn: ['STRENGTH STRETCHING', 'STRENGTH STRETCHING'], vad: { sv: 'RÖRLIGHETSTRÄNING', en: 'MOBILITY TRAINING', es: 'ENTRENAMIENTO DE MOVILIDAD', de: 'BEWEGLICHKEITSTRAINING', fr: 'ENTRAÎNEMENT DE MOBILITÉ', pl: 'TRENING MOBILNOŚCI', it: 'ALLENAMENTO DI MOBILITÀ', pt: 'TREINO DE MOBILIDADE', nl: 'MOBILITEITSTRAINING', nb: 'BEVEGELIGHETSTRENING', da: 'MOBILITETSTRÆNING', id: 'LATIHAN MOBILITAS', tr: 'HAREKETLİLİK ANTRENMANI', vi: 'LUYỆN TẬP DẺO DAI', ar: 'تمارين المرونة' } },
  { id: '6821125548', namn: ['PIXELSKOLAN', 'PIXELSKOLAN'], bara: 'sv', vad: { sv: 'SKOLAN I PIXELSTADEN' } },
  { id: '6842198520', namn: ['ELPRISPROGNOS', 'ELPRISPROGNOS'], bara: 'sv', vad: { sv: 'ELPRISET TIMME FÖR TIMME' } },
  // kommer snart (läggs in när de är ute): Backstreet Racing 6845650949, Santa Surfer 6846173985, Console Empire 6839358453,
  // 2011 Saturn Incident 6845260554, Nap Maximizer 6845998913. CAP är en kundapp och ska aldrig vara med.
];
export const PER_SIDA = 4;   // korten per sida (fler spel än som ryms på en rad: bläddra med pilarna)
const ORD = {
  rubrik: { sv: 'FLER SPEL FRÅN 8BITCAT', en: 'MORE GAMES FROM 8BITCAT', es: 'MÁS JUEGOS DE 8BITCAT', de: 'MEHR SPIELE VON 8BITCAT', fr: "PLUS DE JEUX D'8BITCAT", pl: 'WIĘCEJ GIER OD 8BITCAT', it: 'ALTRI GIOCHI DI 8BITCAT', pt: 'MAIS JOGOS DA 8BITCAT', nl: 'MEER GAMES VAN 8BITCAT', nb: 'FLERE SPILL FRA 8BITCAT', da: 'FLERE SPIL FRA 8BITCAT', id: 'GAME LAIN DARI 8BITCAT', tr: "8BITCAT'TEN DAHA FAZLA OYUN", vi: 'THÊM TRÒ CHƠI TỪ 8BITCAT', ar: 'المزيد من ألعاب 8BITCAT' },
  knapp: { sv: 'FLER SPEL', en: 'MORE GAMES', es: 'MÁS JUEGOS', de: 'MEHR SPIELE', fr: 'PLUS DE JEUX', pl: 'WIĘCEJ GIER', it: 'ALTRI GIOCHI', pt: 'MAIS JOGOS', nl: 'MEER GAMES', nb: 'FLERE SPILL', da: 'FLERE SPIL', id: 'GAME LAIN', tr: 'DAHA FAZLA OYUN', vi: 'THÊM TRÒ CHƠI', ar: 'المزيد من الألعاب' },
  under: { sv: 'SAMMA PIXLAR, ANDRA ÄVENTYR. TRYCK PÅ ETT SPEL FÖR ATT ÖPPNA DET I APP STORE.', en: 'SAME PIXELS, NEW ADVENTURES. TAP A GAME TO OPEN IT IN THE APP STORE.', es: 'LOS MISMOS PÍXELES, NUEVAS AVENTURAS. TOCA UN JUEGO PARA ABRIRLO EN LA APP STORE.', de: 'GLEICHE PIXEL, NEUE ABENTEUER. TIPPE AUF EIN SPIEL, UM ES IM APP STORE ZU ÖFFNEN.', fr: "LES MÊMES PIXELS, D'AUTRES AVENTURES. TOUCHE UN JEU POUR L'OUVRIR DANS L'APP STORE.", pl: 'TE SAME PIKSELE, NOWE PRZYGODY. DOTKNIJ GRY, ABY OTWORZYĆ JĄ W APP STORE.', it: "STESSI PIXEL, NUOVE AVVENTURE. TOCCA UN GIOCO PER APRIRLO NELL'APP STORE.", pt: 'OS MESMOS PÍXEIS, NOVAS AVENTURAS. TOCA NUM JOGO PARA O ABRIR NA APP STORE.', nl: 'DEZELFDE PIXELS, NIEUWE AVONTUREN. TIK OP EEN GAME OM HEM IN DE APP STORE TE OPENEN.', nb: 'SAMME PIKSLER, NYE EVENTYR. TRYKK PÅ ET SPILL FOR Å ÅPNE DET I APP STORE.', da: 'SAMME PIXELS, NYE EVENTYR. TRYK PÅ ET SPIL FOR AT ÅBNE DET I APP STORE.', id: 'PIKSEL YANG SAMA, PETUALANGAN BARU. KETUK GAME UNTUK MEMBUKANYA DI APP STORE.', tr: "AYNI PİKSELLER, YENİ MACERALAR. APP STORE'DA AÇMAK İÇİN BİR OYUNA DOKUN.", vi: 'VẪN LÀ PIXEL, PHIÊU LƯU MỚI. CHẠM VÀO TRÒ CHƠI ĐỂ MỞ TRONG APP STORE.', ar: 'نفس البكسلات، مغامرات جديدة. اضغط على لعبة لفتحها في App Store.' },
  oppna: { sv: 'APP STORE', en: 'APP STORE' },
};
const ord = (k) => ORD[k][LANG] || ORD[k].en;
export const flerspelKnapp = () => ord('knapp');
export const flerspelLank = (id) => `https://apps.apple.com/app/id${id}?pt=129555837&ct=${DENNA.ct}-flerspel&mt=8`;
// spelen som visas i den här appen, på det här språket
export const flerspelLista = () => SPELEN.filter((s) => s.id !== DENNA.id && (!s.bara || s.bara === LANG))
  .map((s) => ({ id: s.id, namn: LANG === 'sv' ? s.namn[0] : s.namn[1], vad: s.vad[LANG] || s.vad.en || '', lank: flerspelLank(s.id) }));

// centrerade rader (radbrutna på ord), svarar höjden
function mitt(s, cx, y, maxW, c, o = {}) {
  const Fn = o.F || SMALL, rad = o.rad || 8, rader = radbryt(s, maxW, Fn);
  rader.forEach((r, i) => text(r, cx, y + i * rad, c, { F: Fn, just: 'c' }));
  return rader.length * rad;
}
const BILDER = {};
const ikonBild = (id) => {
  if (typeof Image === 'undefined') return null;
  if (!BILDER[id]) { const b = new Image(); b.src = `icons/flerspel/${id}.png`; BILDER[id] = b; }
  return BILDER[id].complete && BILDER[id].naturalWidth ? BILDER[id] : null;
};
// öppnar App Store (appen: Capacitor skickar window.open vidare till iOS, som öppnar App Store-appen)
export function oppnaAppStore(url) {
  try { (window.__flerspelTest || ((u) => window.open(u, '_blank', 'noopener')))(url); } catch { /* ok */ }
}

export function flerspel(A, o = {}) {
  const alla = flerspelLista(), sidor = Math.max(1, Math.ceil(alla.length / PER_SIDA));
  let sida = 0;
  const blad = (d) => { sida = (sida + d + sidor) % sidor; };
  const tillbaka = () => (A.G && o.tillbaka !== 'start' ? A.go('kontor') : A.go('start'));
  return {
    tid: false,
    tangent(e) {
      if (e.key === 'Escape') { tillbaka(); return true; }
      if (e.key === 'ArrowRight') { blad(1); return true; }
      if (e.key === 'ArrowLeft') { blad(-1); return true; }
      return false;
    },
    rita() {
      for (let y = 0; y < H; y += 2) rect(0, y, W, 2, y < 120 ? 0x0b0e1c : 0x0d1124);
      for (let i = 0; i < 40; i++) { const x = (i * 97) % W, y = (i * 53) % 120, b = (Math.sin(A.t * 2 + i) + 1) / 2; if (y > 40 && b > 0.3) rect(x, y, 1, 1, b > 0.8 ? 0xffffff : 0x6a7aa8); }
      textB(ord('rubrik'), W / 2 + 1, 18 + 1, 0x8a2a6a, { just: 'c', k: 2 });
      textB(ord('rubrik'), W / 2, 18, F.guld, { just: 'c', k: 2 });
      mitt(ord('under'), W / 2, 40, W - 60, F.dim);
      // korten i en rad, centrerade (fyra per sida, alltid samma bredd så att korten inte hoppar mellan sidorna)
      const spelen = alla.slice(sida * PER_SIDA, sida * PER_SIDA + PER_SIDA);
      const n = spelen.length, gap = 8, kw = Math.min(104, Math.floor((W - 24 - (PER_SIDA - 1) * gap) / PER_SIDA)), kh = 118;
      let x = Math.round((W - (n * kw + (n - 1) * gap)) / 2);
      const y = 62;
      for (const s of spelen) {
        const oppna = () => oppnaAppStore(s.lank);
        kort(x, y, kw, kh, { klick: oppna, namn: 'flerspel-' + s.id });
        const cx = x + Math.floor(kw / 2), ix = cx - 20, iy = y + 8;
        rect(ix - 2, iy - 2, 44, 44, F.lo);
        const bild = ikonBild(s.id);
        if (bild) U.ctx.drawImage(bild, ix, iy, 40, 40); else rect(ix, iy, 40, 40, F.panel3);
        ram(ix - 1, iy - 1, 42, 42, F.hi);
        const stor = tw(s.namn, BIG) <= kw - 6;
        const nh = stor ? (textB(s.namn, cx, y + 56, F.text, { just: 'c' }), 12) : mitt(s.namn, cx, y + 56, kw - 8, F.text) + 4;
        mitt(s.vad, cx, y + 56 + nh, kw - 8, F.guld);
        knapp(x + 6, y + kh - 18, kw - 12, 12, ord('oppna'), { stil: 'bla', klick: oppna, namn: 'flerspel-oppna-' + s.id });
        x += kw + gap;
      }
      knapp(8, H - 18, 70, 12, $t('TILLBAKA'), { stil: 'morkt', klick: tillbaka, namn: 'flerspel-tillbaka' });
      // bläddra: < 1/3 >, längst ned till höger
      if (sidor > 1) {
        knapp(W - 96, H - 18, 24, 12, '<', { stil: 'bla', klick: () => blad(-1), namn: 'flerspel-forra' });
        text(`${sida + 1}/${sidor}`, W - 54, H - 15, F.text, { just: 'c' });
        knapp(W - 32, H - 18, 24, 12, '>', { stil: 'bla', klick: () => blad(1), namn: 'flerspel-nasta' });
      }
    },
  };
}
