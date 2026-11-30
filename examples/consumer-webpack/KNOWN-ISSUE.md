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
