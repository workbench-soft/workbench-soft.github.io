import { describe, expect, it } from 'vitest';
import { admitAutoValues, autoLimits } from './engine/color-correction-auto-limits';
import { proposeAutoCorrection, type AutoReason } from './engine/color-correction-auto';
import { correctionKeys, defaultCorrection, type CorrectionKey } from './engine/color-correction-schema';

function gradient(start: number, end: number, red = 0, blue = 0) {
  const pixels = new Uint8ClampedArray(256 * 4);
  for (let i = 0; i < 256; i++) {
    const shade = start + Math.round(((end - start) * i) / 255);
    pixels.set([shade + red, shade, shade + blue, 255], i * 4);
  }
  return pixels;
}

function colorfulScene() {
  const pixels = new Uint8ClampedArray(2048);
  pixels.set(gradient(60, 185, 15, -15));
  pixels.set(gradient(60, 185, -15, 15), 1024);
  return pixels;
}

describe('Paint P25 bounded Auto proposal contract', () => {
  it('admits the producer across varied scenes and arbitrary locked manual settings', () => {
    const before = defaultCorrection();
    for (const key of correctionKeys) before.values[key] = key === 'exposure' ? 4 : 50;
    for (const source of [
      gradient(25, 180),
      gradient(0, 220),
      gradient(215, 255),
      gradient(60, 185, 8, -8),
      gradient(60, 185, -8, 8),
      gradient(0, 90),
      new Uint8ClampedArray(1024),
    ]) {
      for (const locked of [new Set<CorrectionKey>(), new Set<CorrectionKey>(['exposure', 'shadows', 'temperature'])]) {
        const { proposed } = proposeAutoCorrection(source, before, locked);
        expect(admitAutoValues(proposed.values, locked)).toBe(true);
        for (const key of locked) expect(proposed.values[key]).toBe(before.values[key]);
      }
    }
  });

  it('enforces every Auto range, including fields never changed automatically', () => {
    for (const key of correctionKeys) {
      const values = defaultCorrection().values;
      const [low, high] = autoLimits[key];
      for (const valid of [low, high]) {
        values[key] = valid;
        expect(admitAutoValues(values, new Set())).toBe(true);
      }
      for (const invalid of [low - 1, high + 1, Number.NaN]) {
        values[key] = invalid;
        expect(admitAutoValues(values, new Set())).toBe(false);
      }
    }
  });

  it.each([
    { key: 'shadows', reason: 'shadow-detail', source: gradient(0, 220) },
    { key: 'highlights', reason: 'highlight-headroom', source: gradient(215, 255) },
    { key: 'vibrance', reason: 'subtle-vibrance', source: colorfulScene() },
  ] satisfies { key: CorrectionKey; reason: AutoReason; source: Uint8ClampedArray }[])(
    'does not advertise $key when locked',
    ({ key, reason, source }) => {
      expect(proposeAutoCorrection(source).reasons).toContain(reason);
      const before = defaultCorrection();
      before.values[key] = 40;
      const result = proposeAutoCorrection(source, before, new Set([key]));
      expect(result.proposed.values[key]).toBe(40);
      expect(result.reasons).not.toContain(reason);
    },
  );
});
