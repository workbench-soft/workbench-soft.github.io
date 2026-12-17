import { describe, expect, it } from 'vitest';
import { compileStrokeMesh } from '../shared/spatial-stroke/stroke-mesh.ts';
import { strokeGeometry } from './gpu-stroke-geometry.ts';

describe('stroke render and collision parity', () => {
  it('reflects the same vertices and triangle winding without changing the source', () => {
    const result = compileStrokeMesh(
      {
        version: 1,
        profile: 'chute',
        nodes: [
          { x: 0, y: 0, z: 0, roll: 0 },
          { x: 100, y: 40, z: 80, roll: 0 },
        ],
      },
      { kind: 'chute', width: 40, wall: 4, rimHeight: 20 },
    );
    if (!result.ok) throw Error(result.reason);
    const { vertices, indices } = result.mesh;
    const before = { vertices: vertices.slice(), indices: indices.slice() };
    const geometry = strokeGeometry(result.mesh);
    try {
      const rendered = geometry.getAttribute('position').array;
      for (let i = 0; i < vertices.length; i += 3) {
        expect(rendered[i]).toBe(vertices[i]);
        expect(rendered[i + 1]).toBe(-vertices[i + 1]);
        expect(rendered[i + 2]).toBe(vertices[i + 2]);
      }
      const triangles = geometry.getIndex()?.array;
      expect(triangles?.length).toBe(indices.length);
      for (let i = 0; i < indices.length; i += 3) {
        expect(triangles?.[i]).toBe(indices[i]);
        expect(triangles?.[i + 1]).toBe(indices[i + 2]);
        expect(triangles?.[i + 2]).toBe(indices[i + 1]);
      }
      expect(vertices).toEqual(before.vertices);
      expect(indices).toEqual(before.indices);
    } finally {
      geometry.dispose();
    }
  });
});
