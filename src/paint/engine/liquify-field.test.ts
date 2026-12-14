import { describe, expect, it } from 'vitest';
import { applyLiquifyDab, type LiquifyDab } from './liquify-dab.js';
import { createLiquifyField } from './liquify-field.js';
import { createLiquifyRenderer } from './liquify-render.js';
import { height, sourceRaster, width } from './liquify-test-fixture.js';

const full = { x: 0, y: 0, w: width, h: height };
const dab: LiquifyDab = {
  center: { x: 96.5, y: 48.5 },
  delta: { x: 6, y: 0 },
  size: 32,
  strength: 1,
  feather: 0.5,
  mode: 'push',
};

describe('Liquify raster field', () => {
  it('renders identity byte-exactly without allocating displacement tiles', () => {
    const field = createLiquifyField(width, height);
    const raster = sourceRaster();
    expect(createLiquifyRenderer(raster).render(field, full)).toEqual(raster.data);
    expect(field.tileCount).toBe(0);
  });

  it('pushes in the drag direction with soft boundaries and sparse storage', () => {
    const field = createLiquifyField(width, height);
    expect(applyLiquifyDab(field, dab)).not.toBeNull();
    expect(field.sourceAt(96, 48).x).toBe(90);
    expect(field.sourceAt(120, 48)).toEqual({ x: 120, y: 48 });
    expect(field.sourceAt(109, 48).x).toBeLessThan(109);
    expect(field.sourceAt(109, 48).x).toBeGreaterThan(103);
    expect(field.tileCount).toBeLessThanOrEqual(4);
  });

  it('composes successive dabs while always sampling the same original', () => {
    const field = createLiquifyField(width, height);
    const raster = sourceRaster();
    const original = raster.data.slice();
    const renderer = createLiquifyRenderer(raster);
    applyLiquifyDab(field, dab);
    applyLiquifyDab(field, dab);
    expect(field.sourceAt(96, 48).x).toBe(84);
    const result = renderer.render(field, full);
    expect(renderer.render(field, full)).toEqual(result);
    expect(raster.data).toEqual(original);
    expect(raster.maxRead).toBeLessThanOrEqual(4096);
    expect(renderer.cachedTiles).toBeLessThanOrEqual(16);
  });

  it('reconstructs the exact original and releases empty field tiles', () => {
    const field = createLiquifyField(width, height);
    const raster = sourceRaster();
    applyLiquifyDab(field, dab);
    applyLiquifyDab(field, dab);
    applyLiquifyDab(field, { ...dab, mode: 'reconstruct', size: 70, feather: 0 });
    expect(field.tileCount).toBe(0);
    expect(createLiquifyRenderer(raster).render(field, full)).toEqual(raster.data);
  });

  it('puckers and bloats in opposite directions', () => {
    const pucker = createLiquifyField(width, height);
    const bloat = createLiquifyField(width, height);
    applyLiquifyDab(pucker, { ...dab, mode: 'pucker' });
    applyLiquifyDab(bloat, { ...dab, mode: 'bloat' });
    expect(pucker.sourceAt(102, 48).x).toBeGreaterThan(102);
    expect(bloat.sourceAt(102, 48).x).toBeLessThan(102);
  });

  it('honors zero strength and selection coverage', () => {
    const field = createLiquifyField(width, height);
    expect(applyLiquifyDab(field, { ...dab, strength: 0 })).toBeNull();
    expect(applyLiquifyDab(field, dab, () => 0)).toBeNull();
    expect(field.tileCount).toBe(0);
    applyLiquifyDab(field, dab, (_, y) => (y >= 48 ? 1 : 0));
    expect(field.sourceAt(96, 47).x).toBe(96);
    expect(field.sourceAt(96, 48).x).toBe(90);
  });

  it('clips source coordinates at canvas edges', () => {
    const field = createLiquifyField(width, height);
    applyLiquifyDab(field, { ...dab, center: { x: 0.5, y: 0.5 }, delta: { x: 5, y: 5 } });
    expect(field.sourceAt(0, 0)).toEqual({ x: 0, y: 0 });
  });

  it('samples transparent colors without dark fringes', () => {
    const raster = sourceRaster((x) => (x === 0 ? [255, 0, 0, 255] : [0, 0, 0, 0]), 2, 1);
    const field = createLiquifyField(2, 1);
    field.set(0, 0, { x: 0.5, y: 0 });
    const pixel = createLiquifyRenderer(raster).render(field, { x: 0, y: 0, w: 1, h: 1 });
    expect(Array.from(pixel)).toEqual([255, 0, 0, 128]);
  });
});
