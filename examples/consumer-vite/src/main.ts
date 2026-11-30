// Exercises the two consumption paths that break when a library's packaging is wrong:
// the universal tier (pure imports) and the provider tier (worker construction through
// new URL(..., import.meta.url) inside node_modules). The classes are instantiated so
// tree-shaking cannot drop the worker-resolution code this test exists to exercise.
import { HandInputEngine, HandClient, PoseClient } from '@nevergear/spatial-core';

const engine = new HandInputEngine();
engine.drainEvents();

const pose = new PoseClient({ wasmBaseUrl: '/wasm', modelUrl: "/pose.task" });
const hand = new HandClient({ wasmBaseUrl: '/wasm', modelUrl: "/hand.task" });

document.body.textContent = `spatial-core loaded: ${typeof engine.update} ${typeof pose.isReady} ${typeof hand.isReady}`;
