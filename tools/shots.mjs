import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';

const here = resolve('.');
const shotsJsonPath = join(here, 'shots.json');
const shotsList = JSON.parse(readFileSync(shotsJsonPath, 'utf8'));
const screenshotsDir = join(here, 'screenshots');

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const PORT = 8123;

function killPort() {
  return new Promise((resolve) => {
    const cp = spawn('powershell', [
      '-NoProfile', '-Command',
      `Get-NetTCPConnection -LocalPort ${PORT} -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue }`,
    ], { stdio: 'ignore' });
    cp.on('close', () => resolve());
  });
}

await killPort();
await new Promise((r) => setTimeout(r, 500));

const serverProcess = spawn('node', ['serve.ts', '--port', String(PORT)], { stdio: 'ignore' });

function cleanup() {
  try { serverProcess.kill('SIGTERM'); } catch {}
  killPort();
}

await new Promise((r) => setTimeout(r, 1500));

// One headless chrome run that dumps the DOM after the game renders; the hidden
// #luma-stats div carries luminance stats and (when fmt=jpg) the frame as a JPEG data URL.
function captureDom(url, budgetMs) {
  return new Promise((resolve) => {
    let output = '';
    const p = spawn(chromePath, [
      '--headless=new',
      '--disable-gpu',
      '--dump-dom',
      `--virtual-time-budget=${budgetMs}`,
      '--window-size=1280,720',
      url,
    ]);
    p.stdout.on('data', (c) => { output += c.toString(); });
    p.stderr.on('data', () => {});
    p.on('close', () => resolve(output));
  });
}

function parseStats(html) {
  const m = html.match(/id="luma-stats"[^>]*>([^<]+)<\/div>/);
  if (!m) return null;
  try { return JSON.parse(m[1]); } catch { return null; }
}

let failures = 0;

for (const shot of shotsList) {
  const outPath = join(screenshotsDir, shot.name);
  const thresholds = {
    '1-start.jpg': { minLuma: 35 },
    '2-day.jpg': { minLuma: 45 },
    '3-night.jpg': { minLuma: 25, minPct: 0.08 },
    '4-camp.jpg': { minLuma: 25, minPct: 0.08 },
  };
  const th = thresholds[shot.name] || { minLuma: 25 };

  let ok = false;
  let quality = 0.85;
  for (let attempt = 0; attempt < 4 && !ok; attempt++) {
    const url = `http://127.0.0.1:${PORT}/index.html${shot.query}&q=${quality}`;
    console.log(`Capturing ${shot.name} (attempt ${attempt + 1}, q=${quality})...`);
    const html = await captureDom(url, 6000);
    const stats = parseStats(html);
    if (!stats) {
      console.error(`No luma-stats found for ${shot.name}`);
      break;
    }
    console.log(`Stats for ${shot.name}: meanLuma=${stats.meanLuma?.toFixed?.(1)} pctAbove60=${((stats.pctAbove60 || 0) * 100).toFixed(1)}%`);

    if (stats.meanLuma < th.minLuma || (th.minPct !== undefined && (stats.pctAbove60 || 0) < th.minPct)) {
      console.error(`Luminance verification FAILED for ${shot.name}`);
      break;
    }
    if (!stats.jpeg) {
      console.error(`No jpeg data for ${shot.name} (fmt=jpg missing?)`);
      break;
    }

    const b64 = stats.jpeg.replace(/^data:image\/jpeg;base64,/, '');
    const bytes = Buffer.from(b64, 'base64');
    if (bytes.length > 262144) {
      console.log(`JPEG ${bytes.length} bytes over 256 KiB, lowering quality...`);
      quality = Math.max(0.3, quality - 0.18);
      continue;
    }
    writeFileSync(outPath, bytes);
    console.log(`Saved ${shot.name}: ${bytes.length} bytes`);
    ok = true;
  }
  if (!ok) failures++;
}

cleanup();
if (failures > 0) {
  console.error(`${failures} screenshot(s) failed`);
  process.exit(1);
}
console.log('Screenshots generation and luminance verification complete.');
