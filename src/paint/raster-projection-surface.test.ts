import { afterEach, describe, expect, it, vi } from 'vitest';
import { projectRasterLayers } from './engine/raster-projection-surface.js';

function canvas() {
  const context = { drawImage: vi.fn(), putImageData: vi.fn() };
  const node = { width: 4, height: 3, getContext: () => context };
  return { node: node as unknown as HTMLCanvasElement, context };
}
const region = { x: 1, y: 1, w: 2, h: 1 };
const update = { layerId: 'ink', region, pixels: Uint8ClampedArray.of(1, 2, 3, 4, 5, 6, 7, 8) };

afterEach(() => vi.unstubAllGlobals());

describe('Paint canonical raster projection surface', () => {
  it('copies only the updated layer and retains its metadata and dirty bounds', () => {
    vi.stubGlobal(
      'ImageData',
      class {
        constructor(
          readonly data: Uint8ClampedArray,
          readonly width: number,
          readonly height: number,
        ) {}
      },
    );
    const original = canvas();
    const scratch = canvas();
    const ink = { id: 1, layerKey: 'ink', canvas: original.node, name: 'Ink' };
    const background = { id: 2, layerKey: 'background', canvas: canvas().node, name: 'Background' };
    const projected = projectRasterLayers([ink, background], [update], 4, 3, () => scratch.node);
    expect(projected.layers[0]).toEqual({ ...ink, canvas: scratch.node });
    expect(projected.layers[1]).toBe(background);
    expect(projected.dirty).toEqual(region);
    expect(scratch.context.drawImage).toHaveBeenCalledExactlyOnceWith(original.node, 0, 0);
    expect(scratch.context.putImageData).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ data: update.pixels, width: 2, height: 1 }),
      1,
      1,
    );
    expect(original.context.putImageData).not.toHaveBeenCalled();
    expect(ink.canvas).toBe(original.node);
  });

  it('rejects invalid, duplicate, missing, text and retained layers without mutating originals', () => {
    vi.stubGlobal(
      'ImageData',
      class {
        constructor(readonly data: Uint8ClampedArray) {}
      },
    );
    const original = canvas();
    const ink = { layerKey: 'ink', canvas: original.node };
    const make = () => canvas().node;
    for (const updates of [
      [update, update],
      [update, { ...update, layerId: 'missing' }],
      [{ ...update, region: { ...region, x: 3 } }],
      [{ ...update, pixels: new Uint8ClampedArray(3) }],
    ])
      expect(() => projectRasterLayers([ink], updates, 4, 3, make)).toThrow();
    expect(() => projectRasterLayers([{ ...ink, text: {} }], [update], 4, 3, make)).toThrow('plain raster');
    expect(() => projectRasterLayers([ink], [update], 4, 3, make, () => true)).toThrow('plain raster');
    expect(projectRasterLayers([ink], [], 4, 3, make)).toEqual({ layers: [ink], dirty: null });
    expect(original.context.drawImage).not.toHaveBeenCalled();
    expect(original.context.putImageData).not.toHaveBeenCalled();
  });
});
