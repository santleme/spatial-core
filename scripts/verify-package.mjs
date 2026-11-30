/**
 * Packs the package, installs the tarball into a scratch project, and verifies the exact
 * integration surface consumers depend on: universal imports resolve in Node, the worker
 * assets exist inside the installed package at the paths the clients construct, and the
 * peer dependency contract is declared. Run after `npm run build`.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const run = (command, args, cwd) => execFileSync(command, args, { cwd, encoding: 'utf8' }).trim();
const fail = (message) => {
  console.error(`verify-package: FAIL — ${message}`);
  process.exit(1);
};

if (!existsSync('dist/index.js')) fail('dist/index.js is missing — run npm run build first');

const scratch = mkdtempSync(join(tmpdir(), 'spatial-core-consumer-'));
try {
  const packOutput = run('npm', ['pack', '--json', '--pack-destination', scratch]);
  const tarballPath = join(scratch, JSON.parse(packOutput)[0].filename);
  console.log(`verify-package: packed ${tarballPath}`);

  writeFileSync(join(scratch, 'package.json'), JSON.stringify({ name: 'consumer-check', type: 'module' }));
  run('npm', ['install', '--no-save', '--ignore-scripts', tarballPath], scratch);

  const root = join(scratch, 'node_modules', '@nevergear', 'spatial-core');

  // Universal tier must import in Node with no browser globals.
  writeFileSync(
    join(scratch, 'check.mjs'),
    `import { HandInputEngine, OneEuroFilter, DtwGestureRecognizer } from '@nevergear/spatial-core';
     const engine = new HandInputEngine();
     if (typeof engine.update !== 'function' || typeof engine.drainEvents !== 'function') process.exit(1);
     console.log('universal-import-ok');`,
  );
  const imported = run('node', ['check.mjs'], scratch);
  if (!imported.includes('universal-import-ok')) fail('universal tier did not import in Node');

  // Every worker asset the clients construct must ship inside dist at the referenced path.
  const distIndex = readFileSync(join(root, 'dist', 'index.js'), 'utf8');
  const assetRefs = [...distIndex.matchAll(/new URL\(["'](assets\/[^"']+)["']/g)].map((match) => match[1]);
  if (assetRefs.length === 0) fail('no worker asset references found in dist/index.js');
  for (const asset of new Set(assetRefs)) {
    if (!existsSync(join(root, 'dist', asset))) fail(`worker asset missing from package: ${asset}`);
    console.log(`verify-package: worker asset present — ${asset}`);
  }

  // The peer contract must exist so consumers install the inference runtime themselves.
  const manifest = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
  if (!manifest.peerDependencies?.['@mediapipe/tasks-vision']) fail('peer dependency on @mediapipe/tasks-vision missing');
  if (!manifest.exports?.['.']?.import) fail('exports map missing the import entry');

  console.log('verify-package: PASS');
} finally {
  rmSync(scratch, { recursive: true, force: true });
}
