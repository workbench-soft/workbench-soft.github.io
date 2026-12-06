import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';
import { applyInpaintPatch, planInpaintCrop } from './engine/inpaint-crop';

describe('Paint inpaint crop engine', () => {
  it('clamps local repair to the canvas while keeping private AI crops square', () => {
    const bounds = { left: 0, top: 0, width: 10, height: 20 };
    expect(planInpaintCrop(bounds, 100, 100, false, false)).toEqual({
      x: 0,
      y: 0,
      cropWidth: 42,
      cropHeight: 52,
      width: 42,
      height: 52,
    });
    expect(planInpaintCrop(bounds, 100, 100, false, true)).toEqual({
      x: -37,
      y: -32,
      cropWidth: 84,
      cropHeight: 84,
      width: 84,
      height: 84,
    });
  });

  it('pads texture context and caps neural input without changing original crop bounds', () => {
    const bounds = { left: 200, top: 200, width: 1000, height: 500 };
    const result = planInpaintCrop(bounds, 4000, 3000, true, true);
    expect(result.cropWidth).toBe(4000);
    expect(result.cropHeight).toBe(4000);
    expect(result.width).toBe(1024);
    expect(result.height).toBe(1024);
  });

  it('blends only the matching full-image coverage, preserving unselected pixels', () => {
    const original = new Uint8ClampedArray([10, 20, 30, 255, 40, 50, 60, 255]);
    const generated = new Uint8ClampedArray([100, 110, 120, 255, 140, 150, 160, 255]);
    const coverage = new Uint8ClampedArray(4 * 3 * 2);
    coverage[(1 * 3 + 2) * 4 + 3] = 255;
    applyInpaintPatch(original, generated, coverage, { left: 1, top: 1, width: 2, height: 1 }, 3);
    expect([...original]).toEqual([10, 20, 30, 255, 140, 150, 160, 255]);
  });

  it('keeps the standalone runtime synchronized with TypeScript', () => {
    const source = readFileSync(new URL('./engine/inpaint-crop.ts', import.meta.url), 'utf8');
    const runtime = readFileSync(new URL('../../public/paint/modules/inpaint-crop.js', import.meta.url), 'utf8');
    const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
    const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;
    expect(compile(runtime)).toBe(compile(source));
  });
});
