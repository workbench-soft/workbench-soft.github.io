import { describe, expect, it } from 'vitest';
import { linearToSrgb8 } from './color-correction-space';

function referenceByte(value: number) {
  const x = Math.max(0, Math.min(1, value));
  return Math.round(255 * (x <= 0.0031308 ? x * 12.92 : 1.055 * x ** (1 / 2.4) - 0.055));
}

describe('8-bit correction encoding', () => {
  it('matches the reference across the full interval and near every byte boundary', () => {
    const samples = Array.from({ length: 131_073 }, (_, index) => index / 131_072);
    for (let byte = 0; byte < 255; byte++) {
      const srgb = (byte + 0.5) / 255;
      const linear = srgb <= 0.04045 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
      samples.push(linear - Number.EPSILON, linear, linear + Number.EPSILON);
    }
    samples.push(0.0031308 - Number.EPSILON, 0.0031308, 0.0031308 + Number.EPSILON);
    expect(samples.find((value) => linearToSrgb8(value) !== referenceByte(value))).toBeUndefined();
  });

  it('retains clamping and NaN behavior', () => {
    for (const value of [-Infinity, -1, -0, 1, 2, Infinity, NaN]) {
      expect(linearToSrgb8(value)).toBe(referenceByte(value));
    }
  });
});
