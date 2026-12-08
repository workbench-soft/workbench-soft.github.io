import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';
import {
  applyRasterPatch,
  createRasterPatch,
  replayRasterPatches,
  validateRasterPatch,
} from './engine/collaboration-raster';
import { createRegionPatch } from './engine/collaboration-region';

const rgba = Uint8Array.of(1, 2, 3, 4);
const valid = { start: 0, rgba };

describe('Paint canonical raster patch admission', () => {
  it.each([
    null,
    {},
    { start: 0, rgba },
    { start: 1, rgba: new Uint8ClampedArray(rgba) },
    { start: 1, rgba: new Uint8Array(0) },
    { start: 1, rgba: new Uint8Array(3) },
    { start: 2, rgba },
    { start: 1.5, rgba },
  ])('validates the entire untrusted batch before mutating either byte array type: %j', (invalid) => {
    const patch: unknown = { pixelCount: 2, runs: [valid, invalid] };
    const plain = new Uint8Array(8);
    const clamped = new Uint8ClampedArray(8);
    expect(() => applyRasterPatch(plain, patch)).toThrow();
    expect(() => applyRasterPatch(clamped, patch)).toThrow();
    expect(plain).toEqual(new Uint8Array(8));
    expect(clamped).toEqual(new Uint8ClampedArray(8));
  });

  it('narrows an admitted unknown patch and preserves the target identity', () => {
    const patch: unknown = { pixelCount: 1, runs: [valid] };
    validateRasterPatch(patch, 1);
    const target = new Uint8Array(4);
    expect(applyRasterPatch(target, patch)).toBe(target);
    expect(target).toEqual(rgba);
    expect(replayRasterPatches(new Uint8Array(4), new Set([patch]))).toEqual(new Uint8ClampedArray(rgba));
  });

  it('retains cropped absolute positions and copies the source bytes', () => {
    const base = new Uint8Array(8);
    const edited = Uint8Array.of(0, 0, 0, 0, ...rgba);
    const patch = createRegionPatch(base, edited, 8192, 8192, { x: 8190, y: 8191, w: 2, h: 1 });
    const full = createRasterPatch(base, edited);
    edited.fill(0);
    expect(patch).toEqual({ pixelCount: 8192 * 8192, runs: [{ start: 8192 * 8192 - 1, rgba }] });
    expect(full).toEqual({ pixelCount: 2, runs: [{ start: 1, rgba }] });
    expect(base).toEqual(new Uint8Array(8));
  });

  it.each(['collaboration-raster', 'collaboration-region'])(
    'keeps %s synchronized with its standalone module',
    (name) => {
      const source = readFileSync(new URL('./engine/' + name + '.ts', import.meta.url), 'utf8');
      const runtime = readFileSync(new URL('../../public/paint/modules/' + name + '.js', import.meta.url), 'utf8');
      const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
      const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;
      expect(compile(runtime)).toBe(compile(source));
    },
  );
});
