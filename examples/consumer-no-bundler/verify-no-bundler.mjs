/**
 * No-bundler consumption: an importmap pointing at node_modules must resolve the package,
 * and the worker assets must be reachable relative to dist/index.js. This checks the static
 * contract a browser would rely on — no bundler rewrites anything in this consumption mode.
 */
import { existsSync, readFileSync } from 'node:fs';

const root = new URL('../..', import.meta.url).pathname;
const distIndex = readFileSync(`${root}/dist/index.js`, 'utf8');

// The import entry must be a plain relative-resolution ESM file with no bundler magic.
if (!distIndex.includes('export')) throw new Error('dist/index.js has no exports');

// Worker references must be relative URLs resolvable from dist/index.js — never absolute,
// never bare specifiers, since a browser importmap world has no resolver for those.
const refs = [...distIndex.matchAll(/new URL\(["']([^"']+)["']/g)].map((m) => m[1]).filter((r) => r.includes('worker'));
if (refs.length < 2) throw new Error('expected at least two worker asset references');
for (const ref of new Set(refs)) {
  if (ref.startsWith('/') || ref.includes('://')) throw new Error(`worker reference is not relative: ${ref}`);
  if (!existsSync(`${root}/dist/${ref}`)) throw new Error(`worker asset unreachable: ${ref}`);
}
console.log('consumer-no-bundler: PASS');
