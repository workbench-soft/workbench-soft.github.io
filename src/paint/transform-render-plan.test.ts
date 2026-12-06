import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';
import { planRasterTransform } from './engine/transform-region';
import type { AffineMatrix } from './engine/raster-transform-source';

describe('Paint retained raster transform planning', () => {
  const bounds = { x: 10, y: 20, w: 10, h: 10 };
  const source = { bounds, matrix: [1, 0, 0, 1, 5, 7] as AffineMatrix };

  it('combines retained translation with old and new preview footprints', () => {
    const plan = planRasterTransform(source, [1, 0, 0, 1, 2, 3], [1, 0, 0, 1, 8, 9], 100, 100);
    expect(plan.matrix).toEqual([1, 0, 0, 1, 13, 16]);
    expect(plan.region).toEqual({ x: 15, y: 28, w: 20, h: 20 });
    expect(source.bounds).toBe(bounds);
  });

  it('uses the initial retained footprint on the first preview', () => {
    const plan = planRasterTransform(source, undefined, [1, 0, 0, 1, -3, -4], 100, 100);
    expect(plan.matrix).toEqual([1, 0, 0, 1, 2, 3]);
    expect(plan.region).toEqual({ x: 10, y: 21, w: 17, h: 18 });
  });

  it('requires a full redraw after rotation or scaling', () => {
    const rotated = { bounds, matrix: [0, 1, -1, 0, 5, 7] as AffineMatrix };
    const plan = planRasterTransform(rotated, null, [1, 0, 0, 1, 8, 9], 100, 100);
    expect(plan.region).toBeNull();
    expect(plan.matrix).toEqual([0, 1, -1, 0, 13, 16]);
    expect(planRasterTransform(source, null, [2, 0, 0, 2, 0, 0], 100, 100).region).toBeNull();
  });
});

it('keeps standalone transform region synchronized with TypeScript', () => {
  const source = readFileSync(new URL('./engine/transform-region.ts', import.meta.url), 'utf8');
  const runtime = readFileSync(new URL('../../public/paint/modules/transform-region.js', import.meta.url), 'utf8');
  const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
  const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;
  expect(compile(runtime)).toBe(compile(source));
});
