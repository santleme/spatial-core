#!/usr/bin/env bash
# Builds this consumer against the packed tarball of spatial-core — the worker-resolution
# contract test: if vite cannot resolve the worker assets inside node_modules, this fails.
set -euo pipefail
cd "$(dirname "$0")"
cd ../.. && npm run build >/dev/null && TARBALL=$(npm pack --json | python3 -c "import json,sys; print(json.load(sys.stdin)[0]['filename'])") && mv "$TARBALL" examples/consumer-vite/ && cd examples/consumer-vite
rm -rf node_modules dist
npm install --no-save --ignore-scripts "./$TARBALL" vite typescript @mediapipe/tasks-vision >/dev/null
npx vite build
# The bundle must reference the worker assets, and vite must have resolved them into the output.
grep -q "pose.worker" dist/assets/*.js && ls dist/assets/ | grep -q "worker" && echo "consumer-vite: PASS"
rm -f "$TARBALL"
