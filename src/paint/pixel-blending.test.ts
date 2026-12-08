import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';
import { samePixels } from './engine/pixel-blending';

describe('Paint exact pixel comparison', () => {
  it('compares all channels of a full 8 MP raster, including the last pixel', () => {
    const a = new Uint8ClampedArray(4000 * 2000 * 4);
    const b = a.slice();
    expect(samePixels(a, b)).toBe(true);
    for (const i of [0, 1, 2, 3, b.length - 4, b.length - 3, b.length - 2, b.length - 1]) {
      b[i] = 255;
      expect(samePixels(a, b)).toBe(false);
      b[i] = 0;
    }
    expect(samePixels(a, b)).toBe(true);
  });

  it('ignores bytes outside aligned subviews even with different offsets', () => {
    const a = new Uint8ClampedArray([99, 99, 99, 99, 1, 2, 3, 4, 5, 6, 7, 8, 99]);
    const b = new Uint8ClampedArray([88, 88, 88, 88, 88, 88, 88, 88, 1, 2, 3, 4, 5, 6, 7, 8, 88]);
    expect(samePixels(a.subarray(4, 12), b.subarray(8, 16))).toBe(true);
    b[15] = 9;
    expect(samePixels(a.subarray(4, 12), b.subarray(8, 16))).toBe(false);
  });

  it('compares unaligned and partial views exactly at every byte', () => {
    for (let offset = 0; offset < 4; offset++) {
      for (let length = 0; length < 16; length++) {
        const a = new Uint8ClampedArray(length + offset + 4).subarray(offset, offset + length);
        const b = new Uint8ClampedArray(length + 7).subarray(3, 3 + length);
        expect(samePixels(a, b)).toBe(true);
        for (let i = 0; i < length; i++) {
          b[i] = 1;
          expect(samePixels(a, b)).toBe(false);
          b[i] = 0;
        }
      }
    }
  });

  it('rejects different lengths and accepts empty views', () => {
    expect(samePixels(new Uint8ClampedArray(3), new Uint8ClampedArray(4))).toBe(false);
    expect(samePixels(new Uint8ClampedArray(0), new Uint8ClampedArray(0))).toBe(true);
  });

  it('keeps the standalone runtime synchronized with TypeScript', () => {
    const source = readFileSync(new URL('./engine/pixel-blending.ts', import.meta.url), 'utf8');
    const runtime = readFileSync(new URL('../../public/paint/modules/pixel-blending.js', import.meta.url), 'utf8');
    const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
    const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;
    expect(compile(runtime)).toBe(compile(source));
  });
});
