import { describe, expect, it, vi } from 'vitest';
import { sampleSmartSource, smartMaskSurface } from './engine/smart-selection-raster';

function surface() {
  const pixels = new Uint8ClampedArray(8);
  const context = {
    drawImage: vi.fn(),
    getImageData: vi.fn(() => ({ data: pixels })),
    createImageData: vi.fn(() => ({ data: new Uint8ClampedArray(8) })),
    putImageData: vi.fn(),
  };
  const canvas = { width: 0, height: 0, getContext: vi.fn(() => context) } as unknown as HTMLCanvasElement;
  return { pixels, context, canvas, makeCanvas: () => canvas };
}

describe('Paint smart selection raster adapter', () => {
  it('samples the full active raster into the worker dimensions without selection clipping', () => {
    const f = surface();
    const source = {} as HTMLCanvasElement;
    expect(sampleSmartSource(source, 2, 1, f.makeCanvas)).toBe(f.pixels);
    expect(f.canvas).toMatchObject({ width: 2, height: 1 });
    expect(f.canvas.getContext).toHaveBeenCalledWith('2d', { willReadFrequently: true });
    expect(f.context.drawImage).toHaveBeenCalledWith(source, 0, 0, 2, 1);
    expect(f.context.getImageData).toHaveBeenCalledWith(0, 0, 2, 1);
  });

  it('reconstructs the worker mask as alpha without changing the transferred coverage', () => {
    const f = surface();
    const coverage = new Uint8Array([128, 255]);
    expect(smartMaskSurface(coverage, 2, 1, f.makeCanvas)).toBe(f.canvas);
    expect(f.context.putImageData).toHaveBeenCalledWith(
      { data: new Uint8ClampedArray([0, 0, 0, 128, 0, 0, 0, 255]) },
      0,
      0,
    );
    expect([...coverage]).toEqual([128, 255]);
  });
});
