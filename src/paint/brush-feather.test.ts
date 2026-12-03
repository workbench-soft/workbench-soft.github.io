import { describe, expect, it } from 'vitest';
import { paintFeatheredSegment } from '../../public/paint/modules/brush-feather.js';
import { strokeMask } from '../../public/paint/modules/inpaint-mask.js';

function surface() {
  const width = 64;
  const height = 64;
  const pixels = new Uint8ClampedArray(width * height * 4);
  const ctx = {
    canvas: { width, height },
    getImageData(x: number, y: number, w: number, h: number) {
      const data = new Uint8ClampedArray(w * h * 4);
      for (let row = 0; row < h; row++) {
        const start = ((y + row) * width + x) * 4;
        data.set(pixels.subarray(start, start + w * 4), row * w * 4);
      }
      return { data, width: w, height: h };
    },
    putImageData(patch: { data: Uint8ClampedArray; width: number; height: number }, x: number, y: number) {
      for (let row = 0; row < patch.height; row++) {
        const start = row * patch.width * 4;
        pixels.set(patch.data.subarray(start, start + patch.width * 4), ((y + row) * width + x) * 4);
      }
    },
  };
  return { ctx, pixels, alpha: (x: number, y: number) => pixels[(y * width + x) * 4 + 3] };
}

describe('Paint brush feather', () => {
  const a = { x: 20.5, y: 32.5 };
  const b = { x: 44.5, y: 32.5 };
  const mid = { x: 32.5, y: 32.5 };

  it('paints a continuous stroke with an opaque core and soft edge', () => {
    const { ctx, alpha } = surface();
    paintFeatheredSegment(ctx, a, b, 20, '#123456', 0.5);
    expect(alpha(32, 32)).toBe(255);
    expect(alpha(32, 39)).toBeGreaterThan(0);
    expect(alpha(32, 39)).toBeLessThan(255);
    expect(alpha(32, 43)).toBe(0);
  });

  it('does not accumulate opacity when pointer samples overlap or repeat', () => {
    const whole = surface();
    const split = surface();
    paintFeatheredSegment(whole.ctx, a, b, 20, '#123456', 1);
    paintFeatheredSegment(split.ctx, a, mid, 20, '#123456', 1);
    paintFeatheredSegment(split.ctx, mid, b, 20, '#123456', 1);
    paintFeatheredSegment(split.ctx, a, b, 20, '#123456', 1);
    expect(split.pixels).toEqual(whole.pixels);
  });

  it('keeps hard brush, pencil and eraser coverage independent of pointer sample count', () => {
    for (const width of [1, 3, 20]) {
      const whole = surface();
      const split = surface();
      const start = { x: 20.5, y: 32.25 };
      const end = { x: 44.5, y: 32.25 };
      paintFeatheredSegment(whole.ctx, start, end, width, '#123456', 0);
      for (let x = start.x; x < end.x; x += 0.5) {
        paintFeatheredSegment(split.ctx, { x, y: start.y }, { x: x + 0.5, y: start.y }, width, '#123456', 0);
      }
      paintFeatheredSegment(split.ctx, start, end, width, '#123456', 0);
      expect(split.pixels).toEqual(whole.pixels);
      expect(whole.alpha(32, 32)).toBeGreaterThan(0);
      expect(whole.alpha(32, 44)).toBe(0);
    }
  });

  it('supports clicks and clips strokes at the canvas boundary', () => {
    const { ctx, alpha } = surface();
    const p = { x: 0.5, y: 0.5 };
    paintFeatheredSegment(ctx, p, p, 20, '#123456', 1);
    expect(alpha(0, 0)).toBe(255);
    expect(alpha(5, 0)).toBeGreaterThan(0);
    expect(alpha(11, 0)).toBe(0);
  });
});

describe('Paint inpaint mask coverage', () => {
  it('keeps identical alpha for sparse, dense and repeated mask strokes', () => {
    const sparse = surface();
    const dense = surface();
    const start = { x: 20.5, y: 32.25 };
    const end = { x: 44.5, y: 32.25 };
    const scratch = (target: ReturnType<typeof surface>) => ({
      ...target.ctx.canvas,
      getContext: () => target.ctx,
    });
    const first = { last: start, width: 5 };
    const second = { last: start, width: 5 };
    strokeMask(first, scratch(sparse), end);
    for (let x = start.x + 0.5; x <= end.x; x += 0.5) {
      strokeMask(second, scratch(dense), { x, y: start.y });
    }
    strokeMask(second, scratch(dense), start);
    expect(dense.pixels).toEqual(sparse.pixels);
    expect(dense.alpha(32, 32)).toBe(255);
    expect(dense.alpha(32, 30)).toBeGreaterThan(0);
    expect(dense.alpha(32, 29)).toBeLessThan(255);
    expect(dense.alpha(32, 28)).toBe(0);
  });
});
