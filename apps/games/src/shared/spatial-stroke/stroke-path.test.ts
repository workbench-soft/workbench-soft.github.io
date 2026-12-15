import assert from 'node:assert/strict';
import { describe, it } from 'vitest';
import { add, length, scale, sub, type V3 } from '../machine-tunnel-frame.ts';
import { compileStrokePath } from './stroke-path.ts';
import { isSpatialStroke, type SpatialStroke } from './stroke-types.ts';

function stroke(points: readonly V3[]): SpatialStroke {
  return { version: 1, profile: 'chute', nodes: points.map(([x, y, z]) => ({ x, y, z, roll: 0 })) };
}

const corner = stroke([
  [0, 0, 0],
  [100, 0, 0],
  [100, 0, 100],
]);

function near(a: number, b: number, tolerance = 1e-8) {
  assert.ok(Math.abs(a - b) < tolerance, `${a} differs from ${b}`);
}

describe('spatial stroke path', () => {
  it('validates the local record without changing it', () => {
    assert.ok(isSpatialStroke(corner));
    assert.ok(!isSpatialStroke({ ...corner, version: 2 }));
    assert.ok(!isSpatialStroke({ ...corner, profile: '' }));
    assert.ok(!isSpatialStroke({ ...corner, nodes: [corner.nodes[1], corner.nodes[2]] }));
    assert.ok(!isSpatialStroke({ ...corner, nodes: [corner.nodes[0], { ...corner.nodes[1], z: NaN }] }));
    assert.ok(!isSpatialStroke({ ...corner, nodes: [corner.nodes[0], { ...corner.nodes[1], roll: Infinity }] }));
    assert.ok(!isSpatialStroke({ ...corner, nodes: Array.from({ length: 65 }, () => corner.nodes[0]) }));
    assert.ok(!isSpatialStroke({ ...corner, nodes: [corner.nodes[0], undefined] }));
  });

  it('keeps four noncoplanar nodes and charges the exact rounded length once', () => {
    const input = stroke([
      [0, 0, 0],
      [100, 0, 0],
      [100, 0, 100],
      [100, 100, 100],
    ]);
    const before = JSON.stringify(input);
    const result = compileStrokePath(input, 10);
    assert.ok(result.ok);
    near(result.path.length, 220 + 20 * Math.PI);
    assert.equal(result.path.materialLength, Math.ceil((220 + 20 * Math.PI) * 16) / 16);
    assert.deepEqual(result.path.samples[0].point, [0, 0, 0]);
    assert.deepEqual(result.path.samples.at(-1)?.point, [100, 100, 100]);
    assert.equal(JSON.stringify(input), before);
    assert.deepEqual(compileStrokePath(input, 10), result);
  });

  it('rounds a corner with a tangent radius and at most 0.25 px chord deviation', () => {
    const result = compileStrokePath(corner, 10);
    assert.ok(result.ok);
    const arc = result.path.samples.filter(({ distance }) => distance >= 80 && distance <= 80 + 10 * Math.PI);
    const centre: V3 = [80, 0, 20];
    assert.ok(arc.length > 2);
    for (const sample of arc) near(length(sub(sample.point, centre)), 20);
    for (let i = 1; i < arc.length; i++) {
      const midpoint = scale(add(arc[i - 1].point, arc[i].point), 0.5);
      assert.ok(20 - length(sub(midpoint, centre)) <= 0.25 + 1e-8);
    }
    near(result.path.nodeDistances[1], 80 + 5 * Math.PI);
  });

  it('rejects zero links, reversals, insufficient trim space and invalid widths', () => {
    const origin: V3 = [0, 0, 0];
    assert.deepEqual(compileStrokePath(stroke([origin, origin]), 10), { ok: false, reason: 'zero-link' });
    assert.deepEqual(compileStrokePath(stroke([origin, [50, 0, 0], origin]), 10), {
      ok: false,
      reason: 'reverse',
      index: 1,
    });
    assert.deepEqual(compileStrokePath(corner, 60), { ok: false, reason: 'short-link', index: 0 });
    assert.deepEqual(compileStrokePath(corner, Infinity), { ok: false, reason: 'invalid' });
  });

  it('bounds tessellation before allocating an oversized path', () => {
    const square: V3[] = [
      [0, 0, 0],
      [30000, 0, 0],
      [30000, 30000, 0],
      [0, 30000, 0],
    ];
    const result = compileStrokePath(stroke(Array.from({ length: 64 }, (_, i) => square[i % 4])), 6000);
    assert.ok(!result.ok);
    assert.equal(result.reason, 'segments');
  });
});
