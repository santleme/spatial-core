#!/usr/bin/env bash
# Builds this consumer against the packed tarball — webpack resolves new URL(..., import.meta.url)
# natively since v5; if the worker assets do not survive node_modules consumption, this fails.
set -euo pipefail
cd "$(dirname "$0")"
cd ../.. && npm run build >/dev/null && TARBALL=$(npm pack --json | python3 -c "import json,sys; print(json.load(sys.stdin)[0]['filename'])") && mv "$TARBALL" examples/consumer-webpack/ && cd examples/consumer-webpack
rm -rf node_modules dist
npm install --no-save --ignore-scripts "./$TARBALL" webpack webpack-cli @mediapipe/tasks-vision >/dev/null
npx webpack build
# webpack emits the workers as async chunks/assets — they must exist in the output.
ls dist/ | grep -q "worker" && echo "consumer-webpack: PASS"
rm -f "$TARBALL"
