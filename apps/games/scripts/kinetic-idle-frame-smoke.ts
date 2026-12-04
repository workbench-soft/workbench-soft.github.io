import assert from 'node:assert/strict';
import type { Page } from 'playwright';

export async function idleFrameSmoke(a: Page) {
  const idleFrames = await a.evaluate(async () => {
    let count = 0;
    const original = window.requestAnimationFrame;
    window.requestAnimationFrame = (callback) => {
      count++;
      return original.call(window, callback);
    };
    try {
      await new Promise((resolve) => setTimeout(resolve, 250));
      return count;
    } finally {
      window.requestAnimationFrame = original;
    }
  });
  assert.ok(idleFrames <= 2, 'Idle editor does not schedule continuous frames: ' + idleFrames);
}
