import { expect, it, vi } from 'vitest';
import { featherMask } from './mask-feather.js';

it('uses the mask owner document for blur probes and result canvases', () => {
  const context = {
    filter: 'none',
    fillRect: vi.fn(),
    drawImage: vi.fn(),
    getImageData: vi.fn((x: number) => ({
      data: new Uint8ClampedArray([0, 0, 0, x === 4 ? 128 : 64]),
    })),
  } as unknown as CanvasRenderingContext2D;
  const createCanvas = () => ({
    width: 0,
    height: 0,
    getContext: vi.fn(() => context),
  }) as unknown as HTMLCanvasElement;
  const source = createCanvas();
  const probe = createCanvas();
  const result = createCanvas();
  const ownerDocument = {
    createElement: vi.fn()
      .mockReturnValueOnce(source)
      .mockReturnValueOnce(probe)
      .mockReturnValueOnce(result),
  } as unknown as Document;
  const mask = {
    width: 9,
    height: 9,
    ownerDocument,
  } as HTMLCanvasElement;

  expect(featherMask(mask, 2)).toBe(result);
  expect(ownerDocument.createElement).toHaveBeenCalledTimes(3);
  expect(context.drawImage).toHaveBeenCalledWith(mask, 0, 0);
});
