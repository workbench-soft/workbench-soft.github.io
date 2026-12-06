import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { describe, expect, it, vi } from 'vitest';
import { captureSelectionRaster } from './engine/selection-resize';

function surface() {
  const draws: { args: unknown[]; mode: string }[] = [];
  const context = {
    globalCompositeOperation: 'source-over',
    drawImage: (...args: unknown[]) => {
      draws.push({ args, mode: context.globalCompositeOperation });
    },
  };
  const canvas = { width: 0, height: 0, getContext: () => context } as unknown as HTMLCanvasElement;
  return { canvas, draws };
}

describe('Selection resize preparation', () => {
  it('captures only the bounded raster and masks it with the original selection alpha', () => {
    const pixels = surface();
    const stencil = surface();
    const makeCanvas = vi.fn().mockReturnValueOnce(pixels.canvas).mockReturnValueOnce(stencil.canvas);
    const source = surface().canvas;
    const mask = surface().canvas;
    const captured = captureSelectionRaster(makeCanvas, source, mask, { x: 8, y: 12, w: 20, h: 30 });
    expect(captured).toEqual({ pixels: pixels.canvas, stencil: stencil.canvas });
    expect(makeCanvas).toHaveBeenCalledTimes(2);
    expect(pixels.canvas).toMatchObject({ width: 20, height: 30 });
    expect(stencil.canvas).toMatchObject({ width: 20, height: 30 });
    expect(stencil.draws).toEqual([{ args: [mask, -8, -12], mode: 'source-over' }]);
    expect(pixels.draws).toEqual([
      { args: [source, -8, -12], mode: 'source-over' },
      { args: [stencil.canvas, 0, 0], mode: 'destination-in' },
    ]);
  });
});

it('keeps standalone selection resize synchronized with TypeScript', () => {
  const source = readFileSync(new URL('./engine/selection-resize.ts', import.meta.url), 'utf8');
  const runtime = readFileSync(new URL('../../public/paint/modules/selection-resize.js', import.meta.url), 'utf8');
  const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
  const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;
  expect(compile(runtime)).toBe(compile(source));
});
