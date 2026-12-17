import assert from 'node:assert/strict';
import { describe, it } from 'vitest';
import { dot, length } from '../machine-tunnel-frame.ts';
import { compileStroke } from './stroke-frames.ts';
import type { SpatialStroke, StrokeNode } from './stroke-types.ts';

const node = (x: number, y: number, z: number, roll = 0): StrokeNode => ({ x, y, z, roll });
const stroke = (...nodes: StrokeNode[]): SpatialStroke => ({ version: 1, profile: 'chute', nodes });
const near = (a: number, b: number) => assert.ok(Math.abs(a - b) < 1e-8, `${a} differs from ${b}`);

describe('spatial stroke profile frames', () => {
  it('transports orthonormal frames through three axes without sudden flips', () => {
    const result = compileStroke(stroke(node(0, 0, 0), node(100, 0, 0), node(100, 0, 100), node(100, 100, 100)), 10);
    assert.ok(result.ok);
    for (const { tangent, side, up } of result.frames) {
      near(length(tangent), 1);
      near(length(side), 1);
      near(length(up), 1);
      near(dot(tangent, side), 0);
      near(dot(tangent, up), 0);
      near(dot(side, up), 0);
    }
    for (let i = 1; i < result.frames.length; i++)
      assert.ok(dot(result.frames[i - 1].side, result.frames[i].side) > 0.9);
  });

  it('uses the local x axis for a vertical start', () => {
    const result = compileStroke(stroke(node(0, 0, 0), node(0, 100, 0)), 10);
    assert.ok(result.ok);
    assert.deepEqual(result.frames[0].side, [1, 0, 0]);
  });

  it('interpolates the short way across the roll seam', () => {
    const degrees = Math.PI / 180;
    const result = compileStroke(stroke(node(0, 0, 0, 170 * degrees), node(100, 0, 0, -170 * degrees)), 10);
    assert.ok(result.ok);
    assert.equal(result.frames.length, 2);
    near(dot(result.frames[0].side, result.frames[1].side), Math.cos(20 * degrees));
  });

  it('subdivides a long twisting straight segment without changing material length', () => {
    const result = compileStroke(stroke(node(0, 0, 0), node(100, 0, 0, Math.PI)), 10);
    assert.ok(result.ok);
    assert.equal(result.path.materialLength, 100);
    assert.equal(result.frames.length, 9);
    for (let i = 1; i < result.frames.length; i++)
      assert.ok(dot(result.frames[i - 1].side, result.frames[i].side) > 0.9);
    near(result.frames[4].distance, 50);
    near(Math.abs(result.frames[4].roll), Math.PI / 2);
  });
});
