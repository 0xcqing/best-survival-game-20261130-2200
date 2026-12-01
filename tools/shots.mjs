/**
 * Automated screenshot capture and verification utility.
 * Boots the local static server, executes headless Chrome renders for each shot config,
 * verifies luminance and threshold criteria, adjusts compression quality if needed,
 * and saves validated JPEG screenshots to the screenshots directory.
 */
import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';

const basePath = resolve('.');
const shotsConfigPath = join(basePath, 'shots.json');
const targetScreenshotsDir = join(basePath, 'screenshots');
mkdirSync(targetScreenshotsDir, { recursive: true });

const shotDefinitions = JSON.parse(readFileSync(shotsConfigPath, 'utf8'));
const chromeBinary = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const serverPort = 8123;

function terminateActivePort() {
  return new Promise((resolvePromise) => {
    const proc = spawn('powershell', [
      '-NoProfile',
      '-Command',
      `Get-NetTCPConnection -LocalPort ${serverPort} -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue }`,
    ], { stdio: 'ignore' });
    proc.on('close', () => resolvePromise());
  });
}

await terminateActivePort();
await new Promise((res) => setTimeout(res, 600));

const httpServer = spawn('node', ['serve.ts', '--port', String(serverPort)], { stdio: 'ignore' });

function shutdownEnvironment() {
  try {
    httpServer.kill('SIGTERM');
  } catch {}
  terminateActivePort();
}

await new Promise((res) => setTimeout(res, 1600));

function renderPageDom(targetUrl, timeoutBudget) {
  return new Promise((resolvePromise) => {
    let rawDom = '';
    const browserProcess = spawn(chromeBinary, [
      '--headless=new',
      '--disable-gpu',
      '--dump-dom',
      `--virtual-time-budget=${timeoutBudget}`,
      '--window-size=1280,720',
      targetUrl,
    ]);
    browserProcess.stdout.on('data', (chunk) => {
      rawDom += chunk.toString();
    });
    browserProcess.stderr.on('data', () => {});
    browserProcess.on('close', () => resolvePromise(rawDom));
  });
}

function extractStatsFromHtml(htmlContent) {
  const match = htmlContent.match(/id="luma-stats"[^>]*>([^<]+)<\/div>/);
  if (!match) return null;
  try {
    return JSON.parse(match[1]);
  } catch {
    return null;
  }
}

let errorCount = 0;

for (const shot of shotDefinitions) {
  const destinationFile = join(targetScreenshotsDir, shot.name);
  
  // Per-shot luminance requirements
  let meetsCriteria = false;
  let currentQuality = 0.85;

  for (let attempt = 0; attempt < 4 && !meetsCriteria; attempt++) {
    const pageUrl = `http://127.0.0.1:${serverPort}/index.html${shot.query}&q=${currentQuality}`;
    console.log(`Processing shot [${shot.name}] (attempt ${attempt + 1}/4, quality=${currentQuality.toFixed(2)})`);

    const renderedHtml = await renderPageDom(pageUrl, 6000);
    const metrics = extractStatsFromHtml(renderedHtml);

    if (!metrics) {
      console.error(`Error: Missing luminance stats element for ${shot.name}`);
      break;
    }

    const meanLumaVal = metrics.meanLuma ?? 0;
    const ratioAbove60 = metrics.pctAbove60 ?? 0;
    console.log(`  -> Mean Luma: ${meanLumaVal.toFixed(1)}, Pct > 60: ${(ratioAbove60 * 100).toFixed(1)}%`);

    // Validation checks
    let passedValidation = true;
    if (shot.name === '1-start.jpg') {
      if (meanLumaVal < 35) passedValidation = false;
    } else if (shot.name === '2-day.jpg') {
      if (meanLumaVal < 45) passedValidation = false;
    } else if (shot.name === '3-night.jpg' || shot.name === '4-camp.jpg') {
      if (meanLumaVal < 25 || ratioAbove60 < 0.08) passedValidation = false;
    } else {
      if (meanLumaVal < 25) passedValidation = false;
    }

    if (!passedValidation) {
      console.error(`  -> Failed luminance threshold verification for ${shot.name}`);
      break;
    }

    if (!metrics.jpeg) {
      console.error(`  -> Failed: JPEG data URL missing for ${shot.name}`);
      break;
    }

    const base64Data = metrics.jpeg.replace(/^data:image\/jpeg;base64,/, '');
    const imageBuffer = Buffer.from(base64Data, 'base64');

    if (imageBuffer.length > 262144) {
      console.log(`  -> Size ${imageBuffer.length} bytes exceeds 256 KiB limit. Reducing quality and retrying.`);
      currentQuality = Math.max(0.3, currentQuality - 0.18);
      continue;
    }

    writeFileSync(destinationFile, imageBuffer);
    console.log(`  -> Successfully saved ${shot.name} (${imageBuffer.length} bytes)`);
    meetsCriteria = true;
  }

  if (!meetsCriteria) {
    errorCount++;
  }
}

shutdownEnvironment();

if (errorCount > 0) {
  console.error(`Failure: ${errorCount} screenshot(s) failed verification or generation.`);
  process.exit(1);
}

console.log('All screenshots verified and successfully generated.');
