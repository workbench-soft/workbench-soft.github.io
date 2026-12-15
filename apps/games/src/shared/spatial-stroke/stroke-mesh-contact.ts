import type { V3 } from '../machine-tunnel-frame.ts';
import { indexStrokeSurface, indicesContact, surfaceBoundsOverlap, type ContactIndex } from './stroke-contact-index.ts';
import { meshEnclosesPoint } from './stroke-volume-frame.ts';

type PosedMesh = { points: readonly V3[]; indices: Uint32Array };
type IndexedMesh = PosedMesh & { surface: ContactIndex };

function contact(a: IndexedMesh, b: IndexedMesh): boolean {
  if (!surfaceBoundsOverlap(a.surface, b.surface)) return false;
  if (indicesContact(a.surface, b.surface)) return true;
  // Each compiled stroke is one connected closed surface. If boundaries do not meet,
  // one representative vertex per stroke suffices to detect complete containment.
  return meshEnclosesPoint(a.points, a.indices, b.points[0]) || meshEnclosesPoint(b.points, b.indices, a.points[0]);
}

/** Conservative contact query; support/socket tolerance is a separate admission policy. */
export function firstStrokeMeshContact(
  meshes: readonly PosedMesh[],
): { index: number; otherIndex: number } | undefined {
  if (meshes.length < 2) return undefined;
  const indexed = meshes.map((mesh) => ({ ...mesh, surface: indexStrokeSurface(mesh.points, mesh.indices) }));
  for (let index = 1; index < indexed.length; index++) {
    for (let otherIndex = 0; otherIndex < index; otherIndex++) {
      if (contact(indexed[index], indexed[otherIndex])) return { index, otherIndex };
    }
  }
  return undefined;
}
