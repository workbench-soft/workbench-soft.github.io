import { describe, expect, it } from 'vitest';
import { applyLiquifyDab, type LiquifyDab } from './liquify-dab.js';
import { createLiquifyField } from './liquify-field.js';
import { createLiquifySession, type LiquifyPatch } from './liquify-session.js';
import { sourceRaster } from './liquify-test-fixture.js';

const brush: LiquifyDab = {
  center: { x: 96.5, y: 48.5 },
  delta: { x: 6, y: 0 },
  size: 100,
  strength: 1,
  feather: 0,
  mode: 'push',
};
const selection = (x: number, y: number) => (x === 96 && y === 48 ? 1 : 0);
const pixel = { x: 96, y: 48, w: 1, h: 1 };

describe('Liquify exact displacement bounds', () => {
  it('limits a large masked dab and reconstruction to the changed pixel', () => {
    const field = createLiquifyField(192, 96);
    expect(applyLiquifyDab(field, brush, selection)).toEqual(pixel);
    expect(field.sourceAt(96, 48)).toEqual({ x: 90, y: 48 });
    expect(field.sourceAt(95, 48)).toEqual({ x: 95, y: 48 });
    expect(applyLiquifyDab(field, { ...brush, mode: 'reconstruct' }, selection)).toEqual(pixel);
    expect(field.tileCount).toBe(0);
    expect(applyLiquifyDab(field, { ...brush, mode: 'reconstruct' }, selection)).toBeNull();
  });

  it('keeps the preview and commit tile bounded by the actual displacement', () => {
    const writes: LiquifyPatch[] = [];
    const source = sourceRaster();
    const session = createLiquifySession(source, (patch) => writes.push(patch), selection);
    expect(session.dab(brush)).toEqual(pixel);
    expect(writes.map((patch) => patch.region)).toEqual([pixel]);
    expect(writes[0].data).toEqual(source.getImageData(90, 48, 1, 1).data);
    const tiles: LiquifyPatch['region'][] = [];
    expect(session.apply((patch) => tiles.push(patch.region))).toBe(1);
    expect(tiles).toEqual([{ x: 64, y: 0, w: 64, h: 64 }]);
  });

  it('reports the bounding rectangle of all changed pixels, including clipped edges', () => {
    const field = createLiquifyField(192, 96);
    const region = applyLiquifyDab(field, { ...brush, center: { x: 1.5, y: 1.5 }, delta: { x: -6, y: 0 } }, (x, y) =>
      x === 0 && y === 0 ? 1 : x === 5 && y === 3 ? 1 : 0,
    );
    expect(region).toEqual({ x: 0, y: 0, w: 6, h: 4 });
    expect(field.get(0, 0).x).toBeGreaterThan(0);
    expect(field.get(5, 3).x).toBeGreaterThan(0);
    expect(field.get(1, 1)).toEqual({ x: 0, y: 0 });
  });
});
