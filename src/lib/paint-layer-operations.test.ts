import { describe, expect, it } from 'vitest';
import { copyThumbnail } from '../../public/paint/modules/layer-operations.js';
import { canMergeDown, fillSelectionPixels, mergeDown } from '../paint/engine/layer-raster-operations';

function layer(id: number, opacity = 1) {
  return {
    id,
    visible: true,
    locked: false,
    blend: 'source-over',
    opacity,
    canvas: { width: 4, height: 3 } as HTMLCanvasElement,
  };
}

describe('Paint layer operations', () => {
  it('merges normal visible layers in bottom-to-top order without altering the original stack', () => {
    const layers = [layer(1), layer(2, 0.4), layer(3, 0.7)];
    const drawn: { source: unknown; alpha: number }[] = [];
    const ctx = {
      globalAlpha: 1,
      drawImage(source: unknown) {
        drawn.push({ source, alpha: this.globalAlpha });
      },
    };
    const canvas = { width: 0, height: 0, getContext: () => ctx };
    const result = mergeDown(layers, 3, () => canvas as unknown as HTMLCanvasElement);
    expect(result?.layers.map((item: { id: number }) => item.id)).toEqual([1, 2]);
    expect(result?.layers[1]?.opacity).toBe(1);
    expect(result?.layers[1]?.canvas).toBe(canvas);
    expect(drawn).toEqual([
      { source: layers[1].canvas, alpha: 0.4 },
      { source: layers[2].canvas, alpha: 0.7 },
    ]);
    expect(layers).toHaveLength(3);
    expect(result?.activeId).toBe(2);
  });

  it('rejects merges involving hidden, locked, or backdrop-dependent layers', () => {
    const lower = layer(1);
    const upper = layer(2);
    expect(canMergeDown([lower, upper], 1)).toBe(false);
    expect(canMergeDown([lower, { ...upper, blend: 'multiply' }], 2)).toBe(false);
    expect(canMergeDown([{ ...lower, locked: true }, upper], 2)).toBe(false);
    expect(canMergeDown([{ ...lower, visible: false }, upper], 2)).toBe(false);
  });

  it('refuses to flatten retained content beyond any document edge', () => {
    const lower = layer(1);
    const upper = layer(2);
    const makeCanvas = () => {
      throw Error('A rejected merge must not allocate a canvas');
    };
    for (const bounds of [
      { x: -1, y: 0, w: 1, h: 1 },
      { x: 0, y: -1, w: 1, h: 1 },
      { x: 3, y: 0, w: 2, h: 1 },
      { x: 0, y: 2, w: 1, h: 2 },
    ]) {
      const getBounds = () => bounds;
      expect(canMergeDown([lower, upper], 2, getBounds)).toBe(false);
      expect(mergeDown([lower, upper], 2, makeCanvas, getBounds)).toBeNull();
    }
    expect(canMergeDown([lower, upper], 2, () => ({ x: 0, y: 0, w: 4, h: 3 }))).toBe(true);
    expect(canMergeDown([lower, upper], 2, () => null)).toBe(true);
  });

  it('removes stale smart object metadata without changing the source layers', () => {
    const lower = { ...layer(1), objectLayer: true, objectOrigin: 'original', objectSourceKey: 'base' };
    const upper = layer(2);
    const canvas = { width: 0, height: 0, getContext: () => ({ drawImage() {} }) };
    const result = mergeDown([lower, upper], 2, () => canvas as unknown as HTMLCanvasElement);
    expect(result?.layers[0]).toMatchObject({ objectLayer: false, objectSourceKey: 'base', text: null });
    expect(result?.layers[0]).not.toHaveProperty('objectOrigin');
    expect(lower.objectOrigin).toBe('original');
    expect(lower.objectLayer).toBe(true);
  });

  it('fills only selected pixels while preserving partial selection coverage', () => {
    const pixels = new Uint8ClampedArray([255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255]);
    const mask = new Uint8ClampedArray([0, 0, 0, 0, 0, 0, 0, 128, 0, 0, 0, 255]);
    fillSelectionPixels(pixels, mask, '#000000');
    expect(Array.from(pixels)).toEqual([255, 255, 255, 255, 127, 127, 127, 255, 0, 0, 0, 255]);
  });

  it('gives duplicated layers independent thumbnail DOM nodes', () => {
    const source = { width: 36, height: 30 } as HTMLCanvasElement;
    const makeCanvas = () =>
      ({
        width: 0,
        height: 0,
        setAttribute() {},
        getContext: () => ({ drawImage() {} }),
      }) as unknown as HTMLCanvasElement;
    const first = copyThumbnail(source, makeCanvas);
    const second = copyThumbnail(source, makeCanvas);
    expect(first).not.toBe(second);
    expect(first).toMatchObject({ width: 36, height: 30, className: 'layer-thumb' });
  });
});
