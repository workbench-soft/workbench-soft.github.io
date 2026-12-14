import { expect, it, vi } from 'vitest';
import { beginMaskGesture } from './inpaint-mask.js';

it('creates mask snapshots in the mask canvas owner document', () => {
  const originalContext = { drawImage: vi.fn() } as unknown as CanvasRenderingContext2D;
  const original = {
    width: 0,
    height: 0,
    getContext: vi.fn(() => originalContext),
  } as unknown as HTMLCanvasElement;
  const maskContext = { clearRect: vi.fn() } as unknown as CanvasRenderingContext2D;
  const scratchContext = { clearRect: vi.fn() } as unknown as CanvasRenderingContext2D;
  const ownerDocument = { createElement: vi.fn(() => original) } as unknown as Document;
  const mask = {
    width: 8,
    height: 6,
    ownerDocument,
    getContext: vi.fn(() => maskContext),
  } as unknown as HTMLCanvasElement;
  const scratch = {
    width: 8,
    height: 6,
    getContext: vi.fn(() => scratchContext),
  } as unknown as HTMLCanvasElement;

  const gesture = beginMaskGesture(mask, scratch, null, { x: 2, y: 3 }, 'paint', undefined, 5);

  expect(ownerDocument.createElement).toHaveBeenCalledWith('canvas');
  expect(gesture.original).toBe(original);
  expect(original.width).toBe(8);
  expect(original.height).toBe(6);
  expect(originalContext.drawImage).toHaveBeenCalledWith(mask, 0, 0);
  expect(scratchContext.clearRect).toHaveBeenCalledWith(0, 0, 8, 6);
});
