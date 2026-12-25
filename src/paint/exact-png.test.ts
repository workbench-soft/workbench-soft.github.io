import { expect, it, vi } from 'vitest';
import { encodeExactPng } from './editor/exact-png';
import { encode } from './engine/export-rgba-png';

const native = new Blob(['native'], { type: 'image/png' });
const pixels = { getImageData: () => ({ data: new Uint8ClampedArray([31, 95, 159, 128]) }) };
const canvas = (context: unknown) =>
  ({
    width: 1,
    height: 1,
    getContext: () => context,
    toBlob: (done: BlobCallback) => done(native),
  }) as unknown as HTMLCanvasElement;
type Load = NonNullable<Parameters<typeof encodeExactPng>[1]>;

it('writes the PNG from the straight pixels of the canvas', async () => {
  const load = (async () => ({ encode })) as unknown as Load;
  const png = await encodeExactPng(canvas(pixels), load);
  expect(png).not.toBe(native);
  expect(png?.type).toBe('image/png');
});

it('uses the writer of the browser when its own one is missing or not supported', async () => {
  expect(await encodeExactPng(canvas(pixels), () => Promise.reject(new Error('offline')))).toBe(native);
  expect(await encode(canvas(null))).toBe(native);
  vi.stubGlobal('CompressionStream', undefined);
  expect(await encode(canvas(pixels))).toBe(native);
  vi.unstubAllGlobals();
});
