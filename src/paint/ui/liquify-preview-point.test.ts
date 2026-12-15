import assert from 'node:assert/strict';
import { it } from 'vitest';
import { liquifyPreviewPoint } from './liquify-preview-point.js';

const view = { left: 20, top: 50, width: 80, height: 40, imageWidth: 640, imageHeight: 320 };
it('uses the painted rectangle rather than the surrounding element', () => {
  assert.equal(liquifyPreviewPoint({ clientX: 19, clientY: 60 }, view), null);
  assert.equal(liquifyPreviewPoint({ clientX: 100, clientY: 60 }, view), null);
  assert.deepEqual(liquifyPreviewPoint({ clientX: 40, clientY: 60 }, view), { x: 160, y: 80 });
  assert.deepEqual(liquifyPreviewPoint({ clientX: -1e9, clientY: 1e9 }, view, true), { x: 0, y: 320 });
});
it('rejects invalid geometry and nonfinite samples', () => {
  for (const geometry of [
    { ...view, width: 0 },
    { ...view, imageHeight: 0 },
    { ...view, top: Infinity },
  ]) {
    assert.equal(liquifyPreviewPoint({ clientX: 30, clientY: 60 }, geometry, true), null);
  }
  assert.equal(liquifyPreviewPoint({ clientX: NaN, clientY: 60 }, view, true), null);
});
