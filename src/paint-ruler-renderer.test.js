import { describe, expect, it } from 'vitest';
import { createRulerRenderer as createStandaloneRulerRenderer } from '../public/paint/modules/ruler-renderer.js';
import { createRulerRenderer as createCanonicalRulerRenderer } from './paint/engine/ruler-renderer';

function fixture() {
  let width = 0;
  let height = 0;
  let allocations = 0;
  let paints = 0;
  let restored = () => {};
  const noop = () => {};
  const context = {
    setTransform: noop,
    fillRect: () => paints++,
    beginPath: noop,
    moveTo: noop,
    lineTo: noop,
    stroke: noop,
    fillText: noop,
    save: noop,
    restore: noop,
    translate: noop,
    rotate: noop,
  };
  const canvas = {
    get width() {
      return width;
    },
    set width(value) {
      width = value;
      allocations++;
    },
    get height() {
      return height;
    },
    set height(value) {
      height = value;
      allocations++;
    },
    getContext: () => context,
    addEventListener: (name, callback) => {
      if (name === 'contextrestored') restored = callback;
    },
  };
  return { canvas, counts: () => ({ width, height, allocations, paints }), restore: () => restored() };
}

describe.each([
  { name: 'canonical', create: createCanonicalRulerRenderer },
  { name: 'standalone', create: createStandaloneRulerRenderer },
])('Paint ruler rendering ($name)', ({ create: createRulerRenderer }) => {
  it('rejects invalid geometry without allocating or painting', () => {
    const { canvas, counts } = fixture();
    const draw = createRulerRenderer(canvas, false);
    for (const zoom of [NaN, Infinity, 0, -1]) draw(800, 0, zoom, 1000, 1);
    draw(-1, 0, 1, 1000, 1);
    draw(800, 0, 1, -1, 1);
    draw(800, 0, 1, 1000, 0);
    expect(counts()).toEqual({ width: 0, height: 0, allocations: 0, paints: 0 });
  });
  it('does not reallocate canvas buffers on panning or zoom', () => {
    const { canvas, counts } = fixture();
    const draw = createRulerRenderer(canvas, false);
    draw(800, 0, 1, 1000, 2);
    for (let x = 1; x <= 120; x++) draw(800, x, 1, 1000, 2);
    draw(800, 120, 2, 1000, 2);
    expect(counts()).toEqual({ width: 1600, height: 48, allocations: 2, paints: 122 });
  });
  it('skips identical frames and invalidates on resize or DPR change', () => {
    const { canvas, counts } = fixture();
    const draw = createRulerRenderer(canvas, true);
    draw(600, 20, 1, 1000, 1);
    draw(600, 20, 1, 1000, 1);
    expect(counts()).toEqual({ width: 24, height: 600, allocations: 2, paints: 1 });
    draw(600, 20, 1, 1000, 2);
    draw(700, 20, 1, 1000, 2);
    expect(counts()).toEqual({ width: 48, height: 1400, allocations: 5, paints: 3 });
  });
  it('repaints a restored context or externally resized buffer', () => {
    const { canvas, counts, restore } = fixture();
    const draw = createRulerRenderer(canvas, false);
    draw(800, 0, 1, 1000, 1);
    restore();
    draw(800, 0, 1, 1000, 1);
    canvas.width = 20;
    draw(800, 0, 1, 1000, 1);
    expect(counts()).toEqual({ width: 800, height: 24, allocations: 4, paints: 3 });
  });
});
