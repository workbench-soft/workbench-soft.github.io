import type { Quat } from '../machine-space.ts';
import type { V3 } from '../machine-tunnel-frame.ts';
import { boundsContact, contactTree, treesContact, type ContactTree } from './stroke-contact-tree.ts';
import type { StrokeMesh } from './stroke-mesh.ts';
import { meshEnclosesPoint, meshInFrame } from './stroke-volume-frame.ts';

export type StrokeVolume = Readonly<{
  points: readonly V3[];
  indices: Uint32Array;
  tree: ContactTree;
}>;

/** Build once per placed mesh, in the same world frame as the terrain query. */
export function prepareStrokeVolume(mesh: StrokeMesh, origin: V3, pose: Quat): StrokeVolume {
  const points = meshInFrame(mesh, origin, pose, [0, 0, 0], [0, 0, 0, 1]);
  return { points, indices: mesh.indices, tree: contactTree(points, mesh.indices) };
}

/** Contact-inclusive query, not a placement policy. Inputs are connected closed swept solids. */
export function strokeVolumesContact(a: StrokeVolume, b: StrokeVolume): boolean {
  if (!boundsContact(a.tree.bounds, b.tree.bounds)) return false;
  if (treesContact(a.tree, b.tree)) return true;
  // With no surface contact, one connected closed solid may still enclose the other.
  return meshEnclosesPoint(a.points, a.indices, b.points[0]) || meshEnclosesPoint(b.points, b.indices, a.points[0]);
}
