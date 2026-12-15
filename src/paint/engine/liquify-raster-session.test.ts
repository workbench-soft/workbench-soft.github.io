import { describe, expect, it } from 'vitest';
import type { LiquifyDab } from './liquify-dab.js';
import { createLiquifyRasterSession } from './liquify-raster-session.js';
import { sourceRaster } from './liquify-test-fixture.js';

const brush: LiquifyDab = {
  center: { x: 96.5, y: 48.5 },
  delta: { x: 6, y: 0 },
  size: 100,
  strength: 1,
  feather: 0,
  mode: 'push',
};
function setup() {
  const source = sourceRaster();
  const data = source.data.slice();
  const writes: number[] = [];
  const preview = {
    canvas: { ...source.canvas },
    createImageData(width: number, height: number) {
      return { width, height, data: new Uint8ClampedArray(width * height * 4) };
    },
    putImageData(patch: { width: number; height: number; data: Uint8ClampedArray }, x: number, y: number) {
      writes.push(patch.width * patch.height);
      for (let row = 0; row < patch.height; row++) {
        const stride = patch.width * 4;
        data.set(patch.data.subarray(row * stride, (row + 1) * stride), ((y + row) * source.canvas.width + x) * 4);
      }
    },
  };
  return { source, preview, data, writes };
}

describe('Liquify raster session', () => {
  it('writes only the masked dirty preview and restores it exactly on cancel', () => {
    const { source, preview, data, writes } = setup();
    const original = source.data.slice();
    const mask = sourceRaster((x, y) => [255, 255, 255, x === 96 && y === 48 ? 255 : 0]);
    const reads: number[] = [];
    const session = createLiquifyRasterSession(source, preview, {
      canvas: mask.canvas,
      getImageData(x, y, w, h) {
        reads.push(w * h);
        return mask.getImageData(x, y, w, h);
      },
    });
    expect(session.dab({ ...brush, strength: 0 })).toBeNull();
    expect(reads).toHaveLength(0);
    expect(writes).toHaveLength(0);
    expect(session.dab(brush)).toEqual({ x: 96, y: 48, w: 1, h: 1 });
    expect(reads).toHaveLength(6);
    expect(Math.max(...reads)).toBeLessThanOrEqual(4096);
    expect(writes).toEqual([1]);
    const offset = (48 * source.canvas.width + 96) * 4;
    const expected = original.slice();
    expected.set(source.getImageData(90, 48, 1, 1).data, offset);
    expect(data).toEqual(expected);
    session.dab(brush);
    expect(reads).toHaveLength(6);
    expect(source.data).toEqual(original);
    session.setBefore(true);
    expect(data).toEqual(original);
    session.setBefore(false);
    expect(data).not.toEqual(original);
    session.cancel();
    expect(data).toEqual(original);
    expect(session.apply(() => {})).toBe(0);
  });

  it('rejects aliasing and mismatched raster dimensions before any writes', () => {
    const { source, preview, writes } = setup();
    expect(() => createLiquifyRasterSession(source, { ...preview, canvas: source.canvas })).toThrow(/separate/);
    expect(() => createLiquifyRasterSession(source, preview, { ...source, canvas: preview.canvas })).toThrow(
      /separate/,
    );
    expect(() => createLiquifyRasterSession(source, { ...preview, canvas: { width: 1, height: 1 } })).toThrow(
      /dimensions/,
    );
    expect(() => createLiquifyRasterSession(source, preview, sourceRaster(undefined, 1, 1))).toThrow(/dimensions/);
    expect(writes).toHaveLength(0);
  });
});
