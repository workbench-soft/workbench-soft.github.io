import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { bestObjectMask } from '../../public/paint/modules/smart-mask-ranking.js';
import { flood } from '../../public/paint/modules/flood-fill.js';
import { pixelBounds } from '../../public/paint/modules/pixel-bounds.js';
import { validText } from '../../public/paint/modules/text-metadata.js';

const html = readFileSync(new URL('../../public/paint/index.html', import.meta.url), 'utf8');

describe('Paint smart object selection', () => {
  it('chooses the highest confidence mask containing the clicked pixel', () => {
    const candidates = new Uint8Array([1, 0, 0, 1, 1, 0, 0, 0, 1]);
    expect(Array.from(bestObjectMask(candidates, [0.6, 0.9, 0.99], 3, 1, 0, 0) ?? [])).toEqual([255, 255, 0]);
    expect(Array.from(bestObjectMask(candidates, [0.6, 0.9, 0.99], 3, 1, 2, 0) ?? [])).toEqual([0, 0, 255]);
  });

  it('rejects malformed masks and out-of-range points', () => {
    expect(bestObjectMask(new Uint8Array([1, 0]), [0.9], 3, 1, 0, 0)).toBeNull();
    expect(bestObjectMask(new Uint8Array([1]), [0.9], 0.5, 2, 0, 0)).toBeNull();
    expect(bestObjectMask(new Uint8Array([1, 0, 0]), [0.9], 3, 1, -1, 0)).toBeNull();
  });

  it('rejects masks that do not contain the clicked object', () => {
    expect(bestObjectMask(new Uint8Array([1, 0, 0]), [0.9], 3, 1, 1, 0)).toBeNull();
  });

  it('labels the selection coordinates and cancellation control', () => {
    expect(html).toContain('for="smartX"');
    expect(html).toContain('for="smartY"');
    expect(html).toContain('id="smartCancel"');
  });
});

describe('Paint raster layers', () => {
  it('selects disconnected objects of the same color without selecting the background', () => {
    const rgba = new Uint8Array([255, 255, 255, 255, 0, 0, 0, 255, 255, 255, 255, 255]);
    expect(Array.from(flood(rgba, 3, 1, 0, 0, 0, false))).toEqual([255, 0, 255]);
    expect(Array.from(flood(rgba, 3, 1, 0, 0, 0, true))).toEqual([255, 0, 0]);
  });

  it('calculates an object bounding box from nontransparent pixels', () => {
    const data = new Uint8ClampedArray(4 * 3 * 4);
    data[(1 * 4 + 1) * 4 + 3] = 255;
    data[(2 * 4 + 2) * 4 + 3] = 128;
    const canvas = { width: 4, height: 3, getContext: () => ({ getImageData: () => ({ data }) }) };
    expect(pixelBounds(canvas)).toEqual({ x: 1, y: 1, w: 2, h: 2 });
    data.fill(0);
    expect(pixelBounds(canvas)).toBeNull();
  });

  it('validates editable text metadata and retains custom font family names', () => {
    const text = { value: 'Object', font: 'My Custom Font', color: '#ffffff', x: 1, y: 2, sx: 1, sy: 1, size: 32 };
    expect(validText(text)).toBe(true);
    expect(validText({ ...text, size: -1 })).toBe(false);
    expect(validText({ ...text, sx: 0 })).toBe(false);
  });
});
