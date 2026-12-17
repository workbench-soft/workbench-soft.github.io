import { BoxGeometry, type BufferGeometry } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { describe, expect, it, vi } from 'vitest';
import { bevelledBlock, merge } from './gpu-model-shapes.ts';

const names = ['position', 'normal', 'uv'] as const;
function bytes(geometry: BufferGeometry) {
  return (
    names.reduce((sum, name) => sum + geometry.getAttribute(name).array.byteLength, 0) +
    (geometry.index?.array.byteLength ?? 0)
  );
}

function compareTriangles(a: BufferGeometry, b: BufferGeometry) {
  const expanded = b.toNonIndexed();
  try {
    for (const name of names) {
      const before = a.getAttribute(name).array;
      const after = expanded.getAttribute(name).array;
      expect(after.length).toBe(before.length);
      let delta = 0;
      for (let i = 0; i < before.length; i++) delta = Math.max(delta, Math.abs(before[i]! - after[i]!));
      expect(delta).toBeLessThan(0.000002);
    }
  } finally {
    expanded.dispose();
  }
}

describe('Indexed procedural models', () => {
  it.each([1, 2, 3])('preserves bevel segment level %i with less vertex data', (segments) => {
    const before = new RoundedBoxGeometry(64, 48, 15, segments, 3);
    const after = bevelledBlock(64, 48, 15, segments);
    expect(after.index?.count).toBe(before.getAttribute('position').count);
    expect(after.getAttribute('position').count).toBeLessThan(before.getAttribute('position').count);
    expect(bytes(after)).toBeLessThan(bytes(before));
    compareTriangles(before, after);
    before.dispose();
    after.dispose();
  });

  it('keeps both inputs indexed and disposes owned source geometries exactly once', () => {
    const rounded = new RoundedBoxGeometry(64, 48, 15, 2, 3);
    const box = new BoxGeometry(20, 2, 1).translate(0, 0, 8);
    const roundedDisposed = vi.spyOn(rounded, 'dispose');
    const boxDisposed = vi.spyOn(box, 'dispose');
    const expanded = box.toNonIndexed();
    const result = merge([rounded, box]);
    expect(result.index?.count).toBe(rounded.getAttribute('position').count + expanded.getAttribute('position').count);
    expect(roundedDisposed).toHaveBeenCalledTimes(1);
    expect(boxDisposed).toHaveBeenCalledTimes(1);
    expect(bytes(result)).toBeLessThan(bytes(rounded) + bytes(expanded));
    const triangles = result.toNonIndexed();
    for (const name of names) {
      const a = rounded.getAttribute(name).array;
      const b = expanded.getAttribute(name).array;
      const actual = triangles.getAttribute(name).array;
      let delta = 0;
      for (let i = 0; i < a.length + b.length; i++) {
        const expected = i < a.length ? a[i]! : b[i - a.length]!;
        delta = Math.max(delta, Math.abs(expected - actual[i]!));
      }
      expect(delta).toBeLessThan(0.000002);
    }
    expanded.dispose();
    triangles.dispose();
    result.dispose();
  });
});
