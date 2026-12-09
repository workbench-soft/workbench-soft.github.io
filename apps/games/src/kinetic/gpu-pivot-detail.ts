import { CylinderGeometry, type BufferGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { PartSpec } from '../shared/machine-materials.ts';

export function pivotGeometry(spec: PartSpec) {
  const pieces: BufferGeometry[] = [];
  if (spec.pivot) {
    pieces.push(new CylinderGeometry(8, 8, 7, 20).rotateX(Math.PI / 2).translate(spec.pivotOffset ?? 0, 0, 0));
  }
  if (spec.massOffsetX !== undefined) {
    pieces.push(new CylinderGeometry(4, 4, 3, 12).rotateX(Math.PI / 2).translate(spec.massOffsetX, 0, 0));
  }
  if (pieces.length < 2) return pieces[0];
  const geometry = mergeGeometries(pieces);
  for (const piece of pieces) piece.dispose();
  return geometry;
}
