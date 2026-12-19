// 🏅 Prestationernas bilder i Game Center (kapitel 2, app 1.5): 512×512 PNG, ritade i kod som pixelikoner 16×16
// (1 bildpunkt = 32×32 pixlar, inga utjämnade kanter). Ljus uppifrån vänster, kontur i mörkbrunt (aldrig svart).
//   node app/tools/gc-bilder.mjs [mapp]     → app/store/gamecenter/<id>.png (standard)
// asc-gamecenter.mjs prestationsbilder laddar upp dem till varje språkversion av prestationen.
import fs from 'fs';
import path from 'path';
import zlib from 'zlib';
import { fileURLToPath } from 'url';

const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const UT = process.argv[2] || path.join(APP, 'store', 'gamecenter');
const PAL = {
  K: 0x2a1c1e, G: 0xe8b230, g: 0xa87a1a, Y: 0xffe080, B: 0x3a8ff0, b: 0x1d4a8a, C: 0x4ff0ff, W: 0xfff8ec, O: 0xe0904a, o: 0xa85a2a,
  P: 0x8e5bd1, p: 0xb48cff, R: 0xc9323a, N: 0x45c864, S: 0xd8dce4, s: 0x8a8e9a, M: 0xff4fd8, T: 0x5ff0b0,
};
// 12×12 ikoner (mitt i en 16×16-bricka)
const IKONER = {
  forsta: ['....KKKK....', '...KSSSSK...', '...KbbbbK...', '...KbCbbK...', '...KbbbbK...', '...KbbCbK...', '...KbbbbK...', '...KbbbbK...', '...KSSSSK...', '...KSWWSK...', '...KSSSSK...', '....KKKK....'],
  miljon: ['...KKKKKK...', '..KYGGGGGK..', '.KYGGGGGGgK.', '.KYKGGGGKgK.', '.KGKKGGKKgK.', '.KGKGKKGKgK.', '.KGKGGGGKgK.', '.KGKGGGGKgK.', '.KGGGGGGGgK.', '..KgggggggK.', '...KKKKKK...', '............'],
  hk: ['....KKKK....', '....KRRK....', '....KKKK....', '..KKSSSSKK..', '..KSBSSBSK..', '..KSSSSSSK..', '..KSBSSBSK..', '..KSSSSSSK..', '..KSBSSBSK..', '..KSSKKSSK..', '..KSSKoKSK..', '.KKKKKKKKKK.'],
  tia: ['.....KK.....', '....KYGK....', '....KYGK....', 'KKKKKYGGKKKK', 'KYYYYGGGGGgK', '.KYGGGGGGgK.', '..KGGGGGGK..', '..KGGGKGGK..', '.KGGgK.KGgK.', '.KGgK...KgK.', 'KggK.....KgK', 'KKK.......KK'],
  husdjur: ['.KK......KK.', 'KOOK....KOOK', 'KOOOKKKKOOOK', 'KOOOOOOOOOOK', 'KOOOOOOOOOOK', 'KONKOOOOKNOK', 'KOOOOOOOOOOK', 'KOOOOKKOOOOK', 'KOWOORROOWOK', '.KOOOOOOOOK.', '..KKOOOOKK..', '....KKKK....'],
  framtid: ['.....KK.....', '....KWWK....', '....KWWK....', '...KWBBWK...', '...KWBBWK...', '...KWWWWK...', '...KWWWWK...', '..KRKWWKRK..', '..KRKWWKRK..', '..KK.KK.KK..', '.....OO.....', '.....YO.....'],
  nova: ['.....KK.....', '.....KR.....', '...KKKKKK...', '..KPPPPPPK..', '..KPCPPCPK..', '..KPCPPCPK..', '..KPPPPPPK..', '..KPKKKKPK..', '..KPPPPPPK..', '...KKKKKK...', '....KppK....', '...KppppK...'],
  samlare: ['KKKKKKKKKKKK', 'KMMKKTTKKKKK', 'KMMKKTTKK..K', 'KKKKKKKKKKKK', '............', 'KKKKKKKKKKKK', 'KWWKKPPKKSSK', 'KWWKKPPKKSSK', 'KKKKKKKKKKKK', '............', '...KKKKKK...', '...KYMCTK...'],
  kapitel2: ['..KKKKKKKK..', 'KKKYGGGGgKKK', 'KGKYGPPGgKGK', 'KGKYGPPGgKGK', '.KKYGGGGgKK.', '...KGGGgK...', '....KGgK....', '.....KK.....', '....KggK....', '...KGGGgK...', '...KKKKKK...', '............'],
};
// samlarens tredje ruta i första raden ska vara en framtidsyta också (obsidian)
IKONER.samlare[1] = 'KMMKKTTKKbbK'; IKONER.samlare[2] = 'KMMKKTTKKbbK';

// brickan: mörkblå med ljusare ram och avskurna hörn, ljus kant uppe till vänster
function bricka(id) {
  const N = 16, px = new Array(N * N).fill(null);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const horn = (x === 0 || x === N - 1) && (y === 0 || y === N - 1);
    if (horn) continue;
    const kant = x === 0 || y === 0 || x === N - 1 || y === N - 1;
    px[y * N + x] = kant ? (x === 0 || y === 0 ? 0x5a5e9a : 0x2a2c48) : (x + y < 10 ? 0x2e3260 : 0x262a52);
  }
  const ik = IKONER[id];
  for (let y = 0; y < 12; y++) for (let x = 0; x < 12; x++) { const c = ik[y][x]; if (c !== '.') px[(y + 2) * N + x + 2] = PAL[c]; }
  return px;
}

function png(px, N, skala) {
  const W = N * skala, rad = 1 + W * 4, raw = Buffer.alloc(rad * W);
  for (let y = 0; y < W; y++) {
    raw[y * rad] = 0;
    for (let x = 0; x < W; x++) {
      const c = px[Math.floor(y / skala) * N + Math.floor(x / skala)], o = y * rad + 1 + x * 4;
      if (c == null) { raw.writeUInt32BE(0x1a1426ff, o); continue; }   // hörnen: mörk bakgrund (Game Center beskär runt)
      raw[o] = (c >> 16) & 255; raw[o + 1] = (c >> 8) & 255; raw[o + 2] = c & 255; raw[o + 3] = 255;
    }
  }
  const crcT = []; for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; crcT[n] = c >>> 0; }
  const crc = (b) => { let c = 0xffffffff; for (const x of b) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const chunk = (typ, data) => { const l = Buffer.alloc(4); l.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(typ), data]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]); };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(W, 4); ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}

fs.mkdirSync(UT, { recursive: true });
for (const id of Object.keys(IKONER)) {
  if (IKONER[id].some((r) => r.length !== 12) || IKONER[id].length !== 12) throw new Error('fel storlek: ' + id);
  fs.writeFileSync(path.join(UT, id + '.png'), png(bricka(id), 16, 32));
}
console.log(`✓ ${Object.keys(IKONER).length} bilder (512×512) i ${UT}`);
