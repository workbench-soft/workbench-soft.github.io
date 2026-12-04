import { describe, expect, it } from 'vitest';
import { captureSharedSource, sharedSourceSummary } from './engine/shared-source-capture';
import { createRasterTransformCache } from './engine/raster-transform-source';
import { sharedCanvas, sharedCanvasLayer } from './shared-canvas-fixture';

describe('shared source capture', () => {
  it('counts without reading pixels and snapshots each retained source only once', () => {
    const source = sharedCanvas(4, 1, Uint8ClampedArray.from([7, 8, 9, 255, ...Array(12).fill(0)]));
    const first = sharedCanvas(),
      second = sharedCanvas();
    const text = {
      value: 'Editable',
      font: 'serif',
      color: '#123456',
      x: -1,
      y: 0,
      sx: 1,
      sy: 2,
      size: 16,
      bold: true,
      italic: false,
    };
    const layers = [
      { ...sharedCanvasLayer('a'), canvas: first.canvas, text, objectLayer: true, objectSourceKey: 'original' },
      { ...sharedCanvasLayer('b', 1024), canvas: second.canvas, objectOrigin: 'import' },
    ];
    const cache = createRasterTransformCache();
    const original = {
      canvas: source.canvas,
      bounds: { x: 0, y: 0, w: 4, h: 1 },
      matrix: [1, 0, 0, 1, -3, 5] as [number, number, number, number, number, number],
    };
    for (const layer of layers) cache.restore(layer.canvas, original);
    const state = { width: 2, height: 1, layers };
    expect(sharedSourceSummary(state, cache)).toEqual({ bytes: 32, originals: 1, textLayers: 1 });
    expect([first.read, second.read, source.read].every((read) => read.mock.calls.length === 0)).toBe(true);
    const captured = captureSharedSource(state, cache);
    expect([first.read, second.read, source.read].every((read) => read.mock.calls.length === 1)).toBe(true);
    expect(captured.layers[0]!.object!.originalRaster!.pixels).toBe(captured.layers[1]!.object!.originalRaster!.pixels);
    expect(captured.layers[0]!.object).toMatchObject({
      text,
      objectLayer: true,
      objectSourceKey: 'original',
      originalRaster: { width: 4, height: 1, bounds: original.bounds, matrix: original.matrix },
    });
    text.value = 'Changed later';
    original.matrix[4] = 100;
    source.pixels()[0] = 100;
    expect(captured.layers[0]!.object!.text!.value).toBe('Editable');
    expect(captured.layers[0]!.object!.originalRaster!.matrix[4]).toBe(-3);
    expect(captured.layers[0]!.object!.originalRaster!.pixels[0]).toBe(7);
  });
});
