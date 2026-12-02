import { describe, expect, it } from 'vitest';
import { fastObjectMask } from '../../public/paint/modules/smart-fast-selection.js';
import { layerAtPoint, rotationDelta, transformText } from '../../public/paint/modules/layer-transform.js';

describe('Fast smart selection', () => {
  it('joins adjacent glyphs without selecting another row or the background', () => {
    const w = 160;
    const h = 100;
    const rgba = new Uint8ClampedArray(w * h * 4);
    for (let i = 0; i < w * h; i++) rgba.set([20, 30, 40, 255], i * 4);
    const rect = (x: number, y: number, width: number, height: number) => {
      for (let yy = y; yy < y + height; yy++) {
        for (let xx = x; xx < x + width; xx++) rgba.set([180, 180, 190, 255], (yy * w + xx) * 4);
      }
    };
    rect(10, 60, 18, 3);
    rect(10, 72, 15, 3);
    rect(10, 84, 18, 3);
    rect(32, 60, 4, 27);
    rect(47, 60, 4, 27);
    rect(62, 60, 4, 27);
    rect(75, 60, 4, 27);
    rect(32, 10, 4, 27);
    const mask = fastObjectMask(rgba, w, h, 19, 73);
    expect(mask?.[61 * w + 15]).toBe(255);
    expect(mask?.[85 * w + 15]).toBe(255);
    expect(mask?.[75 * w + 76]).toBe(255);
    expect(mask?.[20 * w + 33]).toBe(0);
    expect(mask?.[70 * w + 20]).toBe(0);
  });

  it('rejects invalid coordinates and empty images', () => {
    const rgba = new Uint8ClampedArray(16);
    expect(fastObjectMask(rgba, 2, 2, 3, 0)).toBeNull();
    expect(fastObjectMask(rgba, 2, 2, 0, 0)).toBeNull();
  });
});

describe('Move tool', () => {
  function layer(id: number, alpha: number, visible = true, opacity = 1) {
    return {
      id,
      visible,
      opacity,
      canvas: {
        width: 10,
        height: 10,
        getContext: () => ({ getImageData: () => ({ data: [0, 0, 0, alpha] }) }),
      },
    };
  }

  it('hits the topmost visible nontransparent layer', () => {
    const layers = [layer(1, 255), layer(2, 255), layer(3, 0), layer(4, 255, false), layer(5, 255, true, 0)];
    expect(layerAtPoint(layers, 5, 5)?.id).toBe(2);
    expect(layerAtPoint(layers, 10, 5)).toBeNull();
  });

  it('rotates around the layer center and snaps to 15 degrees', () => {
    const bounds = { x: 0, y: 0, w: 20, h: 20 };
    expect(rotationDelta(bounds, { x: 20, y: 10 }, { x: 10, y: 20 }, false)).toBeCloseTo(Math.PI / 2);
    expect(rotationDelta(bounds, { x: 20, y: 10 }, { x: 20, y: 11 }, true)).toBe(0);
  });

  it('preserves text metadata through affine transformations', () => {
    const text = { value: 'ELLADA', x: 10, y: 20, sx: 1, sy: 2 };
    const rotated = transformText(text, 0, 1, -1, 0, 50, 0);
    expect(rotated.value).toBe('ELLADA');
    expect([rotated.x, rotated.y]).toEqual([30, 10]);
    expect(rotated.matrix).toEqual([0, 1, -2, 0]);
  });
});
