// Konceptbilder för egna konsoldesigner med vår lokala bildmodell (Z-Image Turbo i ComfyUI, 127.0.0.1:8188).
// Carl 2026-12-12: «be ai om hjälp om du behöver designa konsoller … alltså våra lokala ai-modeller».
// Bakgrund: App Review 2.3.10 – konsolerna får inte likna riktiga maskiner. Prompterna nämner därför inga märken,
// bara epok, typ och en egen formidé. Bilderna är skisser att bygga 3D-formerna och pixelbilderna efter.
//   node tools/konsol-design/koncept.mjs [id …] [--n 3]   → tools/out/koncept/<id>-<k>.png
// Grafikkortet delas: låset D:\GamesProjects\_lock\heavy.lock tas per konsol (ai-ljud/DELA-GRAFIKKORTET.md).
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { execFileSync } from 'child_process';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const UT = path.join(ROOT, 'tools', 'out', 'koncept');
const HOST = 'http://127.0.0.1:8188';
const LOCK = 'D:/GamesProjects/_lock/heavy.lock';
const args = process.argv.slice(2);
const N = args.includes('--n') ? +args[args.indexOf('--n') + 1] : 3;
const valda = args.filter((a, i) => !a.startsWith('--') && args[i - 1] !== '--n');

const STIL = 'original fictional video game console industrial design concept, studio product photo, three-quarter view, '
  + 'soft rim light, dark navy background, clean, high detail, no logos, no brand names, no text, unique shape never seen before';
const K = {
  ataro: '1977 home video game console, low silver aluminium box with a warm walnut wood strip only along the sides, big round chrome dials, top cartridge slot, separate paddle controller with a large knob',
  hemdator: '1982 home computer for games, cream keyboard built into a sloped wedge case with rounded front corners, orange function keys, separate stubby joystick',
  koleko: '1982 home console, matte black slab with two recessed wells holding keypad controllers, silver accent strip, cartridge on top',
  lada: '1985 home console, light grey box with a front flip-up door for the game cartridge, teal accents, chunky controller with a d-pad and two teal buttons',
  mastersystem: '1987 home console, angular black wedge with red accent lines, faceted top, cartridge slot, rounded controller',
  megadrive: '1988 16-bit console, dark charcoal console with a large round raised disc on top, glossy ring, cartridge slot in front, three-button curved controller',
  ficka: '1989 handheld game console, landscape oriented rounded slate grey body, small green monochrome screen in the middle, d-pad left, two round orange buttons right',
  snes: '1990 home console, soft rounded edges, warm beige and burgundy two tone, cartridge slot, controller with colored round buttons in a row',
  skiva: '1994 CD-ROM home console, dark blue box with a round top lid for the CD, chunky grips controller with four colored dot buttons',
  saturnus: '1994 CD home console, graphite grey with an oval CD lid on top, chrome trim, oval shaped controller',
  n64: '1996 3D console, bold yellow and grey rounded console, cartridge slot on top, controller with two grips and a central analog stick',
  gbc: '1998 handheld, translucent tangerine plastic showing circuit board inside, color screen, vertical layout with round buttons',
  dromcast: '1998 small white rounded square console with a pastel teal circular lid, compact, cute, CD drive',
  torn00: '2000 DVD console standing vertically, dark gunmetal tower with horizontal light grooves and a slim amber light',
  xlada: '2001 large bulky console, dark olive metal box with a hexagonal glowing amber gem on top, DVD tray in front',
  gamekub: '2001 compact console, small rounded box with a fold-out carry strap handle, plum purple and silver, mini disc lid',
  ds: '2004 handheld with two screens, clamshell, the lower screen is a touch screen, matte coral red, stylus',
  x360: '2005 console with a gently curved inward front panel and a glowing ring light around the power button, pearl white and grey',
  smal: '2006 slim white standing console, very thin, with a soft cyan disc slot glow, motion controller wand with a strap',
  ps3: '2006 piano black glossy console with a rounded curved top like a wave, silver strip, slot loading disc',
  viu: '2012 console whose controller has its own big built-in screen tablet with grips, glossy black base station',
  ps4: '2013 console as a slanted parallelogram slab, matte and glossy halves, a thin light strip groove across the top',
  xladaett: '2013 long flat black media console, low and wide like a video recorder, subtle white light',
  hybrid: '2017 hybrid handheld tablet console with detachable side controllers, mint green and graphite, kickstand',
  kvest: '2019 VR headset, smooth white visor with soft fabric strap and two ring-shaped motion controllers',
  torn20: '2020 next generation console, sculpted pale grey shell with flowing fins and a dark core, soft orange light',
  seriex: '2020 tall monolith console, matte black tower with a vented top that glows soft teal',
  angdack: '2022 wide handheld gaming PC, chunky grips, two analog sticks and two touchpads below them, matte dark blue',
  svitsch2: '2025 larger hybrid tablet console with magnetic detachable controllers, deep indigo with lilac accents',
  nasta: '2026 future console, low wedge shape with a purple light line, minimal, premium materials',
};

