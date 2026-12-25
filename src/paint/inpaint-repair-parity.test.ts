import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';
import { fillHarmonic } from './engine/inpaint-harmonic';

describe('Paint canonical local repair helpers', () => {
  it.each([
    'inpaint-uniform',
    'inpaint-harmonic',
    'inpaint-donor-area',
    'inpaint-donor-trend',
    'inpaint-donor-search',
    'inpaint-donor',
    'inpaint-seam',
  ])('keeps %s synchronized with canonical TypeScript', (name) => {
    const source = readFileSync(new URL('./engine/' + name + '.ts', import.meta.url), 'utf8');
    const runtime = readFileSync(new URL('../../public/paint/modules/' + name + '.js', import.meta.url), 'utf8');
    const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
    const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;
    expect(compile(runtime)).toBe(compile(source));
  });

  it.each([
    [1, 7],
    [7, 1],
    [7, 5],
    [3, 3],
  ])('preserves known samples and bounded finite colors on a %ix%i grid', (w, h) => {
    const known = new Uint8Array(w * h);
    const values = new Float32Array(w * h * 4);
    known[0] = known[w * h - 1] = 1;
    values.set([10, 20, 30, 255]);
    values.set([90, 100, 110, 255], (w * h - 1) * 4);
    const before = known.slice();
    fillHarmonic(w, h, known, values);
    expect(known).toEqual(before);
    expect(values.slice(0, 4)).toEqual(new Float32Array([10, 20, 30, 255]));
    expect(values.slice(-4)).toEqual(new Float32Array([90, 100, 110, 255]));
    for (let i = 0; i < values.length; i += 4) {
      expect(values[i]).toBeGreaterThanOrEqual(10);
      expect(values[i]).toBeLessThanOrEqual(90);
      expect(values[i + 3]).toBe(255);
    }
  });
});
