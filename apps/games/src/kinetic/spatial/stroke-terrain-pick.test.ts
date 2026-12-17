import assert from 'node:assert/strict';
import { describe, it } from 'vitest';
import type { TerrainPiece } from '../../shared/machine-terrain-types.ts';
import type { V3 } from '../../shared/machine-tunnel-frame.ts';
import type { StrokeRay } from './stroke-plane-pick.ts';
import { pickStrokeTerrain, prepareStrokeTerrain } from './stroke-terrain-pick.ts';

const vector = ([x, y, z]: V3) => ({ x, y, z });
const ray = (origin: V3, direction: V3): StrokeRay => ({ origin: vector(origin), direction: vector(direction) });
const wall: TerrainPiece = { id: 'wall', shape: 'box', x: 0, y: 0, size: { w: 40, h: 40, d: 10 }, material: 'stone' };
const near = (a: number, b: number) => assert.ok(Math.abs(a - b) < 1e-8, `${a} differs from ${b}`);

describe('exact authored terrain surface picking', () => {
  it('keeps all depth candidates in distance order without changing the prepared geometry', () => {
    const terrain = [
      { ...wall, id: 'far' },
      { ...wall, id: 'near', z: 40 },
    ];
    const before = structuredClone(terrain);
    const surfaces = prepareStrokeTerrain(terrain);
    const cached = structuredClone(surfaces);
    const hits = pickStrokeTerrain(ray([0, 0, 100], [0, 0, -2]), surfaces);
    assert.deepEqual(hits, [
      { id: 'near', point: [0, 0, 45], normal: [0, 0, 1], distance: 55 },
      { id: 'far', point: [0, 0, 5], normal: [0, 0, 1], distance: 95 },
    ]);
    assert.deepEqual(pickStrokeTerrain(ray([100, 100, 100], [0, 0, -1]), surfaces), []);
    assert.deepEqual(surfaces, cached);
    assert.deepEqual(terrain, before);
  });
  it('lands on the actual slope rather than its bounding box and misses the open triangle', () => {
    const surfaces = prepareStrokeTerrain([{ ...wall, shape: 'ramp' }]);
    const [hit] = pickStrokeTerrain(ray([-10, -100, 0], [0, 1, 0]), surfaces);
    assert.ok(hit);
    near(hit.point[1], 10);
    near(hit.normal[0], -Math.SQRT1_2);
    near(hit.normal[1], -Math.SQRT1_2);
    assert.deepEqual(pickStrokeTerrain(ray([-15, -15, 100], [0, 0, -1]), surfaces), []);
  });
  it('uses the authored convex polygon for either winding', () => {
    const points = [
      [-10, -10],
      [10, -10],
      [0, 10],
    ] as const;
    for (const outline of [points, points.toReversed()]) {
      const polygon: TerrainPiece = { ...wall, shape: 'polygon', points: outline };
      const surfaces = prepareStrokeTerrain([polygon]);
      const [hit] = pickStrokeTerrain(ray([0, 0, 100], [0, 0, -1]), surfaces);
      assert.ok(hit);
      assert.deepEqual(hit.point, [0, 0, 5]);
      assert.deepEqual(pickStrokeTerrain(ray([9, 9, 100], [0, 0, -1]), surfaces), []);
    }
  });
  it('honors the independent authored quaternion and depth', () => {
    const rotated: TerrainPiece = { ...wall, x: 10, q: [0, Math.SQRT1_2, 0, Math.SQRT1_2] };
    const [hit] = pickStrokeTerrain(ray([100, 0, 0], [-1, 0, 0]), prepareStrokeTerrain([rotated]));
    assert.ok(hit);
    near(hit.point[0], 15);
    near(hit.normal[0], 1);
    near(hit.normal[2], 0);
  });
  it('preserves hollow arcs and ignores internal sector seams even when the ray starts inside', () => {
    const arc: TerrainPiece = { ...wall, shape: 'arc', size: { w: 40, h: 8, d: 10 } };
    const surfaces = prepareStrokeTerrain([arc]);
    assert.deepEqual(pickStrokeTerrain(ray([5, 5, 100], [0, 0, -1]), surfaces), []);
    const [inner] = pickStrokeTerrain(ray([0, 0, 0], [1, 1, 0]), surfaces);
    assert.ok(inner);
    near(inner.distance, 32);
    assert.ok(inner.normal[0] < 0 && inner.normal[1] < 0);
    const [exit] = pickStrokeTerrain(ray([26, 23, 0], [0, 1, 0]), surfaces);
    assert.ok(exit);
    assert.ok(exit.point[1] > 26 && exit.point[1] < 31);
    assert.ok(exit.normal[1] > 0);
  });
  it('rejects invalid or behind-camera rays and retains the omitted-depth physics fallback', () => {
    const surfaces = prepareStrokeTerrain([wall]);
    for (const invalid of [
      ray([0, 0, NaN], [0, 0, -1]),
      ray([0, 0, 100], [0, 0, 0]),
      ray([0, 0, 100], [0, 0, Infinity]),
    ]) {
      assert.deepEqual(pickStrokeTerrain(invalid, surfaces), []);
    }
    assert.deepEqual(pickStrokeTerrain(ray([0, 0, 100], [0, 0, 1]), surfaces), []);
    assert.equal(pickStrokeTerrain(ray([0, 0, 100], [0, 0, -1e-320]), surfaces)[0]?.distance, 95);
    const deep = prepareStrokeTerrain([{ ...wall, size: { w: 40, h: 40 } }]);
    const [exit] = pickStrokeTerrain(ray([0, 0, 0], [0, 0, 1]), deep);
    assert.ok(exit);
    assert.equal(exit.point[2], 1024);
  });
});
