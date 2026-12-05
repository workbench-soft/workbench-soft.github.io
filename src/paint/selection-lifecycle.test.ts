import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { describe, expect, it, vi } from 'vitest';
import { eraseSelectedPixels, invertSelectionPixels } from './engine/selection-lifecycle';

function surface() {
  const calls: unknown[] = [];
  const context = {
    globalCompositeOperation: 'source-over',
    fillStyle: '',
    save: vi.fn(),
    restore: vi.fn(),
    drawImage: vi.fn((...args: unknown[]) => calls.push([context.globalCompositeOperation, ...args])),
    fillRect: vi.fn((...args: unknown[]) => calls.push([context.globalCompositeOperation, ...args])),
  };
  const canvas = { width: 0, height: 0, getContext: () => context } as unknown as HTMLCanvasElement;
  return { canvas, calls, context, ctx: context as unknown as CanvasRenderingContext2D };
}

describe('Paint selection raster lifecycle', () => {
  it('erases only pixels covered by the selection mask', () => {
    const target = surface();
    const mask = surface();
    eraseSelectedPixels(target.ctx, mask.canvas);
    expect(target.calls).toEqual([['destination-out', mask.canvas, 0, 0]]);
    expect(target.context.save).toHaveBeenCalledOnce();
    expect(target.context.restore).toHaveBeenCalledOnce();
  });

  it('inverts the entire mask using xor compositing', () => {
    const target = surface();
    invertSelectionPixels(target.ctx, 12, 16);
    expect(target.calls).toEqual([['xor', 0, 0, 12, 16]]);
    expect(target.context.fillStyle).toBe('#fff');
    expect(target.context.restore).toHaveBeenCalledOnce();
  });

  it('restores canvas state when a raster operation fails', () => {
    const target = surface();
    target.context.drawImage.mockImplementation(() => {
      throw new Error('Raster unavailable');
    });
    expect(() => eraseSelectedPixels(target.ctx, surface().canvas)).toThrow('Raster unavailable');
    expect(target.context.restore).toHaveBeenCalledOnce();
  });

  it('keeps the standalone runtime synchronized with TypeScript', () => {
    const source = readFileSync(new URL('./engine/selection-lifecycle.ts', import.meta.url), 'utf8');
    const runtime = readFileSync(new URL('../../public/paint/modules/selection-lifecycle.js', import.meta.url), 'utf8');
    const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
    const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;
    expect(compile(runtime)).toBe(compile(source));
  });
});
