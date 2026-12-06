import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { describe, expect, it, vi } from 'vitest';
import { moveLayerBounds, pickMoveLayer } from '../../public/paint/modules/layer-transform.js';
import { createRasterTransformCache } from '../paint/engine/raster-transform-source';
import { updateLayerTransform } from '../paint/engine/transform-update';

function layer(id: number, alpha: number) {
  return {
    id,
    visible: true,
    locked: false,
    opacity: 1,
    canvas: {
      width: 100,
      height: 100,
      getContext: () => ({ getImageData: () => ({ data: [0, 0, 0, alpha] }) }),
    },
  };
}

describe('Move tool drag regression', () => {
  it('moves full-canvas layers instead of clamping their translation to zero', () => {
    const bounds = { x: 0, y: 0, w: 100, h: 100 };
    expect(moveLayerBounds(bounds, 20, 30, 100, 100)).toEqual({ ...bounds, x: 20, y: 30 });
    expect(moveLayerBounds(bounds, -20, -30, 100, 100)).toEqual({ ...bounds, x: -20, y: -30 });
    expect(moveLayerBounds(bounds, -1000, 1000, 100, 100)).toEqual({ ...bounds, x: -200, y: 200 });
  });

  it('keeps the active layer when starting a drag inside its transparent frame', () => {
    const layers = [layer(1, 255), layer(2, 0)];
    const bounds = { x: 10, y: 10, w: 30, h: 30 };
    expect(pickMoveLayer(layers, 2, bounds, 20, 20)?.id).toBe(2);
    expect(pickMoveLayer(layers, 2, bounds, 50, 50)?.id).toBe(1);
    expect(pickMoveLayer(layers, 2, bounds, 50, 50, false)?.id).toBe(2);
    expect(pickMoveLayer(layers, 2, bounds, 20, 20, true, true)?.id).toBe(1);
  });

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
