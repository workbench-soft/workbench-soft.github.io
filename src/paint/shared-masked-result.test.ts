import { describe, expect, it } from 'vitest';
import { sharedMaskedResult } from './engine/shared-masked-result';
import { sharedCanvas, sharedCanvasLayer } from './shared-canvas-fixture';

describe('shared inpaint output capture', () => {
  it('publishes only the cropped changed pixels, including transparent replacements', () => {
    const original = sharedCanvas(
      4,
      1,
      new Uint8ClampedArray([99, 99, 99, 255, 10, 20, 30, 255, 40, 50, 60, 255, 70, 80, 90, 255]),
    );
    const layer = {
      ...sharedCanvasLayer(),
      objectLayer: true,
      objectSourceKey: 'source',
      objectOrigin: 'smart',
      text: { value: 'Rasterized', font: 'serif', color: '#123456', x: 0, y: 0, sx: 1, sy: 1, size: 16 },
    };
    const data = new Uint8ClampedArray([10, 20, 30, 255, 0, 0, 0, 0, 71, 80, 90, 255]);
    const edit = sharedMaskedResult(layer, original.canvas, { width: 3, height: 1, data } as ImageData, 1, 0);
    expect(original.read).toHaveBeenCalledWith(1, 0, 3, 1);
    expect(edit.results).toHaveLength(1);
    expect(edit.results![0]).toEqual({
      layerId: layer.layerKey,
      region: { x: 1, y: 0, w: 3, h: 1 },
      pixels: data,
      mask: new Uint8Array([0, 255, 255]),
      object: { text: null, objectLayer: true, objectSourceKey: 'source', objectOrigin: 'smart' },
    });
    expect(edit.results![0]!.object).not.toHaveProperty('originalRaster');
  });
});
