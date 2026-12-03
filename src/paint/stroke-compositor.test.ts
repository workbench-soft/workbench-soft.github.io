import { describe, expect, it, vi } from 'vitest';
import { createStrokeCompositor } from './engine/stroke-compositor';

const makeContext = () => ({
  clearRect: vi.fn(),
  drawImage: vi.fn(),
  save: vi.fn(),
  restore: vi.fn(),
  globalCompositeOperation: 'source-over',
  globalAlpha: 1,
});

describe('Paint stroke compositing', () => {
  it('applies a soft mask to a scratch canvas, never to the accumulating stroke', () => {
    const ctx = makeContext();
    const scratch = makeContext();
    const masked = { width: 0, height: 0, getContext: () => scratch };
    const layer = { width: 32, height: 32 };
    const mask = {};
    const base = {};
    const composite = createStrokeCompositor(
      () => masked as unknown as HTMLCanvasElement,
      layer as HTMLCanvasElement,
      mask as HTMLCanvasElement,
    );
    composite(ctx as unknown as CanvasRenderingContext2D, base as HTMLCanvasElement, false, 0.5, true);
    composite(ctx as unknown as CanvasRenderingContext2D, base as HTMLCanvasElement, false, 0.5, true);
    expect(scratch.drawImage.mock.calls).toEqual([
      [layer, 0, 0],
      [mask, 0, 0],
      [layer, 0, 0],
      [mask, 0, 0],
    ]);
    expect(ctx.drawImage.mock.calls).toEqual([
      [base, 0, 0],
      [masked, 0, 0],
      [base, 0, 0],
      [masked, 0, 0],
    ]);
  });
  it('crops every input to the dirty rectangle and uses destination-out for erasing', () => {
    const ctx = makeContext();
    const scratch = makeContext();
    const masked = { width: 0, height: 0, getContext: () => scratch };
    const layer = { width: 32, height: 32 };
    const mask = {};
    const base = {};
    const composite = createStrokeCompositor(
      () => masked as unknown as HTMLCanvasElement,
      layer as HTMLCanvasElement,
      mask as HTMLCanvasElement,
    );
    const region = { x: 2, y: 3, w: 5, h: 6 };
    composite(ctx as unknown as CanvasRenderingContext2D, base as HTMLCanvasElement, true, 0.25, true, region);
    expect(ctx.clearRect).toHaveBeenCalledWith(2, 3, 5, 6);
    expect(ctx.drawImage.mock.calls).toEqual([
      [base, 2, 3, 5, 6, 2, 3, 5, 6],
      [masked, 2, 3],
    ]);
    expect(scratch.drawImage.mock.calls).toEqual([
      [layer, 2, 3, 5, 6, 0, 0, 5, 6],
      [mask, 2, 3, 5, 6, 0, 0, 5, 6],
    ]);
    expect(ctx.globalCompositeOperation).toBe('destination-out');
    expect(ctx.globalAlpha).toBe(0.25);
    expect([masked.width, masked.height]).toEqual([5, 6]);
  });
});
