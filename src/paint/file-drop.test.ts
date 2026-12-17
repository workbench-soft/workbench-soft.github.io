import { describe, expect, it, vi } from 'vitest';
import { blankPixels, chooseDropMode, dropAsLayer, type DropMode } from './engine/file-drop-policy';

describe('canvas image drop', () => {
  it('recognizes transparent or white blank pixels without treating mixed or colored pixels as blank', () => {
    const pixels = (...values: number[]) => new Uint8ClampedArray(values);
    expect(blankPixels(pixels(255, 255, 255, 255, 255, 255, 255, 255), false)).toBe(true);
    expect(blankPixels(pixels(0, 0, 0, 0, 255, 255, 255, 0), true)).toBe(true);
    expect(blankPixels(pixels(255, 255, 255, 255, 0, 0, 0, 0), false)).toBe(false);
    expect(blankPixels(pixels(255, 0, 0, 255), false)).toBe(false);
    expect(blankPixels(pixels(255, 255, 255, 128), true)).toBe(false);
  });

  it('replaces a blank local canvas without asking and never replaces a shared room', async () => {
    const choose = vi.fn(async (): Promise<DropMode> => 'replace');
    expect(await chooseDropMode(true, false, choose)).toBe('replace');
    expect(await chooseDropMode(true, true, choose)).toBe('layer');
    expect(await chooseDropMode(false, true, choose)).toBe('layer');
    expect(choose).not.toHaveBeenCalled();
  });

  it('respects the explicit decision or cancellation on nonempty local artwork', async () => {
    for (const mode of ['layer', 'replace', null] as const) {
      const choose = vi.fn(async () => mode);
      expect(await chooseDropMode(false, false, choose)).toBe(mode);
      expect(choose).toHaveBeenCalledOnce();
    }
  });

  it('uses the first replacement as the new canvas and subsequent images as layers', () => {
    expect([0, 1, 2].map((index) => dropAsLayer('replace', index))).toEqual([false, true, true]);
    expect([0, 1, 2].map((index) => dropAsLayer('layer', index))).toEqual([true, true, true]);
  });
});
