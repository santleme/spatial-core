# Webpack consumer — open investigation

`./build-consumer.sh` currently fails with webpack resolving `../../src/index.ts`
(the monorepo source) instead of the installed `node_modules/@nevergear/spatial-core/dist/index.js`,
then failing on extensionless internal imports under strict ESM.

Facts established:
- The installed package is correctly extracted (not a symlink); it contains only dist/, LICENSE, README, VISIONS, package.json.
- The vite consumer passes — but it must be audited for the same misresolution, since vite
  compiles TS + extensionless imports natively and would pass silently even if it resolved src/.
- The error paths in webpack output are relative to the consumer dir: `../../src` = the repo's own src/.

Next steps: trace resolution with `npx webpack build --profile --json` or enhanced-resolve logging;
check whether the `types` condition in the exports map or a missing `default` condition sends webpack
down the wrong path; verify which artifact vite actually bundles (inspect its output for markers only
present in dist, e.g. the hashed worker filenames as string literals).

## Additional facts (second pass)

- `dist/index.js` is fully self-contained: zero static import statements escape the file;
  the only external references are the two hashed worker asset URLs. Nothing reaches `../src`.
- The vite consumer provably bundled the REAL dist artifact: its output contains the content-hashed
  worker filenames (`udmKMCV1`, `Cxz6d9DY`) that exist only in the built dist/index.js, never in src/.
  So vite consumption is confirmed genuine.
- The installed package in the webpack consumer is NOT a symlink (readlink fails), dist/index.js
  exists inside it, and the exports map is correct.
- Yet webpack 5.113 reported errors in `../../src/index.ts` — impossible through the installed
  package, since the tarball does not even contain src/. Suspicion: webpack resolved the bare
  specifier to the workspace source through some path outside node_modules (e.g. the consumer
  living inside the library's own repo tree — nested node_modules boundary confusion).
  Reproduce in a consumer OUTSIDE the repo directory tree to isolate: if it passes, the fix is
  documentation (consumers never live inside the library repo); if it fails, it is a real
  packaging bug in the exports map.
