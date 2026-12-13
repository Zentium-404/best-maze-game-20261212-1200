/**
 * Package Gloam Cartographer's lantern-lit maze expedition for make.fun.
 * The playable static files and four expedition images travel together;
 * the vendored dossier builder describes the submission within the bounty caps.
 * MAKEFUN_OUTPUT_DIR selects a local destination instead of the default /output.
 */
import * as filesystem from 'node:fs';
import * as paths from 'node:path';
import { fileURLToPath as localPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const submissionLimits: DossierCaps = {
  game_path_max_bytes: 1000,
  game_max_bytes: 50331648,
  game_max_files: 993,
  screenshots: { max_bytes: 262144, max: 4 },
  text_max_bytes: 163840,
};

function packageExpedition(): void {
  const repository = localPath(new URL('.', import.meta.url));
  const destination = paths.resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');
  const payloadFolders = ['game', 'screenshots'];

  // Check both inputs before creating an incomplete submission.
  for (const folder of payloadFolders) {
    const source = paths.join(repository, folder);
    let directoryPresent = false;
    try {
      directoryPresent = filesystem.statSync(source).isDirectory();
    } catch (failure) {
      if ((failure as NodeJS.ErrnoException).code !== 'ENOENT') throw failure;
    }
    if (!directoryPresent) throw new Error(`Required ${folder}/ directory is missing or is not a directory: ${source}`);
  }

  filesystem.mkdirSync(destination, { recursive: true });
  for (const folder of payloadFolders) {
    filesystem.cpSync(paths.join(repository, folder), paths.join(destination, folder), { recursive: true });
  }

  const dossierBytes = buildDossier(destination, submissionLimits);
  const dossierFile = paths.join(destination, 'dossier.json');
  filesystem.writeFileSync(dossierFile, dossierBytes);
  console.log(`Gloam Cartographer packaged in ${destination}: game/, screenshots/, dossier.json (${dossierBytes.byteLength} bytes).`);
}

try {
  packageExpedition();
} catch (failure) {
  const detail = failure instanceof Error ? failure.message : String(failure);
  const category = failure instanceof DossierError ? 'Submission rejected' : 'Packaging failed';
  console.error(`Gloam Cartographer — ${category}: ${detail}`);
  process.exitCode = 1;
}
