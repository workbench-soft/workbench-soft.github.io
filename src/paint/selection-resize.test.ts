import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { describe, expect, it, vi } from 'vitest';
import { previewSelectionResize, resizeDirtyRegion } from './engine/selection-resize';

function context() {
  const operations: string[] = [];
  const mock = {
    globalAlpha: 1,
    globalCompositeOperation: 'source-over',
    imageSmoothingQuality: 'low',
    save: vi.fn(),
    restore: vi.fn(),
    resetTransform: vi.fn(),
    clearRect: vi.fn(),
    drawImage: vi.fn(() => operations.push(mock.globalCompositeOperation)),
  };
  return { mock, operations, ctx: mock as unknown as CanvasRenderingContext2D };
}

describe('Paint typed selection resize', () => {
  const bounds = { x: 10, y: 20, w: 15, h: 10 };
  const target = { x: 12, y: 18, w: 20, h: 14 };
  const sourceCanvas = { width: 100, height: 80 } as HTMLCanvasElement;
  const stencil = {} as HTMLCanvasElement;
  const pixels = {} as HTMLCanvasElement;
  const gesture = { bounds, target, sourceCanvas, stencil, pixels };

  it('clips the original, previous and next footprints to the canvas', () => {
    expect(resizeDirtyRegion(bounds, target, { x: -3, y: 70, w: 110, h: 20 }, 100, 80)).toEqual({
      x: 0,
      y: 16,
      w: 100,
      h: 64,
    });
  });

  it('rebuilds only the dirty region and applies the cut before scaled pixels', () => {
    const layer = context();
    const mask = context();
    const next = { x: 14, y: 21, w: 18, h: 15 };
    const region = previewSelectionResize(layer.ctx, mask.ctx, gesture, next);
    expect(region).toEqual({ x: 8, y: 16, w: 26, h: 22 });
    expect(layer.mock.clearRect).toHaveBeenCalledWith(8, 16, 26, 22);
    expect(layer.mock.drawImage.mock.calls).toHaveLength(3);
    expect(layer.mock.drawImage).toHaveBeenNthCalledWith(1, sourceCanvas, 8, 16, 26, 22, 8, 16, 26, 22);
    expect(layer.operations).toEqual(['source-over', 'destination-out', 'source-over']);
    expect(layer.mock.drawImage).toHaveBeenLastCalledWith(pixels, 14, 21, 18, 15);
    expect(mask.mock.drawImage).toHaveBeenCalledWith(stencil, 14, 21, 18, 15);
    expect(layer.mock.restore).toHaveBeenCalledOnce();
  });

  it('restores the original raster without blending when returning to the starting bounds', () => {
    const layer = context();
    const mask = context();
    previewSelectionResize(layer.ctx, mask.ctx, gesture, { ...bounds });
    expect(layer.operations).toEqual(['source-over']);
    expect(layer.mock.drawImage).toHaveBeenCalledOnce();
    expect(mask.mock.drawImage).toHaveBeenCalledWith(stencil, 10, 20, 15, 10);
  });

  it('skips rendering when the union is entirely outside the document', () => {
    const layer = context();
    const mask = context();
    const outside = { x: 110, y: 100, w: 10, h: 10 };
    const region = previewSelectionResize(
      layer.ctx,
      mask.ctx,
      { ...gesture, bounds: outside, target: outside },
      outside,
    );
    expect(region).toEqual({ x: 100, y: 80, w: 0, h: 0 });
    expect(layer.mock.drawImage).not.toHaveBeenCalled();
    expect(mask.mock.clearRect).not.toHaveBeenCalled();
  });
});

it('keeps standalone selection resize synchronized with TypeScript', () => {
  const source = readFileSync(new URL('./engine/selection-resize.ts', import.meta.url), 'utf8');
  const runtime = readFileSync(new URL('../../public/paint/modules/selection-resize.js', import.meta.url), 'utf8');
  const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
  const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;
  expect(compile(runtime)).toBe(compile(source));
});
