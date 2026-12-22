// Balansrundan (22 dec 2026, Carls regler i balansagenten/mal.json): HÖGST ETT erbjudande som visar sig självt per spelpass,
// i ordningen startpaket → permanent (Supporter) → förbrukning (investerare, forskningspaket, studiokontakt).
// Det gäller bara rutor som kommer av sig själva. Butiken, guldplussen och rutan när man själv försöker köpa något utan
// råd (brist 'pengar'/'fp') fungerar som förut. Ett nytt pass = appen startas, eller har varit undanlagd i 30 minuter.
import { startKanVisas, startVisad, arSupporter } from './kop.js';
import { butikSyns } from './butikslank.js';

const KEY = 'mobilfabriken.erbjudande', PASS_MS = 30 * 60e3;   // { fart: true } = Supporter-rutan har visats på den här enheten
let visat = false, borta = 0;
const fartVisad = () => { try { return !!JSON.parse(localStorage.getItem(KEY) || '{}')?.fart; } catch { return false; } };
if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { if (document.hidden) borta = Date.now(); else if (borta && Date.now() - borta > PASS_MS) visat = false; });

export const nyttPass = () => { visat = false; };   // (testerna)
export const forbrukningFar = () => !visat && !startKanVisas() && (arSupporter() || fartVisad());
// får rutan visas nu? 'fart' = Supporter, 'manad'/'show'/'lan'/'studio' = förbrukningsköp. Svarar true och räknar passet som använt.
export function taErbjudande(vad) {
  if (vad === 'fart' ? visat : !forbrukningFar()) return false;
  visat = true;
  if (vad === 'fart') { try { localStorage.setItem(KEY, JSON.stringify({ fart: true })); } catch { /* fullt */ } }
  return true;
}
// tillbaka från showen (scener/show.js): nästa erbjudande i ordningen, om passet inte redan har haft ett
export function erbjudEfterShow(G) {
  if (!butikSyns() || visat) return;
  if (startKanVisas()) { visat = true; startVisad(); G.ko.push({ typ: 'startpaket', dag: G.dag, ljud: 'butik' }); return; }
  if (!arSupporter() && !fartVisad()) { G.ko.push({ typ: 'brist', vad: 'fart', dag: G.dag }); return; }
  if (G.flaggor.erbjudFp) return;
  G.flaggor.erbjudFp = true; G.ko.push({ typ: 'brist', vad: 'show', dag: G.dag });
}
