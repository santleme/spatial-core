# spatial-core

**Hand interaction and pose data for spatial applications on the web.**

spatial-core is an open-source foundation for spatial interaction on the web: the layer between
raw pose-estimation models (which are commoditized) and your application (which is your problem).
It exists because webcam-controlled games, exergames, installations, and accessibility tools
commonly rebuild this layer independently, with inconsistent behavior and little reproducible measurement.

**Status: early.** The hand-input engine was extracted from a production sports game. This
repository has deterministic tests, but it does not yet include real-camera recordings or
published benchmark reports. Pose providers deliver landmarks; full-body interaction detectors
remain on the roadmap. Worker packaging is checked through Node, Vite, Webpack, and no-bundler
tarball consumers.

## What is in the box

- **Perception providers** — warm MediaPipe Pose/Hand workers, one frame in flight as the
  backpressure mechanism, and a per-session GPU→CPU latency probe. It measures warmed inference
  frames and falls back when their median exceeds the local budget. Cross-device performance
  measurements have not been published. You supply versioned WASM/model URLs; video never leaves
  the device.
- **Interaction intents** — one-euro filtering, pinch clutch with hysteresis, rotational flick,
  bimanual separation, pointer/grab/tracking signals. The difference between a demo and a product.
- **Few-shot custom gestures, fully on-device** — temporal DTW recognition with a trained null
  class that rejects idle and random motion, static pose prototypes, and a recorder. No cloud,
  no training infrastructure, no deep learning required.
- **Recording and deterministic replay** — a versioned pose-recording format and a replay
  provider that needs neither camera nor MediaPipe. Applications can wrap collected snapshots
  with `createPoseRecording`; this repository does not yet include a camera-capture harness or
  real-camera replay fixtures.

## What we believe

A foundation is not the biggest artifact — it is the artifact that occupies a real vacuum with
a plug-in core, tooling that makes experimenting easy, and **published evidence**. This repository
currently provides deterministic synthetic tests and pose replay primitives; real-camera
validation data and cross-device performance reports remain open work.

## Consumption model — poll, not push

Spatial input is polled, not pushed — the Gamepad API model, not the mouse/keyboard event model.
`HandInputEngine.update(frame)` ingests one observed hand frame inside your own loop and returns
the full state snapshot at that frame: cursor position, sync progress, pinch/fist/rotation/swipe
state, freeze reason. Discrete moments — click, completed back hold, swipe, tracking transitions —
accumulate in a per-frame queue you empty with `drainEvents()`. Your loop owns timing and retention:
the engine never calls back asynchronously, and a consumer rendering faster or slower than the
camera never misses a click.

The engine is the hand-input state machine extracted from the originating application:
presence-based synchronization, distance-adaptive active zone, freeze-on-gesture, pinch
confirmation and cooldown, closed-fist back gesture, rotational flick arbitration, and sideways
swipe. The original application used real-camera footage, but those recordings and their
evaluation methodology are not included here, so those results are not independently reproducible
from this repository.

**Boundary:** provider delivery (camera pumping, worker replies) is still callback-shaped at the
`HandClient`/`PoseClient` seam — that is where async reality lives. The universal input contract
above it is pull-based end to end.

## Layout

```
src/
  types.ts        canonical snapshots (owned types — not MediaPipe re-exports)
  filters/        signal filtering (one-euro)
  geometry/       skeletal feature extraction
  intent/         interaction intents (pinch, flick, bimanual, pointer)
  ml/             few-shot gesture recognition (DTW + prototypes, classical on purpose)
  providers/      browser tier: workers, clients, capture pump, replay, fallback probing
tests/            deterministic vitest suite — no camera, no DOM, no timing races
```

## Development

```bash
npm ci            # Node 24 (see .nvmrc)
npm test          # vitest run — deterministic suite
npm run lint      # biome
npm run typecheck # tsc --noEmit
npm run build     # vite lib build + type emission to dist/
```

## Roadmap

- **Phase 0 — consolidation** (done): extraction from the production game, public-contract audit,
  one hand-input API.
- **Phase 1 — publishable package**: Node import, Vite, Webpack, and no-bundler checks pass
  against the packed tarball. Prepare the first npm release.
- **Phase 2 — public evidence**: add camera-recording tooling, real-camera replay fixtures, and
  benchmark reports with input, device, percentiles, and dates.
- **Phase 3 — community**: docs site, contribution policy, vision document.
- **Phase 4 — full-body module**: effort/swing/punch detection ported as a separate module,
  after broader cross-person validation in the originating game.

## License

MIT — see [LICENSE](LICENSE). `@mediapipe/tasks-vision` is a peer dependency (Apache-2.0);
model files are served by the host application, never redistributed inside this package.
