import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { expect, it } from 'vitest';
import { sampleInpaintPreview } from './engine/inpaint-preview-sampling';

it('samples only the requested Inpaint bounds and preserves RGBA channels', () => {
  const data = new Uint8ClampedArray([
    0, 0, 0, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28,
    29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44,
  ]);
  const sample = sampleInpaintPreview({ data, width: 4, height: 3 } as ImageData, {
    left: 1,
    top: 1,
    width: 2,
    height: 2,
  });
  expect(sample).toEqual({
    width: 2,
    height: 2,
    data: new Uint8ClampedArray([17, 18, 19, 20, 21, 22, 23, 24, 33, 34, 35, 36, 37, 38, 39, 40]),
  });
});

it('caps large preview samples to 384 pixels on the longest axis', () => {
  const data = new Uint8ClampedArray(768 * 384 * 4);
  const sample = sampleInpaintPreview({ data, width: 768, height: 384 } as ImageData, {
    left: 0,
    top: 0,
    width: 768,
    height: 384,
  });
  expect(sample).toMatchObject({ width: 384, height: 192 });
});

it('keeps the standalone sampling runtime synchronized with TypeScript', () => {
  const source = readFileSync(new URL('./engine/inpaint-preview-sampling.ts', import.meta.url), 'utf8');
  const runtime = readFileSync(
    new URL('../../public/paint/modules/inpaint-preview-sampling.js', import.meta.url),
    'utf8',
  );
  const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
  const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;
  expect(compile(runtime)).toBe(compile(source));
});
