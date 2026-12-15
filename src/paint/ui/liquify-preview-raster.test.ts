import assert from 'node:assert/strict';
import { it } from 'vitest';
import { createLiquifySession } from '../engine/liquify-session.js';
import { sourceRaster } from '../engine/liquify-test-fixture.js';
import { createLiquifyPreviewInput } from './liquify-preview-input.js';
import { sample } from './liquify-preview-input-fixture.js';

it('retains a completed pen stroke when a touch gesture hands off to navigation', () => {
  const source = sourceRaster();
  const preview = source.data.slice();
  const session = createLiquifySession(source, ({ region, data }) => {
    for (let y = 0; y < region.h; y++) {
      const offset = ((region.y + y) * source.canvas.width + region.x) * 4;
      preview.set(data.subarray(y * region.w * 4, (y + 1) * region.w * 4), offset);
    }
  });
  let frame: (() => void) | undefined;
  const input = createLiquifyPreviewInput({
    geometry: () => ({ left: 10, top: 20, width: 96, height: 48, imageWidth: 192, imageHeight: 96 }),
    enabled: () => true,
    brush: () => ({ mode: 'push', size: 32, strength: 0.8, feather: 0.5 }),
    stroke: session.stroke,
    capture() {},
    release() {},
    requestFrame(callback) {
      frame = callback;
      return 1;
    },
    cancelFrame() {
      frame = undefined;
    },
    onError(error) {
      throw error;
    },
  });
  input.down(sample(1, 'pen', 38, 44));
  input.end(sample(1, 'pen', 50, 44));
  const finished = preview.slice();
  assert.notDeepEqual(finished, source.data);
  input.down(sample(2, 'touch', 50, 44));
  input.move(sample(2, 'touch', 73, 44));
  frame?.();
  assert.notDeepEqual(preview, finished);
  input.move(sample(2, 'touch', 87, 44));
  assert.equal(input.down(sample(3, 'touch', 35, 34)), 'navigate');
  assert.deepEqual(preview, finished);
  assert.equal(frame, undefined);
  input.end(sample(2, 'touch'));
  input.end(sample(3, 'touch'));
  session.setBefore(true);
  assert.deepEqual(preview, source.data);
  session.setBefore(false);
  assert.deepEqual(preview, finished);
  assert.ok(session.apply(() => {}) > 0);
});
