import assert from "node:assert/strict";
import { test } from "node:test";
import { createSpriteAnimator } from "../src/spriteAnimator.js";

const stateConfigs = Object.fromEntries(
  ["idle", "attack", "special", "hurt", "asleep"].map(state => [
    state,
    { frameWidth: 32, frameHeight: 40, frames: 2, fps: 10, loop: state === "idle", row: 0 }
  ])
);

test("canvas animator slices configured frames and returns completed states to idle", () => {
  const originalRaf = globalThis.requestAnimationFrame;
  const originalCancel = globalThis.cancelAnimationFrame;
  const callbacks = new Map();
  const drawn = [];
  let nextId = 0;
  globalThis.requestAnimationFrame = callback => {
    const id = ++nextId;
    callbacks.set(id, callback);
    return id;
  };
  globalThis.cancelAnimationFrame = id => callbacks.delete(id);
  const context = {
    clearRect() {},
    drawImage(...args) { drawn.push(args); }
  };
  const canvas = { width: 64, height: 80, getContext: () => context };
  const image = { width: 64, height: 40 };
  try {
    const animator = createSpriteAnimator(canvas, image, stateConfigs);
    animator.playState("special");
    const runNext = timestamp => {
      const [id, callback] = callbacks.entries().next().value;
      callbacks.delete(id);
      callback(timestamp);
    };
    runNext(0);
    runNext(100);
    runNext(200);

    assert.equal(drawn.length, 2);
    assert.deepEqual(drawn[0].slice(1, 5), [0, 0, 32, 40]);
    assert.deepEqual(drawn[1].slice(1, 5), [32, 0, 32, 40]);
    assert.equal(animator.getState(), "idle");
    animator.destroy();
  } finally {
    globalThis.requestAnimationFrame = originalRaf;
    globalThis.cancelAnimationFrame = originalCancel;
  }
});

test("animator rejects absent or invalid frame geometry", () => {
  const canvas = { width: 1, height: 1, getContext: () => ({ clearRect() {}, drawImage() {} }) };
  assert.throws(
    () => createSpriteAnimator(canvas, {}, { idle: { frameWidth: 0 } }),
    /Invalid frame configuration/
  );
  const oversized = Object.fromEntries(
    Object.keys(stateConfigs).map(state => [state, { ...stateConfigs[state], row: 1 }])
  );
  assert.throws(
    () => createSpriteAnimator(canvas, { width: 64, height: 40 }, oversized),
    /exceeds the sprite image bounds/
  );
});
