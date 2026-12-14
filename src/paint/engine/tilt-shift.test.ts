import { describe, expect, it } from 'vitest';
import { tiltShiftBand, tiltShiftSize } from './tilt-shift.js';
import { blurTiltShiftPixels } from './tilt-shift-blur.js';

const settings = { amount: 50, position: 50, width: 25, angle: 0 };

describe('Tilt Shift', () => {
  it('normalizes preview size, rotation and focus offset', () => {
    expect(tiltShiftSize(600, 300, 480)).toEqual({ width: 480, height: 240 });
    expect(tiltShiftSize(1, 4000, 480)).toEqual({ width: 1, height: 480 });
    expect(tiltShiftBand(600, 300, settings)).toMatchObject({ y: 1, offset: 0, half: 37.5 });
    const rotated = tiltShiftBand(600, 300, { ...settings, angle: 90, position: 75 });
    expect(rotated.x).toBe(-1);
    expect(rotated.offset).toBeCloseTo(150);
    expect(rotated.half).toBeCloseTo(75);
  });

  it('blurs either axis without mixing the color of transparent pixels', () => {
    for (const [width, height] of [
      [3, 1],
      [1, 3],
    ]) {
      const data = new Uint8ClampedArray([255, 0, 0, 0, 0, 0, 255, 255, 255, 0, 0, 0]);
      blurTiltShiftPixels({ data, width, height, colorSpace: 'srgb' }, 1);
      expect(data[3]).toBeGreaterThan(0);
      expect(data[3]).toBe(data[11]);
      expect(data[7]).toBeLessThan(255);
      expect([data[0], data[4], data[8]]).toEqual([0, 0, 0]);
      expect([data[2], data[6], data[10]]).toEqual([255, 255, 255]);
    }
  });
});
