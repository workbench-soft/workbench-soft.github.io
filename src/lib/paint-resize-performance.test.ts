import { describe, expect, it, vi } from 'vitest';
import { createLayerBoundsCache } from '../../public/paint/modules/pixel-bounds.js';
import { previewSelectionResize, resizeDirtyRegion } from '../../public/paint/modules/selection-resize.js';

describe('Paint resize performance', () => {
  it('limits the dirty rectangle to the original, previous and new bounds', () => {
    const original = { x: 10, y: 20, w: 30, h: 40 };
    const previous = { x: 8, y: 18, w: 45, h: 50 };
    const next = { x: 12.5, y: 22.5, w: 5, h: 7 };
    expect(resizeDirtyRegion(original, previous, next, 4000, 2000)).toEqual({
      x: 6,
      y: 16,
      w: 49,
      h: 54,
    });
  });

  it('clips fractional and off-canvas bounds', () => {
    const original = { x: 0, y: 0, w: 10, h: 10 };
    const next = { x: -3.5, y: -4.5, w: 104, h: 105 };
    expect(resizeDirtyRegion(original, original, next, 100, 100)).toEqual({ x: 0, y: 0, w: 100, h: 100 });
  });

  it('restores the source from a bounded canvas region without reading image data', () => {
    const ctx = { save: vi.fn(), restore: vi.fn(), resetTransform: vi.fn(), clearRect: vi.fn(), drawImage: vi.fn() };
    const mask = { clearRect: vi.fn(), drawImage: vi.fn() };
    const sourceCanvas = { width: 4000, height: 2000 };
    const bounds = { x: 10, y: 20, w: 30, h: 40 };
    const target = { ...bounds, w: 60 };
    const next = { ...bounds, w: 15 };
    const pixels = {};
    const stencil = {};
    const region = previewSelectionResize(ctx, mask, { sourceCanvas, bounds, target, pixels, stencil }, next);
    expect(region).toEqual({ x: 8, y: 18, w: 64, h: 44 });
    expect(ctx.clearRect).toHaveBeenCalledWith(8, 18, 64, 44);
    expect(ctx.drawImage.mock.calls).toEqual([
      [sourceCanvas, 8, 18, 64, 44, 8, 18, 64, 44],
      [stencil, 10, 20],
      [pixels, 10, 20, 15, 40],
    ]);
    expect(mask.clearRect).toHaveBeenCalledWith(8, 18, 64, 44);
    expect(mask.drawImage).toHaveBeenCalledWith(stencil, 10, 20, 15, 40);
    expect(ctx.restore).toHaveBeenCalledOnce();
  });

  it('restores original pixels without recompositing a feathered selection at its starting bounds', () => {
    const ctx = { save: vi.fn(), restore: vi.fn(), resetTransform: vi.fn(), clearRect: vi.fn(), drawImage: vi.fn() };
    const mask = { clearRect: vi.fn(), drawImage: vi.fn() };
    const sourceCanvas = { width: 100, height: 100 };
    const bounds = { x: 10, y: 20, w: 30, h: 40 };
    const target = { ...bounds, w: 60 };
    const stencil = {};
    previewSelectionResize(ctx, mask, { sourceCanvas, bounds, target, pixels: {}, stencil }, { ...bounds });
    expect(ctx.clearRect).toHaveBeenCalledWith(8, 18, 64, 44);
    expect(ctx.drawImage.mock.calls).toEqual([[sourceCanvas, 8, 18, 64, 44, 8, 18, 64, 44]]);
    expect(mask.drawImage).toHaveBeenCalledWith(stencil, 10, 20, 30, 40);
    expect(ctx.restore).toHaveBeenCalledOnce();
  });

  it('shares cached bounds across metadata changes and caches empty layers', () => {
    const first = {};
    const second = {};
    const read = vi.fn((canvas) => (canvas === first ? { x: 1, y: 1, w: 2, h: 2 } : null));
    const cache = createLayerBoundsCache(read);
    expect(cache.get(first)).toEqual({ x: 1, y: 1, w: 2, h: 2 });
    expect(cache.get(first)).toEqual({ x: 1, y: 1, w: 2, h: 2 });
    expect(cache.get(second)).toBeNull();
    expect(cache.get(second)).toBeNull();
    expect(read).toHaveBeenCalledTimes(2);
    cache.invalidate(first);
    cache.get(first);
    expect(read).toHaveBeenCalledTimes(3);
  });
});
