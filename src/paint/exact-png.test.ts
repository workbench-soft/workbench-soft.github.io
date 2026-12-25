import { expect, it, vi } from 'vitest';
import { encodeExactPng } from './editor/exact-png';

const native = new Blob(['native'], { type: 'image/png' });
const exact = new Blob(['exact'], { type: 'image/png' });
const context = {};
const canvas = {
  width: 6,
  height: 4,
  getContext: () => context,
  toBlob: (done: BlobCallback) => done(native),
} as unknown as HTMLCanvasElement;
type Load = NonNullable<Parameters<typeof encodeExactPng>[1]>;

it('writes the PNG from the straight pixels of the canvas', async () => {
  const encodeRgbaPng = vi.fn(async () => exact);
  expect(await encodeExactPng(canvas, (async () => ({ encodeRgbaPng })) as unknown as Load)).toBe(exact);
  expect(encodeRgbaPng).toHaveBeenCalledWith(context, 6, 4);
});

it('uses the writer of the browser when its own one is missing or not supported', async () => {
  expect(await encodeExactPng(canvas, () => Promise.reject(new Error('offline')))).toBe(native);
  const unsupported = async () => ({ encodeRgbaPng: async () => undefined });
  expect(await encodeExactPng(canvas, unsupported as unknown as Load)).toBe(native);
});
