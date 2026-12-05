import { describe, expect, it, vi } from 'vitest';
import { clearEditableText, type TextMetadata } from './engine/text-lifecycle';

describe('rasterizing editable text', () => {
  it.each([{}, { text: null }])('keeps ordinary raster metadata unchanged: %j', (layer) => {
    const replace = vi.fn();
    clearEditableText(layer, replace);
    expect(replace).not.toHaveBeenCalled();
  });

  it('explicitly clears a real text object through the document mutation boundary', () => {
    const text: TextMetadata = {
      value: 'Editable',
      font: 'serif',
      size: 18,
      color: '#000000',
      x: 0,
      y: 0,
      sx: 1,
      sy: 1,
    };
    const layer = { text };
    const replace = vi.fn();
    clearEditableText(layer, replace);
    expect(replace).toHaveBeenCalledExactlyOnceWith({ text: null });
    expect(layer.text).toBe(text);
  });
});
