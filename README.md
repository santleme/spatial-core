# spatial-core

**Reliable hand and body input from a webcam, in the browser — with the evidence to prove it.**

spatial-core is an open-source foundation for spatial interaction on the web: the layer between
raw pose-estimation models (which are commoditized) and your application (which is your problem).
It exists because every webcam-controlled game, exergame, installation, and accessibility tool
currently rebuilds this layer by hand — badly, and without measurement.

**Status: early.** The core is extracted from a production body-controlled sports game and is
covered by deterministic tests, but the public API is still stabilizing and consumer-side
packaging (workers + WASM assets across bundlers) is being hardened against a real integration
matrix. Expect roadmapped features and honest gaps, in the spirit of the projects that inspired
this one. MIT-licensed, forever.

## What is in the box

- **Perception providers** — warm MediaPipe Pose/Hand workers, one frame in flight as the
  backpressure mechanism, and **latency-probed GPU→CPU fallback**: the GPU delegate never throws
  on software GL, it just runs 6–12× slower, so we measure real per-frame inference times and
  fall back when the median says so. You supply versioned WASM/model URLs; video never leaves
  the device.
- **Interaction intents** — one-euro filtering, pinch clutch with hysteresis, rotational flick,
  bimanual separation, pointer/grab/tracking signals. The difference between a demo and a product.
- **Few-shot custom gestures, fully on-device** — temporal DTW recognition with a trained null
  class that rejects idle and random motion, static pose prototypes, and a recorder. No cloud,
  no training infrastructure, no deep learning required.
- **Recording and deterministic replay** — a versioned pose-recording format and a replay
  provider that needs neither camera nor MediaPipe. This is the primitive that makes validation
  possible at all: record once on a real camera, replay forever in CI.

## What we believe

A foundation is not the biggest artifact — it is the artifact that occupies a real vacuum with
a plug-in core, tooling that makes experimenting easy, and **published evidence**. Detection
claims without negative controls, latency claims without percentiles, and "it works" demo videos
are the norm in this space. We intend to be the exception: every behavior shipped here carries
its measurement methodology, and the measurement tools ship with the package.

## Consumption model — design direction

Spatial input should be polled, not pushed — the Gamepad API model, not the mouse/keyboard event
model. Continuous state (pointer position, tracking health) is read as a snapshot inside your own
loop; discrete events (pinch click, flick, gesture) are drained from a per-frame queue. Your loop
owns timing; the library never calls back into you at moments you did not choose.

**Honest status:** the extracted implementation is still push-based internally (pose callbacks,
a pub/sub input bus). Reshaping the public contract into the poll model — state snapshot plus a
per-frame event queue — is the central task of Phase 0. This section is documented up front so
the design target is settled before the API freezes, not because it describes current behavior.

## Layout

```
src/
  types.ts        canonical snapshots (owned types — not MediaPipe re-exports)
  filters/        signal filtering (one-euro)
  geometry/       skeletal feature extraction
  intent/         interaction intents (pinch, flick, bimanual, pointer)
  ml/             few-shot gesture recognition (DTW + prototypes, classical on purpose)
  providers/      browser tier: workers, clients, capture pump, replay, fallback probing
  runtime/        spatial runtime and input event fan-out (see consumption model)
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

- **Phase 0 — consolidation** (current): extraction from the production game, public-contract
  audit, one hand-input API.
- **Phase 1 — publishable package**: showcase examples that double as packaging integration
  tests (Vite / webpack / no-bundler consumers), npm publication.
- **Phase 2 — public evidence**: recording + replay + benchmark harnesses published as package
  tooling, with reproducible latency and detection measurements.
- **Phase 3 — community**: docs site, contribution policy, vision document.
- **Phase 4 — full-body module**: effort/swing/punch detection ported as a separate module,
  after broader cross-person validation in the originating game.

## License

MIT — see [LICENSE](LICENSE). `@mediapipe/tasks-vision` is a peer dependency (Apache-2.0);
model files are served by the host application, never redistributed inside this package.
