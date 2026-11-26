// Hearth & Ledger — hand-in program (Node 22, standard library only).
//
// The site lives in app/ next to this file: plain static files, no build
// step, no network at run time. This program copies app/ and screenshots/
// into the output directory and writes dossier.json there, using the
// vendored make.fun library — exactly what the gate rebuilds and compares
// byte for byte, so vendor/makefun-frontend.ts must stay untouched.
//
// Run it outside the grader with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// It must write identical bytes on every run (the grader runs it twice).

import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function handIn() {
  const appDir = join(repoRoot, 'app');
  const shotsDir = join(repoRoot, 'screenshots');
  if (!existsSync(join(appDir, 'index.html'))) throw new Error('app/index.html is missing — nothing to hand in');
  if (!existsSync(shotsDir)) throw new Error('screenshots/ is missing — the entry needs 3–4 screenshots');
  mkdirSync(outputDir, { recursive: true });
  // Start from an empty output so a stale file can never leak into a run.
  rmSync(join(outputDir, 'app'), { recursive: true, force: true });
  rmSync(join(outputDir, 'screenshots'), { recursive: true, force: true });
  cpSync(join(repoRoot, 'app'), join(outputDir, 'app'), { recursive: true });
  if (existsSync(join(repoRoot, 'screenshots'))) {
    cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
  }
  const dossier = buildDossier(outputDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  });
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  console.log(`Hearth & Ledger handed in to ${outputDir} (dossier ${dossier.length} bytes)`);
}

handIn();
