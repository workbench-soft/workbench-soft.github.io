import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';
import { equalGap } from './engine/equal-gap';
import { flood } from './engine/flood-fill';

const modules = [
  'flood-fill',
  'paint-fill',
  'history-budget',
  'equal-gap',
  'smart-snap',
  'selection-move',
  'inpaint',
  'file-drop',
  'file-drop-policy',
  'file-drop-dialog',
];

describe('Paint canonical raster and geometry helpers', () => {
  it.each(modules)('keeps %s synchronized with canonical TypeScript', (name) => {
    const source = readFileSync(new URL('./engine/' + name + '.ts', import.meta.url), 'utf8');
    const runtime = readFileSync(new URL('../../public/paint/modules/' + name + '.js', import.meta.url), 'utf8');
    const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
    const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;
    expect(compile(runtime)).toBe(compile(source));
  });

  it('respects RGBA tolerance, disconnected regions and selection barriers', () => {
    const pixels = new Uint8ClampedArray(20).fill(255);
    pixels[7] = 200;
    const allowed = (i: number) => i !== 2;
    expect(flood(pixels, 5, 1, 0, 0, 55, true, allowed)).toEqual(Uint8Array.from([255, 255, 0, 0, 0]));
    expect(flood(pixels, 5, 1, 0, 0, 54, false, allowed)).toEqual(Uint8Array.from([255, 0, 0, 255, 255]));
    expect(flood(pixels, 5, 1, -1, 0, 255, true)).toEqual(new Uint8Array(5));
  });

  it('uses only overlapping neighbors and preserves screen-space tolerance on either axis', () => {
    const bounds = { x: 51, y: 10, w: 20, h: 20 };
    const objects = [
      { x: 10, y: 10, w: 20, h: 20 },
      { x: 90, y: 10, w: 20, h: 20 },
      { x: 35, y: 40, w: 10, h: 10 },
    ];
    expect(equalGap(bounds, objects, 'x', 1)).toEqual({ index: 0, target: 50, delta: -1, gap: 20 });
    expect(equalGap(bounds, objects, 'x', 0)).toBeNull();
    const transpose = ({ x, y, w, h }: typeof bounds) => ({ x: y, y: x, w: h, h: w });
    expect(equalGap(transpose(bounds), objects.map(transpose), 'y', 1)).toEqual({
      index: 0,
      target: 50,
      delta: -1,
      gap: 20,
    });
  });
});
