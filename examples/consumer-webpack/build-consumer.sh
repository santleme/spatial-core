#!/usr/bin/env bash
# Builds this consumer against the packed tarball — webpack resolves new URL(..., import.meta.url)
# natively since v5; if the worker assets do not survive node_modules consumption, this fails.
set -euo pipefail
cd "$(dirname "$0")"
cd ../.. && npm run build >/dev/null && TARBALL=$(npm pack --json --pack-destination examples/consumer-webpack | python3 -c "import json,sys; print(json.load(sys.stdin)[0]['filename'])") && cd examples/consumer-webpack
rm -rf node_modules dist stats.json
npm install --no-save --ignore-scripts "./$TARBALL" webpack@5.113.0 webpack-cli@7.3.1 @mediapipe/tasks-vision@1.2.3 >/dev/null
webpack_status=0
npx webpack build --json=stats.json || webpack_status=$?
node check-output.mjs
if [ "$webpack_status" -ne 0 ]; then exit "$webpack_status"; fi
rm -f "$TARBALL" stats.json
