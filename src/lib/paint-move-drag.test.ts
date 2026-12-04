import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { describe, expect, it, vi } from 'vitest';
import { moveLayerBounds, pickMoveLayer } from '../../public/paint/modules/layer-transform.js';
import { transformGeometry } from '../../public/paint/modules/transform-geometry.js';
import { shouldStartTransform } from '../paint/engine/transform-lifecycle';
import { translationRegion } from '../../public/paint/modules/transform-region.js';
import { drawRasterTransform } from '../../public/paint/modules/raster-transform.js';
import { composeAffine, createRasterTransformCache } from '../../public/paint/modules/raster-transform-source.js';
import { snapBounds, snapTargets } from '../../public/paint/modules/smart-snap.js';

const engine = readFileSync(new URL('../../public/paint/editor-engine.js', import.meta.url), 'utf8');
const source = engine.slice(engine.indexOf('function getSnapTargets('), engine.indexOf('function clearLayer('));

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
    const original = {};
    const output = {};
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
    const { moveTransform } = runInNewContext(source + '({ moveTransform });', {
      activeId: 2,
      image: { width: 100, height: 100 },
      zoom: 1,
      transformGeometry,
      shouldStartTransform,
      translationRegion,
      drawRasterTransform,
      composeAffine,
      rasterTransforms: createRasterTransformCache(),
      activeLayer: () => ({ canvas: output }),
      snapBounds,
      snapTargets,
      advancedValue: () => false,
      alignment: { guides: vi.fn() },
      prepareEdit,
      ctx,
      renderDocument,
      refreshTransformFrame: vi.fn(),
    });
    const bounds = { x: 0, y: 0, w: 100, h: 100 };
    const g = { layerId: 2, original: bounds, start: { x: 10, y: 10 }, handle: -1, sourceCanvas: original };
    moveTransform(g, { x: 10, y: 10 }, false);
    expect(prepareEdit).not.toHaveBeenCalled();
    moveTransform(g, { x: 30, y: 40 }, false);
    expect(ctx.transform).toHaveBeenLastCalledWith(1, 0, 0, 1, 20, 30);
    expect(ctx.drawImage).toHaveBeenLastCalledWith(original, 0, 0);
    moveTransform(g, { x: 40, y: 20 }, false);
    expect(ctx.transform).toHaveBeenLastCalledWith(1, 0, 0, 1, 30, 10);
    expect(prepareEdit).toHaveBeenCalledTimes(1);
    expect(renderDocument).toHaveBeenCalledTimes(2);
  });

  it('ignores a drag targeting a different layer', () => {
    const prepareEdit = vi.fn();
    const { moveTransform } = runInNewContext(source + '({ moveTransform });', { activeId: 2, prepareEdit });
    moveTransform({ layerId: 1 }, { x: 50, y: 50 }, false);
    expect(prepareEdit).not.toHaveBeenCalled();
  });
});
