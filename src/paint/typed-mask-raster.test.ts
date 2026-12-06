import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { describe, expect, it, vi } from 'vitest';
import { previewMaskStroke, previewMaskTransform, restoreMask } from './engine/inpaint-mask';
import { drawRasterTransform, sourceCrop } from './engine/raster-transform';
import { composeAffine, createRasterTransformCache, transformedBounds } from './engine/raster-transform-source';

const bounds = { x: 10, y: 20, w: 30, h: 40 };

function surface() {
  const mock = {
    canvas: { width: 100, height: 100 },
    clearRect: vi.fn(),
    drawImage: vi.fn(),
    save: vi.fn(),
    restore: vi.fn(),
    resetTransform: vi.fn(),
    transform: vi.fn(),
    globalCompositeOperation: 'source-over',
  };
  const canvas = { width: 100, height: 100, getContext: () => mock } as unknown as HTMLCanvasElement;
  return { canvas, mock, ctx: mock as unknown as CanvasRenderingContext2D };
}

describe('Paint typed mask and retained raster transforms', () => {
  it('composites dirty mask coverage and restores the immutable original on cancellation', () => {
    const mask = surface();
    const original = surface().canvas;
    const scratch = surface().canvas;
    const dirtyRegion = { x: 3, y: 4, w: 5, h: 6 };
    const g = {
      kind: 'inpaintBrush' as const,
      original,
      bounds,
      mode: 'subtract',
      width: 4,
      start: { x: 3, y: 4 },
      last: { x: 3, y: 4 },
      dirtyRegion,
    };
    previewMaskStroke(g, mask.canvas, scratch);
    expect(mask.mock.clearRect).toHaveBeenCalledWith(3, 4, 5, 6);
    expect(mask.mock.drawImage).toHaveBeenNthCalledWith(1, original, 3, 4, 5, 6, 3, 4, 5, 6);
    expect(mask.mock.drawImage).toHaveBeenNthCalledWith(2, scratch, 3, 4, 5, 6, 3, 4, 5, 6);
    expect(mask.mock.globalCompositeOperation).toBe('destination-out');
    expect(g.dirtyRegion).toBeNull();
    restoreMask(g, mask.canvas);
    expect(mask.mock.drawImage).toHaveBeenLastCalledWith(original, 0, 0);
  });

  it('clamps a moved mask to document bounds', () => {
    const mask = surface();
    const g = {
      kind: 'inpaintMaskTransform' as const,
      original: surface().canvas,
      bounds,
      mode: 'move',
      width: 4,
      start: { x: 10, y: 20 },
      last: { x: 10, y: 20 },
    };
    const resize = vi.fn(() => bounds);
    previewMaskTransform(g, mask.canvas, { x: 200, y: -100 }, resize, {
      shiftKey: false,
      ctrlKey: false,
      metaKey: false,
    });
    expect(g).toMatchObject({ target: { x: 70, y: 0, w: 30, h: 40 } });
    expect(resize).not.toHaveBeenCalled();
    expect(mask.mock.drawImage).toHaveBeenCalledWith(g.original, 10, 20, 30, 40, 70, 0, 30, 40);
  });

  it('draws only the guarded raster crop during a translation', () => {
    const target = surface();
    const source = surface().canvas;
    const region = { x: 8, y: 18, w: 44, h: 44 };
    drawRasterTransform(target.ctx, source, [1, 0, 0, 1, 10, 0], region, bounds);
    expect(target.mock.clearRect).toHaveBeenCalledWith(8, 18, 44, 44);
    expect(target.mock.drawImage).toHaveBeenCalledWith(source, 8, 18, 34, 44, 8, 18, 34, 44);
    expect(target.mock.restore).toHaveBeenCalledOnce();
    expect(sourceCrop({ x: 200, y: 200, w: 10, h: 10 }, 100, 100)).toBeNull();
  });

  it('retains the first raster through successive copy-on-write transforms', () => {
    const cache = createRasterTransformCache<object>();
    const original = {};
    const moved = {};
    const scaled = {};
    const first = cache.get(original, bounds);
    const second = cache.remember(moved, first, [1, 0, 0, 1, 5, 6]);
    const third = cache.remember(scaled, second, [2, 0, 0, 2, 0, 0]);
    expect(third.canvas).toBe(original);
    expect(cache.retained(scaled)).toBe(original);
    expect(cache.bounds(scaled)).toEqual({ x: 30, y: 52, w: 60, h: 80 });
    expect(cache.record(original)).toBeUndefined();
    expect(composeAffine([2, 0, 0, 2, 0, 0], [1, 0, 0, 1, 5, 6])).toEqual([2, 0, 0, 2, 10, 12]);
    expect(transformedBounds(bounds, [0, 1, -1, 0, 0, 0])).toEqual({ x: -60, y: 10, w: 40, h: 30 });
  });
});

for (const module of ['inpaint-mask', 'raster-transform', 'raster-transform-source']) {
  it(`keeps ${module} standalone runtime synchronized with TypeScript`, () => {
    const source = readFileSync(new URL(`./engine/${module}.ts`, import.meta.url), 'utf8');
    const runtime = readFileSync(new URL(`../../public/paint/modules/${module}.js`, import.meta.url), 'utf8');
    const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
    const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;
    expect(compile(runtime)).toBe(compile(source));
  });
}
