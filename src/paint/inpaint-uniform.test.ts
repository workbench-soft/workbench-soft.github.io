import { describe, expect, it } from 'vitest';
import { localInpaint } from '../../public/paint/modules/inpaint.js';
import { uniformRepair } from '../../public/paint/modules/inpaint-uniform.js';

function fixture(width: number, height: number, color: number[]) {
  const expected = new Uint8ClampedArray(width * height * 4);
  const mask = new Uint8ClampedArray(expected.length);
  for (let i = 0; i < expected.length; i += 4) expected.set(color, i);
  const pixels = expected.slice();
  for (let y = 2; y < height - 2; y++)
    for (let x = 2; x < width - 2; x++) {
      const i = (y * width + x) * 4;
      pixels.set([250, 10, 10, 255], i);
      mask[i + 3] = x === 2 ? 128 : 255;
    }
  return { pixels, mask, expected };
}

describe('Paint exact uniform local repair', () => {
  it.each([
    [20, 70, 160, 255],
    [17, 113, 219, 128],
    [0, 0, 0, 0],
  ])('reconstructs constant RGBA %i %i %i %i in both modes without changing inputs', (...color) => {
    const { pixels, mask, expected } = fixture(32, 24, color);
    const original = pixels.slice();
    const originalMask = mask.slice();
    for (const texture of [false, true]) {
      expect(localInpaint(32, 24, pixels, mask, texture)).toEqual(expected);
      expect(pixels).toEqual(original);
      expect(mask).toEqual(originalMask);
    }
  });

  it('supports the maximum worker region without iterative solver arrays', () => {
    const { pixels, mask, expected } = fixture(1024, 1024, [20, 70, 160, 255]);
    const repaired = uniformRepair(pixels, mask);
    if (!repaired) throw new Error('Expected the uniform fast-path result.');
    expect(Buffer.compare(Buffer.from(repaired), Buffer.from(expected))).toBe(0);
    expect(Buffer.compare(Buffer.from(localInpaint(1024, 1024, pixels, mask)), Buffer.from(expected))).toBe(0);
  });

  it('leaves nonuniform backgrounds and noncanonical transparent RGB on the existing solver', () => {
    const { pixels, mask } = fixture(7, 5, [20, 70, 160, 255]);
    pixels[0] = 21;
    expect(uniformRepair(pixels, mask)).toBeNull();
    const hidden = fixture(7, 5, [5, 6, 7, 0]);
    expect(uniformRepair(hidden.pixels, hidden.mask)).toBeNull();
    const output = localInpaint(7, 5, hidden.pixels, hidden.mask);
    expect(output.slice(0, 4)).toEqual(Uint8ClampedArray.from([5, 6, 7, 0]));
    expect(output.slice((2 * 7 + 2) * 4, (2 * 7 + 2) * 4 + 4)).toEqual(Uint8ClampedArray.from([0, 0, 0, 0]));
  });

  it('rejects an entirely selected region and keeps empty masks nondestructive', () => {
    const pixels = new Uint8ClampedArray([1, 2, 3, 255, 4, 5, 6, 255]);
    const mask = new Uint8ClampedArray(8);
    expect(localInpaint(2, 1, pixels, mask)).toEqual(pixels);
    mask[3] = mask[7] = 255;
    expect(() => localInpaint(2, 1, pixels, mask)).toThrow('surrounding pixels');
    expect(() => localInpaint(3, 1, pixels, mask)).toThrow('Invalid repair region');
  });
});
