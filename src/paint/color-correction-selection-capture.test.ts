import { describe, expect, it } from 'vitest';
import { correctionMaskPixels } from './engine/color-correction-mask';
import { captureCorrectionSelectionAlpha } from './engine/color-correction-selection-capture';

describe('P25 selected-area capture', () => {
  it('preserves pixel-aligned feather alpha without changing its source', () => {
    const rgba = Uint8ClampedArray.from([0, 0, 200, 0, 100, 200, 30, 128, 255, 0, 0, 255]);
    const getImageData = (x: number, y: number, w: number, h: number) => {
      expect([x, y, w, h]).toEqual([1, 2, 3, 1]);
      return { data: rgba };
    };
    const context = { getImageData } as unknown as CanvasRenderingContext2D;
    const mask = captureCorrectionSelectionAlpha(context, { x: 1, y: 2, w: 3, h: 1 }, { width: 8, height: 6 });
    expect(correctionMaskPixels(mask)).toEqual(Uint8Array.from([0, 128, 255]));
    expect(mask.x).toBe(1);
    expect(mask.y).toBe(2);
    expect(rgba[7]).toBe(128);
  });
});
