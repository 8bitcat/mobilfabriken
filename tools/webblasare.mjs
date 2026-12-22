// Provens webbläsare: ritar 3D med grafikkortet (swiftshader åt upp alla kärnor) och avslutar den egna processen direkt
// när provet är klart – att stänga den snällt tog 45 s och fick stegen att falla på tidsgränsen.
//   const b = await starta(chromium, ['--extra-flagga']);   … samma objekt som chromium.launch(), b.close() är snabb
import { spawnSync } from 'node:child_process';
export async function starta(chromium, extra = []) {
  const s = await chromium.launchServer({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', ...extra] });
  const b = await chromium.connect(s.wsEndpoint()), pid = s.process().pid;
  b.close = async () => { if (process.platform === 'win32') spawnSync('taskkill', ['/PID', String(pid), '/T', '/F'], { stdio: 'ignore' }); else await s.kill(); };
  return b;
}
