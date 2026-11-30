#!/usr/bin/env bash
# Builds this consumer against the packed tarball of spatial-core — the worker-resolution
# contract test: if vite cannot resolve the worker assets inside node_modules, this fails.
set -euo pipefail
cd "$(dirname "$0")"
cd ../.. && npm run build >/dev/null && TARBALL=$(npm pack --json | python3 -c "import json,sys; print(json.load(sys.stdin)[0]['filename'])") && mv "$TARBALL" examples/consumer-vite/ && cd examples/consumer-vite
rm -rf node_modules dist
npm install --no-save --ignore-scripts "./$TARBALL" vite@8.3.8 typescript@7.0.2 @mediapipe/tasks-vision@1.2.3 >/dev/null
npx vite build
pose_assets=(dist/assets/pose.worker*.js)
hand_assets=(dist/assets/hand.worker*.js)
if [[ ! -e ${pose_assets[0]:-} || ! -e ${hand_assets[0]:-} ]]; then
  echo "consumer-vite: FAIL — missing pose or hand worker asset" >&2
  exit 1
fi
if ! grep -q "pose.worker" dist/assets/*.js || ! grep -q "hand.worker" dist/assets/*.js; then
  echo "consumer-vite: FAIL — bundle does not reference both workers" >&2
  exit 1
fi
echo "consumer-vite: PASS"
rm -f "$TARBALL"
