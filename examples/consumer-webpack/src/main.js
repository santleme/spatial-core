import { HandInputEngine, HandClient, PoseClient } from '@nevergear/spatial-core';

const engine = new HandInputEngine();
engine.drainEvents();
const pose = new PoseClient({ wasmBaseUrl: '/wasm', modelUrl: '/pose.task' });
const hand = new HandClient({ wasmBaseUrl: '/wasm', modelUrl: '/hand.task' });
document.body.textContent = `spatial-core loaded: ${typeof engine.update} ${typeof pose.isReady} ${typeof hand.isReady}`;