const lever = (pid) => { try { return execFileSync('tasklist', ['/FI', `PID eq ${pid}`, '/NH'], { encoding: 'utf8' }).includes(String(pid)); } catch { return true; } };
async function lasa(label) {
  for (let w = 0; ; w++) {
    try { fs.writeFileSync(LOCK, JSON.stringify({ pid: process.pid, label, t: Date.now() / 1000 }), { flag: 'wx' }); return; } catch { /* upptaget */ }
    if (w % 100 === 0) { try { const i = JSON.parse(fs.readFileSync(LOCK, 'utf8')); if (Date.now() / 1000 - i.t > 3 * 3600 || !lever(i.pid)) { fs.rmSync(LOCK, { force: true }); continue; } if (w % 3000 === 0) console.log('väntar på låset:', i.label); } catch { /* raderas just nu */ } }
    await new Promise((r) => setTimeout(r, 100));
  }
}
const slapp = () => { try { if (JSON.parse(fs.readFileSync(LOCK, 'utf8')).pid === process.pid) fs.rmSync(LOCK); } catch { /* ok */ } };
const fri = async () => { try { await fetch(HOST + '/free', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ unload_models: true, free_memory: true }) }); } catch { /* ok */ } };

function graf(prompt, seed, namn) {
  const g = {};
  g['1'] = { class_type: 'UNETLoader', inputs: { unet_name: 'z_image_turbo_bf16.safetensors', weight_dtype: 'default' } };
  g['3'] = { class_type: 'ModelSamplingAuraFlow', inputs: { model: ['1', 0], shift: 3 } };
  g['4'] = { class_type: 'CLIPLoader', inputs: { clip_name: 'qwen_3_4b.safetensors', type: 'lumina2', device: 'default' } };
  g['5'] = { class_type: 'VAELoader', inputs: { vae_name: 'ae.safetensors' } };
  g['6'] = { class_type: 'CLIPTextEncode', inputs: { clip: ['4', 0], text: prompt } };
  g['7'] = { class_type: 'ConditioningZeroOut', inputs: { conditioning: ['6', 0] } };
  g['8'] = { class_type: 'EmptySD3LatentImage', inputs: { width: 1024, height: 768, batch_size: 1 } };
  g['9'] = { class_type: 'KSampler', inputs: { model: ['3', 0], positive: ['6', 0], negative: ['7', 0], latent_image: ['8', 0], seed, steps: 8, cfg: 1, sampler_name: 'res_multistep', scheduler: 'simple', denoise: 1 } };
  g['10'] = { class_type: 'VAEDecode', inputs: { samples: ['9', 0], vae: ['5', 0] } };
  g['11'] = { class_type: 'SaveImage', inputs: { images: ['10', 0], filename_prefix: 'konsoller/' + namn } };
  return g;
}
async function bild(prompt, seed, namn) {
  const j = await (await fetch(HOST + '/prompt', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ prompt: graf(prompt, seed, namn), client_id: 'konsoller' }) })).json();
  if (!j.prompt_id) throw new Error('ComfyUI: ' + JSON.stringify(j).slice(0, 800));
  for (let i = 0; i < 900; i++) {
    await new Promise((r) => setTimeout(r, 700));
    const h = (await (await fetch(HOST + '/history/' + j.prompt_id)).json())[j.prompt_id];
    if (!h) continue;
    if (h.status?.status_str === 'error') throw new Error('körfel: ' + JSON.stringify(h.status.messages).slice(0, 800));
    const im = Object.values(h.outputs).flatMap((o) => o.images || [])[0];
    const buf = Buffer.from(await (await fetch(`${HOST}/view?filename=${encodeURIComponent(im.filename)}&subfolder=${encodeURIComponent(im.subfolder || '')}&type=${im.type}`)).arrayBuffer());
    fs.writeFileSync(path.join(UT, namn + '.png'), buf); return;
  }
  throw new Error('timeout');
}

fs.mkdirSync(UT, { recursive: true });
for (let i = 0; ; i++) {   // ComfyUI kan hålla på att starta
  try { if ((await fetch(HOST + '/system_stats')).ok) break; } catch { /* inte uppe än */ }
  if (i > 600) throw new Error('ComfyUI svarar inte på ' + HOST);
  await new Promise((r) => setTimeout(r, 3000));
}
const ids = valda.length ? valda : Object.keys(K);
for (const id of ids) {
  const fattas = [...Array(N).keys()].map((k) => k + 1).filter((k) => !fs.existsSync(path.join(UT, `${id}-${k}.png`)));
  if (!fattas.length) continue;
  await lasa(`console empire konsolkoncept ${id} (z-image)`);
  try {
    for (const k of fattas) { const t0 = Date.now(); await bild(`${K[id]}. ${STIL}`, 1000 + k * 7919 + id.length * 31, `${id}-${k}`); console.log('ok', id, k, ((Date.now() - t0) / 1000).toFixed(1) + ' s'); }
  } finally { await fri(); slapp(); }
  await new Promise((r) => setTimeout(r, 5000));   // ge den som väntar en chans (DELA-GRAFIKKORTET.md)
}
console.log('KLART');
