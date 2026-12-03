import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { describe, expect, it, vi } from 'vitest';
import { copyRasterSurface, createRasterSurface } from './engine/raster-surface';

function fixture() {
  const context = { drawImage: vi.fn() };
  const canvas = { width: 0, height: 0, getContext: vi.fn(() => context) };
  const makeCanvas = vi.fn(() => canvas as unknown as HTMLCanvasElement);
  return { canvas, context, makeCanvas };
}

describe('Paint raster surfaces', () => {
  it('allocates a correctly sized surface with a default 2D context', () => {
    const { canvas, context, makeCanvas } = fixture();
    const surface = createRasterSurface(makeCanvas, 32, 64);
    expect(makeCanvas).toHaveBeenCalledOnce();
    expect(surface.canvas).toBe(canvas);
    expect(surface.context).toBe(context);
    expect(canvas).toMatchObject({ width: 32, height: 64 });
    expect(canvas.getContext).toHaveBeenCalledWith('2d');
    expect(context.drawImage).not.toHaveBeenCalled();
  });

  it('copies the source once without mutating the original and enables frequent readback', () => {
    const { canvas, context, makeCanvas } = fixture();
    const source = { width: 16, height: 8 } as HTMLCanvasElement;
    const result = copyRasterSurface(makeCanvas, source, 16, 8, true);
    expect(result.canvas).not.toBe(source);
    expect(canvas.getContext).toHaveBeenCalledWith('2d', { willReadFrequently: true });
    expect(context.drawImage).toHaveBeenCalledExactlyOnceWith(source, 0, 0);
    expect(source).toEqual({ width: 16, height: 8 });
  });

  it('fails explicitly if the browser cannot allocate a 2D context', () => {
    const makeCanvas = () => ({ width: 0, height: 0, getContext: () => null }) as unknown as HTMLCanvasElement;
    expect(() => createRasterSurface(makeCanvas, 1, 1)).toThrow('Canvas 2D context is unavailable.');
  });
});

it('keeps the standalone raster runtime synchronized with TypeScript', () => {
  const source = readFileSync(new URL('./engine/raster-surface.ts', import.meta.url), 'utf8');
  const runtime = readFileSync(new URL('../../public/paint/modules/raster-surface.js', import.meta.url), 'utf8');
  const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
  const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;
  expect(compile(runtime)).toBe(compile(source));
});
