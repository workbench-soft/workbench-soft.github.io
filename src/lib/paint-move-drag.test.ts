import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { describe, expect, it, vi } from 'vitest';
import { createRasterTransformCache } from '../paint/engine/raster-transform-source';
import { updateLayerTransform } from '../paint/engine/transform-update';

describe('Move tool drag regression', () => {
  it('draws the original layer pixels with the translation matrix on every drag preview', () => {
    const original = {} as HTMLCanvasElement;
    const output = {} as HTMLCanvasElement;
    const before = { layers: [{ id: 2, canvas: original, text: null }] };
    const ctx = {
      canvas: { width: 100, height: 100 },
      save: vi.fn(),
      resetTransform: vi.fn(),
      clearRect: vi.fn(),
      transform: vi.fn(),
      drawImage: vi.fn(),
      restore: vi.fn(),
    };
    const prepareEdit = vi.fn(() => before);
    const renderDocument = vi.fn();
    const ports = {
      activeId: () => 2,
      activeCanvas: () => output,
      context: () => ctx as unknown as CanvasRenderingContext2D,
      width: 100,
      height: 100,
      zoom: 1,
      snap: (bounds: { x: number; y: number; w: number; h: number }) => bounds,
      guides: vi.fn(),
      extract: () => null,
      prepareEdit,
      rasterTransforms: createRasterTransformCache(),
      replaceText: vi.fn(),
      renderDocument,
      refreshFrame: vi.fn(),
      say: vi.fn(),
    };
    const bounds = { x: 0, y: 0, w: 100, h: 100 };
    const g = {
      layerId: 2,
      original: bounds,
      start: { x: 10, y: 10 },
      handle: -1,
      rotate: false,
      sourceCanvas: original,
    };
    updateLayerTransform(g, { x: 10, y: 10 }, false, false, ports);
    expect(prepareEdit).not.toHaveBeenCalled();
    updateLayerTransform(g, { x: 30, y: 40 }, false, false, ports);
    expect(ctx.transform).toHaveBeenLastCalledWith(1, 0, 0, 1, 20, 30);
    expect(ctx.drawImage).toHaveBeenLastCalledWith(original, 0, 0);
    updateLayerTransform(g, { x: 40, y: 20 }, false, false, ports);
    expect(ctx.transform).toHaveBeenLastCalledWith(1, 0, 0, 1, 30, 10);
    expect(prepareEdit).toHaveBeenCalledTimes(1);
    expect(renderDocument).toHaveBeenCalledTimes(2);
    updateLayerTransform(g, { x: 40, y: 20 }, false, false, ports);
    expect(renderDocument).toHaveBeenCalledTimes(2);
    updateLayerTransform(g, { x: 10, y: 10 }, false, false, ports);
    expect(ctx.transform).toHaveBeenLastCalledWith(1, 0, 0, 1, 0, 0);
  });

  it('ignores a drag targeting a different layer', () => {
    const prepareEdit = vi.fn();
    const g = { layerId: 1 } as Parameters<typeof updateLayerTransform>[0];
    const ports = { activeId: () => 2, prepareEdit } as unknown as Parameters<typeof updateLayerTransform>[4];
    updateLayerTransform(g, { x: 50, y: 50 }, false, false, ports);
    expect(prepareEdit).not.toHaveBeenCalled();
  });

  it('keeps the transform update runtime synchronized with TypeScript', () => {
    const source = readFileSync(new URL('../paint/engine/transform-update.ts', import.meta.url), 'utf8');
    const runtime = readFileSync(new URL('../../public/paint/modules/transform-update.js', import.meta.url), 'utf8');
    const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
    const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;
    expect(compile(runtime)).toBe(compile(source));
  });
});
