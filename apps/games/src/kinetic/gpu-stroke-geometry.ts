import { BufferAttribute, BufferGeometry } from 'three';
import type { StrokeMesh } from '../shared/spatial-stroke/stroke-mesh.ts';

/** Reflect physics Y into Three.js and reverse the winding; keep the shared source mesh immutable. */
export function strokeGeometry(mesh: StrokeMesh): BufferGeometry {
  const vertices = mesh.vertices.slice();
  const indices = mesh.indices.slice();
  for (let i = 1; i < vertices.length; i += 3) vertices[i] = -vertices[i];
  for (let i = 0; i < indices.length; i += 3) {
    const b = indices[i + 1];
    indices[i + 1] = indices[i + 2];
    indices[i + 2] = b;
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(vertices, 3));
  geometry.setIndex(new BufferAttribute(indices, 1));
  geometry.computeVertexNormals();
  return geometry;
}
