import { describe, expect, it } from 'vitest';
import { reserveRecoveryPixels } from '../../public/paint/modules/recovery-pixel-budget.js';

describe('Recovery pixel budget', () => {
  it('checks the aggregate across snapshots before allocating the next canvas', () => {
    const pixels = new Map();
    reserveRecoveryPixels(pixels, 10, 10, 800);
    reserveRecoveryPixels(pixels, 10, 10, 800);
    expect(() => reserveRecoveryPixels(pixels, 1, 1, 800)).toThrow('too large');
  });

  it('does not share budget across different projects or consume it on rejection', () => {
    const pixels = new Map();
    expect(() => reserveRecoveryPixels(pixels, 10, 10, 399)).toThrow();
    expect(() => reserveRecoveryPixels(pixels, 10, 10, 400)).not.toThrow();
    expect(() => reserveRecoveryPixels(new Map(), 10, 10, 400)).not.toThrow();
  });
});
