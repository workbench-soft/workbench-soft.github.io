import { describe, expect, it, vi } from 'vitest';
import { createTextBoundsCache, measureTextBounds, textFont } from '../../public/paint/modules/text-bounds.js';

const text = {
  value: 'First\n\nLast',
  font: 'sans-serif',
  size: 20,
  x: -50,
  y: 10,
  sx: 1,
  sy: 1,
  bold: true,
  italic: true,
};

function context() {
  return {
    font: '',
    textBaseline: '',
    save: vi.fn(),
    restore: vi.fn(),
    measureText: vi.fn(() => ({
      actualBoundingBoxLeft: 1,
      actualBoundingBoxRight: 9,
      actualBoundingBoxAscent: -2,
      actualBoundingBoxDescent: 10,
    })),
  };
}

describe('Editable text geometry', () => {
  it('keeps glyph bounds outside the canvas and preserves blank line spacing', () => {
    const ctx = context();
    expect(measureTextBounds(ctx, text)).toEqual({ x: -51, y: 12, w: 10, h: 56 });
    expect(ctx.measureText.mock.calls).toEqual([['First'], ['Last']]);
    expect(ctx.font).toBe(textFont(text));
    expect(ctx.textBaseline).toBe('top');
    expect(ctx.restore).toHaveBeenCalledOnce();
  });

  it('applies the full affine matrix to multiline glyph bounds', () => {
    const ctx = context();
    const rotated = { ...text, x: 100, y: 20, matrix: [0, 1, -1, 0] };
    expect(measureTextBounds(ctx, rotated)).toEqual({ x: 42, y: 19, w: 56, h: 10 });
  });

  it('caches immutable canvases and measures newly edited text independently', () => {
    const cache = createTextBoundsCache();
    const ctx = context();
    const original = { getContext: () => ctx };
    const edited = { getContext: () => ctx };
    cache.remember(original, text);
    cache.remember(original, text);
    cache.remember(edited, { ...text, x: 0 });
    expect(cache.get(original)?.x).toBe(-51);
    expect(cache.get(edited)?.x).toBe(-1);
    expect(ctx.measureText).toHaveBeenCalledTimes(4);
  });
});
