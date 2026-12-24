import assert from 'node:assert/strict';
import { describe, it } from 'vitest';
import type { V3 } from '../../shared/machine-tunnel-frame.ts';
import { pickStrokePlane, type StrokePlane, type StrokeRay } from './stroke-plane-pick.ts';

const vector = ([x, y, z]: V3) => ({ x, y, z });
const ray = (origin: V3, direction: V3): StrokeRay => ({ origin: vector(origin), direction: vector(direction) });
const plane = (axes: StrokePlane, anchor: V3 = [13, 23, 33]) => ({ axes, anchor });

describe('explicit spatial stroke working planes', () => {
  it('picks all three planes in physics coordinates without flipping y again', () => {
    assert.deepEqual(pickStrokePlane(plane('xy'), ray([11, 21, 100], [0, 0, -2])), [11, 21, 33]);
    assert.deepEqual(pickStrokePlane(plane('xz'), ray([11, -50, 31], [0, 2, 0])), [11, 23, 31]);
    assert.deepEqual(pickStrokePlane(plane('yz'), ray([100, 21, 31], [-2, 0, 0])), [13, 21, 31]);
  });
  it('snaps only the free axes, even when the plane anchor is off the grid', () => {
    assert.deepEqual(pickStrokePlane(plane('xy'), ray([16, 24, 100], [0, 0, -1]), 10), [20, 20, 33]);
    assert.deepEqual(pickStrokePlane(plane('xz'), ray([16, -50, 36], [0, 1, 0]), 10), [20, 23, 40]);
    assert.deepEqual(pickStrokePlane(plane('yz'), ray([100, 24, 36], [-1, 0, 0]), 10), [13, 20, 40]);
  });
  it('rejects misses, coplanar rays and nearly parallel rays', () => {
    const xy = plane('xy');
    assert.equal(pickStrokePlane(xy, ray([0, 0, 100], [0, 0, 1])), undefined);
    assert.equal(pickStrokePlane(xy, ray([0, 0, 33], [1, 0, 0])), undefined);
    assert.equal(pickStrokePlane(xy, ray([0, 0, 100], [1, 0, -1e-10])), undefined);
    assert.equal(pickStrokePlane(xy, ray([0, 0, 100], [0, 0, 0])), undefined);
    assert.deepEqual(pickStrokePlane(xy, ray([0, 0, 33], [0, 0, -1])), [0, 0, 33]);
  });
  it('rejects nonfinite rays, anchors and grid steps', () => {
    const forward = ray([0, 0, 100], [0, 0, -1]);
    assert.equal(pickStrokePlane(plane('xy'), ray([NaN, 0, 100], [0, 0, -1])), undefined);
    assert.equal(pickStrokePlane(plane('xy'), ray([0, 0, 100], [0, 0, Infinity])), undefined);
    assert.equal(pickStrokePlane(plane('xy', [0, 0, NaN]), forward), undefined);
    assert.equal(pickStrokePlane(plane('xy'), forward, Infinity), undefined);
    assert.equal(pickStrokePlane(plane('xy'), forward, -1), undefined);
  });
});
