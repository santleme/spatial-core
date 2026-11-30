# Visions

## The vision

**Spatial input should be reliable infrastructure on the web — as dependable as a mouse, as
measurable as a benchmark suite, and owned by no one.**

A webcam is the only sensor every computer already has. Pose estimation for it is a solved,
commoditized problem — MediaPipe and its peers deliver landmarks to any browser tab. And yet
nothing built on those landmarks behaves like infrastructure: every project re-implements the
same fragile layer of pointer smoothing, click detection, tracking-loss recovery, and calibration,
usually badly, always invisibly, and with no way to compare one implementation against another.

The missing layer is not perception. It is **semantics and evidence**:

1. **Interaction semantics** — pointer, clutch, flick, rotation, tracking loss, adaptive
   calibration, freeze-on-gesture. The difference between "the model returned landmarks" and
   "the user meant to click that button." This project treats that difference as the product.
2. **Evidence infrastructure** — versioned recordings, deterministic replay, benchmarks with
   negative controls. Input you cannot measure is input you cannot trust, and today nobody
   can measure any of it. Whoever defines how webcam input is validated defines the technology.

## What this project is

- **A foundation, not an application.** Spatial-core is the layer a game, a creative tool, a
  accessibility interface, or a robot teleop page is built *on*. It ships no game, no menu,
  no UI kit.
- **Two tiers, strictly separated.** A universal tier (types, filters, detectors, intents,
  few-shot recognition, recording/replay) that runs in Node or the browser with zero
  dependencies, and a provider tier (workers, camera pumping, inference delegates, latency
  fallback) that owns the browser-only reality. Everything worth validating lives in the tier
  where it can be validated deterministically.
- **Poll, not push.** Consumers read state snapshots and drain per-frame event queues inside
  their own loop — the Gamepad API model, not the mouse/keyboard event model. The library never
  calls back into application code at moments the application did not choose.
- **Derived from production use; public evidence still required.** The hand-input engine came from
  a state machine used in a real application with camera footage: presence-based synchronization,
  distance-adaptive active zones, freeze-on-gesture, pinch confirmation, fist back-hold, and
  rotational flick arbitration. The source recordings and evaluation method are not in this
  repository, so those results are not independently reproducible here.

## What this project is not

- **Not a pose estimator.** Inference is commoditized and owned by others. MediaPipe is the
  reference provider, behind package-owned types, because it is what exists — not because this
  project is married to it. If a better provider appears, it plugs into the same seam.
- **Not a hardware product.** No proprietary sensor, no NDA, no dongle. The commercial proof
  that this layer has value already exists — closed, hardware-locked, and unavailable to the
  web. This project exists so the open version exists.
- **Not deep learning.** Classical, interpretable ML on purpose — DTW with null-class rejection,
  prototype matching, few-shot recording. No training infrastructure, no GPU cluster, no model
  zoo. Where inference is needed, it is delegated to the provider tier.
- **Not a framework.** No React, no state management, no rendering. Adapters may exist one day
  as separate packages; the core stays headless so it can outlive every framework.

## How decisions are made

- **Every line earns its place.** Code is a liability that pays rent in behavior. Dead code,
  speculative abstraction, and defensive cruft are removed, not tolerated. This is a simplicity
  heuristic, not a line-count contest — clarity beats brevity.
- **Measured, not estimated.** Performance claims should carry measurements. Behavior claims carry
  tests. Validation claims carry replayable recordings. If a statement cannot be backed, it is
  written down as unknown, not as fact. The current repository still lacks published real-camera
  recordings and cross-device benchmark reports.
- **Deterministic or it did not happen.** Tests do not sleep, do not race, and do not depend on
  the machine they run on. Concurrency regressions are reproduced with controlled interleavings.
- **The small composed inside the large.** Small, single-purpose programs compose into the
  system; the system is never a monolith that grew past comprehension. When a seam makes
  ownership clearer, the seam wins over cleverness.

## Roadmap

- **Phase 0 — consolidation** *(done)*: one hand-input engine with poll-model consumption,
  removals of everything premature or superseded.
- **Phase 1 — npm publication**: the consumer matrix passes against the packed tarball (Node
  import, Vite, Webpack, and no-bundler). Prepare the first public release.
- **Phase 2 — public evidence**: recording format tooling, replay harnesses, benchmark suites
  with negative controls — published as part of the product, not as internal scaffolding.
- **Phase 3 — identity and community**: documentation site, contribution paths, the public
  face. Only after there is evidence worth pointing at.
- **Phase 4 — full-body semantics**: sports-grade detectors (swing, punch, locomotion) join the
  foundation only after validation across more people. The rarest IP is also the least validated;
  publishing it early would spend credibility the project has not earned yet.

## Origin and honesty

This project was extracted from the Nevergear Web Sports Arena, where every piece was invented
under the pressure of making body-controlled games actually playable. The extraction is the
consolidation: selected behavior became the foundation here, while speculative behavior was
removed. Publicly reproducible validation still needs recordings and methodology. The game is
intended to consume this package when it is published, so there is one canonical implementation.

MIT licensed. Everything in the open, including the failures — a foundation that hides its
limits is not a foundation anyone can build on.
