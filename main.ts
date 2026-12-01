/**
 * Entrypoint for packaging and dossier generation on make.fun.
 * Prepares the output directory, copies game assets and screenshots,
 * and compiles the game dossier using make.fun vendor utilities.
 */
import { cpSync, existsSync, mkdirSync, writeFileSync, readdirSync, lstatSync, openSync, readSync, closeSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, GAME_PATH_MAX_BYTES, INDEX_HTML_MAX_BYTES, type DossierCaps } from './vendor/makefun-game.ts';

const rootDir = fileURLToPath(new URL('.', import.meta.url));
const targetDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Setup output directories and populate assets
mkdirSync(targetDir, { recursive: true });
cpSync(join(rootDir, 'game'), join(targetDir, 'game'), { recursive: true });
mkdirSync(join(targetDir, 'screenshots'), { recursive: true });
if (existsSync(join(rootDir, 'screenshots'))) {
  cpSync(join(rootDir, 'screenshots'), join(targetDir, 'screenshots'), { recursive: true });
}

const dossierCaps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossierBytes = buildDossier(targetDir, dossierCaps);
  writeFileSync(join(targetDir, 'dossier.json'), dossierBytes);
} catch (error) {
  if (!(error instanceof DossierError)) {
    throw error;
  }
  console.error(formatRefusal(targetDir, dossierCaps, error));
  process.exitCode = 1;
}

function analyzeFailures(baseDir: string, caps: DossierCaps): string[] {
  const issues: string[] = [];
  const fmtNum = (n: number): string => n.toLocaleString('en-US');
  const maxFiles = caps.game_max_files ?? Infinity;
  const maxBytes = caps.game_max_bytes ?? Infinity;
  const maxPath = caps.game_path_max_bytes ?? GAME_PATH_MAX_BYTES;

  const checkDir = join(baseDir, 'game');
  if (!existsSync(checkDir) || !lstatSync(checkDir).isDirectory()) {
    issues.push('dossier: game/ is missing or not a directory');
    return issues;
  }

  const fileList: { path: string; bytes: number }[] = [];
  const dirList: string[] = [];
  const longPathList: string[] = [];
  const topLevelCounts = new Map<string, number>();
  let totalEntries = 0;

  const traversalStack = [''];
  while (traversalStack.length > 0) {
    const currentRel = traversalStack.pop()!;
    const absPath = currentRel === '' ? checkDir : join(checkDir, currentRel);
    let entries;
    try {
      entries = readdirSync(absPath, { withFileTypes: true });
    } catch {
      issues.push(`dossier: game/${currentRel} cannot be read`);
      continue;
    }

    for (const entry of entries) {
      const relPath = currentRel === '' ? entry.name : `${currentRel}/${entry.name}`;
      const pathByteLen = Buffer.byteLength(relPath, 'utf8');
      if (pathByteLen > maxPath) {
        longPathList.push(`dossier cap: game/${relPath} path length ${fmtNum(pathByteLen)} exceeds max ${fmtNum(maxPath)}`);
      }
      totalEntries++;
      const topSegment = relPath.split('/')[0]!;
      const stat = lstatSync(join(checkDir, relPath));
      if (stat.isDirectory()) {
        dirList.push(relPath);
        traversalStack.push(relPath);
      } else if (stat.isFile()) {
        fileList.push({ path: relPath, bytes: stat.size });
      } else {
        issues.push(`dossier: game/${relPath} is not a plain file or directory`);
      }
      if (currentRel !== '') {
        topLevelCounts.set(topSegment, (topLevelCounts.get(topSegment) ?? 0) + 1);
      }
    }
  }

  issues.push(...longPathList.slice(0, 5));
  if (totalEntries > maxFiles) {
    issues.push(`dossier cap: game/ has ${fmtNum(totalEntries)} entries (max ${fmtNum(maxFiles)})`);
  }
  const sumBytes = fileList.reduce((acc, f) => acc + f.bytes, 0);
  if (sumBytes > maxBytes) {
    issues.push(`dossier cap: game/ files total ${fmtNum(sumBytes)} bytes (max ${fmtNum(maxBytes)})`);
  }

  const indexEntry = fileList.find((f) => f.path === 'index.html');
  if (dirList.includes('index.html')) {
    issues.push('dossier: game/index.html is a directory');
  } else if (!indexEntry) {
    issues.push('dossier: game/index.html is missing');
  } else if (indexEntry.bytes > INDEX_HTML_MAX_BYTES) {
    issues.push(`dossier cap: game/index.html size ${fmtNum(indexEntry.bytes)} bytes exceeds max ${fmtNum(INDEX_HTML_MAX_BYTES)}`);
  }

  const shotsDirectory = join(baseDir, 'screenshots');
  const allowedMaxShots = Math.min(caps.screenshots?.max ?? 8, 8);
  const allowedMaxShotBytes = Math.min(caps.screenshots?.max_bytes ?? 4 * 1024 * 1024, 4 * 1024 * 1024);

  if (!existsSync(shotsDirectory) || !lstatSync(shotsDirectory).isDirectory()) {
    issues.push('dossier: screenshots/ is missing or not a directory');
  } else {
    const shotFiles = readdirSync(shotsDirectory, { withFileTypes: true })
      .filter((e) => e.isFile() && !e.name.startsWith('.'))
      .map((e) => e.name)
      .sort();
    if (shotFiles.length === 0) {
      issues.push('dossier: screenshots/ holds no images');
    }
    if (shotFiles.length > allowedMaxShots) {
      issues.push(`dossier cap: screenshots/ has ${shotFiles.length} files (max ${allowedMaxShots})`);
    }

    const pngHeader = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    for (const name of shotFiles) {
      const shotFilePath = join(shotsDirectory, name);
      const size = lstatSync(shotFilePath).size;
      if (size > allowedMaxShotBytes) {
        issues.push(`dossier cap: screenshots/${name} is ${fmtNum(size)} bytes (max ${fmtNum(allowedMaxShotBytes)})`);
      }
      const headerBuf = Buffer.alloc(8);
      const fd = openSync(shotFilePath, 'r');
      try {
        readSync(fd, headerBuf, 0, 8, 0);
      } finally {
        closeSync(fd);
      }
      const isPng = headerBuf.equals(pngHeader);
      const isJpg = headerBuf[0] === 0xff && headerBuf[1] === 0xd8 && headerBuf[2] === 0xff;
      if (!isPng && !isJpg) {
        issues.push(`dossier: screenshots/${name} is neither PNG nor JPEG`);
      }
    }
  }

  return issues;
}

function formatRefusal(baseDir: string, caps: DossierCaps, err: Error): string {
  let reasons: string[] = [];
  try {
    reasons = analyzeFailures(baseDir, caps);
  } catch {}
  if (reasons.length === 0) {
    return `main.ts: dossier generation failed: ${err.message}`;
  }
  return [
    `main.ts: dossier generation refused (${reasons.length} reason${reasons.length === 1 ? '' : 's'}):`,
    ...reasons.map((r) => `  ${r}`),
    `(Error context: ${err.message})`,
  ].join('\n');
}
