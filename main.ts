// Hands in "The Keeper of Gullmere Light", a point and click adventure in plain static files.
// It copies game/ and screenshots/ from beside this file into the output directory (/output in
// the grader, MAKEFUN_OUTPUT_DIR anywhere else) and writes dossier.json with the vendored make.fun
// library, byte for byte as the gate rebuilds it.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Play it locally with `node serve.ts`, then open http://localhost:8080.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { lstatSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps: more than 4 screenshots or one over 256 KiB, more than 993 entries or
// 48 MiB under game/, or a path over 1000 bytes, and the entry is refused.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

/** Copy the game and its screenshots into the output directory. */
function copyEntry(): void {
  mkdirSync(out, { recursive: true });
  cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
  mkdirSync(join(out, 'screenshots'), { recursive: true });
  if (existsSync(join(here, 'screenshots'))) {
    cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
  }
}

/** Plain-words checks run only when buildDossier refuses, so the reason is easy to find. */
function explainRefusal(): string[] {
  const notes: string[] = [];
  const shots = join(out, 'screenshots');
  const names = existsSync(shots) ? readdirSync(shots).filter((n) => !n.startsWith('.')) : [];
  if (names.length < 3 || names.length > 4) notes.push(`screenshots/ holds ${names.length} images (needs 3 or 4)`);
  for (const name of names) {
    const bytes = lstatSync(join(shots, name)).size;
    if (bytes > 262144) notes.push(`screenshots/${name} is ${bytes} bytes (max 262144)`);
  }
  if (!existsSync(join(out, 'game', 'index.html'))) notes.push('game/index.html is missing');
  return notes;
}

copyEntry();
try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log(`dossier.json written to ${join(out, 'dossier.json')}`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  for (const note of explainRefusal()) console.error(`  ${note}`);
  process.exitCode = 1;
}
