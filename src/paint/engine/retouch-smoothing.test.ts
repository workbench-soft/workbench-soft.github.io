import { describe, expect, it } from 'vitest';
import { applySmoothingDab } from './retouch-smoothing.js';

const patch = (pixels: readonly number[], alpha = 255) => ({
  width: pixels.length,
  height: 1,
  data: new Uint8ClampedArray(pixels.flatMap((value) => [value, value, value, alpha])),
});
const gray = (image: ReturnType<typeof patch>) => Array.from(image.data.filter((_, i) => i % 4 === 0));
const dab = { x: 2.5, y: 0.5, size: 12, strength: 1, feather: 0 };

describe('Paint R05 smoothing brush', () => {
  it('reduces small variations without washing across a sharp edge', () => {
    const image = patch([104, 104, 124, 204, 204, 204]);
    expect(applySmoothingDab(image, dab)).toEqual({ x: 1, y: 0, w: 2, h: 1 });
    const result = gray(image);
    expect(result[1]).toBeGreaterThan(104);
    expect(result[2]).toBeLessThan(124);
    expect(result[2]).toBeGreaterThan(result[1]);
    expect(result.slice(3)).toEqual([204, 204, 204]);
  });

  it('samples the unchanged input and produces symmetric results', () => {
    const image = patch([102, 116, 124, 116, 102], 128);
    applySmoothingDab(image, dab);
    expect(gray(image)).toEqual(gray(image).reverse());
    expect(gray(image)).not.toEqual([102, 116, 124, 116, 102]);
    expect(Array.from(image.data.filter((_, i) => i % 4 === 3))).toEqual([128, 128, 128, 128, 128]);
  });

  it('ignores transparent neighbors and keeps their hidden RGB bytes', () => {
    const image = patch([100, 120, 100]);
    image.data[7] = 0;
    expect(applySmoothingDab(image, dab)).toBeNull();
    expect(Array.from(image.data)).toEqual([100, 100, 100, 255, 120, 120, 120, 0, 100, 100, 100, 255]);
  });

  it('respects selection and leaves zero strength or distant dabs untouched', () => {
    const image = patch([100, 120, 100]);
    expect(applySmoothingDab(image, { ...dab, strength: 0 })).toBeNull();
    expect(applySmoothingDab(image, { ...dab, x: -20 })).toBeNull();
    expect(applySmoothingDab(image, dab, Uint8Array.of(0, 128, 0))).toEqual({ x: 1, y: 0, w: 1, h: 1 });
    expect(gray(image)[1]).toBeLessThan(120);
    expect(gray(image).filter((_, i) => i !== 1)).toEqual([100, 100]);
  });

  it('bounds the optional source halo before reading or writing', () => {
    expect(() => applySmoothingDab(patch(Array.from({ length: 205 }, () => 120)), dab)).toThrow(RangeError);
  });
});
