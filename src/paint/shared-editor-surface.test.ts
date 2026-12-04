import { afterEach, describe, expect, it, vi } from 'vitest';
import { prepareSharedSurface } from './engine/shared-editor-surface';
import { createRasterTransformCache } from './engine/raster-transform-source';
import { sharedCanvas, stubSharedImageData } from './shared-canvas-fixture';
import { v2LayerValue } from './collaboration/document-v2-fixture';
import type { SharedCanvasDocument } from './collaboration/editor-port';

afterEach(() => vi.unstubAllGlobals());
const blends = new Set(['source-over']);
function fixture() {
  stubSharedImageData();
  let id = 0;
  const surfaces: ReturnType<typeof sharedCanvas>[] = [];
  const makeCanvas = vi.fn(() => {
    const surface = sharedCanvas();
    surfaces.push(surface);
    return surface.canvas;
  });
  const newLayer = (name: string, width: number, height: number) => ({
    id: ++id,
    name,
    canvas: sharedCanvas(width, height).canvas,
  });
  const rasterTransforms = createRasterTransformCache();
  return { surfaces, makeCanvas, newLayer, rasterTransforms };
}

describe('shared canvas surface materialization', () => {
  it('uses authoritative pixels and restores styled text and one deduplicated off-canvas original', () => {
    const f = fixture();
    const text = {
      value: 'Same pixels on every peer',
      font: 'Absent font',
      color: '#123456',
      x: -7,
      y: 0,
      sx: 1,
      sy: 1,
      size: 16,
      bold: true,
      italic: false,
    };
    const object = {
      text,
      objectLayer: true,
      objectSourceKey: 'stable',
      objectOrigin: 'import',
      originalRaster: {
        asset: 'f'.repeat(64),
        width: 4,
        height: 1,
        bounds: { x: 0, y: 0, w: 4, h: 1 },
        matrix: [1, 0, 0, 1, -7, 2] as [number, number, number, number, number, number],
      },
    };
    const originalPixels = new Uint8ClampedArray(16).fill(77);
    const pixels = new Uint8ClampedArray([2, 3, 4, 255, 5, 6, 7, 255]);
    const document: SharedCanvasDocument = {
      documentVersion: 2,
      epoch: 1,
      width: 2,
      height: 1,
      layers: ['a', 'b'].map((key, index) => ({
        ...v2LayerValue({ id: key.repeat(32), order: index * 1024 }),
        pixels,
        object,
        originalPixels,
      })),
    };
    const prepared = prepareSharedSurface(document, f.newLayer, blends, f);
    expect(prepared.layers[0]!.text).toEqual(text);
    expect(prepared.layers[0]!.sharedOrder).toBe(0);
    expect(prepared.layers[1]!.sharedOrder).toBe(1024);
    expect(prepared.layers[0]!.canvas.getContext('2d')!.getImageData(0, 0, 2, 1).data).toEqual(pixels);
    const first = f.rasterTransforms.record(prepared.layers[0]!.canvas)!;
    const second = f.rasterTransforms.record(prepared.layers[1]!.canvas)!;
    expect(first.canvas).toBe(second.canvas);
    expect(f.makeCanvas).toHaveBeenCalledOnce();
    expect(first).toMatchObject({ bounds: object.originalRaster.bounds, matrix: object.originalRaster.matrix });
    expect(f.surfaces[0]!.pixels()).toEqual(originalPixels);
    text.value = 'Changed later';
    pixels.fill(0);
    originalPixels.fill(0);
    object.originalRaster.matrix[4] = 900;
    expect(prepared.layers[0]!.text!.value).toBe('Same pixels on every peer');
    expect(first.matrix[4]).toBe(-7);
    expect(f.surfaces[0]!.pixels()[0]).toBe(77);
    expect(prepared.layers[0]!.canvas.getContext('2d')!.getImageData(0, 0, 2, 1).data[0]).toBe(2);
  });
  it('rejects incomplete original assets before returning any replacement document', () => {
    const f = fixture();
    const document: SharedCanvasDocument = {
      width: 2,
      height: 1,
      layers: [
        {
          ...v2LayerValue(),
          pixels: new Uint8ClampedArray(8),
          object: {
            originalRaster: {
              asset: 'f'.repeat(64),
              width: 3,
              height: 1,
              bounds: { x: 0, y: 0, w: 3, h: 1 },
              matrix: [1, 0, 0, 1, 0, 0],
            },
          },
          originalPixels: new Uint8ClampedArray(8),
        },
      ],
    };
    expect(() => prepareSharedSurface(document, f.newLayer, blends, f)).toThrow('Retained original');
    expect(f.makeCanvas).not.toHaveBeenCalled();
    expect(document.layers[0]!.pixels).toEqual(new Uint8ClampedArray(8));
  });
});
