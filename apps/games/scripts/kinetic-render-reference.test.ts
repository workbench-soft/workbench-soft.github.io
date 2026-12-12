import { describe, expect, it } from 'vitest';
import { PARTS } from '../src/shared/machine.ts';
import { changedPixels, referenceParts, referenceRegion, REFERENCE_WIDTH, REFERENCE_HEIGHT } from './kinetic-render-reference.ts';

describe('W08 reference sheet evidence', () => {
  it('places each of the ten art-bible models in its own visible cell', () => {
    const parts = referenceParts();
    expect(parts).toHaveLength(10);
    expect(new Set(parts.map((part) => part.kind)).size).toBe(10);
    const invalid = parts.filter((part) => {
      const r = referenceRegion(part);
      return !PARTS[part.kind] || r.x < 0 || r.y < 0 ||
        r.x + r.width > REFERENCE_WIDTH || r.y + r.height > REFERENCE_HEIGHT;
    });
    expect(invalid).toEqual([]);
    const regions = parts.map(referenceRegion);
    const overlapping = regions.flatMap((a, i) => regions.slice(i + 1).filter((b) =>
      a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height));
    expect(overlapping).toEqual([]);
  });

  it('ignores identical pixels, alpha changes and small antialiasing differences', () => {
    const before = new Uint8ClampedArray([20, 30, 40, 255, 20, 30, 40, 255, 20, 30, 40, 255]);
    const after = new Uint8ClampedArray([20, 30, 40, 0, 21, 32, 43, 255, 20, 60, 40, 255]);
    expect(changedPixels(before, before)).toBe(0);
    expect(changedPixels(before, after)).toBe(1);
    expect(() => changedPixels(before, after.slice(0, 4))).toThrow('Mismatched reference images');
  });
});
