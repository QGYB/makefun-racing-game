import { cpSync, lstatSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildDossier, DossierError, DOSSIER_MAX_BYTES, DOSSIER_MAX_IMAGES,
  GAME_PATH_MAX_BYTES, INDEX_HTML_MAX_BYTES, type DossierCaps,
} from './vendor/makefun-game.ts';

const source = fileURLToPath(new URL('.', import.meta.url));
const output = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(output, { recursive: true });
for (const directory of ['game', 'screenshots']) {
  cpSync(join(source, directory), join(output, directory), { recursive: true });
}
try {
  writeFileSync(join(output, 'dossier.json'), buildDossier(output, caps));
} catch (error) {
  if (!(error instanceof DossierError)) throw error;
  console.error(refusalReport(output, 'game', caps, error));
  process.exitCode = 1;
}

function dossierRefusals(dir: string, root: 'game' | 'app', limits: DossierCaps): string[] {
  const messages: string[] = [];
  const rootLimits = limits as unknown as Record<string, number | undefined>;
  const maxPath = rootLimits[root + '_path_max_bytes'] ?? GAME_PATH_MAX_BYTES;
  const maxFiles = rootLimits[root + '_max_files'] ?? Infinity;
  const maxBytes = rootLimits[root + '_max_bytes'] ?? Infinity;
  let entries = 0;
  let bytes = 0;

  function inspect(relative: string) {
    for (const name of readdirSync(join(dir, relative))) {
      const path = join(relative, name);
      const stat = lstatSync(join(dir, path));
      entries++;
      if (Buffer.byteLength(path.slice(root.length + 1)) > maxPath) messages.push(path + ' exceeds the path limit');
      if (stat.isDirectory()) inspect(path);
      else if (stat.isFile()) bytes += stat.size;
      else messages.push(path + ' is neither a regular file nor a directory');
    }
  }

  inspect(root);
  if (entries > maxFiles) messages.push(root + '/ has ' + entries + ' entries (limit ' + maxFiles + ')');
  if (bytes > maxBytes) messages.push(root + '/ holds ' + bytes + ' bytes (limit ' + maxBytes + ')');
  const index = lstatSync(join(dir, root, 'index.html'), { throwIfNoEntry: false });
  if (!index?.isFile()) messages.push(root + '/index.html is missing or is not a regular file');
  else if (index.size > INDEX_HTML_MAX_BYTES) messages.push(root + '/index.html exceeds the HTML size limit');

  const png = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const jpeg = Buffer.from([255, 216, 255]);
  const shotDir = join(dir, 'screenshots');
  const shots = readdirSync(shotDir, { withFileTypes: true })
    .filter(entry => entry.isFile() && !entry.name.startsWith('.'));
  const shotLimit = Math.min(limits.screenshots?.max ?? Infinity, DOSSIER_MAX_IMAGES);
  const byteLimit = Math.min(limits.screenshots?.max_bytes ?? Infinity, DOSSIER_MAX_BYTES);
  if (!shots.length || shots.length > shotLimit) messages.push('screenshots/ holds ' + shots.length + ' images');
  for (const shot of shots) {
    const path = join(shotDir, shot.name);
    if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(shot.name)) messages.push(shot.name + ' has an invalid name');
    const size = lstatSync(path).size;
    if (size > byteLimit) {
      messages.push(shot.name + ' is ' + size + ' bytes (limit ' + byteLimit + ')');
      continue;
    }
    const data = readFileSync(path);
    if (!data.subarray(0, 8).equals(png) && !data.subarray(0, 3).equals(jpeg)) {
      messages.push(shot.name + ' is neither a PNG nor a JPEG');
    }
  }
  return messages;
}

function refusalReport(dir: string, root: 'game' | 'app', limits: DossierCaps, error: Error): string {
  const report = ['main.ts: no dossier.json written: ' + error.message];
  try {
    report.push(...dossierRefusals(dir, root, limits).map(message => '  ' + message));
  } catch (diagnosticError) {
    report.push('  Could not inspect the output: ' + String(diagnosticError));
  }
  return report.join('\n');
}
