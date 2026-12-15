import { sourceRaster } from '../engine/liquify-test-fixture.js';
import type { LiquifyDab } from '../engine/liquify-dab.js';

export const brush: LiquifyDab = {
  center: { x: 96.5, y: 48.5 },
  delta: { x: 6, y: 0 },
  size: 32,
  strength: 1,
  feather: 0,
  mode: 'push',
};

export function localLiquifyFixture() {
  const source = sourceRaster();
  const original = source.data.slice();
  const data = original.slice();
  const canvas = { ...source.canvas };
  const context = {
    canvas,
    createImageData(width: number, height: number) {
      return { width, height, data: new Uint8ClampedArray(width * height * 4) };
    },
    putImageData(patch: { width: number; height: number; data: Uint8ClampedArray }, x: number, y: number) {
      for (let row = 0; row < patch.height; row++) {
        const stride = patch.width * 4;
        data.set(patch.data.subarray(row * stride, (row + 1) * stride), ((y + row) * canvas.width + x) * 4);
      }
    },
  };
  const mask = sourceRaster((x, y) => [255, 255, 255, x === 96 && y === 48 ? 255 : 0]);
  return { source, original, data, canvas, context, mask, layer: { id: 1, canvas: source.canvas, text: null } };
}

export async function loadTestRuntime() {
  return {
    ...(await import('../engine/liquify-raster-session.js')),
    ...(await import('../engine/liquify-layer-transaction.js')),
  };
}
