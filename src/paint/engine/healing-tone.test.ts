import { describe, expect, it } from 'vitest';
import { fitHealingTone, type ToneSample } from './healing-tone.js';

describe('Paint healing tone fit', () => {
  it('downweights isolated ring outliers', () => {
    const samples: ToneSample[] = [];
    for (let y = -2; y <= 2; y++) {
      for (let x = -2; x <= 2; x++) {
        samples.push({
          x,
          y,
          delta: x === 2 && y === 2 ? [180, 180, 180] : [40 + 2 * x + y, 30 - x + 2 * y, 20],
          weight: 1,
        });
      }
    }
    const tone = fitHealingTone(samples)!;
    expect(Math.abs(tone(0, 0, 0) - 40)).toBeLessThan(3);
    expect(Math.abs(tone(-1, 1, 1) - 33)).toBeLessThan(3);
  });

  it('handles a one-dimensional ring', () => {
    const line = fitHealingTone([
      { x: -1, y: 0, delta: [10, 20, 30], weight: 1 },
      { x: 1, y: 0, delta: [30, 40, 50], weight: 1 },
    ])!;
    expect(line(0.5, 0, 0)).toBe(25);
  });
});
