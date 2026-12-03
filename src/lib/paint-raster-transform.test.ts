import { describe, expect, it, vi } from 'vitest';
import { drawRasterTransform, sourceCrop } from '../../public/paint/modules/raster-transform.js';

function context() {
  return {
    canvas: { width: 1000, height: 800 },
    save: vi.fn(),
    restore: vi.fn(),
    resetTransform: vi.fn(),
    clearRect: vi.fn(),
    transform: vi.fn(),
    drawImage: vi.fn(),
  };
}

describe('Bounded raster transforms', () => {
  it('draws only the original object footprint with interpolation padding', () => {
    const ctx = context();
    const source = { width: 1000, height: 800 };
    const matrix = [1, 0, 0, 1, 20, 10];
    const region = { x: 98, y: 98, w: 48, h: 38 };
    drawRasterTransform(ctx, source, matrix, region, { x: 100, y: 100, w: 24, h: 24 });
    expect(ctx.clearRect).toHaveBeenCalledWith(98, 98, 48, 38);
    expect(ctx.drawImage).toHaveBeenCalledWith(source, 98, 98, 28, 28, 98, 98, 28, 28);
    expect(ctx.transform).toHaveBeenCalledWith(...matrix);
    expect(ctx.restore).toHaveBeenCalledOnce();
  });

  it('uses full rendering for rotations and restores context on failure', () => {
    const ctx = context();
    const source = { width: 1000, height: 800 };
    ctx.drawImage.mockImplementationOnce(() => {
      throw Error('draw failed');
    });
    expect(() => drawRasterTransform(ctx, source, [0, 1, -1, 0, 0, 0], null, null)).toThrow('draw failed');
    expect(ctx.clearRect).toHaveBeenCalledWith(0, 0, 1000, 800);
    expect(ctx.drawImage).toHaveBeenCalledWith(source, 0, 0);
    expect(ctx.restore).toHaveBeenCalledOnce();
  });

  it('clips the crop to the source canvas', () => {
    expect(sourceCrop({ x: 0, y: 0, w: 5, h: 6 }, 10, 10)).toEqual({ x: 0, y: 0, w: 7, h: 8 });
    expect(sourceCrop({ x: 99, y: 99, w: 1, h: 1 }, 100, 100)).toEqual({ x: 97, y: 97, w: 3, h: 3 });
  });
});
