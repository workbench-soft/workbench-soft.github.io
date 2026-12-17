import assert from 'node:assert/strict';
import { describe, it } from 'vitest';
import { cross, dot, type V3 } from '../machine-tunnel-frame.ts';
import { compileStrokeMesh, type StrokeMesh } from './stroke-mesh.ts';
import type { SpatialStroke } from './stroke-types.ts';

const stroke = (...points: V3[]): SpatialStroke => ({
  version: 1,
  profile: 'chute',
  nodes: points.map(([x, y, z]) => ({ x, y, z, roll: 0 })),
});
const straight = stroke([0, 0, 0], [100, 0, 0]);
const chute = { kind: 'chute', width: 40, wall: 4, rimHeight: 20 } as const;
const vertex = (v: Float32Array, i: number): V3 => [v[i * 3], v[i * 3 + 1], v[i * 3 + 2]];

function volume({ vertices, indices }: StrokeMesh): number {
  let sum = 0;
  for (let i = 0; i < indices.length; i += 3) {
    const a = vertex(vertices, indices[i]);
    const b = vertex(vertices, indices[i + 1]);
    const c = vertex(vertices, indices[i + 2]);
    sum += dot(a, cross(b, c));
  }
  return sum / 6;
}

function manifold({ vertices, indices }: StrokeMesh) {
  const edges = new Map<string, number[]>();
  for (let i = 0; i < indices.length; i += 3) {
    for (let j = 0; j < 3; j++) {
      const a = indices[i + j];
      const b = indices[i + ((j + 1) % 3)];
      assert.ok(a * 3 < vertices.length && b * 3 < vertices.length && a !== b);
      const key = `${Math.min(a, b)}:${Math.max(a, b)}`;
      const count = edges.get(key) ?? [0, 0];
      count[a < b ? 0 : 1]++;
      edges.set(key, count);
    }
  }
  for (const count of edges.values()) assert.deepEqual(count, [1, 1]);
}

describe('shared spatial stroke mesh', () => {
  it('has a closed rectangular beam with outward winding and exact volume', () => {
    const result = compileStrokeMesh(straight, { kind: 'beam', width: 10, height: 8 });
    assert.ok(result.ok);
    manifold(result.mesh);
    assert.equal(volume(result.mesh), 8000);
  });

  it('closes the solid U-channel without a surface over its clear opening', () => {
    const result = compileStrokeMesh(straight, chute);
    assert.ok(result.ok);
    manifold(result.mesh);
    assert.equal(volume(result.mesh), 100 * (40 * 4 + 2 * 4 * 20));
    const { vertices, indices } = result.mesh;
    for (let i = 0; i < indices.length; i += 3) {
      const triangle = [
        vertex(vertices, indices[i]),
        vertex(vertices, indices[i + 1]),
        vertex(vertices, indices[i + 2]),
      ];
      if (!triangle.every(([, y]) => y === -20)) continue;
      assert.ok(triangle.every(([, , z]) => z <= -16) || triangle.every(([, , z]) => z >= 16));
    }
  });

  it('sweeps a rounded nonplanar track with bounded indices and no open seams', () => {
    const result = compileStrokeMesh(stroke([0, 0, 0], [200, 0, 0], [200, 0, 200], [200, 200, 200]), chute);
    assert.ok(result.ok);
    manifold(result.mesh);
    assert.equal(result.mesh.vertices.length, result.frames.length * 10 * 3);
    assert.ok(volume(result.mesh) > 0);
  });

  it('rejects profiles with no clear opening or nonfinite dimensions', () => {
    assert.deepEqual(compileStrokeMesh(straight, { ...chute, wall: 20 }), { ok: false, reason: 'profile' });
    assert.deepEqual(compileStrokeMesh(straight, { ...chute, rimHeight: Infinity }), { ok: false, reason: 'profile' });
  });

  it('rejects a link that disappears at Float32 precision', () => {
    const result = compileStrokeMesh(stroke([0, 0, 0], [30000, 0, 0], [30000.00001, 0, 0]), chute);
    assert.deepEqual(result, { ok: false, reason: 'mesh-degenerate' });
  });
});
