import { describe, expect, it } from 'vitest';
import { HandInputEngine } from '@nevergear/spatial-core';
import { emptyHand, hand } from './fixtures/menuHand';

function synched(detector = new HandInputEngine()) {
  for (let time = 0; time <= 1000; time += 100) detector.update(hand(time));
  return detector;
}

function syncedForGestureTiming() {
  return synched(new HandInputEngine({ maxFrameGapMs: 1000 }));
}

describe('hand input event queue', () => {
  it('emits one click event with the frozen position when a pinch click confirms', () => {
    const detector = synched();
    detector.update(hand(1100, { tipX: 0.4, tipY: 0.3 }));
    for (const time of [1200, 1300, 1400]) detector.update(hand(time, { tipX: 0.4, tipY: 0.3, pinchRatio: 0.1 }));
    const events = detector.drainEvents();
    const clicks = events.filter((event) => event.type === 'click');
    expect(clicks).toHaveLength(1);
    expect(clicks[0]).toMatchObject({ timestampMs: 1300 });
    expect(clicks[0]?.type === 'click' && clicks[0].position.x).toBeCloseTo(0.6, 1);
  });

  it('accumulates events across frames until drained, then empties the queue', () => {
    const detector = synched();
    for (const time of [1100, 1200, 1300]) detector.update(hand(time, { pinchRatio: 0.1 }));
    for (const time of [1400, 1500, 1600, 1700]) detector.update(hand(time, { pinchRatio: 1 }));
    for (const time of [1800, 1900, 2000, 2100]) detector.update(hand(time, { pinchRatio: 0.1 }));
    const events = detector.drainEvents();
    expect(events.filter((event) => event.type === 'click')).toHaveLength(2);
    expect(detector.drainEvents()).toHaveLength(0);
  });

  it('emits one back event when the fist hold completes, and does not repeat while held', () => {
    const detector = syncedForGestureTiming();
    detector.update(hand(1100, { curl: 1 }));
    for (const time of [1200, 1300, 1400, 1500, 1600, 1700]) detector.update(hand(time, { curl: 1 }));
    const events = detector.drainEvents();
    expect(events.filter((event) => event.type === 'back')).toHaveLength(1);
  });

  it('does not emit back for a hold interrupted before completion', () => {
    const detector = syncedForGestureTiming();
    detector.update(hand(1100, { curl: 1 }));
    detector.update(hand(1300, { curl: 1 }));
    detector.update(hand(1400, { curl: 0 }));
    expect(detector.drainEvents().filter((event) => event.type === 'back')).toHaveLength(0);
  });

  it('emits a swipe event with direction during a fast sideways sweep', () => {
    const detector = synched();
    let time = 1100;
    for (const tipX of [0.3, 0.46, 0.62, 0.78]) {
      time += 60;
      detector.update(hand(time, { tipX, tipY: 0.5 }));
    }
    const swipes = detector.drainEvents().filter((event) => event.type === 'swipe');
    expect(swipes.length).toBeGreaterThanOrEqual(1);
    if (swipes[0]?.type === 'swipe') expect(Math.abs(swipes[0].direction)).toBe(1);
  });

  it('emits tracking lost and synced transitions across a long occlusion', () => {
    const detector = synched();
    detector.drainEvents();
    let time = 1000;
    for (let index = 0; index < 8; index += 1) {
      time += 100;
      detector.update(emptyHand(time));
    }
    for (let index = 0; index < 5; index += 1) {
      time += 100;
      detector.update(hand(time));
    }
    const events = detector.drainEvents().filter((event) => event.type === 'tracking');
    expect(events.map((event) => event.type === 'tracking' && event.state)).toEqual(['lost', 'synced']);
  });

  it('clearing the queue on reset means no stale events survive', () => {
    const detector = synched();
    for (const time of [1100, 1200, 1300]) detector.update(hand(time, { pinchRatio: 0.1 }));
    detector.reset();
    expect(detector.drainEvents()).toHaveLength(0);
  });
});
