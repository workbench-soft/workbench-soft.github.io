import { describe, expect, it } from 'vitest';
import { srgbToLinear } from './color-correction-space.js';
import { applyExposureDab } from './retouch-exposure.js';

const full = { x: 2.5, y: 0.5, size: 12, ev: 1, feather: 0, tone: 'all' } as const;
const patch = (...rgba: number[][]) => ({
  width: rgba.length,
  height: 1,
  data: new Uint8ClampedArray(rgba.flat()),
});
const red = (image: ReturnType<typeof patch>, x: number) => image.data[x * 4];

describe('Paint R05 exposure brush', () => {
  it('dodges and burns in linear light while preserving alpha and channel ratios', () => {
    const brighter = patch([80, 100, 130, 127]);
    const darker = patch([80, 100, 130, 127]);
    applyExposureDab(brighter, full);
    applyExposureDab(darker, { ...full, ev: -1 });
    for (const [i, value] of [80, 100, 130].entries()) {
      expect(srgbToLinear[brighter.data[i]] / srgbToLinear[value]).toBeCloseTo(2, 1);
      expect(srgbToLinear[darker.data[i]] / srgbToLinear[value]).toBeCloseTo(0.5, 1);
    }
    expect(brighter.data[3]).toBe(127);
    expect(darker.data[3]).toBe(127);
  });

  it('limits dodge by the brightest channel without whitening the other channels', () => {
    const image = patch([245, 160, 110, 255], [255, 160, 110, 255]);
    expect(applyExposureDab(image, full)).toEqual({ x: 0, y: 0, w: 1, h: 1 });
    expect([...image.data]).toEqual([250, 163, 112, 255, 255, 160, 110, 255]);
  });

  it('keeps distinct highlights across a warm gradient at full strength', () => {
    const levels = [190, 205, 220, 235, 250];
    const image = patch(...levels.map((r) => [r, 140, 100, 180]));
    applyExposureDab(image, full);
    for (const [i, level] of levels.entries()) {
      expect(red(image, i)).toBeGreaterThan(level);
      expect(red(image, i)).toBeLessThan(255);
      if (i) expect(red(image, i)).toBeGreaterThan(red(image, i - 1));
      const gain = srgbToLinear[red(image, i)] / srgbToLinear[level];
      expect(srgbToLinear[image.data[i * 4 + 1]] / srgbToLinear[140]).toBeCloseTo(gain, 1);
      expect(image.data[i * 4 + 3]).toBe(180);
    }
  });

  it('feathers the brush, uses selection coverage and ignores transparent pixels', () => {
    const image = patch([120, 120, 120, 0], ...Array.from({ length: 6 }, () => [120, 120, 120, 255]));
    const selection = Uint8Array.of(255, 255, 255, 255, 128, 0, 255);
    const changed = applyExposureDab(image, { ...full, x: 3.5, size: 5, feather: 1 }, selection);
    expect(changed).toEqual({ x: 1, y: 0, w: 4, h: 1 });
    expect(red(image, 3)).toBeGreaterThan(red(image, 2));
    expect(red(image, 2)).toBeGreaterThan(red(image, 4));
    for (const x of [0, 5, 6]) expect(red(image, x)).toBe(120);
  });

  it('limits each tonal range and reports identity for untouched data', () => {
    const input = [
      [45, 45, 45, 255],
      [155, 155, 155, 255],
      [245, 245, 245, 255],
    ];
    for (const [index, tone] of (['shadows', 'midtones', 'highlights'] as const).entries()) {
      const image = patch(...input);
      applyExposureDab(image, { ...full, tone, ev: -0.5 });
      expect(red(image, index)).toBeLessThan(input[index][0]);
      for (const i of [0, 1, 2].filter((i) => i !== index)) {
        expect(red(image, i)).toBe(input[i][0]);
      }
    }
    const image = patch(...input);
    expect(applyExposureDab(image, { ...full, ev: 0 })).toBeNull();
    expect(applyExposureDab(image, { ...full, x: -100 })).toBeNull();
    expect([...image.data]).toEqual(input.flat());
  });

  it('rejects oversized and mismatched selection patches before writing', () => {
    const image = patch([90, 100, 110, 255]);
    expect(() => applyExposureDab(image, full, new Uint8Array(2))).toThrow(RangeError);
    expect(() => applyExposureDab({ ...image, width: 203 }, full)).toThrow(RangeError);
    expect([...image.data]).toEqual([90, 100, 110, 255]);
  });
});
