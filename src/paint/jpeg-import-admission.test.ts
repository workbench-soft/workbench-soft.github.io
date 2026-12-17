import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { describe, expect, it, vi } from 'vitest';
import { assertJpegImportSize, readJpegSize } from './engine/jpeg-import-admission';
import { localPhotoPixels } from './engine/raster-limits';

function jpeg(width: number, height: number, marker = 0xc0) {
  // APP1 metadata and a filled marker prefix precede the frame header.
  const frame = new Uint8Array([255, marker, 0, 8, 8, 0, 0, 0, 0, 1]);
  const view = new DataView(frame.buffer);
  view.setUint16(5, height);
  view.setUint16(7, width);
  return new Blob([new Uint8Array([255, 216, 255, 225, 0, 4, 42, 42, 255]), frame], { type: 'image/jpeg' });
}

describe('JPEG header admission before native decoding', () => {
  it.each([
    [8256, 5504],
    [5504, 8256],
    [10000, 5000],
  ])('accepts %i × %i in baseline and progressive frames', async (width, height) => {
    for (const marker of [0xc0, 0xc2]) {
      const file = jpeg(width, height, marker);
      await expect(readJpegSize(file)).resolves.toEqual({ width, height });
      await expect(assertJpegImportSize(file, localPhotoPixels)).resolves.toBeUndefined();
    }
  });

  it.each([
    [10001, 5000],
    [16385, 1],
  ])('rejects oversized %i × %i before decoding', async (width, height) => {
    await expect(assertJpegImportSize(jpeg(width, height), localPhotoPixels)).rejects.toThrow('50 megapixels');
  });

  it('skips metadata without reading the whole file', async () => {
    const file = jpeg(8256, 5504);
    const full = vi.spyOn(file, 'arrayBuffer');
    const slice = vi.spyOn(file, 'slice');
    await readJpegSize(file);
    expect(full).not.toHaveBeenCalled();
    expect(slice.mock.calls.every(([start = 0, end = 0]) => end - start <= 9)).toBe(true);
  });

  it.each([
    new Blob([]),
    new Blob([new Uint8Array([255, 216, 255, 225, 0, 0])]),
    new Blob([new Uint8Array([255, 216, 255, 192, 0, 8])]),
    jpeg(8256, 0),
  ])('defers unrecognized or truncated headers to the native decoder', async (file) => {
    await expect(readJpegSize(file)).resolves.toBeUndefined();
  });
});

it('keeps the generated JPEG admission module synchronized', () => {
  const source = readFileSync(new URL('./engine/jpeg-import-admission.ts', import.meta.url), 'utf8');
  const runtime = readFileSync(new URL('../../public/paint/modules/jpeg-import-admission.js', import.meta.url), 'utf8');
  const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
  const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;
  expect(compile(runtime)).toBe(compile(source));
});
