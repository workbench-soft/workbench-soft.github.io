import { describe, expect, it } from 'vitest';
import { createSmudgeStroke } from './smudge-stroke.js';
import { colors, testRaster, width } from './smudge-test-fixture.js';

const start = { x: 15.5, y: 16.5 };
const end = { x: 34.5, y: 16.5 };
const settings = { size: 12, strength: 0.8, feather: 0.5 };

function paint(raster = testRaster(), points = [end], mask?: ReturnType<typeof testRaster>) {
  const stroke = createSmudgeStroke(raster, start, settings, mask);
  for (const point of points) stroke.move(point);
  stroke.finish();
  return raster;
}

describe('Smudge stroke', () => {
  it('does not paint on click or at zero strength', () => {
    const raster = testRaster();
    const original = raster.data.slice();
    const stroke = createSmudgeStroke(raster, start, settings);
    expect(stroke.move(start)).toBeNull();
    expect(stroke.finish()).toBeNull();
    expect(raster.writes).toBe(0);
    const zero = testRaster();
    const inactive = createSmudgeStroke(zero, start, { ...settings, strength: 0 });
    inactive.move(end);
    inactive.finish();
    expect(zero.data).toEqual(original);
    expect(zero.writes).toBe(0);
    expect(zero.maxRead).toBe(0);
  });

  it('carries color across a boundary with a soft edge and bounded readback', () => {
    const raster = paint();
    expect(raster.at(30, 16)[0]).toBeGreaterThan(0);
    expect(raster.at(30, 16)[2]).toBeGreaterThan(0);
    expect(raster.at(30, 16)[0]).toBeGreaterThan(raster.at(30, 21)[0]);
    expect(raster.at(30, 23)).toEqual(colors(30));
    expect(raster.maxRead).toBeLessThanOrEqual(225);
  });

  it('is independent of event density along the same straight path', () => {
    const sparse = paint();
    const dense = paint(
      testRaster(),
      Array.from({ length: 190 }, (_, i) => ({ x: start.x + (i + 1) / 10, y: start.y })),
    );
    expect(dense.data).toEqual(sparse.data);
  });

  it('preserves unselected pixels while using the actual underlying colors', () => {
    const mask = testRaster((_, y) => [0, 0, 0, y < 16 ? 0 : 255]);
    const raster = paint(testRaster(), [end], mask);
    for (let y = 0; y < 16; y++)
      for (let x = 0; x < width; x++) expect(raster.at(x, y)).toEqual(colors(x));
    expect(raster.at(30, 16)[0]).toBeGreaterThan(0);
  });

  it('interpolates transparent pixels without a dark fringe', () => {
    const raster = paint(testRaster((x) => (x < 24 ? [255, 0, 0, 255] : [0, 0, 0, 0])));
    expect(raster.at(30, 16)[0]).toBe(255);
    expect(raster.at(30, 16)[2]).toBe(0);
    expect(raster.at(30, 16)[3]).toBeGreaterThan(0);
  });

  it('clips reads when crossing the image boundary', () => {
    const raster = testRaster();
    const stroke = createSmudgeStroke(raster, { x: 0, y: 0 }, settings);
    stroke.move({ x: -9, y: -6 });
    stroke.move({ x: 28, y: 1 });
    stroke.finish();
    expect(raster.maxRead).toBeLessThanOrEqual(225);
  });

  it('flushes the final short movement once', () => {
    const raster = testRaster();
    const stroke = createSmudgeStroke(raster, { x: 23.5, y: 16.5 }, settings);
    stroke.move({ x: 24.5, y: 16.5 });
    expect(stroke.finish()).not.toBeNull();
    expect(raster.at(24, 16)[0]).toBeGreaterThan(0);
    expect(stroke.finish()).toBeNull();
    expect(stroke.move(end)).toBeNull();
  });
});
